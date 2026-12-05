#!/bin/bash
# 安装模板依赖和 Remotion 的 Chromium。请在普通终端运行。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"

if ! printf '%s' "$ROOT" | LC_ALL=C grep -q '^[ -~]*$'; then
  echo "此路径含有中文或特殊字符。如普通终端的浏览器启动失败，可选全英文的 Skill 安装路径。"
fi

for c in node npm ffmpeg ffprobe python3; do
  command -v "$c" >/dev/null || { echo "❌ 缺少 $c"; exit 1; }
done
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 18 ] || { echo "❌ 需要 Node 18+，当前 $(node -v)"; exit 1; }

cd "$ROOT/template"
if [ ! -x node_modules/.bin/remotion ] || ! npm ls --depth=0 --offline >/dev/null 2>&1; then
  npm ci --no-audit --no-fund
fi
./node_modules/.bin/remotion browser ensure

if ! python3 -c 'import numpy, scipy' 2>/dev/null; then
  echo "⚠️ 没有 numpy 或 scipy，合成音乐和音效前请运行：../../scripts/prepare.sh ink"
fi
echo "✅ 安装完成。新建工程：scripts/new_project.sh my_promo"
