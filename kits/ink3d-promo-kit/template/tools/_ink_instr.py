"""国风占位 BGM（古筝/古琴拨弦 + 太鼓，112BPM，7.43s 爆点）+ 水墨音效。输出 public/audio/ink_bgm.wav / ink_sfx.wav"""
import json, math, wave, numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve

SR = 48000

import os
L = float(os.environ.get("INK_LEN", "13.6"))
N = int(SR * L)
rng = np.random.default_rng(7)



def tt(d): return np.arange(int(d * SR)) / SR
def flt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def mk(): return np.zeros((N, 2))
def add(buf, sig, t0, pan=0.0, g=1.0):
    i = int(t0 * SR)
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), N - i)
    if n <= 0: return
    l = math.cos((pan + 1) * math.pi / 4); r = math.sin((pan + 1) * math.pi / 4)
    buf[i:i + n, 0] += sig[:n] * l * g; buf[i:i + n, 1] += sig[:n] * r * g
def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---------- instruments ----------
def ks(f, d, damp=0.996, bright=1.0, bend=0.0):
    """Karplus-Strong pluck via lfilter"""
    n = int(d * SR); P = max(2, int(SR / f))
    exc = rng.uniform(-1, 1, P)
    if bright < 1: exc = flt(exc, 'low', 800 + 9000 * bright)
    x = np.zeros(n); x[:P] = exc
    a = np.zeros(P + 2); a[0] = 1; a[P] = -damp / 2; a[P + 1] = -damp / 2
    y = lfilter([1.0], a, x)
    if bend:  # 按音 / 滑音: resample with pitch drift
        t = np.arange(n); ph = np.cumsum(1 + bend * (1 - np.exp(-t / (0.12 * SR))))
        y = np.interp(ph, t, y, right=0)
    env = np.minimum(1, np.arange(n) / 40)
    return y * env / (np.abs(y).max() + 1e-9)
def zheng(m, d=1.6, bend=0.0, b=1.0):
    y = ks(midi(m), d, 0.9965, b, bend)
    body = flt(y, 'band', [180, 5000]) + 0.25 * flt(y, 'high', 3000)
    return body * np.exp(-tt(d) / (0.9 if m < 70 else 0.6))
def qin(m, d=2.6, bend=0.0):
    y = ks(midi(m), d, 0.998, 0.35, bend)
    return flt(y, 'low', 2200) * np.exp(-tt(d) / 1.6)
def taiko(f0=62, d=1.4, hard=1.0):
    t = tt(d); f = f0 * (1 + 0.9 * np.exp(-t / 0.035))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32)
    s += 0.35 * hard * flt(rng.standard_normal(len(t)), 'low', 1400) * np.exp(-t / 0.03)
    s += 0.2 * np.sin(2 * np.pi * np.cumsum(f * 1.6) / SR) * np.exp(-t / 0.1)
    return s / np.abs(s).max()
def rim(d=0.15):
    t = tt(d); s = flt(rng.standard_normal(len(t)), 'band', [1500, 5000]) * np.exp(-t / 0.012) + 0.6 * np.sin(2 * np.pi * 820 * t) * np.exp(-t / 0.02)
    return s / np.abs(s).max()
def gong(d=4.0, f0=180):
    t = tt(d); s = np.zeros(len(t))
    for k, r in enumerate([1, 1.52, 2.03, 2.67, 3.31, 4.1, 5.2]):
        s += np.sin(2 * np.pi * f0 * r * t * (1 + 0.002 * np.sin(2 * np.pi * 3 * t)) + k) * np.exp(-t / (2.2 / (1 + k * 0.4))) / (1 + k * 0.5)
    s += 0.5 * flt(rng.standard_normal(len(t)), 'high', 3000) * np.exp(-t / 0.6)
    return s / np.abs(s).max() * np.minimum(1, t / 0.004)
def dizi(m, d, vib=5.5):
    t = tt(d); f = midi(m) * (1 + 0.012 * np.sin(2 * np.pi * vib * t) * np.minimum(1, t / 0.25))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    s += 0.25 * flt(rng.standard_normal(len(t)), 'band', [midi(m) * 1.5, min(midi(m) * 6, 20000)])
    env = np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.15).clip(0)
    return s * env / 1.6
def wind(d, lo=300, hi=1600):
    s = flt(rng.standard_normal(int(d * SR)), 'band', [lo, hi])
    m = flt(rng.standard_normal(int(d * SR)), 'low', 0.6) * 40
    return s * (0.6 + 0.4 * np.tanh(m)) / (np.abs(s).max() + 1e-9)
def drone(m, d):
    t = tt(d); s = np.sin(2 * np.pi * midi(m) * t) + 0.3 * np.sin(2 * np.pi * midi(m + 7) * t)
    return s * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 0.8).clip(0)

def plip(f0=900, d=0.18):  # 墨滴
    t = tt(d); f = f0 * (1 + 1.2 * (1 - np.exp(-t / 0.02)))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.04) * np.minimum(1, t / 0.002)
def brush(d=0.4, lo=600, hi=5000, rev=False):  # 笔刷
    n = int(d * SR); x = rng.standard_normal(n)
    x = flt(x, 'band', [lo, hi]) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * rng.uniform(25, 45) * tt(d))))
    e = np.sin(np.pi * np.arange(n) / n) ** (1.2 if not rev else 3)
    if rev: e = e * np.linspace(0.3, 1, n)
    y = x * e; return y / (np.abs(y).max() + 1e-9)
def splat(d=0.9):  # 泼墨
    t = tt(d); s = flt(rng.standard_normal(len(t)), 'low', 2500) * np.exp(-t / 0.12)
    s += 0.5 * flt(rng.standard_normal(len(t)), 'band', [300, 900]) * np.exp(-t / 0.3)
    return s / np.abs(s).max()
def seal(d=0.5):  # 印章：木头闷响 + 纸
    t = tt(d); s = np.sin(2 * np.pi * np.cumsum(140 * (1 + 0.5 * np.exp(-t / 0.01))) / SR) * np.exp(-t / 0.06)
    s += 0.6 * flt(rng.standard_normal(len(t)), 'band', [800, 3500]) * np.exp(-t / 0.025)
    return s / np.abs(s).max()
def paper(d=0.3):
    s = flt(rng.standard_normal(int(d * SR)), 'high', 2500) * (rng.random(int(d * SR)) > 0.7)
    return flt(s, 'low', 9000) * np.sin(np.pi * np.arange(len(s)) / len(s))
def bloom(d=0.6):  # 墨晕扩散
    t = tt(d); s = flt(rng.standard_normal(len(t)), 'low', 500) * np.sin(np.pi * t / d) ** 2
    return s / np.abs(s).max()
def reverb(buf, sec=2.4, wet=0.28):
    ir = rng.standard_normal(int(sec * SR)) * np.exp(-tt(sec) / (sec / 5))
    ir = flt(ir, 'low', 6000); ir /= np.sqrt((ir ** 2).sum())
    w = np.stack([fftconvolve(buf[:, 0], ir)[:N], fftconvolve(buf[:, 1], np.roll(ir, 331))[:N]], 1)
    return buf + wet * w
