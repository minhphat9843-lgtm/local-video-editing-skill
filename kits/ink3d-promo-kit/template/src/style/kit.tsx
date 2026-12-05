import React from 'react';
import {spring} from 'remotion';
import type {BotState, Glaze, Shape} from './Bots';

export const FPS = 30;
export const SERIF = '"InkSerif", "Noto Serif CJK SC", "Songti SC", serif';
export const BRUSH = '"InkBrush", "InkSerif", "Noto Serif CJK SC", serif';
export const MONO = '"InkSerif", "Noto Serif CJK SC", serif';
// 墨色体系
export const PAPER = '#F2EDE2';
export const PAPER2 = '#FAF7F0';
export const INK = '#1A1917';
export const INK2 = '#45423E';
export const WASH = '#8C877F';
export const MIST = '#CFC8BA';
export const ZHU = '#C23A22';
// legacy aliases used by scenes
export const SANS = SERIF;
export const CJK = SERIF;
export const ORANGE = ZHU;

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eout = (t: number) => 1 - Math.pow(1 - t, 3);
export const ein = (t: number) => t * t * t;
export const rnd = (seed: number) => {
  let t = seed + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const noise1 = (x: number, seed: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const a = rnd(i * 13 + seed) * 2 - 1;
  const b = rnd((i + 1) * 13 + seed) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};
export const sp = (s: number, at: number, cfg: any = {damping: 12, stiffness: 140, mass: 0.7}) =>
  s < at ? 0 : spring({frame: (s - at) * FPS, fps: FPS, config: cfg});
export const pop = (s: number, at: number) => sp(s, at, {damping: 9, stiffness: 180, mass: 0.55});

export type Cam = {rx: number; rz: number; z: number; x: number; y: number};
export const camAt = (s: number, keys: [number, number, number, number, number, number][]): Cam => {
  if (s <= keys[0][0]) {
    const k = keys[0];
    return {rx: k[1], rz: k[2], z: k[3], x: k[4], y: k[5]};
  }
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (s <= b[0]) {
      const t = eio((s - a[0]) / (b[0] - a[0]));
      return {rx: lerp(a[1], b[1], t), rz: lerp(a[2], b[2], t), z: lerp(a[3], b[3], t), x: lerp(a[4], b[4], t), y: lerp(a[5], b[5], t)};
    }
  }
  const k = keys[keys.length - 1];
  return {rx: k[1], rz: k[2], z: k[3], x: k[4], y: k[5]};
};

export const Stage: React.FC<{cam: Cam; shake?: [number, number]; children: React.ReactNode}> = ({cam, shake = [0, 0], children}) => (
  <div style={{position: 'absolute', inset: 0, perspective: '1700px', perspectiveOrigin: '50% 38%', overflow: 'hidden', pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 960 + shake[0], top: 560 + shake[1], width: 0, height: 0, transformStyle: 'preserve-3d',
      transform: `translateZ(${cam.z}px) rotateX(${cam.rx}deg) rotateZ(${cam.rz}deg) translate(${-cam.x}px, ${-cam.y}px)`}}>
      {children}
    </div>
  </div>
);

export const Flat: React.FC<{x: number; y: number; h?: number; rot?: number; scale?: number; w: number; hgt: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, h = 0, rot = 0, scale = 1, w, hgt, children, style}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - hgt / 2, width: w, height: hgt, transformStyle: 'preserve-3d', transform: `translateZ(${h}px) rotateZ(${rot}deg) scale(${scale})`, ...style}}>
    {children}
  </div>
);

export const Stand: React.FC<{x: number; y: number; h?: number; rx: number; w: number; hgt: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, h = 0, rx, w, hgt, children, style}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - hgt, width: w, height: hgt, transformOrigin: '50% 100%', transform: `translateZ(${h}px) rotateX(${-rx}deg)`, ...style}}>
    {children}
  </div>
);

