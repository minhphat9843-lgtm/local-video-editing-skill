/** 3D 水墨特效工具：墨滴粒子（three.js 真 3D）+ 地面墨迹贴花（宣纸洇墨纹理）+ 立体书法字 + 3D 线装册 */
import React from 'react';
import {staticFile} from 'remotion';
import {Flat, Stand, clamp, lerp, eout, ein, rnd, BRUSH, SERIF, INK, INK2, PAPER2, ZHU, WASH} from '../style/kit';
import type {Drop} from '../style/Bots';

export const G = 2600; // 重力 px/s²
// —— 用户：特效太脏，要收敛 —— 全局密度 / 浓度旋钮
export const INK_DENSITY = 0.45;  // 墨滴数量倍率
export const INK_SIZE = 0.82;     // 墨滴大小倍率
export const DECAL_OP = 0.6;      // 地面墨迹浓度倍率
export const DECAL_LIFE = 2.2;    // 地面墨迹默认存活秒数（之后淡出）
export const DOT_KEEP = 3;        // 落地墨点每几颗留一颗
export const tex = (n: string) => staticFile(`tex/${n}`);

// ---------------- 墨滴发射器 ----------------
export type Burst = {t: number; x: number; y: number; h?: number; n: number; seed: number; speed?: number; up?: number; size?: number; zhu?: number; spread?: number; dir?: number; dirAmt?: number; dots?: boolean};
type Landing = {x: number; y: number; t: number; r: number; seed: number; zhu: boolean};

/** 一个发射器在时刻 s 的墨滴 + 已落地墨点 */
export const burstAt = (b: Burst, s: number, drops: Drop[], lands: Landing[]) => {
  const tau = s - b.t;
  if (tau < 0) return;
  const h0 = b.h ?? 4;
  const n = Math.max(1, Math.round(b.n * INK_DENSITY));
  for (let k = 0; k < n; k++) {
    const sd = b.seed * 1000 + k;
    let a = rnd(sd) * Math.PI * 2;
    if (b.dir !== undefined) a = lerp(a, b.dir + (rnd(sd + 9) - 0.5) * 1.2, b.dirAmt ?? 0.7);
    const v = (b.speed ?? 900) * (0.25 + 0.75 * Math.pow(rnd(sd + 1), 0.7));
    const el = (0.25 + 0.65 * rnd(sd + 2)) * (b.spread ?? 1);
    const vxy = v * Math.cos(el), vh = v * Math.sin(el) + (b.up ?? 300) * rnd(sd + 3);
    const r = (b.size ?? 9) * INK_SIZE * (0.35 + 1.1 * Math.pow(rnd(sd + 4), 2.2));
    const vx = Math.cos(a) * vxy, vy = Math.sin(a) * vxy * 0.85;
    const tl = (vh + Math.sqrt(vh * vh + 2 * G * h0)) / G; // 落地时间
    const zhu = rnd(sd + 5) < (b.zhu ?? 0);
    if (tau < tl) {
      const drag = Math.exp(-0.6 * tau);
      drops.push({x: b.x + vx * tau * drag, y: b.y + vy * tau * drag, h: h0 + vh * tau - 0.5 * G * tau * tau, r, vx, vy, vh: vh - G * tau, zhu});
    } else if (b.dots !== false && k % DOT_KEEP === 0) {
      const drag = Math.exp(-0.6 * tl);
      lands.push({x: b.x + vx * tl * drag, y: b.y + vy * tl * drag, t: b.t + tl, r, seed: sd, zhu});
    }
  }
};

