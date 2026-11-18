import gatewayScripts from '../../data/csp-gateway-hashes.json';

export function secureResponse(response: Response, url: URL, scriptNonce?: string): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  if (!headers.has('X-Frame-Options')) headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (url.protocol === 'https:') headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  const defaultCsp = [
    "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'self'", "form-action 'self'",
    `script-src 'self' ${scriptNonce ? ["'nonce-" + scriptNonce + "'", ...gatewayScripts.hashes.map(hash => "'" + hash + "'")].join(' ') : "'unsafe-inline'"} https://www.googletagmanager.com https://*.googleadservices.com https://*.doubleclick.net https://connect.facebook.net https://*.clarity.ms https://*.mgid.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https: blob:", "media-src 'self' https: blob:",
    "connect-src 'self' https://*.google-analytics.com https://www.googletagmanager.com https://*.googleadservices.com https://*.doubleclick.net https://*.google.com https://pagead2.googlesyndication.com https://*.clarity.ms https://c.bing.com https://*.mgid.com https://www.facebook.com https://api.afbooster.com" + (url.hostname === 'localhost' || url.hostname === '127.0.0.1' ? ' ws: wss:' : ''),
    "frame-src 'self' https://www.googletagmanager.com https://*.doubleclick.net https://www.youtube.com https://www.youtube-nocookie.com",
  ].join('; ');
  // Multiple CSP policies are enforced together; retain route-specific restrictions.
  if (headers.has('Content-Security-Policy')) headers.append('Content-Security-Policy', defaultCsp);
  else headers.set('Content-Security-Policy', defaultCsp);
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api/admin/') || url.pathname.startsWith('/api/mcp') || url.pathname.startsWith('/api/postback/')) {
    headers.set('Cache-Control', 'private, no-store');
    headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

