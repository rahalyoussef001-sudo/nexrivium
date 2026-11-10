import { execSync } from 'node:child_process';

console.log('Executing P0 D1 fixes on remote database nexrivium-db...');

const sqlCommands = [
  // 1. Fix hreflang / noindex split-brain on English source articles
  `UPDATE articles SET noindex = 0 WHERE id IN (37, 46);`,
  // 2. Fix null published_at on ja & de guides
  `UPDATE articles SET published_at = updated_at WHERE id IN (74, 75) AND published_at IS NULL;`,
  // 3. Remove obsolete draft id 39 (replaced by /review-methodology)
  `DELETE FROM articles WHERE id = 39 AND draft = 1;`
];

for (const sql of sqlCommands) {
  console.log(`Running: ${sql}`);
  const out = execSync(`npx wrangler d1 execute nexrivium-db --remote --command "${sql}"`, { encoding: 'utf8' });
  console.log(out);
}

// Verification queries
console.log('Verifying fixes in D1...');
const verifySql = `SELECT id, slug, language, noindex, draft, published_at FROM articles WHERE id IN (37, 46, 74, 75, 39);`;
const verifyOut = execSync(`npx wrangler d1 execute nexrivium-db --remote --command "${verifySql}"`, { encoding: 'utf8' });
console.log('Verification Output:');
console.log(verifyOut);

