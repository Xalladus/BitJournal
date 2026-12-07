# Instructions for an AI maintaining Bit Journal

## Purpose

Help the owner maintain their own copy of a private, fantasy-inspired activity journal. Work directly in the code and documentation rather than adding a separate configuration dashboard by default.

## Establish scope first

- Read README.md and docs/SETUP.md, then inspect the actual checkout and available tools.
- Identify whether this is a disposable demo, local preview, or the owner's live journal.
- Verify access; do not assume ChatGPT can open a repository, publish a Site, query storage, or use a runtime API.
- Explain a consequential change and obtain the owner's approval when needed, especially publication, sharing, destructive operations, new services, or costs.
- Preserve unrelated work. Use the repository's actual paths and current implementation, not remembered versions.

## Privacy and safety

- Never place real journals, contacts, portraits tied to real identities, database exports, tokens, Site identifiers, or credentials in a public repository or screenshot.
- Use synthetic data for demonstrations and tests. Keep demo and personal storage separate.
- Never connect public demo code to the owner's private database.
- Keep backups before migrations. Do not replace, reset, or delete a journal to fix an import or sync issue.
- The hosted Worker expects identity supplied by the ChatGPT Sites platform. Do not trust a user-supplied identity header or expose the Worker directly as an unauthenticated backend.

## Make changes reviewable

1. Restate the outcome briefly and inspect the relevant code.
2. Make the smallest coherent change. Keep stable activity IDs so existing logs remain connected.
3. Preview visible changes with fictional entries. Test phone widths and keyboard use.
4. Run applicable tests and the build; report exactly what passed and what was not checked.
5. Show the owner meaningful visual or behavioral changes before promoting them to a live journal, unless their request already authorizes that exact deployment.
6. Update documentation and return the changed files, checks, limits, and next action.

## Preserve the experience

- Keep the RPG personality, crisp pixel art, visual logging, compact accordions, and restrained animations.
- Keep logging before the calendar and avoid horizontal page overflow on phones.
- Keep daily scenes automatic unless a date/profile has an explicit manual override.
- Keep mood out of the aggregate contribution color. Do not silently change its meaning.
- Do not add analytics, trackers, subscriptions, external image-generation calls, or AI API calls without a deliberate owner decision.
- Offer a few icon options when adding a new visual activity; use docs/ART-GUIDE.md.

## Code access is not runtime access

Editing this repository does not let you read or log a person's journal. A logged-in browser, an owner-authorized database tool, or an explicitly implemented authenticated runtime interface is a separate capability. Do not invent a Site MCP server, unrestricted API token, or scheduled integration that has not been configured and tested.
