// A vertical (1080×1920) "Nesty & Wordy" episode. Timing and audio come from timeline.json; the
// staging (scene, camera, who stands where, actions, reactions, effects) from the script fields
// documented in docs/SCRIPT-FORMAT.md.
import React, { useMemo } from 'react';
import { AbsoluteFill, Html5Audio, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bird } from './characters/Bird';
import { BIRDS, BirdName, UI } from './characters/palette';
import { ComicFx, FocusLines } from './stage/comic';
import { Effect, Reaction } from './stage/effects';
import { motion } from './stage/motion';
import { dart, wobble } from './stage/organic';
import { SCENE } from './stage/scenes';
import { BigPhone, Notif } from './stage/phone';
import { soundEvents, Sounds } from './stage/sound';
import { birdClock, buildStage, ShotStage } from './stage/stage';
import { Camera, Shot, Timeline } from './types';

export type EpisodeProps = { id: string; timeline?: Timeline };

const FONT = '"Noto Sans", "Noto Sans Arabic", "Noto Color Emoji", sans-serif';
/** Top of the branch: the birds' feet. */
const FLOOR = 1432;
/** Where the feet are in the bird's 600×600 box. */
const FEET = 0.743;
const centerY = (size: number) => FLOOR - (FEET - 0.5) * size;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const shotAt = (shots: Shot[], t: number) => shots.find((s) => t < s.timing.stop) ?? shots[shots.length - 1];

const Speaker: React.FC = () => (
  <svg width={80} height={80} viewBox="0 0 80 80" style={{ position: 'absolute', right: 40, top: 40 }}>
    <circle cx={40} cy={40} r={40} fill={UI.speakerBg} />
    <rect x={20} y={30} width={12} height={20} fill={UI.brand} />
    <polygon points="32,30 48,18 48,62 32,50" fill={UI.brand} />
    <path d="M54 30 Q62 40 54 50" stroke={UI.brand} strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);

export const Episode: React.FC<EpisodeProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useMemo(() => (timeline ? buildStage(timeline) : []), [timeline]);
  const sounds = useMemo(() => (timeline ? soundEvents(timeline, stage, fps) : []), [timeline, stage, fps]);
  if (!timeline) return null;
  const t = frame / fps;
  const { shots } = timeline;
  const sh = shotAt(shots, t);
  const idx = shots.indexOf(sh);
  const endAt = shots.find((s) => s.end)?.timing.start ?? Infinity;
  const mouthOf = (who: BirdName) => timeline.mouth[who]?.[frame] ?? 0;
  const blinkOf = (who: BirdName) => {
    for (let i = 0; i < timeline.duration / 3; i++) {
      // about one blink every 3 s, a third of them double
      const b0 = random(`${who}-${i}`) * timeline.duration;
      for (const d of random(`${who}-d-${i}`) < 0.33 ? [0, 0.22] : [0]) {
        if (t - b0 - d >= 0 && t - b0 - d < 0.16) return 1 - Math.abs((t - b0 - d) / 0.08 - 1);
      }
    }
    return 0;
  };

  return (
    <AbsoluteFill style={{ fontFamily: FONT, background: UI.bgTop, direction: timeline.lang === 'ar' ? 'rtl' : 'ltr' }}>
      <Html5Audio src={staticFile(`audio/${timeline.id}/mix.wav`)} />
      <Sounds events={sounds} pack={timeline.sound === 'synth' ? undefined : 'kenney'} />
      {t < endAt ? (
        <Scene timeline={timeline} stage={stage} sh={sh} idx={idx} t={t} frame={frame} fps={fps} mouthOf={mouthOf} blinkOf={blinkOf} />
      ) : (
        <EndScreen sh={sh} t={t} frame={frame - Math.round(endAt * fps)} fps={fps} mouth={mouthOf('nesty')} />
      )}
    </AbsoluteFill>
  );
};

type SceneProps = {
  timeline: Timeline;
  stage: ShotStage[];
  sh: Shot;
  idx: number;
  t: number;
  frame: number;
  fps: number;
  mouthOf: (w: BirdName) => number;
  blinkOf: (w: BirdName) => number;
};

type Cam = { z: number; x: number; y: number };

/** Zoom and the point it zooms on, for the camera of shot i. */
const camOf = (shots: Shot[], stage: ShotStage[], i: number): Cam => {
  const s = shots[i];
  const mode: Camera = s?.camera ?? 'wide';
  const b = stage[i]?.birds.find((o) => o.who === (s.focus ?? s.speaker));
  const x = b?.x ?? 540;
  const y = b ? centerY(b.size) - 0.1 * b.size : 1250;
  if (mode === 'zoom') return { z: 1.25, x, y };
  if (mode === 'close' || mode === 'punch') return { z: mode === 'close' ? 1.6 : 1.45, x, y };
  return { z: 1, x: 540, y: 1250 };
};

