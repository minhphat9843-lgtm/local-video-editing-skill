/** 全片公共件：3D 世界外壳、章节头、方块、光标、Bot 落地、粒子汇总 */
import React from 'react';
import {Stage, Flat, Stand, BotGround, clamp, lerp, eout, ein, rnd, noise1, sp, pop, FPS, SERIF, BRUSH, INK, INK2, WASH, MIST, ZHU, PAPER2} from '../style/kit';
import type {BotD, Cam} from '../style/kit';
import {BotsLayer} from '../style/fx';
import type {Drop} from '../style/Bots';
import {burstAt, DecalView, landDecals, InkWord, slam, tex} from './ink3d';
import type {Burst, Decal} from './ink3d';

export const shakeFrom = (s: number, hits: [number, number][]): [number, number] => {
  let x = 0, y = 0;
  for (const [t, a] of hits) {
    const df = (s - t) * FPS;
    if (df < 0 || df > 24) continue;
    const k = Math.exp(-df / 3.6);
    x += a * k * noise1(s * 42, t * 97); y += a * k * noise1(s * 42, t * 97 + 7);
  }
  return [x, y];
};
export const punch = (s: number, t: number, amp: number) => (s < t ? 0 : amp * (1 - Math.exp(-(s - t) * 22)) * Math.exp(-(s - t) * 3.2));
export const appear = (s: number, t: number, d = 0.35) => eout(clamp((s - t) / d));

/** 汇总一组墨滴发射器 → 3D 墨滴 + 落地墨点贴花 */
export const inkFx = (s: number, bursts: Burst[]) => {
  const drops: Drop[] = [];
  const lands: any[] = [];
  for (const b of bursts) burstAt(b, s, drops, lands);
  return {drops, dots: landDecals(lands)};
};

/** 3D 世界：宣纸地面 + 贴花 + 子元素 + three.js Bot/墨滴 */
export const World: React.FC<{s: number; cam: Cam; shake?: [number, number]; bots?: BotD[]; drops?: Drop[]; decals?: Decal[]; children?: React.ReactNode; dim?: number}> = ({s, cam, shake = [0, 0], bots = [], drops = [], decals = [], children}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <Stage cam={cam} shake={shake}>
      <Flat x={0} y={0} w={16000} hgt={12000} h={-1}>
        <div style={{width: '100%', height: '100%', backgroundImage: `url(${tex('paper.jpg')})`, backgroundSize: '1400px 788px',
          WebkitMaskImage: 'radial-gradient(closest-side, #000 40%, transparent 100%)', maskImage: 'radial-gradient(closest-side, #000 40%, transparent 100%)'}} />
      </Flat>
      {decals.map((d, k) => <DecalView key={`dc${k}`} d={d} s={s} />)}
      {bots.map((d) => <BotGround key={`bg${d.i}_${d.x | 0}`} d={d} />)}
      {children}
    </Stage>
    {(bots.length > 0 || drops.length > 0) && <BotsLayer cam={cam} shake={shake} bots={bots} drops={drops} />}
  </div>
);

/** Bot 从天而降、落地压扁；hops 为原地小跳时间 */
export const botDrop = (s: number, o: {i: number; x: number; y: number; at: number; size?: number; hops?: number[]; look?: number; label?: boolean; hopH?: number; badge?: boolean}): BotD | null => {
  const sl = slam(s, o.at, 0.26, 1100);
  if (!sl.vis) return null;
  let h = sl.h, sq = sl.sq;
  for (const t of o.hops ?? []) { const q = (s - t) / 0.4; if (q > 0 && q < 1) { h += (o.hopH ?? 110) * 4 * q * (1 - q); sq = 1.1; } }
  return {i: o.i, x: o.x, y: o.y, h, sq, size: o.size ?? 130, badge: o.badge ?? o.i === 0, look: o.look ?? Math.sin(s * 1.1 + o.i) * 0.35,
    blink: ((s * 0.7 + o.i * 0.31) % 1) > 0.95 ? 0.12 : 1, label: o.label === false ? 0 : clamp((s - o.at - 0.25) / 0.2)};
};

