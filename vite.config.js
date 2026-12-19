import { Readable } from 'node:stream';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { routeApi } from './server/api.js';

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'GEMINI_'), ...process.env };
  const connect = (server) => {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.startsWith('/api/')) return next();
      try {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const hasBody = !['GET', 'HEAD'].includes(req.method);
        const request = new Request(url, {
          headers: req.headers, method: req.method,
          ...(hasBody && { body: Readable.toWeb(req), duplex: 'half' }),
        });
        const result = await routeApi(request, env);
        res.writeHead(result.status, Object.fromEntries(result.headers));
        res.end(await result.text());
      } catch {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'StudySprint could not process the request.' }));
      }
    });
  };
  return {
    plugins: [react(), tailwindcss(), { name: 'studysprint-api', configureServer: connect, configurePreviewServer: connect }],
    build: { outDir: 'dist/client' },
  };
});
