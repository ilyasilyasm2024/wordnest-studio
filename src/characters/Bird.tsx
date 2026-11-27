// The WordNest birds as SVG, a first 1:1 port of reference/python/characters.py (same 600×600
// coordinates, same shapes). Improve the look here: every episode uses this component.
import React from 'react';
import { HeldPhone } from '../stage/phone';
import { BIRDS, BirdName, INK, Mood } from './palette';

export type BirdProps = {
  name: BirdName;
  mood?: Mood;
  /** 0 closed … 1 wide open (lip sync). */
  mouth?: number;
  /** 0 open … 1 closed. */
  blink?: number;
  /** 0 … 1: the left wing waves. */
  wave?: number;
  /** 0 … 1: the right wing points forward. */
  point?: number;
  /** 0 … 1: both wings up (animate it for flapping, flying, excitement). */
  flap?: number;
  /** Vertical offset in px (breathing, bounce). */
  bob?: number;
  /** Pupil direction, each -1 … 1. */
  look?: [number, number];
  nest?: boolean;
  /** Rendered size in px (the bird is drawn in a 600×600 box). */
  size?: number;
  flip?: boolean;
  /** Notification shorts: the bird holds a phone (`lit` 0 … 1 screen on, `jitter` degrees of vibration). */
  phone?: { lit: number; jitter: number };
  style?: React.CSSProperties;
};

const BELLY = '#fff7e6';
const BEAK = '#ffa62b';
const BEAK_DARK = '#e88014';
const MOUTH = '#961e3c';
const TONGUE = '#f06478';
const NEST = '#b07642';
const NEST_DARK = '#805028';
const NEST_LIGHT = '#d6a064';

/** Points of an elliptical arc, angles in degrees measured like Pillow (0 = right, clockwise). */
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180;
    pts.push(`${(cx + rx * Math.cos(a)).toFixed(1)},${(cy + ry * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
};

const Ell = ({ cx, cy, rx, ry, fill, ...rest }: { cx: number; cy: number; rx: number; ry: number; fill: string } & React.SVGProps<SVGEllipseElement>) => (
  <ellipse cx={cx} cy={cy} rx={Math.max(0, rx)} ry={Math.max(0, ry)} fill={fill} {...rest} />
);

const Wing = ({ color, dark, angle, x, y, flip }: { color: string; dark: string; angle: number; x: number; y: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1) translate(-300 0)' : ''} rotate(${-angle} 60 150)`}>
    <Ell cx={102.5} cy={152} rx={72.5} ry={34} fill={dark} />
    <Ell cx={100} cy={146} rx={70} ry={32} fill={color} />
    {[-6, 12, 30].map((off, i) => (
      <Ell key={i} cx={(140 + 200 - i * 10) / 2} cy={137 + off} rx={(60 - i * 10) / 2} ry={13} fill={color} />
    ))}
  </g>
);

const Eye = ({ x, y, mood, blink, look, name, side }: { x: number; y: number; mood: Mood; blink: number; look: [number, number]; name: BirdName; side: -1 | 1 }) => {
  const c = BIRDS[name];
  const ink = { stroke: INK, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'happy' || mood === 'laugh' || blink >= 0.7) {
    const w = mood === 'happy' || mood === 'laugh' ? 7 : 5;
    return (
      <g>
        <polyline points={arc(x, y + 8, 26, 22, 200, 340)} strokeWidth={w} {...ink} />
        {c.lashes &&
          [-1, 0, 1].map((k) => {
            const x0 = x + side * (18 + k * 7);
            return <line key={k} x1={x0} y1={y - 4} x2={x0 + side * 8} y2={y - 16} strokeWidth={4} {...ink} />;
          })}
      </g>
    );
  }
  const big = mood === 'shocked';
  const rx = big ? 38 : 34;
  let ry = big ? 46 : 40;
  if (mood === 'sleepy') ry = 22;
  if (mood === 'sad') ry = 34;
  ry = ry * (1 - blink) + 3 * blink;
  let [lx, ly] = look;
  if (mood === 'think') [lx, ly] = [-0.5, -0.9];
  const pr = big ? 12 : 21;
  const ph = Math.min(pr * 1.15, ry * 0.62);
  const px = x + 9 * lx;
  const py = y + 8 * ly + (mood === 'sleepy' ? 8 : 0);
  return (
    <g>
      <Ell cx={x} cy={y} rx={rx} ry={ry} fill="#ffffff" />
      <Ell cx={px} cy={py} rx={pr} ry={ph} fill={INK} />
      <Ell cx={px - pr * 0.33} cy={py - ph * 0.4} rx={pr * 0.33} ry={pr * 0.33 * (ph / 24 + 0.2)} fill="#ffffff" />
      {mood === 'sleepy' && (
        <g>
          <polygon points={arc(x, y, rx + 2, ry + 2, 180, 360)} fill={c.body} />
          <line x1={x - rx} y1={y} x2={x + rx} y2={y} stroke={c.dark} strokeWidth={4} />
        </g>
      )}
      {c.lashes &&
        [-1, 0, 1].map((k) => {
          const x0 = x + side * (20 + k * 9);
          const y0 = y - ry * 0.85 + Math.abs(k) * 6;
          return <line key={k} x1={x0} y1={y0} x2={x0 + side * 9} y2={y0 - 14} strokeWidth={4} {...ink} />;
        })}
    </g>
  );
};

