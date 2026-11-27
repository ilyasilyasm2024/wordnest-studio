// Shape of public/audio/<id>/timeline.json (written by tools/voices.py from episodes/<id>.json).
import type { BirdName, Mood } from './characters/palette';

/** `tr`: the translation line, in the viewer's language. `image`: a picture of public/gallery/<image>.png (docs/IMAGES.md); `emoji` only for gag cards. */
export type Card = { en: string; tr: string; image?: string; emoji?: string; gag?: boolean };

export const SCENES = ['studio', 'sky', 'park', 'city', 'airport', 'night', 'classroom', 'hotel'] as const;
export type SceneName = (typeof SCENES)[number];
export const TRANSITIONS = ['fade', 'wipe', 'iris', 'flash', 'cut'] as const;
export type Transition = (typeof TRANSITIONS)[number];
export const ACTIONS = ['jump', 'hop', 'spin', 'shake', 'nod', 'tilt', 'shiver', 'dance', 'faint', 'flap'] as const;
export type Action = (typeof ACTIONS)[number];
export const ENTRANCES = ['slide', 'fly', 'drop', 'pop'] as const;
export type Entrance = (typeof ENTRANCES)[number];
export const EXITS = ['slide', 'fly', 'pop'] as const;
export type Exit = (typeof EXITS)[number];
export const CAMERAS = ['wide', 'zoom', 'close', 'punch', 'shake'] as const;
export type Camera = (typeof CAMERAS)[number];
export const FXS = ['confetti', 'hearts', 'stars', 'rain', 'sparkles'] as const;
export type Fx = (typeof FXS)[number];
export const SFXS = ['dun', 'whoosh', 'boing', 'pop', 'ding', 'fail', 'flap', 'zip', 'tap', 'notif'] as const;
export type Sfx = (typeof SFXS)[number];
/** A named spot on the branch or an x in px (0 … 1080). */
export type Pos = 'left' | 'center' | 'right' | 'far-left' | 'far-right' | number;

export type Shot = {
  speaker: BirdName;
  text: string;
  moods?: Partial<Record<BirdName, Mood>>;
  hook?: string;
  card?: Card;
  /** Landscape explainer: the feature title at the top left (stays until another shot changes it). */
  title?: string;
  /** Landscape explainer: what the phone shows (stays until changed): a short screen recording that
   * plays from its start (public/<video>; pad its last frame so it holds) or an image (public/<image>). */
  screen?: { video?: string; image?: string };
  /** Trailers: a phone in the middle showing a screen of the app (public/<image>). */
  phone?: { image: string };
  /** Trailers: a WordNest word notification sliding in at the top, like the real one (💡 title, text under it). */
  notif?: { title: string; text: string };
  /** AI shorts (timeline "holds"): a redrawn WordNest screen in the big phone (src/stage/phone.tsx → AppState). */
  app?: import('./stage/phone').AppState;
  /** Notification shorts (timeline "holds"): keep the big phone on screen without a new notification. */
  showPhone?: boolean;
  /** Notification shorts: the time on the phone's lock screen, e.g. "8:15" (stays until changed). */
  clock?: string;
  /** Notification shorts: airplane mode on the phone (stays until changed). */
  offline?: boolean;
  say_en?: string;
  /** Sounds at the shot start, at the end of the line, at the cue (when the others react). */
  sfx?: Sfx | Sfx[];
  sfxEnd?: Sfx | Sfx[];
  sfxCue?: Sfx | Sfx[];
  /** When the other birds react: a word of the line, or seconds after the line starts (default: after the line). */
  at?: string | number;
  /** Seconds the shot holds after the cue so the reaction can be seen (default 0.6 when someone reacts). */
  beat?: number;
  /** Seconds of silence before the line. */
  pause?: number;
  /** Cut the previous line short: after this word of it, or this many seconds before its end. */
  interrupt?: string | number;
  /** Voice settings for this line only, e.g. { "style": "excited", "rate": "+15%" }. */
  voice?: Record<string, string | number>;
  wave?: BirdName;
  point?: BirdName;
  /** Birds that come on stage: a name (slides in), a list, or { bird: style }. */
  enter?: BirdName | BirdName[] | Partial<Record<BirdName, Entrance>>;
  /** Birds that leave at the end of their line. */
  exit?: BirdName | BirdName[] | Partial<Record<BirdName, Exit>>;
  /** Move birds (they hop over); stays until changed. */
  pos?: Partial<Record<BirdName, Pos>>;
  act?: Partial<Record<BirdName, Action>>;
  react?: Partial<Record<BirdName, string>>;
  /** Background from this shot on (stays until changed). */
  scene?: SceneName;
  transition?: Transition;
  camera?: Camera;
  /** Who the camera frames (default: the speaker). */
  focus?: BirdName;
  fx?: Fx;
  /** Dialogue videos: the French translation of an English line, shown under it. */
  tr?: string;
  /** Dialogue videos: the part's pill at the top left, the chalk text on the blackboard (both stay until changed). */
  chapter?: string;
  board?: string;
  /** Dialogue videos: a big title over the scene for this shot ("\n" starts a smaller second line). */
  banner?: string;
  /** Dialogue videos: a quiz question with 3 answers; `pick` marks a wrong pick in red, `reveal` shows the right one in green. */
  quiz?: { q: string; tr?: string; options: string[]; answer: number; pick?: number; reveal?: boolean; n?: number };
  /** Dialogue videos: a countdown ring of this many seconds after the line (give the shot the same `beat`). */
  countdown?: number;
  end?: boolean;
  endText?: { line: string; badge?: string; pill?: string; cta: string };
  timing: {
    start: number;
    lineAt: number;
    lineEnd: number;
    /** When the listeners react. */
    cue: number;
    /** [start, end] of each space-separated word of `text`. */
    words: [number, number][];
    enAt?: number;
    enEnd?: number;
    stop: number;
  };
};

export type Timeline = {
  id: string;
  title: string;
  /** Language of the texts ("de", "fr", "ar"…); "ar" lays the texts out right to left. */
  lang?: string;
  badge: string;
  cast: BirdName[];
  /** Starting background (default "studio"). */
  scene?: SceneName;
  /** Sounds made by the motion itself (landings, flaps, pops…), default true. */
  autoSfx?: boolean;
  /** Ads: the WordNest logo and name stay at the top left from the first frame (landscape explainer). */
  logo?: boolean;
  /** "landscape": the 1920×1080 app explainer (src/Explainer.tsx) instead of a vertical episode. */
  format?: 'landscape' | 'portrait' | 'dialogue';
  /** Sound effects: Kenney's CC0 recordings for some of them (default, public/audio/sfx-kenney/) or "synth" only. */
  sound?: 'kenney' | 'synth';
  /** Music in mix.wav: the kids-show loop (default, "marimba") or the old "plucks". */
  music?: 'marimba' | 'plucks';
  /** Cartoon effects drawn from the staging (default on, false to turn off): speed lines, ?!, dizzy stars, sweat drops, ha-ha (src/stage/comic.tsx). */
  comic?: boolean;
  /** Notification shorts: this bird holds a phone in every shot; each `notif` arrives on it, shown in
   * close-up (src/stage/phone.tsx) with the earlier ones piled under it, instead of the top banner. */
  holds?: BirdName;
  /** Starting spots of the cast. */
  pos?: Partial<Record<BirdName, Pos>>;
  names: Partial<Record<BirdName, string>>;
  fps: number;
  duration: number;
  frames: number;
  mouth: Partial<Record<BirdName, number[]>>;
  shots: Shot[];
};
