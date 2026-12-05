"""【派收核判版 · 由 make_pskp_audio 生成器改写，勿手改】原片开场（0–13.33s）：按配音逐字时间合成国风 BGM + 水墨音效，并混出预览混音。
输出 public/audio/db_vo.wav / db_bgm.wav / db_sfx.wav / db_mix.wav"""

import os as _os, sys as _sys
if _os.environ.get('INK_ORIGINAL_TIMELINE') != '1':
    _sys.exit('这是《一人成队》原片的混音脚本，时长和事件都写死，直接用于新配音会得到错误的音乐和音效。\n'
             '请复制成自己的脚本，改 END、INK_LEN、事件表和 WHIPS，删掉原片事件和这段检查后再运行。')
import sys, os, subprocess, wave, math, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
os.environ['INK_LEN'] = '181.4'
import _ink_instr as I
from _ink_instr import SR, N, tt, flt, mk, zheng, qin, taiko, rim, gong, dizi, wind, drone, reverb, plip, brush, splat, seal, paper, bloom, rng

VO_SRC = sys.argv[1] if len(sys.argv) > 1 else sys.exit('用法：python3 tools/make_pskp_audio.py <原始人声文件.wav/mp3>（未处理过的干声）')
END = 180.6
# ---- 旧时间轴 → 新时间轴：读 src/v2/Film.tsx 里每场的 [新, 旧] 映射 ----
import re, json
_maps = [json.loads(m) for m in re.findall(r'map: (\[\[.*?\]\])\}', open('src/v2/Film.tsx').read())]
def old2new(t):
    for m in _maps:
        if m[0][1] - 0.25 <= t <= m[-1][1]:
            for (n0, o0), (n1, o1) in zip(m, m[1:]):
                if t <= o1 or (n1, o1) == tuple(m[-1]):
                    slope = (n1 - n0) / (o1 - o0)
                    return n0 + (t - o0) * slope, slope
    return None, 0
def add(buf, sig, t0, pan=0.0, g=1.0):
    t, slope = old2new(t0)
    if t is None or slope < (0.35 if buf is bgm else 0.22): return  # 被压缩得太狠的段落不出声，免得音符挤成一团
    I.add(buf, sig, t, pan, g)
def addn(buf, sig, t0, pan=0.0, g=1.0): I.add(buf, sig, t0, pan, g)  # 新时间轴直接放
bgm = None
OPEN_END = 13.29
# —— 逐字时间（与 src/final/Open13.tsx 的 T 一致）——
T = dict(drop=0.2, chabuduo=1.8, strike=2.52, diss=2.84, skill=3.44, seal=3.72, zhuang=4.1, codex=4.46, cursor=5.28, huozhe=5.96, renhe=6.66, agent=7.24,
         ta=8.52, pai=9.86, shou=10.76, he=11.54, jiao=12.34, hush=12.72)
BOTS = [8.76, 8.88, 9.04, 9.18, 9.36]
HIN = [0.0, 0.42, 0.62, 0.84, 1.02, 1.18, 1.32, 1.44, 1.54]
HX = [-80, 660, -780, 720, -760, 40, 60, -1350, 1350]
pan_x = lambda x: max(-0.9, min(0.9, x / 1500))

# D 小调五声（羽调式）：D F G A C
P = [50, 53, 55, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81]
def bell(f0, d=1.2):  # 小锣 / 磬
    t = tt(d); s = sum(np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t / (0.9 / (1 + k * 0.6))) / (1 + k) for k, r in enumerate([1, 2.76, 5.4, 8.9]))
    return s / np.abs(s).max()
def sub(f=48, d=0.5):
    t = tt(d); s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t / 0.03))) / SR) * np.exp(-t / 0.18)
    return s / np.abs(s).max()
def riser(d, f0=200, f1=2400):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d)
    s = flt(rng.standard_normal(len(t)), 'band', [300, 7000]) * (t / d) ** 2.2
    s += 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 3
    return s / np.abs(s).max()
def whoosh(d=0.5, lo=200, hi=4000):
    n = int(d * SR); x = rng.standard_normal(n); e = np.sin(np.pi * np.arange(n) / n) ** 1.6
    y = flt(x, 'band', [lo, hi]) * e; return y / np.abs(y).max()
def tok(f=700, d=0.12):  # 瓷 Bot 落地：清脆的瓷响
    t = tt(d); s = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t / (0.05 / r ** 0.5)) / r for r in [1, 2.3, 3.9])
    s += 0.4 * flt(rng.standard_normal(len(t)), 'high', 3000) * np.exp(-t / 0.004)
    return s / np.abs(s).max()

