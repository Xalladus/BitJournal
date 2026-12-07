# Maintain your journal with AI

Bit Journal's configuration is ordinary source code. Use ChatGPT with repository/file access or a coding assistant such as Codex to maintain your copy. No additional administration GUI is required.

## A small customization

> Add Water Plants to Home with a few pixel-art icon options. Keep existing activity IDs and my data unchanged. Show me the new icon in a phone-sized preview, run the checks, and explain what changed before deploying.

Most activity definitions are in `dist/inventory.js`. Calendar logic is in `dist/app.js` and `dist/calendar-detail.js`. Portrait options are in `dist/social.js`; day-scene rules are in `dist/daily-scenes.js`. See [Architecture](ARCHITECTURE.md).

Ask for a focused patch rather than a redesign every time. A label can change while its stable ID stays the same. Deleting or reusing an ID can strand existing logs. If a change affects schema or stored data, export first, test a migration on fictional records, and retain a rollback path.

## Runtime help is different

Repository access lets an AI inspect or change the program. It does **not** grant access to your personal entries. To ask “What did I do this week?”, you would separately provide a private backup or authorize an available, authenticated runtime/data tool. Only give the minimum information needed.

This release does not include an automatically configured Site MCP server, an AI subscription, scheduled check-ins, speech ingestion, or an Apple Health connection. Those can be separate projects with explicit permission and their own verification; do not imply they are already available.

## Suggested maintenance request

> Read AGENTS.md. Confirm which copy you are editing and whether it is connected to live data. Make [specific change] without altering my logs, profile identities, or hosting audience. Use fictional records for the preview, run relevant tests, and report any unverified behavior. Do not make new accounts, add costs, or expose the site publicly.

## Release hygiene

For a public contribution, branch or use a separate clean checkout. Include only code, cleared art, and fictional fixtures. Run tests and review the diff for secrets, generated Site identity, real names, contacts, and screenshots of private state. Keep hosting credentials in the platform's supported secret flow, never documentation or source files.