/** 章节头：朱砂序号 + 英文名逐词点亮 + 中文释义（立在纸面后方） */
export const ChapterHead: React.FC<{s: number; rx: number; num: string; words: [string, number][]; cn: string; cnAt: number; y?: number; out?: number; x?: number}> = ({s, rx, num, words, cn, cnAt, y = -430, out = 1e9, x = 0}) => {
  const a = appear(s, words[0][1] - 0.35, 0.4);
  if (a <= 0) return null;
  const o = clamp((s - out) / 0.35);
  return (
    <InkWord x={x} y={y} h={(1 - a) * 260 + 60 * o} rx={rx} w={2000} hgt={260} op={(1 - o) * clamp(a * 2)} shadow={0.45}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap'}}>
          <div style={{width: 104, height: 104, background: ZHU, color: PAPER2, fontFamily: BRUSH, fontSize: 74, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8,
            transform: `rotate(-6deg) scale(${pop(s, words[0][1] - 0.3)})`, filter: 'url(#sealRough)', boxShadow: '0 8px 0 #7E2412'}}>{num}</div>
          {words.map(([w, t], k) => {
            const on = clamp((s - t) / 0.18);
            return (
              <React.Fragment key={k}>
                {k > 0 && <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: MIST}}>-</span>}
                <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 104, lineHeight: 1, color: on > 0.5 ? INK : MIST, transform: `translateY(${(1 - eout(on)) * -24}px) scale(${1 + 0.12 * Math.exp(-(s - t) * 9) * (on > 0 ? 1 : 0)})`,
                  display: 'inline-block', textShadow: on > 0.5 ? '0 4px 0 #000' : 'none', transition: 'none'}}>{w}</span>
              </React.Fragment>
            );
          })}
        </div>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 46, color: INK2, letterSpacing: 6, opacity: appear(s, cnAt), whiteSpace: 'nowrap'}}>{cn}</div>
      </div>
    </InkWord>
  );
};

/** 实心 3D 方块（顶面 + 正面 + 侧面），放在 Stage 内 */
export const Cube: React.FC<{x: number; y: number; w: number; d: number; H: number; h?: number; top?: React.ReactNode; front?: React.ReactNode; tone?: 'paper' | 'ink' | 'zhu'; rot?: number; scale?: number; op?: number}> = ({x, y, w, d, H, h = 0, top, front, tone = 'paper', rot = 0, scale = 1, op = 1}) => {
  const C = tone === 'ink' ? ['#2A2826', '#141312', '#0B0B0A'] : tone === 'zhu' ? ['#CF4329', '#A52E18', '#80220F'] : [PAPER2, '#E6DFD1', '#D2C9B8'];
  const face: React.CSSProperties = {position: 'absolute', backfaceVisibility: 'hidden', overflow: 'hidden'};
  return (
    <Flat x={x} y={y} w={w} hgt={d} h={h} rot={rot} scale={scale} style={{opacity: op}}>
      {/* 地面投影 */}
      <div style={{position: 'absolute', inset: -30, borderRadius: 30, background: 'radial-gradient(closest-side, rgba(26,25,23,0.35), rgba(26,25,23,0))', transform: `translate(${14 + h * 0.1}px, ${-10 - h * 0.15}px)`, opacity: clamp(1 - h / 500)}} />
      {/* 正面（朝镜头） */}
      <div style={{...face, left: 0, top: d - H, width: w, height: H, transformOrigin: '50% 100%', transform: 'rotateX(-90deg)', background: C[1], borderRadius: 4, border: tone === 'paper' ? `2px solid ${INK}` : 'none', boxSizing: 'border-box'}}>
        <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{front}</div>
      </div>
      {/* 左右侧面 */}
      <div style={{...face, left: 0, top: 0, width: H, height: d, transformOrigin: '0 50%', transform: 'rotateY(-90deg)', background: C[2]}} />
      <div style={{...face, left: w - H, top: 0, width: H, height: d, transformOrigin: '100% 50%', transform: 'rotateY(90deg)', background: C[2]}} />
      {/* 顶面 */}
      <div style={{...face, inset: 0, transform: `translateZ(${H}px)`, background: C[0], borderRadius: 6, border: tone === 'paper' ? `2.5px solid ${INK}` : 'none', boxSizing: 'border-box',
        boxShadow: tone === 'paper' ? 'inset 0 -8px 0 rgba(0,0,0,0.05)' : 'inset 0 2px 0 rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{top}</div>
    </Flat>
  );
};

/** 立体光标“你” */
export const CursorMark: React.FC<{label?: string; color?: string; size?: number}> = ({label = '你', color = ZHU, size = 120}) => (
  <div style={{position: 'relative', width: size * 1.6, height: size * 1.3}}>
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: 'drop-shadow(0 10px 8px rgba(26,25,23,0.35))'}}>
      <path d="M8 4 L8 96 L32 74 L48 112 L66 104 L50 68 L84 68 Z" fill={color} stroke={PAPER2} strokeWidth={6} strokeLinejoin="round" />
    </svg>
    <div style={{position: 'absolute', left: size * 0.66, top: size * 0.86, padding: '4px 16px 6px', background: INK, color: PAPER2, fontFamily: BRUSH, fontSize: size * 0.42, borderRadius: 8, whiteSpace: 'nowrap'}}>{label}</div>
  </div>
);

