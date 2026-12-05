# 派收核判版 · 新场景 BGM（新时间轴秒，addn 直接放）。由 make_pskp_audio.py exec 进来
def groove_n(a, b, bp=0.5, lv=1.0, riff=(62, 69, 72, 69, 65, 69, 67, 69), bass=(38, 41), rimlv=0.1, kick=True):
    for i in range(int((b - a) / bp)):
        t = a + i * bp
        if kick: addn(bgm, taiko(58 if i % 4 == 0 else 70, 0.9, 0.7), t, 0, (0.5 if i % 4 == 0 else 0.22) * lv)
        if i % 2 == 1: addn(bgm, rim(), t, 0.3, rimlv * lv)
        for e in range(2): addn(bgm, zheng(riff[(i * 2 + e) % len(riff)], 0.8, b=0.75), t + e * bp / 2, 0.35 * (1 if e else -1), 0.12 * lv)
        if i % 4 == 0: addn(bgm, qin(bass[(i // 8) % len(bass)], 2.2), t, 0, 0.38 * lv)
# —— Hook17 0–3.45：风 + 古琴低音，「十七」一记大鼓 ——
addn(bgm, wind(3.4, 250, 1300), 0, 0, 0.06); addn(bgm, drone(38, 3.5), 0, 0, 0.1); addn(bgm, qin(38, 3.0, bend=-0.03), 0.05, 0, 0.5)
for k in range(17): addn(bgm, zheng(P[(k * 3) % 14], 0.5), 0.22 + k * 0.075, -0.7 + k * 0.085, 0.09)
addn(bgm, taiko(44, 2.2, 1.4), 2.04, 0, 1.1); addn(bgm, gong(2.4, 150), 2.04, 0, 0.32); addn(bgm, bell(880, 1.4), 2.4, 0, 0.12)
addn(bgm, riser(0.55, 300, 3000), 2.9, 0, 0.16)
# —— PSKP 24.6–31.2 ——
groove_n(24.6, 29.1, lv=0.75, riff=(62, 66, 69, 74, 69, 66, 71, 69), bass=(38, 43))
for k, t in enumerate([29.28, 29.92, 30.44, 30.8]):
    addn(bgm, taiko(46, 1.6, 1.3), t, (k - 1.5) * 0.3, 1.0 if k < 3 else 1.25); addn(bgm, bell(587 * 1.122 ** (k * 2), 1.4), t, (k - 1.5) * 0.4, 0.14)
addn(bgm, gong(2.6, 160), 30.8, 0, 0.35)
n = int((29.2 - 28.3) / 0.035)
for k in range(n): addn(bgm, zheng(P[min(13, 4 + int(k / n * 9))], 0.25), 28.3 + k * 0.035, rng.uniform(-.4, .4), 0.05 + 0.16 * k / n)
# —— Hi0 97.2–102：鼓点一层层压上来，「极硬」最大 ——
addn(bgm, drone(38, 4.8), 97.2, 0, 0.08)
for i in range(5): addn(bgm, taiko(52, 0.9, 0.7), 97.4 + i * 0.5, 0, 0.18 + 0.05 * i)
for k in range(3): addn(bgm, taiko(48 - 2 * k, 1.4, 1.1), 99.6 + k * 0.15, (k - 1) * 0.4, 0.7)
addn(bgm, taiko(40, 2.4, 1.5), 100.0, 0, 1.3); addn(bgm, gong(3.0, 150), 100.0, 0, 0.45); addn(bgm, qin(38, 2.4), 100.0, 0, 0.5)
addn(bgm, bell(988, 1.4), 101.04, 0, 0.12)
# —— Hi1 102–119：稳的中速律动，句头一声铃 ——
groove_n(102.1, 118.9, lv=0.62, riff=(62, 69, 72, 74, 72, 69, 67, 69), bass=(38, 36, 41), rimlv=0.08)
for t in [102.27, 104.54, 107.14, 110.42, 113.22, 116.02]: addn(bgm, bell(990, 1.2), t, -0.2, 0.09)
addn(bgm, taiko(46, 1.4, 1.2), 109.42, 0, 0.6); addn(bgm, taiko(46, 1.4, 1.2), 111.5, 0, 0.5); addn(bgm, taiko(44, 1.6, 1.3), 116.66, 0, 0.7)
# —— Hi2 119–131：开头满屏嘈杂（乱拨），「降噪」后只剩干净的律动 ——
for k in range(40): addn(bgm, zheng(P[int(rng.uniform(0, 14))], 0.3), 119.1 + rng.uniform(0, 1.8), rng.uniform(-1, 1), 0.06)
addn(bgm, taiko(42, 2.0, 1.4), 120.4, 0, 0.9); addn(bgm, gong(2.0, 170), 120.4, 0, 0.2)
groove_n(121.0, 130.9, lv=0.55, riff=(64, 69, 71, 76, 71, 69, 67, 69), bass=(40, 45), rimlv=0.06)
for k, t in enumerate([129.2, 129.5, 129.8, 130.1, 130.4]): addn(bgm, zheng(76 - k * 2, 0.9), t, 0.3, 0.12)
# —— Hi3 131–146.6：三根柱子三记鼓，一路加厚到「治」 ——
for k, t in enumerate([132.08, 132.52, 132.8]): addn(bgm, taiko(44 + 2 * k, 1.8, 1.3), t, (k - 1) * 0.5, 0.95); addn(bgm, gong(2.2, 160 + 10 * k), t, (k - 1) * 0.4, 0.15)
groove_n(133.3, 142.9, lv=0.7, riff=(62, 69, 72, 69, 65, 69, 67, 69), bass=(38, 41), rimlv=0.1)
groove_n(142.9, 145.8, lv=0.95, riff=(74, 81, 84, 81, 77, 81, 79, 81), bass=(38,), rimlv=0.14)
addn(bgm, riser(1.2, 200, 2800), 144.6, 0, 0.16)
addn(bgm, taiko(40, 2.4, 1.5), 145.8, 0, 1.2); addn(bgm, gong(3.5, 150), 145.8, 0, 0.45); addn(bgm, qin(38, 2.6), 145.8, 0, 0.5)
# —— EndV2 170.8–180.6：收束 ——
addn(bgm, drone(38, 9.8), 170.8, 0, 0.08)
for i in range(18):
    t = 170.9 + i * 0.5
    addn(bgm, zheng([62, 66, 69, 74, 78, 74, 69, 66][i % 8], 1.4, b=0.5), t, 0.3 * (1 if i % 2 else -1), 0.09 * (1 - i / 22))
    if i % 4 == 0: addn(bgm, qin(38 if (i // 4) % 2 == 0 else 45, 3.0), t, 0, 0.36)
addn(bgm, bell(587, 2.0), 173.5, 0, 0.14); addn(bgm, taiko(46, 1.4, 1.0), 173.5, 0, 0.5)
for bt, m, d in [(0, 74, 1.0), (1.0, 78, 1.0), (2.0, 81, 2.4)]: addn(bgm, dizi(m, d), 175.8 + bt, 0.1, 0.1)
addn(bgm, qin(38, 4.0, bend=-0.02), 178.4, 0, 0.45); addn(bgm, gong(3.0, 140), 178.4, 0, 0.12)
