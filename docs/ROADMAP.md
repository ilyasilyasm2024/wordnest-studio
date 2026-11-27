# Roadmap

## Current position

**Step 1 is done**: the studio is set up, and ep01-de-en renders in Remotion with the same look as the approved Python version.
**Staging toolkit done** (most of steps 2 and 3): scenes, transitions, camera, enter/exit, actions, reactions, fx, sfx, all from the script. Demo: `wordnest-episodes/lab-toolkit.mp4`.
**Sync pass done**: listeners react at the cue, sfx on the exact frame, viseme lip sync, word-by-word subtitles, pause / interrupt / per-line voice.
**ep01 restaged and done in 3 versions** (DE, FR, AR → EN) in `wordnest-episodes/`.
**Series rules done** (docs/SERIES.md): CEFR levels, dictionary in `curriculum/`, one part per episode, checks in verify, `coverage` and `deck` tools. ep01 renamed `a1-01-*`.
**Official A1 lists in** (Oxford for English, Goethe for German).
**English A1 sorted** (902/902 words, 20 topics, 56 parts) and **gallery** (Fluent Emoji 3D, 744/902 words with a picture, 104 of them composed).
**House style set (2026-11-07)**: the user approved `experiments/lab-x4-all.mp4` (funny kid script, MAI voices with emotions, listen check, speech-to-text timings, Kenney sfx, marimba music, comic fx, organic motion) as the base for every video; docs/CONTEXT.md → "The house style". **Focus: FR → EN only.** `a1-01-fr-en` redone in this style (approved). **Greetings taught completely** (7 episodes, plan in docs/CONTEXT.md → "Greetings"): `a1-02-fr-en` (hi, hey, bye) approved, `a1-03-fr-en` (please, sorry, welcome) approved, `a1-04-fr-en` (yes, no, OK) approved, `a1-05-fr-en` (name, meet, nice) approved, `a1-06-fr-en` (fine, thanks, oh) approved, `a1-07-fr-en` (yeah, introduce, dear) done, waiting for review: **greetings complete**. Greetings approved. **Les gens et la famille complete** (a1-08 … a1-21, with YouTube kits). **Les nombres** in progress: a1-22 … a1-28 done; a1-29 … a1-35 scripted, on hold until the user says "zid" (two-week stock reached).
**Next (old):** no new videos for now (user's request). The user reviews the gallery (`public/gallery/index.html`); then translations (DE/FR/AR) for A1, and composed pictures for the remaining words. Then step 6 with `npm run coverage`. Voices: Azure only (decided).

## Steps

| # | Step | Status |
|---|---|---|
| 1 | Setup: Remotion + TypeScript, SVG port of the birds, episode scene, `tools/voices.py` (Piper, cartoon pitch, sfx, music, lip sync), render/still/check tools, docs | ✅ done |
| 2 | Better animation on the birds: squash & stretch on talking and hopping, flapping wings, head tilt, eyes that follow the speaker, enter/exit (fly, drop, pop), actions (jump, spin, dance, faint…) | 🟡 done, waiting for review |
| 3 | Richer scenes: 7 backgrounds per shot (`"scene": "airport"`), transitions, emoji reactions, camera (zoom, punch, shake), fx (confetti, hearts…), more sfx | 🟡 done, waiting for review |
| 4 | Better voices: Azure backend ✅, the user chose Azure for everything ✅, ep01 switched ✅. Still to do: pick and tune Azure voices for FR, EN and MSA (kid-like) | 🟡 started |
| 5 | Language versions of ep01 (now `a1-01-*`): FR and AR (RTL subtitles, MSA). Shared shot structure, translated texts | 🟡 done, waiting for review |
| 6 | English A1 episodes, one per dictionary part (docs/SERIES.md; scenarios approved by the user first), then the next levels and the AR → DE sub-series | waiting for the A1 dictionary |
| 7 | Quality of life: captions word by word (✅ highlight of the spoken word), safe zones for the TikTok UI, a cover image per episode, export presets | |

Order can change if the user asks. One step at a time: show the result, get a "good", then go on.
