"""高清水墨纹理：宣纸、墨团（洇墨+积墨边+纤维毛边）、泼溅、墨点、飞白笔触。输出 public/tex/*.png"""
import numpy as np, os
from scipy.ndimage import zoom, gaussian_filter, map_coordinates
from PIL import Image
OUT = 'public/tex'; os.makedirs(OUT, exist_ok=True)
INK = np.array([24, 23, 21]) / 255.0

def fbm(n, oct=6, base=4, seed=0, pers=0.5):
    rng = np.random.default_rng(seed); acc = np.zeros((n, n)); a = 1.0; tot = 0
    for o in range(oct):
        g = base * 2 ** o
        if g >= n: break
        z = rng.standard_normal((g + 3, g + 3))
        up = zoom(z, (n + 3 * n / g) / (g + 3), order=3)[:n, :n]
        acc += a * up; tot += a; a *= pers
    acc /= tot; return acc / (acc.std() + 1e-9)

def fibers(n, seed, count=2600, length=(10, 60)):
    """宣纸纤维：随机方向的细短线（用于毛边洇墨）"""
    rng = np.random.default_rng(seed); img = np.zeros((n, n))
    for _ in range(count):
        x, y = rng.uniform(0, n, 2); a = rng.uniform(0, np.pi); L = rng.uniform(*length) * n / 1024
        t = np.linspace(0, 1, int(L * 2) + 2); bend = rng.normal(0, 0.15)
        xs = x + np.cos(a + bend * t) * L * t; ys = y + np.sin(a + bend * t) * L * t
        ok = (xs >= 0) & (xs < n) & (ys >= 0) & (ys < n)
        img[ys[ok].astype(int), xs[ok].astype(int)] = rng.uniform(0.5, 1)
    return gaussian_filter(img, 0.6 * n / 1024)

def save_rgba(path, alpha, tone=None):
    a = np.clip(alpha, 0, 1)
    rgb = np.ones(a.shape + (3,)) * INK
    if tone is not None: rgb = rgb + (1 - tone[..., None]) * 0.10  # 淡处略灰
    im = np.concatenate([np.clip(rgb, 0, 1), a[..., None]], -1)
    Image.fromarray((im * 255 + 0.5).astype(np.uint8), 'RGBA').save(path, optimize=True)

def grid(n):
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1; return x, y

def blot(n=1024, seed=1, R=0.56, rough=0.18, halo=True):
    x, y = grid(n)
    w1, w2 = fbm(n, 6, 3, seed), fbm(n, 6, 3, seed + 50)
    xw, yw = x + 0.05 * w1, y + 0.05 * w2
    th = np.arctan2(yw, xw); r = np.hypot(xw, yw)
    ang = np.zeros_like(th)
    rng = np.random.default_rng(seed)
    for k, amp in [(2, 0.5), (3, 0.6), (5, 0.35), (8, 0.25), (13, 0.12), (21, 0.06)]:
        ang += amp * np.cos(k * th + rng.uniform(0, 6.28)) / (k ** 0.4)
    Rt = R * (1 + rough * ang / 1.2)
    q = r / Rt
    fib = fibers(n, seed + 3)
    fine = fbm(n, 4, 64, seed + 9)
    core = 1 / (1 + np.exp((q - 1 + 0.008 * fine) * 120))             # 主墨，边缘清晰但不锐
    rim = np.exp(-((q - 0.975) / 0.03) ** 2) * 0.12                    # 积墨边
    tone = 0.92 + 0.05 * fbm(n, 5, 5, seed + 7) - 0.06 * np.clip(0.75 - q, 0, 1)  # 浓墨，微浓淡
    fz = gaussian_filter(fib, 1.6 * n / 1024)
    bleed = np.exp(-np.clip(q - 0.985, 0, None) / 0.022) * (q > 0.97) * (0.22 + np.clip(fz * 1.8, 0, 0.5))  # 柔和纤维洇边
    a = np.clip(core * tone + rim * core + bleed, 0, 1)
    if halo:  # 淡墨洇晕
        qh = np.hypot(x + 0.03 * fbm(n, 5, 4, seed + 20), y + 0.03 * fbm(n, 5, 4, seed + 21)) / (Rt * 1.22)
        hl = 1 / (1 + np.exp((qh - 1) * 40)) * (1 - core)
        hl *= 0.10 + 0.05 * fbm(n, 4, 8, seed + 22)
        hl += np.exp(-((qh - 0.99) / 0.018) ** 2) * 0.10 * (1 - core)   # 水痕线
        a = np.clip(a + hl, 0, 1)
    a = gaussian_filter(a, 0.5)
    return a, tone

