import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { verifyAdminRequest } from '../../../../lib/server/security';
import { normalizeAfboosterTrackingUrl } from '../../../../lib/offer-geo';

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

/**
 * Nettoie le nom de l'offre pour extraire le titre propre du jeu
 */
function cleanGameTitle(rawName: string): string {
  if (!rawName) return 'Gaming Offer';
  return rawName
    .replace(/>>.*$/i, '')
    .replace(/- WIN ONLY.*$/i, '')
    .replace(/- WIN\/MAC.*$/i, '')
    .replace(/- CPP.*$/i, '')
    .replace(/- CPI.*$/i, '')
    .replace(/— Windows uniquement.*$/i, '')
    .trim();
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

    const formattedOffers = rawOffers.map((o: any) => ({
      id: o.id,
      offerId: String(o.id),
      name: o.name,
      gameTitle: cleanGameTitle(o.name),
      category: (o.category || 'Gaming').toLowerCase(),
      conversionFlow: o.conversion_flow || 'CPA',
      currency: o.currency || 'USD',
      payout: o.payout || 0,
      payoutFormatted: `${o.currency === 'EUR' ? '€' : '$'}${Number(o.payout || 0).toFixed(2)} ${o.currency || 'USD'}`,
      geos: Array.isArray(o.geo) ? o.geo : [],
      payouts: o.payouts || [],
      trackingLink: normalizeAfboosterTrackingUrl(o.tracking_link),
      previewUrl: o.preview_url || '',
      description: o.description || '',
      status: String(o.status || 'unknown').toLowerCase(),
      allowedTraffic: o.allowed_traffic || [],
      restrictedTraffic: o.restricted_traffic || [],
      dailyCap: o.daily_cap || 0,
      assignedAt: o.assigned_at || '',
      trafficConflict: (o.allowed_traffic || []).some((item: string) => (o.restricted_traffic || []).map((v: string) => String(v).toLowerCase()).includes(String(item).toLowerCase()))
    }));

    // Sauvegarde en cache dans D1
    if (db) {
      const now = new Date().toISOString();
      const payload = {
        lastSynced: now,
        summary: { total: formattedOffers.length, active: formattedOffers.length, paused: 0 },
        offers: formattedOffers
      };
      await db
        .prepare(`
          INSERT INTO site_settings (key, value, updated_at)
          VALUES ('afbooster_gaming_offers', ?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
        `)
        .bind(JSON.stringify(payload), now)
        .run()
        .catch((err: unknown) => console.warn('D1 write failed:', err));
    }

    return new Response(JSON.stringify({
      success: true,
      source: 'live_mcp',
      lastSynced: new Date().toISOString(),
      summary: { total: formattedOffers.length, active: formattedOffers.length, paused: 0 },
      offers: formattedOffers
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
    let previousOffers: any[] = [];
    if (db) {
      const cached = await db
        .prepare("SELECT value FROM site_settings WHERE key = 'afbooster_gaming_offers'")
        .first();
      if (cached && cached.value) {
        try {
          const parsed = JSON.parse(cached.value as string);
          previousOffers = parsed.offers || [];
        } catch {}
      }
    }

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

    const liveOfferIds = new Set(rawLiveOffers.map((o: any) => String(o.id)));
    const previousMap = new Map(previousOffers.map((o: any) => [String(o.offerId || o.id), o]));

    let addedCount = 0;
    let updatedCount = 0;
    let pausedCount = 0;

    // 3. Traiter les offres en direct
    const reconciledOffers: any[] = [];

    for (const live of rawLiveOffers) {
      const idStr = String(live.id);
      const prev = previousMap.get(idStr);

      const isNew = !prev;
      let isUpdated = false;

      if (prev) {
        // Détecter modifications de conditions (payout, tracking, geos)
        if (
          prev.payout !== live.payout ||
          prev.trackingLink !== normalizeAfboosterTrackingUrl(live.tracking_link) ||
          JSON.stringify(prev.geos?.sort()) !== JSON.stringify((live.geo || []).sort()) ||
          prev.status === 'paused'
        ) {
          isUpdated = true;
        }
      }

      if (isNew) addedCount++;
      else if (isUpdated) updatedCount++;

      reconciledOffers.push({
        id: live.id,
        offerId: idStr,
        name: live.name,
        gameTitle: cleanGameTitle(live.name),
        category: (live.category || 'Gaming').toLowerCase(),
        conversionFlow: live.conversion_flow || 'CPA',
        currency: live.currency || 'USD',
        payout: live.payout || 0,
        payoutFormatted: `${live.currency === 'EUR' ? '€' : '$'}${Number(live.payout || 0).toFixed(2)} ${live.currency || 'USD'}`,
        geos: Array.from(new Set([
          ...(Array.isArray(live.geo) ? live.geo : []),
          ...((Array.isArray(live.payouts) ? live.payouts : []).flatMap((tier: any) => Array.isArray(tier?.countries) ? tier.countries : []))
        ])).map((geo: any) => String(geo).toUpperCase() === 'UK' ? 'GB' : String(geo).toUpperCase()),
        payouts: live.payouts || [],
        trackingLink: normalizeAfboosterTrackingUrl(live.tracking_link),
        previewUrl: live.preview_url || '',
        description: live.description || '',
        status: String(live.status || 'unknown').toLowerCase(),
        isNew,
        isUpdated,
        allowedTraffic: live.allowed_traffic || [],
        restrictedTraffic: live.restricted_traffic || [],
        dailyCap: live.daily_cap || 0,
        assignedAt: live.assigned_at || '',
        syncedAt: new Date().toISOString(),
        trafficConflict: (live.allowed_traffic || []).some((item: string) => (live.restricted_traffic || []).map((v: string) => String(v).toLowerCase()).includes(String(item).toLowerCase()))
      });
    }

    // 4. Détecter les offres présentes précédemment mais absentes du réseau actif (mises en pause ou retirées)
    for (const prev of previousOffers) {
      const prevId = String(prev.offerId || prev.id);
      if (!liveOfferIds.has(prevId)) {
        pausedCount++;
        reconciledOffers.push({
          ...prev,
          status: 'paused',
          statusNote: 'Offre mise en pause ou retirée sur le réseau AFBooster',
          syncedAt: new Date().toISOString()
        });
      }
    }

    const now = new Date().toISOString();
    const summary = {
      total: reconciledOffers.length,
      active: rawLiveOffers.length,
      added: addedCount,
      updated: updatedCount,
      paused: pausedCount,
      lastSynced: now
    };

    // 5. Sauvegarder l'état réconcilié dans D1
    if (db) {
      await db
        .prepare(`
          INSERT INTO site_settings (key, value, updated_at)
          VALUES ('afbooster_gaming_offers', ?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
        `)
        .bind(JSON.stringify({ lastSynced: now, summary, offers: reconciledOffers }), now)
        .run()
        .catch((err: unknown) => console.warn('D1 write failed:', err));
    }

    return new Response(JSON.stringify({
      success: true,
      message: `Synchronisation réussie : ${rawLiveOffers.length} actives (${addedCount} nouvelles, ${updatedCount} modifiées, ${pausedCount} en pause)`,
      summary,
      offers: reconciledOffers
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
