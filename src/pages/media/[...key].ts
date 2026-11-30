import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { r2VideoResponse } from '../../lib/r2-video-response';

const TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp',
  gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif',
};

function buildMediaHeaders(key: string, obj: Pick<R2Object, 'httpMetadata' | 'httpEtag' | 'size'>): Record<string, string> {
  const ext = key.split('.').pop()?.toLowerCase() || '';
  const ct = obj.httpMetadata?.contentType || TYPES[ext] || 'application/octet-stream';

  const headers: Record<string, string> = {
    'Content-Type': ct,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  };

  if (obj.httpEtag) headers['ETag'] = obj.httpEtag;
  if (typeof obj.size === 'number') headers['Content-Length'] = String(obj.size);

  // SVG Media Isolation to prevent Stored XSS via uploaded SVGs
  if (ext === 'svg' || ct === 'image/svg+xml') {
    headers['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'";
    headers['X-Frame-Options'] = 'DENY';
  }

  return headers;
}

function getMediaCache(): Cache | null {
  try {
    return ((globalThis as any).caches?.default as Cache | undefined) ?? null;
  } catch {
    return null;
  }
}

function buildCacheKey(request: Request): Request {
  const url = new URL(request.url);
  return new Request(`${url.origin}${url.pathname}`, { method: 'GET' });
}

// Sert les médias depuis le bucket R2 (binding MEDIA) à l'URL /media/<key>
export const GET: APIRoute = async ({ params, request, locals }) => {
  const key = params.key;
  if (!key) return new Response('Not found', { status: 404 });
  if (key.toLowerCase().endsWith('.mp4')) return r2VideoResponse((env as any).MEDIA, key, request);

  const cache = getMediaCache();
  const cacheKey = cache ? buildCacheKey(request) : null;
  if (cache && cacheKey) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const headers = new Headers(cached.headers);
        headers.set('X-Media-Cache', 'HIT');
        return new Response(cached.body, { status: cached.status, headers });
      }
    } catch {}
  }

  const obj = await (env as any).MEDIA.get(key);
  if (!obj) return new Response('Not found', { status: 404 });

  const headers = new Headers(buildMediaHeaders(key, obj));
  headers.set('X-Media-Cache', 'MISS');
  const response = new Response(obj.body, { status: 200, headers });

  if (cache && cacheKey) {
    try {
      const cacheHeaders = new Headers(headers);
      cacheHeaders.delete('X-Media-Cache');
      const toCache = new Response(response.clone().body, { status: 200, headers: cacheHeaders });
      const putPromise = cache.put(cacheKey, toCache).catch(() => {});
      const ctx = (locals as { cfContext?: ExecutionContext } | undefined)?.cfContext;
      if (ctx?.waitUntil) ctx.waitUntil(putPromise);
      else await putPromise;
    } catch {}
  }

  return response;
};

export const HEAD: APIRoute = async ({ params, request }) => {
  const key = params.key;
  if (!key) return new Response('Not found', { status: 404 });
  if (key.toLowerCase().endsWith('.mp4')) return r2VideoResponse((env as any).MEDIA, key, request);

  const cache = getMediaCache();
  if (cache) {
    const cached = await cache.match(buildCacheKey(request));
    if (cached) {
      await cached.body?.cancel().catch(() => {});
      const headers = new Headers(cached.headers);
      headers.set('X-Media-Cache', 'HIT');
      return new Response(null, { status: cached.status, headers });
    }
  }

  const obj = await (env as any).MEDIA.head(key);
  if (!obj) return new Response('Not found', { status: 404 });
  const headers = new Headers(buildMediaHeaders(key, obj));
  headers.set('X-Media-Cache', 'MISS');
  return new Response(null, { headers });
};
