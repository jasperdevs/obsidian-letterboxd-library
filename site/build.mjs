// Builds the website's live demo: the real plugin on a small stand-in for Obsidian.
import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';

await build({
  entryPoints: ['site/demo.cjs'],
  bundle: true,
  outfile: 'docs/demo.js',
  platform: 'browser',
  format: 'iife',
  target: ['es2020'],
  alias: { obsidian: './site/obsidian.cjs', '@codemirror/view': './site/obsidian.cjs' },
  minify: true,
  legalComments: 'eof'
});
await copyFile('styles.css', 'docs/plugin.css');
