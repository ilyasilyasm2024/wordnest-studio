// Cartoon effects drawn from the staging itself ("comic": true in the script): manga focus lines on a
// punch zoom, a "?!" burst and sweat drop when a bird is shocked, dizzy stars on a faint, "ha ha" when
// it laughs, sparkles on happy jumps, a "?" when it thinks. Nothing to place by hand.
import React from 'react';
import { interpolate, random, spring } from 'remotion';
import type { Mood } from '../characters/palette';
import { INK } from '../characters/palette';
import type { Action } from '../types';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const FONT = '"Noto Sans", sans-serif';

/** Manga focus lines around (x, y), strong at the punch and fading out over ~20 frames. */
export const FocusLines: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => {
  const o = interpolate(f, [0, 3, 22], [0, 0.9, 0], clamp);
  if (o <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: 44 }, (_, i) => {
        const a = (i / 44) * 2 * Math.PI + random(`fl-a-${i}`) * 0.1;
        const r0 = 330 + 160 * random(`fl-r-${i}-${Math.floor(f / 2)}`);
        const w = 4 + 10 * random(`fl-w-${i}`);
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const [px, py] = [-s * w, c * w];
        return (
          <polygon
            key={i}
            points={`${x + c * r0},${y + s * r0} ${x + c * 1600 + px},${y + s * 1600 + py} ${x + c * 1600 - px},${y + s * 1600 - py}`}
            fill="#ffffff"
          />
        );
      })}
    </svg>
  );
};

type Props = {
  /** The bird's feet, its size, rotation (deg) and lift (dy, up is negative). */
  x: number;
  floor: number;
  size: number;
  rot: number;
  dy: number;
  mood?: Mood;
  /** Frames since the bird got this mood (negative: not yet). */
  since: number;
  act?: Action;
  /** Frames since the bird's action started, and the frames a faint waits before falling. */
  a: number;
  faintAfter: number;
  fps: number;
  /** Which side of the bird is outside (-1 left, 1 right). */
  out: number;
};

