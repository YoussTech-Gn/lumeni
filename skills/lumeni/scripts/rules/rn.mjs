// State-branch detection is conservative: only app screens with a recognized request and no recognized state branch are candidates.
import { readFileSync } from "node:fs";
import { join, posix } from "node:path";
export const RULES = [
  { id: "rn:icon-only-label", status: "measured", guardrail: "LUM-A11Y-01", summary: "Unnamed pressable" },
  { id: "rn:touchable-opacity", status: "candidate", guardrail: "LUM-A11Y-01", summary: "TouchableOpacity import" },
  { id: "rn:touch-target-hitslop", status: "candidate", guardrail: "LUM-TOUCH-01", summary: "Small pressable without hit slop" },
  { id: "rn:physical-style", status: "measured", guardrail: "LUM-DIR-01", summary: "Physical style in RTL project" },
  { id: "rn:directional-icon", status: "candidate", guardrail: "LUM-DIR-01", summary: "Directional icon without mirroring" },
  { id: "rn:scrollview-map", status: "candidate", guardrail: "LUM-PERF-01", summary: "Mapped children in ScrollView" },
  { id: "rn:keyboard-avoiding-behavior", status: "measured", guardrail: "LUM-FORM-01", summary: "KeyboardAvoidingView without behavior" },
  { id: "rn:textinput-no-keyboard-handling", status: "candidate", guardrail: "LUM-FORM-01", summary: "TextInput without keyboard handling" },
  { id: "rn:hardcoded-safe-area", status: "candidate", guardrail: "LUM-STATE-01", summary: "Screen with hardcoded safe area" },
  { id: "rn:font-scaling-disabled", status: "measured", guardrail: "LUM-A11Y-02", summary: "Text scaling restricted" },
  { id: "rn:modal-no-request-close", status: "measured", guardrail: "LUM-A11Y-01", summary: "Native modal without back handler" },
  { id: "rn:hardcoded-color", status: "candidate", guardrail: "LUM-COLOR-01", summary: "Hardcoded native color" },
  { id: "rn:alert-success", status: "candidate", guardrail: "LUM-STATE-01", summary: "Success alert" },
  { id: "rn:hardcoded-string", status: "measured", guardrail: "LUM-COPY-01", summary: "Text literal in localized project" },
  { id: "rn:force-rtl-no-reload", status: "candidate", guardrail: "LUM-DIR-01", summary: "RTL change without reload" },
  { id: "rn:state-branches", status: "candidate", guardrail: "LUM-STATE-01", summary: "Network screen without state branches" },
];
const lookup = new Map(RULES.map((r) => [r.id, r]));
export function checkFile({ file, source, ast, ctx = {} }) {
  if (!ast) return [];
  const out = [], lines = source.split(/\r?\n/), screen = /^app\//.test(file), theme = /(?:^|\/)(?:theme|tokens|design-system)(?:\/|\.|$)/i.test(file);
  let nativeModal = false, textInput = null, hasStateBranch = false, hasRequest = false, rootViewChecked = false;
  function add(ruleId, n, message) { const loc = n?.loc?.start || {line:1,column:0}; out.push({ ruleId, status: lookup.get(ruleId).status, line: loc.line, column: loc.column, snippet: lines[loc.line - 1] || "", message }); }
  function hasText(n) {
    if (!n || typeof n !== "object") return false;
    if (n.type === "JSXElement" && n.openingElement.name?.name === "Text" && n.children.some(c => c.type === "JSXText" && c.value.trim() || c.type === "JSXExpressionContainer" && (c.expression.type === "StringLiteral" && c.expression.value.trim() || c.expression.type !== "JSXEmptyExpression" && c.expression.type !== "StringLiteral"))) return true;
    return Object.entries(n).some(([k,v]) => !["loc","comments","tokens"].includes(k) && (Array.isArray(v) ? v.some(hasText) : v && typeof v === "object" && hasText(v)));
  }
  function walk(n, inStyle = false) {
    if (!n || typeof n !== "object") return;
    const styleContext = inStyle || n.type === "JSXAttribute" && n.name?.name === "style" || n.type === "CallExpression" && n.callee?.type === "MemberExpression" && n.callee.object?.name === "StyleSheet" && n.callee.property?.name === "create" || n.type === "VariableDeclarator" && /^(?:styles?|\w+Style)$/.test(n.id?.name || "");
    if (["IfStatement", "ConditionalExpression", "LogicalExpression"].includes(n.type)) {
      const condition = n.type === "LogicalExpression" ? n.left : n.test;
      if (condition && /\b(?:isLoading|loading|isPending|error|isError)\b|\.length\s*===?\s*0/.test(source.slice(condition.start, condition.end))) hasStateBranch = true;
    }
    if (n.type === "ImportDeclaration" && n.source.value === "react-native") {
      if (n.specifiers.some((s) => s.imported?.name === "TouchableOpacity")) add("rn:touchable-opacity", n, "TouchableOpacity is imported.");
      if (n.specifiers.some((s) => s.imported?.name === "Modal")) nativeModal = true;
    }
    if (n.type === "JSXElement") {
      const o=n.openingElement, tag=o.name?.name, attrs=new Map(o.attributes.filter((a)=>a.type === "JSXAttribute").map((a)=>[a.name?.name,a.value])), text=source.slice(n.start,n.end);
      if (attrs.has("ListEmptyComponent")) hasStateBranch = true;
      if (screen && !rootViewChecked && /^(?:View|SafeAreaView|ScrollView)$/.test(tag || "")) {
        rootViewChecked = true;
        const style=attrs.get("style")?.expression;
        if (style?.type === "ObjectExpression" && style.properties.some(p => /^(?:paddingTop|marginTop)$/.test(p.key?.name || "") && p.value?.type === "NumericLiteral" && p.value.value >= 20)) add("rn:hardcoded-safe-area",o,"The screen root uses a hardcoded top inset.");
      }
      const press = /^(?:Pressable|TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback|Button)$/.test(tag || "");
      if (press && !attrs.has("accessibilityLabel") && !attrs.has("aria-label") && !attrs.has("title") && !o.attributes.some(a => a.type === "JSXSpreadAttribute") && !hasText(n)) add("rn:icon-only-label", o, "This pressable has no static text or accessible label.");
      if (press && !attrs.has("hitSlop")) {
        const obj=attrs.get("style")?.expression;
        if (obj?.type === "ObjectExpression") {
          const dims=new Map(obj.properties.filter(p=>p.type === "ObjectProperty" && !p.computed && p.value?.type === "NumericLiteral").map(p=>[p.key?.name ?? p.key?.value,p.value.value]));
          const padding=(a,b,axis) => (dims.get(a) ?? dims.get(axis) ?? dims.get("padding") ?? 0) + (dims.get(b) ?? dims.get(axis) ?? dims.get("padding") ?? 0);
          if (dims.has("width") && dims.get("width") + padding("paddingLeft","paddingRight","paddingHorizontal") < 44 || dims.has("height") && dims.get("height") + padding("paddingTop","paddingBottom","paddingVertical") < 44) add("rn:touch-target-hitslop", o, "A small pressable has no hitSlop or sufficient padding.");
        }
      }
      if (/^(?:Icon|.*Icon)$/.test(tag || "") && /(?:chevron|arrow|caret)[-_]?(?:left|right|back|forward)/i.test(text) && !/scaleX|I18nManager\.isRTL/.test(source)) add("rn:directional-icon", o, "A directional icon has no visible RTL mirroring.");
      if (tag === "ScrollView" && /\.map\s*\(/.test(text)) add("rn:scrollview-map", o, "A ScrollView renders mapped children.");
      if (tag === "KeyboardAvoidingView" && !attrs.has("behavior")) add("rn:keyboard-avoiding-behavior", o, "KeyboardAvoidingView has no behavior property.");
      if (tag === "TextInput" && !textInput) textInput=o;
      if (tag === "Modal" && nativeModal && !attrs.has("onRequestClose")) add("rn:modal-no-request-close", o, "A native Modal has no onRequestClose property.");
      if (attrs.get("allowFontScaling")?.expression?.value === false || attrs.get("maxFontSizeMultiplier")?.expression?.type === "NumericLiteral" && attrs.get("maxFontSizeMultiplier").expression.value < 1.3) add("rn:font-scaling-disabled", o, "Text scaling is disabled or restricted below 1.3.");
      if (tag === "Text" && (ctx.i18nLibs || []).length && n.children.some((c)=>c.type === "JSXText" && c.value.trim())) add("rn:hardcoded-string", o, "Text contains a literal in a localized project.");
    }
    if (n.type === "ObjectProperty" && !n.computed) {
      const key=n.key?.name ?? n.key?.value, value=n.value;
      if (styleContext && ctx.rtlCapable && (/^(?:marginLeft|marginRight|paddingLeft|paddingRight|left|right|borderLeftWidth|borderRightWidth)$/.test(key) || key === "textAlign" && value?.type === "StringLiteral" && /^(?:left|right)$/.test(value.value))) add("rn:physical-style", n, "A physical style is used in an RTL-capable project.");
      if (styleContext && !theme && value?.type === "StringLiteral" && /^(?:#fff|#ffffff|#000|#000000|white)$/i.test(value.value) && /color|background|border/i.test(key)) add("rn:hardcoded-color", n, "A native style contains a literal color.");
    }
    if (n.type === "CallExpression") {
      const callee = source.slice(n.callee.start,n.callee.end);
      if (/^(?:useQuery|useSWR|fetch|axios(?:\.[\w]+)?)$/.test(callee)) hasRequest = true;
      if (callee === "Alert.alert" && n.arguments[0]?.type === "StringLiteral" && /success|succès|réussi|نجاح|تم بنجاح/i.test(n.arguments[0].value)) add("rn:alert-success", n, "An alert announces success.");
      if (/^I18nManager\.(?:forceRTL|allowRTL)$/.test(callee) && !/reloadAsync|DevSettings\.reload|restart/i.test(source)) add("rn:force-rtl-no-reload", n, "An RTL setting changes without a visible reload or restart reference.");
    }
    for (const [k,v] of Object.entries(n)) { if (["loc","comments","tokens"].includes(k)) continue; if (Array.isArray(v)) for (const x of v) walk(x,styleContext); else if (v && typeof v === "object") walk(v,styleContext); }
  }
  walk(ast);
  let ancestorKeyboard = false;
  if (textInput && screen && ctx.root) {
    for (let dir=posix.dirname(file); dir === "app" || dir.startsWith("app/"); dir=posix.dirname(dir)) {
      for (const ext of ["js","jsx","ts","tsx"]) {
        const ancestor=`${dir}/_layout.${ext}`;
        if (ctx.files?.includes(ancestor)) {
          try { if (/KeyboardAvoidingView|KeyboardAwareScrollView|react-native-keyboard-controller/.test(readFileSync(join(ctx.root,ancestor),"utf8"))) ancestorKeyboard=true; } catch { /* The scanner reports unreadable files. */ }
        }
      }
      if (dir === "app") break;
    }
  }
  if (textInput && !ancestorKeyboard && !/KeyboardAvoidingView|KeyboardAwareScrollView|react-native-keyboard-controller/.test(source)) add("rn:textinput-no-keyboard-handling", textInput, "A TextInput has no visible keyboard handling in this file or known ancestor layouts.");
  if (screen && /headerShown\s*:\s*false/.test(source) && !/useSafeAreaInsets|SafeAreaView/.test(source)) add("rn:hardcoded-safe-area", ast.program, "The screen hides its header without a visible safe-area handler.");
  if (screen && hasRequest && !hasStateBranch) add("rn:state-branches", ast.program, "The network screen has no recognized loading, empty, or error branch.");
  return out;
}