def splash(n=1024, seed=1, streaks=16):
    x, y = grid(n); rng = np.random.default_rng(seed)
    a, tone = blot(n, seed, R=0.27, rough=0.35, halo=False)
    w1, w2 = fbm(n, 5, 6, seed + 1), fbm(n, 5, 6, seed + 2)
    xw, yw = x + 0.03 * w1, y + 0.03 * w2
    th = np.arctan2(yw, xw); r = np.hypot(xw, yw)
    acc = np.zeros_like(a)
    for k in range(streaks):
        ang = rng.uniform(0, 2 * np.pi); L = rng.uniform(0.3, 0.95) ** 1.3; wd = rng.uniform(0.02, 0.06)
        d = np.angle(np.exp(1j * (th - ang)))
        along = r / L
        width = wd * (1 - 0.85 * np.clip(along, 0, 1) ** 0.7) + 0.003
        lat = np.abs(d) * r
        s = (along < 1) * (r > 0.1) * np.clip(1 - lat / width, 0, 1) ** 0.5
        acc = np.maximum(acc, s)
        # 末端墨珠
        ex, ey = np.cos(ang) * L, np.sin(ang) * L; br = wd * rng.uniform(1.1, 2.2)
        acc = np.maximum(acc, np.clip(1 - np.hypot(xw - ex, yw - ey) / br, 0, 1) ** 0.4)
    for k in range(140):  # 卫星墨点
        ang = rng.uniform(0, 2 * np.pi); rr = rng.uniform(0.25, 0.98) ** 0.7; br = 0.004 + 0.02 * rng.random() ** 3
        ex, ey = np.cos(ang) * rr, np.sin(ang) * rr
        acc = np.maximum(acc, np.clip(1 - np.hypot(xw - ex, yw - ey * 1.0) / br, 0, 1) ** 0.35)
    acc = gaussian_filter(acc, 0.7)
    acc = 1 / (1 + np.exp(-(acc - 0.35) * 14))
    out = np.clip(np.maximum(a, acc * (0.86 + 0.1 * fbm(n, 4, 12, seed + 5))), 0, 1)
    return gaussian_filter(out, 0.45)

def stroke(w=2048, h=192, seed=1):
    """飞白横笔：顿笔起、行笔、提笔收；鬃毛分叉出飞白"""
    rng = np.random.default_rng(seed)
    X = np.linspace(0, 1, w)[None, :]; Y = np.linspace(-1, 1, h)[:, None]
    half = 0.62 + 0.12 * np.exp(-((X - 0.03) / 0.06) ** 2) - 0.3 * np.clip((X - 0.82) / 0.18, 0, 1) ** 1.5
    center = 0.05 * np.sin(X * 5 + seed) 
    inside = np.abs(Y - center) < half
    nb = 90; bri = np.zeros((h, w))
    bpos = np.sort(rng.uniform(-1, 1, nb))
    for b in bpos:
        ink = 1 - np.clip((X[0] - rng.uniform(0.45, 0.95)) / rng.uniform(0.08, 0.3), 0, 1)  # 墨枯
        ink = ink * (0.75 + 0.25 * np.interp(X[0], np.linspace(0, 1, 40), rng.uniform(0, 1, 40)))
        wob = 0.03 * np.interp(X[0], np.linspace(0, 1, 12), rng.standard_normal(12))
        dy = (Y[:, 0][:, None] - (b * half[0] + center[0] + wob[None, :])) / (0.02 + 0.014 * rng.random())
        bri = np.maximum(bri, np.exp(-dy ** 2) * ink[None, :])
    gaps = gaussian_filter((rng.random((h, w)) > 0.5).astype(float), (0.5, 18)) > 0.42
    a = inside * np.clip(bri * 1.6, 0, 1) * np.where(X > 0.4, gaps | (X < 0.55), 1)
    a = gaussian_filter(a.astype(float), 0.7)
    return np.clip(a, 0, 1)

def paper(W=2048, H=1152, seed=4):
    n = 2048
    base = np.array([242, 237, 226]) / 255
    m = fbm(n, 6, 3, seed)[:H, :W]
    f = fibers(n, seed + 1, count=9000, length=(20, 120))[:H, :W]
    g = np.random.default_rng(seed).standard_normal((H, W))
    lum = 1 + 0.02 * m - 0.018 * gaussian_filter(f, 1.2) + 0.010 * gaussian_filter(g, 0.7)
    img = np.clip(base[None, None] * lum[..., None], 0, 1)
    Image.fromarray((img * 255).astype(np.uint8)).save(f'{OUT}/paper.jpg', quality=92)

if __name__ == '__main__':
    paper()
    for k in range(3):
        a, t = blot(1024, seed=k * 7 + 1); save_rgba(f'{OUT}/blot{k}.png', a, t)
    for k in range(3):
        save_rgba(f'{OUT}/splash{k}.png', splash(1024, seed=k * 11 + 3))
    a, t = blot(2048, seed=99, R=0.6, rough=0.22); save_rgba(f'{OUT}/pool.png', a, t)
    for k in range(4):
        a, t = blot(256, seed=200 + k, R=0.5, rough=0.25, halo=False); save_rgba(f'{OUT}/dot{k}.png', a, t)
    for k in range(3):
        a = stroke(seed=k + 1); save_rgba(f'{OUT}/stroke{k}.png', a)
    print('ok')