const Scene: React.FC<SceneProps> = ({ timeline, stage, sh, idx, t, frame, fps, mouthOf, blinkOf }) => {
  const { shots } = timeline;
  const st = stage[idx];
  const start = Math.round(sh.timing.start * fps);
  const f = frame - start;
  const left = Math.round(sh.timing.stop * fps) - frame;
  const card = sh.card;
  const newCard = card && (idx === 0 || JSON.stringify(shots[idx - 1].card) !== JSON.stringify(card));
  const pop = newCard ? spring({ frame: f, fps, config: { damping: 11, stiffness: 160 } }) : 1;
  const newPhone = sh.phone && (idx === 0 || shots[idx - 1].phone?.image !== sh.phone.image);
  const phonePop = newPhone ? spring({ frame: f, fps, config: { damping: 11, stiffness: 160 } }) : 1;
  const notifIn = spring({ frame: f - 2, fps, config: { damping: 14, stiffness: 140 } });
  const notifOut = interpolate(left, [0, 8], [1, 0], clamp);
  const showSub = t >= sh.timing.lineAt - 0.05 && t <= sh.timing.lineEnd + 0.3;
  const reading = sh.timing.enAt !== undefined && t >= sh.timing.enAt && t <= (sh.timing.enEnd ?? 0);

  // camera: springs from the previous shot's framing to this one
  const prev = idx ? camOf(shots, stage, idx - 1) : { z: 1, x: 540, y: 1250 };
  const next = camOf(shots, stage, idx);
  const k = spring({ frame: f, fps, config: sh.camera === 'punch' ? { damping: 14, stiffness: 300 } : { damping: 20, stiffness: 70 } });
  const cam = { z: prev.z + (next.z - prev.z) * k, x: prev.x + (next.x - prev.x) * k, y: prev.y + (next.y - prev.y) * k };
  const quake = sh.camera === 'shake' ? 22 * Math.exp(-f / 9) : 0;
  // a slow handheld drift on top, so the frame is never perfectly still
  const shakeX = quake * Math.sin(f * 2.7) + 7 * wobble('cam-x', t, 0.35);
  const shakeY = quake * Math.cos(f * 3.3) + 5 * wobble('cam-y', t, 0.3);
  const camRot = 0.35 * wobble('cam-r', t, 0.25);
  const camZ = cam.z * (1.012 + 0.008 * wobble('cam-z', t, 0.2));

  // scene change: the new background comes in over the old one
  const From = SCENE[st.prevScene];
  const To = SCENE[st.scene];
  const changing = st.scene !== st.prevScene && sh.transition !== 'cut';
  const tk = interpolate(f, [0, 12], [0, 1], clamp);
  const mode = sh.transition ?? 'fade';
  const inStyle: React.CSSProperties =
    !changing || tk >= 1
      ? {}
      : mode === 'wipe'
        ? { clipPath: `inset(0 ${100 - 100 * tk}% 0 0)` }
        : mode === 'iris'
          ? { clipPath: `circle(${120 * tk}% at 50% 60%)` }
          : mode === 'flash'
            ? { opacity: tk > 0.5 ? 1 : 0 }
            : { opacity: tk };

  // notification shorts: the held phone and its close-up
  const holder = timeline.holds;
  const bigOn = (i: number) => !!holder && !!shots[i] && (!!shots[i].notif || !!shots[i].showPhone || !!shots[i].app);
  const big = bigOn(idx);
  const kIn = big && !bigOn(idx - 1) ? spring({ frame: f, fps, config: { damping: 14, stiffness: 120 } }) : 1;
  const kOut = big && !bigOn(idx + 1) ? interpolate(left, [0, 9], [0, 1], clamp) : 1;
  const bigK = big ? Math.min(kIn, kOut) : 0;
  const stack: Notif[] = shots.slice(0, idx + 1).filter((s) => s.notif).map((s) => s.notif!).reverse();
  const lastOf = <K extends 'clock' | 'offline'>(key: K) => shots.slice(0, idx + 1).reverse().find((s) => s[key] !== undefined)?.[key];
  const buzzDeg = sh.notif && f >= 3 ? 9 * Math.exp(-(f - 3) / 7) * Math.sin(f * 2.3) : 0;

  const speakerX = st.birds.find((b) => b.who === sh.speaker)?.x ?? 540;
  const poses = st.birds.map((b) => {
    const c = birdClock(sh, b.who, fps, f);
    return { b, c, p: motion(b, sh.act?.[b.who], c) };
  });
  // the word being said now, and how long ago it started (for the subtitles and the speaker's bounce)
  const words = sh.timing.words ?? [];
  const wi = words.findIndex(([a, z], i) => t >= a && (t < z || t < (words[i + 1]?.[0] ?? z)));
  const sinceWord = wi >= 0 ? t - words[wi][0] : 99;
  // talking with the wings: a soft lift on some words (stronger on the stressed-looking ones)
  const gesture = words.reduce((g, [a], j) => {
    const u = (t - a) / 0.45;
    return u < 0 || u > 1 ? g : Math.max(g, (random(`g-${idx}-${j}`) < 0.45 ? 1 : 0.3) * Math.sin(Math.PI * u));
  }, 0);
  const lean = spring({ frame: f, fps, config: { damping: 15, stiffness: 80 } });
  const prevSpeaker = shots[idx - 1]?.speaker;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transformOrigin: `${cam.x}px ${cam.y}px`, transform: `translate(${shakeX}px, ${shakeY}px) rotate(${camRot}deg) scale(${camZ})` }}>
        {changing && tk < 1 && <From t={t} />}
        <AbsoluteFill style={inStyle}>
          <To t={t} />
        </AbsoluteFill>

        {timeline.comic !== false && sh.camera === 'punch' && <FocusLines x={next.x} y={next.y} f={f} />}

        {poses.map(({ b, p }) => {
          const h = Math.min(1, -p.dy / 500);
          return (
            <div
              key={`sh-${b.who}`}
              style={{ position: 'absolute', left: p.x - 0.27 * b.size, top: FLOOR - 14, width: 0.54 * b.size, height: 28, borderRadius: '50%', background: 'rgba(30,15,60,0.28)', opacity: (1 - h) * p.scale, transform: `scale(${1 - 0.5 * h})` }}
            />
          );
        })}

        {poses.map(({ b, c, p }) => {
          const who = b.who;
          const talk = mouthOf(who);
          // listeners keep their old face until the cue; the speaker bounces a little on each word
          const mood = who !== sh.speaker && c.a < 0 ? st.moodsBefore[who] : sh.moods?.[who];
          // a mood change is a little "take": the eyes blink over the switch and the body squashes, then stretches
          const since = who === sh.speaker ? f : c.a;
          const changed = !!sh.moods?.[who] && sh.moods[who] !== (st.moodsBefore[who] ?? 'neutral');
          const take = changed && since >= 0 ? Math.exp(-since / 5) * Math.sin(since * 0.6) : 0;
          const blinkTake = changed && since >= -2 && since <= 3 ? 1 - Math.abs(since) / 3 : 0;
          const accent = who === sh.speaker && wi >= 0 ? Math.exp(-sinceWord / 0.12) : 0;
          const nodSide = wi % 2 ? 1 : -1;
          const flip = b.x > 560;
          const watchingCard = (card || big) && who !== sh.speaker;
          const other = st.birds.filter((o) => o.who !== who).sort((u, v) => Math.abs(u.x - b.x) - Math.abs(v.x - b.x))[0];
          const target = who === sh.speaker ? (other?.x ?? 540) : speakerX;
          const dir = Math.sign(target - b.x) * 0.75;
          const breathe = 0.012 * Math.sin(t * 2.6 + who.length + 1.5 * wobble(`${who}-br`, t, 0.3));
          const speaking = who === sh.speaker;
          const leanRot = 3.5 * Math.sign(target - b.x) * (speaking ? lean : prevSpeaker === who ? 1 - lean : 0);
          const sway = 2 * wobble(`${who}-sway`, t, 0.45);
          return (
            <div
              key={who}
              style={{
                position: 'absolute',
                left: p.x - b.size / 2,
                top: centerY(b.size) - b.size / 2,
                width: b.size,
                height: b.size,
                transformOrigin: `50% ${FEET * 100}%`,
                transform: `translateY(${p.dy - 7 * accent}px) rotate(${p.rot + 2.5 * nodSide * accent + leanRot + sway}deg) scale(${p.sx * p.scale * (1 - 0.03 * talk - 0.04 * take)}, ${p.sy * p.scale * (1 + 0.05 * talk + 0.035 * accent + breathe + 0.07 * take)})`,
              }}
            >
              <Bird
                name={who}
                mood={mood}
                mouth={talk}
                blink={Math.max(blinkOf(who), blinkTake)}
                wave={sh.wave === who ? 0.55 + 0.45 * Math.sin(t * 10) : 0}
                point={sh.point === who ? 1 : 0}
                flap={Math.max(p.flap, speaking ? 0.28 * gesture : 0)}
                bob={4 * wobble(`${who}-bob`, t, 1.1) - 8 * talk}
                look={(() => {
                  const [ex, ey] = dart(`${who}-eye`, t);
                  const base: [number, number] = watchingCard ? [0, -0.9] : [flip ? -dir : dir, -0.1];
                  return [base[0] + 0.22 * ex, base[1] + 0.15 * ey];
                })()}
                size={b.size}
                flip={flip}
                phone={who === holder ? { lit: big || sh.notif ? 1 : 0, jitter: buzzDeg } : undefined}
              />
            </div>
          );
        })}

        {timeline.comic !== false &&
          poses.map(({ b, c, p }) => {
            // only a new mood gets its effect (a mood kept from the last shot does not repeat it)
            const since = b.who === sh.speaker ? f : c.a;
            const mood = sh.moods?.[b.who];
            const fresh = !!mood && mood !== (st.moodsBefore[b.who] ?? 'neutral');
            return (
              <ComicFx
                key={`comic-${b.who}`}
                x={p.x}
                floor={FLOOR}
                size={b.size}
                rot={p.rot}
                dy={p.dy}
                mood={fresh ? mood : undefined}
                since={since}
                act={sh.act?.[b.who]}
                a={c.a}
                faintAfter={c.faintAfter}
                fps={fps}
                out={b.x < 540 ? -1 : 1}
              />
            );
          })}

        {poses.map(({ b, c, p }) => {
          const emoji = sh.react?.[b.who];
          if (!emoji || c.a < 0) return null;
          const out = b.x < 540 ? -1 : 1;
          return <Reaction key={`r-${b.who}`} emoji={emoji} x={p.x + out * 0.22 * b.size} y={centerY(b.size) - 0.36 * b.size + p.dy} f={c.a} fps={fps} left={left} />;
        })}

        {sh.fx && <Effect fx={sh.fx} f={f} from={[speakerX, centerY(470) - 200]} />}
        {changing && mode === 'flash' && tk < 1 && <AbsoluteFill style={{ background: '#ffffff', opacity: 1 - Math.abs(tk * 2 - 1) }} />}
      </AbsoluteFill>

      <div style={{ position: 'absolute', left: 40, top: 70, height: 60, padding: '0 22px', borderRadius: 30, background: 'rgba(255,255,255,0.92)', color: UI.brand, fontSize: 34, fontWeight: 700, display: 'flex', alignItems: 'center' }}>
        {timeline.badge}
      </div>

      {sh.hook && (
        <div style={{ position: 'absolute', left: 70, right: 70, top: 320, textAlign: 'center', color: UI.white, fontSize: 72, fontWeight: 800, lineHeight: 1.2, WebkitTextStroke: '12px rgba(30,20,90,0.85)', paintOrder: 'stroke fill', textShadow: '0 4px 0 rgba(30,20,90,0.55), 0 8px 24px rgba(30,20,90,0.45)', opacity: interpolate(f, [0, 9], [0, 1], clamp), transform: `scale(${0.9 + 0.1 * spring({ frame: f, fps })})` }}>
          {sh.hook}
        </div>
      )}

      {sh.phone && (
        // trailers: a screen of the app in a phone frame
        <div style={{ position: 'absolute', left: 540 - 205, top: 250, width: 410, height: 900, borderRadius: 64, background: '#0b0b12', padding: 14, boxShadow: `10px 24px 40px ${UI.cardShadow}`, transform: `scale(${0.85 + 0.15 * phonePop})` }}>
          <Img src={staticFile(sh.phone.image)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', borderRadius: 50 }} />
        </div>
      )}

      {big && holder && (() => {
        const hb = poses.find(({ b }) => b.who === holder);
        const from: [number, number] = hb ? [hb.p.x + (hb.b.x > 560 ? -1 : 1) * 0.13 * hb.b.size, centerY(hb.b.size) + 0.22 * hb.b.size + hb.p.dy] : [540, 1300];
        return <BigPhone notifs={stack} arriving={!!sh.notif} f={f} fps={fps} k={bigK} from={from} time={(lastOf('clock') as string) ?? '8:00'} offline={!!lastOf('offline')} lang={timeline.lang} app={sh.app} />;
      })()}

      {sh.notif && !holder && (
        // trailers: a word notification like WordNest's (Android heads-up), sliding down at the top
        <div style={{ position: 'absolute', left: 50, right: 50, top: 150, height: 190, borderRadius: 95, background: '#3a2f30', boxShadow: '0 16px 40px rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', padding: '0 50px', gap: 36, transform: `translateY(${-420 * (1 - notifIn) - 420 * notifOut}px)` }}>
          <div style={{ width: 74, height: 74, borderRadius: 37, border: '9px solid #8b86f0', flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 58, fontWeight: 700, color: '#f5f0f0' }}>
              💡 {sh.notif.title} <span style={{ fontSize: 40, fontWeight: 400, color: '#cfc6c6' }}>· {timeline.lang === 'fr' ? 'maintenant' : 'now'}</span>
            </div>
            <div style={{ fontSize: 48, color: '#ddd4d4', marginTop: 4 }}>{sh.notif.text}</div>
          </div>
        </div>
      )}

      {card && (
        <div style={{ position: 'absolute', left: 110, top: 230, width: 860, height: 760, borderRadius: 48, background: UI.white, boxShadow: `10px 24px 40px ${UI.cardShadow}`, transform: `scale(${0.85 + 0.15 * pop})`, display: 'flex', flexDirection: 'column', alignItems: 'center', ...(card.image || card.emoji ? {} : { justifyContent: 'center', paddingBottom: 40 }) }}>
          {reading && <Speaker />}
          {card.image ? (
            <Img src={staticFile(`gallery/${card.image}.png`)} style={{ marginTop: 40, width: 320, height: 320 }} />
          ) : card.emoji ? (
            <div style={{ marginTop: 50, fontSize: 210, lineHeight: '300px', height: 300 }}>{card.emoji}</div>
          ) : null}
          <div style={{ marginTop: 20, fontSize: 120, fontWeight: 800, color: UI.brand }}>{card.en}</div>
          <div style={{ marginTop: 10, fontSize: 54, color: UI.muted }}>{card.tr}</div>
        </div>
      )}

      {showSub && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 1530, padding: '20px 40px 26px', borderRadius: 36, background: UI.subtitleBg }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: BIRDS[sh.speaker].label }}>{timeline.names[sh.speaker]}</div>
          <div style={{ fontSize: 46, color: UI.white, lineHeight: 1.3, marginTop: 6 }}>
            {sh.text.split(' ').map((w, i) => (
              // inline spans (not inline-block), so mixed Arabic / English lines keep the right order
              <span key={i} style={{ color: i === wi ? BIRDS[sh.speaker].label : UI.white, opacity: wi < 0 || i <= wi || t > sh.timing.lineEnd ? 1 : 0.55 }}>
                {i ? ' ' : ''}
                {w}
              </span>
            ))}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const EndScreen: React.FC<{ sh: Shot; t: number; frame: number; fps: number; mouth: number }> = ({ sh, t, frame, fps, mouth }) => {
  const a = spring({ frame, fps, config: { damping: 14 } });
  const et = sh.endText!;
  return (
    <AbsoluteFill style={{ alignItems: 'center', background: `linear-gradient(${UI.bgTop}, ${UI.bgBottom})` }}>
      {[[980, 160, 300], [60, 1700, 260], [540, 1050, 520]].map(([x, y, r]) => (
        <div key={x} style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
      ))}
      <Img src={staticFile('brand/icon.png')} style={{ position: 'absolute', top: 280, width: 260, height: 260, borderRadius: 56, transform: `scale(${a})` }} />
      <div style={{ position: 'absolute', top: 560, fontSize: 110, fontWeight: 800, color: UI.white, opacity: a }}>WordNest</div>
      <div style={{ position: 'absolute', top: 720, fontSize: 50, color: UI.white, opacity: 0.9 * a }}>{et.line}</div>
      <Bird name="nesty" mood="happy" mouth={mouth} wave={0.55 + 0.45 * Math.sin(t * 10)} bob={6 * Math.sin(t * 4.4)} nest size={520} style={{ position: 'absolute', top: 900, left: 280 }} />
      {et.badge ? (
        <Img src={staticFile(`brand/${et.badge}`)} style={{ position: 'absolute', top: 1420, width: 680 }} />
      ) : (
        et.pill && <div style={{ position: 'absolute', top: 1480, padding: '20px 50px', borderRadius: 50, background: UI.white, color: UI.brand, fontSize: 48, fontWeight: 700 }}>{et.pill}</div>
      )}
      <div style={{ position: 'absolute', top: 1660, fontSize: 50, color: UI.white }}>{et.cta}</div>
    </AbsoluteFill>
  );
};
