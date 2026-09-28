import type { APIRoute } from 'astro';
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

    // 1. Total clicks
    const totalClicksRow = await db
      .prepare('SELECT COUNT(*) as count FROM click_logs')
      .first<{ count: number }>();
    const totalClicks = totalClicksRow?.count || 0;

    // 2. Clicks last 24h
    const clicks24hRow = await db
      .prepare('SELECT COUNT(*) as count FROM click_logs WHERE created_at >= ?')
      .bind(oneDayAgo)
      .first<{ count: number }>();
    const clicks24h = clicks24hRow?.count || 0;

    // 3. Total conversions & revenue
    const conversionsAggRow = await db
      .prepare("SELECT COUNT(*) as total_conv, SUM(CAST(payout AS REAL)) as total_rev FROM conversions WHERE status = 'approved'")
      .first<{ total_conv: number; total_rev: number }>();
    const totalConversions = conversionsAggRow?.total_conv || 0;
    const totalRevenue = conversionsAggRow?.total_rev || 0;

    // 4. Conversions last 24h
    const conv24hRow = await db
      .prepare("SELECT COUNT(*) as conv_24h, SUM(CAST(payout AS REAL)) as rev_24h FROM conversions WHERE status = 'approved' AND created_at >= ?")
      .bind(oneDayAgo)
      .first<{ conv_24h: number; rev_24h: number }>();
    const conversions24h = conv24hRow?.conv_24h || 0;
    const revenue24h = conv24hRow?.rev_24h || 0;

    // 5. Conversion Rate
    const crPercent = totalClicks > 0 ? ((totalConversions / totalClicks) * 100).toFixed(2) : '0.00';

    // 6. Recent Clicks (latest 50)
    const recentClicksRes = await db
      .prepare(`
        SELECT click_id, link_slug, source_page, placement, country, converted, created_at
        FROM click_logs
        ORDER BY id DESC
        LIMIT 50
      `)
      .all();
    const recentClicks = recentClicksRes.results || [];

    // 7. Recent Conversions (latest 50)
    const recentConversionsRes = await db
      .prepare(`
        SELECT id, click_id, offer_id, transaction_id, payout, currency, status, country, created_at
        FROM conversions
        ORDER BY id DESC
        LIMIT 50
      `)
      .all();
    const recentConversions = recentConversionsRes.results || [];

    const statusBreakdownRes = await db
      .prepare('SELECT status, COUNT(*) as count FROM conversions GROUP BY status')
      .all();
    const conversionStatusBreakdown = statusBreakdownRes.results || [];

    const revenueByCurrencyRes = await db
      .prepare("SELECT currency, COUNT(*) as conversions, SUM(CAST(payout AS REAL)) as revenue FROM conversions WHERE status = 'approved' GROUP BY currency ORDER BY revenue DESC")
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
          FROM conversions WHERE status = 'approved' GROUP BY click_id
        ) conv ON c.click_id = conv.click_id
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
