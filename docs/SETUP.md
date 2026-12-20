# Setup and verification

## Choose the right mode

### Browser-local journal or disposable demo

The downloaded project defaults to browser-local storage. Use Node.js 24 or newer and Python 3. From the repository root:

```sh
npm start
```

Open `http://127.0.0.1:8000/`. This command serves files, not the journal API. `dist/config.js` sets `BIT_JOURNAL_SYNC` to `false`, so cloud sync is intentionally disabled. Your entries live in that browser's storage, not across devices. Export backups regularly. Use a separate browser profile for demo imports and never assume a demo is backed up.

### Your own private ChatGPT Site

Ask an AI session with supported Sites tools to create a **new** private Site from the sanitized project, not reuse the creator's deployment. The installation needs:

- A ChatGPT Sites environment that supports server-backed Sites and stable authenticated user identity.
- A fresh D1 binding named `DB` and the schema in `drizzle/0000_private_journal.sql`.
- A newly assigned project identity and hosting manifest created by that environment's supported workflow.
- The Worker output produced by `node scripts/build-worker.mjs` at `dist/server/index.js`.
- A private audience and verification that requests without sign-in cannot read or write the journal.

After the platform creates your new private Site, configure this checkout with its new ID:

```sh
node scripts/configure-sites.mjs YOUR_NEW_PRIVATE_SITE_PROJECT_ID
npm test
npm run build
```

The configuration script writes a local hosting manifest and enables sync in `dist/config.js`. It does **not** create the Site, apply the SQL migration, deploy the build, or validate sign-in. Complete those steps with the platform's supported workflow. Never reuse another person's project ID, database binding, hostname, account ID, or credentials. Keep generated hosting identity out of a public fork.

The Worker relies on the platform's trusted `oai-authenticated-user-id` header. Running it directly on a generic Worker URL without equivalent, independently reviewed authentication is **not a supported secure install**. Never add an anonymous fallback or let a browser supply its own owner ID.

## Fresh-install acceptance test

Do this with fictional records before storing your own information:

1. Open the private Site signed out. Confirm journal data is denied.
2. Sign in as its intended owner. Confirm the starter journal has no real person's entries or contacts.
3. Log an activity, change a portrait, add a fictional contact, and select a scene override.
4. Reload. Confirm all changes persist.
5. Open another device signed into the same account. Verify all four kinds of changes appear.
6. Make edits from both devices and verify neither silently overwrites the other's independent edit.
7. Export a JSON backup. Test importing a **fictional** backup into a separate disposable copy, including scene overrides.
8. Turn off the network temporarily and verify the sync status makes pending changes clear; reconnect and check them again.
9. Check a narrow phone view: logging, portrait editor, scene gallery, and calendar controls must remain usable without page-wide sideways scrolling.

Record the version, environment, checks, and any limitations. Successful tests in the creator's original Site do not certify every new installation.

## iPhone shortcut

Once your own private URL works in Safari, use Share → Add to Home Screen. If offered, enable Open as Web App. The repository includes an application manifest and icons; this is a home-screen web app, not an App Store release or proof of complete offline support.

## Known installation work

The public starter opens with one profile. Friends → Logging profiles lets you enable or hide the optional Companion profile. Validate optional sync on an empty private Site and record the actual supported tooling before describing that installation route as tested. Do not claim a one-click install until that path has been exercised from a fresh account or clean environment.
