# SFTools integration

S&F Intelligence integrates the upstream SFTools project as a pinned Git submodule at `vendor/sf-tools`.

- Upstream: https://github.com/HafisCZ/sf-tools
- Pinned source revision: `e8983676b7c123a54758d2fd11d9779c3bd704fb`
- Upstream author attribution and notices must be retained in any redistributed build.
- Build requirements are Bun 1.3.6+, Node.js 22, and Rust/WASM toolchain as documented upstream.

## Engine verification

The workflow `.github/workflows/sftools-engine-check.yml` runs on pushes to this branch. It checks out the pinned submodule recursively, installs dependencies, type-checks, runs tests, builds the full SFTools site and uploads the build artifact for inspection. It does not deploy to GitHub Pages.

The full UI/build integration is being prepared separately from the current lightweight S&F Intelligence shell. This branch is an integration branch and does not change the live GitHub Pages deployment until merged.

## Embedded engine shell (0.18.0)

The integration branch now adds a dedicated SFTools view inside the S&F Intelligence shell. The original SFTools multi-page application is built into `/sftools/` and shown in an iframe; direct links are also provided for its major tools. The host app keeps its existing local character and item stores.

The root service worker deliberately bypasses `/sftools/` so it does not cache or rewrite the embedded engine's assets. A separate integration-preview workflow builds a combined static site artifact. This workflow does not publish to GitHub Pages.

The profile-to-simulator adapter is intentionally a separate next step: it must map only verified fields from the user's imported player data into the documented SFTools simulator schema.

## Verified profile hand-off

The embedded engine view includes a first data bridge for the SFTools fight simulator. It uses the documented `simulator.html?broadcast=<token>` / `sftools-ready` / `sftools-data` postMessage protocol. It sends the sanitized raw SFTools player export retained locally by S&F Intelligence, not passwords, cookies, account identifiers or session tokens. The bridge only runs after a user clicks the hand-off button and opens the simulator in a new tab. It does not automate gameplay or log in to the game.

The bridge is limited to the fight simulator because that is the page/protocol explicitly documented by upstream. Dungeon simulator and other modules need separate schema/protocol validation before connecting profiles to them.
