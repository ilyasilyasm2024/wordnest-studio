// YouTube thumbnails (1280×720) and vertical covers (1080×1920) for the episodes, from
// marketing/youtube-fr.json: big text in two lines, the birds' faces, the words' pictures, the episode badge.
// Rendered with `npm run youtube` (tools/youtube.mjs).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import data from '../marketing/youtube-fr.json';
import { Bird } from './characters/Bird';
import type { BirdName, Mood } from './characters/palette';

type Thumb = { text: string[]; pictures: string[]; birds: string[][]; color: string };
type Ep = { id: string; n: number; thumb: Thumb };
export type ThumbnailProps = { id: string; vertical?: boolean };

const FONT = '"Noto Sans", "Noto Color Emoji", sans-serif';
const INK = '#1e1b4b';

const Picture: React.FC<{ p: string; size: number; tilt: number }> = ({ p, size, tilt }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.2, background: '#ffffff', boxShadow: `0 ${size * 0.06}px 0 ${INK}`, border: `${size * 0.035}px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${tilt}deg)` }}>
    {p.startsWith('emoji:') ? (
      <div style={{ fontSize: size * 0.62, lineHeight: 1 }}>{p.slice(6)}</div>
    ) : (
      <Img src={staticFile(`gallery/${p}.png`)} style={{ width: size * 0.78, height: size * 0.78 }} />
    )}
  </div>
);

export const Thumbnail: React.FC<ThumbnailProps> = ({ id, vertical }) => {
  const ep = (data.episodes as Ep[]).find((e) => e.id === id) ?? (data.episodes[0] as Ep);
  const { text, pictures, birds, color } = ep.thumb;
  const W = vertical ? 1080 : 1280;
  const H = vertical ? 1920 : 720;
  const fs = vertical ? 150 : 104;
  const line = (s: string, i: number) => (
    <div key={i} style={{ fontSize: fs, fontWeight: 900, lineHeight: 1.02, color: i === text.length - 1 ? '#fde047' : '#ffffff', WebkitTextStroke: `${fs * 0.09}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${fs * 0.07}px 0 ${INK}`, whiteSpace: 'nowrap' }}>
      {s}
    </div>
  );
  const birdSize = vertical ? 700 : 430;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, overflow: 'hidden', background: color }}>
      {/* sunburst behind everything, centered on the birds */}
      <div style={{ position: 'absolute', left: vertical ? W / 2 - 1600 : 330 - 1600, top: vertical ? 1420 - 1600 : 520 - 1600, width: 3200, height: 3200, borderRadius: '50%', background: `repeating-conic-gradient(rgba(255,255,255,0.22) 0deg 9deg, rgba(255,255,255,0) 9deg 18deg)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${vertical ? '50% 75%' : '25% 70%'}, rgba(255,255,255,0.35), rgba(0,0,0,0.25) 75%)` }} />

      {/* badge */}
      <div style={{ position: 'absolute', left: vertical ? 50 : 34, top: vertical ? 60 : 28, display: 'flex', alignItems: 'center', gap: 14, padding: '8px 22px 8px 8px', borderRadius: 60, background: '#ffffff', border: `4px solid ${INK}` }}>
        <Img src={staticFile('brand/icon.png')} style={{ width: vertical ? 76 : 54, height: vertical ? 76 : 54, borderRadius: 14 }} />
        <div style={{ fontSize: vertical ? 44 : 32, fontWeight: 800, color: '#4f46e5' }}>
          {data.series} · Épisode {ep.n}
        </div>
      </div>

      {/* text */}
      <div style={{ position: 'absolute', ...(vertical ? { left: 0, right: 0, top: 230, alignItems: 'center' } : { right: 40, top: 120, alignItems: 'flex-end' }), display: 'flex', flexDirection: 'column', transform: 'rotate(-3deg)' }}>
        {text.map(line)}
      </div>

      {/* the words' pictures */}
      <div style={{ position: 'absolute', ...(vertical ? { left: 0, right: 0, top: 700, justifyContent: 'center' } : { right: 60, top: 430 }), display: 'flex', gap: vertical ? 50 : 34 }}>
        {pictures.map((p, i) => (
          <Picture key={p} p={p} size={vertical ? 300 : 230} tilt={i % 2 ? 6 : -6} />
        ))}
      </div>

      {/* the birds */}
      {birds.map(([who, mood], i) => {
        const x = vertical ? (i ? 470 : -60) : i ? 290 : -50;
        const y = vertical ? 1130 : 310;
        return (
          <div key={who} style={{ position: 'absolute', left: x, top: y, transform: `rotate(${i ? 8 : -6}deg)` }}>
            <Bird name={who as BirdName} mood={mood as Mood} mouth={mood === 'shocked' || mood === 'laugh' ? 0.9 : 0.3} wave={i ? 0 : 0.8} size={birdSize} flip={i === 1} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
