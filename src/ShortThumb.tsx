// YouTube thumbnail (1280×720) and vertical cover (1080×1920) of the marketing shorts (notif-…, ai-…),
// in the style of src/Thumbnail.tsx (sunburst, big outlined text, the birds) plus Wordy's phone in
// close-up with the short's notifications or AI screen. Rendered with `npm run short-thumbs`.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Bird } from './characters/Bird';
import type { BirdName, Mood } from './characters/palette';
import { AppState, BigPhone, Notif, PHONE } from './stage/phone';

type ShortThumbData = { text: string[]; color: string; badge: string; birds: [BirdName, Mood][]; notifs?: Notif[]; app?: AppState; clock: string; offline?: boolean };
export type ShortThumbProps = { id: string; vertical?: boolean };

const N = 'Notifications';
const IA = 'IA ✨';
const AIR: [string, string][] = [['passport', 'le passeport'], ['ticket', 'le billet'], ['flight', 'le vol'], ['luggage', 'les bagages'], ['gate', "la porte d'embarquement"], ['plane', "l'avion"], ['seat', 'le siège'], ['departure', 'le départ'], ['arrival', "l'arrivée"], ['customs', 'la douane']];

export const SHORT_THUMBS: Record<string, ShortThumbData> = {
  'notif-01-bus-fr': { text: ["L'anglais", 'dans le bus !'], color: '#f97316', badge: N, birds: [['nesty', 'laugh'], ['wordy', 'shocked']], clock: '8:35', notifs: [{ title: 'Stop', text: "l'arrêt" }, { title: 'Window', text: 'la fenêtre' }, { title: 'Bus', text: 'le bus' }] },
  'notif-02-oublie-fr': { text: ['Tu oublies', 'tes mots ?'], color: '#16a34a', badge: N, birds: [['nesty', 'happy'], ['wordy', 'think']], clock: '21:00', notifs: [{ title: 'Apple', text: 'la pomme' }, { title: 'Apple', text: 'la pomme' }, { title: 'Apple', text: 'la pomme' }] },
  'notif-03-pas-le-temps-fr': { text: ['Pas le temps ?', '5 secondes !'], color: '#0ea5e9', badge: N, birds: [['nesty', 'happy'], ['wordy', 'shocked']], clock: '22:10', notifs: [{ title: 'Sleep', text: 'dormir' }, { title: 'Wait', text: 'attendre' }, { title: 'Run', text: 'courir' }] },
  'notif-04-hors-ligne-fr': { text: ['Même sans', 'internet !'], color: '#6366f1', badge: N, birds: [['nesty', 'laugh'], ['wordy', 'shocked']], clock: '11:40', offline: true, notifs: [{ title: 'Cloud', text: 'le nuage' }, { title: 'Plane', text: "l'avion" }] },
  'notif-05-ca-marche-fr': { text: ['Appris avec', 'ses notifs !'], color: '#ec4899', badge: N, birds: [['nesty', 'shocked'], ['wordy', 'laugh']], clock: '12:00', notifs: [{ title: 'Please', text: "s'il te plaît" }, { title: 'Coffee', text: 'le café' }, { title: 'Hello', text: 'Bonjour' }] },
  'ai-01-paquet-fr': { text: ['10 mots en', '2 secondes !'], color: '#8b5cf6', badge: IA, birds: [['nesty', 'happy'], ['wordy', 'shocked']], clock: '18:30', app: { screen: 'deck', text: "à l'aéroport", count: 10, words: AIR } },
  'ai-02-traduction-fr': { text: ['Cucumber', '= ???'], color: '#16a34a', badge: IA, birds: [['nesty', 'laugh'], ['wordy', 'shocked']], clock: '12:30', app: { screen: 'card', text: 'cucumber', suggestion: { title: 'le concombre', example: "I like to eat a cucumber. — J'aime manger un concombre." } } },
  'ai-03-exemples-fr': { text: ['Une phrase', 'en 1 clic !'], color: '#f59e0b', badge: IA, birds: [['nesty', 'happy'], ['wordy', 'laugh']], clock: '9:10', app: { screen: 'card', text: 'borrow', translation: 'emprunter', suggestion: { title: 'Can I borrow your pen?', example: 'Je peux emprunter ton stylo ?' } } },
  'ai-04-plus-de-mots-fr': { text: ['Encore', 'des mots !'], color: '#14b8a6', badge: IA, birds: [['nesty', 'happy'], ['wordy', 'laugh']], clock: '17:45', app: { screen: 'add', deck: 'Cuisine', text: 'cuisine', count: 5, avoiding: 12, words: [['fork', 'la fourchette'], ['spoon', 'la cuillère'], ['pan', 'la poêle'], ['oven', 'le four'], ['knife', 'le couteau']] } },
  'ai-05-verifier-fr': { text: ["L'IA propose,", 'tu choisis !'], color: '#ef4444', badge: IA, birds: [['flashy', 'shocked'], ['wordy', 'laugh']], clock: '19:20', app: { screen: 'deck', text: 'fast-food', count: 5, removed: ['salad'], words: [['burger', 'le burger'], ['fries', 'les frites'], ['ketchup', 'le ketchup'], ['salad', 'la salade'], ['milkshake', 'le milkshake']] } },
};

