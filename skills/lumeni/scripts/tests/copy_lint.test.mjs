// node --test "skills/lumeni/scripts/tests/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  RULES, lint, normalizeArabic, extractPlaceholders, frenchSpacingIssues, digitMix, latinPunctInArabic,
  findConcatenation, parseMessageFile, isErrorKey,
} from "../copy_lint.mjs";

const script = fileURLToPath(new URL("../copy_lint.mjs", import.meta.url));
const repo = fileURLToPath(new URL("../../../../", import.meta.url));
const patterns = JSON.parse(readFileSync(fileURLToPath(new URL("../copy_patterns.json", import.meta.url)), "utf8"));

const EXPECTED_RULES = [
  ["copy:missing-key", "measured"],
  ["copy:untranslated", "candidate"],
  ["copy:placeholder-mismatch", "measured"],
  ["copy:plural-categories", "measured"],
  ["copy:concatenation", "candidate"],
  ["copy:ar-latin-punct", "measured"],
  ["copy:ar-mixed-digits", "measured"],
  ["copy:fr-nbsp", "measured"],
  ["copy:fr-register", "candidate"],
  ["copy:suspect-phrase", "candidate"],
  ["copy:error-no-action", "candidate"],
  ["copy:exclaim-error", "candidate"],
  ["copy:length-risk", "candidate"],
];