export const ComicFx: React.FC<Props> = ({ x, floor, size, rot, dy, mood, since, act, a, faintAfter, fps, out }) => {
  // a point on the bird, `up` px above its feet and `side` px to the side, turned with the bird
  const at = (up: number, side = 0): [number, number] => {
    const r = (rot * Math.PI) / 180;
    // kept inside the frame (birds at the edges, fainted birds lying sideways)
    const px = x + side * Math.cos(r) + up * Math.sin(r);
    return [Math.min(1000, Math.max(80, px)), floor + dy + side * Math.sin(r) - up * Math.cos(r)];
  };
  const head = 0.62 * size;
  const items: React.ReactNode[] = [];

  if (mood === 'shocked' && since >= 0) {
    const k = spring({ frame: since, fps, config: { damping: 9, stiffness: 220 } });
    const [bx, by] = at(head + 70, -out * 0.3 * size);
    items.push(
      <div key="burst" style={{ position: 'absolute', left: bx - 90, top: by - 90, width: 180, height: 180, transform: `scale(${k}) rotate(${out * 12}deg)` }}>
        <svg width={180} height={180} viewBox="-90 -90 180 180">
          <polygon
            points={Array.from({ length: 24 }, (_, i) => {
              const r = i % 2 ? 52 : 86;
              const ang = (i / 24) * 2 * Math.PI;
              return `${r * Math.cos(ang)},${r * Math.sin(ang)}`;
            }).join(' ')}
            fill="#facc15"
            stroke={INK}
            strokeWidth={5}
          />
          <text x={0} y={22} textAnchor="middle" fontSize={64} fontWeight={900} fontFamily={FONT} fill={INK}>
            ?!
          </text>
        </svg>
      </div>,
    );
    // shock lines over the head
    const [hx, hy] = at(head + 20);
    const l = interpolate(since, [0, 5], [0, 1], clamp);
    items.push(
      <svg key="shock" width={300} height={140} style={{ position: 'absolute', left: hx - 150, top: hy - 140 }}>
        {[-1, 0, 1].map((s) => (
          <line key={s} x1={150 + s * 60} y1={130 - Math.abs(s) * 10} x2={150 + s * 60 * (1 + 0.6 * l)} y2={130 - Math.abs(s) * 10 - 90 * l} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        ))}
      </svg>,
    );
    // a sweat drop sliding down the other side of the head
    const [sx, sy] = at(head - 60 - Math.min(80, since * 2.5), -out * 0.3 * size);
    items.push(
      <svg key="sweat" width={46} height={70} viewBox="0 0 46 70" style={{ position: 'absolute', left: sx - 23, top: sy - 35, opacity: interpolate(since, [0, 4, 40, 50], [0, 1, 1, 0], clamp) }}>
        <path d="M23 2 C30 20 44 34 44 48 A21 21 0 0 1 2 48 C2 34 16 20 23 2 Z" fill="#7dd3fc" stroke="#0369a1" strokeWidth={4} />
        <ellipse cx={15} cy={46} rx={5} ry={8} fill="#ffffff" />
      </svg>,
    );
  }

  if (mood === 'laugh' && since >= 0) {
    for (let i = 0; i < 4; i++) {
      const s0 = 4 + i * 9;
      const u = since - s0;
      if (u < 0 || u > 30) continue;
      const side = (i % 2 ? 1 : -1) * (0.3 + 0.08 * i) * size;
      const [hx, hy] = at(head + 10 + u * 4, side);
      items.push(
        <div key={`ha${i}`} style={{ position: 'absolute', left: hx - 60, top: hy - 40, width: 120, textAlign: 'center', fontFamily: FONT, fontSize: 56, fontWeight: 900, color: '#ffffff', WebkitTextStroke: `3px ${INK}`, opacity: interpolate(u, [0, 4, 22, 30], [0, 1, 1, 0], clamp), transform: `rotate(${(i % 2 ? 1 : -1) * 14}deg) scale(${spring({ frame: u, fps, config: { damping: 8 } })})` }}>
          HA
        </div>,
      );
    }
  }

  if (mood === 'think' && since >= 0) {
    const [qx, qy] = at(head + 40 + 8 * Math.sin(since / 6), out * 0.25 * size);
    items.push(
      <div key="q" style={{ position: 'absolute', left: qx - 40, top: qy - 50, fontFamily: FONT, fontSize: 90, fontWeight: 900, color: '#ffffff', WebkitTextStroke: `4px ${INK}`, transform: `rotate(${10 * Math.sin(since / 8)}deg) scale(${spring({ frame: since, fps, config: { damping: 8 } })})` }}>
        ?
      </div>,
    );
  }

  if (act === 'faint' && a - faintAfter > 6) {
    // dizzy stars circling the head
    const u = a - faintAfter - 6;
    const [hx, hy] = at(head - 40);
    for (let i = 0; i < 4; i++) {
      const ang = u * 0.18 + (i / 4) * 2 * Math.PI;
      const sx = hx + 110 * Math.cos(ang);
      const sy = hy + 34 * Math.sin(ang) - 40;
      items.push(
        <svg key={`st${i}`} width={50} height={50} viewBox="-25 -25 50 50" style={{ position: 'absolute', left: sx - 25, top: sy - 25, opacity: interpolate(u, [0, 6], [0, 1], clamp), zIndex: Math.sin(ang) > 0 ? 2 : 0 }}>
          <polygon points={Array.from({ length: 10 }, (_, j) => `${(j % 2 ? 9 : 22) * Math.cos((j * Math.PI) / 5 - Math.PI / 2)},${(j % 2 ? 9 : 22) * Math.sin((j * Math.PI) / 5 - Math.PI / 2)}`).join(' ')} fill="#fde047" stroke={INK} strokeWidth={3} />
        </svg>,
      );
    }
  }

  if ((act === 'jump' || act === 'hop' || act === 'dance') && a >= 0 && a < 40) {
    for (let i = 0; i < 5; i++) {
      const u = a - i * 5;
      if (u < 0 || u > 14) continue;
      const [px, py] = at(0.3 * size + 0.5 * size * random(`sp-y-${i}`), (random(`sp-x-${i}`) * 2 - 1) * 0.6 * size);
      const s = Math.sin((Math.PI * u) / 14);
      items.push(
        <svg key={`sp${i}`} width={60} height={60} viewBox="-30 -30 60 60" style={{ position: 'absolute', left: px - 30, top: py - 30, transform: `scale(${s}) rotate(${u * 6}deg)` }}>
          <path d="M0 -28 Q4 -4 28 0 Q4 4 0 28 Q-4 4 -28 0 Q-4 -4 0 -28 Z" fill="#ffffff" />
        </svg>,
      );
    }
  }

  return <>{items}</>;
};
