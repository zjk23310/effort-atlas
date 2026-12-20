# Agent guidance

- Effort Atlas is a read-only Super Productivity iframe plugin. Keep `src/index.html` self-contained: inline its JavaScript and CSS, with no runtime network dependencies.
- Verify API usage against the official `packages/plugin-api/src/types.ts` for the minimum supported Super Productivity version. Await asynchronous APIs, feature-detect optional methods, and handle errors visibly.
- Store plugin preferences using `PluginAPI.loadSyncedData` and `PluginAPI.persistDataSynced`; do not use browser local storage. Preserve the existing plugin ID for upgrades.
- Keep the Chinese and English interfaces equivalent and escape user-provided text before inserting it into HTML.
- Preserve documented date, parent/subtask, archive and multi-tag accounting rules. Update README when behavior changes.
- Run `node tests/test-dashboard.cjs` after changes. Test in Super Productivity's isolated test app when browser access permits; do not claim simulated tests are app integration tests.
- Run `python scripts/package.py` to package `manifest.json`, `src/plugin.js`, `src/index.html`, and `src/icon.svg` at the ZIP root. Keep the compatibility entry point inert. Do not commit generated ZIPs. Keep the manifest version, release tag and release ZIP consistent.
