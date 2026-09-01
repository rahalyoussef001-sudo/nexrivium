import fs from 'node:fs';
import path from 'node:path';

const CONTENTS_DIR = path.resolve('contents');
const categories = [
  { folder: 'guides', author: 'Alex Mercer', category: 'Guides' },
  { folder: 'hardware', author: 'Marcus Vance', category: 'Hardware' },
  { folder: 'reviews', author: 'Elena Rostova', category: 'Reviews' },
  { folder: 'news', author: 'David Chen', category: 'News' },
];

function cleanContent(rawContent, title, authorName) {
  let text = rawContent;

  // 1. Remove HTML comments
  text = text.replace(/<!--[\s\S]*?-->/g, '');

  // 2. Remove residual author box at the bottom
  text = text.replace(/✍️[\s\S]*?(?:Alex Mercer|Marcus Vance|Elena Rostova|David Chen)[\s\S]*?(?:Twitter|YouTube|Nexrivium)[\s\S]*$/gi, '');
  text = text.replace(/####\s+(?:Alex Mercer|Marcus Vance|Elena Rostova|David Chen)[\s\S]*$/gi, '');

  // 3. Remove raw HTML wrappers but keep content
  text = text.replace(/<\/?(?:article|section|div|main|header|footer)[^>]*>/gi, '\n');
  text = text.replace(/<span[^>]*>([\s\S]*?)<\/span>/gi, '$1');

  // 4. Split lines and filter leading metadata leftovers
  const lines = text.split('\n');
  const cleanedLines = [];
  let pastHeader = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!pastHeader) {
      // Skip empty lines at top
      if (!line) continue;

      // Skip Category pill labels at top (e.g. "Wuxia Action Guide", "Hardware Benchmark", "News")
      if (/^(?:Wuxia Action Guide|Hardware Benchmark|News|Reviews|Action RPG Guide|PC Guide|Strategy Guide)$/i.test(line)) {
        continue;
      }

      // Skip duplicate H1 (# Title)
      if (line.startsWith('# ') && !line.startsWith('## ') && !line.startsWith('### ')) {
        continue;
      }

      // Skip author / published / read time lines
      if (/^(?:✍️|\u270d\ufe0f)?\s*By\s+\*\*/i.test(line) ||
          /^📅\s*Published:/i.test(line) ||
          /^⏱️\s*\d+\s*min\s*read/i.test(line) ||
          /^✍️/i.test(line)) {
        continue;
      }

      // Once we hit actual content (like ## Heading or ### Key Takeaway or paragraph)
      pastHeader = true;
    }

    cleanedLines.push(lines[i]);
  }

  let result = cleanedLines.join('\n');

  // 5. Clean trailing author blocks or orphaned links
  result = result.replace(/\n\s*✍️\s*$/g, '');
  result = result.replace(/\n\s*####\s*$/g, '');

  // 6. Normalize multiple newlines
  result = result.replace(/\n{3,}/g, '\n\n').trim();

  return result;
}

let totalProcessed = 0;

for (const cat of categories) {
  const dir = path.join(CONTENTS_DIR, cat.folder);
  if (!fs.existsSync(dir)) continue;

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));

  for (const file of files) {
    const filePath = path.join(dir, file);
    const raw = fs.readFileSync(filePath, 'utf8');

    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
    if (!match) continue;

    const frontmatterBlock = match[1];
    const bodyBlock = match[2];

    // Extract title from frontmatter
    const titleMatch = frontmatterBlock.match(/title:\s*"([^"]+)"/);
    const title = titleMatch ? titleMatch[1] : file.replace('.md', '');

    // Ensure author in frontmatter is correct
    let newFrontmatter = frontmatterBlock;
    if (newFrontmatter.includes('author:')) {
      newFrontmatter = newFrontmatter.replace(/author:\s*"[^"]*"/, `author: "${cat.author}"`);
    } else {
      newFrontmatter += `\nauthor: "${cat.author}"`;
    }

    // Clean body
    const cleanedBody = cleanContent(bodyBlock, title, cat.author);

    // Save cleaned markdown
    const finalContent = `---\n${newFrontmatter.trim()}\n---\n\n${cleanedBody}\n`;
    fs.writeFileSync(filePath, finalContent, 'utf8');
    totalProcessed++;
  }
}

console.log(`Successfully cleaned and normalized ${totalProcessed} articles in contents/.`);
