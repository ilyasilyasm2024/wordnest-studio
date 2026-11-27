// App trailer: the headline on top, Nesty & Wordy reacting to each feature, the app's French
// screens playing in a phone. Two layouts: "reel" (1080×1920, birds on the left, phone on the right)
// and "wide" (1920×1080 for YouTube, phone in the middle, Nesty left, Wordy right). Silent; the
// screens are emulator recordings in public/trailer/reel/ (git-ignored, made from the app repo).
import React, { createContext, useContext } from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Bird } from './characters/Bird';
import { BirdName, Mood } from './characters/palette';

const FPS = 30;
const FADE = 12;
const INK = '#1E1B4B';
const INDIGO = '#4F46E5';
const FONT = '"Noto Sans", "Noto Color Emoji", sans-serif';

type Spot = { x: number; y: number; size: number; flip: boolean };
type Layout = {
  phone: { x: number; y: number; w: number; bezel: number; radius: number };
  title: { top: number; size: number; side: number };
  nesty: Spot;
  wordy: Spot;
  bubble: number;
  card: { top: number; icon: number; name: number; sub: number; badge: number; nesty: Spot; wordy: Spot };
};

const LAYOUTS: Record<'reel' | 'wide', Layout> = {
  reel: {
    phone: { x: 452, y: 520, w: 600, bezel: 20, radius: 72 },
    title: { top: 140, size: 96, side: 50 },
    nesty: { x: 10, y: 760, size: 430, flip: true },
    wordy: { x: 20, y: 1260, size: 410, flip: true },
    bubble: 40,
    card: { top: 260, icon: 260, name: 130, sub: 54, badge: 150, nesty: { x: 70, y: 1300, size: 440, flip: true }, wordy: { x: 570, y: 1320, size: 420, flip: false } },
  },
  wide: {
    phone: { x: 725, y: 190, w: 470, bezel: 16, radius: 58 },
    title: { top: 40, size: 84, side: 60 },
    nesty: { x: 150, y: 380, size: 560, flip: true },
    wordy: { x: 1220, y: 400, size: 540, flip: false },
    bubble: 48,
    card: { top: 130, icon: 230, name: 120, sub: 52, badge: 130, nesty: { x: 30, y: 500, size: 500, flip: true }, wordy: { x: 1400, y: 510, size: 490, flip: false } },
  },
};

const LayoutContext = createContext<Layout>(LAYOUTS.reel);
const useLayout = () => useContext(LayoutContext);

type Pose = { mood: Mood; say?: string; point?: boolean; flap?: boolean; wave?: boolean };
type Shot = {
  clip: string;
  from: number;
  to: number;
  speed: number;
  title: string;
  accent: string;
  top: string;
  bottom: string;
  nesty: Pose;
  wordy: Pose;
};

const SHOTS: Shot[] = [
  { clip: 'c1-flash.mp4', from: 0.3, to: 7.6, speed: 1, title: 'Des cartes avec des images', accent: 'avec des images', top: '#EEF2FF', bottom: '#C7D2FE',
    nesty: { mood: 'happy', say: 'Regarde !', point: true }, wordy: { mood: 'shocked', say: 'Un chat !' } },
  { clip: 'c2-qcm.mp4', from: 0.6, to: 6.4, speed: 1, title: 'Testez-vous en QCM', accent: 'QCM', top: '#DCFCE7', bottom: '#BBF7D0',
    nesty: { mood: 'neutral', point: true }, wordy: { mood: 'think', say: 'Hello… Bonjour !' } },
  { clip: 'c3-write.mp4', from: 0.6, to: 8.4, speed: 1, title: 'Écrivez les mots', accent: 'Écrivez', top: '#E0F2FE', bottom: '#BAE6FD',
    nesty: { mood: 'happy', say: 'Bravo !' }, wordy: { mood: 'happy', say: 'H-E-Y !' } },
  { clip: 'c4-match.mp4', from: 0.4, to: 9, speed: 1.2, title: 'Associez les paires', accent: 'paires', top: '#FCE7F3', bottom: '#FBCFE8',
    nesty: { mood: 'laugh' }, wordy: { mood: 'laugh', say: 'Trop facile !', flap: true } },
  { clip: 'c5-ai.mp4', from: 0.5, to: 17, speed: 1.8, title: 'L’IA traduit pour vous', accent: 'L’IA', top: '#EDE9FE', bottom: '#DDD6FE',
    nesty: { mood: 'happy', say: 'Magique !', point: true }, wordy: { mood: 'shocked', say: 'Le concombre ?!' } },
  { clip: 'notif.mp4', from: 2.5, to: 15, speed: 1.5, title: 'Un mot qui arrive tout seul', accent: 'tout seul', top: '#FFEDD5', bottom: '#FED7AA',
    nesty: { mood: 'neutral', point: true }, wordy: { mood: 'happy', say: 'Bread… le pain !', flap: true } },
  { clip: 'c7-home.mp4', from: 0.8, to: 10.6, speed: 1.3, title: 'Suivez vos progrès', accent: 'progrès', top: '#CCFBF1', bottom: '#99F6E4',
    nesty: { mood: 'happy', say: 'Objectif atteint !' }, wordy: { mood: 'laugh', flap: true } },
];

