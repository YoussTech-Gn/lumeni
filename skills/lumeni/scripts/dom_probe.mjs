#!/usr/bin/env node
// Lumeni DOM probe: optional Tier 2 measurement helper.
// Usage: node <skill>/scripts/dom_probe.mjs --url <url|file://...> [--out evidence.json] [--no-axe]
//          [--wait networkidle|load|domcontentloaded|selector:<css>] [--rtl-capable] [--id-prefix P]
// Needs (installed on demand, see references/tooling.md; exit 3 when missing): playwright, @axe-core/playwright.
// It measures the DOM. It is not a screen-reader test and not a conformance certificate.

import { pathToFileURL } from "node:url";
import { makeRunId, formatId, fingerprint } from "./lib/fingerprint.mjs";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { readFileSync, mkdirSync } from "node:fs";
import { createEnvelope, addEvidence, writeEnvelope, runMain, UsageError } from "./lib/evidence.mjs";
import { parseFlags } from "./lib/args.mjs";

// Names usable as probe:<check> in build/guardrails.md (see docs/CONTRACTS.md §6).
export const CHECKS = Object.freeze(["targets", "contrast", "placeholder-contrast", "manual-contrast", "physical-css", "physical-offset", "overflow", "axe", "no-visible-focus", "focus-trap", "escape-does-not-close", "focus-not-restored", "empty-submit", "hover-contrast", "error-not-announced", "primary-cta-count"]);

export const VIEWPORTS = [
  { name: "reflow-320", width: 320, height: 568 },
  { name: "mobile-412", width: 412, height: 915 },
  { name: "desktop-1440", width: 1440, height: 900 },
];

const LIMITS = [
  "No screen reader (VoiceOver, TalkBack, NVDA) was run.",
  "No real device or throttled network was used.",
  "Automated rules find only a subset of accessibility issues.",
  "Only the initial rendered state was probed; other states and routes were not.",
];

export const WAIT_TIMEOUT_MS = 15000;
// A dialog that opens on the next frame, and a focus trap that pulls focus back
// in a later turn (focusout + setTimeout). Poll; do not sleep a fixed gap.
const DIALOG_APPEAR_MS = 100;
const FOCUS_SETTLE_MS = 400;
export const NO_PRIMARY_SIGNAL = "primary-cta-count: no primary-button signal found";

export function parseWait(value) {
  if (["load", "domcontentloaded", "networkidle"].includes(value)) return { kind: value };
  if (typeof value === "string" && value.startsWith("selector:") && value.length > 9) return { kind: "selector", selector: value.slice(9) };
  throw new UsageError(`Invalid --wait value: ${value} (use load, domcontentloaded, networkidle or selector:<css>)`);
}

export function parseArgs(argv) {
  const args = parseFlags(argv, {
    '--url': {key:'url',type:'string'}, '--out':{key:'out',type:'string'}, '--no-axe':{key:'axe',type:'false',default:true},
    '--wait':{key:'wait',type:'string',parse:parseWait,default:{kind:'networkidle'}}, '--rtl-capable':{key:'rtlCapable',type:'bool',default:false},
    '--id-prefix':{key:'idPrefix',type:'string',default:'P'}, '--states':{key:'states',type:'string',choices:['auto','none']},
    '--viewports':{key:'viewports',type:'string'}, '--flow':{key:'flow',type:'string'}, '--screenshots':{key:'screenshots',type:'string'},
    '--max-hover':{key:'maxHover',type:'string',default:'25'}, '--allow-submit':{key:'allowSubmit',type:'bool',default:false}
  });
  if (!/^[A-Za-z][A-Za-z0-9]*$/.test(args.idPrefix)) throw new UsageError('--id-prefix must be letters or digits, starting with a letter');
  if (!/^\d+$/.test(args.maxHover)) throw new UsageError('--max-hover must be a non-negative integer');
  args.maxHover = Number(args.maxHover);
  return args;
}

