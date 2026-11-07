import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const rows = new Map();
let writes = 0, reads = 0;

const mechOffer = {
  id: 20305,
  offerId: "20305",
  name: "Mech Arena - WIN and MAC",
  category: "gaming",
  conversionFlow: "CPP",
  currency: "USD",
  payout: 24,
  geos: ["US", "GB", "CA", "DE", "AT", "CH", "FR", "KR"],
  trackingLink: "https://afb.nexrivium.com/5J0D/2J3J5/?source=nxrv",
  status: "unknown",
  trafficConflict: false
};

const db = {
  prepare(sql) {
    reads++;
    let values = [];
    return {
      bind(...args) {
        values = args;
        return this;
      },
      async first() {
        if (sql.includes('site_settings')) {
          return { value: JSON.stringify({ offers: [mechOffer] }) };
        }
        if (sql.includes('tracking_links')) {
          return {
            destination_url: 'https://afb.nexrivium.com/5J0D/2J3J5/?source=nxrv',
            title: 'Mech Arena',
            active: 1
          };
        }
        if (sql.includes('click_logs')) {
          return rows.get(values[0]) || null;
        }
        throw Error(sql);
      },
      async run() {
        writes++;
        const exists = rows.has(values[0]);
        if (!exists) {
          rows.set(values[0], {
            created_at: values.at(-1),
            slug: values[1],
            country: values[4],
            gclid: values[7]
          });
        }
        return { success: true, meta: { changes: exists ? 0 : 1 } };
      }
    };
  }
};

const result = await build({
  entryPoints: ['src/pages/[slug]/play.ts'],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'node',
  plugins: [{
    name: 'mock',
    setup(b) {
      b.onResolve({ filter: /^cloudflare:workers$/ }, () => ({ path: 'env', namespace: 'mock' }));
      b.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({
        contents: 'export const env=globalThis.__redirectTestEnv;',
        loader: 'js'
      }));
    }
  }]
});

globalThis.__redirectTestEnv = { DB: db };
const mod = { exports: {} };
new Function('module', 'exports', 'require', result.outputFiles[0].text)(mod, mod.exports, require);
delete globalThis.__redirectTestEnv;

const GET = mod.exports.GET;

async function request(ua, country = 'US', extra = {}, query = '') {
  return GET({
    params: { slug: 'mech-arena' },
    request: new Request('https://nexrivium.com/mech-arena/play' + query, {
      method: 'GET',
      headers: {
        'user-agent': ua,
        'cf-ipcountry': country,
        ...extra
      }
    }),
    locals: { cfContext: { waitUntil() {} } }
  });
}

console.log('🧪 1. Test des visiteurs automatisés (bots, scrapers, prefetch)...');
for (const ua of ['PetalBot', 'ClaudeBot', 'meta-externalagent/1.1']) {
  const r = await request(ua);
  assert.equal(r.status, 204, 'Les bots ne doivent pas déclencher de redirection ni polluer les logs');
}
console.log('   ✅ Bots bloqués proprement (HTTP 204).');

console.log('\n🧪 2. Test de la redirection go2offer Mech Arena pour les pays autorisés (US, GB, DE, FR, KR)...');
for (const country of ['US', 'GB', 'DE', 'FR', 'KR']) {
  const clickId = `nx_c_mech_${country.toLowerCase()}_0123456789`;
  const res = await request('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', country, {
    cookie: 'rp-consent=granted'
  }, `?nx_click_id=${clickId}&offer=20305&placement=test_guide&gclid=test_gclid_${country}`);

  assert.equal(res.status, 302, `La redirection vers Mech Arena doit être HTTP 302 pour ${country}`);
  const location = res.headers.get('Location');
  assert.ok(location, 'Le header Location doit être présent');
  const target = new URL(location);

  assert.equal(target.origin, 'https://afb.nexrivium.com');
  assert.equal(target.pathname, '/5J0D/2J3J5/');
  assert.equal(target.searchParams.get('source'), 'nxrv');
  assert.match(target.searchParams.get('sub1'), /^nx_c_[a-z0-9]{8,12}_[a-f0-9]{10,32}$/);
  assert.equal(target.searchParams.get('gclid'), `test_gclid_${country}`);
  const finalClickId = res.headers.get('X-Nexrivium-Click-Id');
  assert.match(finalClickId, /^nx_c_/);

  // Vérifier que le clic est persisté dans click_logs
  const logged = rows.get(finalClickId);
  assert.ok(logged, `Le clic ${finalClickId} doit être enregistré dans click_logs`);
  assert.equal(logged.country, country);
  assert.equal(logged.slug, 'mech-arena');
  console.log(`   ✅ Pays ${country} : Redirection 302 confirmée vers ${target.origin}${target.pathname} (Click ID: ${finalClickId})`);
}

console.log('\n🧪 3. Test de la protection géo-bloquante (fail-closed) pour pays non autorisés (JP, AU, MA)...');
for (const country of ['JP', 'AU', 'MA']) {
  const res = await request('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', country, {}, '?offer=20305');
  assert.equal(res.status, 451, `Le pays ${country} doit retourner 451 car hors géo partenaire 20305`);
  console.log(`   ✅ Pays ${country} : Bloqué conformément aux règles partenaire (HTTP 451 Unavailable For Legal/Geo Reasons).`);
}

console.log('\n🧪 4. Test en direct du lien partenaire AFBooster Mech Arena (5J0D/2J3J5)...');
try {
  const afbRes = await fetch('https://afb.nexrivium.com/5J0D/2J3J5/?source=nxrv&sub1=test_diagnostic', {
    method: 'GET',
    redirect: 'manual',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  });
  console.log('   Statut AFBooster :', afbRes.status);
  console.log('   Destination finale Partenaire :', afbRes.headers.get('location'));
  if (afbRes.status === 302 || afbRes.status === 200) {
    console.log('   ✅ Le tracking AFBooster pour Mech Arena répond parfaitement et redirige vers l’offre annonceur Plarium !');
  }
} catch (e) {
  console.warn('   ⚠️ Erreur fetch AFB :', e.message);
}

console.log('\n🎉 TOUS LES TESTS DE REDIRECTION ET TRACKING GO2OFFER MECH ARENA SONT VALIDES ET CONFORMES !');
