import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnvelope } from '../lib/evidence.mjs';
import { toSarif } from '../to_sarif.mjs';
import { diff } from '../lumeni_diff.mjs';
import { mergeAxe } from '../merge_axe.mjs';
import { isLocalUrl, statesEnabled, canSubmit, destructiveName } from '../dom_probe.mjs';
import { readFileSync } from 'node:fs';
const fixture = name => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));

test('host safety and destructive names', () => {
  assert.equal(isLocalUrl('file:///x'), true); assert.equal(isLocalUrl('https://localhost.evil/a'), false);
  assert.equal(statesEnabled('https://example.com', undefined), false); assert.equal(statesEnabled('https://example.com','auto'), true);
  assert.equal(canSubmit('https://example.com', false), false); assert.equal(canSubmit('http://127.0.0.1/', false), true);
  for (const s of ['Delete account', 'Pay now', 'Envoyer', 'إرسال']) assert.equal(destructiveName(s), true);
  assert.equal(destructiveName('Close'), false);
});
test('SARIF required fields and levels', () => {
  const s=toSarif([{evidence:[{ruleId:'a',status:'measured',file:'src/a.js',line:2,message:'A',fingerprint:'one'},{ruleId:'b',status:'candidate',url:'https://example.com',selector:'#x',message:'B'}]}]);
  assert.equal(s.version,'2.1.0'); assert.equal(s.runs[0].tool.driver.name,'lumeni');
  const subset=fixture('sarif-required-subset.json');
  for (const [part, obj] of Object.entries({root:s,run:s.runs[0],driver:s.runs[0].tool.driver,result:s.runs[0].results[0]})) for (const key of subset[part]) assert.ok(key in obj, `${part}.${key} is required`);
  assert.deepEqual(s.runs[0].results.map(x=>x.level),['warning','note']);
  assert.equal(s.runs[0].results[0].locations[0].physicalLocation.region.startLine,2);
  assert.equal(s.runs[0].results[1].locations[0].logicalLocations[0].fullyQualifiedName,'#x');
});
test('diff uses four buckets and does not mark unchecked locations fixed', () => {
  const before=fixture('diff-before.json');
  const after=fixture('diff-after.json');
  const d=diff(before,after); assert.deepEqual(Object.values(d).map(x=>x.length),[1,1,1,1]);
});
test('axe violations become measured evidence without severity', () => {
  const e=mergeAxe(createEnvelope({tool:'probe',target:'https://example.com'}),fixture('axe-sample.json'));
  assert.equal(e.evidence[0].ruleId,'axe:label'); assert.equal(e.evidence[0].selector,'#field'); assert.equal(e.evidence[0].status,'measured'); assert.equal('severity' in e.evidence[0],false);
});
test('diff does not treat an unexercised state as fixed', () => {
  const before={evidence:[{kind:'state-check',ruleId:'hover-contrast',status:'measured',url:'https://example.test/',selector:'#x',state:'hover'}]};
  const after={limits:[],evidence:[{kind:'dom-measurement',url:'https://example.test/'}]};
  assert.equal(diff(before,after).notRechecked.length,1);
  after.limits=['States exercised: focus, hover.'];
  assert.equal(diff(before,after).fixed.length,1);
});
