// Long YouTube dialogue videos (1920×1080, "format": "dialogue"): the birds act out a beginner
// dialogue, then a quiz, then a phrase recap. The scene (classroom with a blackboard, or the quiz
// studio) fills the frame, the birds stand on the floor at the bottom, and the top half shows the
// quiz panel (`quiz`), the phrase card (`card`) or a big subtitle. English lines carry their French
// translation in `tr` (shown under the line). A big `banner` announces each part; `chapter` is the
// part's pill at the top left and `board` the chalk text on the blackboard (both stay until changed).
// `countdown` (seconds, with the same `beat`) shows a ring after the line: time for the viewer to
// answer the quiz or repeat the card. Same timeline.json, voices, moods, actions and comic effects
// as the episodes.
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Html5Audio,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Bird } from "./characters/Bird";
import { BIRDS, BirdName, UI } from "./characters/palette";
import { End } from "./Explainer";
import { ComicFx } from "./stage/comic";
import { Effect, Reaction } from "./stage/effects";
import { motion } from "./stage/motion";
import { dart, wobble } from "./stage/organic";
import { soundEvents, Sounds } from "./stage/sound";
import { birdClock, buildStage } from "./stage/stage";
import type { Shot, Timeline } from "./types";

const FONT = '"Noto Sans", "Noto Sans Arabic", "Noto Color Emoji", sans-serif';
const FEET = 0.743;
const FLOOR = 1005;
const SCALE = 0.9; // birds: 470 px in the stage → 423 px here
const MID = 960;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const latest = <K extends keyof Shot>(shots: Shot[], i: number, key: K): [Shot[K] | undefined, number] => {
  for (let k = i; k >= 0; k--) if (shots[k][key] !== undefined) return [shots[k][key], k];
  return [undefined, -1];
};

/** Classroom: a wall, a big blackboard with the chalk text, a window, a clock, the floor. */
const Classroom: React.FC<{ t: number; board?: string }> = ({ t, board }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fde8c8" />
        <stop offset="1" stopColor="#f6c995" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#wall)" />
    {Array.from({ length: 22 }, (_, i) => (
      <rect key={i} x={i * 90} y={0} width={45} height={900} fill="#f6b98a" opacity={0.25} />
    ))}
    <rect x={70} y={150} width={250} height={330} rx={14} fill="#7c2d12" />
    <rect x={88} y={168} width={214} height={294} rx={6} fill="#bae6fd" />
    <circle cx={250 + 8 * wobble("cl1", t, 0.1)} cy={250} r={40} fill="#ffffff" opacity={0.9} />
    <circle cx={215 + 8 * wobble("cl1", t, 0.1)} cy={262} r={30} fill="#ffffff" opacity={0.9} />
    <rect x={192} y={168} width={8} height={294} fill="#7c2d12" />
    <rect x={88} y={310} width={214} height={8} fill="#7c2d12" />
    <rect x={430} y={70} width={1060} height={560} rx={22} fill="#78350f" />
    <rect x={452} y={92} width={1016} height={516} rx={12} fill="#14532d" />
    <rect x={440} y={628} width={1040} height={20} rx={8} fill="#92400e" />
    <rect x={560} y={612} width={70} height={18} rx={5} fill="#f8fafc" />
    <rect x={660} y={616} width={46} height={14} rx={5} fill="#fde047" />
    {board && (
      <text x={960} y={180} textAnchor="middle" fontSize={60} fill="#f0fdf4" opacity={0.85}
        style={{ fontFamily: '"Noto Sans", sans-serif', fontStyle: "italic", fontWeight: 600 }}>
        {board}
      </text>
    )}
    <circle cx={1700} cy={230} r={90} fill="#fff7ed" stroke="#7c2d12" strokeWidth={14} />
    <line x1={1700} y1={230} x2={1700} y2={170} stroke="#1c1917" strokeWidth={10} strokeLinecap="round" />
    <line x1={1700} y1={230} x2={1700 + 45 * Math.cos(t * 0.5)} y2={230 + 45 * Math.sin(t * 0.5)} stroke="#dc2626" strokeWidth={6} strokeLinecap="round" />
    <rect x={0} y={900} width={1920} height={180} fill="#a16207" />
    <rect x={0} y={890} width={1920} height={24} fill="#92400e" />
    {Array.from({ length: 12 }, (_, i) => (
      <rect key={i} x={i * 170 - 20} y={940} width={110} height={140} fill="#854d0e" opacity={0.35} />
    ))}
  </svg>
);

