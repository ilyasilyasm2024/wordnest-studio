#!/usr/bin/env bash
# Downloads the Piper voices used by the episodes into voices/ (git-ignored, ~100 MB each).
# Licenses: en_US-ljspeech public domain, de_DE-thorsten CC0, de_DE-kerstin CC0,
# fr_FR-siwis CC BY 4.0 (credit "SIWIS French Speech Synthesis Database" in the video description).
set -euo pipefail
cd "$(dirname "$0")/../voices"
BASE=https://huggingface.co/rhasspy/piper-voices/resolve/main
for v in en/en_US/ljspeech/high/en_US-ljspeech-high de/de_DE/thorsten/high/de_DE-thorsten-high \
         de/de_DE/kerstin/low/de_DE-kerstin-low fr/fr_FR/siwis/medium/fr_FR-siwis-medium; do
  f=$(basename "$v")
  [ -f "$f.onnx" ] || curl -fL -o "$f.onnx" "$BASE/$v.onnx"
  [ -f "$f.onnx.json" ] || curl -fL -o "$f.onnx.json" "$BASE/$v.onnx.json"
done
ls -lh
