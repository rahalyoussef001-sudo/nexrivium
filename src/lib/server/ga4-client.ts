import { env } from 'cloudflare:workers';

export interface GA4Credentials {
  client_email: string;
  private_key: string;
  project_id?: string;
}

export interface GA4DailyRow {
  date: string; // YYYYMMDD
  formattedDate: string; // DD/MM/YYYY
  dayOfWeek: string;
  activeUsers: number;
  sessions: number;
  pageviews: number;
  pagesPerSession: number;
  go2offerEvents: number;
  // Historical API field name kept for admin compatibility. This is the
  // go2offer click count divided by sessions, not a confirmed sale conversion.
  conversionRate: number; // clicks per session, percentage
  totalEvents: number;
}

export interface GA4TopPage {
  path: string;
  views: number;
  users: number;
}

export interface GA4DeviceShare {
  device: string;
  sessions: number;
  percentage: number;
}

export interface GA4AIRow {
  source: string;
  sessions: number;
  users: number;
  conversions: number;
  engagementRate: number;
}

export interface GA4AnalyticsReport {
  propertyId: string;
  realtimeUsers: number;
  dateRange: {
    startDate: string;
    endDate: string;
    label: string;
  };
  daily: GA4DailyRow[];
  totals: {
    activeUsers: number;
    sessions: number;
    pageviews: number;
    go2offerEvents: number;
    conversionRate: number;
    totalEvents: number;
    pagesPerSession: number;
  };
  cleanTraffic?: {
    sessions: number;
    activeUsers: number;
    conversions: number;
    conversionRate: number;
  };
  aiReferrals?: GA4AIRow[];
  topPages: GA4TopPage[];
  devices: GA4DeviceShare[];
  lastSyncedAt: string;
}

// In-memory token cache (valid within isolate lifecycle)
let cachedToken: { token: string; expiresAt: number } | null = null;

export const DEFAULT_GA4_PROPERTY_ID = '553024370';

function base64UrlEncode(input: string | Uint8Array): string {
  let binary = '';
  if (typeof input === 'string') {
    const bytes = new TextEncoder().encode(input);
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
  } else {
    for (let i = 0; i < input.length; i++) {
      binary += String.fromCharCode(input[i]);
    }
  }
  return btoa(binary)
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGoogleAccessToken(creds: GA4Credentials): Promise<string> {
  const now = Math.floor(Date.now() / 1000);

  if (cachedToken && cachedToken.expiresAt > now + 60) {
    return cachedToken.token;
  }

  const pem = creds.private_key;
  const binaryDerString = pem
    .replace(/-----BEGIN [A-Z ]+-----/g, '')
    .replace(/-----END [A-Z ]+-----/g, '')
    .replace(/\s+/g, '');
  
  const binaryDer = Uint8Array.from(atob(binaryDerString), c => c.charCodeAt(0));

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    binaryDer.buffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const header = { alg: 'RS256', typ: 'JWT' };
  const claim = {
    iss: creds.client_email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedClaim = base64UrlEncode(JSON.stringify(claim));
  const signInput = new TextEncoder().encode(`${encodedHeader}.${encodedClaim}`);

  const signatureBuffer = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cryptoKey, signInput);
  const signature = base64UrlEncode(new Uint8Array(signatureBuffer));
  const jwt = `${encodedHeader}.${encodedClaim}.${signature}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google OAuth token exchange failed (${res.status}): ${errText}`);
  }

  const tokenData = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    token: tokenData.access_token,
    expiresAt: now + (tokenData.expires_in || 3600),
  };

  return cachedToken.token;
}

function formatGA4Date(dateStr: string): { formatted: string; dayOfWeek: string } {
  if (!dateStr || dateStr.length !== 8) {
    return { formatted: dateStr, dayOfWeek: '' };
  }
  const year = parseInt(dateStr.slice(0, 4), 10);
  const month = parseInt(dateStr.slice(4, 6), 10) - 1;
  const day = parseInt(dateStr.slice(6, 8), 10);
  const d = new Date(year, month, day);

  const daysFr = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const dayName = daysFr[d.getDay()] || '';
  const dayFormatted = `${String(day).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${year}`;

  return { formatted: dayFormatted, dayOfWeek: dayName };
}

