// Test de la redirection live pour Mech Arena
const guideUrl = 'https://nexrivium.com/en/guides/mech-arena-desktop-installation';
console.log('1. Test de la page de destination Mech Arena:', guideUrl);

const pageRes = await fetch(guideUrl, {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'cf-ipcountry': 'US'
  }
});
console.log('   Statut de la page :', pageRes.status);
const html = await pageRes.text();
const hasPlayCta = html.includes('/mech-arena/play') || html.includes('data-tracking-slug="mech-arena"');
console.log('   Présence du CTA /mech-arena/play sur la page :', hasPlayCta);

// Test de la route de redirection go2offer
const playUrl = 'https://nexrivium.com/mech-arena/play?offer=20305&placement=test_check&ref_page=mech-arena-desktop-installation';
console.log('\n2. Test de la redirection go2offer /mech-arena/play :', playUrl);

const playRes = await fetch(playUrl, {
  method: 'GET',
  redirect: 'manual',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'cf-ipcountry': 'US'
  }
});

console.log('   Statut HTTP :', playRes.status);
console.log('   Location header :', playRes.headers.get('location'));
console.log('   X-Nexrivium-Click-Id :', playRes.headers.get('x-nexrivium-click-id'));
console.log('   Cache-Control :', playRes.headers.get('cache-control'));

if (playRes.status === 302 && playRes.headers.get('location')) {
  console.log('✅ Redirection et tracking go2offer parfaitement fonctionnels pour Mech Arena !');
} else {
  console.log('⚠️ Réponse inattendue :', playRes.status, await playRes.text());
}
