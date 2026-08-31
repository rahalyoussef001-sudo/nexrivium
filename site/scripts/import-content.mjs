// Import des articles Markdown -> seed.sql (D1) pour Nexrivium avec les 4 auteurs
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

// Chemins relatifs au projet
const SITE_DIR = process.cwd();
const ROOT = path.resolve(SITE_DIR, '..');
const CONTENTS = path.join(ROOT, 'contents');
const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const UPLOAD_REL = `/wp-content/uploads/${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())}`;
const UPLOAD_DIR = path.join(SITE_DIR, 'public', UPLOAD_REL);
const OUT_SQL = path.join(SITE_DIR, 'seed.sql');

// Les 4 catégories de Nexrivium
const CATS = [
  { slug: 'guides', name: 'Guides', description: 'In-depth gameplay guides, tier lists, and build walkthroughs.' },
  { slug: 'hardware', name: 'Hardware', description: 'PC benchmarks, RTX 50-Series tests, OLED monitors, and 8000Hz latency analysis.' },
  { slug: 'reviews', name: 'Reviews', description: 'Hands-on game reviews with 10-point scoring, pros/cons, and monetization verdicts.' },
  { slug: 'news', name: 'News', description: 'Patch notes, expansion announcements, and PC gaming industry trends.' }
];

// Les 4 auteurs spécialisés de Nexrivium
const AUTHORS = [
  {
    id: 1,
    slug: 'alex-mercer',
    name: 'Alex Mercer',
    role: 'Lead Gameplay Strategist & Theorycrafter',
    bio: 'Specialized in live-service RPGs, character progression, squad synergy, and high-tier endgame build crafting.',
    category: 'guides'
  },
  {
    id: 2,
    slug: 'marcus-vance',
    name: 'Marcus Vance',
    role: 'Senior PC Hardware & Latency Analyst',
    bio: 'Focuses on RTX 50-series frame-generation, sub-4ms input latency, 8000Hz polling benchmarks, and OLED motion clarity.',
    category: 'hardware'
  },
  {
    id: 3,
    slug: 'elena-rostova',
    name: 'Elena Rostova',
    role: 'Senior Live-Service Game Critic',
    bio: 'Evaluates live-service economies, monetization fairness, long-term server retention, and core combat feel.',
    category: 'reviews'
  },
  {
    id: 4,
    slug: 'david-chen',
    name: 'David Chen',
    role: 'Live-Ops & Industry News Reporter',
    bio: 'Tracks patch notes, roadmap pivots, developer Q&As, and competitive gaming ecosystem shifts.',
    category: 'news'
  }
];

const authorMapByName = Object.fromEntries(AUTHORS.map(a => [a.name, a.id]));
const authorMapByCat = Object.fromEntries(AUTHORS.map(a => [a.category, a.id]));

const q = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const qbool = (v) => (v ? 1 : 0);

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

async function download(url, filename) {
  try {
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(path.join(UPLOAD_DIR, filename), buf);
    return `${UPLOAD_REL}/${filename}`;
  } catch (e) {
    return null;
  }
}

function extOf(url) {
  const clean = url.split('?')[0];
  const m = clean.match(/\.(jpg|jpeg|png|webp|gif|svg|avif)$/i);
  return m ? m[0].toLowerCase() : '.webp';
}

const games = new Map(); // slug -> name
const tags = new Map();  // slug -> name
const articles = [];

for (const cat of CATS) {
  const dir = path.join(CONTENTS, cat.slug);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { data, content } = matter(raw);
    const slug = data.slug || file.replace(/\.md$/, '');
    if (data.game) games.set(slug, data.game);
    const tagList = Array.isArray(data.tags) ? data.tags : [];
    for (const t of tagList) {
      const ts = String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (ts) tags.set(ts, String(t));
    }
    articles.push({ ...data, slug, category: cat.slug, body_md: content, tagList });
  }
}

console.log(`Loaded ${articles.length} articles across ${CATS.length} categories.`);

// Construction du SQL
const lines = [];
lines.push('PRAGMA foreign_keys=OFF;');
lines.push('DELETE FROM article_tags; DELETE FROM articles; DELETE FROM tags; DELETE FROM games; DELETE FROM authors; DELETE FROM categories;');

// Categories
CATS.forEach((c, i) => {
  lines.push(`INSERT INTO categories (id,slug,name,description) VALUES (${i + 1},${q(c.slug)},${q(c.name)},${q(c.description)});`);
});
const catId = Object.fromEntries(CATS.map((c, i) => [c.slug, i + 1]));

// Authors
AUTHORS.forEach((a) => {
  lines.push(`INSERT INTO authors (id,slug,name,bio,avatar,role,twitter) VALUES (${a.id},${q(a.slug)},${q(a.name)},${q(a.bio)},${q(a.avatar)},${q(a.role)},'@Nexrivium');`);
});

// Games
const gameId = {};
[...games.keys()].sort().forEach((slug, i) => {
  gameId[slug] = i + 1;
  lines.push(`INSERT INTO games (id,slug,name) VALUES (${i + 1},${q(slug)},${q(games.get(slug))});`);
});

// Tags
const tagId = {};
[...tags.keys()].sort().forEach((slug, i) => {
  tagId[slug] = i + 1;
  lines.push(`INSERT INTO tags (id,slug,name) VALUES (${i + 1},${q(slug)},${q(tags.get(slug))});`);
});

// Articles + Relations Tags
articles.forEach((a, i) => {
  const cId = catId[a.category] || 1;
  const gId = a.game && games.has(a.slug) ? gameId[a.slug] : null;
  const aId = authorMapByName[a.author] || authorMapByCat[a.category] || 1;
  const html = marked.parse(a.body_md || '');
  const readingTime = parseInt(a.reading_time, 10) || 8;
  const rating = a.rating ? String(a.rating) : null;
  const pros = a.pros ? JSON.stringify(a.pros) : null;
  const cons = a.cons ? JSON.stringify(a.cons) : null;
  const cover = a.cover || '/assets/logo.png';
  const ogImage = a.og_image || cover;

  lines.push(
    `INSERT INTO articles (id,slug,title,dek,body_md,body_html,category_id,game_id,author_id,cover,cover_alt,cover_source,reading_time,rating,verdict,pros,cons,tier,published_at,updated_at,views,featured,meta_description,og_image,canonical,noindex,draft) VALUES (${i + 1},${q(a.slug)},${q(a.title)},${q(a.dek)},${q(a.body_md)},${q(html)},${cId},${gId ? gId : 'NULL'},${aId},${q(cover)},${q(a.cover_alt || a.title)},${q(a.cover_source || 'Nexrivium')},${readingTime},${q(rating)},${q(a.verdict)},${q(pros)},${q(cons)},${q(a.tier)},${q(a.date || '2026-08-24')},${q(a.date || '2026-08-24')},0,${qbool(a.featured)},${q(a.dek || a.title)},${q(ogImage)},NULL,0,0);`
  );

  for (const t of a.tagList) {
    const ts = String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (tagId[ts]) {
      lines.push(`INSERT INTO article_tags (article_id,tag_id) VALUES (${i + 1},${tagId[ts]});`);
    }
  }
});

lines.push('PRAGMA foreign_keys=ON;');

fs.writeFileSync(OUT_SQL, lines.join('\n') + '\n', 'utf8');
console.log(`Generated ${OUT_SQL} with ${articles.length} articles, ${CATS.length} categories, ${AUTHORS.length} authors, ${games.size} games and ${tags.size} tags.`);
