// The backgrounds ("scene" in the script). Each one is a full 1080×1920 SVG that draws its own
// floor at y≈1440, where the birds stand, and moves a little (clouds, planes, stars) with time t.
import React from 'react';
import { random } from 'remotion';
import { UI } from '../characters/palette';
import type { SceneName } from '../types';
import { wobble } from './organic';

type P = { t: number };
const W = 1080;
const H = 1920;

const Svg: React.FC<{ children: React.ReactNode; top: string; bottom: string; id: string }> = ({ children, top, bottom, id }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#bg-${id})`} />
    {children}
  </svg>
);

const Branch: React.FC = () => (
  <g>
    <rect x={-40} y={1440} width={W + 80} height={38} rx={19} fill={UI.branch} />
    <rect x={-40} y={1440} width={W + 80} height={12} rx={6} fill={UI.branchLight} />
    {[150, 520, 900].map((x) => (
      <ellipse key={x} cx={x} cy={1435} rx={40} ry={15} fill={UI.leaf} />
    ))}
  </g>
);

const Cloud: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 0.95 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff" opacity={o}>
    <ellipse cx={0} cy={0} rx={90} ry={50} />
    <ellipse cx={70} cy={-25} rx={70} ry={55} />
    <ellipse cx={140} cy={5} rx={80} ry={45} />
    <rect x={-40} y={0} width={220} height={45} rx={22} />
  </g>
);

/** x drifting to the right and wrapping around the screen. */
const drift = (x0: number, speed: number, t: number, w = 600) => ((((x0 + speed * t) % (W + w)) + W + w) % (W + w)) - w / 2;

const Studio: React.FC<P> = () => (
  <Svg id="studio" top={UI.bgTop} bottom={UI.bgBottom}>
    {[[980, 160, 300], [60, 1700, 260], [540, 1050, 520]].map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} fill="rgba(255,255,255,0.07)" />
    ))}
    <Branch />
  </Svg>
);

const Sky: React.FC<P> = ({ t }) => (
  <Svg id="sky" top="#38bdf8" bottom="#e0f2fe">
    <circle cx={880} cy={260} r={150} fill="#fde68a" opacity={0.45} />
    <circle cx={880} cy={260} r={105} fill="#fcd34d" />
    {[[0, 330, 1, 14], [500, 620, 0.8, 9], [250, 900, 1.3, 18], [800, 1150, 0.7, 7]].map(([x, y, s, v]) => (
      <Cloud key={y} x={drift(x, v, t)} y={y} s={s} />
    ))}
    <ellipse cx={200} cy={1700} rx={600} ry={260} fill="#86efac" />
    <ellipse cx={900} cy={1750} rx={600} ry={280} fill="#4ade80" />
    <Branch />
  </Svg>
);

const Park: React.FC<P> = ({ t }) => (
  <Svg id="park" top="#7dd3fc" bottom="#bbf7d0">
    <Cloud x={drift(100, 10, t)} y={250} s={0.9} />
    <Cloud x={drift(650, 7, t)} y={480} s={0.7} />
    <ellipse cx={250} cy={1250} rx={700} ry={260} fill="#86efac" />
    <ellipse cx={950} cy={1300} rx={650} ry={280} fill="#4ade80" />
    {[[130, 1060, 1], [930, 1090, 1.2], [560, 1130, 0.8]].map(([x, y, s]) => (
      // the crowns sway a little in the wind, around the foot of the trunk
      <g key={x} transform={`translate(${x} ${y}) scale(${s}) rotate(${1.6 * wobble(`tree-${x}`, t, 0.4)} 0 150)`}>
        <rect x={-18} y={0} width={36} height={150} rx={10} fill="#92400e" />
        <circle cx={0} cy={-40} r={95} fill="#16a34a" />
        <circle cx={-55} cy={10} r={65} fill="#22c55e" />
        <circle cx={60} cy={0} r={70} fill="#22c55e" />
      </g>
    ))}
    <rect x={0} y={1440} width={W} height={480} fill="#65a30d" />
    {Array.from({ length: 14 }, (_, i) => (
      // two rows, above and below the subtitles (y 1530–1720), never behind them
      <g key={i} transform={`translate(${40 + i * 77} ${i % 2 ? 1500 : 1820 + (i % 3) * 30})`}>
        <circle r={13} fill={['#f472b6', '#facc15', '#ffffff', '#a78bfa'][i % 4]} />
        <circle r={5} fill="#f59e0b" />
      </g>
    ))}
    <Branch />
  </Svg>
);

