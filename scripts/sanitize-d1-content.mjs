import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { writeFileSync } from 'fs';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

function queryD1(sql) {
  const cmd = `npx wrangler d1 execute nexrivium-db --remote --json --command "${sql.replace(/"/g, '\\"')}"`;
  const raw = execSync(cmd, { cwd: projectRoot, maxBuffer: 50 * 1024 * 1024, shell: true }).toString();
  const jsonStart = raw.indexOf('[\n  {\n    "results"');
  return JSON.parse(raw.slice(jsonStart))[0].results;
}

function executeD1(sql) {
  // Use a temporary SQL file to avoid command line length or escaping issues
  const tempFile = new URL('./temp_sanitize.sql', import.meta.url);
  writeFileSync(tempFile, sql);
  const cmd = `npx wrangler d1 execute nexrivium-db --remote --file="${fileURLToPath(tempFile)}"`;
  const res = execSync(cmd, { cwd: projectRoot, maxBuffer: 50 * 1024 * 1024, shell: true }).toString();
  return res;
}

async function runSanitization() {
  console.log("=== Nexrivium D1 Content Sanitizer ===");
  
  // 1. Fetch articles with comment forms or class="article-body"
  const commentIds = [3, 4, 6, 7, 10, 28, 39];
  const gridConflictIds = [19, 26, 33, 34];
  const allIds = Array.from(new Set([...commentIds, ...gridConflictIds])).sort((a,b) => a - b);
  
  console.log(`Fetching ${allIds.length} target articles from D1...`);
  const rows = queryD1(`SELECT id, slug, body_html FROM articles WHERE id IN (${allIds.join(',')});`);
  
  // Backup before mutation
  const backupPath = new URL('./sanitize-backup-2026-09-28.json', import.meta.url);
  writeFileSync(backupPath, JSON.stringify(rows, null, 2));
  console.log(`Saved backup of ${rows.length} original articles to scripts/sanitize-backup-2026-09-28.json`);
  
  const updateStatements = [];
  
  for (const r of rows) {
    let html = r.body_html;
    let modified = false;
    
    // A. Strip mock comment form box
    if (html.includes('comment-form') || html.includes('comment-form-box')) {
      const formRegex = /<div[^>]*class="[^"]*comment-form[^"]*"[^>]*>[\s\S]*?<\/form>\s*<\/div>/gi;
      if (formRegex.test(html)) {
        html = html.replace(formRegex, '');
        modified = true;
        console.log(`  [Cleaned comment form] ID ${r.id} (${r.slug})`);
      }
    }
    
    // B. Fix nested class="article-body" conflict
    if (html.includes('class="article-body"')) {
      html = html.replace(/<article\s+class="article-body"([^>]*)>/gi, '<div class="article-content-inner"$1>');
      html = html.replace(/<\/article>\s*$/i, '</div>');
      html = html.replace(/<\/article>/gi, '</div>');
      modified = true;
      console.log(`  [Fixed article-body grid conflict] ID ${r.id} (${r.slug})`);
    }
    
    if (modified) {
      // Escape single quotes for SQLite
      const escapedHtml = html.replace(/'/g, "''");
      updateStatements.push(`UPDATE articles SET body_html = '${escapedHtml}' WHERE id = ${r.id};`);
    }
  }
  
  if (updateStatements.length === 0) {
    console.log("No modifications needed.");
    return;
  }
  
  console.log(`\nApplying ${updateStatements.length} updates to remote D1...`);
  const batchSql = updateStatements.join('\n');
  const result = executeD1(batchSql);
  console.log("Remote D1 execution result:");
  console.log(result.split('\n').filter(l => l.includes('Executed') || l.includes('success') || l.includes('Row')).join('\n'));
  
  // Verify updates
  console.log("\n=== Post-Sanitization Verification ===");
  const verifyRows = queryD1(`SELECT id, slug, body_html FROM articles WHERE id IN (${allIds.join(',')});`);
  let allClean = true;
  for (const r of verifyRows) {
    const hasForm = /<div[^>]*class="[^"]*comment-form[^"]*"[^>]*>[\s\S]*?<\/form>\s*<\/div>/i.test(r.body_html);
    const hasBodyClass = r.body_html.includes('class="article-body"');
    if (hasForm || hasBodyClass) {
      console.error(`  FAIL ID ${r.id} (${r.slug}): form=${hasForm}, bodyClass=${hasBodyClass}`);
      allClean = false;
    } else {
      console.log(`  PASS ID ${r.id} (${r.slug}): 100% clean`);
    }
  }
  
  if (allClean) {
    console.log("\nAll target articles successfully sanitized in D1!");
  }
}

runSanitization().catch(console.error);
