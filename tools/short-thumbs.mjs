// npm run short-thumbs [id…] — YouTube thumbnail (1280×720) and vertical cover (1080×1920) of each
// marketing short in src/ShortThumb.tsx → <id>-thumb.png / <id>-cover.png next to its MP4
// (wordnest-episodes/marketing-notif-shorts/ or marketing-ai-shorts/).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const src = readFileSync('src/ShortThumb.tsx', 'utf8');
const ids = [...src.matchAll(/^  '((?:notif|ai)-[^']+)': \{/gm)].map((m) => m[1]);
const only = process.argv.slice(2);
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  const dir = `wordnest-episodes/${id.startsWith('ai-') ? 'marketing-ai-shorts' : 'marketing-notif-shorts'}`;
  mkdirSync(dir, { recursive: true });
  for (const [comp, file, props] of [
    ['short-thumb', `${dir}/${id}-thumb.png`, { id }],
    ['short-cover', `${dir}/${id}-cover.png`, { id, vertical: true }],
  ]) {
    execFileSync('npx', ['remotion', 'still', comp, file, `--props=${JSON.stringify(props)}`], { stdio: 'ignore' });
  }
  console.log(`${id}: ${dir}/${id}-thumb.png, ${id}-cover.png`);
}
