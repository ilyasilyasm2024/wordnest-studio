// Who is on stage in each shot, and where: walks through the shots once (enter / pos / exit)
// so the scene can animate each bird from its spot in the previous shot to its new one.
import type { BirdName, Mood } from '../characters/palette';
import type { Entrance, Exit, Pos, SceneName, Shot, Timeline } from '../types';

export type OnStage = {
  who: BirdName;
  /** x in the previous shot (null: enters in this shot). */
  from: number | null;
  x: number;
  size: number;
  enter?: Entrance;
  exit?: Exit;
};

export type ShotStage = {
  birds: OnStage[];
  scene: SceneName;
  prevScene: SceneName;
  /** Each bird's mood in the previous shot: listeners keep it until the cue. */
  moodsBefore: Partial<Record<BirdName, Mood>>;
};

const SPOT: Record<Exclude<Pos, number>, number> = { 'far-left': 200, left: 290, center: 540, right: 790, 'far-right': 880 };
const HOME: Partial<Record<BirdName, Pos>> = { nesty: 'left', wordy: 'right' };
export const toX = (p: Pos) => (typeof p === 'number' ? p : SPOT[p]);

const asMap = <T extends string>(v: BirdName | BirdName[] | Partial<Record<BirdName, T>> | undefined, dflt: T) => {
  if (!v) return {} as Partial<Record<BirdName, T>>;
  if (typeof v === 'string') return { [v]: dflt } as Partial<Record<BirdName, T>>;
  if (Array.isArray(v)) return Object.fromEntries(v.map((w) => [w, dflt])) as Partial<Record<BirdName, T>>;
  return v;
};

export const enterMap = (s: Shot) => asMap<Entrance>(s.enter, 'slide');
export const exitMap = (s: Shot) => asMap<Exit>(s.exit, 'slide');

export const buildStage = (tl: Timeline): ShotStage[] => {
  const xs = new Map<BirdName, number>();
  const sizes = new Map<BirdName, number>();
  for (const w of tl.cast) {
    xs.set(w, toX(tl.pos?.[w] ?? HOME[w] ?? 'center'));
    sizes.set(w, 470);
  }
  let scene: SceneName = tl.scene ?? 'studio';
  let moods: Partial<Record<BirdName, Mood>> = {};
  return tl.shots.map((s) => {
    const moodsBefore = moods;
    moods = s.moods ?? {};
    const prevScene = scene;
    scene = s.scene ?? scene;
    const before = new Map(xs);
    const enters = enterMap(s);
    const exits = exitMap(s);
    for (const w of Object.keys(enters) as BirdName[]) {
      xs.set(w, toX(s.pos?.[w] ?? HOME[w] ?? 'center'));
      sizes.set(w, tl.cast.includes(w) || HOME[w] ? 470 : 400); // Nesty and Wordy are always full size
    }
    for (const [w, p] of Object.entries(s.pos ?? {}) as [BirdName, Pos][]) if (xs.has(w)) xs.set(w, toX(p));
    const birds: OnStage[] = [...xs.entries()].map(([who, x]) => ({
      who,
      from: enters[who] ? null : (before.get(who) ?? null),
      x,
      size: sizes.get(who) ?? 470,
      enter: enters[who],
      exit: exits[who],
    }));
    for (const w of Object.keys(exits) as BirdName[]) xs.delete(w);
    return { birds, scene, prevScene, moodsBefore };
  });
};

/** Frame clock of one bird in shot `sh`, `f` frames after the shot start: the speaker acts with
 * its line, the others at the cue (after the line, or at the word in "at"). */
export const birdClock = (sh: Shot, who: BirdName, fps: number, f: number) => {
  const fr = (s: number) => Math.round(s * fps) - Math.round(sh.timing.start * fps);
  const lineEnd = fr(sh.timing.lineEnd);
  const speaking = who === sh.speaker;
  const a0 = speaking ? fr(sh.timing.lineAt) : fr(sh.timing.cue);
  return {
    f,
    fps,
    lineEnd,
    a: f - a0,
    aLen: speaking ? lineEnd - a0 : fr(sh.timing.stop) - a0,
    faintAfter: speaking ? Math.min(lineEnd - a0, 18) : 0,
  };
};