function project(files) {
  const dir = mkdtempSync(join(tmpdir(), "lumeni-copy-"));
  for (const [rel, content] of Object.entries(files)) {
    const p = join(dir, ...rel.split("/"));
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  return dir;
}

function evidence(files, opts = {}) {
  return lint({ root: project(files), ...opts }).evidence;
}

function ids(ev) {
  return ev.map((e) => e.ruleId);
}

function pair(en, fr, extra = {}) {
  return evidence({
    "locales/en.json": JSON.stringify(en),
    "locales/fr.json": JSON.stringify(fr),
    ...extra.files,
  }, extra.opts);
}

test("RULES lists the 13 copy ids with contract status and guardrail", () => {
  assert.deepEqual(RULES.map((r) => [r.id, r.status, r.guardrail]), EXPECTED_RULES.map(([id, status]) => [id, status, "LUM-COPY-01"]));
});

test("suspect lists keep the EN, FR and AR seed phrases and action verbs", () => {
  const blob = JSON.stringify(patterns.suspects);
  for (const needle of [
    "Oops", "Something went wrong", "Please try again later", "seamless", "effortless", "unlock", "elevate",
    "empower", "supercharge", "your journey", "delve", "fast-paced",
    "Oups", "Une erreur", "Veuillez réessayer", "hésitez", "Découvrez", "Libérez", "sans effort",
    "en toute simplicité", "Cliquez ici", "Votre voyage", "Débloquez",
    "عذراً", "المحاولة لاحقاً", "قم ب", "تمت عملية", "بكل سهولة", "بسلاسة", "أطلق العنان", "رحلتك", "شلون",
  ]) assert.ok(blob.includes(needle), needle);
  for (const lang of ["en", "fr", "ar"]) assert.ok(patterns.actionVerbs[lang].length >= 8, lang);
  for (const p of patterns.suspects) {
    assert.equal(p.note, "Judgment");
    assert.ok(p.suggestion);
    assert.ok(p.kind === "phrase" || p.kind === "regex");
  }
});

test("normalizeArabic folds alef, drops diacritics and tatweel", () => {
  assert.equal(normalizeArabic("أَطْـــلِقِ"), "اطلق");
  assert.equal(normalizeArabic("إِسْم"), "اسم");
  assert.equal(normalizeArabic("آ"), "ا");
  assert.equal(normalizeArabic("عذراً"), "عذرا");
  assert.equal(normalizeArabic("بكل سهولة"), "بكل سهولة");
});

test("extractPlaceholders keeps {name}, {{name}} and %s as multisets", () => {
  assert.deepEqual(extractPlaceholders("Hello {name} {{title}} %s %s"), ["%s", "%s", "{name}", "{{title}}"]);
  assert.deepEqual(extractPlaceholders("{count, plural, one {# item} other {# items}}"), ["{count}"]);
  assert.deepEqual(extractPlaceholders("%1$s and %s"), ["%s", "%s"]);
  assert.deepEqual(extractPlaceholders("no placeholders"), []);
  assert.notDeepEqual(extractPlaceholders("Hi {name}"), extractPlaceholders("Hi {{name}}"));
});

test("french spacing accepts U+00A0 and U+202F and rejects a normal space or no space", () => {
  for (const punct of [";", ":", "!", "?"]) {
    for (const sp of ["\u00A0", "\u202F"]) assert.deepEqual(frenchSpacingIssues(`Bonjour${sp}${punct}`), [], punct + sp);
    assert.ok(frenchSpacingIssues(`Bonjour ${punct}`).length, `space before ${punct}`);
    assert.ok(frenchSpacingIssues(`Bonjour${punct}`).length, `no space before ${punct}`);
  }
  for (const open of ["\u00A0", "\u202F"]) {
    for (const close of ["\u00A0", "\u202F"]) assert.deepEqual(frenchSpacingIssues(`«${open}mot${close}»`), []);
  }
  assert.ok(frenchSpacingIssues("« mot »").length);
  assert.ok(frenchSpacingIssues("«mot»").length);
  assert.ok(frenchSpacingIssues("Bonjour\u2009:").length);
  assert.deepEqual(frenchSpacingIssues("Envoyé à 14:30."), []);
  assert.deepEqual(frenchSpacingIssues("En semaine de 08:00 à 18:00."), []);
  assert.deepEqual(frenchSpacingIssues("https://maree.example/aide"), []);
  assert.ok(frenchSpacingIssues("Aide : https://maree.example/aide").length);
});

test("digit mixes follow the two pairs in the rule", () => {
  assert.deepEqual(digitMix("12\u0663"), ["ASCII and Arabic-Indic"]);
  assert.deepEqual(digitMix("\u0661\u0662\u06F3"), ["Arabic-Indic and Eastern Arabic-Indic"]);
  assert.deepEqual(digitMix("12\u06F3"), []);
  assert.deepEqual(digitMix("1250"), []);
  assert.deepEqual(digitMix("\u0661\u0662"), []);
});

test("latin punctuation in Arabic ignores Arabic comma, semicolon and question mark", () => {
  assert.ok(latinPunctInArabic("هل تريد المتابعة, ثم الإرسال?").length >= 1);
  assert.deepEqual(latinPunctInArabic("هل تريد المتابعة\u060c ثم الإرسال\u061f"), []);
  assert.deepEqual(latinPunctInArabic("Hello, world?"), []);
});

test("findConcatenation flags plus and templates, not a comment or a single call", () => {
  assert.deepEqual(findConcatenation('const x = t("a");\n'), []);
  assert.deepEqual(findConcatenation('const s = `${t("a")}`;\n'), []);
  assert.deepEqual(findConcatenation('// t("a") + "b"\nconst x = 1;\n'), []);
  assert.deepEqual(findConcatenation('return t("a") + " now";\n'), [1]);
  assert.deepEqual(findConcatenation('return t("a") + t("b");\n'), [1]);
  assert.deepEqual(findConcatenation('const s = `${t("a")} items`;\n'), [1]);
  assert.deepEqual(findConcatenation('const s = `${t("a")}${t("b")}`;\n'), [1]);
  assert.deepEqual(findConcatenation('const s = `${t("a")}\nitems`;\n'), [1]);
});

test("JSON flattens nested keys and keeps the key line", () => {
  const text = '{\n  "outer": {\n    "inner": "hi"\n  }\n}\n';
  const parsed = parseMessageFile("en.json", text);
  assert.deepEqual(parsed.problems, []);
  assert.equal(parsed.messages.length, 1);
  assert.equal(parsed.messages[0].key, "outer.inner");
  assert.equal(parsed.messages[0].value, "hi");
  assert.equal(parsed.messages[0].line, 3);
  assert.equal(parseMessageFile("a.json", '{ "a": "\\u0663" }\n').messages[0].value, "\u0663");
  assert.ok(parseMessageFile("bad.json", "{").problems.length);
});

test("YAML keeps flat key: value lines and reports anything else", () => {
  const flat = parseMessageFile("en.yaml", "title: Hello\n# note\ncount: \"Two\"\n");
  assert.deepEqual(flat.problems, []);
  assert.deepEqual(flat.messages.map((m) => [m.key, m.value, m.line]), [["title", "Hello", 1], ["count", "Two", 3]]);
  const nested = parseMessageFile("en.yml", "title: Hello\nnested:\n  a: B\n");
  assert.equal(nested.messages.length, 1);
  assert.equal(nested.messages[0].key, "title");
  assert.ok(nested.problems.length);
});

test("JS and TS message files read object literals and skip dynamic values", () => {
  const exp = parseMessageFile("en.js", 'export default {\n  hello: "Hi",\n  nest: {\n    title: "T"\n  }\n};\n');
  assert.deepEqual(exp.problems, []);
  assert.equal(exp.messages.find((m) => m.key === "hello").line, 2);
  assert.equal(exp.messages.find((m) => m.key === "nest.title").value, "T");
  assert.equal(exp.messages.find((m) => m.key === "nest.title").line, 4);
  const mod = parseMessageFile("en.ts", 'const x = 1;\nmodule.exports = {\n  hello: "Hi"\n};\n');
  assert.equal(mod.messages[0].value, "Hi");
  assert.equal(mod.messages[0].line, 3);
  const dyn = parseMessageFile("en.js", 'export default {\n  hello: "Hi",\n  count: 1 + 2,\n  who: `Hello ${name}`\n};\n');
  assert.equal(dyn.messages.length, 1);
  assert.ok(dyn.problems.some((p) => p.includes("count")));
  assert.ok(dyn.problems.some((p) => p.includes("who")));
});

test("missing-key reports both directions and ignores a matched catalogue", () => {
  const bad = pair({ title: "Hello", onlyEn: "Receipt" }, { title: "Bonjour", onlyFr: "Reçu" });
  const miss = bad.filter((e) => e.ruleId === "copy:missing-key");
  assert.equal(miss.length, 2);
  assert.ok(miss.some((e) => e.message.includes("onlyEn") && e.message.includes("fr")));
  assert.ok(miss.some((e) => e.message.includes("onlyFr") && e.file.endsWith("fr.json")));
  assert.equal(pair({ title: "Hello" }, { title: "Bonjour" }).some((e) => e.ruleId === "copy:missing-key"), false);
});

test("untranslated ignores length 3, glossary brands and real translations", () => {
  assert.ok(ids(pair({ title: "abcd" }, { title: "abcd" })).includes("copy:untranslated"));
  assert.equal(ids(pair({ title: "abc" }, { title: "abc" })).includes("copy:untranslated"), false);
  const dir = project({ "locales/en.json": '{"title":"abcd"}', "locales/fr.json": '{"title":"abcd"}', "glossary.json": '["abcd"]' });
  assert.equal(lint({ root: dir, glossary: join(dir, "glossary.json") }).evidence.some((e) => e.ruleId === "copy:untranslated"), false);
  assert.equal(ids(pair({ title: "Hello" }, { title: "Bonjour" })).includes("copy:untranslated"), false);
});

test("placeholder mismatch compares {name}, {{name}} and %s against the base", () => {
  assert.ok(ids(pair({ hello: "Hello {name}" }, { hello: "Bonjour" })).includes("copy:placeholder-mismatch"));
  assert.ok(ids(pair({ hello: "Hello {name}" }, { hello: "Bonjour {{name}}" })).includes("copy:placeholder-mismatch"));
  assert.ok(ids(pair({ paid: "Paid %s" }, { paid: "Payé %s %s" })).includes("copy:placeholder-mismatch"));
  assert.equal(ids(pair(
    { items: "{count, plural, one {# item} other {# items}}" },
    { items: "{count, plural, one {# élément} other {# éléments}}" },
  )).includes("copy:placeholder-mismatch"), false);
  assert.equal(ids(pair({ paid: "Paid %1$s" }, { paid: "Payé %s" })).includes("copy:placeholder-mismatch"), false);
});

test("plurals require Arabic categories and other elsewhere, not French many", () => {
  const ar = (items) => evidence({
    "locales/en.json": JSON.stringify({ items: "{count, plural, one {#} other {#}}" }),
    "locales/ar.json": JSON.stringify({ items }),
  }).filter((e) => e.ruleId === "copy:plural-categories");
  const warn = ar("{count, plural, zero {لا} one {واحد} other {#}}");
  assert.equal(warn.length, 1);
  assert.equal(warn[0].status, "measured");
  assert.match(warn[0].message, /warning/);
  assert.match(warn[0].message, /two/);
  assert.equal(ar("{count, plural, zero {0} one {1} two {2} few {3} many {11} other {#}}").length, 0);
  const fr = (items) => evidence({
    "locales/en.json": JSON.stringify({ items: "{count, plural, one {#} other {#}}" }),
    "locales/fr.json": JSON.stringify({ items }),
  }).filter((e) => e.ruleId === "copy:plural-categories");
  assert.equal(fr("{count, plural, one {# élément} other {# éléments}}").length, 0);
  assert.equal(fr("{count, plural, one {#} many {#} other {#}}").length, 0);
  assert.equal(fr("{count, plural, one {# élément}}").length, 1);
  assert.equal(evidence({
    "locales/en.json": JSON.stringify({ items: "{count, plural, one {# item}}" }),
    "locales/fr.json": JSON.stringify({ items: "{count, plural, one {#} other {#}}" }),
  }).some((e) => e.ruleId === "copy:plural-categories" && e.file.endsWith("en.json")), true);
});

test("Arabic suspect phrases match after alef, diacritic and tatweel folding", () => {
  const ev = evidence({
    "locales/en.json": JSON.stringify({ intro: "Send", plain: "Send" }),
    "locales/ar.json": JSON.stringify({ intro: "أَطْـــلِقِ العنان", plain: "إرسال المبلغ" }),
  });
  const hits = ev.filter((e) => e.ruleId === "copy:suspect-phrase");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].key, "intro");
  const dialect = evidence({
    "locales/en.json": JSON.stringify({ q: "How" }),
    "locales/ar.json": JSON.stringify({ q: "شلون نكمل" }),
  });
  assert.ok(dialect.some((e) => e.ruleId === "copy:suspect-phrase"));
  const msa = evidence({
    "locales/en.json": JSON.stringify({ q: "How" }),
    "locales/ar.json": JSON.stringify({ q: "كيف نكمل" }),
  });
  assert.equal(msa.some((e) => e.ruleId === "copy:suspect-phrase"), false);
});

