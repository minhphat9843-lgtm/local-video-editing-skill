# 水墨 3D 宣传片工具包

把一条配音做成横版水墨 3D 宣传片：宣纸地面上的真 3D 舞台、瓷釉小 Bot、立体书法字、3D 墨滴、朱砂印章，镜头按配音逐字卡点。

先看 `examples/风格样片.mp4`。

## 安装

需要 macOS、Node.js 18 以上、Python 3.10 以上和 FFmpeg。粗剪字幕使用 Mac 的 Apple 命令行工具。以下命令在 Skill 内的 `kits/ink3d-promo-kit/` 目录运行。

```bash
../../scripts/prepare.sh ink
```

## 用 Codex 做片

在仓库根目录打开 Codex，发送：

```text
先完整读 prompts/codex-start.md，并严格执行。

素材：<源音视频或干声路径，没有就写“还没有”>
片名：<片名，工程名用英文>
内容：<这条片要讲什么>
```

先确认一段，按 `references/做片流程与坑.md` 做带人声和基础字幕的粗剪 MP4。用户明确通过这条粗剪后，再对词、写分镜，等分镜确认后制作水墨画面和混音。

水墨精剪使用 Chromium，需要时在普通终端运行：

```bash
cd work/<工程名> && npm run studio       # 预览
scripts/proof.sh <工程名> <合成ID> 2      # 在仓库根目录运行，抽帧给 Codex 自查
scripts/export.sh <工程名> <合成ID> <成片名>  # 在仓库根目录运行，确认后导出
```

素材和授权说明见 `NOTICE.md`。