# ================= BGM =================
bgm = mk()
# 0–1.8：风 + 古琴低音铺底 + 窗口落定的古筝
add(bgm, wind(3.0, 250, 1300), 0, 0, 0.06)
add(bgm, drone(38, 3.2), 0, 0, 0.10)
add(bgm, qin(38, 3.0, bend=-0.03), 0.02, 0, 0.5)
for k, t in enumerate(HIN): add(bgm, zheng(P[5 + (k * 2) % 7], 1.1), t + 0.02, pan_x(HX[k]) * 0.6, 0.22)
add(bgm, taiko(52, 1.2, 0.5), 0.9, 0, 0.28)  # 心跳
add(bgm, taiko(50, 1.2, 0.5), 1.35, 0, 0.3)
# 1.62→1.8 古筝下刮 + 砸字
for k in range(10): add(bgm, zheng(P[13 - k], 0.8), 1.58 + k * 0.022, 0.6 - k * 0.12, 0.17)
add(bgm, taiko(44, 2.2, 1.4), T['chabuduo'], 0, 1.15)
add(bgm, gong(2.6, 140), T['chabuduo'], 0, 0.35)
add(bgm, qin(38, 2.6, bend=-0.06), T['chabuduo'], 0, 0.55)
# 2.84→3.44 聚墨：反向锣 + 轮指上行
sw = gong(1.0, 200)[::-1] * np.linspace(0, 1, SR) ** 2
add(bgm, sw[-int((T['skill'] - T['diss']) * SR):], T['diss'], 0, 0.4)
n = int((T['skill'] - T['diss']) / 0.04)
for k in range(n): add(bgm, zheng(P[min(13, 4 + int(k / n * 9))], 0.3), T['diss'] + k * 0.04, rng.uniform(-.3, .3), 0.05 + 0.16 * k / n)
# 3.44→8.3 律动 120BPM
BEAT = 0.5
riff = [62, 69, 72, 69, 65, 69, 67, 69]
g0 = T['skill']
nb = int((8.3 - g0) / BEAT)
for b in range(nb):
    t = g0 + b * BEAT
    lift = 1 + 0.35 * (t > T['huozhe'])
    add(bgm, taiko(58 if b % 4 == 0 else 70, 1.0, 0.8), t, 0, (0.62 if b % 4 == 0 else 0.34) * lift)
    if b % 2 == 1: add(bgm, rim(), t, 0.3, 0.16)
    add(bgm, rim(), t + BEAT / 2, -0.3, 0.07 * lift)
    for e in range(2): add(bgm, zheng(riff[(b * 2 + e) % 8], 0.7, b=0.8), t + e * BEAT / 2, 0.35 * (1 if e else -1), 0.15)
    if b % 4 == 0: add(bgm, qin(38 if (b // 4) % 2 == 0 else 41, 2.0), t, 0, 0.42)
add(bgm, bell(880), T['codex'], -0.4, 0.12); add(bgm, bell(988), T['cursor'], 0.4, 0.12)
# 「或者…任何一个 AI agent」：笛子长音抬升
add(bgm, dizi(81, 1.0), T['huozhe'], 0.1, 0.13); add(bgm, dizi(84, 1.5), T['renhe'] + 0.3, 0.1, 0.14)
add(bgm, gong(2.0, 180), T['huozhe'], 0, 0.18)
# 8.3 抽空 → 8.52 落锤
add(bgm, riser(0.3, 300, 3000), 8.22, 0, 0.18)
add(bgm, taiko(44, 2.0, 1.4), T['ta'], 0, 1.0); add(bgm, gong(2.4, 150), T['ta'], 0, 0.3)
# 8.52→12.3 规矩段：更紧的鼓
g1 = T['ta']; nb = int((12.3 - g1) / BEAT)
for b in range(1, nb + 1):
    t = g1 + b * BEAT
    add(bgm, taiko(56 if b % 2 == 0 else 66, 0.9, 0.9), t, 0, 0.45 if b % 4 == 0 else 0.3)
    add(bgm, rim(), t + BEAT / 2, 0.3, 0.12)
    for e in range(2): add(bgm, zheng([62, 65, 69, 72, 74, 72, 69, 65][(b * 2 + e) % 8], 0.6, b=0.85), t + e * BEAT / 2, 0.4 * (1 if e else -1), 0.13)
    if b % 4 == 0: add(bgm, qin(38, 1.8), t, 0, 0.36)
for k, t in enumerate([T['pai'], T['shou'], T['he']]):
    add(bgm, taiko(46, 1.6, 1.3), t, 0, 0.95 if k < 2 else 1.15)
    add(bgm, bell(660 * 1.122 ** k, 1.4), t, (k - 1) * 0.4, 0.14)
add(bgm, gong(2.5, 170), T['he'], 0, 0.3)
# 12.34 它叫——：鼓停，轮指 + 反向锣把气提到顶，13.33 切断
r0 = T['jiao']; n = int((OPEN_END - r0) / 0.032)
for k in range(n):
    p = k / n; add(bgm, zheng(P[min(13, 5 + int(p * 9))], 0.25), r0 + k * 0.032 * (1 - 0.25 * p), rng.uniform(-.4, .4), 0.05 + 0.2 * p * p)
sw = gong(1.4, 200)[::-1] * np.linspace(0, 1, int(1.4 * SR)) ** 2
add(bgm, sw[-int((OPEN_END - T['hush'] + 0.25) * SR):], T['hush'] - 0.25, 0, 0.5)
add(bgm, riser(OPEN_END - r0, 150, 2600), r0, 0, 0.22)
add(bgm, sub(46, 0.5), 12.98, 0, 0.9); add(bgm, sub(46, 0.4), 13.2, 0, 0.6)

# ================= 13.29 之后（全片） =================
D0 = 13.29
add(bgm, taiko(42, 3.0, 1.5), D0, 0, 1.3); add(bgm, gong(4.0, 150), D0, 0, 0.55); add(bgm, qin(38, 3.0), D0, 0, 0.6)
for k in range(14): add(bgm, zheng(P[k % 14], 1.0), D0 + k * 0.014, -0.7 + k * 0.1, 0.16)
for t, m in [(BM_T, 0) for BM_T in []]: pass
for k, t in enumerate([13.74, 13.8]): add(bgm, taiko(60 + 8 * k, 0.8, 1.1), t, 0, 0.6)
add(bgm, taiko(46, 1.6, 1.2), 14.38, 0, 0.85); add(bgm, bell(660, 1.4), 14.38, 0, 0.12)
add(bgm, taiko(50, 1.2, 1.0), 16.54, 0, 0.7); add(bgm, bell(880, 1.2), 16.54, 0.4, 0.12)
def groove(a, b, bp=0.5, lv=1.0, riff=(62, 69, 72, 69, 65, 69, 67, 69), bass=(38, 41), rimlv=0.1, kick=True):
    nb = int((b - a) / bp)
    for i in range(nb):
        t = a + i * bp
        if kick: add(bgm, taiko(58 if i % 4 == 0 else 70, 0.9, 0.7), t, 0, (0.5 if i % 4 == 0 else 0.22) * lv)
        if i % 2 == 1: add(bgm, rim(), t, 0.3, rimlv * lv)
        for e in range(2): add(bgm, zheng(riff[(i * 2 + e) % len(riff)], 0.8, b=0.75), t + e * bp / 2, 0.35 * (1 if e else -1), 0.12 * lv)
        if i % 4 == 0: add(bgm, qin(bass[(i // 8) % len(bass)], 2.2), t, 0, 0.38 * lv)
groove(13.29 + 0.5, 17.75, lv=1.1)
mel = [(0, 81, 1.5), (1.5, 79, 0.5), (2, 77, 1), (3, 74, 1), (4, 77, 1.5), (5.5, 79, 0.5), (6, 81, 1.6)]
for bt, m, dur in mel: add(bgm, dizi(m, dur * 0.5 * 0.95), 14.0 + bt * 0.5, 0.15, 0.13)
# 四支 skill：轻律动，每章换调色
CH = [(17.75, 24.85, (62, 69, 74, 69, 65, 69, 72, 69), (38, 45)), (24.85, 30.65, (60, 67, 72, 67, 64, 67, 69, 67), (36, 43)),
      (30.65, 38.15, (62, 65, 69, 74, 69, 65, 67, 69), (38, 41)), (38.15, 44.95, (57, 64, 69, 64, 60, 64, 67, 64), (33, 40))]
for a, b, rf, bs in CH:
    add(bgm, bell(990, 1.4), a + 0.1, -0.3, 0.1); add(bgm, taiko(52, 1.2, 0.8), a + 0.1, 0, 0.45)
    groove(a + 0.1, b, lv=0.75, riff=rf, bass=bs, rimlv=0.06)
for t in [21.86, 27.44, 33.42, 40.88]: add(bgm, dizi(81, 0.9), t, 0.2, 0.07)
# 四件事：更紧
add(bgm, taiko(44, 1.8, 1.3), 45.25, 0, 0.9); add(bgm, taiko(46, 1.6, 1.2), 46.2, 0, 0.7)
add(bgm, taiko(40, 2.2, 1.5), 46.95, 0, 1.0); add(bgm, gong(2.2, 170), 46.95, 0, 0.25)
groove(47.2, 54.3, lv=0.8, riff=(62, 69, 74, 77, 74, 69, 72, 69), bass=(38, 36), rimlv=0.12)
for k, t in enumerate([47.2, 48.32, 49.24, 50.38]): add(bgm, bell(587 * 1.122 ** (k * 2), 1.2), t, -0.6 + 0.4 * k, 0.12)
for k, t in enumerate([53.4, 53.58, 53.72, 53.88]): add(bgm, bell(1175 * 1.06 ** k, 0.8), t, -0.6 + 0.4 * k, 0.08)
# 纪要：抽掉鼓，只留拨弦和古琴，补字时一声磬
for i in range(int((66.5 - 54.3) / 0.5)):
    t = 54.3 + i * 0.5
    add(bgm, zheng([62, 69, 72, 74, 72, 69, 65, 69][i % 8], 1.2, b=0.6), t, 0.3 * (1 if i % 2 else -1), 0.1)
    if i % 4 == 0: add(bgm, qin(38 if (i // 4) % 2 == 0 else 36, 2.6), t, 0, 0.35)
add(bgm, drone(50, 12.2), 54.3, 0, 0.05)
add(bgm, taiko(50, 1.0, 0.9), 57.98, 0, 0.5)
add(bgm, bell(784, 2.0), 59.62, 0, 0.16); add(bgm, zheng(86, 1.4), 59.62, 0.2, 0.15)

# ================= 61.4 之后 =================
add(bgm, bell(659, 1.6), 61.54, 0.5, 0.12); add(bgm, bell(880, 1.8), 62.74, 0, 0.16)
for k, t in enumerate([64.18, 64.4, 64.62]): add(bgm, bell(1047 * 1.12 ** k, 1.0), t, -0.4 + 0.4 * k, 0.09)
# 用法：轻快大调律动
groove(66.6, 77.82, lv=0.6, riff=(62, 66, 69, 74, 69, 66, 71, 69), bass=(38, 43), rimlv=0.08)
add(bgm, bell(988, 1.2), 70.3, -0.3, 0.12); add(bgm, taiko(50, 1.2, 1.0), 75.98, 0, 0.6)
for k, t in enumerate([76.3, 76.6, 76.9, 77.2]): add(bgm, zheng(74 + [0, 2, 4, 7][k], 0.9), t, 0.4, 0.15)
# 包里还有
for k, t in enumerate([78.76, 79.58, 81.04]): add(bgm, bell(784 * 1.122 ** (k * 2), 1.4), t, -0.5 + 0.5 * k, 0.13); add(bgm, taiko(56, 1.0, 0.8), t, 0, 0.4)
groove(77.9, 82.45, lv=0.55, riff=(66, 69, 74, 69, 71, 69, 74, 78), bass=(38,), rimlv=0.05)
# 八款工具：律动加厚，每点一个名字一记鼓
groove(82.5, 96.3, lv=0.85, riff=(62, 69, 72, 74, 72, 69, 67, 69), bass=(38, 36, 41), rimlv=0.12)
for k, t in enumerate([82.66, 83.68, 84.72, 85.48, 86.24, 87.08, 87.8, 88.74]): add(bgm, taiko(54 + k, 1.0, 1.0), t, -0.6 + 0.17 * k, 0.55)
add(bgm, gong(2.0, 180), 89.8, 0, 0.2)
add(bgm, taiko(44, 1.6, 1.3), 94.98, 0, 0.9); add(bgm, taiko(44, 1.6, 1.3), 95.74, 0, 0.95); add(bgm, gong(2.0, 160), 95.74, 0, 0.25)
# 彩蛋：音乐回落，只留古琴、笛子
add(bgm, drone(38, 6.8), 96.3, 0, 0.08)
for i in range(13):
    t = 96.4 + i * 0.5
    if i % 4 == 0: add(bgm, qin([38, 43, 41, 38][(i // 4) % 4], 3.0, bend=-0.02), t, 0, 0.4)
    add(bgm, zheng([62, 69, 74, 69][i % 4], 1.6, b=0.5), t + 0.25, 0.3 * (1 if i % 2 else -1), 0.07)
for bt, m, d in [(0, 81, 1.4), (1.5, 79, 0.5), (2.0, 76, 1.0), (3.0, 74, 2.2)]: add(bgm, dizi(m, d), 98.2 + bt, 0.15, 0.1)
for k, t in enumerate([101.36, 101.62, 102.06, 102.42]): add(bgm, bell(587 * 1.122 ** (k * 2), 1.4), t, -0.4 + 0.27 * k, 0.1)
# 情怀：心跳 → 轮指上行 → 一人成阵（全片第二大爆点）
add(bgm, drone(38, 6.8), 102.95, 0, 0.09)
for i in range(13):
    t = 103.0 + i * 0.5
    add(bgm, taiko(50, 0.8, 0.6), t, 0, 0.18 + 0.03 * i)
    if i % 4 == 0: add(bgm, qin(38, 2.6), t, 0, 0.36)
for bt, m, d in [(0, 74, 1.0), (1.0, 76, 0.5), (1.5, 77, 1.0), (2.5, 81, 1.5), (4.0, 79, 1.0), (5.0, 81, 1.5)]: add(bgm, dizi(m, d), 103.5 + bt, 0.15, 0.11)
n = int((109.64 - 108.0) / 0.04)
for k in range(n): add(bgm, zheng(P[min(13, 4 + int(k / n * 9))], 0.3), 108.0 + k * 0.04, rng.uniform(-.4, .4), 0.05 + 0.16 * k / n)
add(bgm, riser(1.0, 200, 2800), 108.64, 0, 0.18)
for t in [109.64, 110.88]: add(bgm, taiko(40, 2.4, 1.5), t, 0, 1.3); add(bgm, gong(3.5, 150), t, 0, 0.5); add(bgm, qin(38, 2.6), t, 0, 0.5)
for k in range(12): add(bgm, zheng(P[k % 14], 1.0), 109.64 + k * 0.014, -0.6 + k * 0.1, 0.14)
groove(109.9, 112.0, lv=1.1, riff=(74, 81, 84, 81, 77, 81, 79, 81), bass=(38,), rimlv=0.14)
for bt, m, d in [(0, 81, 0.8), (0.8, 84, 0.6), (1.4, 86, 1.6)]: add(bgm, dizi(m, d), 110.0 + bt, 0.15, 0.14)
add(bgm, qin(38, 3.0), 112.0, 0, 0.45); add(bgm, drone(50, 2.2), 112.0, 0, 0.06)
add(bgm, taiko(42, 2.0, 1.2), 113.58, 0, 0.9); add(bgm, gong(4.0, 140), 113.58, 0, 0.4); add(bgm, bell(523, 2.4), 113.58, 0, 0.14)
# 片尾：收束
add(bgm, drone(38, 8.8), 114.2, 0, 0.08)
for i in range(16):
    t = 114.3 + i * 0.5
    add(bgm, zheng([62, 66, 69, 74, 78, 74, 69, 66][i % 8], 1.4, b=0.5), t, 0.3 * (1 if i % 2 else -1), 0.09 * (1 - i / 20))
    if i % 4 == 0: add(bgm, qin(38 if (i // 4) % 2 == 0 else 45, 3.0), t, 0, 0.36)
add(bgm, bell(587, 2.0), 115.96, 0, 0.12)
for bt, m, d in [(0, 74, 1.0), (1.0, 78, 1.0), (2.0, 81, 2.4)]: add(bgm, dizi(m, d), 118.0 + bt, 0.1, 0.1)
add(bgm, qin(38, 4.0, bend=-0.02), 121.0, 0, 0.45); add(bgm, gong(3.0, 140), 121.0, 0, 0.12)
exec(open('tools/pskp_new_bgm.py').read())
bgm = reverb(bgm, 2.4, 0.26)

# ================= SFX =================
sfx = mk()
add(sfx, brush(0.2, 2000, 8000, True), 0.0, 0, 0.25)
add(sfx, plip(520, 0.3), T['drop'], -0.1, 0.9); add(sfx, splat(0.5), T['drop'], -0.1, 0.35); add(sfx, bloom(0.8), T['drop'], 0, 0.3)
for k, t in enumerate(HIN):
    if k: add(sfx, whoosh(0.32, 900, 6000), t - 0.3, pan_x(HX[k]), 0.22); add(sfx, paper(0.18), t, pan_x(HX[k]), 0.3)
    for j in range(2): add(sfx, plip(900 + 120 * ((k + j) % 5), 0.12), t + 0.06 + j * 0.26, pan_x(HX[k]) * 0.7, 0.3)
add(sfx, whoosh(0.35, 300, 3500), 1.48, 0, 0.45)              # 窗口分开
add(sfx, brush(0.18, 600, 7000, True), 1.62, 0, 0.5)           # 字下落
add(sfx, splat(1.0), T['chabuduo'], 0, 1.0); add(sfx, seal(0.5), T['chabuduo'], 0, 0.6)
for k in range(26): dt = rng.exponential(0.22); add(sfx, plip(rng.uniform(500, 1800), 0.07), T['chabuduo'] + 0.12 + dt, rng.uniform(-1, 1), 0.2 * math.exp(-dt))
for k in range(3): add(sfx, brush(0.16, 1500, 8000), T['strike'] - 0.05 + k * 0.05, -0.4 + 0.4 * k, 0.4)
for k in range(9): add(sfx, seal(0.2), T['strike'] + 0.1 + k * 0.022, pan_x(HX[k]), 0.12)
add(sfx, whoosh(0.6, 250, 5000), T['diss'], 0, 0.55); add(sfx, paper(0.5), T['diss'], 0.3, 0.3)
add(sfx, bloom(T['skill'] - T['diss']), T['diss'], 0, 0.5)
add(sfx, brush(T['skill'] - T['diss'], 400, 8000, True), T['diss'], 0, 0.35)
add(sfx, splat(0.6), T['skill'], 0, 0.7); add(sfx, paper(0.35), T['skill'] + 0.05, 0, 0.35); add(sfx, seal(0.4), T['seal'], 0, 0.6)
for t, pn in [(T['codex'], -0.5), (T['cursor'], 0.5)]:
    add(sfx, whoosh(0.34, 600, 7000), t - 0.34, pn * 0.5, 0.45)
    add(sfx, seal(0.5), t, pn, 0.8); add(sfx, splat(0.35), t, pn, 0.35); add(sfx, paper(0.2), t - 0.08, pn, 0.3)
add(sfx, whoosh(0.4, 200, 4000), T['zhuang'] - 0.1, -0.7, 0.4); add(sfx, whoosh(0.4, 200, 4000), T['cursor'] - 0.5, 0.7, 0.4)
add(sfx, whoosh(1.0, 150, 3000), T['huozhe'], 0, 0.55)
for k in range(28): add(sfx, paper(0.12), T['huozhe'] + 0.05 + rng.uniform(0, 0.45), rng.uniform(-.9, .9), 0.12)
for k in range(30): add(sfx, seal(0.15), T['renhe'] + 0.1 + rng.uniform(0, 0.55), rng.uniform(-.9, .9), 0.09)
add(sfx, whoosh(0.5, 200, 5000), T['ta'] - 0.45, 0, 0.5)
add(sfx, splat(0.9), T['ta'], 0, 0.85); add(sfx, I.flt(rng.standard_normal(int(0.4 * SR)), 'low', 120) * np.exp(-tt(0.4) / 0.1), T['ta'], 0, 0.6)
for k in range(5): add(sfx, brush(0.3, 500, 6000), T['ta'] + 0.03 + k * 0.06, -0.6 + 0.3 * k, 0.28)
BXp = [0, 0.3, -0.3, 0.6, -0.6]
for k, t in enumerate(BOTS): add(sfx, tok(640 + 70 * k), t, BXp[k], 0.6); add(sfx, plip(rng.uniform(400, 700), 0.14), t + 0.01, BXp[k], 0.3)
for k, t in enumerate([T['pai'], T['shou'], T['he']]):
    pn = (k - 1) * 0.45
    add(sfx, brush(0.15, 500, 7000, True), t - 0.15, pn, 0.4); add(sfx, splat(0.7), t, pn, 0.75)
    for j in range(10): dt = rng.exponential(0.2); add(sfx, plip(rng.uniform(600, 1800), 0.06), t + 0.1 + dt, pn + rng.uniform(-.4, .4), 0.15 * math.exp(-dt))
add(sfx, whoosh(0.36, 800, 6000), T['pai'], 0.2, 0.35); add(sfx, tok(900, 0.1), T['pai'] + 0.36, 0.3, 0.35)
add(sfx, whoosh(0.34, 800, 6000), T['shou'], -0.1, 0.35); add(sfx, paper(0.25), T['shou'] + 0.32, 0, 0.35)
add(sfx, seal(0.6), T['he'] + 0.02, 0, 1.0)
for k in range(5): add(sfx, tok(700 + 60 * k, 0.1), T['he'] + 0.12 + k * 0.05 + 0.38, BXp[k], 0.3)
add(sfx, bloom(0.9), T['jiao'], 0, 0.6); add(sfx, brush(0.9, 300, 6000, True), T['jiao'], 0, 0.45)
add(sfx, brush(0.3, 600, 5000), T['jiao'] + 0.22, 0, 0.3)

# ================= 13.29 之后音效 =================
add(sfx, splat(1.6), 13.29, 0, 1.0); add(sfx, sub(40, 0.8), 13.29, 0, 1.0); add(sfx, whoosh(0.9, 150, 6000), 13.29, 0, 0.5)
for k in range(60): dt = rng.exponential(0.35); add(sfx, plip(rng.uniform(400, 2200), 0.07), 13.4 + dt, rng.uniform(-1, 1), 0.2 * math.exp(-dt * 0.8))
for k in range(14): add(sfx, tok(rng.uniform(550, 900)), 13.32 + 0.025 * ((k * 5) % 14) + 0.75, rng.uniform(-.8, .8), 0.35)
for k, t in enumerate([13.29, 13.74, 13.8]): add(sfx, brush(0.14, 500, 6000, True), t - 0.12, (k - 1) * 0.4, 0.4); add(sfx, seal(0.3), t, (k - 1) * 0.4, 0.4)
add(sfx, splat(0.6), 14.38, 0, 0.6); add(sfx, seal(0.4), 14.38, 0, 0.4)
add(sfx, seal(0.6), 16.54, 0.6, 1.0); add(sfx, splat(0.3), 16.54, 0.6, 0.3)
# 场间甩镜
# 章节名逐词
for t in [18.5, 19.48, 20.12, 25.68, 26.72, 26.86, 31.46, 32.46, 32.7, 38.92, 39.58, 39.94]: add(sfx, brush(0.16, 900, 7000), t - 0.04, 0, 0.22)
for t in [17.4, 24.5, 30.2, 37.7]: add(sfx, seal(0.4), t + 0.45, -0.3, 0.45)
# 壹
add(sfx, tok(640), 18.3, -0.6, 0.45); add(sfx, paper(0.25), 20.8, -0.4, 0.3)
add(sfx, whoosh(0.4, 600, 6000), 21.5, 0.6, 0.35); add(sfx, paper(0.3), 21.86, 0.3, 0.35)
t0 = 21.91
while t0 < 22.4: add(sfx, flt(rng.standard_normal(int(0.03 * SR)), 'band', [1800, 4500]) * np.exp(-tt(0.03) / 0.006), t0, 0.2, 0.25); t0 += 1 / 14
add(sfx, tok(720), 22.62, -0.6, 0.45)
for t in [22.74, 23.4, 24.04]: add(sfx, plip(1100, 0.1), t, 0.2, 0.35)
for k, t in enumerate([24.3, 24.48, 24.66]): add(sfx, plip(1300 * 1.12 ** k, 0.09), t, 0.3, 0.3)
add(sfx, seal(0.5), 24.66, 0.4, 0.8)
# 贰
add(sfx, tok(600), 25.3, -0.6, 0.45); add(sfx, plip(800, 0.14), 27.44, -0.5, 0.4); add(sfx, paper(0.2), 27.44, -0.5, 0.25)
add(sfx, paper(0.3), 28.7, -0.1, 0.3); add(sfx, paper(0.3), 28.9, 0.4, 0.3); add(sfx, whoosh(0.8, 700, 6000), 28.42, 0, 0.3)
add(sfx, seal(0.25), 29.3, 0.4, 0.4)
for k, t in enumerate([29.54, 29.76, 29.96]): add(sfx, brush(0.12, 1500, 7000), t, 0.4, 0.3); add(sfx, plip(1200 * 1.12 ** k, 0.08), t + 0.04, 0.4, 0.25)
add(sfx, seal(0.6), 30.3, 0.4, 0.9)
# 叁
for k, t in enumerate([33.42, 33.6, 33.78, 34.0]): add(sfx, seal(0.3), t, -0.6 + 0.4 * k, 0.4)
add(sfx, tok(800), 33.95, -0.8, 0.4)
for k, t in enumerate([34.44, 34.84, 35.12, 35.42]): add(sfx, tok(700 + 80 * k, 0.1), t, -0.6 + 0.4 * k, 0.45)
add(sfx, paper(0.4), 36.0, 0.7, 0.35); add(sfx, I.flt(rng.standard_normal(int(0.08 * SR)), 'band', [2000, 6000]) * np.exp(-tt(0.08) / 0.01), 36.46, 0.7, 0.4)
add(sfx, seal(0.5), 37.24, 0.7, 0.8); add(sfx, whoosh(0.45, 800, 6000), 37.29, 0.8, 0.3)
# 肆
add(sfx, tok(600), 39.9, -0.6, 0.4); add(sfx, bloom(0.6), 40.5, -0.5, 0.4)
add(sfx, brush(0.3, 300, 3000, True), 40.9, -0.5, 0.35); add(sfx, splat(0.9), 41.2, -0.5, 0.8)
for k in range(2): add(sfx, splat(0.25), 41.86 + k * 0.14, 0.2, 0.4)
add(sfx, seal(0.35), 42.16, 0.3, 0.45)
for k, t in enumerate([42.92, 43.12, 43.32, 43.5]): add(sfx, paper(0.15), t, -0.3 + 0.25 * k, 0.35)
add(sfx, whoosh(0.6, 400, 5000), 43.64, 0.3, 0.3); add(sfx, tok(760), 43.94, 0.6, 0.4)
# 四件事
add(sfx, brush(0.22, 300, 4000, True), 45.03, 0, 0.4); add(sfx, I.flt(rng.standard_normal(int(0.5 * SR)), 'low', 140) * np.exp(-tt(0.5) / 0.12), 45.25, 0, 0.9); add(sfx, splat(0.5), 45.25, 0, 0.5)
add(sfx, brush(0.14, 500, 7000, True), 46.06, 0, 0.35); add(sfx, splat(0.5), 46.2, 0, 0.5)
crack = flt(rng.standard_normal(int(0.25 * SR)), 'band', [1200, 7000]) * np.exp(-tt(0.25) / 0.03)
add(sfx, crack, 46.95, 0, 0.9); add(sfx, splat(0.8), 46.95, 0, 0.6); add(sfx, whoosh(0.4, 300, 5000), 46.98, 0, 0.4)
for k, t in enumerate([47.2, 48.32, 49.24, 50.38]): add(sfx, tok(500 + 60 * k, 0.15), t, -0.6 + 0.4 * k, 0.5)
add(sfx, whoosh(0.9, 200, 3000), 50.8, 0, 0.3)
for k in range(4): add(sfx, paper(0.18), 52.36 + k * 0.1, -0.6 + 0.4 * k, 0.3)
for k, t in enumerate([53.4, 53.58, 53.72, 53.88]): add(sfx, seal(0.3), t, -0.6 + 0.4 * k, 0.55)
# 纪要
add(sfx, paper(0.5), 54.3, 0, 0.3)
add(sfx, brush(0.35, 800, 5000), 55.68, -0.3, 0.35)
for k, t in enumerate([56.66, 57.0, 57.24]): add(sfx, brush(0.16, 600, 6000, True), t - 0.1, -0.2 + 0.2 * k, 0.35); add(sfx, plip(900 + 150 * k, 0.1), t, -0.2 + 0.2 * k, 0.3)
add(sfx, brush(0.3, 500, 6000), 58.28, -0.5, 0.5)
add(sfx, whoosh(0.4, 500, 6000), 59.22, -0.2, 0.4); add(sfx, seal(0.5), 59.62, -0.3, 0.8); add(sfx, splat(0.3), 59.62, -0.3, 0.3)
add(sfx, seal(0.4), 59.87, 0.3, 0.5)
for k in range(3): add(sfx, plip(1400 + 100 * k, 0.08), 60.44 + k * 0.08, 0.4, 0.2)

# ================= 61.4 之后音效 =================
add(sfx, whoosh(0.5, 400, 5000), 61.14, 0.7, 0.35); add(sfx, paper(0.3), 61.5, 0.7, 0.3)
add(sfx, brush(0.8, 1500, 6000), 61.64, 0, 0.2); add(sfx, seal(0.5), 62.74, 0, 0.8)
for k, t in enumerate([64.18, 64.4, 64.62]): add(sfx, plip(1300 * 1.1 ** k, 0.1), t, -0.3 + 0.3 * k, 0.25)
add(sfx, whoosh(1.0, 600, 6000), 67.92, -0.8, 0.4); add(sfx, paper(0.25), 69.1, -0.2, 0.4); add(sfx, plip(700, 0.12), 69.1, -0.2, 0.4)
add(sfx, plip(900, 0.12), 70.3, -0.3, 0.4)
t0 = 72.02
while t0 < 75.3: add(sfx, flt(rng.standard_normal(int(0.03 * SR)), 'band', [1800, 4500]) * np.exp(-tt(0.03) / 0.006), t0, -0.1, 0.25); t0 += (75.3 - 72.02) / 31 * rng.uniform(0.7, 1.3)
add(sfx, plip(1100, 0.1), 75.4, 0, 0.4); add(sfx, whoosh(0.4, 500, 5000), 75.45, 0, 0.3)
add(sfx, splat(0.4), 75.98, 0.5, 0.4)
for k, t in enumerate([76.3, 76.6, 76.9, 77.2]): add(sfx, paper(0.15), t, 0.5, 0.35); add(sfx, tok(800 + 60 * k, 0.08), t, 0.5, 0.25)
for k, t in enumerate([78.76, 79.58, 81.04]): add(sfx, whoosh(0.45, 600, 7000), t - 0.1, -0.5 + 0.5 * k, 0.35); add(sfx, paper(0.3), t + 0.35, -0.5 + 0.5 * k, 0.35)
for k, t in enumerate([82.66, 83.68, 84.72, 85.48, 86.24, 87.08, 87.8, 88.74]): add(sfx, tok(520 + 40 * k, 0.15), t, -0.6 + 0.17 * k, 0.5); add(sfx, splat(0.3), t + 0.12, -0.6 + 0.17 * k, 0.25)
for k in range(8): add(sfx, seal(0.25), 90.89 + k * (92.4 - 90.84) / 7, -0.6 + 0.17 * k, 0.4)
for t, pn in [(94.98, -0.4), (95.74, 0.4)]: add(sfx, brush(0.14, 500, 6000, True), t - 0.14, pn, 0.4); add(sfx, splat(0.6), t, pn, 0.6)
for k in range(4): add(sfx, whoosh(0.4, 900, 7000), 96.56 + k * 0.1, -0.6 + 0.4 * k, 0.2)
add(sfx, tok(600), 98.2, 0, 0.5)
for k in range(10): add(sfx, tok(rng.uniform(650, 950), 0.1), 98.66 + k * 0.045 + 0.26, -0.8 + 0.17 * k, 0.3)
for k in range(6): add(sfx, tok(rng.uniform(550, 800), 0.1), 99.1 + k * 0.06 + 0.26, -0.7 + 0.28 * k, 0.3)
add(sfx, brush(0.5, 400, 5000), 98.56, 0, 0.25); add(sfx, brush(0.5, 400, 5000), 99.1, 0, 0.25)
for k in range(6): add(sfx, paper(0.15), 100.24 + k * 0.08, -0.7 + 0.28 * k, 0.25)
for k, t in enumerate([101.36, 101.62, 102.06, 102.42]): add(sfx, whoosh(0.6, 800, 6000), t, -0.4 + 0.27 * k, 0.2)
add(sfx, brush(0.8, 400, 4500), 103.37, -0.2, 0.45)
add(sfx, brush(0.2, 1500, 8000), 104.68, 0.5, 0.45)
for k in range(3): add(sfx, tok(900, 0.08), 105.44 + (k + 0.5) * (106.64 - 105.44) / 3, -0.5 + 0.25 * k, 0.3)
for k in range(9): add(sfx, tok(rng.uniform(600, 900), 0.12), 107.72 + k * 0.13 + 0.26, rng.uniform(-.7, .7), 0.35)
for t, pn in [(109.64, -0.4), (110.88, 0.4)]: add(sfx, brush(0.15, 500, 6000, True), t - 0.15, pn, 0.5); add(sfx, splat(1.4), t, pn, 0.95); add(sfx, sub(40, 0.7), t, 0, 0.8)
add(sfx, brush(0.12, 600, 6000, True), 113.46, 0, 0.4); add(sfx, seal(0.8), 113.58, 0, 1.0)
for k in range(7): add(sfx, tok(rng.uniform(600, 900), 0.1), 114.3 + abs(k - 3) * 0.08 + 0.26, -0.6 + 0.2 * k, 0.25)
t0 = 115.96
while t0 < 117.3: add(sfx, flt(rng.standard_normal(int(0.03 * SR)), 'band', [1800, 4500]) * np.exp(-tt(0.03) / 0.006), t0, 0, 0.22); t0 += 0.07
add(sfx, plip(1200, 0.1), 117.5, 0, 0.3)
add(sfx, brush(1.3, 400, 5000), 118.0, 0, 0.35)
for k in range(7): add(sfx, tok(rng.uniform(700, 1000), 0.08), 119.24 + k * 0.04 + 0.2, -0.6 + 0.2 * k, 0.2)
exec(open('tools/pskp_new_sfx.py').read())
sfx = reverb(sfx, 1.1, 0.16)

# ================= 配音 =================
# 人声处理（用户：声音小、偏低沉）→ 去低频浑浊 + 提清晰度/空气感 + 压缩，不改音高
VO_EQ = ('highpass=f=90:poles=2,equalizer=f=240:t=q:w=1.1:g=-4,equalizer=f=500:t=q:w=1.4:g=-1.5,'
         'equalizer=f=3000:t=q:w=0.9:g=3.5,equalizer=f=6000:t=q:w=1.2:g=1.2,highshelf=f=10000:g=1.5,deesser=i=0.35,'
         'acompressor=threshold=-22dB:ratio=3.2:attack=4:release=90:makeup=5dB')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO_SRC, '-t', str(END + 0.3), '-af', VO_EQ, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
v = np.zeros((N, 2)); v[:min(N, len(vo))] = vo[:N]
v *= 10 ** (-1.5 / 20)  # 处理后人声约 -16 LUFS（压缩已补增益）

def norm(x, peak): return x / (np.abs(x).max() + 1e-9) * peak
bgm = norm(bgm, 0.8); sfx = norm(sfx, 0.85)
# 中段（知识段）音乐和音效抬起来：开场比例保持不变
ramp = np.clip((np.arange(N) / SR - 24.4) / 0.4, 0, 1)[:, None]
bgm = bgm * (1 + (10 ** (6 / 20) - 1) * ramp); sfx = sfx * (1 + (10 ** (5 / 20) - 1) * ramp)
# 人声段压低音乐（简单侧链：按人声包络 ducking）
env = np.abs(v).mean(1); k = int(0.08 * SR)
env = np.convolve(env, np.ones(k) / k, 'same'); env = env / (np.percentile(env[env > 1e-4], 90) + 1e-9)
duck = 1 - 0.5 * np.clip(env * 1.6, 0, 1)  # 说话时音乐压低约 6 dB（11-08 少压一点，铺底更满）
duck = np.convolve(duck, np.ones(int(0.05 * SR)) / int(0.05 * SR), 'same')
GB, GS = 0.31, 0.40  # 11-08 用户：再都 +3 dB（下面各过限制器，阈值 0.14）
sduck = 1 - 0.35 * np.clip(env * 1.6, 0, 1)
# 11-08：音乐/音效抬高后鼓和砸字的瞬态顶住了峰值，整体响度上不去 → 各自过一道峰值限制器（5 ms 预读、80 ms 释放）
from scipy.ndimage import maximum_filter1d
def limit(x, thr):
    pk = maximum_filter1d(np.abs(x).max(1), int(0.005 * SR) * 2 + 1)
    g = np.minimum(1, thr / (pk + 1e-9))
    a = math.exp(-1 / (0.08 * SR)); out = np.empty_like(g); cur = 1.0
    for i in range(0, len(g), 64):  # 块状平滑：瞬间压下、慢慢放开
        blk = g[i:i + 64].min(); cur = blk if blk < cur else cur * a ** 64 + blk * (1 - a ** 64); out[i:i + 64] = cur
    return x * out[:, None]
bgm = limit(GB * bgm * duck[:, None], 0.14) / GB; duck = np.ones_like(duck)
sfx = limit(GS * sfx * sduck[:, None], 0.14) / GS; sduck = np.ones_like(sduck)
v = limit(v, 0.5)
mix = v + GB * bgm * duck[:, None] + GS * sfx * sduck[:, None]
cut = int(END * SR); fade = int(1.4 * SR)
for arr in (mix, v, bgm, sfx): arr[cut - fade:cut] *= np.linspace(1, 0, fade)[:, None]; arr[cut:] = 0

def save(p, x):
    x = np.clip(x, -1, 1); w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
# 整体增益：让三轨相加 ≈ -14 LUFS（用 ffmpeg 量），峰值靠限幅
save('_mix_tmp.wav', mix * 0.5)
o = subprocess.run(['ffmpeg', '-hide_banner', '-i', '_mix_tmp.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
Iv = float([l for l in o.splitlines() if l.strip().startswith('I:')][-1].split()[1])
g = 0.5 * 10 ** ((-14.0 - Iv) / 20)
g = min(g, 0.95 / (np.abs(mix).max() + 1e-9))
print('gain', round(20 * math.log10(g), 2), 'dB')
save('public/audio/pskp_vo.wav', v * g); save('public/audio/pskp_bgm.wav', GB * bgm * duck[:, None] * g); save('public/audio/pskp_sfx.wav', GS * sfx * sduck[:, None] * g)
save('_work_pskp_mix.wav', mix * g)
print('ok')
# 预览/工程用 MP3（WAV 太大），转完删 WAV
for n in ['pskp_vo', 'pskp_bgm', 'pskp_sfx']:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'public/audio/{n}.wav', '-c:a', 'libmp3lame', '-b:a', '320k', f'public/audio/{n}.mp3'], check=True)
    os.remove(f'public/audio/{n}.wav')
print('mp3 ok')