/** 聚墨：墨滴从四周螺旋吸向 (cx,cy,ch) */
export const gatherAt = (s: number, t0: number, t1: number, cx: number, cy: number, ch: number, n: number, seed: number, R = 900, drops: Drop[]) => {
  if (s < t0 || s > t1 + 0.05) return;
  for (let k = 0; k < n; k++) {
    const sd = seed * 1000 + k;
    const st = t0 + (t1 - t0) * 0.75 * rnd(sd);
    const dur = (t1 - st) * (0.6 + 0.4 * rnd(sd + 1));
    const q = (s - st) / dur;
    if (q < 0 || q > 1) continue;
    const e = ein(q);
    const a0 = rnd(sd + 2) * Math.PI * 2 + e * 2.6;
    const rr = R * (0.45 + 0.55 * rnd(sd + 3)) * (1 - e);
    const hh = lerp(30 + 360 * rnd(sd + 4), ch, e);
    const r = (4 + 10 * rnd(sd + 5)) * (1 - 0.5 * e);
    const vx = -Math.cos(a0) * 900 * (0.3 + e), vy = -Math.sin(a0) * 900 * (0.3 + e);
    drops.push({x: cx + Math.cos(a0) * rr, y: cy + Math.sin(a0) * rr * 0.8, h: hh, r, vx, vy, vh: 0});
  }
};