// ---------------- 全局滤镜（墨边 / 粗糙印泥） ----------------
export const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id="inkEdge" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={26} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="inkEdgeFine" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves={2} seed={3} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="sealRough" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={11} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  7 0 0 0 -2.1" result="holes" />
        <feComposite in="SourceGraphic" in2="holes" operator="in" result="eaten" />
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={5} result="n2" />
        <feDisplacementMap in="eaten" in2="n2" scale={5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

// ---------------- 宣纸 + 远山背景 ----------------
const MOUNT = (seed: number, base: number, amp: number) => {
  let d = `M -200 1200 L -200 ${base}`;
  for (let x = -200; x <= 2200; x += 40) {
    const y = base - amp * (0.55 * (noise1(x / 420, seed) + 1) / 2 + 0.3 * (noise1(x / 150, seed + 9) + 1) / 2 + 0.15 * (noise1(x / 50, seed + 4) + 1) / 2);
    d += ` L ${x} ${y.toFixed(1)}`;
  }
  return d + ' L 2200 1200 Z';
};
const M1 = MOUNT(1, 520, 300);
const M2 = MOUNT(2, 560, 200);
const M3 = MOUNT(3, 600, 120);

export const Paper: React.FC<{s: number; mount?: number}> = ({s, mount = 1}) => (
  <div style={{position: 'absolute', inset: 0, background: PAPER, overflow: 'hidden'}}>
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="mFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A3833" stopOpacity="1" />
          <stop offset="0.6" stopColor="#3A3833" stopOpacity="0.15" />
          <stop offset="1" stopColor="#3A3833" stopOpacity="0" />
        </linearGradient>
        <filter id="mBlur"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="mBlur2"><feGaussianBlur stdDeviation="12" /></filter>
        <filter id="fiber" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves={3} seed={4} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0.9 -0.35" />
        </filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={8} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.27  0 0 0 0 0.22  0 0 0 0.7 -0.28" />
        </filter>
      </defs>
      <g opacity={mount} transform={`translate(${-s * 6} ${-40})`}>
        <path d={M1} fill="url(#mFade)" opacity={0.13} filter="url(#mBlur2)" transform="translate(0 -60)" />
        <path d={M2} fill="url(#mFade)" opacity={0.2} filter="url(#mBlur)" transform={`translate(${s * 3} -10)`} />
        <path d={M3} fill="url(#mFade)" opacity={0.26} filter="url(#mBlur)" transform={`translate(${s * 7} 30)`} />
      </g>
      <rect width={1920} height={1080} filter="url(#fiber)" opacity={0.22} />
      <rect width={1920} height={1080} filter="url(#grain)" opacity={0.3} />
    </svg>
  </div>
);

export const Vignette: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 78% 72% at 50% 46%, transparent 58%, rgba(40,34,26,0.20) 100%)'}} />
);

// ---------------- Bots ----------------
const CYC: Glaze[] = ['porcelain', 'zhu', 'porcelain', 'black'];
const SH: {role: string; shape: Shape}[] = [
  {role: '首席执行官', shape: 'blob'}, {role: '情报官', shape: 'clover'}, {role: '创意官', shape: 'drop'}, {role: '生产官', shape: 'squircle'},
  {role: '审核官', shape: 'pill'}, {role: '督查官', shape: 'tri'}, {role: '写作官', shape: 'apple'}, {role: '技术官', shape: 'squircle'},
  {role: '学习官', shape: 'blob'}, {role: '法商官', shape: 'tri'}, {role: '生活官', shape: 'clover'}, {role: '美术编辑', shape: 'drop'},
  {role: '实施工程师', shape: 'pill'}, {role: '网络工程师', shape: 'apple'},
];
export const ROSTER: {role: string; shape: Shape; glaze: Glaze}[] = SH.map((r, k) => ({...r, glaze: k === 0 ? 'black' : CYC[k % 4]}));
const GL: Record<Glaze, [string, string, string]> = {
  black: ['#8C8782', '#272523', '#040404'],
  wash: ['#E4E1DA', '#99958D', '#2B2A28'],
  porcelain: ['#FFFFFF', '#F4EFE5', '#B4AA9A'],
  zhu: ['#F58A6E', '#C6341E', '#5E150A'],
};

