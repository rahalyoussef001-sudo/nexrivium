export interface GoogleServiceAccountCredentials {
  client_email: string;
  private_key: string;
  project_id?: string;
}

const tokenCache = new Map<string, { token: string; expiresAt: number }>();

function base64UrlEncode(input: string | Uint8Array): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export function parseGoogleServiceAccount(raw: string | GoogleServiceAccountCredentials, label = 'Service account'): GoogleServiceAccountCredentials {
  let creds: Partial<GoogleServiceAccountCredentials>;
  try {
    creds = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    throw new Error(`Invalid ${label} JSON`);
  }
  if (!creds?.client_email || !creds?.private_key) {
    throw new Error(`Incomplete ${label} credentials`);
  }
  return creds as GoogleServiceAccountCredentials;
}

export async function getGoogleServiceAccountToken(
  creds: GoogleServiceAccountCredentials,
  scope: string,
  timeoutMs = 8000,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const cacheKey = `${creds.client_email}::${scope}`;
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAt > now + 60) {
    return cached.token;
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
    ['sign'],
  );

  const encodedHeader = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const encodedClaim = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      scope,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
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
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!tokenRes.ok) {
    throw new Error(`Service account token exchange failed with HTTP ${tokenRes.status}`);
  }
  const tokenData = (await tokenRes.json()) as { access_token?: string; expires_in?: number };
  const token = String(tokenData.access_token || '').trim();
  if (!token) {
    throw new Error('Service account token response missing access_token');
  }
  tokenCache.set(cacheKey, {
    token,
    expiresAt: now + (tokenData.expires_in || 3600),
  });
  return token;
}
