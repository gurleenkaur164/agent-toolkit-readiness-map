import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../data/apps.js', import.meta.url), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const apps = sandbox.window.APP_DATA;
const required = ['id', 'app', 'category', 'what', 'auth', 'access', 'api', 'mcp', 'verdict', 'blocker', 'evidence', 'confidence'];
const errors = [];

if (!Array.isArray(apps) || apps.length !== 100) errors.push(`Expected 100 apps; found ${apps?.length ?? 0}.`);
const ids = new Set();
for (const row of apps ?? []) {
  for (const field of required) if (!String(row[field] ?? '').trim()) errors.push(`${row.app || 'Unknown'}: missing ${field}.`);
  if (ids.has(row.id)) errors.push(`${row.app}: duplicate id ${row.id}.`);
  ids.add(row.id);
  try {
    const url = new URL(row.evidence);
    if (!/^https?:$/.test(url.protocol)) errors.push(`${row.app}: non-web evidence URL.`);
  } catch { errors.push(`${row.app}: invalid evidence URL.`); }
}

if (errors.length) {
  console.error(`Validation failed (${errors.length} issue(s)):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
const verdicts = Object.groupBy(apps, x => x.verdict);
console.log(`Passed: ${apps.length} unique apps, ${Object.keys(verdicts).length} verdict groups, and a valid evidence URL on every record.`);
