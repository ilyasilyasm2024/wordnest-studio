// Body motion of one bird in one frame: entrances, exits, moves between spots and the "act"
// actions, all as offsets that the scene applies around the bird's feet (squash & stretch included).
import { interpolate, spring } from 'remotion';
import type { Action } from '../types';
import type { OnStage } from './stage';

export type Pose = {
  x: number;
  /** Up is negative. */
  dy: number;
  rot: number;
  sx: number;
  sy: number;
  /** 0 … 1, both wings up. */
  flap: number;
  scale: number;
};

type Clock = {
  /** Frames since the shot started. */
  f: number;
  fps: number;
  /** Frames from the shot start to the end of the speaker's line. */
  lineEnd: number;
  /** Frames since the bird's action started (the speaker acts with the line, the others at the cue), and how long it lasts. */
  a: number;
  aLen: number;
  /** Frames a "faint" waits before falling. */
  faintAfter: number;
};

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
/** A fast wing beat, 0 … 1. */
const beat = (f: number, speed = 1.7) => 0.5 + 0.5 * Math.sin(f * speed);
/** Squash on landing: a short, damped wobble of the height. */
const land = (f: number) => (f < 0 ? 0 : Math.exp(-f / 4) * Math.cos(f * 0.9));

export const motion = (b: OnStage, act: Action | undefined, c: Clock): Pose => {
  const { f, fps, lineEnd, a, aLen, faintAfter } = c;
  const p: Pose = { x: b.x, dy: 0, rot: 0, sx: 1, sy: 1, flap: 0, scale: 1 };
  const side = b.x < 540 ? -1 : 1;

  // ——— coming in ———
  if (b.enter === 'slide') {
    const k = spring({ frame: f, fps, config: { damping: 13 } });
    p.x = 1380 - (1380 - b.x) * k;
  } else if (b.enter === 'fly') {
    const k = spring({ frame: f, fps, config: { damping: 18, stiffness: 70 }, durationInFrames: 26 });
    p.x = b.x + side * 650 * (1 - k);
    p.dy = -1100 * (1 - k) * (1 - k) - 120 * Math.sin(Math.PI * k);
    p.rot = -side * 18 * (1 - k);
    p.flap = k < 0.97 ? beat(f, 2.1) : 0;
    const l = land(f - 26) * 0.14;
    p.sy -= l;
    p.sx += l;
  } else if (b.enter === 'drop') {
    const k = spring({ frame: f, fps, config: { damping: 8, stiffness: 120 } });
    p.dy = -1400 * (1 - k);
    p.sy += 0.18 * (1 - k) * (f < 12 ? 1 : -0.6);
    p.sx -= 0.1 * (1 - k);
  } else if (b.enter === 'pop') {
    p.scale = spring({ frame: f, fps, config: { damping: 9, stiffness: 180 } });
  } else if (b.from !== null && b.from !== b.x) {
    // ——— hopping over to a new spot ———
    const k = spring({ frame: f, fps, config: { damping: 16, stiffness: 90 }, durationInFrames: 24 });
    p.x = b.from + (b.x - b.from) * k;
    const hops = Math.max(1, Math.round(Math.abs(b.x - b.from) / 180));
    const air = k < 0.995 ? Math.abs(Math.sin(Math.PI * k * hops)) : 0;
    p.dy = -70 * air;
    p.sy += 0.08 * air - 0.08 * (1 - air) * (k < 0.995 ? 1 : 0);
    p.sx -= 0.05 * air;
  }

  // ——— the action of this shot ———
  if (a < 0) {
    // the action has not started yet (a listener waiting for the cue)
  } else if (act === 'jump') {
    // excited jumps through the whole line: stretch in the air, squash on the branch
    const T = 15;
    const ph = (a % T) / T;
    const on = a >= 0 && a < Math.max(aLen, T * 3);
    const h = on ? Math.sin(Math.PI * ph) : 0;
    p.dy -= 130 * h;
    p.sy += on ? 0.12 * h - 0.14 * Math.max(0, 1 - ph * 5) : 0;
    p.sx -= on ? 0.06 * h - 0.1 * Math.max(0, 1 - ph * 5) : 0;
    p.flap = Math.max(p.flap, on ? h : 0);
  } else if (act === 'hop') {
    const ph = interpolate(a, [0, 16], [0, 1], clamp);
    const h = Math.sin(Math.PI * ph);
    p.dy -= 110 * h;
    p.sy += 0.1 * h - 0.12 * land(a - 16);
    p.flap = Math.max(p.flap, 0.6 * h);
  } else if (act === 'spin') {
    const ph = interpolate(a, [0, 22], [0, 1], clamp);
    p.dy -= 160 * Math.sin(Math.PI * ph);
    p.rot += -side * 360 * (1 - Math.pow(1 - ph, 2.2));
    p.sy -= 0.12 * land(a - 22);
  } else if (act === 'shake') {
    p.rot += 9 * Math.sin(a * 1.15) * Math.exp(-a / 30);
  } else if (act === 'nod') {
    const n = a < 36 ? Math.max(0, Math.sin(a * 0.52)) : 0;
    p.sy -= 0.06 * n;
    p.dy += 6 * n;
  } else if (act === 'tilt') {
    p.rot += side * -12 * spring({ frame: a, fps, config: { damping: 12 } });
  } else if (act === 'shiver') {
    p.x += 5 * Math.sin(a * 3.1);
    p.rot += 2 * Math.sin(a * 2.3);
    p.sx -= 0.04;
    p.sy -= 0.03;
  } else if (act === 'dance') {
    p.x += 34 * Math.sin(a * 0.35);
    p.rot += 10 * Math.sin(a * 0.35);
    p.dy -= 30 * Math.abs(Math.sin(a * 0.35));
    p.flap = Math.max(p.flap, 0.4 * Math.abs(Math.sin(a * 0.7)));
  } else if (act === 'faint') {
    const k = spring({ frame: a - faintAfter, fps, config: { damping: 9, stiffness: 70 } });
    p.rot += side * 92 * k;
    p.dy += 8 * k;
  } else if (act === 'flap') {
    const up = spring({ frame: a, fps, config: { damping: 14 } });
    p.dy -= 90 * up + 10 * Math.sin(a * 0.4);
    p.flap = Math.max(p.flap, beat(a, 1.9));
  }

  // ——— leaving after the line ———
  if (b.exit) {
    const e = f - lineEnd;
    if (b.exit === 'fly') {
      const k = interpolate(e, [0, 22], [0, 1], clamp);
      p.dy -= 1500 * k * k + 40 * Math.sin(Math.PI * Math.min(1, e / 6));
      p.x += side * 500 * k * k;
      p.rot += side * 15 * k;
      p.flap = e > 0 ? beat(e, 2.2) : p.flap;
    } else if (b.exit === 'slide') {
      const k = interpolate(e, [0, 16], [0, 1], { ...clamp, easing: (v) => v * v });
      p.x += side * 900 * k;
      p.rot += side * 10 * Math.min(1, k * 4);
    } else if (b.exit === 'pop') {
      p.scale *= interpolate(e, [0, 4, 9], [1, 1.15, 0], clamp);
    }
  }
  return p;
};
