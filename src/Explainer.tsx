// The app explainer. Landscape (1920×1080, "format": "landscape"): a feature title and the spoken line
// at the top left, Nesty and Wordy talking at the bottom left, the app on a phone at the right (a part of
// a screen recording, or an image), word notifications sliding over the phone. Portrait (1080×1920,
// "format": "portrait", the store trailer): the title at the top, the phone in the middle, the spoken
// line under it, the birds at the bottom. Same timeline.json,
// voices, moods, actions and comic effects as the episodes.
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Html5Audio,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Bird } from "./characters/Bird";
import { BIRDS, BirdName, UI } from "./characters/palette";
import { ComicFx } from "./stage/comic";
import { Effect, Reaction } from "./stage/effects";
import { motion } from "./stage/motion";
import { dart, wobble } from "./stage/organic";
import { soundEvents, Sounds } from "./stage/sound";
import { birdClock, buildStage } from "./stage/stage";
import type { Shot, Timeline } from "./types";

const FONT = '"Noto Sans", "Noto Sans Arabic", "Noto Color Emoji", sans-serif';
const FEET = 0.743;
// landscape: the inner screen keeps the recordings' 1080×1840 shape (status bar cut), so nothing is cut at
// the sides; portrait: full 1080×1920 recordings
const LAYOUTS = {
  landscape: {
    floor: 1010,
    phone: { x: 1440, top: 60, w: 575, h: 960 },
    nest: [60, 960],
    mid: 520,
  },
  portrait: {
    floor: 1890,
    phone: { x: 540, top: 300, w: 600, h: 1044 },
    nest: [40, 40],
    mid: 540,
  },
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The latest value of `key` set by shot i or an earlier one, and the shot that set it. */
const latest = <K extends keyof Shot>(
  shots: Shot[],
  i: number,
  key: K,
): [Shot[K] | undefined, number] => {
  for (let k = i; k >= 0; k--)
    if (shots[k][key] !== undefined) return [shots[k][key], k];
  return [undefined, -1];
};

export const Explainer: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const V = timeline.format === "portrait";
  const {
    floor: FLOOR,
    phone: PHONE,
    nest,
    mid,
  } = LAYOUTS[V ? "portrait" : "landscape"];
  const stage = useMemo(() => buildStage(timeline), [timeline]);
  const sounds = useMemo(
    () => soundEvents(timeline, stage, fps),
    [timeline, stage, fps],
  );
  const t = frame / fps;
  const { shots } = timeline;
  const sh = shots.find((s) => t < s.timing.stop) ?? shots[shots.length - 1];
  const idx = shots.indexOf(sh);
  const st = stage[idx];
  const start = Math.round(sh.timing.start * fps);
  const f = frame - start;
  const left = Math.round(sh.timing.stop * fps) - frame;
  const ending = sh.end;

  const [title, titleAt] = latest(shots, idx, "title");
  const titleIn = spring({
    frame: frame - Math.round(shots[Math.max(0, titleAt)].timing.start * fps),
    fps,
    config: { damping: 16 },
  });
  const [screen, screenAt] = latest(shots, idx, "screen");
  // the screen video plays from its start when it appears (each screen is its own short clip whose
  // last frame is repeated, so it holds while the birds keep talking; seeking deep into one long
  // recording returned wrong frames)
  const screenStart =
    screenAt < 0 ? 0 : Math.round(shots[screenAt].timing.start * fps);
  const screenFrame = frame - screenStart;
  const screenIn =
    screenAt >= 0 &&
    (screenAt === 0 ||
      JSON.stringify(shots[screenAt - 1].screen) !== JSON.stringify(screen))
      ? spring({
          frame: screenFrame,
          fps,
          config: { damping: 15, stiffness: 150 },
        })
      : 1;
  const notifIn = spring({
    frame: f - 2,
    fps,
    config: { damping: 14, stiffness: 140 },
  });
  const notifOut = interpolate(left, [0, 8], [1, 0], clamp);

  const words = sh.timing.words ?? [];
  const wi = words.findIndex(
    ([a, z], i) => t >= a && (t < z || t < (words[i + 1]?.[0] ?? z)),
  );
  const sinceWord = wi >= 0 ? t - words[wi][0] : 99;
  const gesture = words.reduce((g, [a], j) => {
    const u = (t - a) / 0.45;
    return u < 0 || u > 1
      ? g
      : Math.max(
          g,
          (random(`g-${idx}-${j}`) < 0.45 ? 1 : 0.3) * Math.sin(Math.PI * u),
        );
  }, 0);
  const blinkOf = (who: BirdName) => {
    for (let i = 0; i < timeline.duration / 3; i++) {
      const b0 = random(`${who}-${i}`) * timeline.duration;
      for (const d of random(`${who}-d-${i}`) < 0.33 ? [0, 0.22] : [0])
        if (t - b0 - d >= 0 && t - b0 - d < 0.16)
          return 1 - Math.abs((t - b0 - d) / 0.08 - 1);
    }
    return 0;
  };
  // Arabic titles and lines run right to left (English words inside keep their own order)
  const rtl = timeline.lang === "ar";
  const showSub =
    !ending && t >= sh.timing.lineAt - 0.05 && t <= sh.timing.lineEnd + 0.3;
  const speakerX = st.birds.find((b) => b.who === sh.speaker)?.x ?? 400;
  const sub = showSub && (
    <div
      dir={rtl ? "rtl" : undefined}
      style={{
        padding: "18px 34px 22px",
        borderRadius: 30,
        background: "rgba(20,12,60,0.45)",
        ...(V
          ? {
              position: "absolute",
              left: 40,
              right: 40,
              top: 1370,
              textAlign: "center",
            }
          : {}),
      }}
    >
      <div
        style={{
          fontSize: 34,
          fontWeight: 700,
          color: BIRDS[sh.speaker].label,
        }}
      >
        {timeline.names[sh.speaker]}
      </div>
      <div style={{ fontSize: 44, color: UI.white, lineHeight: 1.3 }}>
        {sh.text.split(" ").map((w, i) => (
          <span
            key={i}
            style={{
              color: i === wi ? BIRDS[sh.speaker].label : UI.white,
              opacity: wi < 0 || i <= wi || t > sh.timing.lineEnd ? 1 : 0.55,
            }}
          >
            {i ? " " : ""}
            {w}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT,
        background: `linear-gradient(135deg, ${UI.bgTop}, ${UI.bgBottom})`,
        overflow: "hidden",
      }}
    >
      <Html5Audio src={staticFile(`audio/${timeline.id}/mix.wav`)} />
      <Sounds
        events={sounds}
        pack={timeline.sound === "synth" ? undefined : "kenney"}
      />
      {[
        [1750, 120, 260],
        [120, 980, 220],
        [900, 560, 420],
      ].map(([x, y, r], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - r + 20 * wobble(`c${i}x`, t, 0.2),
            top: y - r + 20 * wobble(`c${i}y`, t, 0.2),
            width: 2 * r,
            height: 2 * r,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.07)",
          }}
        />
      ))}

      {ending ? (
        <End
          sh={sh}
          f={f}
          t={t}
          fps={fps}
          v={V}
          mouth={(w) => timeline.mouth[w]?.[frame] ?? 0}
        />
      ) : (
        <>
          <div
            style={{
              position: "absolute",
              left: V ? 40 : 90,
              top: V ? 50 : timeline.logo ? 50 : 70,
              width: V ? 1000 : 1000,
              display: "flex",
              flexDirection: "column",
              gap: V ? 14 : 24,
              alignItems: V ? "center" : undefined,
              textAlign: V ? "center" : undefined,
            }}
          >
            {timeline.logo && (
              // ads: the brand is on screen from the first frame (before YouTube's "skip")
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <Img
                  src={staticFile("brand/icon.png")}
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 18,
                    boxShadow: "0 6px 16px rgba(20,10,70,0.35)",
                  }}
                />
                <div style={{ fontSize: 46, fontWeight: 800, color: UI.white }}>
                  WordNest
                </div>
              </div>
            )}
            {title && (
              <div
                dir={rtl ? "rtl" : undefined}
                style={{
                  fontSize: V ? 76 : 84,
                  lineHeight: 1.1,
                  fontWeight: 800,
                  color: UI.white,
                  textShadow: "0 4px 0 rgba(30,20,90,0.4)",
                  opacity: titleIn,
                  transform: V
                    ? `scale(${0.7 + 0.3 * titleIn})`
                    : `translateX(${-40 * (1 - titleIn)}px)`,
                }}
              >
                {title.split("*").map((part, k) => (
                  <span
                    key={k}
                    style={k % 2 ? { color: "#fde047" } : undefined}
                  >
                    {part}
                  </span>
                ))}
              </div>
            )}

            {!V && sub}
          </div>

          {screen && (
            <div
              style={{
                position: "absolute",
                left: PHONE.x - PHONE.w / 2,
                top: PHONE.top,
                width: PHONE.w,
                height: PHONE.h,
                borderRadius: 60,
                background: "#0b0b12",
                padding: 14,
                boxShadow: "12px 26px 50px rgba(20,10,70,0.45)",
                transform: `translateY(${40 * wobble("phone", t, 0.25)}px) rotate(${1.2 * wobble("phone-r", t, 0.2)}deg) scale(${0.8 + 0.2 * screenIn})`,
                opacity: screenIn,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 46,
                  overflow: "hidden",
                  background: "#ffffff",
                }}
              >
                {screen.video ? (
                  <Sequence from={screenStart} layout="none">
                    <OffthreadVideo
                      src={staticFile(screen.video)}
                      muted
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "top",
                      }}
                    />
                  </Sequence>
                ) : (
                  screen.image && (
                    <Img
                      src={staticFile(screen.image)}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "top",
                      }}
                    />
                  )
                )}
              </div>
            </div>
          )}

          {V && sub}

          {sh.notif && !V && (
            <div
              style={{
                position: "absolute",
                left: PHONE.x - 400,
                width: 800,
                top: 90,
                height: 150,
                borderRadius: 75,
                background: "#3a2f30",
                boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
                display: "flex",
                alignItems: "center",
                padding: "0 40px",
                gap: 28,
                transform: `translateY(${-320 * (1 - notifIn) - 320 * notifOut}px)`,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 29,
                  border: "8px solid #8b86f0",
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{ fontSize: 46, fontWeight: 700, color: "#f5f0f0" }}
                >
                  💡 {sh.notif.title}{" "}
                  <span
                    style={{ fontSize: 32, fontWeight: 400, color: "#cfc6c6" }}
                  >
                    · {timeline.lang === "fr" ? "maintenant" : "now"}
                  </span>
                </div>
                <div style={{ fontSize: 38, color: "#ddd4d4" }}>
                  {sh.notif.text}
                </div>
              </div>
            </div>
          )}

          {/* the nest the birds stand on */}
          <div
            style={{
              position: "absolute",
              left: nest[0],
              right: nest[1],
              top: FLOOR - 16,
              height: 60,
              borderRadius: 30,
              background: "#b07642",
              boxShadow: "inset 0 -12px 0 #805028",
            }}
          />

          {st.birds.map((b) => {
            const c = birdClock(sh, b.who, fps, f);
            const p = motion(b, sh.act?.[b.who], c);
            const who = b.who;
            const talk = timeline.mouth[who]?.[frame] ?? 0;
            const mood =
              who !== sh.speaker && c.a < 0
                ? st.moodsBefore[who]
                : sh.moods?.[who];
            const accent =
              who === sh.speaker && wi >= 0 ? Math.exp(-sinceWord / 0.12) : 0;
            const flip = b.x > mid;
            const since = who === sh.speaker ? f : c.a;
            const changed =
              !!sh.moods?.[who] &&
              sh.moods[who] !== (st.moodsBefore[who] ?? "neutral");
            const take =
              changed && since >= 0
                ? Math.exp(-since / 5) * Math.sin(since * 0.6)
                : 0;
            const blinkTake =
              changed && since >= -2 && since <= 3
                ? 1 - Math.abs(since) / 3
                : 0;
            const target =
              who === sh.speaker
                ? (st.birds.find((o) => o.who !== who)?.x ?? 1460)
                : speakerX;
            const lookAtPhone =
              (!!sh.notif && !V) ||
              (who !== sh.speaker && !!screen && screenFrame < 40);
            const [ex, ey] = dart(`${who}-eye`, t);
            const dir =
              Math.sign((lookAtPhone ? PHONE.x : target) - b.x) * 0.75;
            const lookUp = V && lookAtPhone ? -0.5 : -0.1;
            const out = b.x < mid ? -1 : 1;
            return (
              <React.Fragment key={who}>
                <div
                  style={{
                    position: "absolute",
                    left: p.x - b.size / 2,
                    top: FLOOR - FEET * b.size,
                    width: b.size,
                    height: b.size,
                    transformOrigin: `50% ${FEET * 100}%`,
                    transform: `translateY(${p.dy - 6 * accent}px) rotate(${p.rot + 2 * wobble(`${who}-sway`, t, 0.45)}deg) scale(${p.sx * p.scale * (1 - 0.03 * talk - 0.04 * take)}, ${p.sy * p.scale * (1 + 0.05 * talk + 0.035 * accent + 0.012 * Math.sin(t * 2.6 + who.length) + 0.07 * take)})`,
                  }}
                >
                  <Bird
                    name={who}
                    mood={mood}
                    mouth={talk}
                    blink={Math.max(blinkOf(who), blinkTake)}
                    wave={sh.wave === who ? 0.55 + 0.45 * Math.sin(t * 10) : 0}
                    point={sh.point === who ? 1 : 0}
                    flap={Math.max(
                      p.flap,
                      who === sh.speaker ? 0.28 * gesture : 0,
                    )}
                    bob={4 * wobble(`${who}-bob`, t, 1.1) - 8 * talk}
                    look={[(flip ? -dir : dir) + 0.22 * ex, lookUp + 0.15 * ey]}
                    size={b.size}
                    flip={flip}
                  />
                </div>
                {timeline.comic !== false && (
                  <ComicFx
                    x={p.x}
                    floor={FLOOR}
                    size={b.size}
                    rot={p.rot}
                    dy={p.dy}
                    mood={changed ? sh.moods?.[who] : undefined}
                    since={since}
                    act={sh.act?.[who]}
                    a={c.a}
                    faintAfter={c.faintAfter}
                    fps={fps}
                    out={out}
                  />
                )}
                {sh.react?.[who] && c.a >= 0 && (
                  <Reaction
                    emoji={sh.react[who]!}
                    x={p.x + out * 0.22 * b.size}
                    y={FLOOR - 0.6 * b.size + p.dy}
                    f={c.a}
                    fps={fps}
                    left={left}
                  />
                )}
              </React.Fragment>
            );
          })}
          {sh.fx && <Effect fx={sh.fx} f={f} from={[speakerX, FLOOR - 300]} />}
        </>
      )}
    </AbsoluteFill>
  );
};

