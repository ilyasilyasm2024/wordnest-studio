// npm run render -- a1-01-de-en [--preview]
// Makes the audio + timeline (tools/voices.py), then renders wordnest-episodes/<id>.mp4 with Remotion.
// --preview goes to out/<id>-preview.mp4 (scratch), only full renders land in wordnest-episodes/.
// --preview: half size (540×960), much faster, for checking timing and layout.
import { execFileSync } from 'node:child_process';

const [id, ...rest] = process.argv.slice(2);
if (!id) {
  console.error('usage: npm run render -- <episode-id> [--preview]');
  process.exit(1);
}
const preview = rest.includes('--preview');
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit' });
run('.venv/bin/python', ['tools/voices.py', `episodes/${id}.json`]);
// notification shorts go to their own marketing folder
const dir = id.startsWith('notif-') ? 'wordnest-episodes/marketing-notif-shorts' : id.startsWith('ai-') ? 'wordnest-episodes/marketing-ai-shorts' : id.startsWith('photo-') || id.startsWith('share-') ? 'wordnest-episodes/marketing-share-shorts' : id.startsWith('dlg-') ? 'wordnest-episodes/youtube-long' : 'wordnest-episodes';
run('npx', ['remotion', 'render', id, preview ? `out/${id}-preview.mp4` : `${dir}/${id}.mp4`, ...(preview ? ['--scale=0.5', '--crf=28'] : ['--crf=18'])]);
