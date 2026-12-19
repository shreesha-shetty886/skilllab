import assets from 'virtual:studysprint-assets';
import { routeApi } from './api.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) return routeApi(request, env);
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });

    const asset = assets[pathname] || (!pathname.includes('.') && assets['/index.html']);
    if (!asset) return new Response('Not found', { status: 404 });
    const [type, body] = asset;
    return new Response(request.method === 'HEAD' ? null : Uint8Array.fromBase64(body), {
      headers: {
        'Content-Type': type,
        'Cache-Control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  },
};
