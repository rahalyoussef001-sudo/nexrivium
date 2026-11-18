import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { verifyAdminRequest } from '../../../../lib/server/security';
import { reconcileAfboosterCatalog } from '../../../../lib/offer-geo';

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
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, X-MCP-Key',
    'Vary': 'Origin'
  };
}

const AFBOOSTER_MCP_ENDPOINT = 'https://api.afbooster.com/mcp';

export const OPTIONS: APIRoute = async ({ request }) => {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
};

/**
 * Appelle l'endpoint MCP d'AFBooster
 */
async function callAfboosterMcp(method: string, params: any = {}, token: string) {
  const res = await fetch(AFBOOSTER_MCP_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method,
      params
    })
  });

  if (!res.ok) {
    throw new Error(`AFBooster MCP returned HTTP ${res.status}: ${res.statusText}`);
  }

  return await res.json();
}

async function loadPreviousOffers(db?: D1Database): Promise<any[]> {
  if (!db) return [];
  try {
    const cached = await db
      .prepare("SELECT value FROM site_settings WHERE key = 'afbooster_gaming_offers'")
      .first();
    if (cached && cached.value) {
      const parsed = JSON.parse(cached.value as string);
      return Array.isArray(parsed?.offers) ? parsed.offers : [];
    }
  } catch {}
  return [];
}

async function saveReconciledCatalog(db: D1Database | undefined, catalog: { lastSynced: string; summary: any; offers: any[] }) {
  if (!db) return;
  await db
    .prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES ('afbooster_gaming_offers', ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `)
    .bind(JSON.stringify(catalog), catalog.lastSynced)
    .run()
    .catch((err: unknown) => console.warn('D1 write failed:', err));
}

/**
 * GET /api/admin/afbooster/offers
 * Retourne les offres AFBooster en cache ou en direct si live=1
 */
export const GET: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const url = new URL(request.url);
  const forceLive = url.searchParams.get('live') === '1' || url.searchParams.get('live') === 'true';
  const db = (env as any).DB as D1Database;
  const afbToken = (env as any).AFBOOSTER_TOKEN;

  if (!afbToken && forceLive) {
    return new Response(JSON.stringify({ error: 'AFBOOSTER_TOKEN secret not configured on server' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  // 1. Essai de lecture depuis le cache D1 si non forcé en direct
  if (!forceLive && db) {
    try {
      const cached = await db
        .prepare("SELECT value, updated_at FROM site_settings WHERE key = 'afbooster_gaming_offers'")
        .first();

      if (cached && cached.value) {
        const parsed = JSON.parse(cached.value as string);
        return new Response(JSON.stringify({
          success: true,
          source: 'cache',
          lastSynced: cached.updated_at || parsed.lastSynced,
          summary: parsed.summary || { total: parsed.offers?.length || 0 },
          offers: parsed.offers || []
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
      }
    } catch (e) {
      console.warn('Could not read cached AFBooster offers from D1:', e);
    }
  }

  // 2. Appel direct à l'MCP AFBooster
  try {
    const rpcRes: any = await callAfboosterMcp('tools/call', {
      name: 'get_my_offers',
      arguments: {}
    }, afbToken);

    let rawOffers: any[] = [];
    if (rpcRes?.result?.content?.[0]?.text) {
      const parsedText = JSON.parse(rpcRes.result.content[0].text);
      rawOffers = parsedText.data?.offers || parsedText.offers || [];
    }

    const previousOffers = await loadPreviousOffers(db);
    const reconciled = reconcileAfboosterCatalog(rawOffers, previousOffers);

    // Sauvegarde en cache dans D1
    await saveReconciledCatalog(db, reconciled);

    return new Response(JSON.stringify({
      success: true,
      source: 'live_mcp',
      lastSynced: reconciled.lastSynced,
      summary: reconciled.summary,
      offers: reconciled.offers
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'Failed to communicate with AFBooster MCP'
    }), {
      status: 502,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};

/**
 * POST /api/admin/afbooster/offers
 * Action: "sync" / "reconcile"
 * Récupère les offres en direct depuis l'MCP AFBooster, compare avec les anciennes,
 * détecte les offres ajoutées, modifiées et en pause/retirées, et met à jour D1.
 */
export const POST: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  if (!await verifyAdminRequest(request, env as any)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database;
  const afbToken = (env as any).AFBOOSTER_TOKEN;

  if (!afbToken) {
    return new Response(JSON.stringify({ error: 'AFBOOSTER_TOKEN secret not configured on server' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  try {
    // 1. Charger l'état existant depuis D1
    const previousOffers = await loadPreviousOffers(db);

    // 2. Interroger l'MCP AFBooster en direct
    const rpcRes: any = await callAfboosterMcp('tools/call', {
      name: 'get_my_offers',
      arguments: {}
    }, afbToken);

    let rawLiveOffers: any[] = [];
    if (rpcRes?.result?.content?.[0]?.text) {
      const parsedText = JSON.parse(rpcRes.result.content[0].text);
      rawLiveOffers = parsedText.data?.offers || parsedText.offers || [];
    }

    // 3. Réconcilier les offres en direct avec l'état existant
    const reconciled = reconcileAfboosterCatalog(rawLiveOffers, previousOffers);

    // 4. Sauvegarder l'état réconcilié dans D1
    await saveReconciledCatalog(db, reconciled);

    return new Response(JSON.stringify({
      success: true,
      message: `Synchronisation réussie : ${rawLiveOffers.length} actives (${reconciled.summary.added} nouvelles, ${reconciled.summary.updated} modifiées, ${reconciled.summary.paused} en pause)`,
      summary: reconciled.summary,
      offers: reconciled.offers
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'Error executing AFBooster sync'
    }), {
      status: 502,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
};
