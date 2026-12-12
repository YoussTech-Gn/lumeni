export const RULES = [
  { id: "web:icon-only-name", status: "measured", guardrail: "LUM-A11Y-01", summary: "Unnamed icon-only control" },
  { id: "web:placeholder-as-label", status: "measured", guardrail: "LUM-FORM-01", summary: "Placeholder without a label" },
  { id: "web:viewport-zoom-blocked", status: "measured", guardrail: "LUM-A11Y-02", summary: "Viewport blocks zoom" },
  { id: "web:physical-css", status: "measured", guardrail: "LUM-DIR-01", summary: "Physical CSS in RTL project" },
  { id: "web:tailwind-physical", status: "measured", guardrail: "LUM-DIR-01", summary: "Physical Tailwind utility in RTL project" },
  { id: "web:arabic-letterspacing", status: "candidate", guardrail: "LUM-TYPE-02", summary: "Letter spacing applied to Arabic" },
  { id: "web:reduced-motion", status: "candidate", guardrail: "LUM-MOTION-01", summary: "Motion without a reduced-motion rule" },
];

export function checkFile({ file, source, ast, ctx = {} }) {
  const found = [], lines = source.split(/\r?\n/), css = /\.css$/i.test(file);
  const metadata = new Map(RULES.map((r) => [r.id, r]));
  function add(id, line, column, message) { found.push({ ruleId: id, status: metadata.get(id).status, line, column, snippet: lines[line - 1] || "", message }); }
  function at(i) { const before = source.slice(0, i); return [before.split("\n").length, i - before.lastIndexOf("\n") - 1]; }
  function hasText(children) {
    return children.some((c) => c.type === "JSXText" && c.value.trim() || c.type === "JSXExpressionContainer" && (c.expression.type !== "JSXEmptyExpression") || c.type === "JSXElement" && hasText(c.children));
  }
  function walk(n, ancestors = []) {
    if (!n || typeof n !== "object") return;
    if (n.type === "JSXElement") {
      const o = n.openingElement, tag = o.name?.name;
      const attrs = new Map(o.attributes.filter((a) => a.type === "JSXAttribute").map((a) => [a.name?.name, a.value]));
      const loc = o.loc.start;
      const visible = hasText(n.children);
      if (["button", "a"].includes(tag) && !visible && !attrs.has("aria-label") && !attrs.has("aria-labelledby") && !attrs.has("title")) add("web:icon-only-name", loc.line, loc.column, "This control has no static text or accessible name.");
      const id = attrs.get("id")?.type === "StringLiteral" ? attrs.get("id").value : null;
      const wrapped = ancestors.some((p) => p.type === "JSXElement" && p.openingElement.name?.name === "label");
      let associated = false;
      if (id && ast?.program) {
        function findLabel(x) {
          if (!x || typeof x !== "object" || associated) return;
          if (x.type === "JSXOpeningElement" && x.name?.name === "label" && x.attributes.some((a) => a.type === "JSXAttribute" && a.name?.name === "htmlFor" && a.value?.value === id)) associated = true;
          for (const [k,v] of Object.entries(x)) { if (["loc","tokens","comments"].includes(k)) continue; if (Array.isArray(v)) for (const y of v) findLabel(y); else if (v && typeof v === "object") findLabel(v); }
        }
        findLabel(ast.program);
      }
      const uncertain = o.attributes.some((a) => a.type === "JSXSpreadAttribute") || attrs.get("id")?.type === "JSXExpressionContainer";
      if (tag === "input" && attrs.has("placeholder") && !attrs.has("aria-label") && !attrs.has("aria-labelledby") && !wrapped && !associated && !uncertain) add("web:placeholder-as-label", loc.line, loc.column, "This input has a placeholder but no identifiable label.");
      if (tag === "meta" && /viewport/i.test(attrs.get("name")?.value || "") && /(?:maximum-scale\s*=\s*1(?:\.0*)?(?:\s*[,;]|\s*$)|user-scalable\s*=\s*no)/i.test(attrs.get("content")?.value || "")) add("web:viewport-zoom-blocked", loc.line, loc.column, "The viewport declaration restricts zoom.");
      const classes = attrs.get("className")?.value || attrs.get("class")?.value || "";
      if (ctx.rtlCapable && /(?:^|\s)(?:[\w-]+:)*-?(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|text-left|text-right)(?:-|\s|$)/.test(classes)) add("web:tailwind-physical", loc.line, loc.column, "This class uses a physical direction in an RTL-capable project.");
      if ((ctx.locales || []).some((l) => l.code === "ar") && /[\u0600-\u06ff]/.test(source.slice(n.start, n.end)) && /\btracking-/.test(classes)) add("web:arabic-letterspacing", loc.line, loc.column, "A component containing Arabic text uses letter spacing.");
    }
    for (const [k, v] of Object.entries(n)) {
      if (["loc", "comments", "tokens"].includes(k)) continue;
      if (Array.isArray(v)) for (const x of v) walk(x, [...ancestors,n]);
      else if (v && typeof v === "object") walk(v, [...ancestors,n]);
    }
  }
  if (ast) walk(ast);
  if (/\.html?$/i.test(file)) {
    const names = /<(button|a)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
    for (const m of source.matchAll(names)) {
      if (!/\b(?:aria-label|aria-labelledby|title)\s*=/.test(m[2]) && !m[3].replace(/<[^>]*>/g, "").trim()) { const [l,c]=at(m.index); add("web:icon-only-name",l,c,"This control has no text or accessible name."); }
    }
    for (const m of source.matchAll(/<input\b[^>]*>/gi)) {
      const tag=m[0], id=tag.match(/\bid\s*=\s*(["'])(.*?)\1/i)?.[2];
      const labeled = /\b(?:aria-label|aria-labelledby)\s*=/i.test(tag) || id && [...source.matchAll(/<label\b[^>]*\bfor\s*=\s*(["'])(.*?)\1/gi)].some(x=>x[2]===id);
      const prefix=source.slice(0,m.index).toLowerCase(), wrapped=prefix.lastIndexOf("<label") > prefix.lastIndexOf("</label");
      if (/\bplaceholder\s*=/i.test(tag) && !labeled && !wrapped) { const [l,c]=at(m.index); add("web:placeholder-as-label",l,c,"This input has a placeholder but no identifiable label."); }
    }
    for (const m of source.matchAll(/<meta\b[^>]*>/gi)) if (/\bname\s*=\s*["']viewport["']/i.test(m[0]) && /(?:maximum-scale\s*=\s*1(?:\.0*)?(?:\s*[,;"']|\s*$)|user-scalable\s*=\s*no)/i.test(m[0])) { const [l,c]=at(m.index); add("web:viewport-zoom-blocked",l,c,"The viewport declaration restricts zoom."); }
    if (ctx.rtlCapable) for(const m of source.matchAll(/\bclass\s*=\s*(["'])(.*?)\1/gi)) if (/(?:^|\s)(?:[\w-]+:)*-?(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|text-left|text-right)(?:-|\s|$)/.test(m[2])) { const [l,c]=at(m.index); add("web:tailwind-physical",l,c,"This class uses a physical direction in an RTL-capable project."); }
  }
  if (css) {
    const physical = /\b(?:margin|padding|border)-(?:left|right)(?:-[\w-]+)?\s*:|\b(?:left|right)\s*:|\btext-align\s*:\s*(?:left|right)\b/gi;
    if (ctx.rtlCapable) for (const m of source.matchAll(physical)) { const [l,c]=at(m.index); add("web:physical-css", l, c, "A stylesheet uses a physical direction in an RTL-capable project."); }
    if ((ctx.locales || []).some((l) => l.code === "ar")) for (const m of source.matchAll(/(?:\[lang\s*=\s*["']?ar["']?\]|:lang\(ar\))[^{}]*\{[^{}]*\bletter-spacing\s*:/gi)) { const [l,c]=at(m.index); add("web:arabic-letterspacing", l, c, "An Arabic selector declares letter spacing."); }
    if (/\b(?:animation|transition)(?:-[\w-]+)?\s*:/.test(source) && !ctx.hasReducedMotion) { const m = source.match(/\b(?:animation|transition)(?:-[\w-]+)?\s*:/); const [l,c]=at(m.index); add("web:reduced-motion", l, c, "Motion is declared without a project reduced-motion rule."); }
  }
  return found;
}
