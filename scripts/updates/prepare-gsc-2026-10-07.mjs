import {readFile, writeFile} from 'node:fs/promises';
const folder = 'audits/nexrivium/gsc/2026-10-07';
const rows = JSON.parse((await readFile(`${folder}/before.json`, 'utf8')).replace(/^\uFEFF/, ''))[0].results;
const changes = [
  {slug:'once-human-stardust', title:'Once Human Stardust Source Farming: Routes & Refining', description:'Learn how to farm Stardust Source in Once Human with farming zones, refinery events, base refining, and tips for weapon calibration.'},
  {slug:'rtx-5080-5090-best-settings', title:'RTX 5080 & 5090 Best Settings: DLSS 4, Reflex & FPS', description:'Configure RTX 5080 and 5090 graphics settings, DLSS 4 and Reflex. Compare NVIDIA Control Panel options, latency trade-offs, and power tuning.', links:[['HAGS and Resizable BAR settings','/hardware/hags-rebar-ryzen-x3d-1percent-lows'], ['Budget gaming monitor guide','/hardware/best-budget-gaming-monitors-under-300'], ['OLED gaming monitor guide','/hardware/oled-gaming-monitors-2026']]},
  {slug:'once-human-endgame-weapon-calibration-guide', title:'Once Human Weapon Calibration: Blueprints & Stardust', description:'Understand weapon calibration in Once Human, blueprint attributes, Tier 5 crafting, Stardust costs, and endgame mod synergies.'},
  {slug:'nte-tier-list', title:'NTE Character Tier List: Rankings & Team Synergies', description:'Explore the Neverness to Everness (NTE) character tier list, character roles, team compositions, and elemental synergies.'},
];
const q = value => value === null ? 'NULL' : `'${String(value).replaceAll("'", "''")}'`;
let sql = '-- GSC-driven metadata and contextual internal links; guarded against concurrent edits.\n';
let rollback = '-- Restore metadata and body only if the applied values still match.\n';
for (const change of changes) {
  const row = rows.find(r => r.slug === change.slug);
  if (!row || row.draft || row.noindex) throw new Error(`Missing public article: ${change.slug}`);
  let body = row.body_html;
  const missing = (change.links || []).filter(([, href]) => !body.includes(`href="${href}"`) && !body.includes(`href="https://nexrivium.com${href}"`));
  if (missing.length) body += '\n<nav aria-label="Related hardware guides"><h2>Related Hardware Guides</h2><ul>' + missing.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('') + '</ul></nav>\n';
  const assignments = `title=${q(change.title)},meta_description=${q(change.description)},body_html=${q(body)}`;
  const guard = `id=${row.id} AND title=${q(row.title)} AND meta_description IS ${q(row.meta_description)} AND body_html=${q(row.body_html)}`;
  // The article date is preserved: metadata/navigation changes are not an editorial refresh.
  sql += `UPDATE articles SET ${assignments} WHERE ${guard};\n`;
  rollback += `UPDATE articles SET title=${q(row.title)},meta_description=${q(row.meta_description)},body_html=${q(row.body_html)} WHERE id=${row.id} AND title=${q(change.title)} AND meta_description=${q(change.description)} AND body_html=${q(body)};\n`;
}
await writeFile('scripts/updates/gsc-corrections-2026-10-07.sql', sql);
await writeFile(`${folder}/rollback.sql`, rollback);
await writeFile(`${folder}/changes.json`, JSON.stringify(changes, null, 2));
console.log('Prepared four guarded updates and their rollback.');
