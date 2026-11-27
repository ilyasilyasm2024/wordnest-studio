// YouTube thumbnails (1280×720) for the store trailers (trailer-04 … trailer-07), one per app language.
// Same look as the episode thumbnails (src/Thumbnail.tsx), but the promise is "learn languages",
// not one language: flags of several languages instead of word pictures.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Bird } from './characters/Bird';

export type TrailerThumbProps = { lang: 'fr' | 'de' | 'ar' | 'en' };

const FONT = '"Noto Sans", "Noto Sans Arabic", "Noto Color Emoji", sans-serif';
const INK = '#1e1b4b';
const FLAGS = ['🇬🇧', '🇫🇷', '🇩🇪', '🇪🇸'];

const TEXT: Record<TrailerThumbProps['lang'], { lines: string[]; tag: string; sub: string }> = {
  fr: { lines: ['Apprends', 'les langues !'], tag: 'Gratuit', sub: 'avec des images' },
  de: { lines: ['Sprachen', 'lernen!'], tag: 'Kostenlos', sub: 'mit Bildern' },
  ar: { lines: ['تعلّم', 'اللغات!'], tag: 'مجانًا', sub: 'بالصور' },
  en: { lines: ['Learn', 'languages!'], tag: 'Free', sub: 'with pictures' },
};

export const TrailerThumb: React.FC<TrailerThumbProps> = ({ lang }) => {
  const { lines, tag, sub } = TEXT[lang];
  const rtl = lang === 'ar';
  const fs = rtl ? 104 : 112;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, overflow: 'hidden', background: '#6d28d9' }}>
      {/* sunburst behind the birds */}
      <div style={{ position: 'absolute', left: 330 - 1600, top: 520 - 1600, width: 3200, height: 3200, borderRadius: '50%', background: 'repeating-conic-gradient(rgba(255,255,255,0.2) 0deg 9deg, rgba(255,255,255,0) 9deg 18deg)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 25% 70%, rgba(255,255,255,0.35), rgba(0,0,0,0.25) 75%)' }} />

      {/* badge */}
      <div style={{ position: 'absolute', left: 34, top: 28, display: 'flex', alignItems: 'center', gap: 14, padding: '8px 24px 8px 8px', borderRadius: 60, background: '#ffffff', border: `4px solid ${INK}` }}>
        <Img src={staticFile('brand/icon.png')} style={{ width: 54, height: 54, borderRadius: 14 }} />
        <div style={{ fontSize: 32, fontWeight: 800, color: '#4f46e5' }}>WordNest · {tag}</div>
      </div>

      {/* text */}
      <div dir={rtl ? 'rtl' : undefined} style={{ position: 'absolute', right: 44, top: 96, display: 'flex', flexDirection: 'column', alignItems: rtl ? 'flex-start' : 'flex-end', transform: 'rotate(-3deg)' }}>
        {lines.map((s, i) => (
          <div key={i} style={{ fontSize: fs, fontWeight: 900, lineHeight: rtl ? 1.12 : 1.02, color: i === lines.length - 1 ? '#fde047' : '#ffffff', WebkitTextStroke: `${fs * 0.09}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${fs * 0.07}px 0 ${INK}`, whiteSpace: 'nowrap' }}>
            {s}
          </div>
        ))}
        <div style={{ marginTop: 12, fontSize: 46, fontWeight: 800, color: INK, background: '#ffffff', border: `4px solid ${INK}`, borderRadius: 40, padding: '4px 26px' }}>{sub}</div>
      </div>

      {/* flags */}
      <div style={{ position: 'absolute', right: 48, top: 528, display: 'flex', gap: 20 }}>
        {FLAGS.map((f, i) => (
          <div key={f} style={{ width: 130, height: 130, borderRadius: 26, background: '#ffffff', border: `5px solid ${INK}`, boxShadow: `0 9px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${i % 2 ? 6 : -6}deg)` }}>
            <div style={{ fontSize: 84, lineHeight: 1 }}>{f}</div>
          </div>
        ))}
      </div>

      {/* the birds */}
      <div style={{ position: 'absolute', left: -70, top: 320, transform: 'rotate(-6deg)' }}>
        <Bird name="nesty" mood="happy" mouth={0.6} wave={0.8} size={410} />
      </div>
      <div style={{ position: 'absolute', left: 215, top: 345, transform: 'rotate(8deg)' }}>
        <Bird name="wordy" mood="laugh" mouth={0.9} wave={0} size={380} flip />
      </div>
    </AbsoluteFill>
  );
};