export function isLocalUrl(url) { try { const u = new URL(url); return u.protocol === 'file:' || (['http:', 'https:'].includes(u.protocol) && ['localhost', '127.0.0.1'].includes(u.hostname)); } catch { return false; } }
export function statesEnabled(url, states) { return states === 'auto' || (states !== 'none' && isLocalUrl(url)); }
export function canSubmit(url, allowSubmit) { return isLocalUrl(url) || Boolean(allowSubmit); }
export function destructiveName(name) { return /delete|pay|buy|send|supprimer|payer|envoyer|حذف|دفع|إرسال/i.test(name || ''); }

export { makeRunId, formatId, fingerprint };

// Turns silent caps inside the page into explicit limits.
export function buildLimits(m) {
  const out = [];
  if (m.textTotal > m.textChecked) out.push(`Contrast checked for first ${m.textChecked} of ${m.textTotal} text elements.`);
  if (m.physicalTotal > (m.physicalCssRules?.length ?? 0)) out.push(`Physical CSS list truncated to ${m.physicalCssRules.length} of ${m.physicalTotal}.`);
  if (m.unreadableSheets?.length) out.push(`${m.unreadableSheets.length} stylesheet(s) unreadable (cross-origin): ${m.unreadableSheets.join(", ")}.`);
  if (m.manualContrast?.length) out.push(`${m.manualContrast.length} text element(s) sit on a background image, gradient, translucent ancestor or unknown background; contrast needs manual measurement (see manualContrast).`);
  return out;
}

export function normalizeUrl(input) {
  if (!input) throw new Error("--url is required");
  if (/^[a-z][a-z0-9+.-]*:/i.test(input) && !/^[a-z]:[\\/]/i.test(input)) return input;
  return pathToFileURL(resolve(input)).href;
}

export function sanitizeUrl(href) {
  try {
    const u = new URL(href);
    u.username = "";
    u.password = "";
    u.search = "";
    u.hash = "";
    return u.href;
  } catch {
    return "invalid-url";
  }
}

