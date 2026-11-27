// npm run youtube [id…] — for each episode in marketing/youtube-fr.json: the YouTube thumbnail (1280×720),
// a vertical cover (1080×1920) and <id>.txt (title, description, tags) in wordnest-episodes/youtube/.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('marketing/youtube-fr.json', 'utf8'));
const only = process.argv.slice(2);
const OUT = 'wordnest-episodes/youtube';
mkdirSync(OUT, { recursive: true });

for (const ep of data.episodes) {
  if (only.length && !only.includes(ep.id)) continue;
  const title = `${ep.title} | ${data.series} · Épisode ${ep.n}`;
  const description = [
    ep.hook,
    '',
    `Dans cet épisode, apprends ${ep.words.length} mots d'anglais avec Nesty & Wordy :`,
    ...ep.words.map(([en, fr]) => `• ${en} = ${fr}`),
    '',
    `🎓 ${data.series} · ${ep.topic} · Épisode ${ep.n}`,
    `📱 Tous les mots, avec images et exemples, dans l'appli WordNest (gratuite) :`,
    data.link,
    '',
    `▶️ Toute la série : ${data.playlist}`,
    '',
    [...data.hashtags, ...ep.words.map(([en]) => `#${en.replace(/[^a-zA-Z]/g, '')}`)].join(' '),
  ].join('\n');
  const tags = [...ep.tags, ...ep.words.map(([en, fr]) => `${en} en français`), ...data.tags];
  // YouTube allows 500 characters of tags in all
  const kept = [];
  for (const t of tags) if ([...kept, t].join(',').length <= 480 && !kept.includes(t)) kept.push(t);
  writeFileSync(`${OUT}/${ep.id}.txt`, `TITRE (${title.length}/100)\n${title}\n\nDESCRIPTION\n${description}\n\nTAGS\n${kept.join(', ')}\n\nMINIATURE\n${ep.id}-thumb.png (vidéo normale) · ${ep.id}-cover.png (Shorts / TikTok)\n`);
  for (const [comp, file, props] of [
    ['thumb', `${OUT}/${ep.id}-thumb.png`, { id: ep.id }],
    ['cover', `${OUT}/${ep.id}-cover.png`, { id: ep.id, vertical: true }],
  ]) {
    execFileSync('npx', ['remotion', 'still', comp, file, `--props=${JSON.stringify(props)}`], { stdio: 'ignore' });
  }
  console.log(`${ep.id}: ${title}`);
}
