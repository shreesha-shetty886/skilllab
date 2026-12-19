import { mkdir, readFile, readdir, copyFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { build } from 'vite';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2' };
const root = new URL('../dist/client/', import.meta.url);
const files = await readdir(root, { recursive: true, withFileTypes: true });
const entries = await Promise.all(files.filter((entry) => entry.isFile()).map(async ({ name, parentPath }) => {
  const path = parentPath.endsWith('assets') ? `assets/${name}` : name;
  const content = await readFile(new URL(path, root));
  return [`/${path}`, [types[extname(name)] || 'application/octet-stream', content.toString('base64')]];
}));

const virtualId = '\0studysprint-assets';
await build({
  configFile: false,
  plugins: [{
    name: 'worker-assets',
    resolveId: (id) => id === 'virtual:studysprint-assets' ? virtualId : null,
    load: (id) => id === virtualId ? `export default ${JSON.stringify(Object.fromEntries(entries))}` : null,
  }],
  build: { outDir: 'dist/server', lib: { entry: 'server/worker.js', formats: ['es'], fileName: () => 'index.js' } },
});
await mkdir('dist/.openai', { recursive: true });
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
