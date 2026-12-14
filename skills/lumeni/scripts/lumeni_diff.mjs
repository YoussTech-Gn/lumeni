#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { normalizeLocation } from './lib/fingerprint.mjs';
import { normalize, measuredPages } from './lib/normalize.mjs';
import { parseFlags } from './lib/args.mjs';
import { runMain } from './lib/evidence.mjs';

// Findings from any accepted input (docs/CONTRACTS.md §1a): probe measurements are expanded
// per element, viewport and state, and Kinetia 1.0 reports are read through their checks[].
const findings = d => normalize(d).findings;
const location = e => normalizeLocation(e.location || e.file || e.url || '');
const sameViewport = (a, b) => !a || !b || JSON.stringify(a) === JSON.stringify(b);
function matches(a, b) {
  if (a.fingerprint && b.fingerprint) return a.fingerprint === b.fingerprint;
  if (a.id && b.id && /^F\d/i.test(a.id) && /^F\d/i.test(b.id)) return a.id === b.id;
  const rule = a.ruleId || a.criterion;
  return Boolean(rule && rule === (b.ruleId || b.criterion) && location(a) && location(a) === location(b) && (a.selector || '') === (b.selector || '') && sameViewport(a.viewport, b.viewport));
}
function rechecked(entry, after) {
  const loc = location(entry);
  if (!loc) return false;
  const scope = normalize(after).scope;
  const scopes = Array.isArray(scope) ? scope : typeof scope === 'string' ? [scope] : [];
  if (scopes.some(s => { const n = normalizeLocation(s); return n && (n === '.' ? !/^[a-z][a-z0-9+.-]*:\/\//i.test(loc) : (loc === n || loc.startsWith(n.endsWith('/') ? n : n + '/'))); })) return true;
  const exercised = (after.limits || []).find(x => x.startsWith('States exercised:')) || '';
  if (entry.state && entry.state !== 'initial' && !exercised.split(/[,:.]/).map(s=>s.trim()).includes(entry.state)) return false;
  // A probe finding counts as re-checked only if the newer run loaded the same URL at the same viewport.
  return measuredPages(after).some(p => p.url === loc && sameViewport(entry.viewport, p.viewport));
}
export function diff(before, after) {
  const prev = findings(before), next = findings(after), used = new Set();
  const result = { fixed: [], stillFailing: [], new: [], notRechecked: [] };
  for (const e of prev) { const i = next.findIndex((n, j) => !used.has(j) && matches(e, n)); if (i >= 0) { used.add(i); result.stillFailing.push(next[i]); } else result[rechecked(e, after) ? 'fixed' : 'notRechecked'].push(e); }
  result.new = next.filter((_, i) => !used.has(i)); return result;
}
const where = e => [e.location || e.file || e.url || '', e.line ? `:${e.line}` : '', e.selector ? ` ${e.selector}` : '', e.viewport?.name ? ` @${e.viewport.name}` : '', e.state && e.state !== 'initial' ? ` (${e.state})` : ''].join('');
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await runMain(() => {
  const a = parseFlags(process.argv.slice(2), { '--before': { key: 'before', type: 'string', required: true }, '--after': { key: 'after', type: 'string', required: true }, '--format': { key: 'format', type: 'string', choices: ['md', 'json'], default: 'md' }, '--out': { key: 'out', type: 'string' } });
  const d = diff(JSON.parse(readFileSync(a.before, 'utf8')), JSON.parse(readFileSync(a.after, 'utf8')));
  const output = a.format === 'json' ? JSON.stringify(d, null, 2) + '\n' : Object.entries(d).map(([k, v]) => `## ${k}\n\n${v.length ? v.map(e => `- ${e.ruleId || e.criterion || e.id}: ${where(e)}`).join('\n') : 'None'}\n`).join('\n');
  if (a.out) writeFileSync(a.out, output); else process.stdout.write(output);
});
