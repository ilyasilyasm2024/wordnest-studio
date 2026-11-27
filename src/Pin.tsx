// Pinterest pins (1000×1500) and Instagram posts (1080×1350, `ig`) of the episodes' words, from marketing/youtube-fr.json: the app's colors and
// logo, the topic, the three words with their pictures and translations, a bird asking the viewer.
import React from 'react';
import { AbsoluteFill, getStaticFiles, Img, staticFile } from 'remotion';
import data from '../marketing/youtube-fr.json';
import { Bird } from './characters/Bird';
import { BIRDS, UI } from './characters/palette';
import type { BirdName, Mood } from './characters/palette';

type Ep = { id: string; n: number; title: string; pin?: string; topic: string; words: string[][]; thumb: { birds: string[][] } };
export type PinProps = { id: string; ig?: boolean };

const FONT = '"Noto Sans", "Noto Color Emoji", sans-serif';
const INK = '#1e1b4b';
const INDIGO = '#4f46e5';

const picture = (en: string) => {
  const name = en.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return getStaticFiles().some((f) => f.name === `gallery/${name}.png`) ? `gallery/${name}.png` : undefined;
};

export const Pin: React.FC<PinProps> = ({ id, ig }) => {
  // the layout is drawn for 1000×1500; the Instagram post keeps it in a centered 1000 px column, heights × 0.9
  const k = ig ? 0.9 : 1;
  const X = ig ? 40 : 0;
  const y = (v: number) => Math.round(v * k);
  const ep = (data.episodes as Ep[]).find((e) => e.id === id) ?? (data.episodes[0] as Ep);
  const head = ep.pin ?? ep.title.split(':')[0].trim(); // "La famille"
  const bird: BirdName = ep.n % 2 ? 'wordy' : 'nesty'; // the two hosts take turns along the board
  const color = BIRDS[bird].label;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, overflow: 'hidden', background: `linear-gradient(160deg, ${UI.bgTop}, ${UI.bgBottom})` }}>
      {[[880, 140, 230], [90, 1200, 260], [520, 760, 520]].map(([x, y, r], i) => (
        <div key={i} style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
      ))}

      {/* logo */}
      <div style={{ position: 'absolute', top: y(54), left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '10px 30px 10px 10px', borderRadius: 60, background: UI.white, boxShadow: '0 8px 20px rgba(20,10,70,0.3)' }}>
          <Img src={staticFile('brand/icon.png')} style={{ width: 64, height: 64, borderRadius: 16 }} />
          <div style={{ fontSize: 40, fontWeight: 800, color: INDIGO }}>WordNest</div>
        </div>
      </div>

      {/* headline */}
      <div style={{ position: 'absolute', top: y(170), left: X + 50, right: X + 50, textAlign: 'center' }}>
        <div style={{ fontSize: 50, fontWeight: 700, color: '#e0e7ff' }}>3 mots d’anglais</div>
        <div style={{ fontSize: 86, lineHeight: 1.05, fontWeight: 900, color: '#fde047', textShadow: `0 6px 0 ${INK}`, marginTop: 6 }}>{head}</div>
      </div>

      {/* the words */}
      <div style={{ position: 'absolute', top: y(400), left: X + 70, right: X + 70, display: 'flex', flexDirection: 'column', gap: y(28) }}>
        {ep.words.map(([en, fr], i) => {
          const pic = picture(en);
          return (
            <div key={en} style={{ height: y(210), borderRadius: 40, background: UI.white, boxShadow: `0 10px 0 rgba(30,27,75,0.35)`, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', transform: `rotate(${i % 2 ? 1.2 : -1.2}deg)` }}>
              <div style={{ width: 150, height: 150, borderRadius: 32, background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {pic ? <Img src={staticFile(pic)} style={{ width: 124, height: 124 }} /> : <div style={{ fontSize: 76, fontWeight: 900, color: INDIGO }}>{en[0].toUpperCase()}</div>}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: en.length > 12 ? 58 : 72, fontWeight: 900, color: INDIGO, lineHeight: 1.05 }}>{en.charAt(0).toUpperCase() + en.slice(1)}</div>
                <div style={{ fontSize: 44, fontWeight: 600, color: '#64748b', marginTop: 6 }}>{fr}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* the bird and its question */}
      <div style={{ position: 'absolute', left: X + 340, top: y(1155), width: 600, padding: '24px 34px', borderRadius: 36, background: UI.white, boxShadow: '0 8px 20px rgba(20,10,70,0.3)' }}>
        <div style={{ fontSize: 30, fontWeight: 800, color }}>{bird === 'wordy' ? 'Wordy' : 'Nesty'}</div>
        <div style={{ fontSize: 42, fontWeight: 700, color: INK, lineHeight: 1.2 }}>Tu les connais déjà ? 😄</div>
        <div style={{ position: 'absolute', left: -26, top: y(70), width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderRight: `30px solid ${UI.white}` }} />
      </div>
      <div style={{ position: 'absolute', left: X + 20, top: y(1085), transform: 'rotate(-6deg)' }}>
        <Bird name={bird} mood={'happy' as Mood} mouth={0.6} wave={0.8} size={330} />
      </div>

      {/* call to action */}
      <div style={{ position: 'absolute', left: X + 70, right: X + 70, top: y(1365), height: y(96), borderRadius: 48, background: '#fde047', boxShadow: `0 8px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap', color: INK }}>
        <Img src={staticFile('brand/icon.png')} style={{ width: 60, height: 60, borderRadius: 14 }} />
        Apprends-les avec WordNest · gratuit
      </div>
    </AbsoluteFill>
  );
};
