import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';

const db = new DatabaseSync(':memory:');
const schemaSql = fs.readFileSync('migrations/0000_dry_bill_hollister.sql', 'utf8');
db.exec(schemaSql);
const seedSql = fs.readFileSync('seed.sql', 'utf8');
db.exec(seedSql);

const rows = db.prepare(`
  SELECT a.id, a.slug, a.title, c.slug as category, g.name as game
  FROM articles a
  JOIN categories c ON c.id = a.category_id
  LEFT JOIN games g ON g.id = a.game_id
  ORDER BY c.slug, a.id
`).all();

console.log(`Total articles in D1 seed: ${rows.length}\n`);
const byCat = {};
for (const r of rows) {
  byCat[r.category] = byCat[r.category] || [];
  byCat[r.category].push(r);
}

for (const [cat, items] of Object.entries(byCat)) {
  console.log(`=== CATEGORY: ${cat.toUpperCase()} (${items.length} articles) ===`);
  for (const it of items) {
    console.log(`  - [${it.slug}] "${it.title}" (game: ${it.game || 'none'})`);
  }
}