/** Quiz studio: dark purple, turning spotlight rays, a row of blinking bulbs, a shiny stage. */
const Studio: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <radialGradient id="qbg" cx="0.5" cy="0.35" r="0.8">
        <stop offset="0" stopColor="#6d28d9" />
        <stop offset="1" stopColor="#1e1b4b" />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#qbg)" />
    {Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2 + t * 0.12;
      const p = (d: number) => `${960 + 2400 * Math.cos(a + d)},${380 + 2400 * Math.sin(a + d)}`;
      return <polygon key={i} points={`960,380 ${p(0)} ${p(0.18)}`} fill="#ffffff" opacity={0.05} />;
    })}
    {Array.from({ length: 24 }, (_, i) => {
      const on = Math.floor(t * 4 + i) % 3 === 0;
      return <circle key={i} cx={40 + i * 80} cy={30} r={11} fill={on ? "#fde047" : "#fbbf24"} opacity={on ? 1 : 0.45} />;
    })}
    <rect x={0} y={900} width={1920} height={180} fill="#312e81" />
    <rect x={0} y={890} width={1920} height={20} fill="#fbbf24" />
    <ellipse cx={960} cy={985} rx={820} ry={60} fill="#4338ca" opacity={0.6} />
  </svg>
);

/** A ring that empties, with the seconds left in the middle. */
const Countdown: React.FC<{ left: number; total: number; size?: number }> = ({ left, total, size = 130 }) => {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  const u = Math.max(0, Math.min(1, left / total));
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="#1e1b4b" stroke="rgba(255,255,255,0.2)" strokeWidth={12} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={u < 0.34 ? "#f87171" : "#fde047"} strokeWidth={12}
          strokeDasharray={c} strokeDashoffset={c * (1 - u)} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: size * 0.42, fontWeight: 800, color: UI.white }}>
        {Math.max(1, Math.ceil(left))}
      </div>
    </div>
  );
};

