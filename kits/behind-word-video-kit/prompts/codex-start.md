# Codex 启动提示词

按「分析候选 → 选一段 → 粗剪试听 → 精剪包装」制作竖屏视频。选段前先完成第 0 步，包装前完成第 3、4 步。

## 0. 初筛并请使用者选一段

先进入本工具目录，确认有 `AGENTS.md`、`skills/` 和 `cases/`。读 [执行手册](../AGENTS.md) 的「两次确认」和 [选段说明](../skills/live-clip/references/selection.md)。初筛只看原片和带时间的逐字稿，有需要就按 [转写方法](../skills/remotion-cut/SKILL.md) 读音轨转写。此时不用建工程、跑渲染助手或读包装案例。

第一份剪辑方案先说明原片共能剪几段，逐段列编号、主题、原片起止时间、预计时长、核心内容。可推荐先剪哪一段并给一句理由。发完停下，等使用者明确选先做的一段。只有一段也等；使用者已经明确指定具体范围时，可沿用这一选择。

## 1. 粗剪只做选中的一段

选定后完整读 `AGENTS.md`、`skills/remotion-cut/SKILL.md`、`skills/live-clip/references/editing-rules.md` 和计划、粗剪回执要求的文件，再建工程、接入该段。开头建议并入粗剪试听。交付可播放的 `A-气口预览` 后等使用者明确确认，流程见第 5 节。

## 2. 选风格和案例

- 观点、演讲、直播切片：默认用 `skills/behind-word-viz`。
- 讲人物或公司关系：用 `skills/pip-board-viz`。选定素材段后按 `AGENTS.md` 第 6B 节建工程（`new_project.sh <工程> --cut-first`）。
- 使用者点名风格时，听使用者的。

粗剪通过后，看 `cases/README.md`，选 **2 个**最接近当前视频的案例：一个内容接近，一个节奏或时长接近。人后大字的案例在 `cases/0*`，圆窗的案例在 `cases/pip-board/0*`，只选所选风格的。

## 3. 必须完整读的文件

用能输出全文的方式分段读到文件末尾。**不许只用 `grep`、`head`、`tail`、摘要或文件名来判断内容。** 文件太长就按行分段继续读。

通用规则：

- `skills/live-clip/references/selection.md`
- `skills/live-clip/references/editing-rules.md`
- `skills/live-clip/references/publish-pack.md`
- `skills/live-clip/references/risk-check.md`
- `skills/hook-opening/SKILL.md`
- `skills/hook-opening/references/hook-patterns.md`
- `skills/hook-opening/references/opening-package.md`
- `skills/remotion-cut/SKILL.md`

精剪包装前读所选风格包：

- `SKILL.md`
- `references/` 下的全部 `.md`
- 模板（`assets/template/`）里的 `src/Root.tsx`、`src/kit*.tsx`，以及圆窗风格的 `src/pipkit.tsx`、`src/speechkit.tsx`、`src/ARoll.tsx`、`src/Sfx.tsx`、`qa.mjs`

两个案例：

- 分镜源码：`src/C*.tsx` 或 `src/scenes/*.tsx`
- 组件：`src/kit*.tsx`、`src/pipkit.tsx`、`src/speechkit.tsx`（存在时）
- 时间数据：`src/behind.ts`（存在时）
- 字幕（人后大字 `src/data.ts`，圆窗 `_work/subtitles.json`）至少读开头 30 条、中段 30 条、结尾 30 条，并和分镜时间对照

## 4. 精剪包装前写读码笔记

写到 `work/<片名>/source-notes.md`，每一项都要带 `文件:行号`：

1. **读过的文件清单**：路径和总行数。
2. **两个案例的分镜拆解**：逐段写时间、口播、画面、动效、音效，以及画面比耳朵多给了什么。
3. **贯穿母题**：这条片用什么画面串起来，第一次出现和回收分别在哪里。
4. **人后大字或关系图**：每个词为什么选它，出现多久，和台词怎么卡点。
5. **节奏数据**：视觉事件间隔、最长静止时间、全屏和包装段的比例。
6. **组件用法**：实际用过的组件、关键参数和入场方式。
7. **这套风格明确不做的事**：至少 8 条，必须来自规则文件。
8. **本片怎么用**：准备借鉴什么，不能照抄什么，本片自己的母题是什么。

写不出行号，就说明还没读到，回去读。不许编造行号。

## 5. 开工规则

- 严格按 `AGENTS.md` 的默认路线逐步做，圆窗风格换成第 6B 节的命令。每步都运行 `python3 tools/gate.py <工程> <阶段>` 并贴真实输出，最后贴 `python3 tools/gate.py report <工程>`。
- 先看素材和逐字稿，汇报能剪几段，每段列编号、主题、原片起止、预计时长和核心内容，然后停下等使用者明确选先剪的一段。仅在使用者已明确指定这一个范围时可直接继续。选段原话写入 `_gate/user_selected_clip.txt`。
- 只实际粗剪那一段，剪多余的停顿、气口和明显口误，加基础字幕。打开并交付可播放的 `A-气口预览`，停下等使用者试听并明确确认。收到当前版确认原话，才写 `_gate/user_confirmed_cut.txt`，通过 `preview` 后再精剪包装。
- 写每个镜头前，先回看笔记里对应的案例写法。
- 不许复制案例文案，不许用模板示例充数，不许用占位内容冒充完成。
- 气口剪完把字幕从头到尾读一遍查同音字，写 `_gate/proofread.md`；中文改过，英文必须重翻。
- 至少自查两轮：抽帧看图，列出带时间点的问题，改代码，再抽帧复查。最后和所选案例并排比较版式、字号、密度、动效和字幕安全区。
- 看不了图片时要明确告诉使用者，不能声称已经看过画面。
- 遇到报错先查原因，不许绕过检查、降低标准或修改验收阈值。
- Python 用 `../../scripts/prepare.sh behind` 建的 `.venv`：命令照常写 `python3 <脚本>`，脚本会自动转过去；报「要 Python 3.10 以上」或缺依赖时重新运行 `../../scripts/prepare.sh behind`，不要自己 `pip install`，不要改用别的解释器。
- 「全自动」不能替代选段或粗剪试听确认。
- 使用者没说“导出”就不渲染成片，只开 Studio 预览。
- 在沙箱里（`echo $CODEX_SANDBOX` 有值）需要开 Studio、转 HDR、渲染、查看联系表、抠像、导出或运行 `package`、`round begin` 时，按 `AGENTS.md`「沙箱里渲染」使用 `python3 tools/render_request.py`，这时才检查助手状态。助手没在运行时，把它打印的启动命令发给使用者，等助手就绪后再做依赖它的步骤。候选分析和不依赖助手的准备工作照常进行。
