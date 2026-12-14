import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkFile } from "../rules/web.mjs";
import { audit } from "../static_audit.mjs";

const parser = await import("@babel/parser").catch((error) => {
  if (error.code === "ERR_MODULE_NOT_FOUND") return null;
  throw error;
});
const withParser = (name, fn) => test(name, { skip: !parser && "optional @babel/parser is not installed" }, fn);
const click = "web:div-onclick";
const paste = "web:paste-blocked";

function findings(ruleId, source, file = "Example.tsx") {
  const ast = file.endsWith(".tsx") ? parser.parse(source, { plugins: ["jsx", "typescript"] }) : null;
  return checkFile({ file, source, ast }).filter((finding) => finding.ruleId === ruleId);
}

withParser("JSX click findings cover the listed DOM tags and locate the opening element", () => {
  for (const tag of ["div", "span", "li", "td", "img", "p", "section", "article"]) {
    const indentation = "  ";
    const result = findings(click, `const view = (\n${indentation}<${tag}\n    onClick={open} />\n);`);
    assert.equal(result.length, 1, tag);
    assert.equal(result[0].line, 2, tag);
    assert.equal(result[0].column, indentation.length, tag);
    assert.equal(result[0].status, "measured", tag);
  }
});

withParser("JSX click exemptions cover roles, keyboard handlers, spreads, and components", () => {
  for (const element of [
    '<div role="button" onClick={open} />',
    "<div role={undefined} onClick={open} />",
    "<div onKeyDown={open} onClick={open} />",
    "<span onKeyUp={open} onClick={open} />",
    "<p onKeyPress={open} onClick={open} />",
    "<section onClick={open} {...props} />",
    "<section {...props} onClick={open} />",
    "<Card onClick={open} />",
    "<UI.div onClick={open} />",
    "<button onClick={open} />",
    "<div />",
  ]) {
    assert.deepEqual(findings(click, `const view = ${element};`), [], element);
  }
});

test("HTML click findings use real tag attributes and respect exemptions", () => {
  const indentation = "   ";
  const source = `<!-- <div onclick="open()"> -->
${indentation}<DIV title="Count > 0; role=button" ONCLICK='open()'></DIV>
<span onclick=open()>Open</span>
<div onclick="open()" role=""></div>
<div onclick="open()" onkeydown="open()"></div>
<div onclick="open()" onkeyup="open()"></div>
<span onclick="open()" onkeypress="open()"></span>
<div data-onclick="open()"></div>
<article onclick="open()"></article>
<span-icon onclick="open()"></span-icon>
<script>const text = '<span onclick="open()">';</script>`;
  const result = findings(click, source, "example.html");
  assert.deepEqual(result.map(({ line, column }) => [line, column]), [[2, indentation.length], [3, 0]]);
});

withParser("JSX paste findings recognize inline functions calling the first parameter", () => {
  for (const element of [
    "<input onPaste={event => event.preventDefault()} />",
    "<textarea onPaste={(event) => { event.preventDefault(); }} />",
    "<input onPaste={function (event) { event.preventDefault(); }} />",
    "<textarea onPaste={(event: ClipboardEvent) => event.preventDefault()} />",
    '<input onPaste={(event = fallback) => event["preventDefault"]()} />',
  ]) {
    const result = findings(paste, `const view = ${element};`);
    assert.equal(result.length, 1, element);
    assert.equal(result[0].column, "const view = ".length, element);
    assert.equal(result[0].status, "measured", element);
  }
});

withParser("JSX paste ignores named handlers, false returns, and unrelated calls", () => {
  for (const element of [
    "<input onPaste={handlePaste} />",
    "<input onPaste={() => false} />",
    "<textarea onPaste={(event) => false} />",
    "<textarea onPaste={function (event) { return false; }} />",
    "<input onPaste={() => event.preventDefault()} />",
    "<input onPaste={(first, second) => second.preventDefault()} />",
    "<input onPaste={(event) => other.preventDefault()} />",
    "<input onPaste={(event) => { const later = () => event.preventDefault(); }} />",
    "<input onPaste={(event) => { if (enabled) { const { event } = other; event.preventDefault(); } }} />",
    "<input onPaste={(event) => { try { read(); } catch (event) { event.preventDefault(); } }} />",
    "<input onPaste={(event) => { event.preventDefault; }} />",
    "<Field onPaste={(event) => event.preventDefault()} />",
    "<div onPaste={(event) => event.preventDefault()} />",
  ]) {
    assert.deepEqual(findings(paste, `const view = ${element};`), [], element);
  }
});

test("HTML paste finds inline cancellation on fields only", () => {
  const source = `<input onpaste="return false" />
  <textarea ONPASTE='if (event.clipboardData) event.preventDefault ( );'></textarea>
<input onpaste="return true">
<input onpaste="return
false">
<input onpaste="console.log('event.preventDefault()')">
<input data-onpaste="return false">
<input title='onpaste="return false"'>
<div onpaste="return false"></div>
<!-- <input onpaste="return false"> -->
<textarea><input onpaste="return false"></textarea>`;
  const result = findings(paste, source, "example.html");
  assert.deepEqual(result.map(({ line, column }) => [line, column]), [[1, 0], [2, 2]]);
});

withParser("both rules follow static_audit changed-file scope", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "lumeni-web-rules-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = "const view = <><div onClick={open} /><input onPaste={e => e.preventDefault()} /></>;";
  writeFileSync(join(root, "included.jsx"), source);
  writeFileSync(join(root, "excluded.jsx"), source);

  const result = await audit({ root, stack: "web", changed: ["included.jsx"] });
  assert.deepEqual(result.evidence.map(({ ruleId, file, guardrail }) => [ruleId, file, guardrail]), [
    [click, "included.jsx", "LUM-A11Y-01"],
    [paste, "included.jsx", "LUM-FORM-01"],
  ]);
});
