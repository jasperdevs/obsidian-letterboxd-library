import { build } from 'esbuild';

await build({
  entryPoints: ['src/plugin.cjs'],
  bundle: true,
  outfile: 'main.js',
  platform: 'browser',
  format: 'cjs',
  target: ['es2020'],
  external: ['obsidian'],
  minify: false,
  sourcemap: false,
  legalComments: 'eof'
});

// The website's live demo searches with the same code as the plugin.
await build({
  entryPoints: ['src/search.cjs'],
  bundle: true,
  outfile: 'docs/search.js',
  platform: 'browser',
  format: 'iife',
  globalName: 'LetterboxdSearch',
  target: ['es2020'],
  minify: true
});