// Runs inside the page. Must stay self-contained (no closures over Node scope).
function measureInPage(opts) {
  const SELECTOR = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';
  const visible = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.visibility !== "hidden" && s.display !== "none" && r.width > 0 && r.height > 0;
  };
  const describe = (el) => {
    const id = el.id ? `#${el.id}` : "";
    const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    return `${el.tagName.toLowerCase()}${id}${cls}`;
  };
  const targetEls = [...document.querySelectorAll(SELECTOR)].filter(visible);
  const rects = targetEls.map((el) => el.getBoundingClientRect());
  // WCAG 2.5.8 spacing exception: a 24 px circle centred on an undersized target must not
  // intersect another target or another undersized target's circle. Inline and equivalent-control
  // exceptions still need human judgment.
  const small = (r) => r.width < 24 || r.height < 24;
  const circleHitsRect = (cx, cy, rad, r) => {
    const nx = Math.max(r.left, Math.min(cx, r.right)), ny = Math.max(r.top, Math.min(cy, r.bottom));
    return (cx - nx) ** 2 + (cy - ny) ** 2 < rad ** 2;
  };
  const targets = targetEls.map((el, i) => {
    const r = rects[i];
    const t = { selector: describe(el), width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10 };
    if (small(r)) {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      t.spacingOk = rects.every((o, j) => {
        if (j === i) return true;
        if (circleHitsRect(cx, cy, 12, o)) return false;
        if (small(o)) { const ox = o.left + o.width / 2, oy = o.top + o.height / 2; if ((cx - ox) ** 2 + (cy - oy) ** 2 < 24 ** 2) return false; }
        return true;
      });
    }
    return t;
  });
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r, g, b, a };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  // Returns an opaque colour, or { unknown, reason } when the backdrop cannot be computed.
  const backdrop = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (parseFloat(s.opacity) < 1) return { unknown: true, reason: "ancestor-opacity" };
      const c = parse(s.backgroundColor);
      if (c && c.a === 1) return c;
      if (s.backgroundImage && s.backgroundImage !== "none") return { unknown: true, reason: "background-image" };
    }
    // Nothing opaque up to the root: the browser canvas shows through. It is white in a light
    // colour scheme; with a dark scheme we cannot assume it, so the contrast goes to manual.
    if (/dark/.test(getComputedStyle(document.documentElement).colorScheme || "")) return { unknown: true, reason: "no-opaque-background" };
    return { r: 255, g: 255, b: 255, a: 1, canvas: true };
  };
  const textNodes = [...document.querySelectorAll("body *")].filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const TEXT_CAP = 400;
  const contrast = [];
  const manualContrast = [];
  for (const el of textNodes.slice(0, TEXT_CAP)) {
    const s = getComputedStyle(el);
    const fg = parse(s.color);
    if (!fg) continue;
    if (fg.a < 1) { manualContrast.push({ selector: describe(el), reason: "translucent-text" }); continue; }
    const bg = backdrop(el);
    if (bg.unknown) { manualContrast.push({ selector: describe(el), reason: bg.reason }); continue; }
    const l1 = lum(fg), l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const size = parseFloat(s.fontSize);
    const bold = parseInt(s.fontWeight, 10) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);
    contrast.push({ selector: describe(el), ratio: Math.round(ratio * 100) / 100, required: large ? 3 : 4.5, fontSizePx: size, large, ...(bg.canvas ? { background: "canvas-default-white" } : {}) });
  }
  const placeholders = [...document.querySelectorAll("input[placeholder], textarea[placeholder]")].filter(visible).map((el) => {
    const ph = parse(getComputedStyle(el, "::placeholder").color);
    const bg = backdrop(el);
    if (!ph) return null;
    if (bg.unknown || ph.a < 1) { manualContrast.push({ selector: describe(el) + "::placeholder", reason: bg.unknown ? bg.reason : "translucent-text" }); return null; }
    const l1 = lum(ph), l2 = lum(bg);
    return { selector: describe(el), ratio: Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100, required: 4.5 };
  }).filter(Boolean);
  const root = document.documentElement;
  // Physical CSS matters only when the product renders right-to-left.
  const rtlCapable = Boolean(opts && opts.rtlCapable) || root.dir === "rtl" || document.querySelector('[dir="rtl" i]') !== null;
  const physical = [];
  const offsets = [];
  const unreadableSheets = [];
  if (rtlCapable) {
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch { unreadableSheets.push(sheet.href || "inline"); continue; }
      for (const rule of rules || []) {
        const t = rule.cssText || "";
        if (/(^|[\s;{])(margin|padding)-(left|right)\s*:|(^|[\s;{])border-(left|right)(-width)?\s*:|\btext-align\s*:\s*(left|right)\b/.test(t)) physical.push(t.slice(0, 120));
        const st = rule.style;
        if (st && (st.left || st.right) && st.left !== st.right) offsets.push(t.slice(0, 120));
      }
    }
  }
  return {
    lang: root.getAttribute("lang"),
    dir: root.getAttribute("dir"),
    scrollWidth: root.scrollWidth,
    clientWidth: root.clientWidth,
    overflowsHorizontally: root.scrollWidth > root.clientWidth + 1,
    rtlCapable,
    targets,
    contrast,
    manualContrast,
    placeholders,
    textTotal: textNodes.length,
    textChecked: Math.min(textNodes.length, TEXT_CAP),
    physicalTotal: physical.length,
    physicalCssRules: physical.slice(0, 20),
    physicalOffsets: offsets.slice(0, 20),
    unreadableSheets,
  };
}

export function summarize(m) {
  return {
    // Under 24 px with no room around it: the WCAG 2.5.8 spacing exception does not apply.
    targetsUnder24: m.targets.filter((t) => (t.width < 24 || t.height < 24) && !t.spacingOk),
    // Under 24 px but spaced: likely passes 2.5.8 via the spacing exception; still a touch-size candidate.
    targetsUnder24Spaced: m.targets.filter((t) => (t.width < 24 || t.height < 24) && t.spacingOk),
    targetsUnder44: m.targets.filter((t) => (t.width < 44 || t.height < 44) && !(t.width < 24 || t.height < 24)),
    contrastBelowRequired: m.contrast.filter((c) => c.ratio < c.required),
    placeholdersBelowRequired: m.placeholders.filter((c) => c.ratio < c.required),
  };
}