// ---------------- 地面墨迹贴花 ----------------
export type Decal = {x: number; y: number; t: number; size: number; img: string; rot?: number; out?: number; op?: number; zhu?: boolean; grow?: number};
export const DecalView: React.FC<{d: Decal; s: number}> = ({d, s}) => {
  const dt = s - d.t;
  if (dt < 0) return null;
  const life = d.t + (d.grow !== undefined && d.grow <= 0.13 ? 1.3 : DECAL_LIFE);
  const outAt = d.out !== undefined ? Math.min(d.out, life) : life;
  const out = clamp((s - outAt) / 0.6);
  if (out >= 1) return null;
  const g = eout(clamp(dt / (d.grow ?? 0.22)));
  const creep = 1 + 0.06 * clamp(dt / 1.5);
  const sc = (0.25 + 0.75 * g) * creep;
  const W = d.size;
  return (
    <Flat x={d.x} y={d.y} w={W} hgt={W} h={0.6} rot={d.rot ?? 0}>
      {d.zhu ? (
        <div style={{width: '100%', height: '100%', background: ZHU, transform: `scale(${sc})`, opacity: (d.op ?? 1) * DECAL_OP * (1 - out),
          WebkitMaskImage: `url(${tex(d.img)})`, maskImage: `url(${tex(d.img)})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}} />
      ) : (
        <img src={tex(d.img)} style={{width: '100%', height: '100%', transform: `scale(${sc})`, opacity: (d.op ?? 0.95) * DECAL_OP * (1 - out), display: 'block'}} />
      )}
    </Flat>
  );
};
export const landDecals = (lands: Landing[], out?: number): Decal[] =>
  lands.map((l) => ({x: l.x, y: l.y, t: l.t, size: l.r * 4.2, img: `dot${l.seed % 4}.png`, rot: rnd(l.seed) * 360, out, grow: 0.12, zhu: l.zhu, op: 0.9}));

// ---------------- 立体书法字（站在纸面上，带落地影子） ----------------
export const InkWord: React.FC<{x: number; y: number; rx: number; h?: number; w: number; hgt: number; children: React.ReactNode; op?: number; tilt?: number; shadow?: number; scale?: number}> = ({x, y, rx, h = 0, w, hgt, children, op = 1, tilt = 0, shadow = 1, scale = 1}) => {
  const lift = clamp(h / 600);
  return (
    <>
      {/* 落在纸上的影子：字躺在地面，往后拖，离地越高越淡越虚 */}
      <Flat x={x + 30 + h * 0.15} y={y - hgt * 0.32 - h * 0.25} w={w} hgt={hgt} h={0.8}>
        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', transform: `scaleY(0.62) scale(${scale * (1 + lift * 0.3)})`, transformOrigin: '50% 100%',
          opacity: op * shadow * 0.16 * (1 - lift * 0.8), filter: `brightness(0) blur(${6 + lift * 16}px)`}}>{children}</div>
      </Flat>
      <Stand x={x} y={y} h={h} rx={rx} w={w} hgt={hgt}>
        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', opacity: op, transformOrigin: '50% 100%', transform: `rotateX(${tilt}deg) scale(${scale})`}}>{children}</div>
      </Stand>
    </>
  );
};

/** 一记“砸字”：从高空落下，落地压扁回弹 */
export const slam = (s: number, at: number, fall = 0.16, H = 900) => {
  if (s < at - fall) return {vis: false, h: H, sq: 1};
  if (s < at) { const p = (s - (at - fall)) / fall; return {vis: true, h: H * (1 - p * p), sq: 1.12}; }
  const dt = s - at;
  return {vis: true, h: 0, sq: 1 - 0.22 * Math.exp(-dt * 11) * Math.cos(dt * 30)};
};

// ---------------- 3D 线装册（skill 包） ----------------
export const Book: React.FC<{ry?: number; rxx?: number; scale?: number; seal?: number; glow?: number}> = ({ry = 0, rxx = 0, scale = 1, seal = 1, glow = 0}) => {
  const W = 210, H = 280, T = 44;
  const face: React.CSSProperties = {position: 'absolute', left: '50%', top: '50%', backfaceVisibility: 'hidden'};
  return (
    <div style={{position: 'absolute', left: '50%', bottom: 0, width: 0, height: 0, transformStyle: 'preserve-3d', transform: `translateY(${-H / 2 * scale}px) scale(${scale}) rotateX(${rxx}deg) rotateY(${ry}deg)`}}>
      {/* 封面 */}
      <div style={{...face, width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, transform: `translateZ(${T / 2}px)`, borderRadius: '3px 8px 8px 3px',
        background: `radial-gradient(120% 90% at 30% 20%, #3A3835 0%, ${INK} 55%, #0B0B0A 100%)`, boxShadow: `inset 0 0 0 2px rgba(255,255,255,0.05), inset 18px 0 0 rgba(0,0,0,0.25)${glow ? `, 0 0 ${60 * glow}px rgba(26,25,23,${0.5 * glow})` : ''}`, overflow: 'hidden'}}>
        <img src={tex('blot1.png')} style={{position: 'absolute', left: -90, top: 120, width: 300, opacity: 0.35, mixBlendMode: 'screen', filter: 'invert(1) blur(1px)'}} />
        {/* 线装：竖线 + 四道缝线 */}
        <div style={{position: 'absolute', left: 22, top: 0, bottom: 0, width: 2, background: 'rgba(250,247,240,0.35)'}} />
        {[0.12, 0.37, 0.63, 0.88].map((p) => <div key={p} style={{position: 'absolute', left: 0, top: `${p * 100}%`, width: 30, height: 3, marginTop: -1.5, background: '#E9E2D2', borderRadius: 2, boxShadow: '0 1px 0 rgba(0,0,0,0.4)'}} />)}
        {/* 题签 */}
        <div style={{position: 'absolute', right: 26, top: 24, width: 62, height: 186, background: PAPER2, border: '1.5px solid #CFC8BA', boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
          <div style={{writingMode: 'vertical-rl', fontFamily: BRUSH, fontSize: 50, lineHeight: 1, color: INK, letterSpacing: 6}}>规矩</div>
        </div>
        <div style={{position: 'absolute', left: 38, bottom: 22, fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: PAPER2, letterSpacing: 1, whiteSpace: 'nowrap'}}>skill</div>
        <div style={{position: 'absolute', right: 28, bottom: 26, width: 40, height: 40, background: ZHU, color: PAPER2, fontFamily: BRUSH, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: 3, transform: `rotate(-6deg) scale(${seal})`, opacity: clamp(seal * 3), filter: 'url(#sealRough)'}}>队</div>
      </div>
      {/* 封底 */}
      <div style={{...face, width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, transform: `rotateY(180deg) translateZ(${T / 2}px)`, borderRadius: '8px 3px 3px 8px', background: `linear-gradient(160deg, #2A2826, ${INK})`}} />
      {/* 书脊（左） */}
      <div style={{...face, width: T, height: H, marginLeft: -T / 2, marginTop: -H / 2, transform: `rotateY(-90deg) translateZ(${W / 2}px)`, background: `linear-gradient(90deg, #0E0E0D, #2B2927, #0E0E0D)`}}>
        {[0.12, 0.37, 0.63, 0.88].map((p) => <div key={p} style={{position: 'absolute', left: 0, right: 0, top: `${p * 100}%`, height: 3, background: '#E9E2D2'}} />)}
      </div>
      {/* 书口（右）：纸页 */}
      <div style={{...face, width: T - 4, height: H - 8, marginLeft: -(T - 4) / 2, marginTop: -(H - 8) / 2, transform: `rotateY(90deg) translateZ(${W / 2 - 3}px)`,
        background: `repeating-linear-gradient(90deg, ${PAPER2} 0 2px, #DDD6C8 2px 3px)`}} />
      {/* 顶 / 底 */}
      <div style={{...face, width: W - 6, height: T - 4, marginLeft: -(W - 6) / 2, marginTop: -(T - 4) / 2, transform: `rotateX(90deg) translateZ(${H / 2 - 3}px)`, background: `repeating-linear-gradient(0deg, ${PAPER2} 0 2px, #DDD6C8 2px 3px)`}} />
      <div style={{...face, width: W - 6, height: T - 4, marginLeft: -(W - 6) / 2, marginTop: -(T - 4) / 2, transform: `rotateX(-90deg) translateZ(${H / 2 - 3}px)`, background: '#D8D0C0'}} />
    </div>
  );
};

/** 把 Book 放进 3D 舞台（面朝镜头），附带地面影子 */
export const BookAt: React.FC<{x: number; y: number; h: number; rx: number; ry?: number; scale?: number; seal?: number; op?: number; glow?: number}> = ({x, y, h, rx, ry = 0, scale = 1, seal = 1, op = 1, glow = 0}) => {
  const sh = clamp(1 - h / 900);
  return (
    <>
      <Flat x={x} y={y} w={300 * scale} hgt={150 * scale} h={0.7}>
        <div style={{width: '100%', height: '100%', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(26,25,23,0.45), rgba(26,25,23,0))', opacity: op * (0.2 + 0.8 * sh), transform: `scale(${0.6 + 0.6 * sh})`}} />
      </Flat>
      <Stand x={x} y={y} h={h} rx={rx} w={10} hgt={10} style={{transformStyle: 'preserve-3d', opacity: op}}>
        <Book ry={ry} scale={scale} seal={seal} glow={glow} />
      </Stand>
    </>
  );
};

// ---------------- 朱砂笔划（划掉） ----------------
export const ZhuStrike: React.FC<{p: number; w: number; top?: string; thick?: number; img?: string; rot?: number}> = ({p, w, top = '50%', thick = 26, img = 'stroke1.png', rot = -3}) => {
  if (p <= 0) return null;
  const m = `url(${tex(img)})`;
  return (
    <div style={{position: 'absolute', left: -w * 0.04, top, width: w * 1.08, height: thick, marginTop: -thick / 2, transform: `rotate(${rot}deg)`, overflow: 'hidden', pointerEvents: 'none',
      clipPath: `inset(0 ${(1 - eout(clamp(p))) * 100}% 0 0)`}}>
      <div style={{width: '100%', height: '100%', background: ZHU, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}} />
    </div>
  );
};

/** 地面飞白笔触（墨线），p 0→1 从起笔刷到收笔 */
export const FloorStroke: React.FC<{x: number; y: number; len: number; th: number; rot?: number; p: number; img?: string; op?: number}> = ({x, y, len, th, rot = 0, p, img = 'stroke0.png', op = 0.92}) => {
  if (p <= 0) return null;
  return (
    <Flat x={x} y={y} w={len} hgt={th} rot={rot} h={0.9}>
      <div style={{width: '100%', height: '100%', clipPath: `inset(-10% ${(1 - clamp(p)) * 100}% -10% 0)`, opacity: op}}>
        <img src={tex(img)} style={{width: '100%', height: '100%', display: 'block'}} />
      </div>
    </Flat>
  );
};

export const muted = {WASH, INK2};
