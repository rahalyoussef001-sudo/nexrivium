const MEDIA_CDN_ORIGIN = 'https://media.nexrivium.com';
const EDGE_HTML_TTL_SECONDS = 600; // 10 minutes per (path, functionalQuery, country, visitorClass)

const HUB_CATEGORIES = new Set(['guides', 'hardware', 'reviews', 'news']);
const COOKIE_PAGE_LANGS = new Set(['en', 'fr', 'de', 'pl', 'it', 'zh', 'ja', 'ko']);

export function getEdgeHtmlCache(): Cache | null {
  try {
    return ((globalThis as any).caches?.default as Cache | undefined) ?? null;
  } catch {
    return null;
  }
}

export function isCacheableHtmlPath(url: URL, request: Request): boolean {
  if (request.method !== 'GET') return false;
  const p = url.pathname;
  if (
    p.startsWith('/api/') ||
    p.startsWith('/admin') ||
    p.startsWith('/nxmetrics/') ||
    p.startsWith('/lp/') ||
    p.startsWith('/media/') ||
    p === '/search' ||
    p.startsWith('/search/') ||
    /^\/[a-z0-9-]+\/play\/?$/i.test(p)
  ) {
    return false;
  }
  // Authenticated admin / MCP requests always see live uncached state.
  if (
    request.headers.has('authorization') ||
    request.headers.has('x-admin-token') ||
    request.headers.has('x-mcp-key')
  ) {
    return false;
  }
  return true;
}

function isCategoryHubPathname(pathname: string): boolean {
  const parts = pathname.toLowerCase().replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length === 1) return HUB_CATEGORIES.has(parts[0]);
  if (parts.length === 2 && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/.test(parts[0])) {
    return HUB_CATEGORIES.has(parts[1]);
  }
  return false;
}

/**
 * Build an internal Cloudflare Cache API key isolated by country and bot/human class,
 * stripping campaign click IDs (gclid, fbclid, utm_*, etc.) so paid traffic shares warm cache.
 */
export function buildHtmlEdgeCacheKey(url: URL, country: string, isBot: boolean): Request {
  const keyParams = new URLSearchParams();
  keyParams.set('_c', (country || 'XX').toUpperCase());
  keyParams.set('_b', isBot ? '1' : '0');

  const normalizedPathname = url.pathname.replace(/\/+$/, '') || '/';
  if (normalizedPathname === '/cookies') {
    const lang = (url.searchParams.get('lang') || '').toLowerCase();
    if (lang && lang !== 'en' && COOKIE_PAGE_LANGS.has(lang)) {
      keyParams.set('lang', lang);
    }
  } else if (isCategoryHubPathname(normalizedPathname)) {
    const rawPage = Number.parseInt(url.searchParams.get('page') || '1', 10);
    if (Number.isFinite(rawPage) && rawPage > 1 && rawPage <= 999) {
      keyParams.set('page', String(rawPage));
    }
  }

  return new Request(`https://edge-html-cache.nexrivium.internal${normalizedPathname}?${keyParams.toString()}`, {
    method: 'GET',
  });
}

export function rewriteMediaPathToCdn(rawValue: string | null): string | null {
  if (!rawValue) return null;
  const trimmed = rawValue.trim();
  if (trimmed.startsWith('/media/') && !trimmed.startsWith('//')) {
    return `${MEDIA_CDN_ORIGIN}/${trimmed.slice('/media/'.length)}`;
  }
  if (/^https?:\/\/(?:www\.)?nexrivium\.com\/media\//i.test(trimmed)) {
    return trimmed.replace(/^https?:\/\/(?:www\.)?nexrivium\.com\/media\//i, `${MEDIA_CDN_ORIGIN}/`);
  }
  return null;
}

export function rewriteLinkHeaderMediaToCdn(linkHeader: string | null): string | null {
  if (!linkHeader || !linkHeader.includes('/media/')) return linkHeader;
  return linkHeader
    .replace(/<\/media\//g, `<${MEDIA_CDN_ORIGIN}/`)
    .replace(/<https?:\/\/(?:www\.)?nexrivium\.com\/media\//gi, `<${MEDIA_CDN_ORIGIN}/`);
}

export function registerMediaCdnRewriter(rewriter: HTMLRewriter): HTMLRewriter {
  return rewriter
    .on('img, video, source', {
      element(el) {
        for (const attr of ['src', 'poster', 'data-video-src']) {
          const nextVal = rewriteMediaPathToCdn(el.getAttribute(attr));
          if (nextVal) el.setAttribute(attr, nextVal);
        }
      },
    })
    .on('link[rel="preload"]', {
      element(el) {
        const nextVal = rewriteMediaPathToCdn(el.getAttribute('href'));
        if (nextVal) el.setAttribute('href', nextVal);
      },
    })
    .on('meta[property="og:image"], meta[name="twitter:image"]', {
      element(el) {
        const nextVal = rewriteMediaPathToCdn(el.getAttribute('content'));
        if (nextVal) el.setAttribute('content', nextVal);
      },
    });
}

export function buildCachedHtmlHitResponse(cached: Response, url: URL, freshNonce: string): Response {
  const headers = new Headers(cached.headers);
  const csp = headers.get('Content-Security-Policy');
  if (csp) {
    headers.set('Content-Security-Policy', csp.replace(/'nonce-[0-9a-f]{32}'/g, `'nonce-${freshNonce}'`));
  }
  headers.set('Cache-Control', 'private, no-store');
  if (url.pathname === '/') {
    headers.set('Vary', 'Accept-Language, Cookie, User-Agent');
  }
  headers.delete('Age');
  headers.delete('Expires');
  headers.set('X-Edge-Cache', 'HIT');

  const baseResponse = new Response(cached.body, {
    status: 200,
    headers,
  });

  return new HTMLRewriter()
    .on('script', {
      element(el) {
        el.setAttribute('nonce', freshNonce);
      },
    })
    .transform(baseResponse);
}

export function storeHtmlInEdgeCache(
  cache: Cache,
  cacheKey: Request,
  responseToClone: Response,
  locals: unknown,
): Promise<void> {
  const cacheHeaders = new Headers(responseToClone.headers);
  cacheHeaders.set('Cache-Control', `public, max-age=${EDGE_HTML_TTL_SECONDS}`);
  cacheHeaders.delete('Set-Cookie');
  cacheHeaders.delete('Vary');
  cacheHeaders.delete('X-Edge-Cache');

  const toCache = new Response(responseToClone.clone().body, {
    status: 200,
    headers: cacheHeaders,
  });

  const putPromise = cache.put(cacheKey, toCache).catch(() => {});
  const ctx = (locals as { cfContext?: ExecutionContext } | undefined)?.cfContext;
  if (ctx?.waitUntil) {
    ctx.waitUntil(putPromise);
    return Promise.resolve();
  }
  return putPromise;
}
