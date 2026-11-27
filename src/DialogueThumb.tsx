// YouTube thumbnail (1280×720) of a long dialogue video (dlg-…), in the episode thumbnails' style:
// sunburst, big outlined title, Nesty and Wordy talking with two speech bubbles from the dialogue,
// a "Dialogue N" badge and a "+ Quiz" sticker. Data per video in THUMBS below. The playlist's color is red (user, 2026-11-24).
// Render: npx remotion still dlg-thumb wordnest-episodes/youtube-long/<id>-thumb.png --props='{"id":"<id>"}'
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Bird } from './characters/Bird';

export type DialogueThumbProps = { id: string };

const FONT = '"Noto Sans", "Noto Color Emoji", sans-serif';
const INK = '#1e1b4b';

const THUMBS: Record<string, { n: number; lines: string[]; wordy: string; nesty: string; color: string }> = {
  'dlg-01-presentation-fr-en': { n: 1, lines: ['Se présenter', 'en anglais !'], wordy: 'Hello! My name is Wordy.', nesty: 'Nice to meet you!', color: '#dc2626' },
};

const Bubble: React.FC<{ text: string; x: number; y: number; w: number; tail: 'left' | 'right'; color: string }> = ({ text, x, y, w, tail, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w }}>
    <div style={{ position: 'relative', background: '#ffffff', border: `5px solid ${INK}`, borderRadius: 34, padding: '14px 22px', boxShadow: `0 8px 0 ${INK}`,
      fontSize: 40, fontWeight: 800, color, lineHeight: 1.1, textAlign: 'center' }}>
      {text}
      <div style={{ position: 'absolute', bottom: -30, [tail]: 46, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent',
        borderTop: `30px solid ${INK}` }} />
      <div style={{ position: 'absolute', bottom: -20, [tail]: 51, width: 0, height: 0, borderLeft: '15px solid transparent', borderRight: '15px solid transparent',
        borderTop: '22px solid #ffffff' }} />
    </div>
  </div>
);

export const DialogueThumb: React.FC<DialogueThumbProps> = ({ id }) => {
  const d = THUMBS[id] ?? THUMBS['dlg-01-presentation-fr-en'];
  const fs = 104;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, overflow: 'hidden', background: d.color }}>
      <div style={{ position: 'absolute', left: 330 - 1600, top: 560 - 1600, width: 3200, height: 3200, borderRadius: '50%',
        background: 'repeating-conic-gradient(rgba(255,255,255,0.2) 0deg 9deg, rgba(255,255,255,0) 9deg 18deg)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 25% 70%, rgba(255,255,255,0.35), rgba(0,0,0,0.25) 75%)' }} />

      <div style={{ position: 'absolute', left: 34, top: 28, display: 'flex', alignItems: 'center', gap: 14, padding: '8px 24px 8px 8px', borderRadius: 60,
        background: '#ffffff', border: `4px solid ${INK}` }}>
        <Img src={staticFile('brand/icon.png')} style={{ width: 54, height: 54, borderRadius: 14 }} />
        <div style={{ fontSize: 32, fontWeight: 800, color: '#4f46e5' }}>Dialogue {d.n} · Anglais débutant</div>
      </div>

      <Bubble text={d.wordy} x={30} y={140} w={360} tail="left" color="#db2777" />
      <Bubble text={d.nesty} x={300} y={300} w={300} tail="left" color="#0e84c7" />

      <div style={{ position: 'absolute', right: 40, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', transform: 'rotate(-3deg)' }}>
        {d.lines.map((s, i) => (
          <div key={i} style={{ fontSize: fs, fontWeight: 900, lineHeight: 1.04, color: i === d.lines.length - 1 ? '#fde047' : '#ffffff',
            WebkitTextStroke: `${fs * 0.09}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${fs * 0.07}px 0 ${INK}`, whiteSpace: 'nowrap' }}>
            {s}
          </div>
        ))}
        <div style={{ display: 'flex', gap: 16, marginTop: 22 }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: INK, background: '#ffffff', border: `4px solid ${INK}`, borderRadius: 40, padding: '4px 24px' }}>🇬🇧 + 🇫🇷</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: '#ffffff', background: '#f97316', border: `4px solid ${INK}`, borderRadius: 40, padding: '4px 24px',
            boxShadow: `0 6px 0 ${INK}`, transform: 'rotate(4deg)' }}>+ QUIZ ✅</div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: -40, top: 360, transform: 'rotate(-5deg)' }}>
        <Bird name="wordy" mood="happy" mouth={0.8} wave={0.9} size={380} />
      </div>
      <div style={{ position: 'absolute', left: 270, top: 375, transform: 'rotate(5deg)' }}>
        <Bird name="nesty" mood="laugh" mouth={0.7} size={370} flip />
      </div>
    </AbsoluteFill>
  );
};
