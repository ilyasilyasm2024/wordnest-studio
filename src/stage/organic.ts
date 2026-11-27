// Smooth randomness for "alive" motion: idle sway, breathing, eye darts, a handheld camera.
// Pure sines repeat exactly and read as mechanical; these drift at an uneven pace.
import { random } from 'remotion';

const smooth = (k: number) => k * k * (3 - 2 * k);

/** Smooth noise in -1 … 1: random values on whole steps of `x`, eased in between. */
export const noise = (seed: string, x: number) => {
  const i = Math.floor(x);
  const a = random(`${seed}-${i}`) * 2 - 1;
  const b = random(`${seed}-${i + 1}`) * 2 - 1;
  return a + (b - a) * smooth(x - i);
};

/** Two octaves of noise over time t (s), `rate` changes per second. */
export const wobble = (seed: string, t: number, rate = 1) => 0.7 * noise(seed, t * rate) + 0.3 * noise(`${seed}~`, t * rate * 2.7);

/** Eye darts: holds a random direction (-1 … 1) for 0.6 … 1.8 s, then snaps to the next one in ~0.08 s. */
export const dart = (seed: string, t: number): [number, number] => {
  let t0 = 0;
  for (let i = 0; i < 400; i++) {
    const len = 0.6 + 1.2 * random(`${seed}-len-${i}`);
    if (t < t0 + len) {
      const at = (j: number): [number, number] => [random(`${seed}-x-${j}`) * 2 - 1, random(`${seed}-y-${j}`) * 2 - 1];
      const k = smooth(Math.min(1, (t - t0) / 0.08));
      const [p, q] = [at(i - 1), at(i)];
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    }
    t0 += len;
  }
  return [0, 0];
};
