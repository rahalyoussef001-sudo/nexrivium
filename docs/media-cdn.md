# Media CDN configuration

Applied to nexrivium.com on 2026-10-17 through the Cloudflare API.

## Request flow

Existing article URLs remain `/media/<key>`. A Cloudflare Single Redirect
(GET/HEAD, HTTP 307, query string preserved) sends them to
`https://media.nexrivium.com/<key>` before the site Worker runs.
The destination is the `nexrivium-media` R2 bucket's custom domain.
No bundled public assets or Worker deployment are required.

## Live resources

- Zone: `ebbf545dc2d23b6aec8334fc0d508730`
- Account: `90b97806ed6fbaa0f1b2274f5a703639`
- R2 custom domain: `media.nexrivium.com`, TLS minimum 1.2
- Redirect ruleset: `41ce597b75a74f209549e46a48ee1248`
- Redirect rule: `2649e1ddafad4a0e80bea1b2a00ccb69`
- Cache ruleset: `a80c1b87d5cd4ff5a6444c2ef157fc46`
- Cache rule: `91c0f8dcd8814329806e59fab450abe1`
- Response headers ruleset: `cdd7719cad294b6b953863d6d24c62c9`
- Response headers rule: `f2691aacb86b40d9acd52f6281dd42c8`

Cache is scoped to `media.nexrivium.com`: 30 days at the edge,
one day in browsers, and no caching of HTTP 400–599 responses.
Public media documents receive `nosniff`, `X-Frame-Options: DENY`, and
`Content-Security-Policy: sandbox; default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'`
to retain isolation for uploaded SVGs/documents.

All three phase entrypoints were verified absent before creation.
These settings live in Cloudflare Rules and R2, independently of Wrangler.
Preserve them when changing infrastructure. Use new object keys when replacing
media, or purge the exact destination URL when an existing key is overwritten.

## Verification

Through the existing `/media/` URL, the Endfield cover returned 307 followed by
200 with `cf-cache-status: HIT`. The card video returned 307 followed by
206 with `Content-Range: bytes 0-1023/3078322` and `cf-cache-status: HIT`.
TLS validation was enabled for these requests.

## Rollback

Disable only redirect rule `2649e1ddafad4a0e80bea1b2a00ccb69` using the
Cloudflare dashboard or PATCH of that rule with `enabled: false`.
The unchanged Astro `/media/[...key].ts` route then resumes serving R2
through the Worker. HTTP 307 avoids a permanent browser redirect.
Do not remove the domain while redirects are enabled.
