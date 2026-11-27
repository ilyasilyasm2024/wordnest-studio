// npm run gallery   → the word pictures in public/gallery/<id>.png (docs/IMAGES.md): single Microsoft
// Fluent Emoji 3D pictures (curriculum/pictures.csv) and pictures composed of Fluent pieces
// (curriculum/compose.csv, tools/compose.py). Then writes public/gallery/index.html: every picture
// with its name, and per dictionary level which words still have none.
// The PNGs are git-ignored (like the voices); the Fluent files are cached in .cache/fluent/.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { allLevels, imageId, readCsv } from './curriculum.mjs';

const REPO = 'https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/';
const TREE = '.cache/fluent-tree.json';
mkdirSync('public/gallery', { recursive: true });
mkdirSync('.cache', { recursive: true });

const pictures = readCsv('curriculum/pictures.csv');
const composed = readCsv('curriculum/compose.csv');
// every Fluent asset we need: single pictures, and the pieces of composed ones
const pieces = new Set([
  ...pictures.map((p) => p.fluent),
  ...composed.flatMap((c) => c.pieces.split('+').map((n) => n.trim()).filter(Boolean)),
  'Check mark button',
  'Cross mark button',
]);
const cached = (name) => `.cache/fluent/${name}.png`;
const todo = [...pieces].filter((n) => !existsSync(cached(n)));
if (todo.length) {
  mkdirSync('.cache/fluent', { recursive: true });
  if (!existsSync(TREE)) {
    const res = await fetch('https://api.github.com/repos/microsoft/fluentui-emoji/git/trees/main?recursive=1');
    if (!res.ok) throw new Error(`GitHub tree: ${res.status}`);
    writeFileSync(TREE, await res.text());
  }
  const paths = JSON.parse(readFileSync(TREE, 'utf8')).tree.map((n) => n.path);
  // the 3D PNG of an asset folder; people and hands have skin tones, we take "Default"
  const find = (name) => {
    const base = `assets/${name}/`.toLowerCase();
    const inFolder = paths.filter((p) => p.toLowerCase().startsWith(base) && p.endsWith('.png') && p.includes('/3D/'));
    return inFolder.find((p) => p.includes('/Default/')) ?? inFolder[0];
  };
  for (const name of todo) {
    const path = find(name);
    const res = path && (await fetch(REPO + path.split('/').map(encodeURIComponent).join('/')));
    if (!res?.ok) {
      console.error(`no Fluent 3D picture "${name}"`);
      process.exitCode = 1;
      continue;
    }
    writeFileSync(cached(name), Buffer.from(await res.arrayBuffer()));
  }
  console.log(`downloaded ${todo.length} Fluent pictures`);
}
for (const p of pictures) if (existsSync(cached(p.fluent))) copyFileSync(cached(p.fluent), `public/gallery/${p.id}.png`);
execFileSync('.venv/bin/python', ['tools/compose.py'], { stdio: 'inherit' });
const dupes = pictures.filter((p) => composed.some((c) => c.id === p.id)).map((p) => p.id);
if (dupes.length) console.error(`in both pictures.csv and compose.csv: ${dupes.join(', ')}`);

const files = readdirSync('public/gallery').filter((f) => f.endsWith('.png')).sort();
const have = new Set(files.map((f) => f.replace(/\.png$/, '')));
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const levels = allLevels().map((d) => {
  const ids = [...new Set(d.words.map(imageId))];
  const byTopic = d.topics.map((t) => ({
    topic: t.id,
    words: [...new Set(d.words.filter((w) => w.topic === t.id).map(imageId))],
  }));
  return { name: `${d.target.toUpperCase()} ${d.level}`, total: ids.length, done: ids.filter((id) => have.has(id)).length, byTopic };
});

const figure = (id) => `<figure><img src="${esc(id)}.png" alt="${esc(id)}" loading="lazy"><figcaption>${esc(id)}</figcaption></figure>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>WordNest Gallery</title>
<style>
  :root { --bg: #f5f3ff; --card: #ffffff; --ink: #1e1b4b; --muted: #6b7280; --brand: #4f46e5; }
  @media (prefers-color-scheme: dark) { :root { --bg: #17153b; --card: #24215a; --ink: #eef2ff; --muted: #a5b4fc; } }
  body { margin: 0; padding: 24px 16px 48px; background: var(--bg); color: var(--ink); font-family: "Noto Sans", system-ui, sans-serif; }
  h1 { margin: 0 0 4px; font-size: 28px; } h2 { margin: 28px 0 6px; } h3 { margin: 18px 0 8px; color: var(--brand); }
  p { color: var(--muted); margin: 0 0 12px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 12px; }
  figure { margin: 0; background: var(--card); border-radius: 20px; padding: 10px; text-align: center; box-shadow: 0 6px 18px rgba(79,70,229,.12); }
  figure img { width: 100%; aspect-ratio: 1; object-fit: contain; display: block; }
  figcaption { font-weight: 700; margin-top: 4px; color: var(--brand); word-break: break-word; font-size: 14px; }
  .missing { color: var(--muted); font-size: 14px; line-height: 1.6; margin-top: 8px; }
</style></head><body>
<h1>WordNest Gallery</h1>
<p>${files.length} pictures · file name = the word it shows · used for every language of the app · pictures: Microsoft Fluent Emoji 3D (MIT)</p>
${levels
  .map(
    (l) => `<h2>${l.name}: ${l.done} / ${l.total} words have a picture</h2>
${l.byTopic
  .map((t) => {
    const done = t.words.filter((id) => have.has(id));
    const todo = t.words.filter((id) => !have.has(id));
    return `<h3>${t.topic} (${done.length}/${t.words.length})</h3><div class="grid">${done.map(figure).join('')}</div>${todo.length ? `<div class="missing">no picture yet: ${todo.map(esc).join(', ')}</div>` : ''}`;
  })
  .join('\n')}`,
  )
  .join('\n')}
</body></html>
`;
writeFileSync('public/gallery/index.html', html);
for (const l of levels) console.log(`${l.name}: ${l.done}/${l.total} words have a picture`);
console.log(`public/gallery/index.html: ${files.length} pictures`);
