# Data, privacy, and backups

## Where data lives

By default, this starter stores the journal in the current browser's local storage. Clearing site data, using another browser, changing the URL origin, or losing the device can make that copy unavailable. A home-screen icon does not create a backup or cloud account.

Optional authenticated ChatGPT Sites sync stores each signed-in owner's journal as a JSON payload in D1's `journal_sync` table. The row holds an owner ID supplied by the platform, a revision, and the payload. Browser caches and pending changes support reconnection. Revision checks and per-record merging reduce lost independent edits; they do not replace backups or provide a full version history.

Me and Companion are profiles **inside one owner's journal**, not separate sign-ins with independent access rules. Social contacts are records, not collaborators. Never use the profile selector as an access-control system.

## Stored structure

The journal contains:

- `activities`: stable IDs, names, categories, icons, and contact portrait definitions.
- `logs`: IDs, activity references, dates, logging profiles, and optional social interaction modes.
- `avatars`: profile portrait definitions.
- `sceneOverrides`: explicit scene choices keyed by profile and date.

Backups add `version: 1`. Dates use `YYYY-MM-DD`; current profile keys are `me` and `companion`. Online's internal interaction value is `game` for compatibility, not a statement that the encounter was gaming. Scene override keys use `profile:YYYY-MM-DD`.

The app's daily illustration is selected locally. The shipped implementation does not send journal entries to an external AI service to calculate it. A request for an AI assistant to inspect or summarize data is a separate, owner-authorized action.

## Export before changing things

Open **Data and backups** → **Export backup**. Keep the resulting JSON somewhere private. A backup can include contacts, moods, and personal patterns; treat it as personal data even if the app looks playful. Do not commit it to GitHub, attach it to a public issue, or use it for screenshots.

## Import is a merge

**Import backup** does not erase the current journal. It merges activities and entries, deduplicates existing log IDs, and keeps current portrait/scene values where both copies have the same key. Reimporting a matching backup should not duplicate those same entry IDs. It is not a way to undo an arbitrary edit, replace an entire journal, or clean demo data from a real journal.

Use a disposable copy to test restoration. If moving between incompatible profile formats, ask an AI to inspect the schema and prepare a reviewed conversion from a backup; do not edit the only copy. Never paste personal backup contents into a public support conversation.

## Current limits

The Worker caps sync requests at 1.5 MB, 5,000 activities, and 25,000 log entries. The UI's file-import size guard is larger than the sync limit, so accepting a backup locally does not guarantee it can sync. There is no promise of decades of storage for any logging pattern. Export and review capacity before increasing these limits.

The UI is not a cryptographic vault and this repository does not provide end-to-end encryption, public multi-user sharing, or a medical-data compliance certification. Use the host's access restrictions and avoid collecting data you do not need.
