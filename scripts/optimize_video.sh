#!/usr/bin/env bash
# Re-encode one video for the web:
#   H.264 High, 8-bit 4:2:0, 720 px wide, at most 30 fps,
#   AAC stereo when the source has sound, faststart for quick playback.
# Usage: scripts/optimize_video.sh input.mp4 output.mp4 [audio-kbps]
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Usage: $0 input.mp4 output.mp4 [audio-kbps]" >&2
  exit 1
fi

src="$1"
out="$2"
abr="${3:-96}k"

audio_args=(-c:a aac -b:a "$abr" -ac 2)
if ! ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$src" | grep -q .; then
  audio_args=(-an)
fi

ffmpeg -y -i "$src" \
  -vf "scale='min(720,iw)':-2:flags=lanczos,fps=30" \
  -c:v libx264 -preset slow -crf 24 -profile:v high -level 4.0 -pix_fmt yuv420p \
  "${audio_args[@]}" \
  -movflags +faststart \
  "$out"