async function loadDeps(wantAxe) {
  let chromium, AxeBuilder = null;
  try { ({ chromium } = await import("playwright")); }
  catch { throw new Error("MISSING_DEP: playwright is not installed. Run: cd <skill>/scripts && npm install && npx playwright install chromium (or fall back to Tier 0/1)."); }
  if (wantAxe) {
    try { AxeBuilder = (await import("@axe-core/playwright")).default; }
    catch { console.error("warn: @axe-core/playwright not installed; skipping axe."); }
  }
  return { chromium, AxeBuilder };
}

async function gotoAndWait(page, url, wait) {
  const limits = [];
  if (wait.kind === "selector") {
    await page.goto(url, { waitUntil: "load" });
    try { await page.waitForSelector(wait.selector, { timeout: WAIT_TIMEOUT_MS }); }
    catch { limits.push(`Selector ${wait.selector} did not appear within ${WAIT_TIMEOUT_MS / 1000} s; measured the page as loaded.`); }
    return limits;
  }
  try { await page.goto(url, { waitUntil: wait.kind, timeout: WAIT_TIMEOUT_MS }); }
  catch {
    limits.push(`Wait for ${wait.kind} timed out after ${WAIT_TIMEOUT_MS / 1000} s; fell back to load.`);
    await page.goto(url, { waitUntil: "load" });
  }
  return limits;
}

// After Tab, focus may leave and be pulled back on a later turn. Poll until it is
// inside the dialog and stable for two frames, or until the budget ends while it stays outside.
async function focusAfterTab(page, dialogSelector) {
  await page.evaluate(() => { window.__lumeniFocus = null; });
  await page.keyboard.press("Tab");
  try {
    await page.waitForFunction((selector) => {
      const box = document.querySelector(selector);
      const active = document.activeElement;
      const inside = Boolean(box && active && box.contains(active));
      const key = inside ? `in:${active.outerHTML || ""}` : "out";
      const slot = window.__lumeniFocus || (window.__lumeniFocus = { key: "", n: 0 });
      if (slot.key !== key) { slot.key = key; slot.n = 1; return false; }
      slot.n += 1;
      if (!inside) return false;
      return slot.n >= 2;
    }, dialogSelector, { timeout: FOCUS_SETTLE_MS, polling: "raf" });
  } catch { /* focus stayed outside the dialog for the whole budget */ }
  return page.evaluate((selector) => {
    const box = document.querySelector(selector);
    const active = document.activeElement;
    const inside = Boolean(box && active && box.contains(active));
    return { inside, active: inside && active ? (active.outerHTML || "") : "" };
  }, dialogSelector);
}

