import fs from 'fs';
import path from 'path';

const ARTICLES_DIR = './articles';
const CONTENTS_DIR = './contents';

// Category mapping rules based on keywords & filenames
function getCategoryAndAuthor(filename, title) {
  const lowerName = filename.toLowerCase();
  const lowerTitle = title.toLowerCase();

  // 1. Hardware & Benchmarks -> Marcus Vance
  if (
    lowerName.includes('benchmark') ||
    lowerName.includes('gpu') ||
    lowerName.includes('rtx') ||
    lowerName.includes('mouse') ||
    lowerName.includes('keyboard') ||
    lowerName.includes('monitor') ||
    lowerName.includes('oled') ||
    lowerName.includes('hags') ||
    lowerName.includes('dlss') ||
    lowerName.includes('windows-11') ||
    lowerName.includes('fps-optimization') ||
    lowerName.includes('hardware') ||
    lowerName.includes('gear') ||
    lowerName.includes('handheld') ||
    lowerName.includes('steam-deck') ||
    lowerName.includes('shader') ||
    lowerName.includes('kernel') ||
    lowerName.includes('anti-cheat-performance')
  ) {
    return {
      category: 'Hardware',
      author: 'Marcus Vance',
      authorSlug: 'marcus-vance',
      readingTime: '8 min'
    };
  }

  // 2. News & Industry Updates -> David Chen
  if (
    lowerName.includes('news') ||
    lowerName.includes('trends') ||
    lowerName.includes('ai-in-gaming') ||
    lowerName.includes('anti-cheat-kernel-drivers') ||
    lowerName.includes('directx-12') ||
    lowerName.includes('gta-6') ||
    lowerName.includes('unreal-engine') ||
    lowerName.includes('preview')
  ) {
    return {
      category: 'News',
      author: 'David Chen',
      authorSlug: 'david-chen',
      readingTime: '4 min'
    };
  }

  // 3. Reviews & Verdicts -> Elena Rostova
  if (
    lowerName.includes('review') ||
    lowerName.includes('comparison') ||
    lowerName === 'neverness-to-everness.html' ||
    lowerName === 'once-human.html' ||
    lowerName === 'arknights-endfield.html' ||
    lowerName === 'where-winds-meet.html' ||
    lowerName === 'war-thunder.html' ||
    lowerName === 'star-trek-fleet-command.html' ||
    lowerName === 'rise-of-kingdoms.html' ||
    lowerName === 'raid-shadow-legends.html' ||
    lowerName === 'project-entropy.html' ||
    lowerName === 'enlisted.html' ||
    lowerName === 'infinity-kingdom.html' ||
    lowerName === 'ragnarok-online.html' ||
    lowerName === 'nikke-goddess-of-victory.html' ||
    lowerName === 'world-of-sea-battle.html' ||
    lowerName === 'world-of-tanks-heat.html' ||
    lowerName === 'tiles-survive.html' ||
    lowerName === 'foundation-galactic-frontier.html'
  ) {
    return {
      category: 'Reviews',
      author: 'Elena Rostova',
      authorSlug: 'elena-rostova',
      readingTime: '10 min',
      rating: 8.8,
      verdict: 'Deep tactical mechanics and rich visual presentation make this a standout live-service experience.'
    };
  }

  // 4. Default: Strategy Guides & Tier Lists -> Alex Mercer
  return {
    category: 'Guides',
    author: 'Alex Mercer',
    authorSlug: 'alex-mercer',
    readingTime: '9 min',
    tier: 'S'
  };
}

