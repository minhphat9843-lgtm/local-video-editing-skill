#!/bin/bash
# 导出 1080p 成片，有声音时统一到 -14 LUFS。请在用户确认预览后、在普通终端运行。
# 用法：scripts/export.sh <工程名> <合成ID> <成片名>
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:?工程名}"; COMP="${2:?合成ID}"; OUT="${3:?成片名}"
[[ "$NAME" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || { echo "❌ 工程名不合法"; exit 1; }
case "$OUT" in */*|.*) echo "❌ 成片名不能含路径"; exit 1;; esac
cd "$ROOT/work/$NAME"
mkdir -p out _work
OUT="${OUT%.mp4}"
FINAL="out/$OUT.mp4"
TMP_FINAL="_work/export_final.mp4"
[ ! -e "$FINAL" ] || { echo "❌ 已存在，不覆盖：$PWD/$FINAL"; exit 1; }
RAW="_work/export_raw.mp4"
rm -f "$RAW"

npx remotion render src/index.ts "$COMP" "$RAW" \
  --codec=h264 --crf=16 --pixel-format=yuv420p \
  --audio-codec=aac --audio-bitrate=320k --gl=angle --concurrency=4

if [ -n "$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$RAW")" ]; then
  ffmpeg -v error -y -i "$RAW" -c:v copy \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true,alimiter=limit=0.89:attack=2:release=50:level=disabled" \
    -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$TMP_FINAL"
  mv "$TMP_FINAL" "$FINAL"
  rm -f "$RAW"
  ffmpeg -hide_banner -nostats -i "$FINAL" -af ebur128=peak=true -f null - 2>&1 | tail -12
else
  mv "$RAW" "$FINAL"
  echo "⚠️ 这条没有音轨"
fi
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 "$FINAL"
echo "✅ $PWD/$FINAL"