export const End: React.FC<{
  sh: Shot;
  f: number;
  t: number;
  fps: number;
  v: boolean;
  mouth: (w: BirdName) => number;
}> = ({ sh, f, t, fps, v, mouth }) => {
  const a = spring({ frame: f, fps, config: { damping: 14 } });
  const et = sh.endText!;
  if (v)
    return (
      <AbsoluteFill style={{ alignItems: "center" }}>
        <Img
          src={staticFile("brand/icon.png")}
          style={{
            position: "absolute",
            top: 260,
            width: 280,
            height: 280,
            borderRadius: 62,
            transform: `scale(${a})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 580,
            fontSize: 140,
            fontWeight: 800,
            color: UI.white,
            opacity: a,
          }}
        >
          WordNest
        </div>
        <div
          style={{
            position: "absolute",
            top: 780,
            left: 60,
            right: 60,
            textAlign: "center",
            fontSize: 60,
            color: UI.white,
            opacity: 0.9 * a,
          }}
        >
          {et.line}
        </div>
        {et.badge && (
          <Img
            src={staticFile(`brand/${et.badge}`)}
            style={{
              position: "absolute",
              top: 960,
              width: 640,
              transform: `scale(${a})`,
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            top: 1200,
            fontSize: 54,
            color: UI.white,
            opacity: a,
          }}
        >
          {et.cta}
        </div>
        <Bird
          name="nesty"
          mood="happy"
          mouth={mouth("nesty")}
          wave={0.55 + 0.45 * Math.sin(t * 10)}
          bob={6 * Math.sin(t * 4.4)}
          nest
          size={460}
          style={{ position: "absolute", top: 1380, left: 40 }}
        />
        <Bird
          name="wordy"
          mood="happy"
          mouth={mouth("wordy")}
          bob={6 * Math.sin(t * 4.4 + 1)}
          nest
          size={460}
          flip
          style={{ position: "absolute", top: 1380, right: 40 }}
        />
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <Img
        src={staticFile("brand/icon.png")}
        style={{
          position: "absolute",
          top: 90,
          width: 200,
          height: 200,
          borderRadius: 44,
          transform: `scale(${a})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 310,
          fontSize: 110,
          fontWeight: 800,
          color: UI.white,
          opacity: a,
        }}
      >
        WordNest
      </div>
      <div
        style={{
          position: "absolute",
          top: 460,
          fontSize: 48,
          color: UI.white,
          opacity: 0.9 * a,
        }}
      >
        {et.line}
      </div>
      <Bird
        name="nesty"
        mood="happy"
        mouth={mouth("nesty")}
        wave={0.55 + 0.45 * Math.sin(t * 10)}
        bob={6 * Math.sin(t * 4.4)}
        nest
        size={420}
        style={{ position: "absolute", top: 560, left: 180 }}
      />
      <Bird
        name="wordy"
        mood="happy"
        mouth={mouth("wordy")}
        bob={6 * Math.sin(t * 4.4 + 1)}
        nest
        size={420}
        flip
        style={{ position: "absolute", top: 560, right: 180 }}
      />
      {et.badge && (
        <Img
          src={staticFile(`brand/${et.badge}`)}
          style={{
            position: "absolute",
            top: 600,
            width: 520,
            transform: `scale(${a})`,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          top: 820,
          fontSize: 46,
          color: UI.white,
          opacity: a,
        }}
      >
        {et.cta}
      </div>
    </AbsoluteFill>
  );
};