// Runs in the page. Records visible text, then clears fields and submits.
function snapshotAndSubmit(form) {
  const shown = (el) => {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").replace(/\s+/g, " ").trim();
  const text = new Map();
  for (const el of document.querySelectorAll("body *")) {
    if (!shown(el)) continue;
    const t = ownText(el);
    if (t) text.set(el, t);
  }
  form.__lumeniPre = new Set(document.querySelectorAll("*"));
  form.__lumeniText = text;
  for (const e of form.elements) if (["INPUT", "TEXTAREA"].includes(e.tagName) && !["hidden", "submit", "button", "checkbox", "radio"].includes(e.type)) e.value = "";
  form.requestSubmit();
}

// Runs in the page after the existing post-submit wait.
function readSubmitResult(form) {
  const shown = (el) => {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").replace(/\s+/g, " ").trim();
  const pre = form.__lumeniPre || new Set();
  const before = form.__lumeniText || new Map();
  const near = (el) => {
    if (form.contains(el)) return true;
    const sib = form.nextElementSibling;
    if (sib && (el === sib || sib.contains(el))) return true;
    for (const field of form.querySelectorAll(":invalid")) {
      const ids = `${field.getAttribute("aria-describedby") || ""} ${field.getAttribute("aria-errormessage") || ""}`.trim().split(/\s+/);
      for (const id of ids) {
        if (!id) continue;
        const ref = document.getElementById(id);
        if (ref && (ref === el || ref.contains(el))) return true;
      }
    }
    return false;
  };
  const announced = (el) => {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const role = (n.getAttribute("role") || "").toLowerCase();
      if (role === "alert") return true;
      const live = (n.getAttribute("aria-live") || "").toLowerCase();
      if ((role === "status" || live === "polite" || live === "assertive") && pre.has(n)) return true;
    }
    const active = document.activeElement;
    const first = form.querySelector(":invalid");
    if (first && active === first) {
      const ids = `${first.getAttribute("aria-describedby") || ""} ${first.getAttribute("aria-errormessage") || ""}`.trim().split(/\s+/);
      for (const id of ids) {
        if (!id) continue;
        const ref = document.getElementById(id);
        if (ref && (ref === el || ref.contains(el) || el.contains(ref))) return true;
      }
    }
    if (active && active !== document.body && active !== document.documentElement && (active === el || active.contains(el)) && !active.matches("input, textarea, select, button, a")) return true;
    return false;
  };
  const newcomers = [];
  for (const el of document.querySelectorAll("body *")) {
    if (!shown(el)) continue;
    const t = ownText(el);
    if (!t || before.get(el) === t || !near(el)) continue;
    newcomers.push({ el, t });
  }
  const inner = newcomers.filter((item) => !newcomers.some((other) => other.el !== item.el && item.el.contains(other.el)));
  const unannounced = inner.filter((item) => !announced(item.el)).map((item) => item.t);
  delete form.__lumeniPre;
  delete form.__lumeniText;
  return {
    invalid: [...form.querySelectorAll(":invalid")].map((e) => ({ selector: e.id ? "#" + e.id : e.tagName.toLowerCase(), error: Boolean(e.getAttribute("aria-describedby") || e.getAttribute("aria-errormessage") || e.nextElementSibling?.matches('[role="alert"], .error, [data-error]')) })),
    focused: document.activeElement?.id || null,
    unannounced,
  };
}

// Explicit primary signals only. Runs in the page against the initial viewport.
function primaryCtaInPage() {
  const shown = (el) => {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden") return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  };
  const excluded = (el) => Boolean(el.closest('header, nav, [role="banner"], [role="toolbar"], table'));
  const describe = (el) => el.id ? "#" + CSS.escape(el.id) : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).map(CSS.escape).join(".") : "");
  const found = new Set();
  for (const el of document.querySelectorAll('[data-variant="primary"], [data-primary], .btn-primary, .button--primary')) {
    if (shown(el) && !excluded(el)) found.add(el);
  }
  for (const form of document.querySelectorAll("form")) {
    const submits = [...form.querySelectorAll('button[type="submit"]')].filter((el) => !excluded(el));
    if (submits.length === 1 && shown(submits[0])) found.add(submits[0]);
  }
  return { selectors: [...found].map(describe) };
}

