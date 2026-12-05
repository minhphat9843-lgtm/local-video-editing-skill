# 水墨 3D 宣传片工具包

## Codex 必须遵守

1. 开工前完整读 `prompts/codex-start.md`，并按它执行。
2. 先报本次原素材可剪总段数和逐段信息，请用户确认先剪的一段。用户已指定具体段时沿用该选择。
3. 只粗剪选定段的对白、气口和基础字幕，交用户可播放的有声预览。得到用户对该版的明确确认后才能写分镜、做水墨画面或混音。对白、切点或基础字幕有改动时，重新交粗剪并等待确认。
4. 读完规则和源码、写好 `work/<工程名>/source-notes.md` 并取得分镜确认后才写场景代码。
5. 不许用通用动画、CSS 卡片或 PPT 式排版代替 `src/style` 和 `src/final/{common,ink3d}.tsx` 的 3D 舞台。
6. 没有看过抽帧联系表，不许说做完了。用户没说导出，就不要导出。
7. 沙箱拦住 Chromium 或联网时，不要关闭沙箱，也不要假装成功。把要运行的命令交给用户，在普通终端执行。
8. 不使用任何真人克隆音，除非用户确认已获得本人授权。
9. 《一人成队》的人物、产品名和群名不能出现在新片里，除非用户明确要求。

## 目录

| 路径 | 用途 |
|---|---|
| `SKILL.md` | 风格包入口 |
| `references/风格手册.md` | 颜色、字体、3D 空间、动作、镜头、声音 |
| `references/做片流程与坑.md` | 映射复用、新场景、混音、字幕、自查 |
| `references/画面原则.md` | 声画互补和运镜原则 |
| `template/` | 工程模板和完整案例源码 |
| `examples/风格样片.mp4` | 无声风格样片，是质量基准 |
| `scripts/` | 粗剪试听、新建精剪工程、抽帧检查、导出 |
| `work/` | 用户的工程，不进 git |

## 常用命令

```bash
../../scripts/prepare.sh ink                                      # 普通终端运行，只需一次
python3 scripts/rough_cut.py --help            # 水墨精剪前，先制作带人声与基础字幕的粗剪
scripts/new_project.sh my_promo                 # 工程名只用英文、数字、点、下划线和连字符
scripts/proof.sh my_promo <合成ID> [间隔秒]      # 普通终端运行，输出 work/<工程名>/_work/proof_*.jpg
scripts/export.sh my_promo <合成ID> <成片名>     # 普通终端运行，用户确认后才执行
```

预览在普通终端运行：

```bash
cd work/my_promo && npm run studio
```

在普通终端仍遇到浏览器启动失败（`Target closed`）时，若当前安装路径含中文，可选全英文路径重试。