test("French register flags tu mixed with vous and accepts one register", () => {
  const mixed = pair(
    { a: "Your code", b: "Your balance" },
    { a: "Ton code est prêt", b: "Votre solde est à jour" },
  );
  assert.equal(mixed.filter((e) => e.ruleId === "copy:fr-register").length, 1);
  assert.equal(pair({ a: "Your code" }, { a: "Votre code est prêt" }).some((e) => e.ruleId === "copy:fr-register"), false);
  assert.equal(pair({ a: "Your code" }, { a: "Ton code est prêt" }).some((e) => e.ruleId === "copy:fr-register"), false);
});

test("error rules require an error key, and a verb or second sentence is enough", () => {
  const bare = pair({ errorNetwork: "Saved.", title: "Hello!" }, { errorNetwork: "Enregistré.", title: "Bonjour." });
  assert.ok(bare.some((e) => e.ruleId === "copy:error-no-action" && e.key === "errorNetwork"));
  assert.equal(bare.some((e) => e.ruleId === "copy:exclaim-error"), false);
  const acted = pair(
    { errorNetwork: "Retry the connection.", errorPayment: "Check the amount!" },
    { errorNetwork: "Réessayez.", errorPayment: "Vérifiez le montant." },
  );
  assert.equal(acted.some((e) => e.ruleId === "copy:error-no-action"), false);
  assert.ok(acted.some((e) => e.ruleId === "copy:exclaim-error" && e.key === "errorPayment"));
  const two = pair(
    { errorNetwork: "The connection failed. Check your network and try again." },
    { errorNetwork: "La connexion a échoué. Vérifiez le réseau et réessayez." },
  );
  assert.equal(two.some((e) => e.ruleId === "copy:error-no-action" || e.ruleId === "copy:exclaim-error"), false);
});

