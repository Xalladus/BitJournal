# Architecture and source map

This is a buildless browser application with an optional small authenticated Worker backend. Browser files load in a deliberate order, verified by `tests/site-entrypoint.py`.

| Path | Responsibility |
| --- | --- |
| `dist/index.html` | Page structure, banner, controls, data/backups UI, base styles |
| `dist/config.js` | Browser-local default; optional sync configuration |
| `dist/inventory.css` | RPG inventory, cards, portraits, responsive presentation |
| `dist/sprites.js` | Legacy small icon renderer and fallback suggestions |
| `dist/inventory.js` | Activities, categories, profile labels, modern icon shapes and palettes |
| `dist/social.js` | Portrait choices and compositing |
| `dist/calendar-detail.js` | Calendar detail rendering helpers |
| `dist/journal-sync.js` | Revision-aware API sync, pending operations and merge helpers |
| `dist/daily-scenes.js` | Scene catalog, deterministic scoring, manual override helpers |
| `dist/app.js` | UI state, logging, filters, social actions, persistence, backup import/export |
| `worker/index.mjs` | Authenticated journal API, validation, D1 storage and static responses |
| `scripts/build-worker.mjs` | Packs browser assets into `dist/server/index.js` |
| `scripts/configure-sites.mjs` | Configures a new private Site's local manifest and sync flag |
| `drizzle/0000_private_journal.sql` | Minimal `journal_sync` table |

## API contract

The existing browser calls same-origin `/api/journal`. GET retrieves `{revision, journal}` for the platform-authenticated owner. PUT submits `{revision, journal}` and must come from the same origin with JSON content type. An outdated revision returns a conflict; the client fetches and reapplies pending per-record changes. A journal for an absent signed-in identity is denied.

The backend is not an internet-wide write API. It expects trusted platform authentication; supplying the identity header yourself is not authentication. Do not expose it through a generic host and assume the header protects data.

## Scenes

The selected date and logging profile define scene context. Scoring uses distinct activities and explicit social interaction signals; mood alone does not choose a narrative. A `sceneOverrides` entry returns its catalog scene directly rather than rescoring. Returning to automatic mode removes only that date/profile override.

## Tests and their limits

`npm test` runs source-entrypoint checks, sync and Worker tests, scene-selection tests, and release-safety checks. `npm run build` emits a Worker bundle. These do not substitute for a real narrow-screen interaction check, an independent fresh installation, or sign-in and cross-device verification on the actual host.
