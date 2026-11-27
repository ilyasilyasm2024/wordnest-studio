# CLAUDE.md

**WordNest Studio**: the cartoon studio for the marketing videos of the **WordNest** app. It makes short vertical episodes (TikTok, Reels, Shorts) with the bird characters **Nesty & Wordy**.

- Episodes are written as JSON scripts.
- The voices are made by Piper TTS.
- Remotion (React + SVG) renders the video.

## Always start here

1. Read [docs/CONTEXT.md](docs/CONTEXT.md): the app, the series, the decisions already taken, and where we stopped.
2. Read [docs/ROADMAP.md](docs/ROADMAP.md) → "Current position", then the latest entries of [docs/PROGRESS.md](docs/PROGRESS.md).
3. When you write or change an episode, check [docs/SERIES.md](docs/SERIES.md) (CEFR levels, dictionary, 3 words per episode), [docs/IMAGES.md](docs/IMAGES.md) (a Fluent Emoji 3D picture per word, one style), [docs/SCRIPT-FORMAT.md](docs/SCRIPT-FORMAT.md) and [docs/CHARACTERS.md](docs/CHARACTERS.md).

## The user

- Ilyas, the developer of WordNest. They speak Moroccan Darija: **reply in Darija** (technical terms in English are fine). When they write in English, answer in English.
- **Current focus: FR → EN only** (French speakers learning English). Every video follows the house style in docs/CONTEXT.md → "The house style": funny and childlike, MAI voices with emotions, comic effects. Try new ideas as `lab-…` episodes in `wordnest-episodes/experiments/`, never over an approved video.
- They want speed. Make changes in one batch, show the result (stills or the MP4), and don't do long back-and-forth on small things.
- Write the characters and the scenario first, get them approved, and only then draw or animate.
- Arabic versions use Modern Standard Arabic, never Darija.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Remotion Studio in the browser: live preview, timeline, props |
| `npm run voices -- episodes/<id>.json` | Speech (cached), mix.wav and timeline.json into `public/audio/<id>/` |
| `npm run render -- <id>` | Voices + full MP4 → `wordnest-episodes/<id>.mp4` (~25 s for 35 s of video) |
| `npm run render -- <id> --preview` | Half size, faster → `out/<id>-preview.mp4` |
| `npm run still -- <id> <frame>` | One PNG frame → `out/<id>-<frame>.png`. Use it to check a shot, then Read the PNG |
| `npm run verify` | typecheck + episode checks + series rules. Must be green before every commit |
| `npm run coverage -- [en] [A1]` | which dictionary parts have an episode, and the next one to make |
| `npm run deck -- en A1 de` | the level's words as a WordNest import CSV → `out/decks/en-a1-de.csv` |
| `npm run youtube [id…]` | YouTube thumbnail (1280×720), vertical cover (1080×1920) and title / description / tags (`<id>.txt`) per episode → `wordnest-episodes/youtube/`, from `marketing/youtube-fr.json` (add each new episode there) |
| `npm run social [id…]` | Pinterest pin (1000×1500), Instagram post (1080×1350) and their texts (`<id>.txt`) per episode → `wordnest-episodes/social/`, from `marketing/youtube-fr.json` (each episode needs a short `pin` headline there) |
| `npm run short-thumbs [id…]` | thumbnail (1280×720) + vertical cover (1080×1920) of each marketing short (`notif-…`, `ai-…`, data in `src/ShortThumb.tsx`) → next to its MP4 in `wordnest-episodes/marketing-notif-shorts/` or `marketing-ai-shorts/` |
| `tools/get-kenney.sh` | downloads Kenney's CC0 sound packs into `.cache/kenney/` (needed by `npm run voices`) |
| `npm run gallery` | downloads the Fluent Emoji 3D pictures, composes the rest (`compose.csv`), writes `public/gallery/index.html`: all pictures + which words still need one |

A new episode needs three things:
1. the file `episodes/<id>.json`, with an id like `a1-02-de-en` (level, number, viewer language, target language);
2. its id added to `src/episodes.ts`;
3. `npm run voices -- episodes/<id>.json` before you preview it.

## Rules (non-negotiable)