test("length-risk flags a short control only past twice the base and 32 characters", () => {
  const ten = "1234567890";
  assert.equal(pair({ saveButton: ten }, { saveButton: "12345678901234" }).some((e) => e.ruleId === "copy:length-risk"), false);
  assert.equal(pair({ saveButton: ten }, { saveButton: "x".repeat(31) }).some((e) => e.ruleId === "copy:length-risk"), false);
  const hit = pair({ saveButton: ten }, { saveButton: "x".repeat(32) }).find((e) => e.ruleId === "copy:length-risk");
  assert.ok(hit);
  assert.match(hit.message, /32 characters/);
  assert.match(hit.message, /\(10\)/);
  assert.equal(pair({ save: ten }, { save: "x".repeat(40) }).some((e) => e.ruleId === "copy:length-risk"), false);
});

test("error keys ignore err inside transfer and referral", () => {
  assert.equal(isErrorKey("errors.errorNetwork"), true);
  assert.equal(isErrorKey("errors.errorPaymentDeclined"), true);
  assert.equal(isErrorKey("networkError"), true);
  assert.equal(isErrorKey("notifications.transferReceivedTitle"), false);
  assert.equal(isErrorKey("notifications.referralBody"), false);
  const ev = evidence({
    "locales/en.json": JSON.stringify({
      errorNetwork: "Saved.",
      transferReceivedTitle: "Money received",
      referralBody: "Your referral reward is waiting in the wallet.",
    }),
  });
  assert.ok(ev.some((e) => e.ruleId === "copy:error-no-action" && e.key === "errorNetwork"));
  assert.equal(ev.some((e) => e.ruleId === "copy:error-no-action" && e.key !== "errorNetwork"), false);
});

