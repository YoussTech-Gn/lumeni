import { dirname, posix, join } from "node:path";
import { readFileSync, existsSync } from "node:fs";

export const RULES = [
  { id: "nextjs:segment-states", status: "measured", guardrail: "LUM-STATE-01", summary: "Data route missing loading or error segment" },
  { id: "nextjs:not-found-dynamic", status: "measured", guardrail: "LUM-STATE-01", summary: "Dynamic route missing not-found segment" },
  { id: "nextjs:client-page", status: "candidate", guardrail: "LUM-PERF-01", summary: "Client route entry" },
  { id: "nextjs:raw-img", status: "candidate", guardrail: "LUM-PERF-01", summary: "Raw image element" },
  { id: "nextjs:image-dimensions", status: "measured", guardrail: "LUM-PERF-01", summary: "Next image missing dimensions" },
  { id: "nextjs:font-loader", status: "measured", guardrail: "LUM-PERF-01", summary: "Font loader lacks expected configuration" },
  { id: "nextjs:html-lang-dir", status: "measured", guardrail: "LUM-DIR-01", summary: "HTML locale attributes missing" },
  { id: "nextjs:form-pending", status: "candidate", guardrail: "LUM-FORM-01", summary: "Action form without pending control" },
];
const byId = new Map(RULES.map((r) => [r.id, r]));
export function checkFile({ file, source, ast, ctx = {} }) {
  const out = [], lines = source.split(/\r?\n/), imports = new Set(), fonts = new Set(), localImports = new Map();
  function add(id, loc, message) { const p = loc || { line: 1, column: 0 }; out.push({ ruleId: id, status: byId.get(id).status, line: p.line, column: p.column, snippet: lines[p.line - 1] || "", message }); }
  if (ast?.program) {
    for (const n of ast.program.body) if (n.type === "ImportDeclaration") {
      if (n.source.value === "next/image") for (const s of n.specifiers) if (s.type === "ImportDefaultSpecifier") imports.add(s.local.name);
      if (/^next\/font\//.test(n.source.value)) for (const s of n.specifiers) fonts.add(s.local.name);
      if (n.source.value.startsWith(".")) for (const s of n.specifiers) localImports.set(s.local.name,n.source.value);
    }
    if (/(?:^|\/)(?:page|layout)\.[jt]sx?$/.test(file) && ast.program.directives?.[0]?.value?.value === "use client") add("nextjs:client-page", ast.program.directives[0].loc.start, "The route entry is a client component.");
  }
  function walk(n) {
    if (!n || typeof n !== "object") return;
    if (n.type === "CallExpression" && fonts.has(n.callee?.name)) {
      const options = n.arguments[0];
      const subsets = options?.type === "ObjectExpression" && options.properties.find((p) => !p.computed && (p.key?.name ?? p.key?.value) === "subsets");
      if (!subsets || (ctx.locales || []).some((l) => l.code === "ar") && subsets.value?.type === "ArrayExpression" && !subsets.value.elements.some((v) => v?.value === "arabic")) add("nextjs:font-loader", n.loc.start, "The font configuration lacks the expected subsets.");
    }
    if (n.type === "JSXElement") {
      const o = n.openingElement, tag = o.name?.name, attrs = new Map(o.attributes.filter((a) => a.type === "JSXAttribute").map((a) => [a.name?.name, a.value]));
      if (tag === "img" && /^(?:app|components)\//.test(file)) add("nextjs:raw-img", o.loc.start, "A raw img element is used in application UI.");
      if (imports.has(tag) && !attrs.has("fill") && !(attrs.has("width") && attrs.has("height"))) add("nextjs:image-dimensions", o.loc.start, "A next/image element lacks width and height or fill.");
      if (tag === "html" && /(?:^|\/)layout\.[jt]sx?$/.test(file) && (!attrs.has("lang") || ctx.rtlCapable && !attrs.has("dir") || file.includes("[lang]") && attrs.get("lang")?.value === "en")) add("nextjs:html-lang-dir", o.loc.start, "The HTML element lacks locale-sensitive language or direction attributes.");
      if (tag === "form" && attrs.has("action") && !/\b(?:useFormStatus|useActionState|disabled)\b/.test(source)) {
        let pending = false;
        for (const [name,target] of localImports) if (new RegExp(`<${name}\\b`).test(source.slice(n.start,n.end)) && ctx.root) {
          const base=join(ctx.root,posix.dirname(file),target);
          for (const candidate of [base,...["js","jsx","ts","tsx"].map(ext=>`${base}.${ext}`),...["js","jsx","ts","tsx"].map(ext=>join(base,`index.${ext}`))]) {
            try { if (existsSync(candidate) && /\b(?:useFormStatus|useActionState|disabled)\b/.test(readFileSync(candidate,"utf8"))) pending=true; } catch { /* Unreadable files are reported by the scanner. */ }
          }
        }
        if (!pending) add("nextjs:form-pending", o.loc.start, "This action form has no visible pending-state control in its file or imported child files.");
      }
    }
    for (const [k,v] of Object.entries(n)) { if (["loc", "tokens", "comments"].includes(k)) continue; if (Array.isArray(v)) for (const x of v) walk(x); else if (v && typeof v === "object") walk(v); }
  }
  if (ast) walk(ast);
  const google = source.indexOf("fonts.googleapis.com");
  if (google >= 0) { const b=source.slice(0,google); add("nextjs:font-loader", {line:b.split("\n").length,column:google-b.lastIndexOf("\n")-1}, "A Google Fonts URL is loaded directly."); }
  return out;
}
export function checkProject(ctx) {
  const out = [], files = new Set(ctx.files), changed = new Set(ctx.changed || []);
  function present(dir, name) { for (let d = dir; d === "app" || d.startsWith("app/"); d = posix.dirname(d)) { if (["js","jsx","ts","tsx"].some((ext) => files.has(`${d}/${name}.${ext}`))) return true; if (d === "app") break; } return false; }
  for (const file of files) {
    if (!/^app\/.+\/page\.[jt]sx?$|^app\/page\.[jt]sx?$/.test(file) || changed.size && !changed.has(file)) continue;
    const source = readFileSync(`${ctx.root}/${file}`, "utf8"), dir = posix.dirname(file);
    if (ctx.parsed && !ctx.parsed.has(file)) continue;
    let hasData = false, hasNotFound = false;
    function visit(n) {
      if (!n || typeof n !== "object") return;
      if (n.type === "AwaitExpression" || n.type === "CallExpression" && n.callee?.name === "fetch") hasData = true;
      if (n.type === "CallExpression" && n.callee?.name === "notFound") hasNotFound = true;
      for (const [k,v] of Object.entries(n)) { if (["loc","tokens","comments"].includes(k)) continue; if (Array.isArray(v)) for (const x of v) visit(x); else if (v && typeof v === "object") visit(v); }
    }
    if (ctx.parsed) visit(ctx.parsed.get(file));
    else { hasData = /\b(?:await\b|fetch\s*\()/.test(source); hasNotFound = /\bnotFound\s*\(/.test(source); }
    function add(ruleId, message) { out.push({ ruleId, file, line: 1, column: 0, status: byId.get(ruleId).status, message, snippet: source.split(/\r?\n/)[0] || "" }); }
    if (hasData) for (const state of ["loading", "error"]) if (!present(dir, state)) add("nextjs:segment-states", `The data route has no ${state} file in its segment ancestry.`);
    if (/\[[^/]+\]/.test(file) && hasNotFound && !present(dir, "not-found")) add("nextjs:not-found-dynamic", "The dynamic route calls notFound without a not-found file in its segment ancestry.");
  }
  return out;
}
