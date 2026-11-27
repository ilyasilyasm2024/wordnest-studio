// The series dictionary (docs/SERIES.md): curriculum/<target>/<LEVEL>.csv and topics.csv, checked
// against the official list of the level, curriculum/<target>/official-<LEVEL>.csv.
// Shared by check-episodes, coverage and deck. Parts are computed: every PART_SIZE words of a
// topic, in file order, make one part, and each part is one episode.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const PART_SIZE = 20;
/** An episode id: <level>-<NN or NNN>-<viewer language>-<target language>, e.g. a1-01-de-en. */
export const ID = /^(a1|a2|b1|b2|c1|c2)-(\d{2,3})-([a-z]{2})-([a-z]{2})$/;

/** Rows of a small CSV file (quoted fields with commas and "" inside are fine) as objects. */
export const readCsv = (path) => {
  const text = readFileSync(path, 'utf8').replace(/^﻿/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') row.push(cell), (cell = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell), rows.push(row), (row = []), (cell = '');
    } else cell += c;
  }
  if (cell || row.length) row.push(cell), rows.push(row);
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
};

export const csvLine = (cells) => cells.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',');

export const key = (term) => term.toLowerCase().replace(/\s+/g, ' ').trim();

/** The dictionary of one target language and level, or null when there is none yet. */
export const loadLevel = (target, level) => {
  const path = `curriculum/${target}/${level}.csv`;
  if (!existsSync(path)) return null;
  const topics = readCsv(`curriculum/${target}/topics.csv`);
  const words = readCsv(path);
  const count = {};
  for (const w of words) {
    count[w.topic] = (count[w.topic] ?? 0) + 1;
    w.part = Math.ceil(count[w.topic] / PART_SIZE);
  }
  const officialPath = `curriculum/${target}/official-${level}.csv`;
  const official = existsSync(officialPath) ? readCsv(officialPath) : null;
  return { target, level, topics, words, official, byTerm: new Map(words.map((w) => [key(w.term), w])) };
};

/** The gallery picture of a word: the `image` column, else the English word as a file name
 * ("ice cream" → ice-cream, "second (time)" → second-time). See docs/IMAGES.md. */
export const imageId = (w) =>
  w.image ||
  w.term
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[()]/g, ' ')
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');

/** True when the word (or its official headword in the `head` column) is in the official list. */
export const isOfficial = (dict, w) => !dict.official || dict.official.some((o) => key(o.term) === key(w.head || w.term));

/** Every curriculum/<target>/<LEVEL>.csv dictionary that exists. */
export const allLevels = () =>
  readdirSync('curriculum').flatMap((t) => LEVELS.filter((l) => existsSync(`curriculum/${t}/${l}.csv`)).map((l) => loadLevel(t, l)));

/** Every episode script with a series id, parsed. */
export const loadEpisodes = () =>
  readdirSync('episodes')
    .filter((f) => ID.test(f.replace(/\.json$/, '')))
    .map((f) => {
      const id = f.replace(/\.json$/, '');
      const [, lv, nn, from, to] = id.match(ID);
      const ep = JSON.parse(readFileSync(`episodes/${f}`, 'utf8'));
      const taught = ep.shots.filter((s) => s.card && !s.card.gag).map((s) => s.card);
      const uniq = [...new Map(taught.map((c) => [key(c.en), c])).values()];
      return { id, file: f, level: lv.toUpperCase(), nn: Number(nn), from, to, ep, cards: uniq };
    });
