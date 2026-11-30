const AFBOOSTER_MCP_ENDPOINT = 'https://api.afbooster.com/mcp';

export async function callAfboosterMcp<T = any>(
  method: string,
  params: Record<string, unknown>,
  token: string,
  timeoutMs = 8000,
): Promise<T> {
  const response = await fetch(AFBOOSTER_MCP_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: crypto.randomUUID(),
      method,
      params,
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`AFBooster MCP returned HTTP ${response.status}`);
  }
  const payload = (await response.json()) as T & { error?: { message?: string } };
  if (payload?.error) {
    throw new Error(payload.error.message || `AFBooster MCP ${method} failed`);
  }
  return payload;
}

export function extractAfboosterTextJson<T = any>(payload: any): T | null {
  const text = payload?.result?.content?.find((item: any) => item?.type === 'text')?.text
    ?? payload?.result?.content?.[0]?.text;
  if (!text) return null;
  return JSON.parse(text) as T;
}
