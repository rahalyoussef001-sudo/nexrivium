import { readFile } from 'node:fs/promises';

const base = new URL('../design/', import.meta.url);
const raw = await readFile(new URL('nexrivium-home-v3.html', base), 'utf8');

console.log('Testing smooth-stack replacement:');
console.log('File length:', raw.length);