const INTRO = 80;
const OUTRO = 100;
const shotFrames = (s: Shot) => Math.round(((s.to - s.from) / s.speed) * FPS);
export const REEL_FRAMES = INTRO + SHOTS.reduce((n, s) => n + shotFrames(s) - FADE, 0) + OUTRO - FADE;

const fadeInOut = (frame: number, length: number) =>
  interpolate(frame, [0, FADE, length - FADE, length], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** A bird that breathes, blinks and pops in; a speech bubble above when it talks. */
const Actor: React.FC<{ name: BirdName; pose: Pose; spot: Spot; delay: number }> = ({ name, pose, spot, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const layout = useLayout();
  const { x, y, size, flip } = spot;
  const pop = spring({ frame: frame - delay, fps, config: { damping: 12 } });
  const bob = Math.sin((frame + delay * 3) / 9) * 6;
  const blink = (frame + delay * 7) % 80 < 4 ? 1 : 0;
  const flap = pose.flap ? (Math.sin(frame / 3) + 1) / 2 : 0;
  const wave = pose.wave ? (Math.sin(frame / 4) + 1) / 2 : 0;
  const talking = pose.say && frame > delay + 8 && frame < delay + 50;
  const mouth = talking ? Math.abs(Math.sin(frame / 2.5)) * 0.8 : 0;
  const bubble = spring({ frame: frame - delay - 6, fps, config: { damping: 14 } });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, transform: `scale(${pop})`, transformOrigin: '50% 100%' }}>
      {pose.say && (
        <div
          style={{
            position: 'absolute', left: size * 0.04, right: size * 0.04, top: -size * 0.16, transform: `scale(${bubble})`,
            transformOrigin: '50% 100%', background: '#fff', color: INK, borderRadius: 34, padding: '14px 18px',
            fontFamily: FONT, fontWeight: 900, fontSize: layout.bubble, textAlign: 'center', lineHeight: 1.1,
            boxShadow: '0 10px 24px rgba(30,27,75,.18)',
          }}
        >
          {pose.say}
        </div>
      )}
      <Bird name={name} mood={pose.mood} mouth={mouth} blink={blink} bob={bob} flap={flap} wave={wave} point={pose.point ? 1 : 0} size={size} flip={flip} />
    </div>
  );
};

const Headline: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const { title } = useLayout();
  const [before, after] = text.split(accent);
  return (
    <div style={{ position: 'absolute', top: title.top, left: title.side, right: title.side, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: title.size, lineHeight: 1.04, letterSpacing: -1, color: INK }}>
      {before}
      <span style={{ color: INDIGO }}>{accent}</span>
      {after}
    </div>
  );
};

