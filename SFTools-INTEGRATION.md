# SFTools integration

S&F Intelligence integrates the upstream SFTools project as a pinned Git submodule at `vendor/sf-tools`.

- Upstream: https://github.com/HafisCZ/sf-tools
- Pinned source revision: `e8983676b7c123a54758d2fd11d9779c3bd704fb`
- Upstream author attribution and notices must be retained in any redistributed build.
- Build requirements are Bun 1.3.6+, Node.js 22, and Rust/WASM toolchain as documented upstream.

## Engine verification

The workflow `.github/workflows/sftools-engine-check.yml` runs on pushes to this branch. It checks out the pinned submodule recursively, installs dependencies, type-checks, runs tests, builds the full SFTools site and uploads the build artifact for inspection. It does not deploy to GitHub Pages.

The full UI/build integration is being prepared separately from the current lightweight S&F Intelligence shell. This branch is an integration branch and does not change the live GitHub Pages deployment until merged.
