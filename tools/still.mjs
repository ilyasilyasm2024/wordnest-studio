// npm run still -- a1-01-de-en 120   → out/a1-01-de-en-120.png (one frame, to check a shot quickly)
import { execFileSync } from 'node:child_process';

const [id, frame = '0'] = process.argv.slice(2);
execFileSync('npx', ['remotion', 'still', id, `out/${id}-${frame}.png`, `--frame=${frame}`], { stdio: 'inherit' });
