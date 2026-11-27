/**
 * Bounded first-pass research agent. It creates a review queue rather than
 * changing the checked-in registry, so a confident hallucination cannot become
 * a published decision without a source check.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import OpenAI from 'openai';

const limitArg = process.argv.indexOf('--limit');
const limit = limitArg >= 0 ? Number(process.argv[limitArg + 1]) : 5;
if (!process.env.OPENAI_API_KEY) throw new Error('Set OPENAI_API_KEY before running the research agent.');
if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('--limit must be an integer from 1 to 100.');

const registryText = await fs.readFile(new URL('../data/apps.js', import.meta.url), 'utf8');
const match = registryText.match(/window\.APP_DATA\s*=\s*([\s\S]*);\s*$/);
if (!match) throw new Error('Could not read APP_DATA.');
// This data file is authored JSON, not untrusted input.
const apps = JSON.parse(match[1]);
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const schema = {
  name: 'app_research', strict: true,
  schema: { type: 'object', additionalProperties: false, required: ['app', 'auth', 'access', 'api', 'mcp', 'verdict', 'blocker', 'evidence', 'confidence', 'notes'], properties: {
    app: { type: 'string' }, auth: { type: 'string' }, access: { type: 'string' }, api: { type: 'string' }, mcp: { type: 'string' }, verdict: { type: 'string', enum: ['Build now', 'Build with constraints', 'Outreach / not today'] }, blocker: { type: 'string' }, evidence: { type: 'string' }, confidence: { type: 'string', enum: ['High', 'Medium', 'Low'] }, notes: { type: 'string' }
  }}
};

const candidates = [];
for (const app of apps.slice(0, limit)) {
  const prompt = `Research ${app.app}, a ${app.category} product. Use only official developer documentation or vendor help pages. Return a compact, falsifiable first-pass integration assessment. Specifically distinguish a documented authentication mechanism from whether a developer can actually self-serve credentials, distinguish official MCP from community MCP, and cite the most direct official URL. If a fact cannot be established, say so and lower confidence. This is a candidate for human review, not an authoritative answer.`;
  const response = await client.responses.create({ model: 'gpt-4.1-mini', tools: [{ type: 'web_search_preview' }], input: prompt, text: { format: { type: 'json_schema', ...schema } } });
  candidates.push({ reviewedRecord: app, candidate: JSON.parse(response.output_text), generatedAt: new Date().toISOString() });
  console.log(`Researched ${app.app}`);
}
await fs.mkdir(new URL('../work/', import.meta.url), { recursive: true });
await fs.writeFile(new URL('../work/candidate-research.json', import.meta.url), JSON.stringify(candidates, null, 2));
console.log(`Wrote ${candidates.length} candidate record(s) to work/candidate-research.json. Review before merging.`);
