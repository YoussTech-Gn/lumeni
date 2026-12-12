#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFlags } from './lib/args.mjs';
import { runMain } from './lib/evidence.mjs';

export function toSarif(envelopes, include) {
  const entries = envelopes.flatMap(x => x.evidence || []).filter(e => e.ruleId && (!include || e.status === include));
  const rules = [...new Set(entries.map(e => e.ruleId))].map(id => ({ id, shortDescription: { text: id } }));
  const results = entries.map(e => {
    const loc = e.file ? { physicalLocation: { artifactLocation: { uri: e.file.replaceAll('\\', '/') }, ...(e.line ? { region: { startLine: e.line } } : {}) } } : { logicalLocations: [{ fullyQualifiedName: String(e.selector || '') }] };
    return { ruleId: e.ruleId, level: e.status === 'measured' ? 'warning' : 'note', message: { text: e.message || e.ruleId }, locations: [loc], ...(e.fingerprint ? { partialFingerprints: { 'lumeni/v1': e.fingerprint } } : {}), ...(!e.file ? { properties: { url: e.url, viewport: e.viewport, state: e.state } } : {}) };
  });
  return { version: '2.1.0', $schema: 'https://json.schemastore.org/sarif-2.1.0.json', runs: [{ tool: { driver: { name: 'lumeni', version: '5.0.0', informationUri: 'https://github.com/YoussTech-Gn/lumeni', rules } }, results }] };
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await runMain(() => {
  const a = parseFlags(process.argv.slice(2), { '--in': { key: 'inputs', type: 'repeat', required: true }, '--out': { key: 'out', type: 'string', required: true }, '--include': { key: 'include', type: 'string', choices: ['candidate', 'measured'] } });
  writeFileSync(a.out, JSON.stringify(toSarif(a.inputs.map(f => JSON.parse(readFileSync(f, 'utf8'))), a.include), null, 2) + '\n');
});
