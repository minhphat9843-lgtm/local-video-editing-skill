# 派收核判版 · 新场景音效 + 全片甩镜（新时间轴秒）
WHIPS = [3.45, 24.6, 31.2, 36.75, 47.05, 52.4, 61.6, 71.7, 77.6, 90.2, 97.2, 102.0, 119.0, 131.0, 146.6, 158.1, 170.8]
for t in WHIPS: addn(sfx, whoosh(0.42, 300, 7000), t - 0.21, 0, 0.6)
def ticks(a, b, step=0.07, pan=0, lv=0.22):
    t = a
    while t < b: addn(sfx, flt(rng.standard_normal(int(0.03 * SR)), 'band', [1800, 4500]) * np.exp(-tt(0.03) / 0.006), t, pan, lv); t += step * rng.uniform(0.75, 1.25)
# Hook17
addn(sfx, whoosh(0.4, 400, 5000), 0.33, -0.1, 0.3); addn(sfx, paper(0.2), 0.5, 0, 0.25)
for k in range(17): addn(sfx, tok(rng.uniform(560, 900)), 0.22 + k * 0.075, rng.uniform(-.8, .8), 0.4); addn(sfx, plip(rng.uniform(400, 700), 0.12), 0.23 + k * 0.075, rng.uniform(-.6, .6), 0.15)
addn(sfx, brush(0.14, 500, 7000, True), 1.9, 0, 0.45); addn(sfx, splat(1.0), 2.04, 0, 1.0); addn(sfx, sub(40, 0.7), 2.04, 0, 0.9)
for k in range(20): dt = rng.exponential(0.22); addn(sfx, plip(rng.uniform(500, 1800), 0.07), 2.14 + dt, rng.uniform(-1, 1), 0.18 * math.exp(-dt))
addn(sfx, seal(0.3), 2.4, 0.3, 0.4)
# PSKP
for k in range(4): addn(sfx, whoosh(0.4, 700, 7000), 25.4 + k * 0.12, -0.6 + 0.4 * k, 0.25); addn(sfx, paper(0.2), 25.95 + k * 0.12, -0.6 + 0.4 * k, 0.3); addn(sfx, seal(0.25), 26.25 + k * 0.12, -0.6 + 0.4 * k, 0.3)
addn(sfx, bloom(0.9), 28.06, 0, 0.45)
for k in range(4): addn(sfx, splat(0.3), 28.86 + k * 0.08, -0.6 + 0.4 * k, 0.3)
for k, t in enumerate([29.28, 29.92, 30.44, 30.8]):
    pn = -0.6 + 0.4 * k
    addn(sfx, brush(0.15, 500, 7000, True), t - 0.15, pn, 0.45); addn(sfx, splat(0.8 if k == 3 else 0.6), t, pn, 0.85 if k == 3 else 0.7)
    if k == 3: addn(sfx, sub(40, 0.7), t, 0, 0.8); addn(sfx, seal(0.5), t + 0.02, pn, 0.6)
