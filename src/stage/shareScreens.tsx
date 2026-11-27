// Picture & sharing shorts (photo-… / share-…): more WordNest screens redrawn from the app, with the
// French UI strings of the app repo (src/i18n/locales/fr.json → cards.*, share.*, importExport.*, decks.*).
// The Google Images results are redrawn with our own pictures (Fluent gallery / Noto emoji), never real results.
import React from 'react';
import { Img, interpolate, spring, staticFile } from 'remotion';

import { pressed, Tap, type AppState } from './phone';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const INDIGO = '#5b4ce6';
const INK2 = '#1f1d2b';
const GREY = '#6d6a7c';
const FONT = '"Noto Sans", "Noto Color Emoji", sans-serif';

export const SHARE_SCREENS = ['picture', 'images', 'share', 'pdf', 'import', 'chat', 'decks'] as const;

/** A gallery word (`public/gallery/<word>.png`) or `emoji:🍔`. */
export const Pic: React.FC<{ src: string; size: number; radius?: number }> = ({ src, size, radius = 12 }) =>
  src.startsWith('emoji:') ? (
    <div style={{ width: size, height: size, borderRadius: radius, background: '#fff6e8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, lineHeight: 1 }}>{src.slice(6)}</div>
  ) : (
    <Img src={staticFile(`gallery/${src}.png`)} style={{ width: size, height: size, borderRadius: radius, objectFit: 'contain', background: '#fff' }} />
  );

export const ShareScreen: React.FC<{ app: AppState; f: number; fps: number; time: string }> = ({ app, f, fps, time }) => {
  const at = app.tapAt ?? 0.5;
  const tapF = at * fps;
  const tapping = (what: AppState['tap']) => app.tap === what;
  const typed = app.typing ? Math.floor(interpolate(f, [3, 3 + 1.6 * (app.text?.length ?? 0)], [0, app.text?.length ?? 0], clamp)) : (app.text?.length ?? 0);
  const text = (app.text ?? '').slice(0, typed);
  const caret = app.typing && Math.floor(f / 8) % 2 === 0 ? '|' : '';
  const after = (delay = 8) => spring({ frame: f - tapF - delay, fps, config: { damping: 14 } });

  const button = (label: string, what: AppState['tap'], solid = true, icon = '') => (
    <div style={{ position: 'relative', marginTop: 12, minHeight: 56, borderRadius: 28, background: solid ? INDIGO : '#efedfb', color: solid ? '#fff' : INDIGO, fontSize: 20, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '0 12px', transform: `scale(${pressed(tapping(what), f, fps, at)})` }}>
      {icon && <span>{icon}</span>}
      {label}
      <Tap on={tapping(what)} f={f} fps={fps} at={at} />
    </div>
  );
  const field = (label: string, value: string, active = false) => (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontSize: 17, color: GREY, marginBottom: 6 }}>{label}</div>
      <div style={{ height: 50, borderRadius: 12, border: `2px solid ${active ? INDIGO : '#dedce8'}`, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 22, color: INK2, whiteSpace: 'nowrap', overflow: 'hidden' }}>
        {value}
        {active && <span style={{ color: INDIGO }}>{caret}</span>}
      </div>
    </div>
  );
  const toast = (msg: string) => {
    const k = after(6);
    return (
      <div style={{ position: 'absolute', left: 30, right: 30, bottom: 40, padding: '14px 18px', borderRadius: 16, background: '#1f9d61', color: '#fff', fontSize: 20, fontWeight: 700, textAlign: 'center', opacity: k, transform: `translateY(${40 * (1 - k)}px)` }}>
        ✓ {msg}
      </div>
    );
  };

  const words = app.words ?? [];
  const deck = app.deck ?? 'Voyage à Londres';
  const chat = app.screen === 'chat';
  const header =
    app.screen === 'picture' ? 'Nouvelle carte'
    : app.screen === 'share' ? `Partager « ${deck} »`
    : app.screen === 'pdf' ? `${deck}.pdf`
    : app.screen === 'import' ? 'Importer'
    : app.screen === 'decks' ? 'Mes paquets'
    : chat ? (app.text ?? 'Voky')
    : '';

  let body: React.ReactNode = null;

  if (app.screen === 'picture') {
    // the card editor: word, translation, and the picture row (Prendre une photo / Galerie / Chercher sur Google Images)
    const k = app.picture ? (app.tap === 'useImage' ? after(4) : 1) : 0;
    body = (
      <>
        {field('Mot (Anglais)', text, !!app.typing)}
        {field('Traduction (Français)', app.translation ?? '')}
        <div style={{ marginTop: 16, fontSize: 17, color: GREY }}>Image (facultative)</div>
        {app.picture && (
          <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center', opacity: k, transform: `scale(${0.6 + 0.4 * k})` }}>
            <Pic src={app.picture} size={230} radius={18} />
          </div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {[
            ['📷', 'Prendre une photo', undefined],
            ['🖼', 'Galerie', undefined],
            ['🔍', 'Chercher sur Google Images', 'google'],
            ...(app.picture ? [['✕', 'Retirer', undefined]] : []),
          ].map(([icon, label, what]) => (
            <div key={label} style={{ position: 'relative', padding: '8px 14px', borderRadius: 14, background: what && !app.picture ? '#e4e0fb' : '#efedfb', color: INDIGO, fontSize: 17, fontWeight: 700, border: what && !app.picture ? `2px solid ${INDIGO}` : '2px solid transparent', transform: `scale(${pressed(tapping(what as AppState['tap']), f, fps, at)})` }}>
              {icon} {label}
              <Tap on={!!what && tapping(what as AppState['tap'])} f={f} fps={fps} at={at} />
            </div>
          ))}
        </div>
      </>
    );
  } else if (app.screen === 'images') {
    // Google Images inside the app (redrawn): the search field, the hint, a grid; a tap → "Utiliser cette image"
    const grid = app.grid ?? [];
    const picked = app.picked;
    const panelK = picked !== undefined ? (app.tap === 'pick' ? after(6) : 1) : 0;
    body = (
      <>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ flex: 1, height: 50, borderRadius: 25, background: '#fff', border: '2px solid #dedce8', display: 'flex', alignItems: 'center', padding: '0 18px', fontSize: 22, color: INK2 }}>
            🔍&nbsp;{text}
            <span style={{ color: INDIGO }}>{caret}</span>
          </div>
        </div>
        <div style={{ marginTop: 10, fontSize: 16, color: GREY }}>Touchez une image pour l’utiliser pour ce mot.</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
          {grid.slice(0, 6).map((src, i) => {
            const appear = interpolate(f, [2 + 3 * i, 9 + 3 * i], [0, 1], clamp);
            const sel = picked === i;
            return (
              <div key={i} style={{ position: 'relative', height: 150, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(40,30,90,0.08)', outline: sel && panelK > 0.3 ? `4px solid ${INDIGO}` : undefined, opacity: appear, transform: `scale(${(0.85 + 0.15 * appear) * pressed(sel && tapping('pick'), f, fps, at)})` }}>
                <Pic src={src} size={128} />
                <Tap on={sel && tapping('pick')} f={f} fps={fps} at={at} />
              </div>
            );
          })}
        </div>
        {picked !== undefined && (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: '#fff', borderRadius: '22px 22px 0 0', padding: '16px 18px 10px', boxShadow: '0 -8px 24px rgba(40,30,90,0.16)', transform: `translateY(${260 * (1 - panelK)}px)` }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Pic src={grid[picked]} size={74} />
              <div style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap' }}>
                {button('Utiliser cette image', 'useImage')}
                <div style={{ textAlign: 'center', marginTop: 8, fontSize: 16, color: INDIGO, fontWeight: 600 }}>En choisir une autre</div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  } else if (app.screen === 'share') {
    // Partager « deck »: send as a WordNest file / PDF / CSV, then save on this phone
    body = (
      <>
        <div style={{ fontSize: 17, color: GREY, lineHeight: 1.4 }}>Envoyez le paquet à un ami sous forme de fichier WordNest — sans compte. Il l’ouvre depuis Importer.</div>
        {button('Envoyer en fichier WordNest', undefined, false, '📦')}
        {button('Partager en PDF', 'pdf', app.tap === 'pdf', '📄')}
        {button('Exporter en CSV', 'csv', app.tap === 'csv', '📊')}
        <div style={{ marginTop: 22, fontSize: 19, fontWeight: 700, color: INK2 }}>Enregistrer sur ce téléphone</div>
        <div style={{ fontSize: 16, color: GREY, marginTop: 4 }}>Gardez une copie dans le dossier de votre choix, par exemple Téléchargements.</div>
      </>
    );
  } else if (app.screen === 'pdf') {
    // the exported PDF: title, language pair, a table of words with their pictures, "Créé avec WordNest"
    body = (
      <div style={{ background: '#fff', borderRadius: 6, boxShadow: '0 4px 16px rgba(40,30,90,0.15)', padding: '18px 16px', minHeight: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Img src={staticFile('brand/icon.png')} style={{ width: 34, height: 34, borderRadius: 8 }} />
          <div style={{ fontSize: 24, fontWeight: 800, color: INK2 }}>{deck}</div>
        </div>
        <div style={{ fontSize: 14, color: GREY, marginTop: 4 }}>Anglais → Français · {app.count ?? words.length} cartes</div>
        <div style={{ display: 'flex', fontSize: 13, color: GREY, fontWeight: 700, marginTop: 12, paddingBottom: 6, borderBottom: '2px solid #ece9f6' }}>
          <span style={{ width: 62 }} />
          <span style={{ flex: 1 }}>Mot</span>
          <span style={{ flex: 1 }}>Traduction</span>
        </div>
        {words.slice(0, 6).map(([en, fr, pic], i) => {
          const appear = interpolate(f, [4 + 4 * i, 10 + 4 * i], [0, 1], clamp);
          return (
            <div key={en} style={{ display: 'flex', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid #f0eef7', opacity: appear }}>
              <span style={{ width: 62 }}>{pic && <Pic src={pic} size={50} radius={8} />}</span>
              <span style={{ flex: 1, fontSize: 20, fontWeight: 700, color: INK2 }}>{en}</span>
              <span style={{ flex: 1, fontSize: 18, color: GREY }}>{fr}</span>
            </div>
          );
        })}
        <div style={{ marginTop: 14, fontSize: 13, color: GREY, textAlign: 'center', lineHeight: 1.4 }}>
          <b style={{ color: INDIGO }}>Créé avec WordNest</b>
          <br />
          Apprenez ces mots avec des cartes et la répétition espacée — gratuit sur Google Play
        </div>
      </div>
    );
  } else if (app.screen === 'import') {
    // Importer: the chosen CSV, the preview, "N mots prêts à importer", Nouveau paquet, Importer
    const n = app.count ?? words.length;
    body = (
      <>
        <div style={{ fontSize: 18, color: INK2 }}>Fichier : <b>{app.file ?? 'paquet.csv'}</b></div>
        <div style={{ marginTop: 12, fontSize: 17, fontWeight: 700, color: GREY }}>Aperçu</div>
        <div style={{ marginTop: 6, background: '#fff', borderRadius: 14, padding: '4px 14px', boxShadow: '0 2px 8px rgba(40,30,90,0.07)' }}>
          {words.slice(0, 4).map(([en, fr]) => (
            <div key={en} style={{ padding: '8px 0', borderBottom: '1px solid #f0eef7', fontSize: 19, whiteSpace: 'nowrap', overflow: 'hidden' }}>
              <b style={{ color: INK2 }}>{en}</b>
              <span style={{ color: GREY }}> · {fr}</span>
            </div>
          ))}
          <div style={{ padding: '8px 0', fontSize: 16, color: GREY }}>…</div>
        </div>
        <div style={{ marginTop: 12, fontSize: 19, fontWeight: 700, color: '#1f9d61' }}>✓ {n} mots prêts à importer</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <span style={{ padding: '6px 14px', borderRadius: 14, background: INDIGO, color: '#fff', fontSize: 17, fontWeight: 700 }}>✓ Nouveau paquet</span>
        </div>
        {field('Nom du paquet', deck)}
        {button(app.saved ? 'Import…' : 'Importer', 'import')}
      </>
    );
  } else if (app.screen === 'decks') {
    // Mes paquets: the list, the new deck popping in at the top
    const list = app.decks ?? [];
    body = (
      <>
        {list.map((d, i) => {
          const k = d.fresh ? spring({ frame: f - tapF - 4, fps, config: { damping: 11 } }) : 1;
          return (
            <div key={d.name} style={{ marginTop: 10, background: '#fff', borderRadius: 16, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: d.fresh ? `0 0 0 3px ${INDIGO}, 0 6px 16px rgba(91,76,230,0.25)` : '0 2px 8px rgba(40,30,90,0.07)', opacity: k, transform: `scale(${0.7 + 0.3 * k})`, transformOrigin: 'center' }}>
              <div style={{ width: 14, alignSelf: 'stretch', borderRadius: 7, background: ['#5b4ce6', '#f97316', '#10b981', '#eab308'][i % 4] }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 21, fontWeight: 700, color: INK2, whiteSpace: 'nowrap', overflow: 'hidden' }}>{d.name}</div>
                <div style={{ fontSize: 16, color: GREY }}>Anglais → Français · {d.count} cartes</div>
              </div>
              {d.fresh && <span style={{ fontSize: 15, fontWeight: 700, color: '#fff', background: '#1f9d61', borderRadius: 10, padding: '3px 10px' }}>{d.count} nouv.</span>}
            </div>
          );
        })}
      </>
    );
  } else if (chat) {
    // a plain messaging app (no brand): bubbles, the shared file as an attachment
    const msgs = app.messages ?? [];
    body = (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {msgs.map((m, i) => {
          const k = m.arrive ? spring({ frame: f - tapF - 4 - 8 * i, fps, config: { damping: 13 } }) : 1;
          return (
            <div key={i} style={{ alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '82%', opacity: k, transform: `translateY(${20 * (1 - k)}px) scale(${0.85 + 0.15 * k})`, transformOrigin: m.me ? 'right' : 'left' }}>
              {m.from && !m.me && <div style={{ fontSize: 14, color: GREY, margin: '0 0 3px 8px', fontWeight: 700 }}>{m.from}</div>}
              <div style={{ position: 'relative', background: m.me ? '#dcd7ff' : '#fff', borderRadius: 18, padding: m.file ? 10 : '10px 16px', boxShadow: '0 2px 6px rgba(40,30,90,0.08)', fontSize: 20, color: INK2 }}>
                {m.file ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.7)', borderRadius: 12, padding: '10px 12px', transform: `scale(${pressed(tapping('file') && !!m.file, f, fps, at)})` }}>
                    <span style={{ fontSize: 34 }}>{m.file.endsWith('.pdf') ? '📄' : '📊'}</span>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, whiteSpace: 'nowrap' }}>{m.file}</div>
                      <div style={{ fontSize: 14, color: GREY }}>{m.file.endsWith('.pdf') ? 'Document PDF' : 'Fichier CSV'}</div>
                    </div>
                    <Tap on={tapping('file')} f={f} fps={fps} at={at} />
                  </div>
                ) : (
                  m.text
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: chat ? '#ece8f6' : app.screen === 'pdf' ? '#d9d6e2' : '#f6f5fb', fontFamily: FONT }}>
      <div style={{ position: 'absolute', top: 14, left: 30, fontSize: 20, color: INK2, fontWeight: 600 }}>{time}</div>
      <div style={{ position: 'absolute', top: 14, right: 28, fontSize: 18, color: INK2 }}>▂▄▆ ▮</div>
      <div style={{ position: 'absolute', top: 54, left: 0, right: 0, height: 64, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', borderBottom: '1px solid #e6e4ef', fontSize: 23, fontWeight: 700, color: INK2, whiteSpace: 'nowrap', overflow: 'hidden', background: chat ? '#fff' : undefined }}>
        <span style={{ fontSize: 26 }}>{app.screen === 'images' ? '✕' : '←'}</span>
        {chat && <span style={{ width: 40, height: 40, borderRadius: 20, background: '#c4b5fd', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{app.avatar ?? '🐦'}</span>}
        {app.screen === 'images' ? <span style={{ fontWeight: 600 }}>Google Images</span> : header}
      </div>
      <div style={{ position: 'absolute', top: 124, left: 20, right: 20, bottom: 20, overflow: 'hidden' }}>{body}</div>
      {app.saved && toast(app.saved)}
    </div>
  );
};
