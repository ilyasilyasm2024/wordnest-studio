#!/usr/bin/env bash
# Downloads Kenney's CC0 sound packs (kenney.nl: free for commercial use, no credit needed) into
# .cache/kenney/ (git-ignored). Used by episodes with "sound": "kenney" (tools/voices.py).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .cache/kenney
J=.cache/kenney/cookies.txt
for p in impact-sounds interface-sounds music-jingles; do
  [ -d ".cache/kenney/$p" ] && continue
  curl -fsL -A "Mozilla/5.0" -c $J -b $J "https://kenney.nl/assets/$p" >/dev/null
  id=$(printf "assets/%s" "$p" | xxd -p | tr -d '\n')
  url=$(curl -fsL -A "Mozilla/5.0" -c $J -b $J -H "Referer: https://kenney.nl/assets/$p" "https://kenney.nl/download-link/$id" \
    | python3 -c "import json,sys;print(json.load(sys.stdin)['url'])")
  curl -fsL -A "Mozilla/5.0" -b $J -o ".cache/kenney/$p.zip" "$url"
  mkdir -p ".cache/kenney/$p" && unzip -oq ".cache/kenney/$p.zip" -d ".cache/kenney/$p" && rm ".cache/kenney/$p.zip"
done
rm -f $J
ls .cache/kenney
