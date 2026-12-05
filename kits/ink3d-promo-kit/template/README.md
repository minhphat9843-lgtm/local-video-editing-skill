# 水墨 3D 工程模板

Remotion + three.js，横版 1920×1080 / 30fps。风格规则看 `STYLE.md`。

Studio 里有两个合成：

| 合成 | 内容 |
|---|---|
| `StyleDemo` | 无声风格样片，约 50 秒，做新片前先看 |
| `InkTemplate` | 新场景模板，6 秒 |

- `src/style/`：颜色字体、3D 舞台、运镜、宣纸窗口、瓷 Bot、墨滴。
- `src/final/`、`src/v2/`：《一人成队》的场景源码，用来学写法。它们引用的配音不在仓库里，所以没有注册成合成。
- `src/v2/Film.tsx`：成片总控示例，做新片时照它写自己的 Film，再到 `src/Root.tsx` 注册。
- `src/v2/New.tsx`：新场景写法示例。
- `tools/make_pskp_audio.py`：原片混音脚本，只作写法示例，新片要复制后改掉时长和事件。需要 numpy、scipy、ffmpeg。
- `docs/vo_pskp_word_timings.txt`：逐字时间格式示例。

片中的人物、产品名和群名属于原项目，做新片时必须换成自己的内容。
