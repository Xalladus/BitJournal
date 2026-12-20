# Bit Journal

**Make everyday a new quest.**

A small fantasy-inspired journal for the things you do, the people you spend time with, and how your days feel. Tap an illustrated activity to log it, browse a contribution calendar, and let the day's entries choose its pixel-art scene.

Bit Journal is designed to be maintained with ChatGPT or Codex. Ask your AI to add an activity, adapt an icon, or change a layout in your own copy. There is no separate administration dashboard to configure.

## What you can do

- Log everyday activities, movement, body focus, and moods.
- Start with one logging profile. Enable a second one only if you want it.
- Manage portraits and link couples in Friends. Use Social to log time with a friend or a couple, in person, by phone, or online.
- Explore the calendar by date, person, category, and activity.
- See an automatic illustrated scene for the selected day, or pin your own scene from the gallery.
- Export a JSON backup and merge an existing backup.
- With an authenticated ChatGPT Sites deployment and D1 storage, sync the journal across devices signed into the same account.

The main contribution view excludes Mood. Its maximum color represents two different activities in each of the six daily categories, not a target number of repeated taps. The journal is a record, not a measure of your worth.

## Start here

1. Download a ZIP of this repository or clone your own copy.
2. Open the folder in Codex, or give ChatGPT access to the repository and the relevant files.
3. Ask it to read [`AGENTS.md`](AGENTS.md) and [`docs/SETUP.md`](docs/SETUP.md).
4. Run `npm start` for a browser-local journal, or configure your own private ChatGPT Site with authenticated storage.
5. Verify a fresh installation before importing personal data.

Suggested first message:

> Set up my own private Bit Journal from this repository. Read AGENTS.md and docs/SETUP.md first. Keep it separate from any existing journal. Tell me what hosting and sign-in capabilities are available, preview it with fictional data, and verify storage before I use it for real entries. Do not publish my journal publicly.

**A repository download is not an installed ChatGPT Site.** Hosting, authentication, and tool availability depend on your environment. This project does not claim a universal one-click installation or an official ChatGPT integration.

## Documentation

- [Setup and verification](docs/SETUP.md)
- [Using the journal](docs/USER-GUIDE.md)
- [Data, privacy, and backups](docs/DATA-AND-PRIVACY.md)
- [AI-first maintenance](docs/AI-MAINTENANCE.md)
- [Pixel-art contribution guide](docs/ART-GUIDE.md)
- [Architecture and source map](docs/ARCHITECTURE.md)
- [Release verification checklist](docs/RELEASE-CHECKLIST.md)

## Demo data and screenshots

![Bit Journal with its illustrated banner and populated contribution calendar](docs/screenshots/01-year-calendar.jpg)

Try the [fictional 365-day demo](demo/README.md) in a fresh browser profile. It contains 3,052 invented entries across two logging profiles, six fictional contacts, and examples of moods, activities, and scene choices. New installations start empty. Imports merge, so don’t add the demo to a journal you already use.

Screenshots: [Activity inventory](docs/screenshots/02-activity-inventory.jpg) · [Social](docs/screenshots/03-social.jpg) · [Portrait builder](docs/screenshots/04-avatar-builder.jpg) · [Scene gallery](docs/screenshots/05-scene-picker.jpg) · [Phone layout](docs/screenshots/06-phone.jpg).

## Development checks

The source uses browser JavaScript, CSS, SVG, and a small Worker. Use Node.js 24 or newer and Python 3. No dependency installation is needed for these scripts. From the repository root:

```sh
npm test
node --test demo/test.mjs
npm run build
npm start
```

These are source-level checks, not proof that a new hosting environment is configured correctly. Run the fresh-install checks in the setup guide too.

## Scope

The journal is not a health-record system, a medical tool, or an automatic connection to Apple Health. Social contacts are entries in your journal, not invitations or separate user accounts. Two logging profiles within one journal are not independently authorized collaborators.

## License

The code and documentation text are [MIT licensed](LICENSE). The [separate artwork license](ARTWORK-LICENSE.md) lets you use and share the artwork with Bit Journal and its forks, but not as a standalone art pack.
