import { execSync } from 'child_process';
import { writeFileSync } from 'fs';

async function auditD1() {
  console.log("Fetching all 52 articles from Cloudflare D1...");
  const cmd = `npx wrangler d1 execute nexrivium-db --remote --json --command "SELECT id, slug, title, category_id, length(body_html) as char_len, body_html FROM articles ORDER BY category_id, id;"`;
  
  const projectRoot = new URL('..', import.meta.url).pathname.replace(/^\/([a-zA-Z]:)/, '$1');
  const rawOutput = execSync(cmd, { cwd: projectRoot, maxBuffer: 50 * 1024 * 1024 }).toString();
  
  // Find JSON array in output
  const jsonStart = rawOutput.indexOf('[\n  {\n    "results"');
  if (jsonStart === -1) {
    console.error("Could not find JSON in wrangler output:", rawOutput.slice(0, 500));
    return;
  }
  
  const parsed = JSON.parse(rawOutput.slice(jsonStart));
  const rows = parsed[0].results;
  
  const catNames = { 1: 'guides', 2: 'hardware', 3: 'reviews', 4: 'news' };
  
  const auditResults = rows.map(r => {
    const html = r.body_html || '';
    const cleanText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = cleanText ? cleanText.split(' ').filter(Boolean).length : 0;
    
    // Count internal links: href="/... or href="../...
    const links = (html.match(/href=["'](?:\/|\.\.\/)[^"']+["']/g) || []);
    
    return {
      id: r.id,
      category: catNames[r.category_id] || r.category_id,
      slug: r.slug,
      title: r.title ? r.title.slice(0, 35) : '',
      words,
      hasTable: html.includes('<table'),
      linkCount: links.length,
      links: links.map(l => l.replace(/href=["']|["']/g, ''))
    };
  });
  
  console.log(`Audited ${auditResults.length} articles from D1.`);
  
  // Save summary to JSON
  writeFileSync(new URL('./d1_audit_summary.json', import.meta.url), JSON.stringify(auditResults, null, 2));
  
  // Print breakdown by category
  for (const catId of [1, 2, 3, 4]) {
    const catName = catNames[catId];
    const catArticles = auditResults.filter(a => a.category === catName);
    console.log(`\n=== Category: ${catName.toUpperCase()} (${catArticles.length} articles) ===`);
    console.table(catArticles.map(a => ({
      id: a.id,
      slug: a.slug,
      words: a.words,
      hasTable: a.hasTable,
      links: a.linkCount
    })));
  }
}

auditD1().catch(console.error);
