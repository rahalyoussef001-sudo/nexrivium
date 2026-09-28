import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

const TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif',
};

// Sert les médias depuis le bucket R2 (binding MEDIA) à l'URL /media/<key>
export const GET: APIRoute = async ({ params }) => {
  const key = params.key;
  if (!key) return new Response('Not found', { status: 404 });
  const obj = await (env as any).MEDIA.get(key);
  if (!obj) return new Response('Not found', { status: 404 });
  const ext = key.split('.').pop()?.toLowerCase() || '';
  const ct = obj.httpMetadata?.contentType || TYPES[ext] || 'application/octet-stream';

  const headers: Record<string, string> = {
    'Content-Type': ct,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  };

  // SVG Media Isolation to prevent Stored XSS via uploaded SVGs
  if (ext === 'svg' || ct === 'image/svg+xml') {
    headers['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'";
    headers['X-Frame-Options'] = 'DENY';
  }

  return new Response(obj.body, { headers });
};
