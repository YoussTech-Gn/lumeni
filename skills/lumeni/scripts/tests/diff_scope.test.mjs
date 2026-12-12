import test from 'node:test';
import assert from 'node:assert/strict';
import { diff } from '../lumeni_diff.mjs';
import { lint } from '../copy_lint.mjs';
import { audit } from '../static_audit.mjs';

const root = name => new URL(`../../../../bench/fixtures/${name}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

test('copy_lint: a full rerun re-checks every file, so cleaned findings are fixed', () => {
  const before = lint({ root: root('copy/bad') });
  const after = lint({ root: root('copy/clean') });
  assert.deepEqual(after.scope, ['.']);
  const d = diff(before, after);
  assert.equal(d.notRechecked.length, 0);
  assert.equal(d.fixed.length + d.stillFailing.length, before.evidence.length);
  assert.ok(d.fixed.length > 0);
  assert.equal(d.new.length, 0);
});

test('static_audit: --changed narrows the scope, other files stay not rechecked', async (t) => {
  let parser;
  try { parser = await import('@babel/parser'); } catch { return t.skip('@babel/parser not installed'); }
  const before = await audit({ root: root('expo') });
  const after = await audit({ root: root('expo'), changed: ['components/rn-physical-style.bad.jsx'] });
  assert.deepEqual(after.scope, ['components/rn-physical-style.bad.jsx']);
  const d = diff(before, after);
  assert.equal(d.stillFailing.length, 1);
  assert.equal(d.fixed.length, 0);
  assert.equal(d.notRechecked.length, before.evidence.length - 1);
  assert.ok(parser);
});