const Phone: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { phone } = useLayout();
  const w = phone.w - 2 * phone.bezel;
  const h = Math.round((w * 16) / 9);
  return (
    <div style={{ position: 'absolute', left: phone.x, top: phone.y, width: phone.w, height: h + 2 * phone.bezel, borderRadius: phone.radius, background: '#0F172A', boxShadow: '0 40px 80px rgba(30,27,75,.35)' }}>
      <div style={{ position: 'absolute', left: phone.bezel, top: phone.bezel, width: w, height: h, borderRadius: phone.radius - phone.bezel, overflow: 'hidden', background: '#fff' }}>
        {children}
      </div>
    </div>
  );
};

const ShotScene: React.FC<{ shot: Shot; length: number }> = ({ shot, length }) => {
  const frame = useCurrentFrame();
  const layout = useLayout();
  return (
    <AbsoluteFill style={{ opacity: fadeInOut(frame, length), background: `linear-gradient(180deg, ${shot.top}, ${shot.bottom})` }}>
      <Headline text={shot.title} accent={shot.accent} />
      <Phone>
        <OffthreadVideo
          src={staticFile(`trailer/reel/${shot.clip}`)}
          startFrom={Math.round(shot.from * FPS)}
          endAt={Math.round(shot.to * FPS)}
          playbackRate={shot.speed}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
        />
      </Phone>
      <Actor name="nesty" pose={shot.nesty} spot={layout.nesty} delay={4} />
      <Actor name="wordy" pose={shot.wordy} spot={layout.wordy} delay={16} />
    </AbsoluteFill>
  );
};

const Card: React.FC<{ subtitle: string; length: number; badge?: boolean }> = ({ subtitle, length, badge }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { card } = useLayout();
  const pop = spring({ frame, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ opacity: fadeInOut(frame, length), background: 'linear-gradient(180deg, #4F46E5, #1E1B4B)', fontFamily: FONT, color: '#fff' }}>
      <div style={{ position: 'absolute', top: card.top, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${pop})` }}>
        <Img src={staticFile('brand/icon.png')} style={{ width: card.icon, height: card.icon, borderRadius: card.icon * 0.23, boxShadow: '0 30px 60px rgba(0,0,0,.35)' }} />
        <div style={{ marginTop: 36, fontSize: card.name, fontWeight: 900, letterSpacing: -2 }}>WordNest</div>
        <div style={{ marginTop: 12, fontSize: card.sub, fontWeight: 800, color: '#C7D2FE', textAlign: 'center', padding: '0 80px', lineHeight: 1.2 }}>{subtitle}</div>
        {badge && <Img src={staticFile('brand/gp-badge-fr.png')} style={{ marginTop: 44, height: card.badge }} />}
      </div>
      <Actor name="nesty" pose={{ mood: 'happy', wave: true }} spot={card.nesty} delay={6} />
      <Actor name="wordy" pose={{ mood: 'laugh', wave: true }} spot={card.wordy} delay={14} />
    </AbsoluteFill>
  );
};

export const ReelTrailer: React.FC<{ layout?: 'reel' | 'wide' }> = ({ layout = 'reel' }) => {
  let at = 0;
  const seqs: React.ReactNode[] = [];
  seqs.push(
    <Sequence key="intro" from={0} durationInFrames={INTRO}>
      <Card subtitle="Apprenez l’anglais avec des images" length={INTRO} />
    </Sequence>,
  );
  at = INTRO - FADE;
  SHOTS.forEach((shot, i) => {
    const length = shotFrames(shot);
    seqs.push(
      <Sequence key={i} from={at} durationInFrames={length}>
        <ShotScene shot={shot} length={length} />
      </Sequence>,
    );
    at += length - FADE;
  });
  seqs.push(
    <Sequence key="outro" from={at} durationInFrames={OUTRO}>
      <Card subtitle="Gratuit sur Google Play" length={OUTRO} badge />
    </Sequence>,
  );
  return (
    <LayoutContext.Provider value={LAYOUTS[layout]}>
      <AbsoluteFill style={{ background: INK }}>{seqs}</AbsoluteFill>
    </LayoutContext.Provider>
  );
};
