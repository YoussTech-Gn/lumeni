import { test } from "node:test";
import assert from "node:assert/strict";
import { checkFile, RULES } from "../rules/style.mjs";
const parser = await import("@babel/parser").catch((e) => { if (e.code === "ERR_MODULE_NOT_FOUND") return null; throw e; });
const withParser = (name, fn) => test(name, { skip: parser ? false : "optional @babel/parser is not installed" }, fn);
const parse = (...args) => parser.parse(...args);

const check = (source, file = "components/Card.jsx", stack = "web") => checkFile({ file, source, ast: /\.jsx$/.test(file) ? parse(source, { plugins: ["jsx"] }) : null, ctx: { stack } });
const ids = (source, file, stack) => check(source, file, stack).map((f) => f.ruleId);

test("style rule metadata contains the three contracted rules", () => {
  assert.deepEqual(RULES.map((r) => r.id), ["style:type-literals", "style:spacing-literals", "style:hardcoded-color"]);
});
withParser("font sizes flag literals but not token references or theme files", () => {
  assert.ok(ids("const C = () => <div style={{fontSize: 17}} />").includes("style:type-literals"));
  assert.ok(!ids("const C = () => <div style={{fontSize: tokens.body}} />").includes("style:type-literals"));
  assert.deepEqual(ids("const C = () => <div style={{fontSize: 17}} />", "theme/Card.jsx"), []);
  assert.ok(ids(".card { font-size: 17px; }", "card.css").includes("style:type-literals"));
});
withParser("spacing flags off-grid values, not grid values", () => {
  assert.ok(ids("const C = () => <div style={{padding: 7}} />").includes("style:spacing-literals"));
  assert.ok(!ids("const C = () => <div style={{padding: 8}} />").includes("style:spacing-literals"));
  assert.ok(ids(".card { margin-left: 7px; }", "card.css").includes("style:spacing-literals"));
});
withParser("web colors flag inline and CSS literals, not tokens or native colors", () => {
  assert.ok(ids("const C = () => <div style={{color: '#fff'}} />").includes("style:hardcoded-color"));
  assert.ok(!ids("const C = () => <div style={{color: colors.text}} />").includes("style:hardcoded-color"));
  assert.ok(!ids("const C = () => <div style={{color: '#fff'}} />", "components/Card.jsx", "expo").includes("style:hardcoded-color"));
  assert.ok(ids(".card { color: red; }", "card.css").includes("style:hardcoded-color"));
});
