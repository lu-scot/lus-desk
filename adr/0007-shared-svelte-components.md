# 0007. Share Svelte components through Lu's Design

Status accepted by the owner.

Lu's Desk keeps Svelte and loads the editor separately as in [ADR 0003](0003-gridstack-only-while-editing.md).
Lu's Design supplies the controls, dialogs, cards, charts, lists, search,
page bar, icons and their styles. A change to a component starts there, with
a test and an interactive example. Desk supplies the translated labels,
chart samples, unit preferences, storage, URLs and edit callbacks.

The owner chose a public GitHub archive at a full commit ID while the library
has no registry release. The lockfile records its integrity. This requires
access to GitHub during installation. A change upstream reaches Desk only
after an explicit update and rebuild. The package also installs dependencies
of its React entry points. The shipped page uses only Svelte.

## Alternatives

- Keeping local copies would require repeating fixes in each application.
- Embedding React controls would add a second runtime to the dashboard.
- Rewriting the page in React would replace working editor and live-data
  bindings solely to share controls.
