#!/usr/bin/env node
// Lumeni DOM probe: optional Tier 2 measurement helper.
// Usage: node scripts/dom_probe.mjs --url <url|file://...> [--out evidence.json] [--no-axe]
// Needs (installed on demand, see references/tooling.md): playwright, @axe-core/playwright.
// It measures the DOM. It is not a screen-reader test and not a conformance certificate.

import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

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

export function parseArgs(argv) {
  const args = { url: null, out: null, axe: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url") args.url = argv[++i];
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--no-axe") args.axe = false;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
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
function measureInPage() {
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
  const targets = [...document.querySelectorAll(SELECTOR)].filter(visible).map((el) => {
    const r = el.getBoundingClientRect();
    return { selector: describe(el), width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10 };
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
  const backdrop = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c && c.a === 1) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const textNodes = [...document.querySelectorAll("body *")].filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
  const contrast = [];
  for (const el of textNodes.slice(0, 400)) {
    const s = getComputedStyle(el);
    const fg = parse(s.color);
    if (!fg || fg.a < 1) continue; // translucent text: needs manual measurement
    const bg = backdrop(el);
    const l1 = lum(fg), l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const size = parseFloat(s.fontSize);
    const bold = parseInt(s.fontWeight, 10) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);
    contrast.push({ selector: describe(el), ratio: Math.round(ratio * 100) / 100, required: large ? 3 : 4.5, fontSizePx: size, large });
  }
  const placeholders = [...document.querySelectorAll("input[placeholder], textarea[placeholder]")].filter(visible).map((el) => {
    const ph = parse(getComputedStyle(el, "::placeholder").color);
    const bg = backdrop(el);
    if (!ph) return null;
    const l1 = lum(ph), l2 = lum(bg);
    return { selector: describe(el), ratio: Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100, required: 4.5 };
  }).filter(Boolean);
  const physical = [];
  for (const sheet of document.styleSheets) {
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of rules || []) {
      const t = rule.cssText || "";
      if (/\b(margin|padding)-(left|right)\s*:|\btext-align\s*:\s*(left|right)\b|\b(left|right)\s*:\s*-?\d/.test(t)) physical.push(t.slice(0, 120));
    }
  }
  const root = document.documentElement;
  return {
    lang: root.getAttribute("lang"),
    dir: root.getAttribute("dir"),
    scrollWidth: root.scrollWidth,
    clientWidth: root.clientWidth,
    overflowsHorizontally: root.scrollWidth > root.clientWidth + 1,
    targets,
    contrast,
    placeholders,
    physicalCssRules: physical.slice(0, 20),
  };
}

export function summarize(m) {
  return {
    targetsUnder24: m.targets.filter((t) => t.width < 24 || t.height < 24),
    targetsUnder44: m.targets.filter((t) => (t.width < 44 || t.height < 44) && !(t.width < 24 || t.height < 24)),
    contrastBelowRequired: m.contrast.filter((c) => c.ratio < c.required),
    placeholdersBelowRequired: m.placeholders.filter((c) => c.ratio < c.required),
  };
}

async function loadDeps(wantAxe) {
  let chromium, AxeBuilder = null;
  try { ({ chromium } = await import("playwright")); }
  catch { throw new Error("MISSING_DEP: playwright is not installed. Run: cd scripts && npm install && npx playwright install chromium (or fall back to Tier 0/1)."); }
  if (wantAxe) {
    try { AxeBuilder = (await import("@axe-core/playwright")).default; }
    catch { console.error("warn: @axe-core/playwright not installed; skipping axe."); }
  }
  return { chromium, AxeBuilder };
}

export async function probe({ url, axe = true }) {
  const { chromium, AxeBuilder } = await loadDeps(axe);
  const browser = await chromium.launch();
  const evidence = [];
  let n = 0;
  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "load" });
      const m = await page.evaluate(measureInPage);
      const entry = {
        id: `E${String(++n).padStart(2, "0")}`,
        kind: "dom-measurement",
        capturedAt: new Date().toISOString(),
        viewport: vp,
        url: sanitizeUrl(page.url()),
        measurements: { lang: m.lang, dir: m.dir, scrollWidth: m.scrollWidth, clientWidth: m.clientWidth, overflowsHorizontally: m.overflowsHorizontally, interactiveCount: m.targets.length, physicalCssRules: m.physicalCssRules },
        candidates: summarize(m),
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
  return { schema_version: "1.0", tool: "lumeni dom_probe", generatedAt: new Date().toISOString(), target: sanitizeUrl(url), limits: LIMITS, evidence };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const result = await probe({ url: normalizeUrl(args.url), axe: args.axe });
    const json = JSON.stringify(result, null, 2);
    if (args.out) writeFileSync(args.out, json + "\n");
    else console.log(json);
  } catch (e) {
    console.error(String(e.message || e));
    process.exitCode = e.message?.startsWith("MISSING_DEP") ? 2 : 1;
  }
}
