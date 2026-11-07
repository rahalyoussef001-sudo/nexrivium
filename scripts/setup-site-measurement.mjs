import { readFileSync, writeFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

// Existing property and credential only. Does not change roles, GTM or Ads goals.
const property = 'properties/553024370';
const apply = process.argv.includes('--apply');
const account = JSON.parse(readFileSync(process.env.GA4_SERVICE_ACCOUNT_FILE || 'scratch/service_account.json', 'utf8'));
const now = Math.floor(Date.now() / 1000);
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
const unsigned = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode({ iss: account.client_email,
  scope: 'https://www.googleapis.com/auth/analytics.' + (apply ? 'edit' : 'readonly'),
  aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
const signature = createSign('RSA-SHA256').update(unsigned).sign(account.private_key, 'base64url');
const auth = await fetch('https://oauth2.googleapis.com/token', { method: 'POST',
  body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: unsigned + '.' + signature }) });
const token = await auth.json();
if (!auth.ok || !token.access_token) throw Error('Google authentication failed; credential contents not logged');
const endpoint = `https://analyticsadmin.googleapis.com/v1beta/${property}/customDimensions`;
async function request(url, body) {
  const response = await fetch(url, { method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await response.json();
  if (!response.ok) throw Error(`GA4 Admin ${response.status}: ${data.error?.message || 'request failed'}`);
  return data;
}
const existing = [];
let pageToken;
do {
  const page = await request(endpoint + '?pageSize=200' + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : ''));
  existing.push(...(page.customDimensions || [])); pageToken = page.nextPageToken;
} while (pageToken);
const desired = [
  ['page_type', 'Page type'], ['content_category', 'Content category'], ['game_slug', 'Game'],
  ['content_language', 'Content language'], ['measurement_version', 'Measurement version'],
  ['device_os', 'Click operating system'], ['placement', 'Interaction placement'],
  ['link_type', 'Link type'], ['search_surface', 'Search surface'], ['search_category', 'Search category'],
];
const missing = desired.filter(([parameter]) => !existing.some(d => d.parameterName === parameter && d.scope === 'EVENT'));
const before = { checkedAt: new Date().toISOString(), property, existing, missing: missing.map(([parameterName, displayName]) => ({ parameterName, displayName, scope: 'EVENT' })) };
writeFileSync('scratch/measurement-definitions-before-20261026.json', JSON.stringify(before, null, 2));
console.log(JSON.stringify({ existingEventDimensions: existing.filter(d => d.scope === 'EVENT').length, missing: before.missing, apply }));
if (apply) {
  if (existing.filter(d => d.scope === 'EVENT').length + missing.length > 50) throw Error('Standard event dimension quota would be exceeded; no definitions created');
  const created = [];
  for (const definition of before.missing) created.push(await request(endpoint, { ...definition,
    description: 'Nexrivium site measurement 2026-10-26; bounded values, no visitor identifiers.' }));
  const after = await request(endpoint + '?pageSize=200');
  const verified = desired.every(([parameter]) => (after.customDimensions || []).some(d => d.parameterName === parameter && d.scope === 'EVENT'));
  writeFileSync('scratch/measurement-definitions-after-20261026.json', JSON.stringify({ checkedAt: new Date().toISOString(), property, created, verified, after }, null, 2));
  if (!verified) throw Error('Some expected definitions missing after creation');
  console.log(`Verified ${desired.length} event dimensions; created ${created.length}. No conversion goals changed.`);
}
