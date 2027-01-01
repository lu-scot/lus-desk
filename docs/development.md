# Development

You need Rust (the version in `rust-toolchain.toml` installs itself) and
Node.js 24.

```bash
cd frontend && npm ci && npm run build && cd ..
mkdir -p data && cp -n examples/desk.json data/
LUS_DESK_DATA=data cargo run
```

Then `npm run dev` in `frontend/` shows page changes at once, on
<http://localhost:5173>.

Checks: `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`,
`cargo test`, and in `frontend/` `npm run check` and `npm test`.

## Shared interface

The frontend installs [Lu's Design](https://github.com/lu-scot/lus-design)
from GitHub without credentials. If installation fails, check access to
`codeload.github.com` and the commit in `frontend/package.json`.
Import controls from `lus-design/svelte/<Name>`. Keep `data-lu-svelte` on
the app root in `index.html`. This scopes the component selectors to Desk.
The page loads `tokens.css` and `svelte.css` once. The editor loads
`svelte-editor.css` after GridStack.

To adopt a reviewed change, replace `<commit>` below with the full merged
commit ID and run in `frontend/`.

```bash
npm install --save-exact https://codeload.github.com/lu-scot/lus-design/tar.gz/<commit>
npm ci && npm run check && npm test && npm run build
```

The bundle test checks the emitted modules for React and follows static
imports from the entry point to keep GridStack out of the initial page.
Compare the dashboard and editor at 375 px and desktop width in both themes.
Check search, chart samples, login, moving a block between groups and saving
after a resize. Commit both npm files together. To roll back, restore both
files and the matching component calls from the previous revision, then
rebuild. No saved desk or session data needs conversion.