# Hi0
addn(sfx, paper(0.4), 97.5, 0, 0.3); addn(sfx, bloom(0.6), 99.2, 0, 0.35)
for k in range(3): addn(sfx, brush(0.18, 300, 4000, True), 99.42 + k * 0.15, (k - 1) * 0.5, 0.35); addn(sfx, I.flt(rng.standard_normal(int(0.5 * SR)), 'low', 140) * np.exp(-tt(0.5) / 0.12), 99.6 + k * 0.15, (k - 1) * 0.5, 0.8)
addn(sfx, brush(0.15, 500, 7000, True), 99.85, 0, 0.5); addn(sfx, splat(1.4), 100.0, 0, 1.0); addn(sfx, sub(40, 0.8), 100.0, 0, 1.0)
for k in range(3): addn(sfx, paper(0.15), 101.04 + k * 0.1, (k - 1) * 0.5, 0.3)
# Hi1
for k in range(2): addn(sfx, tok(640 + 80 * k), 102.45 + k * 0.15, -0.5 + k, 0.45)
for k in range(2): addn(sfx, paper(0.2), 103.2 + k * 0.12, -0.5 + k, 0.25)
addn(sfx, brush(0.5, 600, 5000), 104.54, 0, 0.35); addn(sfx, plip(1000, 0.1), 105.26, 0, 0.35); addn(sfx, brush(0.2, 1500, 7000), 105.62, 0, 0.45)
addn(sfx, paper(0.3), 107.14, 0, 0.35); addn(sfx, whoosh(0.5, 600, 6000), 107.2, 0, 0.25)
addn(sfx, whoosh(0.4, 600, 6000), 109.02, -0.4, 0.35); addn(sfx, seal(0.6), 109.42, 0, 0.9); addn(sfx, I.flt(rng.standard_normal(int(0.3 * SR)), 'low', 160) * np.exp(-tt(0.3) / 0.08), 109.42, 0, 0.6)
addn(sfx, plip(1200, 0.12), 110.42, 0.5, 0.4); addn(sfx, paper(0.2), 111.02, 0.6, 0.3); addn(sfx, seal(0.5), 111.5, 0.6, 0.8)
addn(sfx, tok(600), 113.12, 0, 0.5); addn(sfx, brush(0.45, 500, 6000), 113.7, -0.3, 0.3); addn(sfx, brush(0.45, 500, 6000), 113.82, 0.3, 0.3)
for k in range(2): addn(sfx, whoosh(0.5, 700, 6000), 113.95 + k * 0.15, -0.5 + k, 0.25); addn(sfx, plip(1100 + 100 * k, 0.1), 114.66 + k * 0.1, -0.4 + 0.8 * k, 0.3)
addn(sfx, paper(0.25), 115.82, -0.4, 0.3); addn(sfx, whoosh(0.35, 800, 6000), 116.36, 0.4, 0.3); addn(sfx, seal(0.7), 116.66, 0.2, 1.0); addn(sfx, splat(0.4), 116.66, 0.2, 0.4)
addn(sfx, brush(0.25, 1500, 7000), 117.42, 0, 0.45); addn(sfx, bloom(0.8), 117.82, -0.5, 0.4); addn(sfx, brush(0.25, 1500, 7000), 118.42, 0.3, 0.45)
# Hi2
for k in range(12): addn(sfx, plip(rng.uniform(900, 1800), 0.08), 119.1 + k * 0.05, rng.uniform(-1, 1), 0.25)
ticks(119.3, 120.3, 0.05, 0, 0.12)
for k in range(6): addn(sfx, I.flt(rng.standard_normal(int(0.35 * SR)), 'low', 150) * np.exp(-tt(0.35) / 0.08), 120.4 + k * 0.05, -0.7 + 0.28 * k, 0.45); addn(sfx, paper(0.15), 120.42 + k * 0.05, -0.7 + 0.28 * k, 0.25)
addn(sfx, whoosh(0.6, 200, 3000), 120.96, 0, 0.4); addn(sfx, bloom(0.6), 121.0, 0, 0.3)
for k in range(12): addn(sfx, tok(rng.uniform(600, 950), 0.1), 122.64 + k * 0.045 + 0.26, -0.8 + 0.14 * k, 0.3)
addn(sfx, brush(0.3, 800, 6000), 124.24, -0.6, 0.3); addn(sfx, bell(1175, 0.8), 125.04, -0.6, 0.15)
addn(sfx, bloom(0.9), 126.12, 0, 0.45)
for k in range(5): addn(sfx, whoosh(0.5, 800, 7000), 126.72 + k * 0.06, -0.8 + 0.4 * k, 0.2); addn(sfx, paper(0.12), 127.32 + k * 0.06, -0.8 + 0.4 * k, 0.25)
addn(sfx, paper(0.35), 127.94, 0.2, 0.3)
for k in range(8): addn(sfx, plip(1400 - 80 * k, 0.08), 129.16 + k * 0.15, 0.2, 0.2)
addn(sfx, seal(0.6), 130.24, 0.3, 0.9)
# Hi3
for k, t in enumerate([132.08, 132.52, 132.8]): addn(sfx, brush(0.2, 300, 4000, True), t - 0.18, (k - 1) * 0.6, 0.4); addn(sfx, I.flt(rng.standard_normal(int(0.5 * SR)), 'low', 130) * np.exp(-tt(0.5) / 0.12), t, (k - 1) * 0.6, 0.9); addn(sfx, splat(0.5), t, (k - 1) * 0.6, 0.5)
addn(sfx, paper(0.3), 133.7, 0, 0.3)
for k in range(4): addn(sfx, tok(500 + 60 * k, 0.12), 134.2 + k * 0.06, -0.4 + 0.27 * k, 0.4)
addn(sfx, brush(0.5, 400, 4500), 134.0, 0, 0.3)
for k, t in enumerate([135.21, 137.29, 139.61]): addn(sfx, tok(640 + 60 * k), t, (k - 1) * 0.6, 0.45); addn(sfx, brush(0.4, 600, 6000), t + 0.65, (k - 1) * 0.5, 0.3)
addn(sfx, seal(0.6), 136.36, -0.3, 0.9); addn(sfx, plip(1200, 0.1), 138.72, 0, 0.35); addn(sfx, brush(0.12, 1500, 7000), 138.74, 0, 0.3)
addn(sfx, paper(0.3), 139.96, 0.6, 0.3); addn(sfx, plip(1000, 0.1), 140.68, 0.6, 0.3)
ticks(141.16, 141.9, 0.06, 0.6, 0.18); addn(sfx, bell(1319, 1.0), 141.95, 0.6, 0.18)
addn(sfx, plip(800, 0.14), 143.84, -0.1, 0.4); addn(sfx, paper(0.4), 144.76, 0, 0.4); addn(sfx, whoosh(0.4, 700, 6000), 144.76, 0, 0.3)
addn(sfx, brush(0.25, 1500, 7000), 145.7, -0.2, 0.5); addn(sfx, seal(0.9), 145.8, 0.3, 1.0); addn(sfx, splat(1.0), 145.8, 0.2, 0.8); addn(sfx, sub(40, 0.7), 145.8, 0, 0.8)
# Team 补：坐着想（划掉）
addn(sfx, brush(0.2, 1500, 7000), 150.3, 0, 0.45)
for k in range(4): addn(sfx, bloom(0.4), 156.06 + k * 0.25, -0.4 + 0.27 * k, 0.3); addn(sfx, splat(0.5), 156.46 + k * 0.3, -0.4 + 0.27 * k, 0.45)
# EndV2
for k in range(7): addn(sfx, tok(rng.uniform(600, 900), 0.1), 170.9 + abs(k - 3) * 0.08 + 0.26, -0.6 + 0.2 * k, 0.25)
addn(sfx, brush(0.3, 500, 6000, True), 170.85, 0, 0.35); addn(sfx, seal(0.4), 171.25, 0, 0.4)
addn(sfx, brush(0.9, 400, 5000), 171.35, 0, 0.35)
ticks(172.63, 173.45, 0.04, 0.3, 0.2)
addn(sfx, seal(0.6), 173.5, 0.3, 0.9); addn(sfx, bell(1568, 1.2), 173.5, 0.3, 0.14)
for k in range(7): addn(sfx, tok(rng.uniform(700, 1000), 0.08), 173.55 + k * 0.04 + 0.2, -0.6 + 0.2 * k, 0.2)
addn(sfx, paper(0.35), 174.5, 0, 0.3)
ticks(175.95, 177.9, 0.09, 0, 0.22)
addn(sfx, plip(1200, 0.1), 178.1, 0, 0.3)
