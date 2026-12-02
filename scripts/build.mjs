import { cp, mkdir, rm } from 'node:fs/promises';
import { basename } from 'node:path';
import { build } from 'esbuild';

await rm('dist', { recursive: true, force: true });
await mkdir('dist/client', { recursive: true });
await cp('web', 'dist/client', {
  recursive: true,
  filter: path => !basename(path).startsWith('.')
});
await build({
  entryPoints: ['backend/worker.mjs'],
  outfile: 'dist/server/index.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  loader: { '.html': 'text' }
});
await mkdir('dist/.openai', { recursive: true });
await cp('.openai/hosting.json', 'dist/.openai/hosting.json');
