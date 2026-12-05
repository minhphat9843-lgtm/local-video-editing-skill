---
name: local-video-editing
display_name: 本地视频剪辑｜大冰的小屋
display_name_en: Local Video Editing
description: 在 Mac 上把口播剪成人后大字或圆窗关系图视频，或把配音做成水墨 3D 宣传片。用户说“用圆窗剪这条”“把大字放在人后”“做个水墨 3D”时使用。三种风格的模板、字体、制作流程和案例随本 Skill 提供。
description_zh: 将口播或直播素材剪成人后大字、圆窗关系图视频，也能将配音制作成水墨 3D 宣传片。
description_en: Edit talking-head and livestream clips with typography or relationship diagrams, or turn narration into an ink-style 3D promo.
version: 1.0.0
author: 大冰的小屋
tags:
  - 大冰的小屋
examples_zh:
  - 用人后大字风格剪这段口播
  - 用圆窗关系图剪这条直播切片
  - 把这段配音做成水墨 3D 宣传片
---

# 本地视频剪辑

**安装**　将整个 `local-video-editing` 文件夹放进当前 AI 的用户 Skill 目录，保留里面的 `kits` 和 `scripts`。例如 Codex 可使用 `~/.codex/skills/local-video-editing/`。AI 从本文件所在位置开始解析以下相对路径。选择现有的同名安装前，先检查其中是否已有用户工程。

**首次使用**　进入本文件所在目录。人后大字或圆窗运行 `./scripts/prepare.sh behind`，水墨运行 `./scripts/prepare.sh ink`。安装时希望一次备齐三种风格可以运行 `./scripts/prepare.sh all`。程序只在这台 Mac 上准备所选风格的运行环境，全程使用包内的风格文件。缺少通用软件时按实际提示准备后重试。首次配置或启动渲染助手需要联网取得公开依赖。环境已准备好时直接按下面的流程做片。

## 三步剪辑流程

1. **先让用户选段。** 梳理原素材，先报适合剪的总段数，再按编号列出每段的主题、原片时间范围和大致时长，问用户先剪哪一段。只有一段也要确认。用户若已明确指定本次先剪的具体原片范围，可以沿用这个选择。等选定一段再开始动剪辑。连麦素材按实际换人区分通数，同一通里话题变了仍算同一通。
2. **只粗剪用户选的那一段。** 剪掉影响理解的重复、空白和拖长的气口，保留原意和自然停顿，加上校对过的基础字幕。用源画面或简洁底画，保留人声。交付一条用户能播放、能听声音的粗剪预览，请他确认对白、节奏和字幕。用户要改就改完再发，等用户明确通过当前粗剪再继续。
3. **通过粗剪后才精剪。** 按用户选择的人后大字、圆窗关系图或水墨 3D 风格做分镜和包装，完成该风格要求的画面、动效和声音设计，按手册自查。精剪若改了已确认的对白、切点或基础字幕，先让用户确认更新后的粗剪。要做下一段时，对那一段单独确认和审粗剪。正式导出仍按各风格手册取得确认。

选段和粗剪预览都要得到用户明确确认。自动执行的授权不能替代这两次确认。文字说明、截图、旧版预览和助手的自检都不能代替这次可播放的粗剪。

## 人后大字或圆窗关系图

1. 进入 `kits/behind-word-video-kit/`，完整读 `prompts/codex-start.md` 和 `AGENTS.md`，先做候选段分析。粗剪通过后，再读所选风格和两个案例，按手册写本片案例笔记。人后大字在 `skills/behind-word-viz/`，圆窗在 `skills/pip-board-viz/`。
2. 收齐源视频路径、片名和风格。选段后用竖屏工具剪气口并校对字幕，给用户看 Studio 的 `A-气口预览`。记录用户对实际预览的原话，通过检查后再做精剪包装。
3. 需要打开预览时，用 `.venv/bin/python tools/render_request.py status` 检查渲染助手。如果助手未启动，把包含实际路径的命令交给用户，在独立的普通终端进入同一个工具目录，运行 `source .venv/bin/activate` 和 `python3 tools/render_helper.py`，保持窗口开启。

## 水墨 3D

**想先试一张画面**　从本 Skill 根目录在普通终端运行 `./scripts/prepare.sh ink && npm --prefix kits/ink3d-promo-kit/template run still`。它会渲染样片第 300 帧，输出到 `kits/ink3d-promo-kit/template/out/still.png`。要保留旧测试图时先另存。

1. 进入 `kits/ink3d-promo-kit/`，完整读 `prompts/codex-start.md` 并执行。原版无声样片在 `examples/风格样片.mp4`，双击就能看。工作流、画面与声音的规则在 `references/`，新工程从本地 `template/` 创建。
2. 收齐配音或配音来源、片名和内容。先让用户选定本次内容，用真实配音做带基础字幕的粗剪。只有配音时，用简洁底画和基础字幕做可播放的预览。粗剪通过后，再根据同一版配音的真实逐字时间写分镜，请用户确认后做水墨精剪。生成音乐或音效时使用工具目录中的 `.venv/bin/python`。
3. 打开预览、做两轮抽帧自查。获得导出确认后再交付成片。如果系统沙箱拦住渲染，把当前工程的普通终端命令提供给用户。

工具目录需要可写，制作中产生的工程在对应工具的 `projects/` 或 `work/`。原工程需要保留时，把它连同素材与成片另行备份。用完可以清理下载的 ZIP；保留已安装的整个 Skill 和已准备好的工具、字体及模型，供下次剪辑使用。