export async function fetchGA4AnalyticsReport(options?: {
  range?: string;
  startDate?: string;
  endDate?: string;
  propertyId?: string;
}): Promise<GA4AnalyticsReport> {
  const propertyId =
    options?.propertyId ||
    (env as any)?.GA4_PROPERTY_ID ||
    DEFAULT_GA4_PROPERTY_ID;

  // Credentials must come from a Cloudflare secret.
  const envKey = (env as any)?.GA4_SERVICE_ACCOUNT_JSON || (env as any)?.GA4_SERVICE_ACCOUNT_KEY;
  if (!envKey) {
    throw new Error('GA4_SERVICE_ACCOUNT_JSON secret is not configured');
  }
  let creds: GA4Credentials;
  try {
    creds = typeof envKey === 'string' ? JSON.parse(envKey) : envKey;
  } catch {
    throw new Error('GA4_SERVICE_ACCOUNT_JSON contains invalid JSON');
  }
  if (!creds.client_email || !creds.private_key) {
    throw new Error('GA4 service account credentials are incomplete');
  }

  const token = await getGoogleAccessToken(creds);

  // Determine date ranges
  let startDate = options?.startDate || '30daysAgo';
  let endDate = options?.endDate || 'today';
  let rangeLabel = '30 Derniers Jours';

  const range = options?.range || '30d';
  if (range === 'today') {
    startDate = 'today';
    endDate = 'today';
    rangeLabel = "Aujourd'hui";
  } else if (range === 'yesterday') {
    startDate = 'yesterday';
    endDate = 'yesterday';
    rangeLabel = 'Hier';
  } else if (range === '7d') {
    startDate = '7daysAgo';
    endDate = 'today';
    rangeLabel = '7 Derniers Jours';
  } else if (range === '14d') {
    startDate = '14daysAgo';
    endDate = 'today';
    rangeLabel = '14 Derniers Jours';
  } else if (range === '30d') {
    startDate = '30daysAgo';
    endDate = 'today';
    rangeLabel = '30 Derniers Jours';
  } else if (range === '90d') {
    startDate = '90daysAgo';
    endDate = 'today';
    rangeLabel = '90 Derniers Jours';
  }

  const endpoint = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`;
  const realtimeEndpoint = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runRealtimeReport`;

  // Run queries in parallel
  const [dailyRes, offerRes, rtRes, pagesRes, devicesRes, cleanRes, aiRes] = await Promise.all([
    // 1. General daily metrics
    fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: 'date' }],
        metrics: [
          { name: 'activeUsers' },
          { name: 'sessions' },
          { name: 'screenPageViews' },
          { name: 'eventCount' },
        ],
        metricAggregations: ['TOTAL'],
        orderBys: [{ dimension: { dimensionName: 'date', orderType: 'ALPHANUMERIC' }, desc: true }],
      }),
    }),
    // 2. go2offer outbound click events grouped by date
    fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: 'date' }],
        metrics: [{ name: 'eventCount' }],
        dimensionFilter: {
          filter: {
            fieldName: 'eventName',
            stringFilter: { value: 'go2offer', matchType: 'EXACT' },
          },
        },
        orderBys: [{ dimension: { dimensionName: 'date', orderType: 'ALPHANUMERIC' }, desc: true }],
      }),
    }),
    // 3. Realtime active users (past 30 mins)
    fetch(realtimeEndpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        metrics: [{ name: 'activeUsers' }],
      }),
    }).catch(() => null),
    // 4. Top 10 pages visited
    fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: 'pagePath' }],
        metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }],
        orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
        limit: 10,
      }),
    }),
    // 5. Device distribution
    fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: 'deviceCategory' }],
        metrics: [{ name: 'sessions' }],
        orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
      }),
    }),
    // 6. Clean totals (excluding Singapore datacenter/bot traffic)
    fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateRanges: [{ startDate, endDate }],
        metrics: [{ name: 'sessions' }, { name: 'activeUsers' }, { name: 'conversions' }],
        dimensionFilter: {
          notExpression: {
            filter: {
              fieldName: 'country',
              stringFilter: { value: 'Singapore', matchType: 'EXACT' },
            },
          },
        },
      }),
    }).catch(() => null),
    // 7. Generative AI Referrals
    fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateRanges: [{ startDate, endDate }],
        dimensions: [{ name: 'sessionSourceMedium' }],
        metrics: [
          { name: 'sessions' },
          { name: 'activeUsers' },
          { name: 'conversions' },
          { name: 'engagementRate' },
        ],
        dimensionFilter: {
          filter: {
            fieldName: 'sessionSourceMedium',
            stringFilter: { value: '.*(chatgpt|perplexity|gemini|claude).*', matchType: 'FULL_REGEXP' },
          },
        },
      }),
    }).catch(() => null),
  ]);

  const dailyJson = (await dailyRes.json()) as any;
  const offerJson = (await offerRes.json()) as any;
  const rtJson = rtRes ? ((await rtRes.json()) as any) : null;
  const pagesJson = (await pagesRes.json()) as any;
  const devicesJson = (await devicesRes.json()) as any;
  const cleanJson = cleanRes ? ((await cleanRes.json()) as any) : null;
  const aiJson = aiRes ? ((await aiRes.json()) as any) : null;

  if (dailyJson.error) {
    throw new Error(`GA4 API Error: ${dailyJson.error.message || JSON.stringify(dailyJson.error)}`);
  }
  if (offerJson?.error) {
    console.warn('[GA4] offerJson error:', offerJson.error.message || JSON.stringify(offerJson.error));
  }
  if (cleanJson?.error) {
    console.warn('[GA4] cleanJson error:', cleanJson.error.message || JSON.stringify(cleanJson.error));
  }
  if (aiJson?.error) {
    console.warn('[GA4] aiJson error:', aiJson.error.message || JSON.stringify(aiJson.error));
  }

  // Map go2offer events by date
  const offerMap = new Map<string, number>();
  if (offerJson.rows && Array.isArray(offerJson.rows)) {
    for (const r of offerJson.rows) {
      const d = r.dimensionValues?.[0]?.value;
      const cnt = parseInt(r.metricValues?.[0]?.value || '0', 10);
      if (d) offerMap.set(d, cnt);
    }
  }

  // Parse daily rows
  const dailyRows: GA4DailyRow[] = [];
  let totalUsers = 0;
  let totalSessions = 0;
  let totalViews = 0;
  let totalEvents = 0;
  let totalGo2offer = 0;

  if (dailyJson.rows && Array.isArray(dailyJson.rows)) {
    for (const r of dailyJson.rows) {
      const rawDate = r.dimensionValues?.[0]?.value || '';
      const users = parseInt(r.metricValues?.[0]?.value || '0', 10);
      const sessions = parseInt(r.metricValues?.[1]?.value || '0', 10);
      const views = parseInt(r.metricValues?.[2]?.value || '0', 10);
      const events = parseInt(r.metricValues?.[3]?.value || '0', 10);
      const go2offer = offerMap.get(rawDate) || 0;

      const dateFmt = formatGA4Date(rawDate);
      const pagesPerSession = sessions > 0 ? Number((views / sessions).toFixed(2)) : 0;
      const conversionRate = sessions > 0 ? Number(((go2offer / sessions) * 100).toFixed(2)) : 0;

      totalSessions += sessions;
      totalViews += views;
      totalEvents += events;
      totalGo2offer += go2offer;

      dailyRows.push({
        date: rawDate,
        formattedDate: dateFmt.formatted,
        dayOfWeek: dateFmt.dayOfWeek,
        activeUsers: users,
        sessions,
        pageviews: views,
        pagesPerSession,
        go2offerEvents: go2offer,
        conversionRate,
        totalEvents: events,
      });
    }
  }

  // Use GA4 deduplicated TOTAL aggregation for activeUsers rather than summing daily counts.
  const aggregatedUsers = parseInt(dailyJson.totals?.[0]?.metricValues?.[0]?.value || '', 10);
  if (Number.isFinite(aggregatedUsers)) {
    totalUsers = aggregatedUsers;
  } else if (dailyRows.length > 0) {
    totalUsers = Math.max(...dailyRows.map((row) => row.activeUsers));
  }
  const aggregatedSessions = parseInt(dailyJson.totals?.[0]?.metricValues?.[1]?.value || '', 10);
  if (Number.isFinite(aggregatedSessions)) {
    totalSessions = aggregatedSessions;
  }

  // Sort daily rows descending by date
  dailyRows.sort((a, b) => b.date.localeCompare(a.date));

  // Top Pages
  const topPages: GA4TopPage[] = [];
  if (pagesJson.rows && Array.isArray(pagesJson.rows)) {
    for (const r of pagesJson.rows) {
      topPages.push({
        path: r.dimensionValues?.[0]?.value || '/',
        views: parseInt(r.metricValues?.[0]?.value || '0', 10),
        users: parseInt(r.metricValues?.[1]?.value || '0', 10),
      });
    }
  }

  // Devices
  const devices: GA4DeviceShare[] = [];
  let totalDeviceSessions = 0;
  if (devicesJson.rows && Array.isArray(devicesJson.rows)) {
    for (const r of devicesJson.rows) {
      const sess = parseInt(r.metricValues?.[0]?.value || '0', 10);
      totalDeviceSessions += sess;
      devices.push({
        device: r.dimensionValues?.[0]?.value || 'Other',
        sessions: sess,
        percentage: 0,
      });
    }
    for (const d of devices) {
      d.percentage = totalDeviceSessions > 0 ? Number(((d.sessions / totalDeviceSessions) * 100).toFixed(1)) : 0;
    }
  }

  // Parse Clean Traffic (excluding Singapore datacenter/bot traffic)
  let cleanTraffic = undefined;
  if (cleanJson?.rows?.[0]?.metricValues) {
    const cleanSess = parseInt(cleanJson.rows[0].metricValues[0]?.value || '0', 10);
    const cleanUsers = parseInt(cleanJson.rows[0].metricValues[1]?.value || '0', 10);
    const cleanConv = parseFloat(cleanJson.rows[0].metricValues[2]?.value || '0');
    cleanTraffic = {
      sessions: cleanSess,
      activeUsers: cleanUsers,
      conversions: cleanConv,
      conversionRate: cleanSess > 0 ? Number(((cleanConv / cleanSess) * 100).toFixed(2)) : 0,
    };
  }

  // Parse Generative AI Referrals
  const aiReferrals: GA4AIRow[] = [];
  if (aiJson?.rows && Array.isArray(aiJson.rows)) {
    for (const r of aiJson.rows) {
      aiReferrals.push({
        source: r.dimensionValues?.[0]?.value || 'AI Assistant',
        sessions: parseInt(r.metricValues?.[0]?.value || '0', 10),
        users: parseInt(r.metricValues?.[1]?.value || '0', 10),
        conversions: parseFloat(r.metricValues?.[2]?.value || '0'),
        engagementRate: Number((parseFloat(r.metricValues?.[3]?.value || '0') * 100).toFixed(1)),
      });
    }
  }

  // Realtime active users
  const realtimeUsers = parseInt(rtJson?.rows?.[0]?.metricValues?.[0]?.value || '0', 10);

  const overallCR = totalSessions > 0 ? Number(((totalGo2offer / totalSessions) * 100).toFixed(2)) : 0;
  const overallPPS = totalSessions > 0 ? Number((totalViews / totalSessions).toFixed(2)) : 0;

  return {
    propertyId,
    realtimeUsers,
    dateRange: {
      startDate,
      endDate,
      label: rangeLabel,
    },
    daily: dailyRows,
    totals: {
      activeUsers: totalUsers,
      sessions: totalSessions,
      pageviews: totalViews,
      go2offerEvents: totalGo2offer,
      conversionRate: overallCR,
      totalEvents,
      pagesPerSession: overallPPS,
    },
    cleanTraffic,
    aiReferrals,
    topPages,
    devices,
    lastSyncedAt: new Date().toISOString(),
  };
}
