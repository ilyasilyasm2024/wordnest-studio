// npm run social [id…] — for each rendered episode in marketing/youtube-fr.json: a Pinterest pin (1000×1500),
// an Instagram post (1080×1350) of its three words, and <id>.txt (pin title, description and link,
// Instagram caption) in wordnest-episodes/social/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('marketing/youtube-fr.json', 'utf8'));
const only = process.argv.slice(2);
const OUT = 'wordnest-episodes/social';
mkdirSync(OUT, { recursive: true });
const link = (medium) => `${data.link}&referrer=utm_source%3D${medium}%26utm_medium%3Dpost`;
const tag = (s) => '#' + s.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

for (const ep of data.episodes) {
  if (only.length ? !only.includes(ep.id) : !existsSync(`wordnest-episodes/${ep.id}.mp4`)) continue;
  const head = ep.pin.endsWith("?") ? `« ${ep.pin} » en anglais` : `${ep.pin} en anglais`; // "La famille en anglais"
  const list = ep.words.map(([en, fr]) => `${en} = ${fr}`);
  const pinTitle = `${head} : ${ep.words.map(([en]) => en).join(', ')}`.slice(0, 100);
  const pinText = [
    `3 mots d'anglais faciles à retenir avec des images : ${list.join(' · ')}.`,
    `Vocabulaire anglais pour débutants (niveau A1), thème ${ep.topic.toLowerCase()}.`,
    `Apprends-les gratuitement avec l'appli WordNest : cartes avec images, quiz et un mot d'anglais sur ton téléphone toute la journée.`,
  ].join(' ').slice(0, 500);
  const words = ep.words.map(([en]) => tag(en));
  const caption = [
    `${head} 🇬🇧 Tu les connais déjà ? 😄`,
    '',
    ...ep.words.map(([en, fr]) => `✅ ${en} = ${fr}`),
    '',
    `💾 Enregistre ce post pour réviser plus tard !`,
    `📲 Apprends-les gratuitement avec WordNest (lien en bio) : cartes avec images, quiz, et un mot d'anglais qui arrive tout seul sur ton téléphone.`,
    `🎬 Et chaque jour, un nouvel épisode avec Nesty & Wordy.`,
    '',
    ['#apprendrelanglais', '#anglais', '#anglaisfacile', '#vocabulaireanglais', '#coursdanglais', '#anglaispourdebutants', tag(ep.topic), ...words, '#wordnest'].join(' '),
  ].join('\n');
  writeFileSync(
    `${OUT}/${ep.id}.txt`,
    `PINTEREST · ${ep.id}-pin.png\nTitre (${pinTitle.length}/100)\n${pinTitle}\n\nDescription\n${pinText}\n\nLien\n${link('pinterest')}\n\nTableau\nAnglais facile · ${ep.topic}\n\n` +
      `INSTAGRAM · ${ep.id}-insta.png\nLégende\n${caption}\n`,
  );
  for (const [comp, file, props] of [
    ['pin', `${OUT}/${ep.id}-pin.png`, { id: ep.id }],
    ['post', `${OUT}/${ep.id}-insta.png`, { id: ep.id, ig: true }],
  ]) {
    execFileSync('npx', ['remotion', 'still', comp, file, `--props=${JSON.stringify(props)}`], { stdio: 'ignore' });
  }
  console.log(`${ep.id}: ${pinTitle}`);
}
