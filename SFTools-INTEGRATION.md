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

## Additional profile hand-offs (stage 2)

- Guild simulator: the UI allows choosing multiple locally stored SFTools-export profiles for Team A and Team B. It opens `guilds.html?broadcast=<token>` and sends the two raw-player arrays through the documented `sftools-ready` / `sftools-data` postMessage protocol. This matches the upstream README and GuildsPage receiver.
- Dungeon simulator: upstream `DungeonsPage` does not register the documented broadcast receiver. The app therefore opens `dungeons.html` and copies the sanitized raw player JSON to the clipboard; the user pastes it into the upstream simulator's own paste target. If clipboard access is blocked, the app exposes a selectable JSON text area for manual copy. This is intentionally a user-mediated import, not an undocumented cross-window injection.
- No passwords, cookies, account identifiers, or authentication tokens are transferred. The temporary broadcast token is only a one-time channel nonce, not a game credential.


## Stage 3 — parsed inventory records

The profile normalizer parses the upstream modern 19-value item record layout from backpackItems, shakesItems and fidgetItems. The layout is verified against the pinned upstream ItemModel and PlayerModel.loadModernEquipment source. The host inventory panel displays parsed records, category, class, item index, item level, upgrades, socket/enchantment and decoded stat values. Raw inventory records remain separate from the editable user item library. Item names are shown as picture indices until the localized SFTools item catalogue is wired into the host UI.

## Stage 4 — Polish item catalogue and official artwork

- The inventory decoder resolves item names from the Polish SFTools localization catalogue (`data/sftools-items-pl.json`), using the upstream item type/class/picture-index rules.
- Inventory cards render matching SFTools item artwork from the bundled `/sftools/res/items/` assets. Missing artwork degrades gracefully to the text card.
- Image variant selection follows the upstream `ItemModel` / `Loca.pic` calculation; item class and index are decoded from the packed picture index.
- The user reports receiving written permission from the S&F / Playa Games creators to use official game artwork. Keep the original permission email and any conditions; this implementation uses only assets already present in the pinned SFTools distribution and retains upstream attribution/notices. The exact permission scope and any redistribution conditions should be documented before public release.
