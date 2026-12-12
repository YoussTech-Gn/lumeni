#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFlags } from './lib/args.mjs';
import { addEvidence, runMain, writeEnvelope } from './lib/evidence.mjs';

export function mergeAxe(envelope, axe) {
  for (const violation of axe.violations || []) for (const node of violation.nodes || []) {
    addEvidence(envelope, { kind: 'axe', status: 'measured', ruleId: `axe:${violation.id}`, message: violation.help || violation.id, url: axe.url || envelope.target, selector: (node.target || []).join(' '), impact: node.impact || violation.impact || null }, 'A');
  }
  return envelope;
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await runMain(() => {
  const a = parseFlags(process.argv.slice(2), { '--in': { key: 'input', type: 'string', required: true }, '--axe': { key: 'axe', type: 'string', required: true }, '--out': { key: 'out', type: 'string' } });
  writeEnvelope(mergeAxe(JSON.parse(readFileSync(a.input, 'utf8')), JSON.parse(readFileSync(a.axe, 'utf8'))), a.out);
});