/** 状态药丸（墨色系） */
export const Pill: React.FC<{text: string; on: number; zhu?: boolean; size?: number}> = ({text, on, zhu, size = 24}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: 8, padding: `${size * 0.25}px ${size * 0.7}px`, borderRadius: 999, whiteSpace: 'nowrap',
    background: on > 0.5 ? (zhu ? ZHU : INK) : 'transparent', color: on > 0.5 ? PAPER2 : WASH, border: `2px solid ${on > 0.5 ? (zhu ? ZHU : INK) : MIST}`,
    fontFamily: SERIF, fontWeight: 900, fontSize: size, transform: `scale(${1 + 0.15 * Math.exp(-Math.max(0, on - 0.5) * 30) * (on > 0.5 ? 1 : 0)})`}}>{text}</span>
);

/** 小勾选框 */
export const Tick: React.FC<{p: number; size?: number}> = ({p, size = 26}) => (
  <span style={{width: size, height: size, border: `2.5px solid ${p > 0 ? INK : MIST}`, borderRadius: 5, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
    {p > 0 && <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 20 20"><path d="M3 10 L8 15 L17 4" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" strokeDasharray={24} strokeDashoffset={24 * (1 - clamp(p))} /></svg>}
  </span>
);

/** 立在纸上的小印章（Stamp 的轻量版，可放进 Flat 里压在纸面） */
export const Seal: React.FC<{s: number; at: number; text: string; size?: number; color?: string; rot?: number}> = ({s, at, text, size = 40, color = ZHU, rot = -8}) => {
  if (s < at) return null;
  const f = (s - at) * FPS;
  const sc = f < 4 ? lerp(2.4, 1, ein(f / 4)) : 1 + 0.05 * Math.exp(-(f - 4) / 2) * Math.cos((f - 4) * 1.2);
  return (
    <div style={{display: 'inline-block', padding: `${size * 0.16}px ${size * 0.34}px ${size * 0.2}px`, background: color, color: PAPER2, fontFamily: BRUSH, fontSize: size, lineHeight: 1.05, whiteSpace: 'nowrap',
      borderRadius: 5, transform: `rotate(${rot}deg) scale(${sc})`, opacity: clamp(f / 2), filter: 'url(#sealRough)', boxShadow: `inset 0 0 0 ${size * 0.07}px ${color}, inset 0 0 0 ${size * 0.11}px ${PAPER2}`}}>{text}</div>
  );
};

export {rnd, sp, pop, lerp, clamp, eout, ein};
