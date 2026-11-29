import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { constantTimeEqual, verifyAdminRequest } from '../../../lib/server/security';

export const prerender = false;

function getCorsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Postback-Key, User-Agent',
  };
}

export const OPTIONS: APIRoute = async () => {
  return new Response(null, { status: 204, headers: getCorsHeaders() });
};

const DATA_MANAGER_SCOPE = 'https://www.googleapis.com/auth/datamanager';
let cachedDataManagerToken: { token: string; expiresAt: number; clientEmail: string } | null = null;

function base64UrlEncode(input: string | Uint8Array): string {
  let binary = '';
  if (typeof input === 'string') {
    const bytes = new TextEncoder().encode(input);
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  } else {
    for (let i = 0; i < input.length; i++) binary += String.fromCharCode(input[i]);
  }
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

async function getServiceAccountDataManagerToken(rawJson: string): Promise<string> {
  let creds: { client_email?: string; private_key?: string };
  try {
    creds = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid service account JSON for Data Manager');
  }
  if (!creds.client_email || !creds.private_key) {
    throw new Error('Incomplete service account credentials for Data Manager');
  }

  const now = Math.floor(Date.now() / 1000);
  if (
    cachedDataManagerToken &&
    cachedDataManagerToken.clientEmail === creds.client_email &&
    cachedDataManagerToken.expiresAt > now + 60
  ) {
    return cachedDataManagerToken.token;
  }

  const binaryDerString = creds.private_key
    .replace(/-----BEGIN [A-Z ]+-----/g, '')
    .replace(/-----END [A-Z ]+-----/g, '')
    .replace(/\s+/g, '');
  const binaryDer = Uint8Array.from(atob(binaryDerString), (c) => c.charCodeAt(0));
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    binaryDer.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const encodedHeader = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const encodedClaim = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      scope: DATA_MANAGER_SCOPE,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const signInput = new TextEncoder().encode(`${encodedHeader}.${encodedClaim}`);
  const signatureBuffer = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cryptoKey, signInput);
  const assertion = `${encodedHeader}.${encodedClaim}.${base64UrlEncode(new Uint8Array(signatureBuffer))}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });
  if (!tokenRes.ok) {
    throw new Error(`Service account token exchange failed with HTTP ${tokenRes.status}`);
  }
  const tokenData = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
  const token = String(tokenData.access_token || '').trim();
  if (!token) {
    throw new Error('Service account token response missing access_token');
  }
  cachedDataManagerToken = {
    token,
    clientEmail: creds.client_email,
    expiresAt: now + (tokenData.expires_in || 3600),
  };
  return token;
}

async function dispatchPostbackConversions(params: {
  db: D1Database;
  clickId: string;
  offerId: string;
  txId: string;
  affiliateTransactionId: string;
  payout: string;
  currency: string;
  country: string;
  now: string;
  originalClick: { link_slug: string; country: string; source_page: string; placement: string };
}) {
  const { db, clickId, offerId, txId, affiliateTransactionId, payout, currency, country, now, originalClick } = params;
  const numericPayout = parseFloat(payout);
  const conversionValue = Math.round(Math.round(numericPayout * 100) / 2) / 100;

  const ga4MeasurementId = String((env as any).GA4_MEASUREMENT_ID || '').trim();
  const ga4ApiSecret = String((env as any).GA4_API_SECRET || '').trim();
  const hasGa4 = Boolean(ga4MeasurementId && ga4ApiSecret);

  const gadsCustomerId = String((env as any).GOOGLE_ADS_CUSTOMER_ID || '').replace(/-/g, '').trim();
  const gadsConversionActionId = String((env as any).GOOGLE_ADS_CONVERSION_ACTION_ID || '').trim();
  const gadsAccessToken = String((env as any).GOOGLE_ADS_ACCESS_TOKEN || '').trim();
  const gadsServiceAccountRaw = String(
    (env as any).GOOGLE_ADS_SERVICE_ACCOUNT_JSON || (env as any).GA4_SERVICE_ACCOUNT_JSON || ''
  ).trim();
  const gadsClientId = String((env as any).GOOGLE_ADS_CLIENT_ID || '').trim();
  const gadsClientSecret = String((env as any).GOOGLE_ADS_CLIENT_SECRET || '').trim();
  const gadsRefreshToken = String((env as any).GOOGLE_ADS_REFRESH_TOKEN || '').trim();
  const hasGadsAuth = Boolean(
    gadsAccessToken || gadsServiceAccountRaw || (gadsClientId && gadsClientSecret && gadsRefreshToken)
  );
  const hasGads = Boolean(affiliateTransactionId && gadsCustomerId && gadsConversionActionId && hasGadsAuth);

  if (!hasGa4 && !hasGads) {
    return;
  }

  let clickMeta: {
    gclid?: string | null;
    gbraid?: string | null;
    wbraid?: string | null;
    utm_source?: string | null;
    utm_medium?: string | null;
    utm_campaign?: string | null;
    ga_client_id?: string | null;
    ga_session_id?: string | null;
    consent_granted?: number | null;
  } | null = null;

  try {
    clickMeta = await db
      .prepare('SELECT gclid, gbraid, wbraid, utm_source, utm_medium, utm_campaign, ga_client_id, ga_session_id, consent_granted FROM click_logs WHERE click_id = ?')
      .bind(clickId)
      .first();
  } catch {
    try {
      clickMeta = await db
        .prepare('SELECT gclid, gbraid, wbraid, utm_source, utm_medium, utm_campaign, ga_client_id, ga_session_id FROM click_logs WHERE click_id = ?')
        .bind(clickId)
        .first();
    } catch {
      try {
        clickMeta = await db
          .prepare('SELECT gclid, gbraid, wbraid, utm_source, utm_medium, utm_campaign FROM click_logs WHERE click_id = ?')
          .bind(clickId)
          .first();
      } catch {
        // Older/minimal schemas without attribution columns fall back gracefully.
      }
    }
  }

  if (hasGa4 && clickMeta?.consent_granted !== 0) {
    try {
      const mpUrl = `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(ga4MeasurementId)}&api_secret=${encodeURIComponent(ga4ApiSecret)}`;
      const mpClientId = String(clickMeta?.ga_client_id || '').trim() || clickId;
      const rawSessionId = String(clickMeta?.ga_session_id || '').trim();
      const parsedSessionId = /^\d+$/.test(rawSessionId) ? Number(rawSessionId) : undefined;
      const sessionParams = {
        ...(parsedSessionId ? { session_id: parsedSessionId } : {}),
        engagement_time_msec: 1,
      };
      const events: Record<string, unknown>[] = [
        {
          name: 'install',
          params: {
            ...sessionParams,
            transaction_id: txId,
            value: conversionValue,
            currency,
            game_slug: originalClick.link_slug || offerId,
            click_id: clickId,
            ...(originalClick.source_page ? { source_page: originalClick.source_page } : {}),
            ...(originalClick.placement ? { placement: originalClick.placement } : {}),
            ...(country ? { country } : {}),
            ...(clickMeta?.utm_source ? { source: clickMeta.utm_source } : {}),
            ...(clickMeta?.utm_medium ? { medium: clickMeta.utm_medium } : {}),
            ...(clickMeta?.utm_campaign ? { campaign: clickMeta.utm_campaign } : {}),
          },
        },
      ];
      if (conversionValue > 0) {
        events.push({
          name: 'purchase',
          params: {
            ...sessionParams,
            transaction_id: txId,
            value: conversionValue,
            currency,
            items: [{
              item_id: offerId || originalClick.link_slug,
              item_name: originalClick.link_slug || offerId || 'game_install',
              price: conversionValue,
              quantity: 1,
            }],
          },
        });
      }
      const mpRes = await fetch(mpUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: mpClientId,
          timestamp_micros: Date.now() * 1000,
          events,
        }),
      });
      if (!mpRes.ok) {
        console.warn(`[Postback S2S] GA4 MP returned HTTP ${mpRes.status} for click_id=${clickId}`);
      }
    } catch (err: any) {
      console.warn('[Postback S2S] GA4 MP dispatch failed:', err?.message || 'unknown error');
    }
  }

  const gclid = String(clickMeta?.gclid || '').trim() || undefined;
  const gbraid = String(clickMeta?.gbraid || '').trim() || undefined;
  const wbraid = String(clickMeta?.wbraid || '').trim() || undefined;

  if (hasGads && (gclid || gbraid || wbraid)) {
    try {
      let accessToken = gadsAccessToken;
      if (!accessToken && gadsServiceAccountRaw) {
        accessToken = await getServiceAccountDataManagerToken(gadsServiceAccountRaw);
      }
      if (!accessToken && gadsClientId && gadsClientSecret && gadsRefreshToken) {
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: gadsClientId,
            client_secret: gadsClientSecret,
            refresh_token: gadsRefreshToken,
            grant_type: 'refresh_token',
          }).toString(),
        });
        if (!tokenRes.ok) {
          console.warn(`[Postback S2S] Google OAuth token exchange failed with HTTP ${tokenRes.status}`);
          return;
        }
        const tokenData = (await tokenRes.json()) as { access_token?: string };
        accessToken = String(tokenData.access_token || '').trim();
      }
      if (!accessToken) {
        console.warn('[Postback S2S] Google Data Manager access token unavailable');
        return;
      }

      const adIdentifiers = gclid
        ? { gclid }
        : gbraid
          ? { gbraid }
          : { wbraid };

      const dmRes = await fetch('https://datamanager.googleapis.com/v1/events:ingest', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          destinations: [{
            operatingAccount: {
              accountType: 'GOOGLE_ADS',
              accountId: gadsCustomerId,
            },
            loginAccount: {
              accountType: 'GOOGLE_ADS',
              accountId: gadsCustomerId,
            },
            productDestinationId: gadsConversionActionId,
          }],
          events: [{
            adIdentifiers,
            // Match IDs used by AFBooster postback / import deduplication.
            transactionId: `afb_${affiliateTransactionId}`,
            eventTimestamp: now,
            eventSource: 'WEB',
            conversionValue,
            currency,
          }],
        }),
      });
      if (!dmRes.ok) {
        console.warn(`[Postback S2S] Google Ads Data Manager returned HTTP ${dmRes.status} for click_id=${clickId}`);
      } else {
        const dmJson = (await dmRes.json().catch(() => ({}))) as { requestId?: string };
        console.log(JSON.stringify({
          type: 'gads_datamanager_ingested',
          click_id: clickId,
          tx_id: `afb_${affiliateTransactionId}`,
          value: conversionValue,
          currency,
          request_id: dmJson.requestId || null,
        }));
      }
    } catch (err: any) {
      console.warn('[Postback S2S] Google Ads Data Manager dispatch failed:', err?.message || 'unknown error');
    }
  }
}

async function handlePostback(request: Request, locals?: unknown) {
  const corsHeaders = getCorsHeaders();
  const url = new URL(request.url);
  const expectedKey = String((env as any).POSTBACK_SECRET || '');
  const providedKey = request.headers.get('x-postback-key') || url.searchParams.get('postback_key') || '';

  const isAdminSimulation = await verifyAdminRequest(request, env as any);
  const hasValidPostbackKey = !!expectedKey && !!providedKey && await constantTimeEqual(providedKey, expectedKey);

  if (!expectedKey && !isAdminSimulation) {
    return new Response(JSON.stringify({ error: 'Postback authentication is not configured' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
  if (!hasValidPostbackKey && !isAdminSimulation) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  // Extract from query params (standard affiliate GET postback)
  let clickId = url.searchParams.get('click_id') || url.searchParams.get('cnv_id') || url.searchParams.get('sub1') || url.searchParams.get('sub2') || '';
  let payout = url.searchParams.get('payout') || url.searchParams.get('revenue') || url.searchParams.get('amount') || '0.00';
  let status = url.searchParams.get('status') || url.searchParams.get('cnv_status') || 'approved';
  let offerId = url.searchParams.get('offer_id') || url.searchParams.get('offer') || '';
  let txId = url.searchParams.get('tx_id') || url.searchParams.get('transaction_id') || url.searchParams.get('id') || '';
  let currency = url.searchParams.get('currency') || 'USD';
  let country = url.searchParams.get('country') || '';

  const redactPayload = (value: unknown) => {
    const sensitive = /^(?:postback_key|key|token|secret|authorization)$/i;
    if (value instanceof URLSearchParams) {
      const clean = new URLSearchParams(value);
      for (const key of [...clean.keys()]) if (sensitive.test(key)) clean.set(key, '[REDACTED]');
      return clean.toString();
    }
    if (value && typeof value === 'object') {
      return JSON.stringify(Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, val]) => [key, sensitive.test(key) ? '[REDACTED]' : val])));
    }
    return String(value || '');
  };
  let rawPayload = redactPayload(url.searchParams);

  // If POST, also check JSON or form body
  if (request.method === 'POST') {
    try {
      const contentType = request.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const body = await request.json<Record<string, any>>();
        rawPayload = redactPayload(body);
        clickId = clickId || body.click_id || body.cnv_id || body.sub1 || body.sub2 || '';
        payout = payout !== '0.00' ? payout : (body.payout || body.revenue || body.amount || '0.00');
        status = body.status || body.cnv_status || status;
        offerId = offerId || body.offer_id || body.offer || '';
        txId = txId || body.tx_id || body.transaction_id || body.id || '';
        currency = body.currency || currency;
        country = country || body.country || '';
      } else if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
        const formData = await request.formData();
        rawPayload = redactPayload(new URLSearchParams([...formData.entries()].map(([key, value]) => [key, String(value)])));
        clickId = clickId || (formData.get('click_id') as string) || (formData.get('cnv_id') as string) || (formData.get('sub1') as string) || (formData.get('sub2') as string) || '';
        payout = payout !== '0.00' ? payout : ((formData.get('payout') as string) || (formData.get('revenue') as string) || '0.00');
        status = (formData.get('status') as string) || (formData.get('cnv_status') as string) || status;
        offerId = offerId || (formData.get('offer_id') as string) || (formData.get('offer') as string) || '';
        txId = txId || (formData.get('tx_id') as string) || (formData.get('transaction_id') as string) || (formData.get('id') as string) || '';
        currency = (formData.get('currency') as string) || currency;
        country = country || (formData.get('country') as string) || '';
      }
    } catch (e) {
      console.warn('[Postback S2S] Error parsing POST body:', e);
    }
  }

  // Sanitize values
  clickId = String(clickId).trim();
  payout = String(payout).trim();
  status = String(status).toLowerCase().trim() || 'approved';
  if (status === 'approve') status = 'approved';
  currency = String(currency).toUpperCase().trim();
  country = String(country || '').trim().toUpperCase().slice(0, 8);

  if (!clickId) {
    return new Response(JSON.stringify({
      error: 'Missing required click_id or cnv_id parameter',
      example: 'https://nexrivium.com/api/postback/afbooster?click_id={sub1}&source=nxrv&payout={payout}&status={status}'
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
  const affiliateTransactionId = String(txId).trim().slice(0, 200);
  txId = affiliateTransactionId || `click_${clickId}_${String(offerId || 'offer').slice(0, 80)}`;
  if (!/^\d{1,9}(?:\.\d{1,6})?$/.test(payout)) {
    return new Response(JSON.stringify({ error: 'Invalid payout format' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
  payout = Number(payout).toFixed(2);
  if (!['approved', 'pending', 'rejected', 'cancelled'].includes(status)) {
    return new Response(JSON.stringify({ error: 'Invalid conversion status' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
  if (!/^[A-Z]{3}$/.test(currency)) {
    return new Response(JSON.stringify({ error: 'Invalid currency' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  const db = (env as any).DB as D1Database | undefined;
  const now = new Date().toISOString();

  if (!db) {
    return new Response(JSON.stringify({
      error: 'Database connection unavailable',
      clickId,
      payout
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }

  try {
    // 1. Look up the initial click log to inherit country or linkSlug if missing
    const originalClick = await db
      .prepare('SELECT link_slug, country, source_page, placement FROM click_logs WHERE click_id = ?')
      .bind(clickId)
      .first<{ link_slug: string; country: string; source_page: string; placement: string }>();

    if (!originalClick) {
      return new Response(JSON.stringify({ error: 'Unknown click_id' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }
    {
      if (!country && originalClick.country) {
        country = originalClick.country;
      }
      if (!offerId && originalClick.link_slug) {
        offerId = originalClick.link_slug;
      }
      if (!affiliateTransactionId) {
        txId = `click_${clickId}_${String(offerId || 'offer').slice(0, 80)}`;
      }
    }

    // 2. Record conversion in conversions table (ON CONFLICT DO UPDATE if txId is provided)
    const conversion = db
      .prepare(`
        INSERT INTO conversions (click_id, offer_id, transaction_id, payout, currency, status, country, raw_payload, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(transaction_id) DO UPDATE SET
          payout = excluded.payout,
          status = excluded.status,
          raw_payload = excluded.raw_payload
      `)
      .bind(clickId, offerId, txId, payout, currency, status, country, rawPayload.slice(0, 1000), now);

    // D1 batch is atomic; another approved transaction keeps the click converted.
    const aggregate = db.prepare(`UPDATE click_logs SET converted = EXISTS (
      SELECT 1 FROM conversions WHERE conversions.click_id = click_logs.click_id AND status = 'approved'
    ) WHERE click_id = ?`).bind(clickId);
    await db.batch([conversion, aggregate]);

    if (hasValidPostbackKey && !isAdminSimulation && status === 'approved' && Number(payout) > 0) {
      const asyncWork = dispatchPostbackConversions({
        db,
        clickId,
        offerId,
        txId,
        affiliateTransactionId,
        payout,
        currency,
        country,
        now,
        originalClick,
      }).catch((err: any) => {
        console.warn('[Postback S2S] Async conversion dispatch error:', err?.message || 'unknown error');
      });
      const ctx = (locals as { cfContext?: ExecutionContext } | undefined)?.cfContext;
      if (ctx) ctx.waitUntil(asyncWork);
      else await asyncWork;
    }

    return new Response(JSON.stringify({
      success: true,
      logged: true,
      click_id: clickId,
      offer_id: offerId,
      payout: parseFloat(payout),
      currency,
      status,
      tx_id: txId,
      timestamp: now
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });

  } catch (dbErr: any) {
    console.error('[Postback S2S] D1 Error:', dbErr);
    return new Response(JSON.stringify({
      error: 'Failed to record conversion in database',
      details: 'Database operation failed'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders }
    });
  }
}

export const GET: APIRoute = async ({ request, locals }) => {
  return handlePostback(request, locals);
};

export const POST: APIRoute = async ({ request, locals }) => {
  return handlePostback(request, locals);
};
