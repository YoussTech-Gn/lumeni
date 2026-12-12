// Conservative literal checks: token/theme paths are excluded and computed values are ignored.
export const RULES = [
  { id: "style:type-literals", status: "candidate", guardrail: "LUM-TYPE-01", summary: "Literal font sizes outside token files" },
  { id: "style:spacing-literals", status: "candidate", guardrail: "LUM-SPACE-01", summary: "Spacing literals outside the four-pixel grid" },
  { id: "style:hardcoded-color", status: "candidate", guardrail: "LUM-COLOR-01", summary: "Literal colors outside token files" },
];

const themePath = /(?:^|\/)(?:theme|tokens|design-system)(?:\/|\.[^/]+$|$)|(?:^|\/)tailwind\.config\.[^/]+$/i;
const namedColors = new Set(`aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen`.split(" "));
const isColor = (value) => /^(?:#[\da-f]{3,8}|rgba?\([^)]*\))$/i.test(value) || namedColors.has(value.toLowerCase());
const space = /^(?:margin|padding)(?:Top|Right|Bottom|Left|Start|End|Horizontal|Vertical)?$|^gap$|^rowGap$|^columnGap$/;
const cssSpace = /^(?:margin|padding)(?:-(?:top|right|bottom|left|inline|block|inline-start|inline-end|block-start|block-end))?$|^(?:row-|column-)?gap$/;

export function checkFile({ file, source, ast, ctx = {} }) {
  if (themePath.test(file.replace(/\\/g, "/"))) return [];
  const out = [];
  const lines = source.split(/\r?\n/);
  function report(id, line, column, message) {
    out.push({ ruleId: id, status: "candidate", line, column, snippet: lines[line - 1] || "", message });
  }
  function walk(node, inStyle = false) {
    if (!node || typeof node !== "object") return;
    const isStyleProp = node.type === "JSXAttribute" && node.name?.name === "style";
    const isStyleSheet = node.type === "CallExpression" && node.callee?.type === "MemberExpression" && node.callee.object?.name === "StyleSheet" && node.callee.property?.name === "create";
    const active = inStyle || isStyleProp || isStyleSheet;
    if (node.type === "ObjectProperty" && !node.computed) {
      const key = node.key?.name ?? node.key?.value;
      const val = node.value;
      const loc = node.loc?.start;
      if (loc && val?.type === "NumericLiteral") {
        if (key === "fontSize") report("style:type-literals", loc.line, loc.column, "A component uses a numeric font size literal.");
        if (space.test(String(key)) && val.value % 4 !== 0) report("style:spacing-literals", loc.line, loc.column, "A spacing literal is outside the four-pixel grid.");
      }
      if (loc && active && !["rn", "expo"].includes(ctx.stack) && val?.type === "StringLiteral" && isColor(val.value)) report("style:hardcoded-color", loc.line, loc.column, "An inline style contains a literal color.");
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === "loc" || key === "tokens" || key === "comments") continue;
      if (Array.isArray(value)) for (const child of value) walk(child, active);
      else if (value && typeof value === "object") walk(value, active);
    }
  }
  if (ast) walk(ast);
  if (/\.(?:css|scss)$/i.test(file)) {
    const declaration = /([\w-]+)\s*:\s*([^;{}]+)\s*(?:;|(?=\}))/g;
    let m;
    while ((m = declaration.exec(source))) {
      const key = m[1].toLowerCase(), value = m[2].trim();
      const before = source.slice(0, m.index), line = before.split("\n").length, column = m.index - (before.lastIndexOf("\n") + 1);
      const numeric = value.match(/^(-?\d+(?:\.\d+)?)(?:px)?$/i);
      if (key === "font-size" && numeric) report("style:type-literals", line, column, "A stylesheet uses a numeric font size literal.");
      if (cssSpace.test(key) && numeric && Number(numeric[1]) % 4 !== 0) report("style:spacing-literals", line, column, "A spacing literal is outside the four-pixel grid.");
      if (! ["rn", "expo"].includes(ctx.stack) && /(?:^|-)color$|^background$/.test(key) && isColor(value)) report("style:hardcoded-color", line, column, "A stylesheet contains a literal color.");
    }
  }
  return out;
}
