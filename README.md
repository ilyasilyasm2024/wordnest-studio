# WordNest Studio

Cartoon studio for the WordNest marketing series "Nesty & Wordy" (vertical 1080×1920 episodes).
JSON script → Piper voices → Remotion (React + SVG) → MP4.

```bash
npm install                      # registry.npmjs.org only (see .npmrc)
python3 -m venv .venv && .venv/bin/pip install piper-tts numpy
tools/get-voices.sh              # Piper voices into voices/
npm run voices -- episodes/ep01-de-en.json
npm run dev                      # live preview
npm run render -- ep01-de-en     # out/ep01-de-en.mp4
```

Docs: [CLAUDE.md](CLAUDE.md), [docs/CONTEXT.md](docs/CONTEXT.md), [docs/ROADMAP.md](docs/ROADMAP.md),
[docs/SCRIPT-FORMAT.md](docs/SCRIPT-FORMAT.md), [docs/CHARACTERS.md](docs/CHARACTERS.md).
# wordnest-studio
