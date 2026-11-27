// Sound effects, placed on the exact frame where things happen: the script's "sfx" / "sfxEnd" /
// "sfxCue", a pop for each new card and reaction, and (unless "autoSfx": false) the sounds of the
// motion itself, found by playing the motion forward: a tap or boing on each landing, flaps and
// whooshes for flying, zip for a spin, a sad trombone for a faint.
import React from 'react';
import { Html5Audio, Sequence, staticFile } from 'remotion';
import type { Sfx, Shot, Timeline } from '../types';
import { motion } from './motion';
import { birdClock, ShotStage } from './stage';

type Name = Sfx | 'card';
export type SoundEvent = { frame: number; name: Name; volume: number };

const asList = (v?: Sfx | Sfx[]) => (!v ? [] : typeof v === 'string' ? [v] : v);

export const soundEvents = (tl: Timeline, stage: ShotStage[], fps: number): SoundEvent[] => {
  const manual: SoundEvent[] = [];
  const auto: SoundEvent[] = [];
  tl.shots.forEach((sh: Shot, i) => {
    const start = Math.round(sh.timing.start * fps);
    const at = (s: number) => Math.round(s * fps);
    for (const n of asList(sh.sfx)) manual.push({ frame: start, name: n, volume: 0.7 });
    for (const n of asList(sh.sfxEnd)) manual.push({ frame: at(sh.timing.lineEnd), name: n, volume: 0.7 });
    for (const n of asList(sh.sfxCue)) manual.push({ frame: at(sh.timing.cue), name: n, volume: 0.7 });
    if (sh.notif) manual.push({ frame: start + 4, name: 'notif', volume: 0.7 });
    // AI shorts: the finger's tap, the proposed words popping in, the "saved" ding
    if (sh.app?.tap) {
      const tap = start + at(sh.app.tapAt ?? 0.5);
      manual.push({ frame: tap, name: 'tap', volume: 0.6 });
      if (sh.app.reveal) for (let k = 0; k < Math.min(5, sh.app.words?.length ?? 0); k++) manual.push({ frame: tap + 10 + 5 * k, name: 'pop', volume: 0.3 });
      if (sh.app.saved || (sh.app.suggestion && (sh.app.tap === 'translation' || sh.app.tap === 'examples'))) manual.push({ frame: tap + 8, name: 'ding', volume: 0.5 });
    }
    if (sh.card && (i === 0 || JSON.stringify(tl.shots[i - 1].card) !== JSON.stringify(sh.card))) manual.push({ frame: start, name: 'card', volume: 0.5 });
    for (const who of Object.keys(sh.react ?? {})) {
      const c = birdClock(sh, who as Shot['speaker'], fps, 0);
      manual.push({ frame: start - c.a + 3, name: 'pop', volume: 0.45 });
    }
    if (tl.autoSfx === false || sh.end) return;
    const len = at(sh.timing.stop) - start;
    for (const b of stage[i].birds) {
      const act = sh.act?.[b.who];
      const c0 = birdClock(sh, b.who, fps, 0);
      const actAt = start - c0.a;
      if (b.enter === 'fly') auto.push({ frame: start, name: 'flap', volume: 0.5 }, { frame: start, name: 'whoosh', volume: 0.35 });
      if (b.enter === 'drop') auto.push({ frame: start, name: 'whoosh', volume: 0.35 });
      if (b.enter === 'pop') auto.push({ frame: start, name: 'pop', volume: 0.5 });
      if (b.enter === 'slide') auto.push({ frame: start, name: 'whoosh', volume: 0.35 });
      if (b.exit === 'fly') auto.push({ frame: at(sh.timing.lineEnd), name: 'flap', volume: 0.5 }, { frame: at(sh.timing.lineEnd), name: 'whoosh', volume: 0.35 });
      if (b.exit === 'slide') auto.push({ frame: at(sh.timing.lineEnd), name: 'whoosh', volume: 0.35 });
      if (b.exit === 'pop') auto.push({ frame: at(sh.timing.lineEnd) + 3, name: 'pop', volume: 0.5 });
      if (act === 'spin') auto.push({ frame: actAt, name: 'zip', volume: 0.4 });
      if (act === 'faint') auto.push({ frame: actAt + c0.faintAfter, name: 'fail', volume: 0.45 });
      if (act === 'flap') auto.push({ frame: actAt, name: 'flap', volume: 0.45 });
      // landings: the bird was in the air and is back on the branch
      let peak = 0;
      let prev = 0;
      for (let f = 0; f < len; f++) {
        const dy = motion(b, act, birdClock(sh, b.who, fps, f)).dy;
        peak = Math.min(peak, dy);
        if (prev < -20 && dy >= -6 && dy > prev) {
          auto.push({ frame: start + f, name: peak < -300 ? 'boing' : 'tap', volume: peak < -300 ? 0.5 : 0.35 });
          peak = 0;
        }
        prev = dy;
      }
    }
  });
  // the script wins: drop an automatic sound when the same one is already there
  const near = (e: SoundEvent) => manual.some((m) => m.name === e.name && Math.abs(m.frame - e.frame) < 8);
  return [...manual, ...auto.filter((e) => !near(e))].filter((e) => e.frame >= 0);
};

export const Sounds: React.FC<{ events: SoundEvent[]; pack?: string }> = ({ events, pack }) => (
  <>
    {events.map((e, i) => (
      <Sequence key={i} from={e.frame} durationInFrames={70} layout="none">
        <Html5Audio src={staticFile(`audio/${pack ? `sfx-${pack}` : 'sfx'}/${e.name}.wav`)} volume={e.volume} />
      </Sequence>
    ))}
  </>
);
