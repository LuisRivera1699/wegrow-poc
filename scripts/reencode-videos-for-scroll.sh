#!/usr/bin/env bash
# Re-encode scrollplay MP4s for smoother scrubbing on iOS Safari.
# Requires: brew install ffmpeg
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$ROOT/public/videos"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg not found. Install with: brew install ffmpeg"
  exit 1
fi

for name in idle stop1 stop2 stop3; do
  src="$DIR/${name}.mp4"
  tmp="$DIR/${name}.scrub.tmp.mp4"
  bak="$DIR/${name}.original.mp4"

  echo "Encoding ${name}.mp4 ..."
  ffmpeg -y -i "$src" -an \
    -vf "scale='min(1280,iw)':-2" \
    -c:v libx264 -profile:v baseline -level 3.0 -pix_fmt yuv420p \
    -g 12 -keyint_min 12 -sc_threshold 0 \
    -movflags +faststart \
    "$tmp"

  if [[ ! -f "$bak" ]]; then
    cp "$src" "$bak"
  fi

  mv "$tmp" "$src"
  echo "  -> replaced $src (backup: ${name}.original.mp4)"
done

echo "Done. Restart dev server and hard-refresh on your phone."
