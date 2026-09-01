import fs from 'node:fs';
import path from 'node:path';

const CONTENTS_DIR = path.resolve('contents');
const categories = ['guides', 'hardware', 'reviews', 'news'];

const results = [];

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, content: text };
  const rawYaml = match[1];
  const content = match[2];
  const data = {};
  for (const line of rawYaml.split('\n')) {
    const parts = line.split(':');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join(':').trim().replace(/^["']|["']$/g, '');
      data[key] = val;
    }
  }
  return { data, content };
}

for (const cat of categories) {
  const dir = path.join(CONTENTS_DIR, cat);
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = parseFrontmatter(raw);

    const words = content.trim().split(/\s+/).filter(Boolean).length;
    const hasDuplicateH1 = content.includes('# ' + data.title) || /^\s*#\s+/m.test(content);
    const hasResidualAuthorBlock = /Alex Mercer|Marcus Vance|Elena Rostova|David Chen/.test(content);
    const hasHtmlTags = /<div|<span|<article|<section|<table/i.test(content);
    const hasBadArtifacts = content.includes('✍️') || content.includes('<!-- GEO');

    results.push({
      category: cat,
      file,
      slug: data.slug || file.replace('.md', ''),
      author: data.author,
      words,
      hasDuplicateH1,
      hasResidualAuthorBlock,
      hasHtmlTags,
      hasBadArtifacts
    });
  }
}

console.log(JSON.stringify(results, null, 2));
