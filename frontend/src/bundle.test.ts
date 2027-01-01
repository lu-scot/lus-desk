// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { build } from 'vite';

it('ships the shared Svelte components without React and loads GridStack only for editing', async ({ onTestFinished }) => {
  onTestFinished(() => { vi.unstubAllEnvs(); });
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('VITEST', undefined);
  const built = await build({ logLevel: 'error', build: { write: false } });
  const output = [built].flat().flatMap(result => 'output' in result ? result.output : []);
  const page = output.find(asset => asset.fileName === 'index.html');
  expect(page?.type === 'asset' && String(page.source)).toMatch(/<div[^>]*\bdata-lu-svelte\b/);
  const chunks = output.filter(file => file.type === 'chunk');
  const modules = chunks.flatMap(chunk => chunk.moduleIds).map(id => id.replaceAll('\\', '/'));
  expect(modules.some(id => id.includes('/lus-design/src/svelte/'))).toBe(true);
  expect(modules.filter(id => /\/node_modules\/react(-dom)?\//.test(id))).toEqual([]);

  const entry = chunks.find(chunk => chunk.isEntry)!;
  const initial = new Set([entry.fileName]);
  for (const name of initial) {
    const chunk = chunks.find(chunk => chunk.fileName === name)!;
    for (const imported of chunk.imports) initial.add(imported);
  }
  const grid = chunks.filter(chunk => chunk.moduleIds.some(id => /[\\/]gridstack[\\/]/.test(id)));
  expect(grid.length).toBeGreaterThan(0);
  expect(grid.filter(chunk => initial.has(chunk.fileName))).toEqual([]);
});

it('uses shared form controls and dialogs in every view', () => {
  const views = import.meta.glob<string>('./**/*.svelte', { eager: true, query: '?raw', import: 'default' });
  expect(Object.keys(views)).toContain('./App.svelte');
  for (const [file, source] of Object.entries(views)) {
    expect(source, file).not.toMatch(/<(button|input|select|dialog)\b/);
  }
});
