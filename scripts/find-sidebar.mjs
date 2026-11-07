import fs from 'node:fs';

const html = fs.readFileSync('design/nexrivium-home-v3.html', 'utf8');

// Find all occurrences of home-side in CSS
const cssMatches = html.match(/[^{}]*\.home-side[^{]*\{[^}]*\}/g);
console.log('home-side CSS rules:', cssMatches);

// Find parent tags of .home-side
const idx = html.lastIndexOf('class="home-side"');
console.log('Markup context:');
console.log(html.slice(idx - 250, idx + 100));