test("unlock skips account recovery and êtes is not a tu form", () => {
  const ev = evidence({
    "locales/en.json": JSON.stringify({
      unlockAccountButton: "Unlock account",
      promo: "Unlock insights",
    }),
    "locales/fr.json": JSON.stringify({
      unlockAccountButton: "Déverrouiller le compte",
      promo: "Découvrez",
      errorNetwork: "Vous êtes hors ligne. Vérifiez la connexion et réessayez.",
      mixed: "Ton code et votre solde.",
      mixedTes: "Regarde tes amis et votre solde.",
    }),
  });
  const suspects = ev.filter((e) => e.ruleId === "copy:suspect-phrase").map((e) => `${e.file}:${e.key}`);
  assert.ok(suspects.includes("locales/en.json:promo"));
  assert.equal(suspects.includes("locales/en.json:unlockAccountButton"), false);
  assert.equal(suspects.includes("locales/fr.json:errorNetwork"), false);
  assert.ok(suspects.includes("locales/fr.json:mixed"));
  assert.ok(suspects.includes("locales/fr.json:mixedTes"));
});

test("fr-nbsp and Arabic digit rules stay on the values that contain them", () => {
  const fr = pair({ confirm: "Confirm." }, { confirm: "«Confirmez :" });
  assert.ok(fr.some((e) => e.ruleId === "copy:fr-nbsp"));
  const ok = pair({ confirm: "Confirm." }, { confirm: "«\u202FConfirmez\u00A0:" });
  assert.equal(ok.some((e) => e.ruleId === "copy:fr-nbsp"), false);
  const en = evidence({
    "locales/en.json": JSON.stringify({ confirm: "Hello : world" }),
    "locales/fr.json": JSON.stringify({ confirm: "Bonjour\u202F:" }),
  });
  assert.equal(en.some((e) => e.ruleId === "copy:fr-nbsp"), false);
  const mixed = evidence({
    "locales/en.json": JSON.stringify({ amount: "Balance 12" }),
    "locales/ar.json": JSON.stringify({ amount: "الرصيد 12\u0663" }),
  });
  assert.ok(mixed.some((e) => e.ruleId === "copy:ar-mixed-digits"));
  const easternOnly = evidence({
    "locales/en.json": JSON.stringify({ amount: "Balance 12" }),
    "locales/ar.json": JSON.stringify({ amount: "الرصيد 12\u06F3" }),
  });
  assert.equal(easternOnly.some((e) => e.ruleId === "copy:ar-mixed-digits"), false);
});

