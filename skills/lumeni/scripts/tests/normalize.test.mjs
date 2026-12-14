import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalize } from '../lib/normalize.mjs';
import { diff } from '../lumeni_diff.mjs';
import { toSarif, fileUri } from '../to_sarif.mjs';
import { VERSION, REPO_URL } from '../lib/evidence.mjs';
const fixture = name => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));

const URL_ = 'http://localhost:3000/pay';
const vp = name => ({ name, width: name === 'm' ? 412 : 1440, height: 900 });
const measurement = (name, { contrast = [], targets = [], overflow = false, axe = [] } = {}) => ({
  id: `P-${name}`, kind: 'dom-measurement', status: 'measured', ruleId: 'probe:viewport', message: `Measurements at ${name}`, selector: name, state: 'initial', url: URL_, viewport: vp(name),
  measurements: { overflowsHorizontally: overflow, scrollWidth: overflow ? 500 : 412, clientWidth: 412, physicalCssRules: [], physicalOffsets: [] },
  candidates: { targetsUnder24: targets, targetsUnder24Spaced: [], targetsUnder44: [], contrastBelowRequired: contrast, placeholdersBelowRequired: [] },
  manualContrast: [], axe,
});
const probeRun = (...evidence) => ({ schema_version: '2.0', tool: 'lumeni dom_probe', target: URL_, limits: [], evidence });

test('measurement entries expand into one finding per element and viewport', () => {
  const run = probeRun(measurement('m', { contrast: [{ selector: '#fee', ratio: 3.1, required: 4.5 }], targets: [{ selector: '#x', width: 20, height: 20 }], overflow: true, axe: [{ rule: 'label', help: 'Form elements must have labels', nodes: [{ selector: '#amount' }] }] }), measurement('d'));
  const f = normalize(run).findings;
  assert.deepEqual(f.map(x => x.ruleId).sort(), ['axe:label', 'probe:contrast', 'probe:overflow', 'probe:targets']);
  assert.equal(f.find(x => x.ruleId === 'probe:contrast').status, 'measured');
  assert.equal(f.find(x => x.ruleId === 'probe:targets').status, 'candidate');
  assert.ok(f.every(x => x.viewport.name === 'm' && x.fingerprint && !('severity' in x)));
});

test('the same element at two viewports keeps two fingerprints', () => {
  const c = [{ selector: '#fee', ratio: 3.1, required: 4.5 }];
  const f = normalize(probeRun(measurement('m', { contrast: c }), measurement('d', { contrast: c }))).findings;
  assert.equal(f.length, 2); assert.notEqual(f[0].fingerprint, f[1].fingerprint);
});

test('diff sees probe findings: fixed at one viewport, still failing at another, not re-checked when the viewport was not run', () => {
  const c = [{ selector: '#fee', ratio: 3.1, required: 4.5 }];
  const before = probeRun(measurement('m', { contrast: c }), measurement('d', { contrast: c }));
  const after = probeRun(measurement('m'), measurement('d', { contrast: c }));
  let d = diff(before, after);
  assert.equal(d.fixed.length, 1); assert.equal(d.fixed[0].viewport.name, 'm');
  assert.equal(d.stillFailing.length, 1); assert.equal(d.stillFailing[0].viewport.name, 'd');
  d = diff(before, probeRun(measurement('d', { contrast: c })));
  assert.equal(d.fixed.length, 0); assert.equal(d.notRechecked.length, 1); assert.equal(d.notRechecked[0].viewport.name, 'm');
});

test('Kinetia 1.0 reports are read: FAIL is a measured finding, SKIPPED goes to limits', () => {
  const n = normalize(fixture('kinetia-1.0.json'));
  assert.equal(n.source, 'kinetia');
  assert.deepEqual(n.findings.map(x => [x.ruleId, x.status, x.selector]), [['kinetia:interruption', 'measured', '#drawer']]);
  assert.ok(n.limits.some(l => /direction.*SKIPPED/.test(l)));
  const s = toSarif([fixture('kinetia-1.0.json')]);
  assert.equal(s.runs[0].results.length, 1); assert.equal(s.runs[0].results[0].ruleId, 'kinetia:interruption');
  assert.ok(s.runs[0].properties.limits.some(l => /SKIPPED/.test(l)));
});

test('SARIF: no raw measurement results, 1-based columns, encoded paths, live version and rule metadata', () => {
  const env = { evidence: [
    { kind: 'static', status: 'measured', ruleId: 'nextjs:html-lang-dir', file: 'app/[lang]/layout.jsx', line: 3, column: 0, message: 'm', fingerprint: 'f' },
    measurement('m', { contrast: [{ selector: '#fee', ratio: 3.1, required: 4.5 }] }),
  ] };
  const s = toSarif([env]); const run = s.runs[0];
  assert.ok(!run.results.some(r => r.ruleId === 'probe:viewport'));
  const file = run.results.find(r => r.ruleId === 'nextjs:html-lang-dir');
  assert.equal(file.locations[0].physicalLocation.region.startColumn, 1);
  assert.equal(file.locations[0].physicalLocation.artifactLocation.uri, 'app/%5Blang%5D/layout.jsx');
  assert.equal(run.tool.driver.version, VERSION); assert.equal(run.tool.driver.informationUri, REPO_URL);
  const rule = run.tool.driver.rules[file.ruleIndex];
  assert.equal(rule.id, 'nextjs:html-lang-dir'); assert.equal(rule.defaultConfiguration.level, 'warning'); assert.notEqual(rule.shortDescription.text, rule.id);
  assert.match(run.results.find(r => r.ruleId === 'probe:contrast').message.text, /viewport m/);
  assert.equal(fileUri('a\\b c/(group)/x.tsx'), 'a/b%20c/(group)/x.tsx');
});
