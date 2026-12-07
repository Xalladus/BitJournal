# Fictional demo year

This is **made-up demonstration data**, not a personal backup. It contains January 1–December 31, 2025: 365 calendar days, 3,052 entries on 347 active dates, 50 activities including six invented social contacts, two invented profile portraits, moods, and one deliberately pinned daily scene. Gaps are intentional. A missing entry is not evidence that someone did nothing that day.

`fictional-year.json` is a version-1 Bit Journal backup. `manifest.json` supplies counts, fictional identity labels, and computed daily scene examples; it is documentation, not an import file. Profile keys `me` and `companion` are the application's two supported identities. In demonstrations, describe these as Player One and Player Two. Contact names carry “(Demo)”. No real journal, database, export, or token was read to make this fixture.

## Try safely

Use a **new, isolated demo installation**. Under Data and backups, import `fictional-year.json`. Import merges data; it does not replace an existing journal and it is not an undoable “try demo” switch. Do not import this into a real journal just to take screenshots. Importing the same file again is idempotent because record IDs are deterministic.

The default UI opens today's date. Navigate the calendar to 2025 to inspect the fixture. The app may display slightly more than a year in its Git-style week layout; that does not imply additional fixture dates.

## Rebuild and validate

From the repository root (no packages required):

```sh
node demo/generate.mjs dist
node --test demo/test.mjs
```

The generator uses seed `7312025`; it writes only this directory. An optional non-leap year may be passed after `dist`. Tests target the checked-in 2025 fixture. `BIT_JOURNAL_DIST` may point tests at another sanitized build. Tests execute the actual import-handler body in a VM with in-memory persistence, validate repeat imports, and check every scene/portrait is preserved. These tests do not claim a complete browser test.

## Screenshot plan

Always label screenshots “Fictional demo data”. Desktop and phone screenshots should use the same demo installation, never the owner's private Site.

| View | Date/profile | Why |
|---|---|---|
| Whole year | Calendar in 2025, both profiles | Varied colors and honest empty dates |
| Full contribution day | 2025-11-16, Player One | Two distinct activities in every non-Mood category |
| Daily scene | 2025-01-03, Player One | Training scene and relevant movement/body-focus activities |
| Reading | 2025-01-04, Player One | Reading banner |
| Social | 2025-01-30, Player One | In-person contacts; feast scene |
| Scene gallery / pinned state | 2025-11-18, Player One | Aurora Grove pinned manually for that day/profile |
| Quiet day | 2025-01-01 | Default oak with no logs |
| Portrait creator | Any demo contact | Only invented faces/names |

`manifest.json` lists one available date/profile for every one of the 12 banner scenes. Do not claim a sample day reflects real behavior or fitness advice.