export const Dialogue: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stage = useMemo(() => buildStage(timeline), [timeline]);
  const sounds = useMemo(() => soundEvents(timeline, stage, fps), [timeline, stage, fps]);
  const t = frame / fps;
  const { shots } = timeline;
  const sh = shots.find((s) => t < s.timing.stop) ?? shots[shots.length - 1];
  const idx = shots.indexOf(sh);
  const st = stage[idx];
  const f = frame - Math.round(sh.timing.start * fps);
  const left = Math.round(sh.timing.stop * fps) - frame;
  const at = (k: number) => Math.round(shots[k].timing.start * fps);

  const [chapter, chapterAt] = latest(shots, idx, "chapter");
  const [board] = latest(shots, idx, "board");
  const chapterIn = spring({ frame: frame - at(Math.max(0, chapterAt)), fps, config: { damping: 16 } });

  // the quiz panel and the card pop in when they change, not on every shot that repeats them
  const firstOf = (same: (s: Shot) => boolean) => {
    let k = idx;
    while (k > 0 && same(shots[k - 1])) k--;
    return at(k);
  };
  const quizAt = sh.quiz ? firstOf((s) => s.quiz?.q === sh.quiz!.q) : 0;
  const cardAt = sh.card ? firstOf((s) => s.card?.en === sh.card!.en) : 0;
  const quizIn = sh.quiz ? spring({ frame: frame - quizAt, fps, config: { damping: 14, stiffness: 140 } }) : 0;
  const cardIn = sh.card ? spring({ frame: frame - cardAt, fps, config: { damping: 12, stiffness: 160 } }) : 0;
  const bannerIn = spring({ frame: f, fps, config: { damping: 12 } });
  const bannerOut = interpolate(left, [0, 8], [1, 0], clamp);

  const words = sh.timing.words ?? [];
  const wi = words.findIndex(([a, z], i) => t >= a && (t < z || t < (words[i + 1]?.[0] ?? z)));
  const sinceWord = wi >= 0 ? t - words[wi][0] : 99;
  const gesture = words.reduce((g, [a], j) => {
    const u = (t - a) / 0.45;
    return u < 0 || u > 1 ? g : Math.max(g, (random(`g-${idx}-${j}`) < 0.45 ? 1 : 0.3) * Math.sin(Math.PI * u));
  }, 0);
  const blinkOf = (who: BirdName) => {
    for (let i = 0; i < timeline.duration / 3; i++) {
      const b0 = random(`${who}-${i}`) * timeline.duration;
      for (const d of random(`${who}-d-${i}`) < 0.33 ? [0, 0.22] : [0])
        if (t - b0 - d >= 0 && t - b0 - d < 0.16) return 1 - Math.abs((t - b0 - d) / 0.08 - 1);
    }
    return 0;
  };

  // the countdown runs from the cue (after the line) to the end of the shot
  const cdTotal = sh.countdown ?? 0;
  const cdLeft = sh.timing.stop - Math.max(t, sh.timing.cue);
  const counting = cdTotal > 0 && t >= sh.timing.cue && t < sh.timing.stop;

  const audio = (
    <>
      <Html5Audio src={staticFile(`audio/${timeline.id}/mix.wav`)} />
      <Sounds events={sounds} pack={timeline.sound === "synth" ? undefined : "kenney"} />
    </>
  );
  if (sh.end)
    return (
      <AbsoluteFill style={{ fontFamily: FONT, background: `linear-gradient(135deg, ${UI.bgTop}, ${UI.bgBottom})`, overflow: "hidden" }}>
        {audio}
        <End sh={sh} f={f} t={t} fps={fps} v={false} mouth={(w) => timeline.mouth[w]?.[frame] ?? 0} />
      </AbsoluteFill>
    );

  const panel = !!sh.quiz || !!sh.card;
  const showSub = !sh.banner && t >= sh.timing.lineAt - 0.05 && t <= sh.timing.lineEnd + 0.4;
  const speakerX = st.birds.find((b) => b.who === sh.speaker)?.x ?? 400;

  return (
    <AbsoluteFill style={{ fontFamily: FONT, overflow: "hidden", background: "#1e1b4b" }}>
      {audio}
      {st.scene === "studio" ? <Studio t={t} /> : <Classroom t={t} board={panel || sh.banner ? undefined : board} />}

      {chapter && (
        <div style={{ position: "absolute", left: 40, top: 60, padding: "12px 30px", borderRadius: 40, background: "rgba(30,20,90,0.82)",
          color: UI.white, fontSize: 34, fontWeight: 700, opacity: chapterIn, transform: `translateX(${-60 * (1 - chapterIn)}px)` }}>
          {chapter}
        </div>
      )}
      <div style={{ position: "absolute", right: 40, top: 56, display: "flex", alignItems: "center", gap: 14, padding: "8px 24px 8px 10px",
        borderRadius: 40, background: "rgba(255,255,255,0.9)" }}>
        <Img src={staticFile("brand/icon.png")} style={{ width: 52, height: 52, borderRadius: 14 }} />
        <div style={{ fontSize: 32, fontWeight: 800, color: "#312e81" }}>WordNest</div>
      </div>

      {sh.quiz && (
        <div style={{ position: "absolute", left: 340, width: 1240, top: 120, padding: "30px 40px 36px", borderRadius: 40,
          background: "linear-gradient(180deg, #ffffff, #ede9fe)", boxShadow: "0 18px 50px rgba(10,5,40,0.5)",
          opacity: quizIn, transform: `scale(${0.7 + 0.3 * quizIn})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, minHeight: 130 }}>
            <div style={{ flexShrink: 0, padding: "6px 22px", borderRadius: 30, background: "#7c3aed", color: UI.white, fontSize: 30, fontWeight: 800 }}>
              {sh.quiz.n ? `Question ${sh.quiz.n}` : "Question"}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 54, fontWeight: 800, color: "#1e1b4b", lineHeight: 1.1 }}>{sh.quiz.q}</div>
              {sh.quiz.tr && <div style={{ fontSize: 34, color: "#6d28d9", marginTop: 4 }}>{sh.quiz.tr}</div>}
            </div>
            {counting && <Countdown left={cdLeft} total={cdTotal} />}
          </div>
          <div style={{ display: "flex", gap: 26, marginTop: 24 }}>
            {sh.quiz.options.map((o, k) => {
              const q = sh.quiz!;
              const right = !!q.reveal && k === q.answer;
              const wrong = q.pick === k && k !== q.answer;
              const pop = spring({ frame: frame - quizAt - 6 - 5 * k, fps, config: { damping: 11 } });
              return (
                <div key={k} style={{ flex: 1, minHeight: 120, borderRadius: 28, display: "flex", alignItems: "center", gap: 16, padding: "14px 22px",
                  background: right ? "#22c55e" : wrong ? "#ef4444" : "#ffffff", border: `5px solid ${right ? "#15803d" : wrong ? "#b91c1c" : "#c4b5fd"}`,
                  color: right || wrong ? UI.white : "#1e1b4b", transform: `scale(${pop * (right ? 1.06 : 1)})`,
                  opacity: q.reveal && !right && !wrong ? 0.5 : 1 }}>
                  <div style={{ width: 58, height: 58, borderRadius: 29, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                    background: right || wrong ? "rgba(255,255,255,0.3)" : "#ede9fe", fontSize: 32, fontWeight: 800 }}>
                    {right ? "✓" : wrong ? "✗" : "ABC"[k]}
                  </div>
                  <div style={{ fontSize: o.length > 18 ? 34 : 42, fontWeight: 700, lineHeight: 1.1 }}>{o}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sh.card && !sh.quiz && (
        <div style={{ position: "absolute", left: 460, width: 1000, top: 110, height: 430, borderRadius: 44, background: UI.white,
          boxShadow: "0 18px 50px rgba(10,5,40,0.45)", display: "flex", alignItems: "center", gap: 40, padding: "0 50px",
          transform: `scale(${cardIn}) rotate(${-4 * (1 - cardIn)}deg)` }}>
          {sh.card.image ? (
            <Img src={staticFile(`gallery/${sh.card.image}.png`)} style={{ width: 300, height: 300, objectFit: "contain", flexShrink: 0 }} />
          ) : (
            <div style={{ fontSize: 200, width: 300, textAlign: "center", flexShrink: 0 }}>{sh.card.emoji}</div>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: sh.card.en.length > 16 ? 64 : 84, fontWeight: 800, color: "#1e1b4b", lineHeight: 1.05 }}>{sh.card.en}</div>
            <div style={{ fontSize: 46, color: "#7c3aed", marginTop: 18 }}>{sh.card.tr}</div>
          </div>
          {counting && (
            <div style={{ position: "absolute", right: -40, top: -50, display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ padding: "12px 26px", borderRadius: 34, background: "#f97316", color: UI.white, fontSize: 40, fontWeight: 800,
                transform: `rotate(-4deg) scale(${1 + 0.05 * Math.sin(t * 8)})` }}>🎤 À toi !</div>
              <Countdown left={cdLeft} total={cdTotal} size={110} />
            </div>
          )}
        </div>
      )}

      {showSub && (
        <div style={{ position: "absolute", left: 260, right: 260, top: panel ? 566 : 230, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: panel ? "10px 30px 14px" : "20px 44px 26px", borderRadius: 30, background: "rgba(20,12,60,0.74)", textAlign: "center" }}>
            <div style={{ fontSize: panel ? 26 : 32, fontWeight: 700, color: BIRDS[sh.speaker].label }}>{timeline.names[sh.speaker]}</div>
            <div style={{ fontSize: panel ? 40 : sh.tr ? 62 : 52, fontWeight: sh.tr ? 800 : 600, color: UI.white, lineHeight: 1.22 }}>
              {sh.text.split(" ").map((w, i) => (
                <span key={i} style={{ color: i === wi ? "#fde047" : UI.white, opacity: wi < 0 || i <= wi || t > sh.timing.lineEnd ? 1 : 0.55 }}>
                  {i ? " " : ""}
                  {w}
                </span>
              ))}
            </div>
            {sh.tr && <div style={{ fontSize: panel ? 30 : 40, color: "#c4b5fd", marginTop: 8, fontStyle: "italic" }}>{sh.tr}</div>}
          </div>
        </div>
      )}

      {sh.banner && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", opacity: bannerOut }}>
          <div style={{ padding: "34px 70px 40px", borderRadius: 50, background: "linear-gradient(180deg, #fde047, #f59e0b)",
            boxShadow: "0 20px 50px rgba(10,5,40,0.5)", textAlign: "center", transform: `scale(${bannerIn}) rotate(${-2 + 2 * bannerIn}deg)` }}>
            {sh.banner.split("\n").map((l, k) => (
              <div key={k} style={{ fontSize: k ? 56 : 96, fontWeight: 800, color: k ? "#7c2d12" : "#1e1b4b", lineHeight: 1.12 }}>{l}</div>
            ))}
          </div>
        </div>
      )}

      {st.birds.map((b) => {
        const c = birdClock(sh, b.who, fps, f);
        const p = motion(b, sh.act?.[b.who], c);
        const who = b.who;
        const size = b.size * SCALE;
        const talk = timeline.mouth[who]?.[frame] ?? 0;
        const mood = who !== sh.speaker && c.a < 0 ? st.moodsBefore[who] : sh.moods?.[who];
        const accent = who === sh.speaker && wi >= 0 ? Math.exp(-sinceWord / 0.12) : 0;
        const flip = b.x > MID;
        const since = who === sh.speaker ? f : c.a;
        const changed = !!sh.moods?.[who] && sh.moods[who] !== (st.moodsBefore[who] ?? "neutral");
        const take = changed && since >= 0 ? Math.exp(-since / 5) * Math.sin(since * 0.6) : 0;
        const blinkTake = changed && since >= -2 && since <= 3 ? 1 - Math.abs(since) / 3 : 0;
        const target = who === sh.speaker ? (st.birds.find((o) => o.who !== who)?.x ?? MID) : speakerX;
        const [ex, ey] = dart(`${who}-eye`, t);
        const lookPanel = panel && who !== sh.speaker && random(`lp-${idx}-${who}`) < 0.5;
        const dir = lookPanel ? Math.sign(MID - b.x) * 0.4 : Math.sign(target - b.x) * 0.75;
        const out = b.x < MID ? -1 : 1;
        return (
          <React.Fragment key={who}>
            <div style={{ position: "absolute", left: p.x - size / 2, top: FLOOR - FEET * size, width: size, height: size,
              transformOrigin: `50% ${FEET * 100}%`,
              transform: `translateY(${(p.dy - 6 * accent) * SCALE}px) rotate(${p.rot + 2 * wobble(`${who}-sway`, t, 0.45)}deg) scale(${p.sx * p.scale * (1 - 0.03 * talk - 0.04 * take)}, ${p.sy * p.scale * (1 + 0.05 * talk + 0.035 * accent + 0.012 * Math.sin(t * 2.6 + who.length) + 0.07 * take)})` }}>
              <Bird name={who} mood={mood} mouth={talk} blink={Math.max(blinkOf(who), blinkTake)}
                wave={sh.wave === who ? 0.55 + 0.45 * Math.sin(t * 10) : 0} point={sh.point === who ? 1 : 0}
                flap={Math.max(p.flap, who === sh.speaker ? 0.28 * gesture : 0)}
                bob={4 * wobble(`${who}-bob`, t, 1.1) - 8 * talk}
                look={[(flip ? -dir : dir) + 0.22 * ex, (lookPanel ? -0.5 : -0.1) + 0.15 * ey]}
                size={size} flip={flip} />
            </div>
            {timeline.comic !== false && (
              // the comic effects are laid out for a 1080 px wide frame: draw them around x = 540, moved over to the bird
              <div style={{ position: "absolute", left: p.x - 540, top: 0, width: 1080, height: 1080 }}>
                <ComicFx x={540} floor={FLOOR} size={size} rot={p.rot} dy={p.dy * SCALE} mood={changed ? sh.moods?.[who] : undefined}
                  since={since} act={sh.act?.[who]} a={c.a} faintAfter={c.faintAfter} fps={fps} out={out} />
              </div>
            )}
            {sh.react?.[who] && c.a >= 0 && (
              <Reaction emoji={sh.react[who]!} x={p.x + out * 0.22 * size} y={FLOOR - 0.6 * size + p.dy * SCALE} f={c.a} fps={fps} left={left} />
            )}
          </React.Fragment>
        );
      })}
      {sh.fx && <Effect fx={sh.fx} f={f} from={[speakerX, FLOOR - 300]} />}
    </AbsoluteFill>
  );
};