test("concatenation is reported from source and not from a comment", () => {
  const ev = evidence({
    "locales/en.json": "{}",
    "locales/fr.json": "{}",
    "src/Balance.jsx": "export function BalanceLine({ t }) {\n  return t(\"balanceLine\") + \" \" + t(\"amount\");\n}\n",
  });
  assert.deepEqual(ids(ev), ["copy:concatenation"]);
  assert.equal(ev[0].file, "src/Balance.jsx");
  assert.equal(ev[0].line, 2);
  assert.equal(ev[0].status, "candidate");
  const clean = evidence({
    "locales/en.json": "{}",
    "src/Balance.jsx": "// t(\"a\") + t(\"b\")\nexport const x = t(\"balanceLine\");\n",
  });
  assert.equal(clean.some((e) => e.ruleId === "copy:concatenation"), false);
});

test("evidence entries are copy findings with C ids and no severity", () => {
  const ev = pair({ errorPayment: "Payment failed!" }, { errorPayment: "Paiement reçu." });
  assert.ok(ev.length >= 1);
  ev.forEach((e, i) => {
    assert.equal(e.id, `C-${String(i + 1).padStart(2, "0")}`);
    assert.equal(e.kind, "copy");
    assert.equal(e.guardrail, "LUM-COPY-01");
    assert.equal("severity" in e, false);
    assert.match(e.fingerprint, /^[0-9a-f]{40}$/);
  });
});

test("the copy fixtures cover every measured rule and the clean tree is quiet", () => {
  const measured = RULES.filter((r) => r.status === "measured").map((r) => r.id);
  const bad = lint({ root: join(repo, "bench/fixtures/copy/bad") });
  for (const id of measured) assert.ok(bad.evidence.some((e) => e.ruleId === id), id);
  assert.equal(bad.evidence.some((e) => e.ruleId === "copy:plural-categories" && /warning/.test(e.message)), true);
  const clean = lint({ root: join(repo, "bench/fixtures/copy/clean") });
  assert.deepEqual(clean.evidence, []);
  assert.deepEqual(clean.locales, ["ar", "en", "fr"]);
  assert.equal(clean.base, "en");
  assert.equal(clean.tool, "lumeni copy_lint");
});

test("CLI exits 0, 1 and 2", () => {
  const run = (args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
  const bad = join(repo, "bench/fixtures/copy/bad");
  const clean = join(repo, "bench/fixtures/copy/clean");
  assert.equal(run(["--root", bad]).status, 0);
  assert.equal(run(["--root", bad, "--fail-on-findings", "measured"]).status, 1);
  assert.equal(run(["--root", clean, "--fail-on-findings", "measured"]).status, 0);
  assert.equal(run(["--root", clean, "--fail-on-findings", "any"]).status, 0);
  assert.equal(run(["--bogus"]).status, 2);
  assert.equal(run([]).status, 2);
  assert.equal(run(["--root", join(repo, "missing-copy-root")]).status, 2);
  const out = join(tmpdir(), `lumeni-copy-out-${process.pid}.json`);
  const written = run(["--root", clean, "--out", out]);
  assert.equal(written.status, 0);
  assert.equal(written.stdout, "");
  const env = JSON.parse(readFileSync(out, "utf8"));
  assert.equal(env.schema_version, "2.0");
  assert.equal(env.evidence.length, 0);
});