async function exerciseStates(page, env, vp, options, exercised) {
  const emit = (ruleId, status, selector, state, message, extra = {}) => addEvidence(env, {kind:'state-check', ruleId, status, selector, state, viewport:vp, url:sanitizeUrl(page.url()), message, ...extra}, options.idPrefix);
  const describe = el => el.id ? '#' + CSS.escape(el.id) : el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).map(CSS.escape).join('.') : '');
  const interactive = page.locator('a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])');
  const count = await interactive.count();
  for (let i=0; i<Math.min(count, options.maxHover); i++) {
    const el=interactive.nth(i); if (!await el.isVisible().catch(()=>false)) continue;
    const before=await page.evaluate(measureInPage, {rtlCapable:options.rtlCapable});
    await el.hover({timeout:1000}).catch(()=>{}); exercised.add('hover');
    const after=await page.evaluate(measureInPage, {rtlCapable:options.rtlCapable});
    for (const c of after.contrast) { const b=before.contrast.find(x=>x.selector===c.selector); if (b && b.ratio>=b.required && c.ratio<c.required) emit('hover-contrast','measured',c.selector,'hover',`Text contrast drops to ${c.ratio}:1 on hover.`, {before:b, after:c}); }
  }
  const beforeDisclosure=await page.evaluate(measureInPage,{rtlCapable:options.rtlCapable});
  const opened=await page.evaluate(() => {const list=[...document.querySelectorAll('details:not([open])')];list.forEach(x => { x.open=true; });return list.length;});
  if (opened) { exercised.add('disclosure'); const after=await page.evaluate(measureInPage,{rtlCapable:options.rtlCapable}); for(const c of after.contrast) if(c.ratio<c.required && !beforeDisclosure.contrast.some(b=>b.selector===c.selector)) emit('contrast','measured',c.selector,'disclosure',`Revealed text contrast is ${c.ratio}:1.`,{contrast:c}); }
  const openers = page.locator(isLocalUrl(page.url()) ? 'button[type="button"], button:not([type]):not(form button), [aria-haspopup="dialog"]' : '[aria-haspopup="dialog"]');
  for (let i=0, n=await openers.count(); i<n; i++) {
    const opener=openers.nth(i); if (!await opener.isVisible().catch(()=>false)) continue;
    const name=await opener.evaluate(el => [el.getAttribute('aria-label'),el.getAttribute('title'),el.value,el.textContent,...(el.getAttribute('aria-labelledby') || '').split(/\s+/).map(id=>document.getElementById(id)?.textContent),...[...el.querySelectorAll('img[alt]')].map(img=>img.alt)].filter(Boolean).join(' ')); if (destructiveName(name)) continue;
    const submits=await opener.evaluate(e=>e.matches('button:not([type]), button[type="submit"], input[type="submit"], input[type="image"]') && Boolean(e.form)); if (submits && !canSubmit(page.url(),options.allowSubmit)) continue;
    await opener.click({timeout:1000}).catch(()=>{});
    const dialog=page.locator('[role="dialog"]:visible, dialog[open]:visible').last();
    const opened = await dialog.isVisible().catch(() => false) || await dialog.waitFor({ state: 'visible', timeout: DIALOG_APPEAR_MS }).then(() => true).catch(() => false);
    if (!opened) continue;
    exercised.add('dialog'); const dialogSelector=await dialog.evaluate(describe);
    const trap = await page.evaluate(async selector => {
      const box=document.querySelector(selector); if (!box || box.matches('[aria-modal="true"], dialog[open]')) return false;
      const focusable='a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';
      const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0 && r.height>0 && s.visibility!=='hidden' && !e.disabled;};
      return [...document.querySelectorAll(focusable)].some(e=>!box.contains(e) && visible(e));
    }, dialogSelector);
    if (trap) {
      let stayed=true; const seen=new Set();
      for (let k = 0; k < 60; k++) {
        const state = await focusAfterTab(page, dialogSelector);
        if (!state.inside) { stayed = false; break; }
        if (state.active && seen.has(state.active) && seen.size >= 2) break;
        if (state.active) seen.add(state.active);
      }
      if(stayed && seen.size>=2) emit('focus-trap','candidate',dialogSelector,'focus','Focus remained inside a non-modal container while other controls were available.');
    }
    await page.keyboard.press('Escape');
    const remainsOpen=await dialog.isVisible().catch(()=>false);
    if (remainsOpen) emit('escape-does-not-close','measured',dialogSelector,'dialog','Dialog remains visible after Escape.');
    else await opener.click({timeout:1000}).catch(()=>{});
    const cancel=dialog.getByRole('button',{name:/cancel|close|annuler|fermer|إلغاء|إغلاق/i}).first();
    if (await cancel.count() && await cancel.isVisible().catch(()=>false)) {
      const cancelName=await cancel.evaluate(el=>el.getAttribute('aria-label') || el.textContent || '');
      if (!destructiveName(cancelName)) { const selector=await cancel.evaluate(describe); await cancel.click({timeout:1000}).catch(()=>{}); const restored=await opener.evaluate(el=>document.activeElement===el).catch(()=>false); if (!restored) emit('focus-not-restored','measured',selector,'dialog','Closing the dialog did not restore focus to the opener.'); }
    }
  }
  if (canSubmit(page.url(), options.allowSubmit)) {
    const forms=page.locator('form');
    for (let i=0, n=await forms.count();i<n;i++) {
      const form=forms.nth(i); const selector=await form.evaluate(el => 'form' + (el.id ? '#' + CSS.escape(el.id) : ''));
      await form.evaluate(snapshotAndSubmit);
      await page.waitForTimeout(500); exercised.add('empty-submit');
      const details=await form.evaluate(readSubmitResult);
      if (details.invalid.some(x=>!x.error)) emit('empty-submit','measured',selector,'empty-submit','Empty form has invalid fields without an associated error message.',{invalid:details.invalid, focused:details.focused});
      if (details.unannounced.length) emit('error-not-announced','candidate',selector,'empty-submit','An error appeared after submit but is not in a live region and focus did not move to it.',{details:{texts:details.unannounced.slice(0,5)}});
    }
  }
  const focusSeen=new Set();
  for(let i=0;i<60;i++) {
    await page.keyboard.press('Tab'); exercised.add('focus');
    const focus = await page.evaluate(() => { const el=document.activeElement; if (!el || el===document.body) return null; const s=getComputedStyle(el); return {selector:el.id ? '#'+CSS.escape(el.id) : el.tagName.toLowerCase(), outline:s.outlineStyle+'|'+s.outlineWidth, shadow:s.boxShadow, border:s.borderColor}; });
    if(!focus || focusSeen.has(focus.selector)) break; focusSeen.add(focus.selector);
    const blurred=await page.evaluate(sel=>{const e=document.activeElement; e.blur(); const s=getComputedStyle(e); const x={outline:s.outlineStyle+'|'+s.outlineWidth,shadow:s.boxShadow,border:s.borderColor};e.focus();return x;},focus.selector);
    if (focus.outline===blurred.outline && focus.shadow===blurred.shadow && focus.border===blurred.border) emit('no-visible-focus','candidate',focus.selector,'focus','Focus styling did not change the inspected properties.');
  }
}

