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

// Names usable as probe:<check> in build/guardrails.md (see docs/CONTRACTS.md §6).
// Checks marked 5.0 are planned for dom_probe v2.
export const CHECKS = Object.freeze(["targets", "contrast", "placeholder-contrast", "manual-contrast", "physical-css", "physical-offset", "overflow", "axe", "no-visible-focus", "focus-trap", "escape-does-not-close", "focus-not-restored", "empty-submit", "hover-contrast"]);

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

export function parseWait(value) {
  if (["load", "domcontentloaded", "networkidle"].includes(value)) return { kind: value };
  if (typeof value === "string" && value.startsWith("selector:") && value.length > 9) return { kind: "selector", selector: value.slice(9) };
  throw new Error(`Invalid --wait value: ${value} (use load, domcontentloaded, networkidle or selector:<css>)`);
}

export function parseArgs(argv) {
  const args = { url: null, out: null, axe: true, wait: { kind: "networkidle" }, rtlCapable: false, idPrefix: "P" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url") args.url = argv[++i];
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--no-axe") args.axe = false;
    else if (a === "--wait") args.wait = parseWait(argv[++i]);
    else if (a === "--rtl-capable") args.rtlCapable = true;
    else if (a === "--id-prefix") {
      args.idPrefix = argv[++i];
      if (!/^[A-Za-z][A-Za-z0-9]*$/.test(args.idPrefix || "")) throw new Error("--id-prefix must be letters or digits, starting with a letter");
    }
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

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

export async function probe({ url, axe = true, wait = { kind: "networkidle" }, rtlCapable = false, idPrefix = "P" }) {
  const { chromium, AxeBuilder } = await loadDeps(axe);
  const browser = await chromium.launch();
  const evidence = [];
  const runLimits = new Set();
  const runId = makeRunId();
  let n = 0;
  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      for (const l of await gotoAndWait(page, url, wait)) runLimits.add(l);
      const m = await page.evaluate(measureInPage, { rtlCapable });
      for (const l of buildLimits(m)) runLimits.add(`${vp.name}: ${l}`);
      const cleanUrl = sanitizeUrl(page.url());
      const entry = {
        id: formatId(idPrefix, ++n),
        kind: "dom-measurement",
        capturedAt: new Date().toISOString(),
        viewport: vp,
        url: cleanUrl,
        measurements: { lang: m.lang, dir: m.dir, rtlCapable: m.rtlCapable, scrollWidth: m.scrollWidth, clientWidth: m.clientWidth, overflowsHorizontally: m.overflowsHorizontally, interactiveCount: m.targets.length, physicalCssRules: m.physicalCssRules, physicalOffsets: m.physicalOffsets },
        candidates: summarize(m),
        manualContrast: m.manualContrast,
        fingerprint: fingerprint({ kind: "dom-measurement", location: cleanUrl, selector: vp.name }),
      };
      if (AxeBuilder) {
        const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        entry.axe = r.violations.map((v) => ({ rule: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 5).map((x) => ({ selector: x.target.join(" "), summary: x.failureSummary })) }));
      }
      evidence.push(entry);
      await context.close();
    }
  } finally {
    await browser.close();
  }
  return { schema_version: "1.0", tool: "lumeni dom_probe", runId, generatedAt: new Date().toISOString(), target: sanitizeUrl(url), limits: [...LIMITS, ...runLimits], evidence };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const result = await probe({ url: normalizeUrl(args.url), axe: args.axe, wait: args.wait, rtlCapable: args.rtlCapable, idPrefix: args.idPrefix });
    const json = JSON.stringify(result, null, 2);
    if (args.out) writeFileSync(args.out, json + "\n");
    else console.log(json);
  } catch (e) {
    console.error(String(e.message || e));
    // Exit codes shared with Provenia: 2 usage, 3 missing dependency, 4 internal.
    process.exitCode = e.message?.startsWith("MISSING_DEP") ? 3 : /^(Unknown argument|Invalid --wait|--url is required|--id-prefix)/.test(e.message || "") ? 2 : 4;
  }
}
