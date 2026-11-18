import type { APIRoute } from 'astro';
import { canonicalOfferSlug, offerGameSlug } from '../../../../lib/offer-geo';
import { env } from 'cloudflare:workers';
import { verifyAdminRequest } from '../../../../lib/server/security';

export const prerender = false;

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('origin') || '';
  const allowedOrigins = [
    'https://nexrivium.com',
    'https://www.nexrivium.com',
    'http://localhost:4321',
    'http://localhost:8787',
    'http://127.0.0.1:4321',
    'http://127.0.0.1:8787'
  ];
  const allowOrigin = (allowedOrigins.includes(origin) || origin.endsWith('.nexrivium.com'))
    ? origin
    : 'https://nexrivium.com';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, X-MCP-Key',
    'Vary': 'Origin'
  };
}

export const OPTIONS: APIRoute = async ({ request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
};

// Exclude declared crawlers and marked diagnostics, including historical rows.
// This is a conservative filter, not proof that every remaining request is human.
const clickFilter = (alias = '') => {
  const prefix = alias ? `${alias}.` : '';
  return `COALESCE(${prefix}is_bot, 0) = 0
    AND lower(COALESCE(${prefix}user_agent, '')) NOT GLOB '*bot*'
    AND lower(COALESCE(${prefix}user_agent, '')) NOT GLOB '*spider*'
    AND lower(COALESCE(${prefix}user_agent, '')) NOT GLOB '*crawler*'
    AND lower(COALESCE(${prefix}user_agent, '')) NOT GLOB '*scanner*'
    AND lower(COALESCE(${prefix}user_agent, '')) NOT GLOB '*meta-externalagent*'
    AND lower(COALESCE(${prefix}user_agent, '')) NOT GLOB '*meta-externalfetcher*'
    AND lower(COALESCE(${prefix}user_agent, '')) NOT GLOB '*googleother*'
    AND lower(COALESCE(${prefix}user_agent, '')) NOT GLOB '*tracking-diagnostic*'
    AND COALESCE(${prefix}placement, '') NOT LIKE 'tracking_diagnostic_%'`;
};

export const GET: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database | undefined;
  if (!db) {
    return new Response(JSON.stringify({ error: 'Database unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  try {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    // 1. Total clicks (humains vs bots)
    const totalClicksRow = await db
      .prepare(`SELECT COUNT(*) as count FROM click_logs WHERE ${clickFilter()}`)
      .first<{ count: number }>();
    const totalClicks = totalClicksRow?.count || 0;

    const totalBotsRow = await db
      .prepare("SELECT COUNT(*) as count FROM click_logs WHERE is_bot = 1")
      .first<{ count: number }>();
    const totalBots = totalBotsRow?.count || 0;
    const totalRawClicks = totalClicks + totalBots;

    // 2. Clicks last 24h
    const clicks24hRow = await db
      .prepare(`SELECT COUNT(*) as count FROM click_logs WHERE created_at >= ? AND ${clickFilter()}`)
      .bind(oneDayAgo)
      .first<{ count: number }>();
    const clicks24h = clicks24hRow?.count || 0;

    // 3. Total conversions & revenue (strictly Nexrivium source: click_id LIKE 'nx_%')
    const conversionsAggRow = await db
      .prepare("SELECT COUNT(*) as total_conv, SUM(CAST(payout AS REAL)) as total_rev FROM conversions WHERE status IN ('approved', 'approve') AND click_id LIKE 'nx_%'")
      .first<{ total_conv: number; total_rev: number }>();
    const totalConversions = conversionsAggRow?.total_conv || 0;
    const totalRevenue = conversionsAggRow?.total_rev || 0;

    // 4. Conversions last 24h (strictly Nexrivium source)
    const conv24hRow = await db
      .prepare("SELECT COUNT(*) as conv_24h, SUM(CAST(payout AS REAL)) as rev_24h FROM conversions WHERE status IN ('approved', 'approve') AND click_id LIKE 'nx_%' AND created_at >= ?")
      .bind(oneDayAgo)
      .first<{ conv_24h: number; rev_24h: number }>();
    const conversions24h = conv24hRow?.conv_24h || 0;
    const revenue24h = conv24hRow?.rev_24h || 0;

    // 5. Conversion Rate
    const crPercent = totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(2) : '0.00';

    // 6. Recent Clicks (latest 50)
    const recentClicksRes = await db
      .prepare(`
        SELECT click_id, link_slug, source_page, placement, country, converted, COALESCE(is_bot, 0) as is_bot, created_at
        FROM click_logs
        WHERE ${clickFilter()}
        ORDER BY id DESC
        LIMIT 50
      `)
      .all();
    const recentClicks = recentClicksRes.results || [];

    // 7. Recent Conversions (latest 50, sorted by date descending, strictly Nexrivium source)
    const recentConversionsRes = await db
      .prepare(`
        SELECT id, click_id, offer_id, transaction_id, payout, currency, status, country, raw_payload, created_at
        FROM conversions
        WHERE click_id LIKE 'nx_%'
        ORDER BY created_at DESC, id DESC
        LIMIT 50
      `)
      .all();
    const OFFER_TITLES: Record<string, string> = {
      'arena-breakout-infinite': 'Arena Breakout: Infinite',
      'arknights-endfield': 'Arknights: Endfield',
      'enlisted': 'Enlisted',
      'foundation-galactic-frontier': 'Foundation: Galactic Frontier',
      'genshin-impact': 'Genshin Impact',
      'infinity-kingdom': 'Infinity Kingdom',
      'mu-dark-epoch': 'MU: Dark Epoch',
      'aniimo': 'Aniimo',
      'once-human': 'Once Human',
      'neverness-to-everness': 'Neverness to Everness',
      'nikke-goddess-of-victory': 'GODDESS OF VICTORY: NIKKE',
      'project-entropy': 'Project Entropy',
      'ragnarok-online': 'Ragnarok Online',
      'raid-shadow-legends': 'Raid: Shadow Legends',
      'rise-of-kingdoms': 'Rise of Kingdoms',
      'soul-land-awakening-world': 'Soul Land: Awakening World',
      'star-trek-fleet-command': 'Star Trek Fleet Command',
      'three-kingdoms-strategy-for-the-world': 'Three Kingdoms: Strategy for the World',
      'tiles-survive': 'Tiles Survive',
      'war-thunder': 'War Thunder',
      'where-winds-meet': 'Where Winds Meet',
      'world-of-sea-battle': 'World of Sea Battle',
      'world-of-tanks-heat': 'World of Tanks HEAT',
      'wuthering-waves': 'Wuthering Waves',
      'zenless-zone-zero': 'Zenless Zone Zero',
    };

    const recentConversions = (recentConversionsRes.results || []).map((c: any) => {
      const offerIdStr = String(c.offer_id || '').trim();
      const slug = offerGameSlug({ offerId: offerIdStr }) || canonicalOfferSlug(offerIdStr);
      let offerName = OFFER_TITLES[slug] || c.offer_id;
      if (c.raw_payload) {
        try {
          const payload = typeof c.raw_payload === 'string' ? JSON.parse(c.raw_payload) : c.raw_payload;
          if (payload?.offer_name && isNaN(Number(payload.offer_name))) {
            offerName = payload.offer_name;
          }
        } catch {}
      }
      return {
        id: c.id,
        click_id: c.click_id,
        offer_id: c.offer_id,
        offer_name: offerName,
        transaction_id: c.transaction_id,
        payout: c.payout,
        currency: c.currency,
        status: c.status,
        country: c.country,
        created_at: c.created_at,
      };
    });

    const statusBreakdownRes = await db
      .prepare("SELECT status, COUNT(*) as count FROM conversions WHERE click_id LIKE 'nx_%' GROUP BY status")
      .all();
    const conversionStatusBreakdown = statusBreakdownRes.results || [];

    const revenueByCurrencyRes = await db
      .prepare("SELECT currency, COUNT(*) as conversions, SUM(CAST(payout AS REAL)) as revenue FROM conversions WHERE status IN ('approved', 'approve') AND click_id LIKE 'nx_%' GROUP BY currency ORDER BY revenue DESC")
      .all();
    const revenueByCurrency = revenueByCurrencyRes.results || [];

    // 8. Breakdown by Offer / Slug
    const offersBreakdownRes = await db
      .prepare(`
        SELECT
          c.link_slug,
          COUNT(c.id) as clicks,
          SUM(c.converted) as conversions,
          COALESCE(SUM(conv.revenue), 0) as revenue
        FROM click_logs c
        LEFT JOIN (
          SELECT click_id, SUM(CAST(payout AS REAL)) AS revenue
          FROM conversions WHERE status IN ('approved', 'approve') AND click_id LIKE 'nx_%' GROUP BY click_id
        ) conv ON c.click_id = conv.click_id
        WHERE ${clickFilter("c")}
        GROUP BY c.link_slug
        ORDER BY clicks DESC
        LIMIT 20
      `)
      .all();
    const offerBreakdown = offersBreakdownRes.results || [];

    // 9. Breakdown by Country
    const countryBreakdownRes = await db
      .prepare(`
        SELECT
          country,
          COUNT(id) as clicks,
          SUM(converted) as conversions
        FROM click_logs
        WHERE ${clickFilter()}
        GROUP BY country
        ORDER BY clicks DESC
        LIMIT 15
      `)
      .all();
    const countryBreakdown = countryBreakdownRes.results || [];

    return new Response(JSON.stringify({
      success: true,
      stats: {
        totalClicks,
        totalBots,
        totalRawClicks,
        clicks24h,
        totalConversions,
        conversions24h,
        totalRevenue: Number(totalRevenue.toFixed(2)),
        revenue24h: Number(revenue24h.toFixed(2)),
        crPercent: parseFloat(crPercent)
      },
      recentClicks,
      recentConversions,
      conversionStatusBreakdown,
      revenueByCurrency,
      offerBreakdown,
      countryBreakdown
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Failed to fetch analytics' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};