async function runFlow(page, env, vp, steps, options, exercised) {
  for (const step of steps) {
    if (!step || !['click','fill','press','hover','wait','capture'].includes(step.action)) throw new UsageError('Invalid flow action');
    const target = step.selector ? page.locator(step.selector).first() : null;
    if (step.action === 'click') { if (!target) throw new UsageError('Flow click needs selector'); const submits=await target.evaluate(e=>e.matches('button:not([type]), button[type="submit"], input[type="submit"], input[type="image"]') && Boolean(e.form)); if(submits && !canSubmit(page.url(),options.allowSubmit)) throw new UsageError('Flow cannot submit on a non-local host without --allow-submit'); await target.click(); }
    if (step.action === 'fill') { if (!target) throw new UsageError('Flow fill needs selector'); await target.fill(String(step.value ?? '')); }
    if (step.action === 'press') { if (target) await target.press(step.key); else await page.keyboard.press(step.key); }
    if (step.action === 'hover') { if (!target) throw new UsageError('Flow hover needs selector'); await target.hover(); }
    if (step.action === 'wait') await page.waitForTimeout(Number(step.ms) || 0);
    if (step.action === 'capture') {
      const state=String(step.label || 'capture'); const m=await page.evaluate(measureInPage,{rtlCapable:options.rtlCapable});
      let screenshot;
      if(options.screenshots){ mkdirSync(options.screenshots,{recursive:true}); screenshot=resolve(options.screenshots,`${vp.name}-${state.replace(/[^a-z0-9_-]/gi,'_')}.png`); await page.screenshot({path:screenshot}); }
      addEvidence(env,{kind:'flow-capture',status:'measured',ruleId:'probe:viewport',message:`Measurements at ${state}`,selector:state,viewport:vp,url:sanitizeUrl(page.url()),state,measurements:m,candidates:summarize(m),manualContrast:m.manualContrast,...(screenshot?{screenshot}: {})},options.idPrefix);
      exercised.add(state);
    }
  }
}

