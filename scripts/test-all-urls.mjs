import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

async function testAllUrls() {
  console.log("Fetching all slugs and categories from D1...");
  const cmd = `npx wrangler d1 execute nexrivium-db --remote --json --command "SELECT id, slug, category_id, draft FROM articles ORDER BY id;"`;
  const projectRoot = fileURLToPath(new URL('..', import.meta.url));
  const rawOutput = execSync(cmd, { cwd: projectRoot, maxBuffer: 10 * 1024 * 1024, shell: true }).toString();
  
  const jsonStart = rawOutput.indexOf('[\n  {\n    "results"');
  const parsed = JSON.parse(rawOutput.slice(jsonStart));
  const rows = parsed[0].results;
  
  const catNames = { 1: 'guides', 2: 'hardware', 3: 'reviews', 4: 'news' };
  
  // Core pages and hubs
  const coreUrls = [
    'https://nexrivium.com/',
    'https://nexrivium.com/guides',
    'https://nexrivium.com/hardware',
    'https://nexrivium.com/reviews',
    'https://nexrivium.com/news',
    'https://nexrivium.com/about',
    'https://nexrivium.com/editorial-policy',
    'https://nexrivium.com/review-methodology',
    'https://nexrivium.com/authors',
    'https://nexrivium.com/sitemap.xml',
    'https://nexrivium.com/llms.txt'
  ];

  console.log(`\n1. Checking ${coreUrls.length} Core Site Pages...`);
  let coreSuccess = 0;
  for (const url of coreUrls) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (res.status === 200) {
        console.log(`  [200 OK] ${url}`);
        coreSuccess++;
      } else {
        console.error(`  FAIL [${res.status}]: ${url}`);
      }
    } catch (e) {
      console.error(`  ERROR: ${url} -> ${e.message}`);
    }
  }

  console.log(`\n2. Checking ${rows.length} Article URLs from D1...`);
  let successCount = 0;
  let failCount = 0;
  let draftCount = 0;
  
  for (const r of rows) {
    const cat = catNames[r.category_id];
    const url = `https://nexrivium.com/${cat}/${r.slug}`;
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (r.draft) {
        draftCount++;
        if (res.status === 404) {
          console.log(`  [404 OK (Draft)] ${url}`);
        } else {
          console.warn(`  WARNING: Draft returned status [${res.status}]: ${url}`);
        }
      } else if (res.status === 200) {
        successCount++;
      } else {
        console.error(`  FAIL [${res.status}]: ${url}`);
        failCount++;
      }
    } catch (e) {
      console.error(`  ERROR: ${url} -> ${e.message}`);
      failCount++;
    }
  }
  
  console.log(`\n========================================`);
  console.log(`URL Verification Summary:`);
  console.log(`Core Hubs (200 OK): ${coreSuccess} / ${coreUrls.length}`);
  console.log(`Published Articles (200 OK): ${successCount} / ${rows.length - draftCount}`);
  console.log(`Drafts (404 OK): ${draftCount}`);
  console.log(`Failed / Broken: ${failCount}`);
  console.log(`========================================\n`);
}

testAllUrls().catch(console.error);