const City: React.FC<P> = ({ t }) => {
  const eye = (t * 6) % 360;
  return (
    <Svg id="city" top="#fb923c" bottom="#fde68a">
      <circle cx={300} cy={700} r={130} fill="#fff7ed" opacity={0.7} />
      <Cloud x={drift(500, 8, t)} y={330} s={0.8} o={0.7} />
      {/* London Eye */}
      <g transform="translate(800 980)">
        <circle r={230} fill="none" stroke="#7c2d12" strokeWidth={10} opacity={0.55} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = ((i * 30 + eye) * Math.PI) / 180;
          return (
            <g key={i} opacity={0.55}>
              <line x1={0} y1={0} x2={230 * Math.cos(a)} y2={230 * Math.sin(a)} stroke="#7c2d12" strokeWidth={4} />
              <circle cx={230 * Math.cos(a)} cy={230 * Math.sin(a)} r={14} fill="#7c2d12" />
            </g>
          );
        })}
        <polygon points="-120,430 0,0 120,430" fill="none" stroke="#7c2d12" strokeWidth={12} opacity={0.55} />
      </g>
      {/* Big Ben */}
      <g fill="#9a3412">
        <rect x={150} y={720} width={130} height={700} />
        <polygon points="150,720 215,560 280,720" />
        <rect x={205} y={500} width={20} height={80} />
        <circle cx={215} cy={820} r={50} fill="#fef3c7" />
        <line x1={215} y1={820} x2={215} y2={785} stroke="#7c2d12" strokeWidth={6} />
        <line x1={215} y1={820} x2={240} y2={830} stroke="#7c2d12" strokeWidth={6} />
      </g>
      {/* skyline */}
      {[[0, 1080, 150], [300, 1150, 120], [420, 1000, 140], [560, 1190, 120], [690, 1120, 160], [850, 1060, 130], [980, 1150, 120]].map(([x, y, w]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={H - y} fill="#c2410c" />
          {Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 3 }, (_, k) => (
              <rect key={`${r}-${k}`} x={x + 20 + k * ((w - 40) / 3)} y={y + 30 + r * 60} width={22} height={30} fill="#fde68a" opacity={random(`w${x}${r}${k}`) > 0.4 ? 0.85 : 0.2} />
            )),
          )}
        </g>
      ))}
      {/* red bus going by */}
      <g transform={`translate(${drift(-300, 120, t, 900)} 1340)`}>
        <rect x={0} y={0} width={260} height={100} rx={16} fill="#dc2626" />
        {[20, 80, 140, 200].map((x) => <rect key={x} x={x} y={18} width={42} height={34} rx={6} fill="#fef3c7" />)}
        <circle cx={55} cy={100} r={18} fill="#1f2937" />
        <circle cx={205} cy={100} r={18} fill="#1f2937" />
      </g>
      <Branch />
    </Svg>
  );
};

const Airport: React.FC<P> = ({ t }) => {
  const k = (t % 7) / 7;
  return (
    <Svg id="airport" top="#60a5fa" bottom="#dbeafe">
      <Cloud x={drift(100, 12, t)} y={300} s={0.9} />
      <Cloud x={drift(700, 6, t)} y={560} s={0.6} />
      {/* plane taking off */}
      <g transform={`translate(${-300 + 1700 * k} ${1180 - 900 * k * k}) rotate(${-22 * Math.min(1, k * 3)})`}>
        <ellipse cx={0} cy={0} rx={150} ry={30} fill="#ffffff" />
        <polygon points="-30,0 40,0 -40,90" fill="#cbd5e1" />
        <polygon points="-30,0 40,0 -40,-80" fill="#e2e8f0" />
        <polygon points="-150,0 -110,0 -150,-60" fill="#4f46e5" />
        {[-60, -20, 20, 60, 100].map((x) => <circle key={x} cx={x} cy={-6} r={7} fill="#93c5fd" />)}
      </g>
      {/* control tower and terminal */}
      <g>
        <rect x={830} y={820} width={60} height={560} fill="#94a3b8" />
        <polygon points="790,820 930,820 910,740 810,740" fill="#475569" />
        <rect x={805} y={755} width={110} height={45} fill="#bae6fd" />
        <rect x={0} y={1130} width={W} height={250} fill="#e2e8f0" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={20 + i * 90} y={1170} width={60} height={110} rx={6} fill="#7dd3fc" />)}
        <rect x={0} y={1120} width={W} height={20} fill="#64748b" />
      </g>
      <rect x={0} y={1380} width={W} height={540} fill="#475569" />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 160 - ((t * 80) % 160)} y={1860} width={90} height={16} fill="#f8fafc" />)}
      <Branch />
    </Svg>
  );
};

const Night: React.FC<P> = ({ t }) => (
  <Svg id="night" top="#0f172a" bottom="#3730a3">
    {Array.from({ length: 60 }, (_, i) => {
      const x = random(`sx${i}`) * W;
      const y = random(`sy${i}`) * 1300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (1 + random(`st${i}`) * 2) + i));
      return <circle key={i} cx={x} cy={y} r={2 + random(`sr${i}`) * 4} fill="#ffffff" opacity={tw} />;
    })}
    <circle cx={820} cy={330} r={120} fill="#fef9c3" />
    <circle cx={870} cy={300} r={110} fill="#0f172a" opacity={0.95} />
    <ellipse cx={250} cy={1650} rx={700} ry={300} fill="#1e1b4b" />
    <ellipse cx={950} cy={1700} rx={600} ry={300} fill="#312e81" />
    <Branch />
  </Svg>
);

