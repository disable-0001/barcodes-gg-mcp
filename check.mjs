// The README must name the marketplaces count and the tools of the live server. Run: node check.mjs
import { readFileSync } from 'node:fs';

const readme = readFileSync(new URL('./README.md', import.meta.url), 'utf8');
const spec = await (await fetch('https://barcodes.gg/openapi.json')).json();
const sites = spec.components.parameters.PriceSites.schema.items.enum.filter((s) => s !== 'all').length;
const errors = [...readme.matchAll(/\b(\d+) marketplaces\b/g)].filter(([, n]) => +n !== sites).map(([claim]) => `README says "${claim}", the API has ${sites}`);

const answer = await (await fetch('https://barcodes.gg/mcp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
})).json();
const live = answer.result.tools.map((t) => t.name).sort().join();
const free = [...readme.match(/^- Free tools: (.*)$/m)[1].matchAll(/`(\w+)`/g)].map((m) => m[1]).sort().join();
if (live !== free) errors.push(`README free tools ${free} != live ${live}`);

if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`README matches the live server: ${sites} marketplaces, free tools ${live}.`);
