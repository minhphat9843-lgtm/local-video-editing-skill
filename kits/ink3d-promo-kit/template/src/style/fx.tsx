import React from 'react';
import {Stage, Flat, BotLabel, toState, clamp, lerp, eout, ein, rnd, FPS, INK, ZHU, PAPER2} from './kit';
import type {BotD, Cam} from './kit';
import {InkBots} from './Bots';
import type {Drop} from './Bots';

/** 3D bots + their name tags, sharing the stage camera */
export const BotsLayer: React.FC<{cam: Cam; shake?: [number, number]; bots: BotD[]; drops?: Drop[]}> = ({cam, shake = [0, 0], bots, drops}) => (
  <>
    <InkBots cam={cam} shake={shake} bots={bots.map(toState)} drops={drops} />
    <Stage cam={cam} shake={shake}>
      {bots.map((d, k) => <BotLabel key={`${d.i}_${k}`} d={d} rx={cam.rx} />)}
    </Stage>
  </>
);

/** 落地墨点：ink pool + droplets on the floor (place inside Stage) */
export const LandSplash: React.FC<{x: number; y: number; dt: number; seed: number; size?: number}> = ({x, y, dt, seed, size = 140}) => {
  if (dt < 0 || dt > 2.5) return null;
  const g = eout(clamp(dt / 0.35));
  const fade = 1 - clamp((dt - 1.2) / 1.3);
  const W = size * 3.2;
  return (
    <Flat x={x} y={y} w={W} hgt={W} h={1.5}>
      <div style={{position: 'absolute', inset: 0, filter: 'url(#inkEdge)', opacity: fade}}>
        <div style={{position: 'absolute', left: '50%', top: '50%', width: size * 1.7, height: size * 1.1, marginLeft: -size * 0.85, marginTop: -size * 0.55, borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(26,25,23,0.42), rgba(26,25,23,0.16) 60%, rgba(26,25,23,0))', transform: `scale(${0.3 + 0.9 * g})`, opacity: lerp(0.9, 0.55, clamp(dt / 0.8))}} />
        {Array.from({length: 11}, (_, k) => {
          const a = rnd(seed * 31 + k) * Math.PI * 2;
          const r = (0.35 + 0.65 * rnd(seed * 17 + k * 3)) * size * 1.35 * eout(clamp(dt / 0.28));
          const sz = (4 + rnd(seed + k * 5) * 13) * (size / 140);
          return <div key={k} style={{position: 'absolute', left: '50%', top: '50%', width: sz, height: sz * (0.7 + rnd(k) * 0.5), borderRadius: '50%', background: INK, opacity: 0.85,
            transform: `translate(${Math.cos(a) * r - sz / 2}px, ${Math.sin(a) * r * 0.75 - sz / 2}px)`}} />;
        })}
      </div>
    </Flat>
  );
};

/** 聚墨：ink spiralling into the centre while charging (inside Stage) */
export const InkGather: React.FC<{c: number; s: number}> = ({c, s}) => {
  if (c <= 0) return null;
  return (
    <Flat x={0} y={70} w={1600} hgt={1000} h={2}>
      <div style={{position: 'absolute', inset: 0, filter: 'url(#inkEdge)'}}>
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 1000, height: 560, marginLeft: -500, marginTop: -280, borderRadius: '50%',
          background: `radial-gradient(closest-side, rgba(26,25,23,${0.55 * c}), rgba(26,25,23,${0.22 * c}) 55%, rgba(26,25,23,0))`, transform: `scale(${0.35 + 0.75 * c})`}} />
        {Array.from({length: 70}, (_, k) => {
          const ph = rnd(k * 7);
          const life = ((s * 0.9 + ph) % 1);
          const r = lerp(760, 60, ein(life)) * (0.8 + rnd(k * 3) * 0.4);
          const a = rnd(k * 11) * Math.PI * 2 + life * 3.2;
          const sz = (5 + rnd(k * 5) * 16) * (1 - life * 0.5);
          return <div key={k} style={{position: 'absolute', left: '50%', top: '50%', width: sz * 3, height: sz, borderRadius: sz, background: INK, opacity: c * clamp(life * 4) * 0.8,
            transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r * 0.6}px) rotate(${(a * 180) / Math.PI + 90}deg)`}} />;
        })}
      </div>
    </Flat>
  );
};

/** 地面墨环冲击波 (inside Stage) */
export const InkRing: React.FC<{dt: number}> = ({dt}) => {
  if (dt < 0 || dt > 1.4) return null;
  return (
    <>
      {[0, 0.12].map((dl, k) => {
        const q = clamp((dt - dl) / 1.1);
        if (q <= 0) return null;
        const R = 200 + 2600 * eout(q);
        return (
          <Flat key={k} x={0} y={60} w={R} hgt={R} h={3}>
            <div style={{width: '100%', height: '100%', borderRadius: '50%', filter: 'url(#inkEdge)', opacity: (1 - q) * (k ? 0.5 : 0.8),
              background: `radial-gradient(closest-side, rgba(26,25,23,0) ${lerp(40, 88, q)}%, rgba(26,25,23,0.75) ${lerp(70, 96, q)}%, rgba(26,25,23,0) 100%)`}} />
          </Flat>
        );
      })}
    </>
  );
};

/** 泼墨爆炸 — screen space, dt = seconds since drop */
export const InkBurst: React.FC<{dt: number}> = ({dt}) => {
  if (dt < 0 || dt > 2.4) return null;
  const f = dt * FPS;
  const flash = f < 1.5 ? 0.94 : 0.94 * Math.exp(-(f - 1.5) / 2.2);
  const cx = 960, cy = 620;
  const settle = clamp(1 - (dt - 1.2) / 1.1);
  const core = dt < 0.5 ? eout(clamp(dt / 0.12)) * (1 - clamp((dt - 0.12) / 0.38)) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}>
        <g filter="url(#inkEdge)" opacity={settle}>
          {/* central blast core */}
          {core > 0 && <ellipse cx={cx} cy={cy} rx={420 * core} ry={300 * core} fill={INK} opacity={0.9} />}
          {/* tendrils */}
          {Array.from({length: 30}, (_, k) => {
            const a = (k / 30) * Math.PI * 2 + rnd(k * 3) * 0.25;
            const L = (500 + rnd(k * 7) * 900) * eout(clamp(dt / (0.22 + rnd(k) * 0.15)));
            const r0 = 120;
            const w = 10 + rnd(k * 9) * 34;
            const ca = Math.cos(a), sa = Math.sin(a) * 0.78;
            const px = -sa, py = ca;
            const x0 = cx + ca * r0, y0 = cy + sa * r0, x1 = cx + ca * (r0 + L), y1 = cy + sa * (r0 + L);
            const d = `M ${x0 + px * w} ${y0 + py * w} Q ${(x0 + x1) / 2 + px * w * 0.6} ${(y0 + y1) / 2 + py * w * 0.6} ${x1} ${y1} Q ${(x0 + x1) / 2 - px * w * 0.6} ${(y0 + y1) / 2 - py * w * 0.6} ${x0 - px * w} ${y0 - py * w} Z`;
            return (
              <g key={k}>
                <path d={d} fill={INK} opacity={0.88} />
                <circle cx={x1} cy={y1} r={w * 0.55} fill={INK} />
              </g>
            );
          })}
          {/* droplets */}
          {Array.from({length: 150}, (_, k) => {
            const a = rnd(k * 3 + 1) * Math.PI * 2;
            const v = 700 + 2000 * rnd(k * 5 + 2);
            const drag = 3.2;
            const tr = (1 - Math.exp(-drag * dt)) / drag;
            const x = cx + Math.cos(a) * v * tr;
            const y = cy + Math.sin(a) * v * 0.75 * tr + 160 * dt * dt;
            const sz = 3 + 20 * Math.pow(rnd(k * 7 + 3), 2);
            const isZhu = k % 23 === 0;
            return <circle key={k} cx={x} cy={y} r={sz} fill={isZhu ? ZHU : INK} opacity={0.9} />;
          })}
        </g>
      </svg>
      {flash > 0.01 && (
        <div style={{position: 'absolute', inset: 0, background: INK, opacity: flash, pointerEvents: 'none'}}>
          {/* paper-white crack at the very centre for the hit frame */}
          {f < 3 && <div style={{position: 'absolute', left: cx - 600, top: cy - 30, width: 1200, height: 60, borderRadius: '50%', background: `radial-gradient(closest-side, ${PAPER2}, rgba(250,247,240,0))`, opacity: 1 - f / 3}} />}
        </div>
      )}
    </>
  );
};

/** 笔刷揭字 mask */
export const brushMask = (p: number, soft = 10): React.CSSProperties => {
  const x = lerp(-soft, 100 + soft, clamp(p));
  const m = `linear-gradient(100deg, #000 ${x - soft}%, rgba(0,0,0,0.6) ${x - soft * 0.4}%, transparent ${x}%)`;
  return {maskImage: m, WebkitMaskImage: m};
};

/** 墨染转场 overlay — p in [0,1]: 0..0.5 ink floods in, 0.5..1 ink recedes from centre */
export const InkWipe: React.FC<{p: number; dir: number; id: string}> = ({p, dir, id}) => {
  if (p <= 0 || p >= 1) return null;
  const inP = clamp(p / 0.45);
  const outP = clamp((p - 0.55) / 0.45);
  const ox = dir > 0 ? 1700 : 220;
  const R = 2300 * ein(inP);
  const H = 2300 * eout(outP);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <defs>
        <mask id={`wm${id}`}>
          <rect width={1920} height={1080} fill="#000" />
          <circle cx={ox} cy={540} r={R} fill="#fff" filter="url(#inkEdge)" />
          {outP > 0 && <circle cx={960} cy={540} r={H} fill="#000" filter="url(#inkEdge)" />}
        </mask>
      </defs>
      <rect width={1920} height={1080} fill={INK} mask={`url(#wm${id})`} />
      {/* bleed droplets near the edge */}
      <g filter="url(#inkEdge)" opacity={1 - outP}>
        {Array.from({length: 24}, (_, k) => {
          const a = rnd(k * 13) * Math.PI * 2;
          const rr = R + 40 + rnd(k * 5) * 160;
          const sz = 6 + rnd(k * 3) * 20;
          return <circle key={k} cx={ox + Math.cos(a) * rr} cy={540 + Math.sin(a) * rr} r={sz} fill={INK} />;
        })}
      </g>
    </svg>
  );
};
