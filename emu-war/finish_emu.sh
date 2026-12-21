#!/usr/bin/env bash
set -e
mkdir -p out
T="${1:-The-War-Australia-Lost-to-Birds}"
F="out/${T}.mp4"
echo "Normalizing audio mix to -14 LUFS..."
ffmpeg -v error -y -i mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -ac 2 mix.wav
echo "Encoding 1080x1920 30fps H.264 MP4..."
ffmpeg -v error -y -pattern_type glob -framerate 10 -i 'frames/f*.jpg' -i mix.wav \
  -map 0:v:0 -map 1:a:0 \
  -vf "scale=1080:1920:flags=lanczos,fps=30" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans):"
ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ffmpeg -v error -y -i "$F" -vf "fps=0.5,scale=180:-1,tile=10x5" -frames:v 1 out/qa_sheet.jpg
echo "DONE: $F"