const Brows = ({ cx, cy, mood }: { cx: number; cy: number; mood: Mood }) => {
  const p = { stroke: INK, strokeWidth: 6, strokeLinecap: 'round' as const, fill: 'none' };
  if (mood === 'shocked')
    return <g>{[-58, 58].map((ex) => <polyline key={ex} points={arc(cx + ex, cy - 98, 26, 12, 200, 340)} {...p} />)}</g>;
  if (mood === 'sad')
    return (
      <g>
        <line x1={cx - 84} y1={cy - 82} x2={cx - 36} y2={cy - 96} {...p} />
        <line x1={cx + 84} y1={cy - 82} x2={cx + 36} y2={cy - 96} {...p} />
      </g>
    );
  if (mood === 'think')
    return (
      <g>
        <line x1={cx - 82} y1={cy - 90} x2={cx - 36} y2={cy - 86} {...p} />
        <polyline points={arc(cx + 58, cy - 92, 26, 12, 200, 340)} {...p} />
      </g>
    );
  return null;
};

export const Bird: React.FC<BirdProps> = ({
  name,
  mood: moodIn,
  mouth: mouthIn = 0,
  blink = 0,
  wave = 0,
  point = 0,
  flap = 0,
  bob = 0,
  look = [0, 0],
  nest = false,
  size = 600,
  flip = false,
  phone,
  style,
}) => {
  const c = BIRDS[name];
  const mood: Mood = moodIn ?? c.defaultMood ?? 'neutral';
  let mouth = mouthIn;
  if (mood === 'laugh') mouth = Math.max(mouth, 0.85);
  if (mood === 'shocked') mouth = Math.max(mouth, 0.6);
  const cx = 300;
  const cy = 300 + bob + (nest ? 0 : -20);
  const squash = 1 + 0.03 * mouth;
  const by = cy + 8;
  const gap = 34 * mouth;
  const ly = by + 14 + gap;
  const fid = `soft-${name}`;
  let left = mood === 'think' ? 55 : -30 + 75 * wave;
  if (mood === 'shocked') left = 40;
  left += (110 - left) * flap;
  const right = -30 + 50 * point + (80 - 50 * point) * flap;

  return (
    <svg width={size} height={size} viewBox="0 0 600 600" style={{ overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, ...style }}>
      <defs>
        <filter id={fid} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={3} />
        </filter>
        <filter id={`${fid}-shadow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={8} />
        </filter>
      </defs>

      {nest && <Ell cx={300} cy={548} rx={190} ry={26} fill="rgba(20,10,80,0.27)" filter={`url(#${fid}-shadow)`} />}
      {nest && <Ell cx={300} cy={470} rx={205} ry={60} fill={NEST_DARK} />}

      {/* head tuft (Flashy: a lightning bolt) */}
      {c.bolt ? (
        <polygon
          points={[[4, -214], [-30, -150], [-2, -150], [-16, -100], [34, -168], [6, -168]].map(([x, y]) => `${cx + x},${cy + y}`).join(' ')}
          fill="#f97316"
        />
      ) : (
        !c.nightcap &&
        [[-18, 40, 16], [4, 52, 18], [24, 38, 14]].map(([dx, h, r]) => <Ell key={dx} cx={cx + dx} cy={cy - 150 - h * 0.4} rx={r} ry={h * 0.55} fill={c.body} />)
      )}

      {/* body */}
      <Ell cx={cx} cy={cy + 8} rx={158} ry={158 * squash} fill={c.dark} />
      <Ell cx={cx} cy={cy} rx={152} ry={152 * squash} fill={c.body} />
      <Ell cx={cx - 62} cy={cy - 88} rx={40} ry={26} fill={c.light} />
      <Ell cx={cx - 70} cy={cy - 94} rx={14} ry={9} fill={c.shine} />
      <Ell cx={cx} cy={cy + 70} rx={98} ry={80} fill={BELLY} />

      {/* nightcap (Chirpy) */}
      {c.nightcap && (
        <g>
          <polygon points={arc(cx, cy - 92, 120, 70, 180, 360)} fill="#3b82f6" />
          <polygon points={`${cx - 112},${cy - 100} ${cx + 100},${cy - 110} ${cx + 170},${cy - 40}`} fill="#3b82f6" />
          <rect x={cx - 124} y={cy - 104} width={236} height={24} rx={12} fill="#ffffff" />
          <Ell cx={cx + 176} cy={cy - 34} rx={22} ry={22} fill="#ffffff" />
        </g>
      )}

      {/* eyes, brows, glasses */}
      <Eye x={cx - 58} y={cy - 38} mood={mood} blink={blink} look={look} name={name} side={-1} />
      <Eye x={cx + 58} y={cy - 38} mood={mood} blink={blink} look={look} name={name} side={1} />
      <Brows cx={cx} cy={cy} mood={mood} />
      {c.glasses && (
        <g stroke="#1e1b4b" strokeWidth={7} fill="none">
          <circle cx={cx - 58} cy={cy - 38} r={46} />
          <circle cx={cx + 58} cy={cy - 38} r={46} />
          <line x1={cx - 12} y1={cy - 44} x2={cx + 12} y2={cy - 44} />
        </g>
      )}

      {/* cheeks */}
      {[-95, 95].map((ex) => (
        <Ell key={ex} cx={cx + ex} cy={cy + 10} rx={24} ry={14} fill={c.cheek} opacity={0.67} filter={`url(#${fid})`} />
      ))}

      {/* bow (Wordy) */}
      {c.bow && (
        <g>
          <polygon points={`${cx + 88},${cy - 128} ${cx + 38},${cy - 162} ${cx + 34},${cy - 98}`} fill={c.bow} />
          <polygon points={`${cx + 88},${cy - 128} ${cx + 138},${cy - 162} ${cx + 142},${cy - 98}`} fill={c.bow} />
          <Ell cx={cx + 88} cy={cy - 128} rx={15} ry={15} fill="#ec4899" />
          {[[-34, -6], [34, -6], [-30, 14], [30, 14]].map(([dx, dy]) => (
            <Ell key={`${dx}${dy}`} cx={cx + 88 + dx} cy={cy - 128 + dy} rx={5} ry={5} fill="#ffffff" />
          ))}
        </g>
      )}

      {/* beak and mouth */}
      {mouth > 0.05 && (
        <g>
          <Ell cx={cx} cy={by + 12 + gap / 2} rx={30} ry={8 + gap / 2} fill={MOUTH} />
          <Ell cx={cx} cy={by + 18 + gap * 0.75} rx={17} ry={4 + gap / 4} fill={TONGUE} />
        </g>
      )}
      <polygon points={`${cx - 38},${by} ${cx + 38},${by} ${cx},${by + 36}`} fill={BEAK} />
      <rect x={cx - 39} y={by - 10} width={78} height={17} rx={9} fill={BEAK} />
      <polygon points={`${cx - 26},${ly} ${cx + 26},${ly} ${cx},${ly + 22}`} fill={BEAK_DARK} />

      {/* wings (think: the left wing at the chin) */}
      <Wing color={c.body} dark={c.dark} angle={right} x={cx + 128 - 60} y={cy + 40 - 150} />
      <Wing color={c.body} dark={c.dark} angle={left} x={cx - 128 - 240} y={cy + 40 - 150} flip />
      {phone && <HeldPhone cx={cx} cy={cy} lit={phone.lit} jitter={phone.jitter} wing={c.body} dark={c.dark} />}

      {mood === 'sleepy' &&
        [[cx + 150, cy - 170, 18], [cx + 185, cy - 210, 24]].map(([zx, zy, zs]) => (
          <polyline
            key={zx}
            points={`${zx},${zy} ${zx + zs},${zy} ${zx},${zy + zs} ${zx + zs},${zy + zs}`}
            stroke="#ffffff"
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}

      {nest && (
        <g>
          <polygon points={arc(300, 470, 215, 95, 0, 180)} fill={NEST} />
          <rect x={85} y={462} width={430} height={14} fill={NEST} />
          {Array.from({ length: 7 }, (_, i) => (
            <polyline
              key={i}
              points={arc(300 + (i % 2) * 14 - 7, 478 + i * 11, 205 - i * 22, 18, 10, 170)}
              stroke={NEST_DARK}
              strokeWidth={4}
              fill="none"
            />
          ))}
          {Array.from({ length: 5 }, (_, i) => {
            const x = 140 + i * 80;
            return <line key={i} x1={x - 30} y1={468 + (i % 2) * 18} x2={x + 40} y2={500 + (i % 3) * 14} stroke={NEST_LIGHT} strokeWidth={4} />;
          })}
          <Ell cx={300} cy={466} rx={212} ry={14} fill={NEST_LIGHT} />
        </g>
      )}
    </svg>
  );
};
