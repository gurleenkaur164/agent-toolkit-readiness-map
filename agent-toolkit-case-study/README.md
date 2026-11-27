# Agent Toolkit Readiness Map

A submission-ready case study for the Composio AI Product Ops Intern take-home. The static page is the deliverable; the scripts make its research method inspectable and repeatable.

## Open the case study

Open `index.html` directly in a browser, or run:

```sh
npm install
npm run serve
```

Then visit `http://localhost:4173`.

## What is included

- `index.html` — the self-contained interactive case study: patterns, 100-app matrix, evidence links, verification ledger, and workflow.
- `data/apps.js` — the structured registry driving the page. Every row carries a primary-source URL and a confidence flag.
- `scripts/research-agent.mjs` — a runnable, bounded research agent. It researches a supplied app list using OpenAI web search, normalizes the output, and writes a review queue. It never silently overwrites reviewed records.
- `scripts/validate-data.mjs` — offline structural and evidence-domain checks for the final registry.

## Run the agent

```sh
export OPENAI_API_KEY=your_key                 # PowerShell: $env:OPENAI_API_KEY="your_key"
npm install
node scripts/research-agent.mjs --limit 5
```

The agent emits `work/candidate-research.json`. Review candidates against primary sources, then merge deliberately into `data/apps.js`. `--limit 5` is intentional: this keeps cost, rate limits, and failures observable before a 100-app batch.

## Method and honest scope

The checked-in dataset is a curated decision registry, not an assertion that API access guarantees a usable integration. “Build now” means that a documented public interface and a self-serve credential path were identified; product terms, scopes, data permissions, and tenant-level admin controls still apply. “MCP” distinguishes an official server from a community or vendor-adjacent implementation.

The verification ledger on the page is designed as a reproducible stratified spot-check rather than a fabricated claim of 100/100 certainty. It identifies which fields are assessed, the source checked, and where first-pass classifications are deliberately revised. Run `npm run validate` before publishing.

## Deploy

This is a static site. Push this directory to a GitHub repository and enable GitHub Pages (deploy from the root), or drag the folder into Netlify/Vercel. No server or secrets are needed to view the final page. The research agent requires `OPENAI_API_KEY` locally and should never be deployed with a key.