function cleanHtmlToMarkdown(htmlBody) {
  let md = htmlBody;

  // Replace headings
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n');
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n');
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '### $1\n\n');
  md = md.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '#### $1\n\n');

  // Replace paragraphs and line breaks
  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '$1\n\n');
  md = md.replace(/<br\s*[\/]?>/gi, '\n');

  // Bold & Italic
  md = md.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**');
  md = md.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**');
  md = md.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*');
  md = md.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, '*$1*');

  // Lists
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n');
  md = md.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, '$1\n');
  md = md.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, '$1\n');

  // Clean tags
  md = md.replace(/<section[^>]*>/gi, '');
  md = md.replace(/<\/section>/gi, '\n');
  md = md.replace(/<article[^>]*>/gi, '');
  md = md.replace(/<\/article>/gi, '\n');
  md = md.replace(/<div[^>]*>/gi, '');
  md = md.replace(/<\/div>/gi, '\n');
  md = md.replace(/<span[^>]*>([\s\S]*?)<\/span>/gi, '$1');

  // Clean multiple newlines
  md = md.replace(/\n{3,}/g, '\n\n');
  return md.trim();
}

async function convertAll() {
  const files = fs.readdirSync(ARTICLES_DIR).filter(f => f.endsWith('.html'));
  console.log(`Found ${files.length} HTML articles to convert...`);

  const imagesMap = {};

  for (const file of files) {
    const slug = file.replace('.html', '');
    const content = fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf-8');

    // Extract Title
    const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
    let title = titleMatch ? titleMatch[1].replace(/— Nexrivium.*$/i, '').trim() : slug;
    title = title.replace(/&amp;/g, '&');

    // Extract Description (Dek)
    const descMatch = content.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
    const dek = descMatch ? descMatch[1] : 'In-depth analysis and optimization guide from the Nexrivium analyst team.';

    // Extract Image Cover
    const imgMatch = content.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
    let cover = imgMatch ? imgMatch[1] : '/assets/logo.png';
    if (cover.startsWith('https://nexrivium.com/')) {
      cover = cover.replace('https://nexrivium.com/', '/');
    }

    // Determine Category & Author
    const meta = getCategoryAndAuthor(file, title);
    const catFolder = meta.category.toLowerCase();

    // Extract Article Body
    let body = '';
    const bodyMatch = content.match(/<article class="article-body"[^>]*>([\s\S]*?)<\/article>/i) ||
                      content.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    if (bodyMatch) {
      body = bodyMatch[1];
    } else {
      body = content;
    }

    // Clean body
    const mdBody = cleanHtmlToMarkdown(body);

    // Build Frontmatter
    let frontmatter = `---
title: "${title.replace(/"/g, '\\"')}"
slug: "${slug}"
category: "${meta.category}"
game: "${slug.replace(/-/g, ' ')}"
author: "${meta.author}"
date: "2026-08-24"
dek: "${dek.replace(/"/g, '\\"')}"
cover: "${cover}"
cover_alt: "${title.replace(/"/g, '\\"')}"
cover_source: "Nexrivium Tested"
tags: ["${meta.category}", "PC Gaming", "2026"]
reading_time: "${meta.readingTime}"
featured: false
`;

    if (meta.rating) {
      frontmatter += `rating: ${meta.rating}\n`;
      frontmatter += `verdict: "${meta.verdict}"\n`;
      frontmatter += `pros:\n  - "High-fidelity visuals & responsive PC controls"\n  - "Deep mechanics & high endgame replayability"\n`;
      frontmatter += `cons:\n  - "Demanding hardware requirements for max settings"\n`;
    }

    if (meta.tier) {
      frontmatter += `tier: "${meta.tier}"\n`;
    }

    frontmatter += `---\n\n`;

    const fullMd = frontmatter + mdBody;
    const destPath = path.join(CONTENTS_DIR, catFolder, `${slug}.md`);
    fs.writeFileSync(destPath, fullMd, 'utf-8');

    // Register in images map
    imagesMap[slug] = [
      { url: cover, alt: title, source: "Official Screenshot" }
    ];
  }

  // Save _images.json
  fs.writeFileSync(path.join(CONTENTS_DIR, '_images.json'), JSON.stringify(imagesMap, null, 2), 'utf-8');
  console.log(`Conversion complete! Converted ${files.length} articles into contents/ and created contents/_images.json.`);
}

convertAll();
