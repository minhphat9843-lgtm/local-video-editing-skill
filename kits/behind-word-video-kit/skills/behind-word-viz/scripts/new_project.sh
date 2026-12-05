#!/bin/zsh
# 用法: new_project.sh <工程目录>
# 建 Remotion 竖屏工程（人后大字风）：拷模板、克隆 node_modules（APFS cp -c 不占空间）、独立 git init。
# 之后按 SKILL.md「流程」放口播：from_jianying.py + rebuild_aroll.py，或 from_srt.py。
set -e
SK="${0:A:h}/.."
P="${1:?工程目录}"
[ -e "$P" ] && { echo "✗ $P 已存在"; exit 1; }
mkdir -p "$P"; cp -R "$SK/assets/template/." "$P/"
mkdir -p "$P/public/sfx" "$P/public/fonts"; cp "$SK"/assets/sfx/*.wav "$P/public/sfx/"; cp "$SK/assets/fonts/Cherolina.otf" "$P/public/fonts/"
# 渲染助手开着时（tools/render_helper.py）先从它的依赖仓克隆，不用联网；沙箱里渲染前还要跑一次 render_request.py install
KIT="${SK:A:h:h}"
STORE=$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1])).get("store_path") or "")' "$KIT/.render-helper/heartbeat.json" 2>/dev/null || true)
SEED=""
candidates=("$KIT"/projects/*/node_modules(N/))
[[ -z "$STORE" ]] || candidates=("$STORE/node_modules" "${candidates[@]}")
for candidate in "${candidates[@]}"; do
  [[ -d "$candidate/@remotion/media" && -f "$candidate/remotion/package.json" ]] || continue
  if node -e 'const fs=require("fs"); const read=p=>JSON.parse(fs.readFileSync(p)); process.exit(Number(read(process.argv[1]).dependencies.remotion !== read(process.argv[2]).version))' "$P/package.json" "$candidate/remotion/package.json"; then
    SEED="$candidate"
    break
  fi
done
if [[ -n "$SEED" ]]; then
  mkdir -p "$P/node_modules"
  cp -c -R "$SEED/." "$P/node_modules/" 2>/dev/null || cp -R "$SEED/." "$P/node_modules/"
else
  (cd "$P" && npm i --no-audit --no-fund)
fi
# 占位口播（灰底静音 40s）：让模板开箱就能在 Studio 里预览；放真口播时会被覆盖
ffmpeg -v error -y -f lavfi -i color=c=0x3a3f4a:s=720x1280:r=30 -f lavfi -i anullsrc=r=48000:cl=stereo -t 40 -c:v libx264 -preset veryfast -c:a aac "$P/public/aroll_c1.mp4"
zsh "$SK/scripts/subset_font.sh" "$P" >/dev/null
cd "$P" && git init -q && echo "✅ $P（git 顶层: $(git rev-parse --show-toplevel)）"