export async function probe({ url, axe = true, wait = { kind: "networkidle" }, rtlCapable = false, idPrefix = "P", states, maxHover = 25, allowSubmit = false, flow, screenshots, viewports, launchOptions }) {
  const { chromium, AxeBuilder } = await loadDeps(axe);
  const browser = await chromium.launch(launchOptions);
  const runLimits = new Set();
  let sawPrimarySignal = false;
  const env = createEnvelope({tool:'lumeni dom_probe',target:sanitizeUrl(url),limits:LIMITS});
  if (axe && !AxeBuilder) runLimits.add('@axe-core/playwright is unavailable; axe was not run.');
  const exercised = new Set();
  const viewportList = viewports ? viewports.split(',').map(s=>{ const m=/^(\d+)x(\d+)$/.exec(s); if(!m || !+m[1] || !+m[2]) throw new UsageError('Invalid --viewports'); return {name:s,width:+m[1],height:+m[2]}; }) : VIEWPORTS;
  const flowData = flow ? JSON.parse(readFileSync(flow, 'utf8')) : null;
  if (flowData && !Array.isArray(flowData.steps)) throw new UsageError('Flow must contain steps array');
  try {
    for (const vp of viewportList) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      if (!allowSubmit) await page.addInitScript(() => {
        const local=()=>location.protocol==='file:' || (['http:','https:'].includes(location.protocol) && ['localhost','127.0.0.1'].includes(location.hostname));
        document.addEventListener('submit',e=>{if(!local()){e.preventDefault();e.stopImmediatePropagation();}},true);
        for(const name of ['submit','requestSubmit']) {const original=HTMLFormElement.prototype[name]; HTMLFormElement.prototype[name]=function(...args){if(local()) return original.apply(this,args);};}
      });
      for (const l of await gotoAndWait(page, url, wait)) runLimits.add(l);
      const m = await page.evaluate(measureInPage, { rtlCapable });
      for (const l of buildLimits(m)) runLimits.add(`${vp.name}: ${l}`);
      const cleanUrl = sanitizeUrl(page.url());
      const entry = {
        kind: "dom-measurement",
        status: "measured", ruleId:"probe:viewport", message:`Measurements at ${vp.name}`, selector:vp.name, state:'initial',
        capturedAt: new Date().toISOString(),
        viewport: vp,
        url: cleanUrl,
        measurements: { lang: m.lang, dir: m.dir, rtlCapable: m.rtlCapable, scrollWidth: m.scrollWidth, clientWidth: m.clientWidth, overflowsHorizontally: m.overflowsHorizontally, interactiveCount: m.targets.length, physicalCssRules: m.physicalCssRules, physicalOffsets: m.physicalOffsets },
        candidates: summarize(m),
        manualContrast: m.manualContrast,
        axe: [],
      };
      if (AxeBuilder) {
        const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        entry.axe = r.violations.map((v) => ({ rule: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 5).map((x) => ({ selector: x.target.join(" "), summary: x.failureSummary })) }));
      }
      addEvidence(env, entry, idPrefix);
      const primary = await page.evaluate(primaryCtaInPage);
      if (primary.selectors.length > 1) addEvidence(env, { kind: 'state-check', ruleId: 'primary-cta-count', status: 'candidate', selector: primary.selectors[0], state: 'initial', viewport: vp, url: cleanUrl, message: `This view has ${primary.selectors.length} controls marked as the primary action.`, details: { selectors: primary.selectors } }, idPrefix);
      if (primary.selectors.length > 0) sawPrimarySignal = true;
      if (statesEnabled(page.url(), states)) await exerciseStates(page, env, vp, {idPrefix, rtlCapable, maxHover, allowSubmit}, exercised);
      if (flowData) await runFlow(page, env, vp, flowData.steps, {idPrefix,rtlCapable,screenshots,allowSubmit}, exercised);
      await context.close();
    }
  } finally {
    await browser.close();
  }
  if (exercised.size) { env.limits = env.limits.filter(x=>!x.startsWith('Only the initial')); env.limits.push(`States exercised: ${[...exercised].join(', ')}.`); }
  if (!sawPrimarySignal) runLimits.add(NO_PRIMARY_SIGNAL);
  env.limits.push(...runLimits); return env;
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) await runMain(async () => {
    const args = parseArgs(process.argv.slice(2));
    if (!args.url) throw new UsageError('--url is required');
    const result = await probe({ ...args, url: normalizeUrl(args.url) });
    writeEnvelope(result, args.out);
});
