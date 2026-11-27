// Overlays: emoji reactions above a bird ("react") and particle effects over the scene ("fx").
import React from 'react';
import { interpolate, random, spring } from 'remotion';
import type { Fx } from '../types';

export const Reaction: React.FC<{ emoji: string; x: number; y: number; f: number; fps: number; left: number }> = ({ emoji, x, y, f, fps, left }) => {
  const s = spring({ frame: f - 3, fps, config: { damping: 8, stiffness: 200 } });
  const out = interpolate(left, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 120,
        top: y - 120,
        width: 240,
        textAlign: 'center',
        fontSize: 120,
        lineHeight: '240px',
        transform: `scale(${s * out}) rotate(${10 * Math.sin(f * 0.25)}deg) translateY(${-6 * Math.sin(f * 0.18)}px)`,
        filter: 'drop-shadow(0 6px 8px rgba(20,10,80,0.35))',
      }}
    >
      {emoji}
    </div>
  );
};

const CONFETTI = ['#f472b6', '#facc15', '#38bdf8', '#4ade80', '#a78bfa', '#fb923c'];

/** Particles for one shot; f = frames since the shot started, from = where hearts/stars rise from. */
export const Effect: React.FC<{ fx: Fx; f: number; from: [number, number] }> = ({ fx, f, from }) => {
  const parts: React.ReactNode[] = [];
  if (fx === 'confetti') {
    for (let i = 0; i < 80; i++) {
      const r = (k: string) => random(`c${k}${i}`);
      const t = f - r('d') * 20;
      if (t < 0) continue;
      const x = r('x') * 1080 + 60 * Math.sin(t * 0.1 + i);
      const y = -60 + t * (12 + r('v') * 10);
      parts.push(
        <rect key={i} x={x} y={y} width={18} height={30} rx={4} fill={CONFETTI[i % CONFETTI.length]} transform={`rotate(${t * (8 + r('s') * 10)} ${x + 9} ${y + 15})`} />,
      );
    }
  } else if (fx === 'rain') {
    for (let i = 0; i < 70; i++) {
      const r = (k: string) => random(`r${k}${i}`);
      const y = ((r('y') * 1920 + f * 40) % 2000) - 80;
      const x = r('x') * 1080;
      parts.push(<line key={i} x1={x} y1={y} x2={x - 8} y2={y + 46} stroke="#93c5fd" strokeWidth={6} strokeLinecap="round" opacity={0.75} />);
    }
    parts.push(<rect key="dim" width={1080} height={1920} fill="#1e293b" opacity={Math.min(0.25, f / 40)} />);
  } else {
    const glyph = fx === 'hearts' ? '❤️' : fx === 'stars' ? '⭐' : '✨';
    const n = fx === 'sparkles' ? 14 : 10;
    for (let i = 0; i < n; i++) {
      const r = (k: string) => random(`h${fx}${k}${i}`);
      const t = f - r('d') * 30;
      if (t < 0 || t > 45) continue;
      const x = from[0] + (r('x') - 0.5) * 420 + 30 * Math.sin(t * 0.2 + i);
      const y = from[1] - t * (6 + r('v') * 6);
      const o = interpolate(t, [0, 6, 35, 45], [0, 1, 1, 0]);
      parts.push(
        <text key={i} x={x} y={y} fontSize={50 + r('s') * 40} opacity={o} textAnchor="middle" fontFamily='"Noto Color Emoji"'>
          {glyph}
        </text>,
      );
    }
  }
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {parts}
    </svg>
  );
};
