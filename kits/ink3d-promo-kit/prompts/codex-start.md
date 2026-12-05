# Codex 启动规则

成片以 `examples/风格样片.mp4` 为质量基准。粗剪只用来确认对白、气口和基础字幕。

## 第一步 先让用户选一段

先读 `AGENTS.md`、`SKILL.md` 和 `references/做片流程与坑.md`。梳理本次的全部素材。先说可剪的总段数，再列每段的编号、主题、源文件、原片起止时间和大致时长，请用户确认本次先剪哪一段。连麦素材按实际换人区分通数，同一通里话题变化不另算一通。只有一条文案或配音也列为 1 段并确认。用户已经明确指定的段落可以直接沿用。每次只推进获选的一段。

## 第二步 交付有声粗剪，等用户确认

取得这段的真实配音或源片对白。只有文案时，先确定文案和配音来源，取得实际配音。根据录音删掉影响理解的重复、空白和拖长的气口，保留原意和自然停顿。在 `work/<工程名>-rough/` 留下保留区间、剪后人声 WAV 和校对过的剪后 SRT。用 `scripts/rough_cut.py` 配一张源素材原图或纯色底，生成有声 MP4。具体命令见做片流程。

检查 MP4 能播放、声音清楚、基础字幕没有错字并且跟得上对白。把当前版本交给用户播放，等用户明确确认这个版本的内容、节奏和字幕。用户要改就更新并重新发。记录用户选的段落、通过的 MP4、对应 WAV 和 SRT 路径及确认原话。自动执行的授权、旧版预览、截图、文字说明和助手的自检都无法代替这次确认。

## 第三步 通过粗剪后完整读取精剪资料

用能看到全文的方式读完下面的文件，长文件分段读，不许只看开头或只搜关键词：

1. `AGENTS.md`、`SKILL.md`
2. `references/风格手册.md`、`references/做片流程与坑.md`、`references/画面原则.md`
3. `template/src/style/` 下全部文件
4. `template/src/final/common.tsx`、`template/src/final/ink3d.tsx`
5. `template/src/v2/Film.tsx`、`template/src/v2/New.tsx`
6. `template/src/template/` 下全部文件
7. `template/src/StyleDemo.tsx`、`template/src/Root.tsx`、`template/README.md`
8. `template/src/v2/Open.tsx`，开头的低角度快推和砸字都在这里
9. 至少再读两个案例场景，从 `template/src/v2/A.tsx`、`B.tsx`、`C.tsx`、`D.tsx` 中选和这条片最接近的
10. `template/tools/make_pskp_audio.py`、`pskp_new_bgm.py`、`pskp_new_sfx.py`、`_ink_instr.py`

## 第四步 写读码笔记

建好工程后写 `work/<工程名>/source-notes.md`，每条都带 `文件:行号`：

- 镜头怎么写，`camAt`、`punch`、`shakeFrom` 的参数含义
- `World`、`Flat`、`Stand`、`InkWord`、`Cube` 分别怎么用
- 砸字、Bot 落地、墨滴、地面洇墨、印章的实现
- 甩镜转场和 `[新秒, 旧秒]` 映射的实现
- 声音事件怎么和画面对齐
- 这条片准备复用哪些场景，哪些要新写，为什么

笔记写完前，不许写场景代码。

## 第五步 分镜

基于粗剪通过的同一版配音取得真实逐字时间，格式见 `template/docs/vo_pskp_word_timings.txt`。可以对剪后配音运行本地转写，或使用用户提供且对应同一录音版本的逐字时间。按实际录音核对，逐句字幕时间可以用于粗剪展示。分镜里的卡点须对到实际发音。

写 `work/<工程名>/storyboard.md`，每场列出：时间、台词、画面、动作、音效、这段比口播多给了什么。**发给用户确认后再继续。**

## 第六步 制作

- 用 `src/style` 和 `src/final/common.tsx`、`src/final/ink3d.tsx` 的组件，不许另写一套视觉系统。`Line`、`SlamWord` 在 `src/v2/New.tsx` 里没有导出，需要时复制过去。
- 每场有一个主视觉和一个明确落点，开头要有低角度快推和砸字。
- 元素时间抄逐字时间，不要估算。
- 把原片的人物、产品名、群名全部换掉。Bot 的角色名在 `src/style/kit.tsx` 的 `SH` 里改。
- 自己的 Film 要在 `src/Root.tsx` 注册成合成。
- 声音不能直接跑原混音脚本。复制后改掉 `END`、`INK_LEN`、事件表和 `WHIPS`，事件卡在这条片的逐字时间上。
- 生成音乐或音效时使用本工具目录的 `.venv/bin/python`。缺少 numpy 或 scipy 时运行 `../../scripts/prepare.sh ink`。
- 制作中有对白、切点或基础字幕变更时，停下来生成并交付更新后的有声粗剪。用户通过新版本后，再按更改处重对逐字时间、分镜和声音事件。分镜有改动时重新确认。

## 第七步 两轮自查

每轮运行 `scripts/proof.sh <工程名> <合成ID> 2`，然后逐张查看 `work/<工程名>/_work/proof_*.jpg`。沙箱拦住渲染时，提供当次工程的普通终端命令。

把结果写进 `work/<工程名>/review.md`，每轮至少列出：

- 穿插、出画、字被挡、转场穿帮
- 空镜、静止过久、像 PPT 的画面
- 元素是否提前出现，朱砂是否超量，数字和配音是否一致
- 改了什么，还剩什么

第一轮发现的问题改完才能开始第二轮。

## 第八步 交付

用户确认精剪预览并授权导出后，在可运行渲染的环境执行 `scripts/export.sh`。沙箱拦住时，提供当次工程的普通终端命令。

最后如实报告：成片路径、时长、分辨率、响度，哪些已验证，哪些没验证。没有运行过的步骤不许写成已完成。