const shapeEl = (shape: Shape, fill: string) => {
  switch (shape) {
    case 'blob': return <circle cx={50} cy={52} r={44} fill={fill} />;
    case 'clover': return <g fill={fill}><circle cx={50} cy={24} r={22} /><circle cx={76} cy={50} r={22} /><circle cx={50} cy={76} r={22} /><circle cx={24} cy={50} r={22} /><circle cx={50} cy={50} r={26} /></g>;
    case 'tri': return <path d="M50 8 Q58 8 63 17 L94 76 Q98 90 84 91 L16 91 Q2 90 6 76 L37 17 Q42 8 50 8Z" fill={fill} />;
    case 'drop': return <path d="M14 12 Q20 4 32 9 L88 41 Q99 50 88 59 L32 91 Q20 96 14 88 Q6 50 14 12Z" fill={fill} />;
    case 'squircle': return <rect x={9} y={9} width={82} height={82} rx={28} fill={fill} transform="rotate(-10 50 50)" />;
    case 'pill': return <ellipse cx={50} cy={52} rx={47} ry={37} fill={fill} />;
    case 'apple': return <circle cx={50} cy={56} r={40} fill={fill} />;
  }
};

/** small avatar (sidebar / chat) — glazed ink look */
export const BotSvg: React.FC<{i: number; size: number; blink?: number; look?: number; badge?: boolean; id: string}> = ({i, size, blink = 1, look = 0, badge, id}) => {
  const r = ROSTER[i % ROSTER.length];
  const [hi, base, dark] = GL[r.glaze];
  const gid = `g_${id}`;
  const eye = r.glaze === 'porcelain' ? '#111' : '#F8F5EE';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', display: 'block'}}>
      <defs>
        <radialGradient id={gid} cx="36%" cy="26%" r="82%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="50%" stopColor={base} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`${gid}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stopColor="#111" stopOpacity={0} />
          <stop offset="1" stopColor="#111" stopOpacity={r.glaze === 'black' ? 0 : r.glaze === 'zhu' ? 0.35 : 0.22} />
        </linearGradient>
      </defs>
      {shapeEl(r.shape, `url(#${gid})`)}
      {shapeEl(r.shape, `url(#${gid}b)`)}
      <ellipse cx={36} cy={25} rx={13} ry={6} fill="#fff" opacity={r.glaze === 'porcelain' ? 0.9 : 0.6} transform="rotate(-25 36 25)" />
      <circle cx={30} cy={22} r={3.2} fill="#fff" opacity={0.9} />
      <g opacity={r.glaze === 'black' ? 0.8 : 0.5}>
        <ellipse cx={38 + look * 4} cy={56} rx={8} ry={4.5} fill={r.glaze === 'zhu' ? '#FFC2AE' : '#E25A40'} />
        <ellipse cx={80 + look * 4} cy={52} rx={8} ry={4.5} fill={r.glaze === 'zhu' ? '#FFC2AE' : '#E25A40'} />
      </g>
      <g transform={`translate(${look * 4} 0)`}>
        <rect x={45} y={30} width={8} height={20 * blink} rx={4} fill={eye} transform="rotate(-16 49 40)" />
        <rect x={60} y={28} width={8} height={20 * blink} rx={4} fill={eye} transform="rotate(-16 64 38)" />
      </g>
      {badge && <rect x={70} y={70} width={22} height={22} rx={4} fill={ZHU} stroke={PAPER2} strokeWidth={3} />}
    </svg>
  );
};

/** bot description used by scenes → becomes 3D BotState */
export type BotD = {i: number; x: number; y: number; h?: number; size?: number; sq?: number; rot?: number; blink?: number; look?: number; badge?: boolean; label?: number; spin?: number};
export const toState = (d: BotD): BotState => ({
  i: d.i, shape: ROSTER[d.i].shape, glaze: ROSTER[d.i].glaze, x: d.x, y: d.y, h: d.h ?? 0, size: d.size ?? 140, sq: d.sq ?? 1, rot: d.rot ?? 0,
  blink: d.blink ?? 1, look: d.look ?? 0, badge: d.badge, spin: d.spin,
});

/** 落地墨晕: soft ink pool on the floor under a bot */
export const BotGround: React.FC<{d: BotD}> = ({d}) => {
  const size = d.size ?? 140;
  const sh = clamp(1 - (d.h ?? 0) / 700);
  return (
    <Flat x={d.x} y={d.y + 4} w={size * 1.5} hgt={size * 0.7} h={1}>
      <div style={{width: '100%', height: '100%', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(26,25,23,0.30), rgba(26,25,23,0.12) 55%, rgba(26,25,23,0))',
        transform: `scale(${0.55 + 0.45 * sh})`, opacity: 0.25 + 0.75 * sh, filter: 'url(#inkEdgeFine)'}} />
    </Flat>
  );
};

