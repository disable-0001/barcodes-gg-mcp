# barcodes-gg-mcp: agent rules

Read this file before you change this repo. This repo is public. Write nothing internal into it.

## What runs in production and where

- This repo holds the README, the MIT licence and `server.json` for the MCP Registry entry `gg.barcodes/lookup`.
- It holds no server code. Barcodes.gg hosts the server at `https://barcodes.gg/mcp` (Streamable HTTP, no account).
- The server code is `app/Http/Controllers/McpController.php` in the repo `barcodes-new`. Tests: `tests/Feature/McpServerTest.php` there.
- Free tools (read-only, no prices): `lookup_barcode`, `lookup_style_code`, `validate_barcode`.
- With `Authorization: Bearer <token>`, the server also lists `lookup_prices`, `lookup_price_history`, `lookup_sold_prices`, `lookup_size_barcodes`, `lookup_customs_tariffs` and `estimate_import_cost`.

## Health owner and first checks

Health owner: T3 scheduled task "Appender health and repair" (daily quick check; full checks Mon/Wed/Fri),
product data APIs section. Ledger: mind thread `appender-health`. An agent that fixes something here records it in that ledger.

Check these first:

1. Call the endpoint with a JSON-RPC `initialize` request. If it fails, debug `barcodes-new`, not this repo.
2. A tool answer that differs from the README: update the README example from a real call. Do not edit it by hand.
3. A registry entry that shows an old version: compare `version` in `server.json` with the registry.

## Request contract

- `POST https://barcodes.gg/mcp` with JSON-RPC. No key or header is needed.
- Limit per IP without a token: 20 lookups a day, and 120 an hour for all IPs together. Past it the tool answers `isError: true`.
- Limit with a valid API token: 60 calls a minute and 3,000 a day. Past 60 requests a minute the server answers 429.
- `barcode` must have 8 to 15 digits.

## Build, test, deploy

- There is no build. Edit `README.md` and `server.json` only. Run `node check.mjs` before each push: it compares the README with the live server.
- To publish a new registry version: raise `version` in `server.json`, commit, and push.
  Then run `mcp-publisher login http --domain barcodes.gg --private-key ...` and `mcp-publisher publish server.json`.
  The private key is in the mind Secrets store. Use skill `mind-secrets` to find and use it without a transcript leak.
- Javi approves changes to pricing/plans, apps, removals, or new production jobs/data sources (Javi, 20 Dec 2026). Agents may update README examples and publish non-breaking registry refreshes after verifying live endpoint output.

## Forbidden actions

- Never add a secret, an internal host name, a Tailscale address or an internal system name to this public repo.
- Never describe a price or an offer in a tool answer or in the README. The server answers carry no price.
- Never put the registry key in a file or a transcript.
- Never run `git add -A`. Stage only your own files.
