// Checks every episodes/*.json: known speakers, moods and staging names (scene, act, camera…),
// a voice per speaker, an end shot, and that each episode is listed in src/episodes.ts; then the
// series rules of docs/SERIES.md (ids, levels, 3 dictionary words per episode, no word taught twice).
// The allowed names are read from src/types.ts, so adding one there is enough.
import { readdirSync, readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { allLevels, ID, imageId, isOfficial, key, loadEpisodes, loadLevel } from './curriculum.mjs';

const BIRDS = ['nesty', 'wordy', 'voky', 'flashy', 'chirpy'];
const MOODS = ['neutral', 'happy', 'laugh', 'shocked', 'think', 'sleepy', 'sad'];
const types = readFileSync('src/types.ts', 'utf8');
const list = (name) => JSON.parse(types.match(new RegExp(`export const ${name} = (\\[[^\\]]*\\])`))[1].replace(/'/g, '"'));
const [SCENES, TRANSITIONS, ACTIONS, ENTRANCES, EXITS, CAMERAS, FXS, SFXS] = ['SCENES', 'TRANSITIONS', 'ACTIONS', 'ENTRANCES', 'EXITS', 'CAMERAS', 'FXS', 'SFXS'].map(list);
const POS = ['left', 'center', 'right', 'far-left', 'far-right'];
const listed = readFileSync('src/episodes.ts', 'utf8');
let errors = 0;
const fail = (file, msg) => {
  console.error(`${file}: ${msg}`);
  errors++;
};
const asList = (v) => (!v ? [] : typeof v === 'string' ? [v] : v);
/** enter / exit: "bird", ["bird", …] or { bird: style }. */
const asMap = (v, dflt) => (!v ? {} : typeof v === 'string' ? { [v]: dflt } : Array.isArray(v) ? Object.fromEntries(v.map((w) => [w, dflt])) : v);

for (const file of readdirSync('episodes').filter((f) => f.endsWith('.json'))) {
  const id = file.replace(/\.json$/, '');
  const ep = JSON.parse(readFileSync(`episodes/${file}`, 'utf8'));
  if (!listed.includes(`'${id}'`)) fail(file, 'not listed in src/episodes.ts');
  if (!ep.shots?.some((s) => s.end)) fail(file, 'no shot with "end": true');
  if (ep.scene && !SCENES.includes(ep.scene)) fail(file, `unknown scene ${ep.scene}`);
  const onStage = new Set(ep.cast);
  ep.shots.forEach((s, i) => {
    const at = `shot ${i}`;
    const oneOf = (what, v, allowed) => !allowed.includes(v) && fail(file, `${at}: unknown ${what} ${v} (use ${allowed.join(', ')})`);
    if (!BIRDS.includes(s.speaker)) fail(file, `${at}: unknown speaker ${s.speaker}`);
    if (!ep.voices?.[s.speaker]) fail(file, `${at}: no voice for ${s.speaker}`);
    if (!ep.names?.[s.speaker]) fail(file, `${at}: no name for ${s.speaker}`);
    if (s.say_en && !ep.voices?.en) fail(file, `${at}: say_en needs an "en" voice`);
    for (const [who, mood] of Object.entries(s.moods ?? {})) {
      if (!BIRDS.includes(who)) fail(file, `${at}: unknown bird ${who}`);
      oneOf('mood', mood, MOODS);
    }
    if (s.scene) oneOf('scene', s.scene, SCENES);
    if (s.transition) oneOf('transition', s.transition, TRANSITIONS);
    if (s.camera) oneOf('camera', s.camera, CAMERAS);
    if (s.fx) oneOf('fx', s.fx, FXS);
    for (const x of [...asList(s.sfx), ...asList(s.sfxEnd), ...asList(s.sfxCue)]) oneOf('sfx', x, SFXS);
    const hasWord = (text, w) => text.split(/\s+/).some((tok) => tok.toLowerCase().includes(String(w).toLowerCase()));
    if (typeof s.at === 'string' && !hasWord(s.text, s.at)) fail(file, `${at}: "at" word "${s.at}" is not in the line`);
    if (s.interrupt !== undefined && i === 0) fail(file, `${at}: the first shot cannot interrupt`);
    if (typeof s.interrupt === 'string' && i > 0 && !hasWord(ep.shots[i - 1].text, s.interrupt)) fail(file, `${at}: "interrupt" word "${s.interrupt}" is not in the previous line`);
    for (const [who, style] of Object.entries(asMap(s.enter, 'slide'))) {
      oneOf('entrance', style, ENTRANCES);
      if (onStage.has(who)) fail(file, `${at}: ${who} enters but is already on stage`);
      onStage.add(who);
    }
    for (const [who, a] of Object.entries(s.act ?? {})) {
      oneOf('action', a, ACTIONS);
      if (!onStage.has(who)) fail(file, `${at}: act for ${who}, who is not on stage`);
    }
    for (const [who, p] of Object.entries(s.pos ?? {})) {
      if (typeof p !== 'number') oneOf('pos', p, POS);
      if (!onStage.has(who)) fail(file, `${at}: pos for ${who}, who is not on stage`);
    }
    for (const who of Object.keys(s.react ?? {})) if (!onStage.has(who)) fail(file, `${at}: react for ${who}, who is not on stage`);
    if (!s.end && !onStage.has(s.speaker)) fail(file, `${at}: ${s.speaker} speaks but is not on stage`);
    for (const [who, style] of Object.entries(asMap(s.exit, 'slide'))) {
      oneOf('exit', style, EXITS);
      if (!onStage.delete(who)) fail(file, `${at}: ${who} exits but is not on stage`);
    }
  });
}
// ——— series rules (docs/SERIES.md) ———
for (const d of allLevels()) {
  const file = `curriculum/${d.target}/${d.level}.csv`;
  const topicIds = new Set(d.topics.map((t) => t.id));
  const seenTerms = new Set();
  for (const w of d.words) {
    if (!isOfficial(d, w)) fail(file, `"${w.term}" is not in official-${d.level}.csv (set "head" to its official headword)`);
    if (!topicIds.has(w.topic)) fail(file, `"${w.term}": unknown topic ${w.topic}`);
    if (seenTerms.has(key(w.term))) fail(file, `"${w.term}" is listed twice`);
    seenTerms.add(key(w.term));
  }
}
for (const f of readdirSync('episodes').filter((x) => x.endsWith('.json'))) {
  const id = f.replace(/\.json$/, '');
  if (!ID.test(id) && !id.startsWith('lab-') && !id.startsWith('trailer-') && !id.startsWith('ad-') && !id.startsWith('notif-') && !id.startsWith('ai-') && !id.startsWith('photo-') && !id.startsWith('share-') && !id.startsWith('dlg-')) fail(f, 'id must be <level>-<NN>-<viewer>-<target> (e.g. a1-02-de-en), lab-… for tests, trailer-… for app trailers, ad-… for ads, notif-… / ai-… / photo-… / share-… for marketing shorts, dlg-… for long YouTube dialogues');
}
const series = loadEpisodes();
const dicts = new Map();
const dictOf = (to, level) => {
  const k = `${to}/${level}`;
  if (!dicts.has(k)) dicts.set(k, loadLevel(to, level));
  return dicts.get(k);
};
const teacher = new Map(); // target + word → episode number that teaches it
for (const e of series) {
  const { ep, file } = e;
  const num = `${e.level.toLowerCase()}-${String(e.nn).padStart(2, '0')}`;
  if (ep.level !== e.level) fail(file, `"level" must be "${e.level}" (from the id)`);
  if (ep.lang !== e.from) fail(file, `"lang" must be "${e.from}" (from the id)`);
  if (!ep.badge?.includes(e.level)) fail(file, `the badge should name the level ${e.level}`);
  if (!ep.topic || !ep.part) fail(file, 'needs "topic" and "part" (the dictionary part this episode covers)');
  if (e.cards.length !== 3) fail(file, `teaches ${e.cards.length} words; an episode teaches exactly 3 (mark joke cards "gag": true)`);
  const dict = dictOf(e.to, e.level);
  if (!dict) fail(file, `no dictionary curriculum/${e.to}/${e.level}.csv`);
  else {
    if (!dict.topics.some((t) => t.id === ep.topic)) fail(file, `unknown topic ${ep.topic} (see curriculum/${e.to}/topics.csv)`);
    for (const c of e.cards) {
      const w = dict.byTerm.get(key(c.en));
      if (!w) fail(file, `card "${c.en}" is not in curriculum/${e.to}/${e.level}.csv`);
      else {
        if (w.topic !== ep.topic) fail(file, `card "${c.en}" belongs to topic ${w.topic}, not ${ep.topic}`);
        if (w[e.from] && w[e.from] !== c.tr) fail(file, `card "${c.en}": translation "${c.tr}" differs from the dictionary "${w[e.from]}"`);
        // a word without a gallery picture is taught on a text-only card (user's decision 2026-11-08)
        const hasPicture = existsSync(`public/gallery/${imageId(w)}.png`);
        if (hasPicture && c.image !== imageId(w)) fail(file, `card "${c.en}" must show the gallery picture "image": "${imageId(w)}" (docs/IMAGES.md)`);
        if (!hasPicture && c.image) fail(file, `card "${c.en}": no gallery picture for this word, leave "image" out`);
      }
    }
  }
  for (const c of e.cards) if (c.image && !existsSync(`public/gallery/${c.image}.png`)) fail(file, `card "${c.en}": no picture public/gallery/${c.image}.png (add it to curriculum/pictures.csv, then npm run gallery)`);
  for (const c of e.cards) {
    const k = `${e.to}:${key(c.en)}`;
    if (teacher.has(k) && teacher.get(k) !== num) fail(file, `"${c.en}" is already taught in ${teacher.get(k)}`);
    teacher.set(k, num);
  }
  const sibling = series.find((o) => o !== e && o.to === e.to && o.level === e.level && o.nn === e.nn);
  if (sibling && sibling.cards.map((c) => key(c.en)).sort().join() !== e.cards.map((c) => key(c.en)).sort().join())
    fail(file, `teaches other words than ${sibling.file}; all language versions of an episode teach the same words`);
}
if (errors) process.exit(1);
console.log('episodes ok');
