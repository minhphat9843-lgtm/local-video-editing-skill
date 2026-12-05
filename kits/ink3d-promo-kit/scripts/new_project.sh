#!/bin/bash
# 用法：scripts/new_project.sh <英文工程名>
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:-}"

if ! [[ "$NAME" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]]; then
  echo "用法：scripts/new_project.sh <工程名>，工程名只用英文、数字、点、下划线和连字符"
  exit 1
fi
[ -d "$ROOT/template/node_modules" ] || { echo "❌ 请先在普通终端运行 ./setup.sh"; exit 1; }

DST="$ROOT/work/$NAME"
[ ! -e "$DST" ] || { echo "❌ 已存在：$DST"; exit 1; }
mkdir -p "$ROOT/work"
# APFS 上用克隆复制，node_modules 几乎不占额外空间
cp -cR "$ROOT/template" "$DST" 2>/dev/null || { rm -rf "$DST"; cp -R "$ROOT/template" "$DST"; }
mkdir -p "$DST/public/audio" "$DST/_work" "$DST/out"
echo "✅ $DST"