const Classroom: React.FC<P> = () => (
  <Svg id="classroom" top="#fde68a" bottom="#fcd34d">
    <rect x={90} y={250} width={900} height={560} rx={20} fill="#78350f" />
    <rect x={115} y={275} width={850} height={510} rx={10} fill="#14532d" />
    <path d="M180 360 q60 -40 120 0 t120 0" stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.5} />
    <text x={200} y={500} fontSize={64} fill="#ffffff" opacity={0.55} fontFamily="Noto Sans">A B C</text>
    <text x={600} y={680} fontSize={52} fill="#ffffff" opacity={0.45} fontFamily="Noto Sans">1 + 1 = 2</text>
    <rect x={100} y={810} width={880} height={22} rx={8} fill="#92400e" />
    <rect x={0} y={1030} width={W} height={20} fill="#b45309" opacity={0.4} />
    <g transform="translate(860 880)">
      <circle r={70} fill="#ffffff" stroke="#92400e" strokeWidth={10} />
      <line x1={0} y1={0} x2={0} y2={-45} stroke="#1f2937" strokeWidth={7} strokeLinecap="round" />
      <line x1={0} y1={0} x2={32} y2={14} stroke="#1f2937" strokeWidth={7} strokeLinecap="round" />
    </g>
    <rect x={0} y={1440} width={W} height={480} fill="#a16207" />
    <rect x={-20} y={1430} width={W + 40} height={40} rx={10} fill="#92400e" />
    <Branch />
  </Svg>
);

const Hotel: React.FC<P> = ({ t }) => (
  <Svg id="hotel" top="#fde4cf" bottom="#f9c79b">
    {/* striped wallpaper */}
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={i * 90} y={0} width={45} height={1440} fill="#f6b98a" opacity={0.35} />
    ))}
    {/* sign, two hanging lamps that sway a little */}
    <rect x={340} y={140} width={400} height={110} rx={24} fill="#7c2d12" />
    <text x={540} y={218} textAnchor="middle" fontSize={72} fontWeight={800} letterSpacing={10} fill="#fcd34d" fontFamily="Noto Sans">HOTEL</text>
    {[180, 900].map((x, i) => (
      <g key={x} transform={`rotate(${3 * wobble(`lamp-${i}`, t, 0.5)} ${x} 0)`}>
        <line x1={x} y1={0} x2={x} y2={300} stroke="#78350f" strokeWidth={6} />
        <path d={`M${x - 60} 360 L${x - 35} 300 L${x + 35} 300 L${x + 60} 360 Z`} fill="#f59e0b" />
        <ellipse cx={x} cy={372} rx={40} ry={14} fill="#fef3c7" opacity={0.9} />
      </g>
    ))}
    {/* key board behind the desk */}
    <rect x={620} y={980} width={340} height={260} rx={16} fill="#92400e" />
    {Array.from({ length: 8 }, (_, i) => {
      const x = 665 + (i % 4) * 80;
      const y = 1030 + Math.floor(i / 4) * 110;
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={7} fill="#fcd34d" />
          <rect x={x - 8} y={y + 8} width={16} height={46} rx={4} fill="#fcd34d" />
          <rect x={x - 14} y={y + 50} width={28} height={20} rx={4} fill="#ef4444" />
        </g>
      );
    })}
    {/* plant */}
    <g transform="translate(150 1180)">
      {[-40, -10, 25, 50].map((a, i) => (
        <ellipse key={i} cx={0} cy={-90} rx={28} ry={95} fill={i % 2 ? '#16a34a' : '#22c55e'} transform={`rotate(${a + 2 * wobble(`plant-${i}`, t, 0.6)} 0 0)`} />
      ))}
      <path d="M-60 0 L60 0 L45 120 L-45 120 Z" fill="#b45309" />
    </g>
    {/* reception desk with the bell */}
    <rect x={0} y={1300} width={W} height={140} fill="#9a3412" />
    <rect x={0} y={1288} width={W} height={24} rx={8} fill="#c2410c" />
    <g transform="translate(540 1288)">
      <rect x={-50} y={-10} width={100} height={12} rx={6} fill="#a8a29e" />
      <path d="M-40 -10 A40 40 0 0 1 40 -10 Z" fill="#facc15" />
      <circle cx={0} cy={-54} r={8} fill="#facc15" />
    </g>
    <rect x={0} y={1440} width={W} height={480} fill="#7c2d12" />
    {Array.from({ length: 9 }, (_, i) => (
      <rect key={i} x={i * 130 - 20} y={1500} width={90} height={420} fill="#9a3412" opacity={0.5} />
    ))}
    <Branch />
  </Svg>
);

export const SCENE: Record<SceneName, React.FC<P>> = {
  hotel: Hotel,
  studio: Studio,
  sky: Sky,
  park: Park,
  city: City,
  airport: Airport,
  night: Night,
  classroom: Classroom,
};