- **npm registry**: the global `~/.npmrc` points to a private company registry and holds auth. **Never use it and never print its auth value.**
  - This project's `.npmrc` forces `https://registry.npmjs.org/`.
  - Install with `npm_config_registry=https://registry.npmjs.org/ npm install --save-exact <pkg>`.
  - `package-lock.json` must only resolve from registry.npmjs.org. Check with `grep resolved package-lock.json | grep -v registry.npmjs.org`.
- **Secrets**:
  - TTS keys (Google Cloud / Azure) go only in `.env`, which is git-ignored. See `.env.example`.
  - Never print, commit or log them, and don't ask the user to paste keys in the chat.
- **Privacy**: never send the user's email address to external services (no User-Agent, URL or payload with it).
- **Licenses**:
  - Use only voices and assets that we are allowed to use commercially (see the voice table in docs/CONTEXT.md).
  - The Arabic Piper voice "kareem" has no license, so it is not used.
  - Use the Google Play badge unchanged, from Google's official badge files.
- **Publishing**: the app is public on Google Play (user, 2026-11-08), so videos with the badge and "lien en bio" can go out. The user uploads and schedules them (2 Shorts a day); never upload anything yourself.
- **Git**:
  - Commits use `feat: …` / `fix: …` / `docs: …` and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Never rewrite history.
  - After each roadmap step, update ROADMAP status and add a PROGRESS.md entry (newest at the top).
- **Big files stay out of git**: voices (`tools/get-voices.sh` downloads them), word pictures (`npm run gallery` downloads them), `.venv/`, `.cache/`, `out/`, `wordnest-episodes/`, `public/audio/` (generated).

## Layout

```
episodes/            episode scripts (JSON), one per language version: a1-01-de-en.json, a1-01-fr-en.json …
curriculum/          the series dictionary: <target>/<LEVEL>.csv + topics.csv (docs/SERIES.md)
src/Episode.tsx      the vertical episode scene (background, branch, badge, hook, word card, birds, subtitles, end screen)
src/characters/      Bird.tsx (SVG birds, all moods) and palette.ts (cast colors and layout colors)
src/stage/           scenes.tsx (backgrounds), motion.ts (actions, enter/exit), stage.ts (who stands where, cue clock), effects.tsx (reactions, fx), sound.tsx (sfx on the exact frame)
src/episodes.ts      list of episode ids → one Remotion composition each
src/types.ts         shape of timeline.json
tools/voices.py      Piper TTS + cartoon pitch + sfx + music + lip-sync envelopes → public/audio/<id>/
tools/*.mjs          render, still, check-episodes, coverage, deck (curriculum.mjs reads the dictionary)
wordnest-episodes/   finished MP4s, one per episode version (git-ignored); out/ is scratch (stills, previews)
public/brand/        app icon, official Google Play badges (gp-badge-<lang>.png)
public/gallery/      word pictures <word>.png (Fluent Emoji 3D, MIT, git-ignored; `npm run gallery`), shared by all languages
curriculum/pictures.csv  word → Fluent asset name; compose.csv: pictures composed of Fluent pieces (tools/compose.py) (docs/IMAGES.md)
reference/           the old Python renderer (from the app repo) and images of the approved look; port from it, don't run it
voices/              Piper .onnx models (git-ignored)
```

## Environment notes

- Linux, Node 22, Python venv in `.venv/` (`piper-tts`, `numpy`, `azure-cognitiveservices-speech`, `pillow`). Recreate it with `python3 -m venv .venv && .venv/bin/pip install --index-url https://pypi.org/simple piper-tts numpy azure-cognitiveservices-speech pillow` (the Azure SDK gives word and viseme timings; Pillow composes word pictures).
- ffmpeg is in `/usr/bin/ffmpeg`. Google Chrome is installed, and Remotion uses its own headless shell.
- Fonts: Noto Sans, Noto Sans Arabic and Noto Color Emoji come from the system. Card pictures are Fluent Emoji 3D PNGs in `public/gallery/`; Noto emoji only for gag cards and reactions.
- The WordNest app repo is at `~/Desktop/flash-card-react-native-app`, with the logo at `assets/images/icon.png` and the landing page in `docs/site/`. Don't change the app from here.
