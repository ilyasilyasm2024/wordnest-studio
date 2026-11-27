// npm run deck -- en A1 de   → out/decks/en-a1-de.csv, the level's words as a WordNest import CSV
// for viewers who speak `de` (same columns as the app: term, translation, example, example
// translation, notes, tags). Tags are "<topic>, <part>", so each episode's part is one deck section.
import { mkdirSync, writeFileSync } from 'node:fs';
import { csvLine, loadLevel } from './curriculum.mjs';

const [target, level, lang] = process.argv.slice(2);
if (!target || !level || !lang) {
  console.error('usage: npm run deck -- <target> <level> <viewer language>   e.g. npm run deck -- en A1 de');
  process.exit(1);
}
const dict = loadLevel(target, level.toUpperCase());
if (!dict) {
  console.error(`no curriculum/${target}/${level.toUpperCase()}.csv`);
  process.exit(1);
}
const PART = { de: 'Teil', fr: 'Partie', ar: 'الجزء', en: 'Part' };
const topicName = Object.fromEntries(dict.topics.map((t) => [t.id, t[lang] || t.id]));
const missing = dict.words.filter((w) => !w[lang]);
if (missing.length) {
  console.error(`no ${lang} translation for: ${missing.map((w) => w.term).join(', ')}`);
  process.exit(1);
}
const lines = [csvLine(['term', 'translation', 'example', 'example translation', 'notes', 'tags'])];
for (const w of dict.words)
  lines.push(csvLine([w.term, w[lang], w.example ?? '', w[`example_${lang}`] ?? '', w.notes ?? '', `${topicName[w.topic]}, ${PART[lang] ?? 'Part'} ${w.part}`]));
mkdirSync('out/decks', { recursive: true });
const out = `out/decks/${target}-${level.toLowerCase()}-${lang}.csv`;
writeFileSync(out, '﻿' + lines.join('\n') + '\n');
console.log(`${out}: ${dict.words.length} words`);