const FONT = '"Noto Sans", "Noto Color Emoji", sans-serif';
const INK = '#1e1b4b';

export const ShortThumb: React.FC<ShortThumbProps> = ({ id, vertical }) => {
  const d = SHORT_THUMBS[id] ?? SHORT_THUMBS['notif-01-bus-fr'];
  const W = vertical ? 1080 : 1280;
  const H = vertical ? 1920 : 720;
  const fs = vertical ? 128 : 92;
  const line = (s: string, i: number) => (
    <div key={i} style={{ fontSize: fs, fontWeight: 900, lineHeight: 1.04, color: i === d.text.length - 1 ? '#fde047' : '#ffffff', WebkitTextStroke: `${fs * 0.09}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${fs * 0.07}px 0 ${INK}`, whiteSpace: 'nowrap' }}>
      {s}
    </div>
  );
  // the phone: drawn by BigPhone at PHONE (540, 150 …), moved and scaled to its spot here
  const ph = vertical ? { cx: 540, top: 600, s: 1.02 } : { cx: 960, top: d.app ? 52 : 34, s: d.app ? 0.69 : 0.72 };
  const appTop = d.app ? 40 * 1.1 : 0;
  const pScale = ph.s / (d.app ? 1.1 : 1);
  const birdSize = vertical ? 560 : 360;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, overflow: 'hidden', background: d.color }}>
      <div style={{ position: 'absolute', left: (vertical ? W / 2 : 960) - 1600, top: (vertical ? 1100 : 360) - 1600, width: 3200, height: 3200, borderRadius: '50%', background: 'repeating-conic-gradient(rgba(255,255,255,0.22) 0deg 9deg, rgba(255,255,255,0) 9deg 18deg)' }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${vertical ? '50% 55%' : '75% 50%'}, rgba(255,255,255,0.35), rgba(0,0,0,0.25) 75%)` }} />

      {/* the phone, slightly tilted, with buzz lines */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${PHONE.x}px ${PHONE.top + appTop}px`, transform: `translate(${ph.cx - PHONE.x}px, ${ph.top - PHONE.top - appTop}px) scale(${pScale}) rotate(${vertical ? -4 : 5}deg)` }}>
        {[-1, 1].map((side) => (
          <svg key={side} width={120} height={300} viewBox="0 0 90 220" style={{ position: 'absolute', top: PHONE.top + 260, left: side < 0 ? PHONE.x - PHONE.w / 2 - 150 : PHONE.x + PHONE.w / 2 + 30, transform: side < 0 ? 'scaleX(-1)' : undefined }}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${16 + i * 24} ${60 - i * 22} Q${46 + i * 24} 110 ${16 + i * 24} ${160 + i * 22}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
            ))}
          </svg>
        ))}
        <BigPhone notifs={d.notifs ?? []} arriving={false} f={300} fps={30} k={1} from={[540, 1300]} time={d.clock} offline={d.offline} lang="fr" app={d.app} />
      </div>

      {/* badge */}
      <div style={{ position: 'absolute', left: vertical ? 50 : 34, top: vertical ? 60 : 28, display: 'flex', alignItems: 'center', gap: 14, padding: '8px 22px 8px 8px', borderRadius: 60, background: '#ffffff', border: `4px solid ${INK}` }}>
        <Img src={staticFile('brand/icon.png')} style={{ width: vertical ? 76 : 54, height: vertical ? 76 : 54, borderRadius: 14 }} />
        <div style={{ fontSize: vertical ? 44 : 32, fontWeight: 800, color: '#4f46e5' }}>WordNest · {d.badge}</div>
      </div>

      {/* text */}
      <div style={{ position: 'absolute', ...(vertical ? { left: 0, right: 0, top: 200, alignItems: 'center' } : { left: 40, top: 130, alignItems: 'flex-start' }), display: 'flex', flexDirection: 'column', transform: 'rotate(-3deg)' }}>
        {d.text.map(line)}
      </div>

      {/* the birds, at the bottom corners */}
      {d.birds.map(([who, mood], i) => {
        const x = vertical ? (i ? 600 : -120) : i ? 520 : -60;
        const y = vertical ? 1460 : 390;
        return (
          <div key={who} style={{ position: 'absolute', left: x, top: y, transform: `rotate(${i ? 8 : -6}deg)` }}>
            <Bird name={who} mood={mood} mouth={mood === 'shocked' || mood === 'laugh' ? 0.9 : 0.3} wave={i ? 0 : 0.8} size={birdSize} flip={i === 1} phone={who === 'wordy' ? { lit: 1, jitter: 0 } : undefined} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', width: W, height: H }} />
    </AbsoluteFill>
  );
};