/** role name tag (CSS layer above 3D) */
export const BotLabel: React.FC<{d: BotD; rx: number}> = ({d, rx}) => {
  const size = d.size ?? 140;
  const l = d.label ?? 0;
  if (l < 0.01) return null;
  return (
    <Stand x={d.x} y={d.y} rx={rx} w={size} hgt={size}>
      <div style={{position: 'absolute', left: '50%', top: size + 14, transform: `translateX(-50%) scale(${l})`, transformOrigin: '50% 0', whiteSpace: 'nowrap', padding: '4px 14px 5px',
        background: 'rgba(250,247,240,0.92)', border: `1.5px solid ${INK}`, borderRadius: 4, fontFamily: SERIF, fontWeight: 900, fontSize: 20, color: INK, display: 'flex', alignItems: 'center', gap: 8}}>
        <span style={{width: 8, height: 8, background: ZHU, display: 'inline-block'}} />{ROSTER[d.i].role}
      </div>
    </Stand>
  );
};

// ---------------- UI（宣纸窗口） ----------------
export const Win: React.FC<{w: number; h: number; title?: string; dark?: boolean; children?: React.ReactNode}> = ({w, h, title, children}) => (
  <div style={{width: w, height: h, borderRadius: 14, background: PAPER2, border: `2px solid rgba(26,25,23,0.78)`,
    boxShadow: '0 40px 70px rgba(40,34,26,0.22), 0 6px 14px rgba(40,34,26,0.12)', overflow: 'hidden', position: 'relative'}}>
    <div style={{height: 52, display: 'flex', alignItems: 'center', padding: '0 22px', gap: 10, borderBottom: '1.5px solid rgba(26,25,23,0.35)', background: '#F4EFE4'}}>
      {[INK, WASH, MIST].map((c) => <div key={c} style={{width: 14, height: 14, borderRadius: 99, background: c}} />)}
      {title && <div style={{flex: 1, textAlign: 'center', marginRight: 70, fontFamily: SERIF, fontSize: 19, fontWeight: 700, color: INK2, whiteSpace: 'nowrap', letterSpacing: 1}}>{title}</div>}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 52, bottom: 0}}>{children}</div>
  </div>
);

export const Bubble: React.FC<{i: number; text: React.ReactNode; s: number; at: number; id: string; tint?: string; max?: number}> = ({i, text, s, at, id, tint, max = 560}) => {
  const p = pop(s, at);
  if (s < at) return null;
  return (
    <div style={{display: 'flex', alignItems: 'flex-start', gap: 16, transformOrigin: '0 50%', transform: `translateY(${(1 - p) * 30}px) scale(${0.6 + 0.4 * p})`, opacity: clamp(p * 2), marginBottom: 18}}>
      <BotSvg i={i} size={54} id={id} badge={i === 0} />
      <div>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 17, color: WASH, marginBottom: 6, whiteSpace: 'nowrap'}}>{ROSTER[i].role}</div>
        <div style={{maxWidth: max, padding: '13px 22px', borderRadius: '4px 18px 18px 18px', background: tint ?? '#ECE6DA', fontFamily: SERIF, fontSize: 27, fontWeight: 900, color: INK, whiteSpace: 'nowrap'}}>{text}</div>
      </div>
    </div>
  );
};

export const Sidebar: React.FC<{rows: number[]; active?: number; s: number}> = ({rows, active, s}) => (
  <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 290, background: '#EEE8DC', borderRight: '1.5px solid rgba(26,25,23,0.18)', padding: '22px 16px'}}>
    <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 16, color: WASH, margin: '0 0 12px 10px', letterSpacing: 4}}>团队</div>
    {rows.map((i, k) => (
      <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '9px 12px', borderRadius: 10, marginBottom: 6, background: active === i ? 'rgba(26,25,23,0.08)' : 'transparent',
        borderLeft: active === i ? `4px solid ${ZHU}` : '4px solid transparent'}}>
        <BotSvg i={i} size={44} id={`sb${i}_${k}`} badge={i === 0} blink={((s * 0.8 + k * 0.31) % 1) > 0.95 ? 0.15 : 1} />
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 21, color: INK, whiteSpace: 'nowrap'}}>{ROSTER[i].role}</div>
      </div>
    ))}
  </div>
);

