// Colors of the cast (same values as the Python reference) and of the episode layout.
export type BirdName = 'nesty' | 'wordy' | 'voky' | 'flashy' | 'chirpy';
export type Mood = 'neutral' | 'happy' | 'laugh' | 'shocked' | 'think' | 'sleepy' | 'sad';

type BirdLook = {
  body: string;
  dark: string;
  light: string;
  shine: string;
  cheek: string;
  /** Color of the speaker's name in subtitles. */
  label: string;
  lashes?: boolean;
  bow?: string;
  glasses?: boolean;
  bolt?: boolean;
  nightcap?: boolean;
  defaultMood?: Mood;
};

const CHEEK = '#ff8caa';

export const BIRDS: Record<BirdName, BirdLook> = {
  nesty: { body: '#38bdf8', dark: '#0e84c7', light: '#7dd3fc', shine: '#e0f2fe', cheek: CHEEK, label: '#38bdf8' },
  wordy: { body: '#f472b6', dark: '#db2777', light: '#f9a8d4', shine: '#fde6f1', cheek: '#ff5a8c', label: '#f472b6', lashes: true, bow: '#be185d' },
  voky: { body: '#a78bfa', dark: '#7c3aed', light: '#c4b5fd', shine: '#ede9fe', cheek: CHEEK, label: '#a78bfa', glasses: true },
  flashy: { body: '#facc15', dark: '#ca8a04', light: '#fde047', shine: '#fef9c3', cheek: CHEEK, label: '#facc15', bolt: true },
  chirpy: { body: '#4ade80', dark: '#16a34a', light: '#86efac', shine: '#dcfce7', cheek: CHEEK, label: '#4ade80', nightcap: true, defaultMood: 'sleepy' },
};

export const INK = '#18143c';

export const UI = {
  bgTop: '#4f46e5',
  bgBottom: '#8b5cf6',
  brand: '#4f46e5',
  muted: '#64748b',
  white: '#ffffff',
  branch: '#784824',
  branchLight: '#a06838',
  leaf: '#4ade80',
  subtitleBg: 'rgba(20,12,70,0.6)',
  cardShadow: 'rgba(20,10,80,0.35)',
  speakerBg: '#eef2ff',
};
