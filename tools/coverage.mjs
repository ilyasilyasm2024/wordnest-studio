// npm run coverage -- [en] [A1]   → which topic parts of the dictionary have an episode, which
// words they taught, and the next part to make (docs/SERIES.md).
import { existsSync, readdirSync } from 'node:fs';
import { key, LEVELS, loadEpisodes, loadLevel } from './curriculum.mjs';

const [onlyTarget, onlyLevel] = process.argv.slice(2);
const episodes = loadEpisodes();
const targets = readdirSync('curriculum').filter((t) => !onlyTarget || t === onlyTarget);
for (const target of targets) {
  for (const level of LEVELS.filter((l) => !onlyLevel || l === onlyLevel.toUpperCase())) {
    if (!existsSync(`curriculum/${target}/${level}.csv`)) continue;
    const dict = loadLevel(target, level);
    const eps = episodes.filter((e) => e.to === target && e.level === level);
    const parts = [];
    for (const t of dict.topics) {
      const n = Math.max(0, ...dict.words.filter((w) => w.topic === t.id).map((w) => w.part));
      for (let p = 1; p <= n; p++) parts.push({ topic: t.id, part: p, words: dict.words.filter((w) => w.topic === t.id && w.part === p) });
    }
    const done = parts.filter((p) => eps.some((e) => e.ep.topic === p.topic && e.ep.part === p.part));
    console.log(`\n${target.toUpperCase()} ${level}: ${dict.words.length} words, ${parts.length} parts (episodes), ${done.length} done`);
    if (dict.official) {
      const used = new Set(dict.words.map((w) => key(w.head || w.term)));
      const left = dict.official.filter((o) => !used.has(key(o.term)));
      console.log(`  official list: ${dict.official.length} entries, ${dict.official.length - left.length} in the dictionary, ${left.length} still to add`);
    }
    for (const p of parts) {
      const ep = eps.filter((e) => e.ep.topic === p.topic && e.ep.part === p.part);
      const nums = [...new Set(ep.map((e) => `${level.toLowerCase()}-${String(e.nn).padStart(2, '0')}`))];
      const langs = [...new Set(ep.map((e) => e.from))].join('/');
      const taught = new Set(ep.flatMap((e) => e.cards.map((c) => key(c.en))));
      const cards = p.words.filter((w) => taught.has(key(w.term))).map((w) => w.term);
      const mark = nums.length ? `✓ ${nums.join(', ')} (${langs}) cards: ${cards.join(', ')}` : '· not made yet';
      console.log(`  ${p.topic} part ${p.part} — ${p.words.length} words  ${mark}`);
    }
    const next = parts.find((p) => !done.includes(p));
    if (next) console.log(`  next: ${next.topic} part ${next.part} (pick 3 card words from: ${next.words.slice(0, 8).map((w) => w.term).join(', ')}…)`);
  }
}