/** 朱砂印章 */
export const Stamp: React.FC<{s: number; at: number; text: string; color?: string}> = ({s, at, text, color = ZHU}) => {
  if (s < at) return null;
  const f = (s - at) * FPS;
  const scale = f < 4 ? lerp(2.6, 1, ein(f / 4)) : 1 + 0.06 * Math.exp(-(f - 4) / 2) * Math.cos((f - 4) * 1.2);
  return (
    <div style={{position: 'relative', transform: `rotate(-8deg) scale(${scale})`, opacity: clamp(f / 2)}}>
      {/* ink spatter ring on impact */}
      {f < 18 && Array.from({length: 14}, (_, k) => {
        const a = (k / 14) * Math.PI * 2 + rnd(k) * 0.4;
        const r = 90 + 120 * eout(clamp(f / 10)) * (0.6 + rnd(k * 3) * 0.6);
        const sz = 6 + rnd(k * 7) * 12;
        return <div key={k} style={{position: 'absolute', left: '50%', top: '50%', width: sz, height: sz, borderRadius: '50%', background: color, opacity: clamp(1 - f / 18) * 0.85,
          transform: `translate(${Math.cos(a) * r - sz / 2}px, ${Math.sin(a) * r * 0.6 - sz / 2}px)`}} />;
      })}
      <div style={{padding: '10px 22px 12px', background: color, color: PAPER2, fontFamily: BRUSH, fontSize: 64, lineHeight: 1.05, letterSpacing: 4, whiteSpace: 'nowrap', borderRadius: 6,
        boxShadow: `inset 0 0 0 5px ${color}, inset 0 0 0 8px ${PAPER2}`, filter: 'url(#sealRough)'}}>
        {text}
      </div>
    </div>
  );
};

export const typed = (str: string, s: number, at: number, cps = 18) => {
  const n = Math.floor(clamp((s - at) * cps, 0, str.length));
  return str.slice(0, n);
};

/** 屏幕标题：印章序号 + 宋体大字 + 笔刷底 */
export const Headline: React.FC<{s: number; at: number; out?: number; num?: string; children: React.ReactNode; top?: number}> = ({s, at, out = 999, num, children, top = 70}) => {
  if (s < at || s > out + 0.3) return null;
  const p = pop(s, at);
  const o = clamp((s - out) / 0.25);
  const brush = eout(clamp((s - at) / 0.35));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', alignItems: 'center',
      transform: `translateY(${(1 - p) * -30 - o * 40}px)`, opacity: clamp(p * 2) * (1 - o)}}>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 24, padding: '12px 44px 16px 22px'}}>
        <svg width={1000} height={130} viewBox="0 0 1000 130" preserveAspectRatio="none" style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible'}}>
          <defs>
            <clipPath id={`hl${at}`}><rect x={0} y={-20} width={1000 * brush} height={170} /></clipPath>
          </defs>
          <path clipPath={`url(#hl${at})`} filter="url(#inkEdgeFine)" d="M8 30 Q 260 6 520 18 T 992 22 L 996 104 Q 760 128 480 116 T 4 112 Z" fill={PAPER2} opacity={0.94} />
          <path clipPath={`url(#hl${at})`} filter="url(#inkEdgeFine)" d="M30 118 Q 300 104 560 112 T 980 108 L 978 116 Q 700 126 420 122 T 26 126 Z" fill={INK} opacity={0.85} />
        </svg>
        {num && (
          <div style={{position: 'relative', width: 76, height: 76, background: ZHU, color: PAPER2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BRUSH, fontSize: 52,
            borderRadius: 6, transform: `rotate(-6deg) scale(${0.6 + 0.4 * p})`, filter: 'url(#sealRough)'}}>{['', '壹', '贰', '叁', '肆'][+num] ?? num}</div>
        )}
        <div style={{position: 'relative', fontFamily: SERIF, fontWeight: 900, fontSize: 64, color: INK, letterSpacing: 3, whiteSpace: 'nowrap'}}>{children}</div>
      </div>
    </div>
  );
};
