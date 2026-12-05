# 人后大字 AI 剪辑工具包

把一条口播、直播或访谈视频交给 AI，完成内容重构、开头、标题、封面、粗剪、精剪、字幕，以及「人后大字」或「圆窗关系图」包装。

本工具和十个教学案例都在这个 Skill 的 `kits/behind-word-video-kit/` 里。首次使用，从此目录运行 `../../scripts/prepare.sh behind`。准备好后，打开 `prompts/codex-start.md`，提供视频路径、片名和想用的风格。

AI 先告诉你素材能剪几段，以及每段的主题、原片位置和预计时长。你选先剪的一段后，AI 才剪气口、加基本字幕，并给你可播放的粗剪。你看过、明确同意继续后，AI 再按指定风格精剪包装。

## 内容

| 位置 | 内容 |
|---|---|
| `AGENTS.md` | AI 执行手册，从这里开始 |
| `skills/live-clip` | 选题、重构、粗剪试听、发布包 |
| `skills/hook-opening` | 开头方法和钩子库 |
| `skills/jianying-draft` | 可选：剪映草稿解密、读取、修改、写回 |
| `skills/remotion-cut` | 默认路线：转写、粗剪气口与基本字幕、Studio 试听 |
| `skills/behind-word-viz` | 人后大字风格包、模板、自带字体和音效 |
| `skills/pip-board-viz` | 圆窗关系图风格包、模板、自带字体和音效 |
| `tools/gate.py` | Codex 分阶段过关检查 |
| `tools/render_helper.py` | 渲染助手：在沙箱外替 Codex 跑渲染、预览、抠像、导出 |
| `tools/render_request.py` | Codex 在沙箱里给渲染助手提交请求 |
| `prompts/codex-start.md` | Codex 读源码启动提示词 |
| `cases` | 人后大字 5 个案例的源码 |
| `cases/pip-board` | 圆窗关系图 5 个案例的源码 |

## 环境

默认剪辑需要 macOS、Python 3.10 以上、Node.js 18 以上、FFmpeg 和 Apple 命令行工具。首次准备用包内文件建立一份本机版本记录，渲染助手依此核对工具。还会准备 Python 环境、两套字体和语音转写模型。选择剪映草稿路线时，在首次准备完成后另运行 `./setup.sh --jianying`。

## 用 Codex 默认沙箱时：开两个终端

Codex 的默认沙箱（`workspace-write`）里 Chromium 和 Vision 起不来，Remotion 的预览、渲染、抠像都会失败。不用关沙箱，另开一个普通终端跑渲染助手：

```bash
# 在这份 Skill 的 kits/behind-word-video-kit 目录中，普通终端一直开着
source .venv/bin/activate
python3 tools/render_helper.py
```

- 第一次启动会联网装一份依赖（`npm ci --ignore-scripts`，约 300MB）和 Remotion 用的 Chrome（约 190MB），再建一个助手自己的 Python 环境（numpy、pillow、fonttools），都放在 `~/.render-helper/`。助手在沙箱外，不用仓库里的 `.venv`；`python3` 低于 3.10 时它会自动换用机器上的 3.10+。每个工程的 `node_modules` 从这里克隆（APFS 上不占空间）。已有同版本依赖时可以不联网：`python3 tools/render_helper.py --seed <某工程>/node_modules`。
- 成片默认只能导到工程目录里。要直接导到别处：`python3 tools/render_helper.py --allow-output ~/Movies/成片`。
- 助手启动时会按本机版本记录核对工具。如果这一份发行文件损坏，可从留存的同版 Skill 压缩包恢复。
- `~/.render-helper/` 必须在沙箱写不到的地方（默认就是）。如果你给 Codex 额外开了主目录的写权限，用 `--state <目录>` 换一个它写不到的位置。

助手只做固定的几件事（预览、单帧、联系表、抠像、人脸跟踪、封面抠像、HDR 转 SDR、闸门里的渲染、导出），命令由它自己拼，不接受任意命令；导出前仍要过闸门并有你说导出的原话。子进程不带你终端里的环境变量（令牌、代理、SSH 都不带），不跑 `npm install` 和任何 package script。

**仍然存在的风险：** 工程里的 TS/TSX 会在沙箱外被打包并在 Chromium 里执行，等于拥有你账号的权限；Studio 开着时本机其他进程也能访问它的端口（只监听本机）。只对你信任的工程、你看得住的 AI 开这个助手，不用时关掉。

## 预览案例

```bash
python3 cases/prepare_case.py 01-1104-创业是事找人
cd cases/01-1104-创业是事找人
npm i
npx remotion studio src/index.ts
```

圆窗关系图案例：

```bash
python3 cases/pip-board/prepare_case.py 01-1022-只打顺风局上不了分
cd cases/pip-board/01-1022-只打顺风局上不了分
npm i
npx remotion studio src/index.ts
```

案例不含原片，预览时人物位置是灰色占位，包装、字幕、标题和动效都是真实的。

## 使用限制

见 `NOTICE.md`。
