// Notification shorts: Wordy's phone in close-up. WordNest word notifications arrive on its lock
// screen like the real ones (docs/CONTEXT.md → "Ads": pink card, app icon, "WordNest • maintenant",
// 💡 term in bold, the translation under it) and pile up, so the viewer sees the words come all day.
import React from 'react';
import { Img, interpolate, spring, staticFile } from 'remotion';

import { SHARE_SCREENS, ShareScreen } from './shareScreens';

export type Notif = { title: string; text: string };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const PHONE = { x: 540, top: 150, w: 440, h: 900 };

const DAYS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

/**
 * `notifs`: newest first (the one arriving now first when `f` counts from its arrival).
 * `k`: 0 … 1, how far the phone has come out of the bird's wing (`from` = where the small phone is).
 */
export const BigPhone: React.FC<{
  notifs: Notif[];
  arriving: boolean;
  f: number;
  fps: number;
  k: number;
  from: [number, number];
  time: string;
  offline?: boolean;
  lang?: string;
  /** AI shorts: a redrawn WordNest screen instead of the lock screen. */
  app?: AppState;
}> = ({ notifs, arriving, f, fps, k, from, time, offline, lang, app }) => {
  const fr = lang !== 'en';
  // the newest card slides down and the older ones make room
  const inK = arriving ? spring({ frame: f - 3, fps, config: { damping: 13, stiffness: 150 } }) : 1;
  const buzz = arriving ? Math.exp(-Math.max(0, f - 3) / 7) * (f >= 3 ? 1 : 0) : 0;
  const rot = 2.6 * buzz * Math.sin(f * 2.3);
  const shiftX = 7 * buzz * Math.sin(f * 3.1);
  const cx = from[0] + (PHONE.x - from[0]) * k;
  const cy = from[1] + (PHONE.top + (app ? 40 : 0) + PHONE.h / 2 - from[1]) * k;
  // app screens have small text: a slightly bigger phone
  const scale = (0.12 + 0.88 * k) * (app ? 1.1 : 1);
  const rows = notifs.slice(0, 3);
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - PHONE.w / 2,
        top: cy - PHONE.h / 2,
        width: PHONE.w,
        height: PHONE.h,
        transform: `translateX(${shiftX}px) rotate(${rot + (1 - k) * -12}deg) scale(${scale})`,
        opacity: interpolate(k, [0, 0.15], [0, 1], clamp),
      }}
    >
      {/* vibration arcs */}
      {buzz > 0.05 &&
        [-1, 1].map((side) => (
          <svg key={side} width={90} height={220} viewBox="0 0 90 220" style={{ position: 'absolute', top: 230, [side < 0 ? 'left' : 'right']: -100, opacity: Math.min(1, buzz * 1.6), transform: side < 0 ? 'scaleX(-1)' : undefined }}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${16 + i * 24} ${60 - i * 22} Q${46 + i * 24} 110 ${16 + i * 24} ${160 + i * 22}`} stroke="#ffffff" strokeWidth={10} fill="none" strokeLinecap="round" />
            ))}
          </svg>
        ))}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 66, background: '#101018', padding: 13, boxShadow: '12px 28px 50px rgba(30,15,60,0.45)' }}>
        <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 54, overflow: 'hidden', background: '#c9566f' }}>
          <Img src={staticFile('trailer/wallpaper.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          {/* camera hole + status bar */}
          <div style={{ position: 'absolute', top: 16, left: '50%', marginLeft: -11, width: 22, height: 22, borderRadius: 11, background: '#08080c' }} />
          <div style={{ position: 'absolute', top: 14, left: 30, fontSize: 22, color: '#fff', fontWeight: 600 }}>{time}</div>
          <div style={{ position: 'absolute', top: 12, right: 28, display: 'flex', alignItems: 'center', gap: 10, color: '#fff', fontSize: 22 }}>
            {offline ? <span style={{ fontSize: 24 }}>✈</span> : <span style={{ letterSpacing: -2 }}>▂▄▆</span>}
            <div style={{ width: 34, height: 17, borderRadius: 4, border: '2px solid #fff', padding: 2 }}>
              <div style={{ width: '70%', height: '100%', background: '#fff', borderRadius: 1 }} />
            </div>
          </div>
          {/* lock-screen clock */}
          <div style={{ position: 'absolute', top: 70, left: 34, fontSize: 118, lineHeight: 1, color: '#ffe3e3', fontWeight: 500, letterSpacing: -3 }}>{time}</div>
          <div style={{ position: 'absolute', top: 200, left: 38, fontSize: 28, color: '#ffffff', fontWeight: 600 }}>
            {fr ? `${DAYS_FR[1]} 9 novembre` : 'Mon, Nov 9'}
          </div>
          {offline && (
            <div style={{ position: 'absolute', top: 246, left: 38, fontSize: 24, color: '#fff', background: 'rgba(0,0,0,0.25)', borderRadius: 16, padding: '4px 14px' }}>
              ✈ {fr ? 'Mode avion · hors ligne' : 'Airplane mode · offline'}
            </div>
          )}
          {/* the WordNest notification group */}
          {rows.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: 300,
                left: 16,
                right: 16,
                borderRadius: 38,
                background: '#fde8e8',
                padding: '22px 22px 18px',
                display: 'flex',
                gap: 18,
                boxShadow: '0 10px 24px rgba(0,0,0,0.18)',
                transform: `translateY(${rows.length === 1 ? -360 * (1 - inK) : 0}px)`,
              }}
            >
              <Img src={staticFile('brand/icon.png')} style={{ width: 62, height: 62, borderRadius: 31, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', fontSize: 22, color: '#4d3c3c', whiteSpace: 'nowrap' }}>
                  WordNest • {fr ? 'maintenant' : 'now'}
                  {rows.length > 1 && <span style={{ marginLeft: 'auto', fontSize: 20, background: '#f1d3d3', borderRadius: 14, padding: '2px 12px' }}>{notifs.length}</span>}
                </div>
                {rows.map((n, i) => {
                  const fresh = i === 0 && arriving && rows.length > 1;
                  return (
                    <div
                      key={`${n.title}-${notifs.length - i}`}
                      style={{
                        marginTop: 10,
                        overflow: 'hidden',
                        maxHeight: fresh ? 110 * inK : 110,
                        opacity: (fresh ? inK : 1) * (i === 0 ? 1 : 0.8),
                        transform: fresh ? `translateY(${-30 * (1 - inK)}px)` : undefined,
                      }}
                    >
                      <div style={{ fontSize: i === 0 ? (n.title.length > 7 ? 33 : 40) : 30, fontWeight: 700, color: '#2a1d1d', whiteSpace: 'nowrap' }}>💡 {n.title}</div>
                      <div style={{ fontSize: i === 0 ? (n.text.length > 10 ? 28 : 32) : 25, color: '#5b4a4a', marginLeft: i === 0 ? 50 : 40, whiteSpace: 'nowrap' }}>{n.text}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {app && <AppScreen app={app} f={f} fps={fps} time={time} />}
          <div style={{ position: 'absolute', bottom: 18, left: '50%', marginLeft: -70, width: 140, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.9)' }} />
        </div>
      </div>
    </div>
  );
};

/** The small phone a bird holds (drawn inside the bird's 600×600 box, in front of its belly). */
export const HeldPhone: React.FC<{ cx: number; cy: number; lit: number; jitter: number; wing: string; dark: string }> = ({ cx, cy, lit, jitter, wing, dark }) => (
  <g transform={`rotate(${-10 + jitter} ${cx + 75} ${cy + 130})`}>
    <rect x={cx + 32} y={cy + 62} width={86} height={146} rx={16} fill="#101018" />
    <rect x={cx + 38} y={cy + 70} width={74} height={130} rx={11} fill="#262438" />
    <rect x={cx + 38} y={cy + 70} width={74} height={130} rx={11} fill="#e0627c" opacity={lit} />
    {lit > 0.05 && <rect x={cx + 43} y={cy + 92} width={64} height={24} rx={8} fill="#fde8e8" opacity={lit} />}
    {lit > 0.05 && <circle cx={cx + 53} cy={cy + 104} r={6} fill="#6c4cf2" opacity={lit} />}
    {/* the wing tip holding it */}
    <ellipse cx={cx + 112} cy={cy + 168} rx={30} ry={24} fill={dark} />
    <ellipse cx={cx + 110} cy={cy + 165} rx={28} ry={22} fill={wing} />
  </g>
);

// ——— AI shorts: WordNest screens redrawn from the app (French UI strings of src/i18n/locales/fr.json) ———

/** [English word, French, optional picture (gallery word or `emoji:…`, PDF rows)]. */
export type AppWord = [string, string, string?];
export type AppState = {
  /** "deck": Créer un paquet avec l'IA (theme → Générer → check the words → Enregistrer);
   * "add": Ajouter des mots avec l'IA to a deck you have (Générer d'autres mots, no repeats);
   * "card": the card editor with the ✨ buttons (Suggérer la traduction / des exemples → Utiliser).
   * Picture & sharing shorts (src/stage/shareScreens.tsx): "picture" (card editor, picture row),
   * "images" (Google Images in the app, redrawn: `grid`, `picked`), "share" (Partager « deck »),
   * "pdf" (the exported PDF: `words` with pictures), "import" (Importer a CSV: `file`, `words`, `count`),
   * "decks" (Mes paquets: `decks`), "chat" (a plain messaging app: `text` = contact, `messages`). */
  screen: 'deck' | 'add' | 'card' | 'picture' | 'images' | 'share' | 'pdf' | 'import' | 'chat' | 'decks';
  /** picture: the card's picture once chosen. */
  picture?: string;
  /** images: the result grid (up to 6) and the one tapped. */
  grid?: string[];
  picked?: number;
  /** import / chat: the file name. */
  file?: string;
  /** decks: the list (`fresh` = just imported, pops in). */
  decks?: { name: string; count: number; fresh?: boolean }[];
  /** chat: the messages (`arrive` = pops in during the shot, after `tapAt`). */
  messages?: { from?: string; me?: boolean; text?: string; file?: string; arrive?: boolean }[];
  avatar?: string;
  /** deck / add: the theme; card: the English word. */
  text?: string;
  /** Type `text` letter by letter at the start of the shot. */
  typing?: boolean;
  count?: number;
  /** deck / add: the words the AI proposed (shown when set). */
  words?: AppWord[];
  /** Words appear one by one at the start of the shot. */
  reveal?: boolean;
  /** Words crossed out (Retirer). */
  removed?: string[];
  /** add: the deck name and how many words it has already. */
  deck?: string;
  avoiding?: number;
  /** card: the AI suggestion card. */
  suggestion?: { title: string; example?: string };
  /** card: the suggestion was used (fields filled). */
  used?: boolean;
  /** card: the filled translation / example fields. */
  translation?: string;
  example?: string;
  /** What the finger taps, `tapAt` seconds into the shot (default 0.5). */
  tap?: 'generate' | 'more' | 'save' | 'translation' | 'examples' | 'use' | 'remove' | 'google' | 'pick' | 'useImage' | 'pdf' | 'csv' | 'import' | 'file';
  tapAt?: number;
  /** Saved: a green "✓ … enregistrés" toast. */
  saved?: string;
};

const INDIGO = '#5b4ce6';
const INK2 = '#1f1d2b';
const GREY = '#6d6a7c';

export const Tap: React.FC<{ on: boolean; f: number; fps: number; at: number }> = ({ on, f, fps, at }) => {
  if (!on) return null;
  const u = (f - at * fps) / 12;
  if (u < -0.6 || u > 1.4) return null;
  // the fingertip comes in, presses (u = 0), the ripple grows
  const r = 34 + (u > 0 ? 50 * Math.min(1, u) : 0);
  const op = u < 0 ? 1 + u / 0.6 : 1 - Math.max(0, u - 0.4);
  return (
    <div style={{ position: 'absolute', left: '50%', top: '50%', width: 2 * r, height: 2 * r, marginLeft: -r, marginTop: -r, borderRadius: '50%', background: 'rgba(91,76,230,0.25)', border: '4px solid rgba(91,76,230,0.55)', opacity: Math.max(0, op), pointerEvents: 'none' }} />
  );
};

export const pressed = (on: boolean, f: number, fps: number, at: number) => (on && Math.abs(f - at * fps) < 5 ? 0.94 : 1);

export const AppScreen: React.FC<{ app: AppState; f: number; fps: number; time: string }> = ({ app, f, fps, time }) => {
  if ((SHARE_SCREENS as readonly string[]).includes(app.screen)) return <ShareScreen app={app} f={f} fps={fps} time={time} />;
  const at = app.tapAt ?? 0.5;
  const typed = app.typing ? Math.floor(interpolate(f, [3, 3 + 1.6 * (app.text?.length ?? 0)], [0, app.text?.length ?? 0], clamp)) : (app.text?.length ?? 0);
  const text = (app.text ?? '').slice(0, typed);
  const caret = app.typing && Math.floor(f / 8) % 2 === 0 ? '|' : '';
  const tapping = (what: AppState['tap']) => app.tap === what;
  const btn = (label: string, what: AppState['tap'], solid = true): React.ReactNode => (
    <div style={{ position: 'relative', marginTop: 14, height: 58, borderRadius: 29, background: solid ? INDIGO : '#efedfb', color: solid ? '#fff' : INDIGO, fontSize: 22, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pressed(tapping(what), f, fps, at)})` }}>
      {label}
      <Tap on={tapping(what)} f={f} fps={fps} at={at} />
    </div>
  );
  const field = (label: string, value: string, active = false, placeholder = '') => (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 17, color: GREY, marginBottom: 6 }}>{label}</div>
      <div style={{ height: 52, borderRadius: 12, border: `2px solid ${active ? INDIGO : '#dedce8'}`, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 22, color: value ? INK2 : '#aaa7b8', whiteSpace: 'nowrap', overflow: 'hidden' }}>
        {value || placeholder}
        {active && <span style={{ color: INDIGO }}>{caret}</span>}
      </div>
    </div>
  );
  const words = app.words ?? [];
  const shown = app.reveal ? Math.floor(interpolate(f, [at * fps + 8, at * fps + 8 + 5 * words.length], [0, words.length], clamp)) : words.length;
  const kept = words.filter(([en]) => !app.removed?.includes(en)).length;
  const header = app.screen === 'card' ? 'Nouvelle carte' : app.screen === 'add' ? 'Ajouter des mots avec l’IA' : 'Créer un paquet avec l’IA';
  const toastK = app.saved ? spring({ frame: f - at * fps - 6, fps, config: { damping: 14 } }) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#f6f5fb', fontFamily: '"Noto Sans", "Noto Color Emoji", sans-serif' }}>
      <div style={{ position: 'absolute', top: 14, left: 30, fontSize: 20, color: INK2, fontWeight: 600 }}>{time}</div>
      <div style={{ position: 'absolute', top: 14, right: 28, fontSize: 18, color: INK2 }}>▂▄▆ ▮</div>
      <div style={{ position: 'absolute', top: 54, left: 0, right: 0, height: 64, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', borderBottom: '1px solid #e6e4ef', fontSize: 23, fontWeight: 700, color: INK2, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 26 }}>←</span>
        {header}
      </div>
      <div style={{ position: 'absolute', top: 124, left: 20, right: 20, bottom: 20, overflow: 'hidden' }}>
        {app.screen === 'card' ? (
          <>
            {field('Mot (Anglais)', text, !!app.typing, 'ex. apple')}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10, marginTop: 14 }}>
              {(['translation', 'examples'] as const).map((w) => (
                <div key={w} style={{ position: 'relative', padding: '8px 16px', borderRadius: 14, background: '#efedfb', color: text ? INDIGO : '#a9a3e0', fontSize: 19, fontWeight: 600, transform: `scale(${pressed(tapping(w), f, fps, at)})` }}>
                  ✨ {w === 'translation' ? 'Suggérer la traduction' : 'Suggérer des exemples'}
                  <Tap on={tapping(w)} f={f} fps={fps} at={at} />
                </div>
              ))}
            </div>
            {app.suggestion && !app.used && (() => {
              const k = app.tap === 'translation' || app.tap === 'examples' ? spring({ frame: f - at * fps - 8, fps, config: { damping: 13 } }) : 1;
              return (
                <div style={{ marginTop: 14, background: '#fff', borderRadius: 18, padding: '16px 18px', boxShadow: '0 4px 14px rgba(40,30,90,0.10)', opacity: k, transform: `translateY(${20 * (1 - k)}px) scale(${0.9 + 0.1 * k})`, transformOrigin: 'top left' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: INK2 }}>{app.suggestion.title}</div>
                  {app.suggestion.example && <div style={{ fontSize: 18, color: GREY, marginTop: 6, lineHeight: 1.35 }}>{app.suggestion.example}</div>}
                  <div style={{ position: 'relative', display: 'inline-block', marginTop: 12, padding: '8px 20px', borderRadius: 12, background: INDIGO, color: '#fff', fontSize: 19, fontWeight: 700, transform: `scale(${pressed(tapping('use'), f, fps, at)})` }}>
                    Utiliser
                    <Tap on={tapping('use')} f={f} fps={fps} at={at} />
                  </div>
                </div>
              );
            })()}
            {field('Traduction (Français)', app.used || app.translation ? (app.translation ?? '') : '')}
            {field("Phrase d'exemple (facultative)", app.example ?? '')}
          </>
        ) : (
          <>
            {app.screen === 'add' && app.deck && (
              <div style={{ marginTop: 6, fontSize: 19, color: GREY }}>
                Paquet : <b style={{ color: INK2 }}>{app.deck}</b>
              </div>
            )}
            {field('Thème', text, !!app.typing, 'ex. cuisine, à l’aéroport, émotions')}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, fontSize: 19, color: GREY }}>
              Nombre de mots
              <span style={{ padding: '4px 16px', borderRadius: 10, background: '#fff', border: '2px solid #dedce8', color: INK2, fontWeight: 700 }}>{app.count ?? 10}</span>
            </div>
            {app.screen === 'add' && app.avoiding ? (
              <div style={{ marginTop: 10, fontSize: 16, color: INDIGO, background: '#efedfb', borderRadius: 10, padding: '6px 12px' }}>{app.avoiding} mots que vous avez déjà ne seront pas reproposés.</div>
            ) : null}
            {words.length === 0 || app.tap === 'generate' || app.tap === 'more'
              ? btn(app.tap === 'more' ? '✨ Générer d’autres mots' : '✨ Générer', app.tap === 'more' ? 'more' : 'generate')
              : null}
            {words.length > 0 && (
              <div style={{ marginTop: 12, fontSize: 15, color: GREY }}>Vérifiez et corrigez les mots avant d’enregistrer.</div>
            )}
            {words.slice(0, Math.min(shown, 5)).map(([en, fr], i) => {
              const gone = app.removed?.includes(en);
              const appear = app.reveal ? interpolate(f, [at * fps + 8 + 5 * i, at * fps + 14 + 5 * i], [0, 1], clamp) : 1;
              return (
                <div key={en} style={{ position: 'relative', marginTop: 8, background: '#fff', borderRadius: 14, padding: '9px 14px', display: 'flex', alignItems: 'center', boxShadow: '0 2px 8px rgba(40,30,90,0.07)', opacity: appear * (gone ? 0.45 : 1), transform: `translateX(${30 * (1 - appear)}px)` }}>
                  <div style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textDecoration: gone ? 'line-through' : undefined }}>
                    <span style={{ fontSize: 21, fontWeight: 700, color: INK2 }}>{en}</span>
                    <span style={{ fontSize: 18, color: GREY }}> · {fr}</span>
                  </div>
                  <span style={{ position: 'relative', fontSize: 15, color: '#c0394f' }}>
                    Retirer
                    <Tap on={app.tap === 'remove' && i === words.findIndex(([w]) => app.removed?.includes(w))} f={f} fps={fps} at={at} />
                  </span>
                </div>
              );
            })}
            {shown > 5 && <div style={{ marginTop: 8, fontSize: 17, color: GREY, textAlign: 'center' }}>+ {shown - 5} autres mots</div>}
            {words.length > 0 && shown >= words.length && app.tap !== 'generate' && app.tap !== 'more' &&
              btn(app.screen === 'add' ? `Ajouter ${kept} mots à « ${app.deck ?? 'Mon paquet'} »` : `Enregistrer ${kept} mots`, 'save')}
          </>
        )}
      </div>
      {app.saved && (
        <div style={{ position: 'absolute', left: 30, right: 30, bottom: 40, padding: '14px 18px', borderRadius: 16, background: '#1f9d61', color: '#fff', fontSize: 20, fontWeight: 700, textAlign: 'center', opacity: toastK, transform: `translateY(${40 * (1 - toastK)}px)` }}>
          ✓ {app.saved}
        </div>
      )}
    </div>
  );
};
