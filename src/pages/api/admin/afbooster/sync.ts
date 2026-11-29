import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getAdminCorsHeaders, verifyAdminRequest } from '../../../../lib/server/security';

export const prerender = false;

function getCorsHeaders(req: Request) {
  return getAdminCorsHeaders(req, 'GET, POST, OPTIONS');
}

export const OPTIONS: APIRoute = async ({ request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
};

export const POST: APIRoute = async ({ request }) => {
  return handleSync(request);
};

export const GET: APIRoute = async ({ request }) => {
  return handleSync(request);
};

async function handleSync(request: Request) {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database | undefined;
  const afbToken = (env as any).AFBOOSTER_TOKEN;

  if (!db) {
    return new Response(JSON.stringify({ error: 'Database unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  if (!afbToken) {
    return new Response(JSON.stringify({ error: 'AFBOOSTER_TOKEN secret not configured on server' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  try {
    // 1. Fetch recent conversions from AFBooster MCP tool
    const mcpRes = await fetch('https://api.afbooster.com/mcp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${afbToken}`
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'tools/call',
        params: {
          name: 'get_conversions',
          arguments: { limit: 100 }
        }
      })
    });

    if (!mcpRes.ok) {
      throw new Error(`AFBooster API HTTP ${mcpRes.status}`);
    }

    const mcpJson = await mcpRes.json() as any;
    let convList: any[] = [];
    if (mcpJson.result?.content?.[0]?.text) {
      try {
        const parsed = JSON.parse(mcpJson.result.content[0].text);
        convList = parsed.data?.conversions || parsed.conversions || [];
      } catch {}
    } else if (mcpJson.result?.data?.conversions) {
      convList = mcpJson.result.data.conversions;
    }

    // 2. Fetch existing transaction IDs from D1 to prevent duplicates with S2S postbacks
    const existingRows = await db
      .prepare('SELECT transaction_id FROM conversions WHERE transaction_id IS NOT NULL ORDER BY id DESC LIMIT 5000')
      .all<{ transaction_id: string }>();
    const existingTxIds = new Set(
      (existingRows.results || []).map(r => String(r.transaction_id || '').trim()).filter(Boolean)
    );

    let insertedCount = 0;
    const statements: D1PreparedStatement[] = [];

    for (const c of convList) {
      if (c?.id === undefined || c?.id === null || String(c.id).trim() === '') continue;
      const sub1ClickId = typeof c.sub1 === 'string' ? c.sub1.trim() : '';
      // ONLY sync conversions originating from Nexrivium (source=nxrv or sub1 with nx_c_)
      const isNxrv = (sub1ClickId && (sub1ClickId.startsWith('nx_c_') || sub1ClickId.includes('nxrv'))) || c.sub2 === 'nxrv' || c.sub3 === 'nxrv';
      if (!isNxrv) continue;

      const txId = String(c.id).trim();
      const afbClickId = c.click_id !== undefined && c.click_id !== null ? String(c.click_id).trim() : '';
      const offerId = String(c.offer_id || '');
      const syntheticTxId = sub1ClickId ? `click_${sub1ClickId}_${offerId.slice(0, 80) || 'offer'}` : '';
      // Match against conversion ID, AFBooster click_id used by S2S tx_id macro, or synthetic fallback ID
      if (
        existingTxIds.has(txId) ||
        (afbClickId && existingTxIds.has(afbClickId)) ||
        (syntheticTxId && existingTxIds.has(syntheticTxId))
      ) {
        continue;
      }

      const clickId = sub1ClickId || `nx_c_${afbClickId || txId}`;
      const payout = Number(c.payout || 0).toFixed(2);
      const currency = c.currency || 'USD';
      const status = c.status === 'approve' ? 'approved' : (c.status || 'approved');
      const country = c.country_code || 'US';
      const createdAt = c.conversed_at
        ? new Date(c.conversed_at.replace(' ', 'T') + 'Z').toISOString()
        : new Date().toISOString();
      const rawPayload = JSON.stringify({
        afbooster_id: c.id,
        offer_name: c.offer_name,
        clicked_at: c.clicked_at,
        adv_payout: c.adv_payout
      });

      statements.push(
        db.prepare(
          'INSERT OR IGNORE INTO conversions (click_id, offer_id, transaction_id, payout, currency, status, country, raw_payload, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(clickId, offerId, txId, payout, currency, status, country, rawPayload, createdAt)
      );

      // If click exists in click_logs, update converted = 1 when approved
      if (sub1ClickId.startsWith('nx_c_') && status === 'approved') {
        statements.push(
          db.prepare('UPDATE click_logs SET converted = 1 WHERE click_id = ?').bind(sub1ClickId)
        );
      }

      existingTxIds.add(txId);
      insertedCount++;
    }

    if (statements.length > 0) {
      // Execute in batches of 50
      for (let i = 0; i < statements.length; i += 50) {
        const batch = statements.slice(i, i + 50);
        await db.batch(batch);
      }
    }

    // 3. Query updated totals for Nexrivium source
    const agg = await db
      .prepare("SELECT COUNT(*) as total_conv, SUM(CAST(payout AS REAL)) as total_rev FROM conversions WHERE status IN ('approved', 'approve') AND click_id LIKE 'nx_%'")
      .first<{ total_conv: number; total_rev: number }>();

    return new Response(JSON.stringify({
      success: true,
      syncedCount: insertedCount,
      totalConversions: agg?.total_conv || 0,
      totalRevenue: Number((agg?.total_rev || 0).toFixed(2)),
      lastSyncedAt: new Date().toISOString()
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Sync failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
}
