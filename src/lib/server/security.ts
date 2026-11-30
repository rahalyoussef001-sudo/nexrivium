const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function constantTimeEqual(left: string, right: string): Promise<boolean> {
  const [leftHash, rightHash] = await Promise.all([sha256Hex(left), sha256Hex(right)]);
  let difference = 0;
  for (let index = 0; index < leftHash.length; index++) {
    difference |= leftHash.charCodeAt(index) ^ rightHash.charCodeAt(index);
  }
  return difference === 0;
}

async function hmac(value: string, secret: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}

export async function createAdminSession(secret: string, ttlSeconds = 3600): Promise<string> {
  const payload = toBase64Url(encoder.encode(JSON.stringify({
    v: 1,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    nonce: crypto.randomUUID(),
  })));
  return `${payload}.${toBase64Url(await hmac(payload, secret))}`;
}

export async function verifyAdminSession(token: string, secret: string): Promise<boolean> {
  const [payload, providedSignature, ...extra] = token.split('.');
  if (!payload || !providedSignature || extra.length) return false;

  try {
    const expectedSignature = toBase64Url(await hmac(payload, secret));
    if (!(await constantTimeEqual(providedSignature, expectedSignature))) return false;
    const parsed = JSON.parse(decoder.decode(fromBase64Url(payload))) as { v?: number; exp?: number };
    return parsed.v === 1 && Number.isFinite(parsed.exp) && parsed.exp! > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function getBearerToken(request: Request): string {
  const authorization = request.headers.get('authorization') || '';
  return authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
}

export async function verifyAdminRequest(request: Request, runtimeEnv: Record<string, unknown>): Promise<boolean> {
  const sessionSecret = String(runtimeEnv.ADMIN_SESSION_SECRET || runtimeEnv.ADMIN_PASSWORD || '');
  const token = getBearerToken(request) || request.headers.get('x-admin-token') || request.headers.get('x-mcp-key') || '';
  if (!token) return false;
  if (sessionSecret && (await verifyAdminSession(token, sessionSecret))) return true;
  const masterKey = String(runtimeEnv.MCP_API_KEY || runtimeEnv.ADMIN_PASSWORD || '');
  if (masterKey && (await constantTimeEqual(token, masterKey))) return true;
  return false;
}

export async function encodeStoredApiKey(rawKey: string): Promise<string> {
  return `v2:${rawKey.slice(0, 11)}:${await sha256Hex(rawKey)}`;
}

export function maskStoredApiKey(storedKey: string): string {
  if (storedKey.startsWith('v2:')) {
    const prefix = storedKey.split(':')[1] || 'nx_mcp_';
    return `${prefix}••••••••••••`;
  }
  return storedKey.length > 12 ? `${storedKey.slice(0, 7)}••••••••${storedKey.slice(-4)}` : '••••••••';
}

const ADMIN_ALLOWED_ORIGINS = new Set([
  'https://nexrivium.com',
  'https://www.nexrivium.com',
  'http://localhost:4321',
  'http://localhost:8787',
  'http://127.0.0.1:4321',
  'http://127.0.0.1:8787',
]);

export function getAdminCorsHeaders(
  req: Request,
  methods = 'GET, POST, OPTIONS',
  headers = 'Content-Type, Authorization, X-Admin-Token, X-MCP-Key',
): Record<string, string> {
  const origin = req.headers.get('origin') || '';
  const isHttpsSubdomain = /^https:\/\/([a-z0-9-]+\.)+nexrivium\.com$/i.test(origin);
  const allowOrigin = ADMIN_ALLOWED_ORIGINS.has(origin) || isHttpsSubdomain ? origin : 'https://nexrivium.com';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': headers,
    'Vary': 'Origin',
  };
}

const LOGIN_WINDOW_SECONDS = 600;
const LOGIN_MAX_FAILURES = 8;

async function adminLoginRateLimitKey(req: Request): Promise<string> {
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  const digest = await sha256Hex(`admin-auth:${ip}`);
  return `admin_rl:${digest.slice(0, 24)}`;
}

export async function isAdminLoginRateLimited(req: Request, kv?: KVNamespace, db?: D1Database): Promise<boolean> {
  const key = await adminLoginRateLimitKey(req);
  if (db) {
    try {
      const now = Math.floor(Date.now() / 1000);
      const row = await db
        .prepare('SELECT failures, expires_at FROM admin_login_limits WHERE ip_hash = ?')
        .bind(key)
        .first<{ failures: number; expires_at: number }>();
      if (row && row.expires_at > now) return row.failures >= LOGIN_MAX_FAILURES;
      return false;
    } catch {
      // Fall back to KV if migration 0010 has not run yet.
    }
  }
  if (!kv) return false;
  try {
    const current = Number(await kv.get(key) || '0');
    return Number.isFinite(current) && current >= LOGIN_MAX_FAILURES;
  } catch {
    return false;
  }
}

export async function recordAdminLoginAttempt(req: Request, kv: KVNamespace | undefined, success: boolean, db?: D1Database): Promise<void> {
  const key = await adminLoginRateLimitKey(req);
  if (db) {
    try {
      if (success) {
        await db.prepare('DELETE FROM admin_login_limits WHERE ip_hash = ?').bind(key).run();
        return;
      }
      const now = Math.floor(Date.now() / 1000);
      const expiresAt = now + LOGIN_WINDOW_SECONDS;
      await db
        .prepare(`
          INSERT INTO admin_login_limits (ip_hash, failures, expires_at) VALUES (?, 1, ?)
          ON CONFLICT(ip_hash) DO UPDATE SET
            failures = CASE WHEN expires_at <= ? THEN 1 ELSE failures + 1 END,
            expires_at = excluded.expires_at
        `)
        .bind(key, expiresAt, now)
        .run();
      return;
    } catch {
      // Fall back to KV if migration 0010 has not run yet.
    }
  }
  if (!kv) return;
  try {
    if (success) {
      await kv.delete(key);
      return;
    }
    const current = Number(await kv.get(key) || '0');
    const next = (Number.isFinite(current) ? current : 0) + 1;
    await kv.put(key, String(next), { expirationTtl: LOGIN_WINDOW_SECONDS });
  } catch {
    // Rate-limit storage errors must never take down authentication.
  }
}
