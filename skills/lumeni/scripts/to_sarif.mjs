#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFlags } from './lib/args.mjs';
import { runMain, VERSION, REPO_URL } from './lib/evidence.mjs';
import { normalize } from './lib/normalize.mjs';
import { RULES as STYLE } from './rules/style.mjs';
import { RULES as WEB } from './rules/web.mjs';
import { RULES as NEXTJS } from './rules/nextjs.mjs';
import { RULES as RN } from './rules/rn.mjs';
import { RULES as COPY } from './copy_lint.mjs';

const KNOWN = new Map([...STYLE, ...WEB, ...NEXTJS, ...RN, ...COPY].map(r => [r.id, r]));
// SARIF artifact URIs must be valid URI references: Next.js segments such as [lang] or (group) need
// percent-encoding (GitHub decodes them back to the repository path).
export const fileUri = file => String(file).replaceAll('\\', '/').split('/').map(encodeURIComponent).join('/');
const level = status => status === 'measured' ? 'warning' : 'note';

function location(e) {
  if (e.file) {
    const region = {};
    if (Number.isInteger(e.line) && e.line > 0) region.startLine = e.line;
    // Lumeni columns are 0-based (docs/CONTRACTS.md §2); SARIF columns are 1-based.
    if (region.startLine && Number.isInteger(e.column) && e.column >= 0) region.startColumn = e.column + 1;
    return { physicalLocation: { artifactLocation: { uri: fileUri(e.file) }, ...(region.startLine ? { region } : {}) } };
  }
  return { logicalLocations: [{ fullyQualifiedName: String(e.selector || e.url || ''), kind: 'element' }] };
}
function message(e) {
  const text = e.message || e.ruleId;
  if (e.file) return text;
  const where = [e.url, e.viewport?.name && `viewport ${e.viewport.name}`, e.state && e.state !== 'initial' && `state ${e.state}`].filter(Boolean).join(', ');
  return where ? `${text} (${where})` : text;
}

// envelopes: parsed JSON documents of any input normalize() accepts (Lumeni 2.0, Kinetia 1.0).
export function toSarif(envelopes, include) {
  const docs = envelopes.map(normalize);
  const entries = docs.flatMap(d => d.findings).filter(e => e.ruleId && (!include || e.status === include));
  const ids = [...new Set(entries.map(e => e.ruleId))];
  const rules = ids.map(id => {
    const known = KNOWN.get(id);
    const status = known?.status || entries.find(e => e.ruleId === id)?.status;
    const guardrail = known?.guardrail || entries.find(e => e.ruleId === id && e.guardrail)?.guardrail;
    return { id, shortDescription: { text: known?.summary || id }, defaultConfiguration: { level: level(status) }, properties: { status, ...(guardrail ? { guardrail } : {}) } };
  });
  const index = new Map(ids.map((id, i) => [id, i]));
  const results = entries.map(e => ({
    ruleId: e.ruleId, ruleIndex: index.get(e.ruleId), level: level(e.status), message: { text: message(e) }, locations: [location(e)],
    ...(e.fingerprint ? { partialFingerprints: { 'lumeni/v1': e.fingerprint } } : {}),
    ...(!e.file ? { properties: { url: e.url, selector: e.selector, viewport: e.viewport, state: e.state } } : {}),
  }));
  const limits = [...new Set(docs.flatMap(d => d.limits))];
  return {
    version: '2.1.0', $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    runs: [{ tool: { driver: { name: 'lumeni', version: VERSION, semanticVersion: VERSION, informationUri: REPO_URL, rules } }, columnKind: 'utf16CodeUnits', results, ...(limits.length ? { properties: { limits } } : {}) }],
  };
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await runMain(() => {
  const a = parseFlags(process.argv.slice(2), { '--in': { key: 'inputs', type: 'repeat', required: true }, '--out': { key: 'out', type: 'string', required: true }, '--include': { key: 'include', type: 'string', choices: ['candidate', 'measured'] } });
  writeFileSync(a.out, JSON.stringify(toSarif(a.inputs.map(f => JSON.parse(readFileSync(f, 'utf8'))), a.include), null, 2) + '\n');
});
