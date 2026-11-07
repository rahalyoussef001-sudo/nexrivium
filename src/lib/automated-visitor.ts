// Détection des bots, crawlers, scrapers et requêtes automatisées
export function isKnownAutomatedVisitor(request: Request): boolean {
  const cf = (request as Request & {
    cf?: { botManagement?: { verifiedBot?: boolean; score?: number }; verifiedBotCategory?: string; clientTrustScore?: number };
  }).cf;

  // Cloudflare Bot Management (si actif sur la zone)
  if (cf?.botManagement?.verifiedBot || cf?.verifiedBotCategory) return true;
  if (typeof cf?.botManagement?.score === 'number' && cf.botManagement.score < 25) return true;

  const userAgent = request.headers.get('user-agent')?.trim() || '';
  if (!userAgent) return true;

  // En-têtes spécifiques d'outils automatisés ou préchargements
  const purpose = [request.headers.get('purpose'), request.headers.get('sec-purpose'), request.headers.get('x-purpose')].filter(Boolean).join(' ');
  if (/prefetch|prerender/i.test(purpose)) return true;

  return /bot\b|crawler|scanner|spider|slurp|google-inspectiontool|googleother|adsbot|mediapartners-google|facebookexternalhit|meta-externalagent|meta-externalfetcher|facebot|linkedinbot|twitterbot|headlesschrome|phantomjs|playwright|puppeteer|selenium|curl\/|wget\/|python-requests|python-httpx|httpclient|uptimerobot|lighthouse|petalbot|semrush|seranking|dotbot|amazonbot|perplexity|jscrawler|bytespider|ahrefsbot|mj12bot|bingbot|yandex|duckduckbot|ia_archiver|archive\.org_bot|feedfetcher|hubspot|headless/i.test(userAgent);
}

