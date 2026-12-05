#!/bin/bash
# 半分辨率渲染后拼联系表，只用于检查。请在普通终端运行。
# 用法：scripts/proof.sh <工程名> <合成ID> [间隔秒，默认 2]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:?工程名}"; COMP="${2:?合成ID}"; EVERY="${3:-2}"
[[ "$NAME" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || { echo "❌ 工程名不合法"; exit 1; }
[[ "$EVERY" =~ ^[0-9]+([.][0-9]+)?$ ]] || { echo "❌ 间隔秒不合法"; exit 1; }
cd "$ROOT/work/$NAME"
mkdir -p _work
rm -f _work/proof_*.jpg _work/proof.mp4

npx remotion render src/index.ts "$COMP" _work/proof.mp4 \
  --scale=0.5 --crf=26 --muted --gl=angle --concurrency=2

# 每页 4×4，从左到右、从上到下，相邻两格相隔 EVERY 秒
ffmpeg -v error -y -i _work/proof.mp4 \
  -vf "fps=1/${EVERY},scale=480:-2,tile=4x4:padding=4:color=white" \
  -q:v 3 _work/proof_%02d.jpg
rm -f _work/proof.mp4
echo "✅ 联系表（每格相隔 ${EVERY} 秒）："
ls "$PWD"/_work/proof_*.jpg
