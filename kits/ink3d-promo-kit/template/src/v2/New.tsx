/**
 * 派收核判版新增场景（时间 = 新配音全片秒，见 docs/vo_pskp_word_timings.txt）
 * Hook17   0–3.45     手底下，有十七个 AI
 * PSKP     24.6–31.2  四支技能，说白了就四个字：派、收、核、判
 * Hi0      97.2–102   这套设计里，还藏着三个极硬的工程亮点
 * Hi1      102–119    一是权限防呆
 * Hi2      119–131    二是上下文隔离与降噪
 * Hi3      131–146.6  三是三权分立式的质量护栏
 */
import React from 'react';
import {Flat, Stand, Win, camAt, clamp, lerp, eout, ein, eio, pop, SERIF, BRUSH, INK, INK2, WASH, MIST, ZHU, PAPER2} from '../style/kit';
import type {BotD, Cam} from '../style/kit';
import {InkRing} from '../style/fx';
import {InkWord, slam, BookAt, FloorStroke, ZhuStrike, tex} from '../final/ink3d';
import type {Burst, Decal} from '../final/ink3d';
import {World, ChapterHead, Cube, CursorMark, Pill, Tick, Seal, shakeFrom, punch, appear, inkFx, botDrop} from '../final/common';

// ---------------- 小工具 ----------------
/** 悬在后方的一行字：at 落下出现，out 升起消失 */
const Line: React.FC<{s: number; cam: Cam; at: number; out?: number; x?: number; y?: number; w?: number; hgt?: number; children: React.ReactNode}> = ({s, cam, at, out = 1e9, x = 0, y = -330, w = 1900, hgt = 160, children}) => {
  const a = appear(s, at, 0.3);
  const o = clamp((s - out) / 0.3);
  if (a <= 0 || o >= 1) return null;
  return (
    <InkWord x={x} y={y} h={30 + (1 - a) * 220 + 200 * o} rx={cam.rx} w={w} hgt={hgt} op={a * (1 - o)}>
      <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000', display: 'flex', alignItems: 'flex-end', gap: 18}}>{children}</div>
    </InkWord>
  );
};
const Z: React.FC<{children: React.ReactNode; brush?: boolean; size?: number}> = ({children, brush, size}) => (
  <span style={{color: ZHU, textShadow: '0 4px 0 #7E2412', fontFamily: brush ? BRUSH : undefined, fontSize: size}}>{children}</span>
);
/** 一记砸字（书法），落地压扁回弹 */
const SlamWord: React.FC<{s: number; cam: Cam; at: number; x: number; y: number; text: string; size?: number; zhu?: boolean; out?: number; w?: number}> = ({s, cam, at, x, y, text, size = 200, zhu, out = 1e9, w = 900}) => {
  const sl = slam(s, at, 0.15, 900);
  const o = clamp((s - out) / 0.3);
  if (!sl.vis || o >= 1) return null;
  return (
    <InkWord x={x} y={y} h={sl.h + 180 * o} rx={cam.rx} w={w} hgt={size * 1.25} op={1 - o}>
      <div style={{fontFamily: BRUSH, fontSize: size, lineHeight: 1, color: zhu ? ZHU : INK, whiteSpace: 'nowrap', transform: `scaleY(${sl.sq}) scaleX(${2 - sl.sq})`, transformOrigin: '50% 100%', textShadow: zhu ? '0 5px 0 #7E2412' : '0 5px 0 #000'}}>{text}</div>
    </InkWord>
  );
};
/** 纸片卡（平放在地上） */
const Card: React.FC<{w?: number; h?: number; dark?: boolean; title: React.ReactNode; lines?: number; children?: React.ReactNode}> = ({w = 230, h = 140, dark, title, lines = 2, children}) => (
  <div style={{width: w, height: h, background: dark ? INK : PAPER2, color: dark ? PAPER2 : INK, border: dark ? 'none' : `2.5px solid ${INK}`, borderRadius: 8, padding: '14px 18px', boxSizing: 'border-box', boxShadow: '0 10px 16px rgba(40,34,26,0.28)', position: 'relative'}}>
    <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap'}}><span style={{width: 10, height: 10, background: ZHU}} />{title}</div>
    {Array.from({length: lines}, (_, j) => <div key={j} style={{height: 9, width: `${[82, 58, 70][j % 3]}%`, background: dark ? 'rgba(250,247,240,0.3)' : MIST, borderRadius: 5, marginTop: 13}} />)}
    {children}
  </div>
);
const hop = (s: number, at: number, hh = 110, dur = 0.38) => { const q = (s - at) / dur; return q > 0 && q < 1 ? hh * 4 * q * (1 - q) : 0; };

// ====================== Hook17：手底下，有十七个 AI ======================
const HK = {shou: 0.48, dixia: 0.72, you: 1.6, n17: 2.04, ai: 2.4, end: 3.45};
const HROW: {x: number; y: number}[] = [];
[[5, -40], [6, 170], [6, 380]].forEach(([n, y], r) => { for (let k = 0; k < n; k++) HROW.push({x: (k - (n - 1) / 2) * 235, y}); });
const HI = [0, 1, 4, 5, 6, 2, 3, 7, 8, 9, 10, 11, 12, 13, 1, 4, 6];
export const Hook17: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[0, 30, -6, 420, 0, 320], [1.0, 40, -3, 140, 0, 220], [2.0, 50, 0, -180, 0, 90], [2.9, 49, 2, -110, 0, 60], [3.45, 42, 1, 220, 0, 140]]);
  cam = {...cam, z: cam.z + punch(s, HK.n17, 140)};
  const order = HROW.map((p, k) => ({k, d: Math.hypot(p.x, (p.y - 170) * 1.4)})).sort((a, b) => a.d - b.d);
  const at = (k: number) => 0.22 + order.findIndex((o) => o.k === k) * 0.075;
  const shake = shakeFrom(s, [[HK.dixia, 10], [HK.n17, 40], [HK.ai, 10]]);
  const bots: BotD[] = [];
  HROW.forEach((p, k) => {
    const b = botDrop(s, {i: HI[k], x: p.x, y: p.y, at: at(k), size: k === 0 ? 150 : 118, label: false, badge: k === 0, hops: [HK.n17 + 0.05 + (k % 5) * 0.03], hopH: 90, look: Math.sin(s * 1.2 + k) * 0.35});
    if (b) bots.push(b);
  });
  const fx = inkFx(s, [...HROW.map((p, k) => ({t: at(k), x: p.x, y: p.y, n: 8, seed: 1000 + k, speed: 420, up: 220, size: 5, dots: k % 3 === 0} as Burst)),
    {t: HK.n17, x: 0, y: -330, n: 90, seed: 1050, speed: 1300, up: 650, size: 10, zhu: 0.25}]);
  const decals: Decal[] = [{x: 0, y: -300, t: HK.n17, size: 1300, img: 'splash1.png', rot: -14, grow: 0.16, op: 0.75}, ...fx.dots];
  // 「手」：一只朱砂光标从上方压下来，十七个 AI 落在它底下
  const hand = appear(s, -0.1, 0.35);
  const n17 = slam(s, HK.n17, 0.14, 900);
  return (
    <World s={s} cam={cam} shake={shake} bots={bots} drops={fx.drops} decals={decals}>
      {hand > 0 && (
        <Stand x={-40} y={120} h={lerp(560, 330, eout(hand)) + 10 * Math.sin(s * 2.4) - 40 * Math.exp(-Math.max(0, s - HK.dixia) * 6) * (s > HK.dixia ? 1 : 0)} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -30, bottom: 0, opacity: hand * (1 - clamp((s - HK.n17 + 0.2) / 0.25))}}><CursorMark label="我" size={140} /></div>
        </Stand>
      )}
      {n17.vis && (
        <InkWord x={0} y={-330} h={n17.h} rx={cam.rx} w={1400} hgt={330} shadow={0.6}>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 30, whiteSpace: 'nowrap', transform: `scaleY(${n17.sq}) scaleX(${2 - n17.sq})`, transformOrigin: '50% 100%'}}>
            <span style={{fontFamily: BRUSH, fontSize: 300, lineHeight: 0.9, color: ZHU, textShadow: '0 6px 0 #7E2412'}}>十七</span>
            <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 150, lineHeight: 1, color: INK, textShadow: '0 5px 0 #000', marginBottom: 14, opacity: appear(s, HK.ai - 0.1, 0.15)}}>个 AI</span>
          </div>
        </InkWord>
      )}
    </World>
  );
};

// ====================== PSKP：四支技能 → 派、收、核、判 ======================
const PK = {a: 24.6, si: 25.8, jineng: 26.32, shuo: 27.32, zi: 27.96, chars: [29.28, 29.92, 30.44, 30.8], end: 31.2};
const PX = [-600, -200, 200, 600];
export const PSKP: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[24.6, 44, -3, -20, 0, 120], [26.2, 45, -1, 40, 0, 120], [27.9, 48, 0, -60, 0, 40], [29.1, 47, 0, -140, 0, -40], [31.2, 46, 2, -60, 0, -60]]);
  cam = {...cam, z: cam.z + PK.chars.reduce((a, t, k) => a + punch(s, t, k === 3 ? 150 : 90), 0) + punch(s, PK.si, 50)};
  cam = {...cam, rz: cam.rz + punch(s, PK.chars[0], 2) - punch(s, PK.chars[1], 2) + punch(s, PK.chars[2], 2) - punch(s, PK.chars[3], 2.6)};
  const shake = shakeFrom(s, [...[0, 1, 2, 3].map((k) => [PK.si + k * 0.12 + 0.3, 6] as [number, number]), ...PK.chars.map((t, k) => [t, k === 3 ? 34 : 22] as [number, number])]);
  const bursts: Burst[] = PK.chars.map((t, k) => ({t, x: PX[k], y: -120, n: 46, seed: 1100 + k, speed: 1000, up: 600, size: 9, zhu: k === 3 ? 0.5 : 0.04} as Burst));
  bursts.push(...[0, 1, 2, 3].map((k) => ({t: PK.zi + 0.9 + k * 0.08, x: PX[k], y: 120, h: 200, n: 18, seed: 1110 + k, speed: 600, up: 400, size: 6, dots: false} as Burst)));
  const fx = inkFx(s, bursts);
  const decals: Decal[] = [...PK.chars.map((t, k) => ({x: PX[k], y: -150, t, size: 520, img: `splash${k % 3}.png`, rot: k * 50 - 40, grow: 0.15, op: 0.55} as Decal)), ...fx.dots];
  const chief = botDrop(s, {i: 0, x: 0, y: 300, at: 24.75, size: 150, hops: PK.chars.map((t) => t + 0.04), hopH: 70, look: s > PK.chars[0] ? Math.sin(s * 4) * 0.6 : 0.2});
  return (
    <World s={s} cam={cam} shake={shake} bots={chief ? [chief] : []} drops={fx.drops} decals={decals}>
      <InkRing dt={s - PK.chars[3]} />
      <Line s={s} cam={cam} at={PK.si} out={PK.shuo - 0.15} y={-430}><span style={{fontFamily: BRUSH, fontSize: 130}}>四</span>支技能</Line>
      <Line s={s} cam={cam} at={PK.shuo} out={PK.chars[0] - 0.35} y={-430}>说白了，就<span style={{fontFamily: BRUSH, fontSize: 130}}>四</span>个字</Line>
      {/* 四本册子：落下排开，「四个字」时升起、化墨 */}
      {[0, 1, 2, 3].map((k) => {
        const t0 = PK.si + k * 0.12;
        const q = clamp((s - t0) / 0.5);
        if (q <= 0) return null;
        const up = eio(clamp((s - PK.zi - 0.1 - k * 0.08) / 0.8));
        const gone = clamp((s - PK.zi - 0.9 - k * 0.08) / 0.15);
        if (gone >= 1) return null;
        return <BookAt key={k} x={lerp(0, PX[k], eout(q))} y={120} h={lerp(600, 60, eout(q)) + 8 * Math.sin(s * 2 + k) + 140 * up} rx={cam.rx} ry={(1 - eout(q)) * 540 - 20 + 720 * ein(up)} scale={0.5 * (1 - 0.5 * gone)} seal={pop(s, t0 + 0.45)} op={1 - gone} glow={up} />;
      })}
      {/* 派 收 核 判 */}
      {PK.chars.map((t, k) => {
        const sl = slam(s, t, 0.15, 900);
        if (!sl.vis) return null;
        return (
          <InkWord key={k} x={PX[k]} y={-120} h={sl.h} rx={cam.rx} w={420} hgt={360} shadow={0.7}>
            <div style={{fontFamily: BRUSH, fontSize: 320, lineHeight: 0.9, color: k === 3 ? ZHU : INK, whiteSpace: 'nowrap', transform: `scaleY(${sl.sq}) scaleX(${2 - sl.sq})`, transformOrigin: '50% 100%', textShadow: k === 3 ? '0 6px 0 #7E2412' : '0 6px 0 #000'}}>{'派收核判'[k]}</div>
          </InkWord>
        );
      })}
    </World>
  );
};

// ====================== Hi0：三个极硬的工程亮点 ======================
const H0 = {a: 97.2, she: 97.52, cang: 99.2, san: 99.6, ji: 100.0, ying: 100.28, gc: 100.64, ld: 101.04, end: 102.0};
const H0X = [-560, 0, 560];
const H0L = ['权限防呆', '隔离降噪', '质量护栏'];
export const Hi0: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[97.2, 38, -4, 260, 0, 260], [99.0, 44, -2, 60, 0, 160], [100.4, 49, 0, -160, 0, 20], [102.0, 50, 2, -220, 0, 0]]);
  cam = {...cam, z: cam.z + punch(s, H0.ji, 150)};
  const shake = shakeFrom(s, [[H0.san, 10], [H0.san + 0.15, 10], [H0.san + 0.3, 10], [H0.ji, 46], [H0.ld, 8]]);
  const cubeAt = (k: number) => H0.san + k * 0.15;
  const fx = inkFx(s, [...H0X.map((x, k) => ({t: cubeAt(k), x, y: 200, n: 26, seed: 1200 + k, speed: 700, up: 400, size: 7} as Burst)), {t: H0.ji, x: -60, y: -420, n: 120, seed: 1210, speed: 1500, up: 700, size: 11, zhu: 0.3}]);
  const decals: Decal[] = [{x: -60, y: -380, t: H0.ji, size: 1500, img: 'splash0.png', rot: 6, grow: 0.16, op: 0.7}, ...H0X.map((x, k) => ({x, y: 200, t: cubeAt(k), size: 520, img: `blot${k}.png`, rot: k * 60, grow: 0.2, op: 0.45} as Decal)), ...fx.dots];
  // 这套设计里：四本册子平躺在纸上，像一张图纸
  const books = 1 - clamp((s - H0.cang) / 0.4);
  return (
    <World s={s} cam={cam} shake={shake} drops={fx.drops} decals={decals}>
      {books > 0 && [0, 1, 2, 3].map((k) => <BookAt key={k} x={(k - 1.5) * 300} y={200} h={20 + 300 * (1 - books) + 6 * Math.sin(s * 2 + k)} rx={cam.rx} ry={-20 + 10 * Math.sin(s + k)} scale={0.45} seal={1} op={books} />)}
      {s > H0.cang - 0.2 && s < H0.san + 0.2 && (
        <InkWord x={0} y={160} h={40} rx={cam.rx} w={900} hgt={150} op={appear(s, H0.cang - 0.2) * (1 - clamp((s - H0.san) / 0.2))}>
          <div style={{fontFamily: BRUSH, fontSize: 120, color: INK, whiteSpace: 'nowrap'}}>还藏着…</div>
        </InkWord>
      )}
      {H0X.map((x, k) => {
        const sl = slam(s, cubeAt(k), 0.2, 900);
        if (!sl.vis) return null;
        const lb = appear(s, H0.ld + k * 0.1, 0.25);
        return (
          <Cube key={k} x={x} y={200} w={380} d={260} H={170} h={sl.h} tone="ink" scale={1 + (1 - sl.sq) * 0.5}
            top={<div style={{fontFamily: BRUSH, fontSize: 150, color: k === 0 ? ZHU : PAPER2, lineHeight: 1}}>{'壹贰叁'[k]}</div>}
            front={<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 52, color: PAPER2, whiteSpace: 'nowrap', opacity: lb, transform: `translateY(${(1 - lb) * 30}px)`}}>{H0L[k]}</div>} />
        );
      })}
      <Line s={s} cam={cam} at={H0.san} x={-620} y={-420} w={500} hgt={170}><span style={{fontSize: 120}}>三个</span></Line>
      <SlamWord s={s} cam={cam} at={H0.ji} x={-80} y={-420} text="极硬" size={230} zhu w={620} />
      <Line s={s} cam={cam} at={H0.gc} x={560} y={-420} w={800} hgt={170}><span style={{fontSize: 120}}>的工程亮点</span></Line>
    </World>
  );
};

// ====================== Hi1：一是权限防呆 ======================
const H1 = {a: 102.0, yi: 102.27, fd: 102.67, lx: 104.54, bu: 105.1, zj: 105.26, qx: 105.62, gx: 107.14, xx: 107.58, bdy: 108.14, xh: 109.02, ph: 109.42,
  zq: 110.42, bdy2: 111.02, hz: 111.5, zx: 111.86, gk: 113.22, ph2: 113.7, dx: 114.66, zz: 115.14, fz: 116.02, yq: 116.66, lg: 117.22, hj: 118.02, cr: 118.42, end: 119.0};
const AX = -500, BX2 = 500, BY2 = 210, CY = -170;
export const Hi1: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[102.0, 46, 0, -120, 0, -90], [104.3, 47, -2, -40, 0, 110], [106.9, 46, 0, 20, 0, 130], [110.2, 44, 2, 140, 280, 150], [112.8, 49, 0, -200, 0, 30], [115.8, 47, -2, -80, 0, 60], [119.0, 46, 2, -20, -100, 90]]);
  cam = {...cam, z: cam.z + punch(s, H1.qx, 50) + punch(s, H1.ph, 60) + punch(s, H1.hz, 60) + punch(s, H1.yq, 70) + punch(s, H1.hj, 70)};
  const shake = shakeFrom(s, [[H1.yi + 0.3, 8], [H1.lx, 6], [H1.qx, 12], [H1.ph, 16], [H1.hz, 14], [H1.gk, 10], [H1.yq, 18], [H1.cr, 16]]);
  // 角色：写作官 A、审核官 B，「归口派活」时首席落在两人上方
  const A = botDrop(s, {i: 6, x: AX, y: BY2, at: 102.45, size: 140, label: true, look: s > H1.yq ? 0.9 : 0.5, hops: [H1.gx + 0.3, H1.ph2 + 0.55]});
  let B = botDrop(s, {i: 4, x: BX2, y: BY2, at: 102.6, size: 140, label: true, look: s > H1.zq ? -0.6 : -0.5, hops: [H1.gx + 0.35, H1.zq + 0.05, H1.ph2 + 0.6]});
  // 越权：B 想跳过去改 A 的稿子，被印章挡回
  if (B) {
    const q = clamp((s - (H1.yq - 0.3)) / 0.32), back = clamp((s - H1.yq - 0.06) / 0.4);
    if (q > 0) B = {...B, x: lerp(BX2, 150, eout(q) * (1 - eio(back))), h: (B.h ?? 0) + 160 * 4 * q * (1 - q) * (back <= 0 ? 1 : 0) + 120 * 4 * back * (1 - back), rot: back > 0 && back < 1 ? 20 * Math.sin(back * Math.PI) : 0};
  }
  const chief = botDrop(s, {i: 0, x: 0, y: CY, at: H1.gk - 0.1, size: 160, label: true, look: 0, hops: [H1.ph2]});
  const bots = [A, B, chief].filter(Boolean) as BotD[];
  const fx = inkFx(s, [{t: 102.45, x: AX, y: BY2, n: 14, seed: 1300, speed: 500, up: 260, size: 6}, {t: 102.6, x: BX2, y: BY2, n: 14, seed: 1301, speed: 500, up: 260, size: 6},
    {t: H1.ph, x: 0, y: BY2, h: 60, n: 30, seed: 1302, speed: 700, up: 450, size: 6, zhu: 0.6}, {t: H1.gk - 0.1, x: 0, y: CY, n: 18, seed: 1303, speed: 500, up: 300, size: 6},
    {t: H1.yq, x: 250, y: BY2, h: 80, n: 36, seed: 1304, speed: 800, up: 500, size: 7, zhu: 0.7}]);
  // 幻觉传染：A 身边洇开一团淡墨，顺着线往外爬，到墨闸处停住
  const decals: Decal[] = [...fx.dots];
  if (s > H1.hj - 0.2) decals.push({x: AX + 60, y: BY2 - 20, t: H1.hj - 0.2, size: 560, img: 'blot1.png', rot: 30, grow: 0.5, op: 0.55, out: 119.5});
  const lineC = (k: number) => clamp((s - H1.ph2 - k * 0.12) / 0.45);
  // 共享信息：一张信息卡从线中间复制出两份，滑向两边
  const info = clamp((s - H1.gx) / 0.6);
  const infoOut = clamp((s - H1.zq + 0.3) / 0.3);
  // 派活卡：从 A 沿线飞向 B，在中线撞上墨闸弹回
  const task = clamp((s - H1.xh) / (H1.ph - H1.xh));
  const taskBack = clamp((s - H1.ph) / 0.4);
  const taskOut = clamp((s - H1.zq + 0.4) / 0.3);
  // 归口派活：两张任务卡从首席沿线往下走（单向）
  const down = (k: number) => clamp((s - H1.ph2 - 0.25 - k * 0.15) / 0.55);
  const gate = (at: number, out: number) => appear(s, at, 0.2) * (1 - clamp((s - out) / 0.3));
  return (
    <World s={s} cam={cam} shake={shake} bots={bots} drops={fx.drops} decals={decals}>
      <ChapterHead s={s} rx={cam.rx} num="壹" words={[['权限防呆', H1.fd]]} cn="连线，不增加权限" cnAt={H1.lx} out={106.4} />
      {/* 每人一块权限牌（立在脚边） */}
      {[[AX, '写稿'], [BX2, '审稿']].map(([x, t], k) => {
        const p = appear(s, 103.2 + k * 0.12, 0.25);
        if (p <= 0) return null;
        const flash = s > H1.zj && s < H1.qx + 0.6 ? 1 : 0;
        return (
          <Stand key={k} x={x as number} y={BY2 + 170} h={(1 - p) * 120} rx={cam.rx} w={10} hgt={10}>
            <div style={{position: 'absolute', left: -110, bottom: 0, width: 220, display: 'flex', justifyContent: 'center', opacity: p}}>
              <span style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 20px', background: PAPER2, border: `2.5px solid ${flash ? ZHU : INK}`, borderRadius: 999, fontFamily: SERIF, fontWeight: 900, fontSize: 30, color: INK, whiteSpace: 'nowrap', boxShadow: '0 5px 0 #1A1917'}}>
                <svg width={26} height={26} viewBox="0 0 26 26"><circle cx={9} cy={13} r={6} fill="none" stroke={INK} strokeWidth={3} /><path d="M15 13 H24 M20 13 V18" stroke={INK} strokeWidth={3} strokeLinecap="round" /></svg>权限：{t}
              </span>
            </div>
          </Stand>
        );
      })}
      {/* 连线 */}
      {s < H1.gk + 0.4 && <FloorStroke x={0} y={BY2} len={760} th={26} img="stroke1.png" op={0.7 * (1 - clamp((s - H1.gk) / 0.4))} p={clamp((s - H1.lx) / 0.5)} />}
      {/* 权限 +1 → 划掉 */}
      {s > H1.zj - 0.1 && s < H1.gx && (
        <Stand x={0} y={BY2} h={120 + 60 * appear(s, H1.zj - 0.1)} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -110, bottom: 0, width: 220, display: 'flex', justifyContent: 'center', opacity: appear(s, H1.zj - 0.1) * (1 - clamp((s - H1.gx + 0.4) / 0.3))}}>
            <span style={{position: 'relative', padding: '8px 22px', background: INK, color: PAPER2, borderRadius: 999, fontFamily: SERIF, fontWeight: 900, fontSize: 36, whiteSpace: 'nowrap'}}>权限 +1
              <ZhuStrike p={clamp((s - H1.qx) / 0.2)} w={170} thick={30} img="stroke2.png" rot={-6} />
            </span>
          </div>
        </Stand>
      )}
      {/* 共享信息：两份信息卡 */}
      {info > 0 && infoOut < 1 && [-1, 1].map((d) => (
        <Flat key={d} x={lerp(0, d * 300, eout(info))} y={BY2 - 30} h={lerp(240, 20, eout(info)) + 6 * Math.sin(s * 3 + d)} w={200} hgt={120} rot={d * 6} scale={pop(s, H1.gx) * (1 - 0.4 * infoOut)}>
          <div style={{opacity: 1 - infoOut}}><Card w={200} h={120} title="信息" lines={2} /></div>
        </Flat>
      ))}
      {/* 派活卡撞墨闸 */}
      {task > 0 && taskOut < 1 && (
        <Flat x={lerp(AX + 120, -40, eio(task)) - 220 * eout(taskBack)} y={BY2 + 60} h={30 + 200 * 4 * task * (1 - task) + 120 * 4 * taskBack * (1 - taskBack)} w={220} hgt={130} rot={lerp(-8, 4, task) - 30 * taskBack} scale={pop(s, H1.xh)}>
          <div style={{opacity: 1 - taskOut}}><Card w={220} h={130} dark title="派活" lines={1} /></div>
        </Flat>
      )}
      {/* 墨闸：一笔朱砂竖线立在中线上 */}
      {gate(H1.ph - 0.12, H1.gk) > 0 && (
        <Stand x={60} y={BY2 + 40} h={0} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -60, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: gate(H1.ph - 0.12, H1.gk)}}>
            <Seal s={s} at={H1.ph} text="不派" size={52} />
            <div style={{width: 18, height: 200 * eout(clamp((s - H1.ph + 0.12) / 0.15)), marginTop: 6, background: ZHU, WebkitMaskImage: `url(${tex('stroke1.png')})`, maskImage: `url(${tex('stroke1.png')})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', borderRadius: 4}} />
          </div>
        </Stand>
      )}
      {/* 知情 ≠ 获准执行：B 头顶「知情 ✓」，脚边「执行」按钮上锁 */}
      {s > H1.zq - 0.1 && s < H1.gk && (
        <>
          <Stand x={BX2} y={BY2} h={250} rx={cam.rx} w={10} hgt={10}>
            <div style={{position: 'absolute', left: -90, bottom: 0, transform: `scale(${pop(s, H1.zq)})`, transformOrigin: '50% 100%', opacity: 1 - clamp((s - H1.gk + 0.3) / 0.3)}}><Pill text="知情 ✓" on={1} size={34} /></div>
          </Stand>
          <Flat x={BX2 + 280} y={BY2 + 40} h={6} w={240} hgt={110} rot={4} scale={pop(s, H1.bdy2)}>
            <div style={{width: 240, height: 110, borderRadius: 14, background: s > H1.hz ? '#E6DFD1' : INK, border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxSizing: 'border-box', position: 'relative',
              fontFamily: SERIF, fontWeight: 900, fontSize: 44, color: s > H1.hz ? WASH : PAPER2, opacity: 1 - clamp((s - H1.gk + 0.3) / 0.3)}}>
              <svg width={34} height={40} viewBox="0 0 64 74"><path d="M16 32 V22 a16 16 0 0 1 32 0 V32" fill="none" stroke="currentColor" strokeWidth={8} /><rect x={6} y={32} width={52} height={40} rx={8} fill="currentColor" /></svg>执行
              {s > H1.hz && <div style={{position: 'absolute', right: -40, top: -44}}><Seal s={s} at={H1.hz} text="未获准" size={34} /></div>}
            </div>
          </Flat>
        </>
      )}
      {/* 归口派活：首席 → A / B 两条单向墨线 + 往下走的任务卡 */}
      {[[AX, -1], [BX2, 1]].map(([x, d], k) => {
        const p = lineC(k);
        if (p <= 0) return null;
        const len = Math.hypot((x as number), BY2 - CY);
        const ang = Math.atan2(BY2 - CY, x as number) * 180 / Math.PI;
        const dq = down(k);
        const arrow = appear(s, H1.dx + k * 0.1, 0.25);
        return (
          <React.Fragment key={k}>
            <FloorStroke x={(x as number) / 2} y={(CY + BY2) / 2} len={len - 120} th={22} rot={ang} p={p} img={`stroke${k}.png`} op={0.6} />
            {arrow > 0 && (
              <Flat x={(x as number) * 0.62} y={CY + (BY2 - CY) * 0.62} h={4} w={60} hgt={60} rot={ang}>
                <svg width={60} height={60} viewBox="0 0 60 60" style={{opacity: arrow, transform: `scale(${0.6 + 0.4 * arrow})`}}><path d="M8 10 L52 30 L8 50 Z" fill={ZHU} /></svg>
              </Flat>
            )}
            {dq > 0 && dq < 1 && (
              <Flat x={lerp(0, (x as number) * 0.8, eio(dq))} y={lerp(CY + 40, BY2 - 60, eio(dq))} h={30 + 160 * 4 * dq * (1 - dq)} w={170} hgt={100} rot={(d as number) * 8}>
                <Card w={170} h={100} dark title="一件活" lines={1} />
              </Flat>
            )}
          </React.Fragment>
        );
      })}
      {/* A 的稿子（越权时 B 想改它） */}
      {s > H1.fz - 0.2 && (
        <Flat x={AX + 260} y={BY2 + 80} h={6} w={220} hgt={140} rot={-6} scale={pop(s, H1.fz - 0.2)}>
          <Card w={220} h={140} title="A 的稿子" lines={2} />
        </Flat>
      )}
      {s > H1.yq - 0.05 && (
        <Stand x={250} y={BY2 + 40} h={40} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -70, bottom: 0}}><Seal s={s} at={H1.yq} text="越权" size={60} /></div>
        </Stand>
      )}
      {/* 顶上一行：随口播换句 */}
      <Line s={s} cam={cam} at={H1.gx} out={H1.zq - 0.2}>共享信息 <Z brush size={120}>≠</Z> 相互派活</Line>
      <Line s={s} cam={cam} at={H1.zq} out={H1.gk - 0.3}>知情 <Z brush size={120}>≠</Z> 获准执行</Line>
      <Line s={s} cam={cam} at={H1.gk} out={H1.fz - 0.2} y={-470}>归口派活 · <Z>单向职责</Z></Line>
      <Line s={s} cam={cam} at={H1.fz} y={-470}>
        防止
        <span style={{position: 'relative'}}>越权乱改<ZhuStrike p={clamp((s - H1.lg - 0.2) / 0.25)} w={380} thick={36} img="stroke2.png" rot={-4} /></span>
        ·
        <span style={{position: 'relative'}}>幻觉传染<ZhuStrike p={clamp((s - H1.cr) / 0.25)} w={380} thick={36} img="stroke0.png" rot={-3} /></span>
      </Line>
    </World>
  );
};

// ====================== Hi2：二是上下文隔离与降噪 ======================
const H2 = {a: 119.0, er: 119.4, sxw: 119.8, gl: 120.4, jz: 120.96, tg: 122.28, lq: 122.64, xz: 123.2, ydy: 124.24, jj: 125.04, ydd: 126.12, tb: 126.72, jd: 128.04, cb: 128.44, ww: 129.16, tk: 130.08, xh: 130.24, end: 131.0};
const GRP = ['参谋室', '创作院', '内务部', '运营署', '顾问团', '机务处'];
const GX2 = (k: number) => [-620, 0, 620][k % 3];
const GY2 = (k: number) => (k < 3 ? -60 : 330);
const NOISE = ['@所有人', '收到', '+1', '在吗', '刚才说啥', '谁跟进', '收到收到', '我看看', '@所有人', '哪一版', '+1', '先放着'];
export const Hi2: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[119.0, 46, 0, -140, 0, -90], [121.4, 52, 0, -380, 0, 120], [123.6, 54, 0, -440, 0, 130], [124.9, 46, -3, 100, -620, -20], [126.2, 51, 0, -240, -200, 60], [127.6, 55, 0, -440, 0, 130], [129.0, 52, 1, -320, 120, 90], [131.0, 51, 2, -280, 160, 90]]);
  cam = {...cam, z: cam.z + punch(s, H2.gl, 60) + punch(s, H2.jz, 40) + punch(s, H2.lq, 50)};
  const shake = shakeFrom(s, [[H2.gl, 16], [H2.gl + 0.12, 8], [H2.jz, 8], [H2.lq, 10], [H2.ydy + 0.4, 6], [H2.ydd, 10], [H2.xh, 10]]);
  // 每个群 2 个 Bot
  const pair = (k: number) => [[2 * k + 1, -95], [2 * k + 2, 95]] as [number, number][];
  const bots: BotD[] = [];
  GRP.forEach((g, k) => pair(k).forEach(([i, dx], j) => {
    const b = botDrop(s, {i: i % 14 || 3, x: GX2(k) + dx, y: GY2(k) + 30, at: H2.lq + k * 0.08 + j * 0.04, size: 100, label: false,
      look: k === 0 && s > H2.ydy ? (j ? -0.9 : 0.9) : Math.sin(s + k * 2 + j) * 0.3, hops: k === 0 ? [H2.jj + j * 0.1] : k === 1 ? [H2.ydd] : [H2.tb + 0.4 + k * 0.05]});
    if (b) bots.push(b);
  }));
  const fx = inkFx(s, [...GRP.map((g, k) => ({t: H2.gl + k * 0.05, x: GX2(k), y: GY2(k), n: 10, seed: 1400 + k, speed: 420, up: 260, size: 5, dots: false} as Burst)),
    ...NOISE.map((n, k) => ({t: H2.jz + k * 0.03, x: ((k * 397) % 1700) - 850, y: ((k * 251) % 760) - 300, h: 60, n: 6, seed: 1420 + k, speed: 320, up: 180, size: 4, dots: false} as Burst))]);
  const panel = (k: number) => slam(s, H2.gl + k * 0.05, 0.2, 700);
  // 一对多：同步卡从创作院飞向其余五个群
  const sync = (k: number) => clamp((s - H2.tb - k * 0.06) / 0.6);
  // Token 消耗条
  const meter = appear(s, H2.jd - 0.1, 0.3);
  const drain = eio(clamp((s - H2.ww) / 1.2));
  return (
    <World s={s} cam={cam} shake={shake} bots={bots} drops={fx.drops} decals={fx.dots}>
      <ChapterHead s={s} rx={cam.rx} num="贰" words={[['上下文隔离', H2.sxw], ['降噪', H2.jz]]} cn="六群协作" cnAt={H2.lq} out={123.8} y={-560} />
      {/* 噪音：满屏乱飞的消息碎片，「降噪」时全部掉落化墨 */}
      {s < H2.jz + 0.5 && NOISE.map((n, k) => {
        const x = ((k * 397) % 1700) - 850, y = ((k * 251) % 760) - 300;
        const p = appear(s, H2.er - 0.3 + k * 0.05, 0.25);
        const fall = clamp((s - H2.jz - k * 0.03) / 0.3);
        if (p <= 0 || fall >= 1) return null;
        return (
          <Stand key={k} x={x} y={y} h={60 + 30 * Math.sin(s * 3 + k) - 60 * ein(fall)} rx={cam.rx} w={10} hgt={10}>
            <div style={{position: 'absolute', left: -70, bottom: 0, padding: '8px 18px', background: k % 3 ? PAPER2 : '#ECE6DA', border: `2px solid ${INK2}`, borderRadius: '16px 16px 16px 4px', fontFamily: SERIF, fontWeight: 900, fontSize: 28, color: INK2,
              whiteSpace: 'nowrap', opacity: p * (1 - fall), transform: `rotate(${(k % 5 - 2) * 4}deg) scale(${1 - 0.4 * fall})`, filter: fall > 0 ? `blur(${fall * 6}px)` : undefined}}>{n}</div>
          </Stand>
        );
      })}
      {/* 隔离：六块群面板砸下来，各自一圈墨框 */}
      {GRP.map((g, k) => {
        const sl = panel(k);
        if (!sl.vis) return null;
        const hot = (k === 0 && s > H2.ydy && s < H2.ydd) || (k === 1 && s > H2.ydd && s < H2.jd);
        return (
          <Flat key={g} x={GX2(k)} y={GY2(k)} h={sl.h + 2} w={560} hgt={330} scale={1 + (1 - sl.sq) * 0.3}>
            <div style={{width: 560, height: 330, borderRadius: 18, border: `${hot ? 6 : 4}px solid ${hot ? ZHU : INK}`, background: 'rgba(250,247,240,0.55)', boxSizing: 'border-box', position: 'relative', boxShadow: '0 10px 0 rgba(26,25,23,0.18)'}}>
              <div style={{position: 'absolute', left: 18, top: 14, padding: '4px 16px 6px', background: INK, color: PAPER2, borderRadius: 8, fontFamily: SERIF, fontWeight: 900, fontSize: 30, whiteSpace: 'nowrap', opacity: appear(s, H2.lq + k * 0.08, 0.2)}}>{g}</div>
            </div>
          </Flat>
        );
      })}
      {/* 一对一：参谋室里两人之间一条线 + 「问题 → 解决」 */}
      {s > H2.ydy && (
        <>
          <FloorStroke x={GX2(0)} y={GY2(0) + 30} len={140} th={16} p={clamp((s - H2.ydy) / 0.3)} img="stroke1.png" op={0.8} />
          <Stand x={GX2(0)} y={GY2(0) + 30} h={190} rx={cam.rx} w={10} hgt={10}>
            <div style={{position: 'absolute', left: -150, bottom: 0, width: 300, display: 'flex', justifyContent: 'center', gap: 10, alignItems: 'center', opacity: appear(s, H2.ydy + 0.2) * (1 - clamp((s - H2.tb) / 0.3))}}>
              <Pill text="问题" on={1} size={28} /><span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 30, color: INK}}>→</span><Pill text="解决" on={s > H2.jj ? 1 : 0} zhu size={28} />
            </div>
          </Stand>
        </>
      )}
      {/* 一对多：创作院发同步卡到五个群 */}
      {s > H2.ydd - 0.05 && <Flat x={GX2(1)} y={GY2(1) + 30} h={2} w={10} hgt={10}><div style={{position: 'absolute', left: -5, top: -5}}><InkRingFlat dt={s - H2.ydd} /></div></Flat>}
      {[0, 2, 3, 4, 5].map((k, j) => {
        const q = sync(j);
        if (q <= 0) return null;
        const done = q >= 1;
        const x = lerp(GX2(1), GX2(k), eio(q)), y = lerp(GY2(1), GY2(k) - 90, eio(q));
        return (
          <React.Fragment key={k}>
            <FloorStroke x={(GX2(1) + GX2(k)) / 2} y={(GY2(1) + 30 + GY2(k) + 30) / 2} len={Math.hypot(GX2(k) - GX2(1), GY2(k) - GY2(1)) - 200} th={14} rot={Math.atan2(GY2(k) - GY2(1), GX2(k) - GX2(1)) * 180 / Math.PI} p={clamp((s - H2.ydd - j * 0.06) / 0.4)} img={`stroke${j % 3}.png`} op={0.45 * (1 - clamp((s - H2.jd) / 0.6))} />
            <Flat x={x} y={y} h={done ? 8 : 40 + 160 * 4 * q * (1 - q)} w={150} hgt={80} rot={done ? -4 : 0} scale={0.9}>
              <div style={{width: 150, height: 80, borderRadius: 8, background: INK, color: PAPER2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: SERIF, fontWeight: 900, fontSize: 30, whiteSpace: 'nowrap', boxShadow: '0 8px 12px rgba(40,34,26,0.3)',
                opacity: 1 - clamp((s - H2.jd) / 0.4)}}><span style={{width: 9, height: 9, background: ZHU}} />同步</div>
            </Flat>
          </React.Fragment>
        );
      })}
      {/* Token 消耗：一根墨条从满缩短，旁边的碎墨点一起消失 */}
      {meter > 0 && (
        <Stand x={120} y={130} h={300 + (1 - meter) * 200} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -470, bottom: 0, width: 940, padding: '22px 34px', background: PAPER2, border: `3px solid ${INK}`, borderRadius: 16, boxShadow: '0 10px 0 #1A1917', boxSizing: 'border-box', opacity: meter}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: INK, whiteSpace: 'nowrap'}}>
              <span>通信成本 · 无谓的 Token</span>
              {s > H2.xh && <Seal s={s} at={H2.xh} text="降" size={44} />}
            </div>
            <div style={{marginTop: 18, height: 44, borderRadius: 22, background: '#E6DFD1', overflow: 'hidden', position: 'relative'}}>
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${lerp(96, 28, drain)}%`, borderRadius: 22, background: INK}} />
              {Array.from({length: 14}, (_, j) => (
                <div key={j} style={{position: 'absolute', left: `${30 + j * 4.6}%`, top: 14, width: 16, height: 16, borderRadius: 8, background: PAPER2, opacity: (1 - clamp(drain * 1.6 - j / 14)) * 0.5}} />
              ))}
            </div>
          </div>
        </Stand>
      )}
      <Line s={s} cam={cam} at={H2.ydy} out={H2.ydd - 0.2} y={-430}><Z>一对一</Z>，把问题解决</Line>
      <Line s={s} cam={cam} at={H2.ydd} out={H2.jd - 0.2} y={-430}><Z>一对多</Z>，让信息同步</Line>
    </World>
  );
};
/** 地面扩散墨环（平放在纸上） */
const InkRingFlat: React.FC<{dt: number}> = ({dt}) => {
  if (dt < 0 || dt > 1.4) return null;
  return (
    <svg width={10} height={10} style={{overflow: 'visible'}}>
      {[0, 0.25, 0.5].map((d, k) => {
        const p = clamp((dt - d) / 0.9);
        if (p <= 0 || p >= 1) return null;
        return <circle key={k} cx={5} cy={5} r={40 + 700 * eout(p)} fill="none" stroke={INK} strokeWidth={10 * (1 - p)} opacity={0.5 * (1 - p)} filter="url(#inkEdgeFine)" />;
      })}
    </svg>
  );
};

// ====================== Hi3：三是三权分立式的质量护栏 ======================
const H3 = {a: 131.0, san: 131.36, sq: 132.08, fl: 132.8, zl: 133.84, hl: 134.2, sh: 135.36, cha1: 135.92, hg: 136.36, dc: 137.44, cha2: 138.08, ls: 138.72, dd: 139.76, dl: 140.68, jz: 141.16, fx: 141.64, zh: 142.96, zui: 143.84, di: 144.76, ling: 145.4, mb: 145.8, end: 146.6};
const PX3 = [-620, 0, 620];
const PNAME = ['审核官', '督查官', '督导办公室'];
const PJOB = ['查合不合格', '查落没落实', '校准全局方向'];
const PAT = [H3.sq, H3.sq + 0.44, H3.fl];
const NAMED = [H3.sh, H3.dc, H3.dd];
const CARD3 = {x: 0, y: 260};
export const Hi3: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[131.0, 52, 0, -220, 0, -200], [133.2, 56, 0, -400, 0, 20], [134.9, 50, 0, -260, 0, 110], [136.6, 45, -3, 60, -330, 60], [138.8, 45, 0, 60, 0, 60], [141.2, 45, 3, 60, 360, 60], [142.7, 50, 0, -180, 0, 110], [144.4, 44, 0, 200, 0, 220], [146.6, 46, 2, 120, 0, 190]]);
  cam = {...cam, z: cam.z + punch(s, H3.hg, 50) + punch(s, H3.ls, 50) + punch(s, H3.fx, 50) + punch(s, H3.mb, 120)};
  const shake = shakeFrom(s, [...PAT.map((t) => [t, 18] as [number, number]), [H3.hl, 10], [H3.hg, 12], [H3.ls, 10], [H3.fx, 10], [H3.ling, 8], [H3.mb, 30]]);
  const officers: BotD[] = [];
  [4, 5, 9].forEach((i, k) => { const b = botDrop(s, {i, x: PX3[k], y: 70, at: NAMED[k] - 0.15, size: 120, label: false, look: k === 0 ? 0.6 : k === 2 ? -0.6 : 0, hops: [[H3.hg, H3.ls, H3.fx][k], H3.ling + k * 0.05]}); if (b) officers.push(b); });
  const fx = inkFx(s, [...PAT.map((t, k) => ({t, x: PX3[k], y: -160, n: 34, seed: 1500 + k, speed: 800, up: 450, size: 8} as Burst)), {t: H3.mb, x: CARD3.x, y: CARD3.y, h: 40, n: 60, seed: 1510, speed: 1000, up: 600, size: 8, zhu: 0.5}]);
  const decals: Decal[] = [...PAT.map((t, k) => ({x: PX3[k], y: -160, t, size: 620, img: `blot${k}.png`, rot: k * 70, grow: 0.2, op: 0.5} as Decal)), {x: CARD3.x, y: CARD3.y, t: H3.mb, size: 900, img: 'splash2.png', rot: 20, grow: 0.15, op: 0.5}, ...fx.dots];
  const beam = (k: number) => clamp((s - (NAMED[k] + 0.5)) / 0.35);
  const rail = clamp((s - H3.hl + 0.1) / 0.5);
  // 罗盘：指针乱晃，「方向」时定住
  const needle = s < H3.jz ? 50 * Math.sin(s * 7) : s < H3.fx + 0.4 ? lerp(50 * Math.sin(H3.jz * 7), 0, eout(clamp((s - H3.jz) / (H3.fx + 0.4 - H3.jz)))) + 8 * Math.sin(s * 20) * (1 - clamp((s - H3.jz) / 0.8)) : 0;
  const flip = clamp((s - H3.di) / 0.4);
  return (
    <World s={s} cam={cam} shake={shake} bots={officers} drops={fx.drops} decals={decals}>
      <ChapterHead s={s} rx={cam.rx} num="叁" words={[['三权分立', H3.sq]]} cn="" cnAt={H3.zl} out={133.6} y={-760} />
      <Line s={s} cam={cam} at={H3.zl} out={135.1} y={560}>质量<Z brush size={120}>护栏</Z></Line>
      {/* 三根权柱 */}
      {PX3.map((x, k) => {
        const sl = slam(s, PAT[k], 0.2, 900);
        if (!sl.vis) return null;
        const nm = appear(s, NAMED[k], 0.25);
        const lit = s > NAMED[k];
        return (
          <Cube key={k} x={x} y={-160} w={300} d={150} H={240} h={sl.h} tone={lit ? 'ink' : 'paper'} scale={1 + (1 - sl.sq) * 0.4} op={1 - 0.72 * clamp((s - H3.zh + 0.3) / 0.4)}
            top={<div style={{fontFamily: BRUSH, fontSize: 110, color: lit ? ZHU : INK, lineHeight: 1}}>权</div>}
            front={<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, whiteSpace: 'nowrap'}}>
              <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: k === 2 ? 44 : 56, color: lit ? PAPER2 : WASH, opacity: 0.35 + 0.65 * nm}}>{PNAME[k]}</div>
              <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: lit ? PAPER2 : WASH, opacity: appear(s, NAMED[k] + 0.5, 0.25)}}>{PJOB[k]}</div>
              {k === 2 && <div style={{opacity: appear(s, H3.dl, 0.2)}}><Pill text="独立" on={s > H3.dl ? 1 : 0} zhu size={24} /></div>}
            </div>} />
        );
      })}
      {/* 交付卡 + 护栏 */}
      {s > H3.zl - 0.2 && (
        <>
          <Flat x={CARD3.x} y={CARD3.y} h={10 + 8 * Math.sin(s * 2) + 40 * (1 - appear(s, H3.zl - 0.2))} w={300} hgt={190} rot={-2} scale={pop(s, H3.zl - 0.2)}>
            <div style={{width: 300, height: 190, position: 'relative', transformStyle: 'preserve-3d'}}>
              <Card w={300} h={190} title={flip > 0.5 ? '交差：另一套' : '交上来的活'} lines={2} dark={flip > 0.5}>
                <div style={{position: 'absolute', left: 18, bottom: 14, display: 'flex', gap: 10}}>
                  {s > H3.hg && flip <= 0.5 && <Seal s={s} at={H3.hg} text="合格" size={30} />}
                  {s > H3.ls && flip <= 0.5 && <span style={{display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: SERIF, fontWeight: 900, fontSize: 24, color: INK, whiteSpace: 'nowrap'}}><Tick p={clamp((s - H3.ls) / 0.2)} size={24} />落实</span>}
                </div>
              </Card>
            </div>
          </Flat>
          {/* 护栏：四段墨线围一圈 + 四根小桩 */}
          {[[0, -140, 520, 0], [0, 140, 520, 0], [-260, 0, 280, 90], [260, 0, 280, 90]].map(([dx, dy, len, rot], k) => (
            <FloorStroke key={k} x={CARD3.x + dx} y={CARD3.y + dy} len={len} th={18} rot={rot} p={clamp(rail * 1.6 - k * 0.2)} img={`stroke${k % 3}.png`} op={0.75} />
          ))}
          {[[-260, -140], [260, -140], [-260, 140], [260, 140]].map(([dx, dy], k) => {
            const sl = slam(s, H3.hl + k * 0.06, 0.15, 500);
            return sl.vis ? <Cube key={`p${k}`} x={CARD3.x + dx} y={CARD3.y + dy} w={34} d={34} H={70} h={sl.h} tone="ink" /> : null;
          })}
        </>
      )}
      {/* 审核 / 督查光束：从权柱一笔墨线落到交付卡 */}
      {[0, 1].map((k) => beam(k) > 0 && (
        <FloorStroke key={`b${k}`} x={(PX3[k] + CARD3.x) / 2} y={(-10 + CARD3.y) / 2} len={Math.hypot(PX3[k] - CARD3.x, CARD3.y + 10) - 180} th={20} rot={Math.atan2(CARD3.y + 10, CARD3.x - PX3[k]) * 180 / Math.PI} p={beam(k)} img="stroke1.png" op={0.55 * (1 - clamp((s - H3.zh) / 0.4)) + (s > H3.ling ? 0.4 : 0)} />
      ))}
      {/* 督导：地上的罗盘 */}
      {s > H3.dd && (
        <Flat x={PX3[2]} y={250} h={4} w={300} hgt={300} scale={pop(s, H3.dd + 0.2)}>
          <div style={{width: 300, height: 300, position: 'relative', opacity: 1 - clamp((s - H3.zh) / 0.5) * 0.6}}>
            <svg width={300} height={300} viewBox="0 0 300 300">
              <circle cx={150} cy={150} r={136} fill={PAPER2} stroke={INK} strokeWidth={6} />
              <circle cx={150} cy={150} r={112} fill="none" stroke={MIST} strokeWidth={3} strokeDasharray="6 10" />
              {['北', '东', '南', '西'].map((c, k) => <text key={c} x={150 + 92 * Math.sin(k * Math.PI / 2)} y={162 - 92 * Math.cos(k * Math.PI / 2)} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={32} fill={k === 0 ? ZHU : INK2}>{c}</text>)}
              <g transform={`rotate(${needle} 150 150)`}><path d="M150 46 L166 150 L150 254 L134 150 Z" fill={INK} /><path d="M150 46 L166 150 L134 150 Z" fill={ZHU} /><circle cx={150} cy={150} r={12} fill={PAPER2} stroke={INK} strokeWidth={4} /></g>
            </svg>
          </div>
        </Flat>
      )}
      {/* 嘴上说一套：气泡浮在卡上方；底下交差另一套：卡翻面 */}
      {s > H3.zui - 0.1 && (
        <Stand x={CARD3.x - 330} y={CARD3.y + 20} h={170} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -60, bottom: 0, transform: `scale(${pop(s, H3.zui)})`, transformOrigin: '20% 100%', padding: '14px 28px', background: PAPER2, border: `3px solid ${INK}`, borderRadius: '22px 22px 22px 4px',
            fontFamily: SERIF, fontWeight: 900, fontSize: 46, color: INK, whiteSpace: 'nowrap', boxShadow: '0 8px 0 #1A1917'}}>
            嘴上：全做完了 ✓
            <div style={{position: 'absolute', left: 20, right: 0, top: '52%'}}><ZhuStrike p={clamp((s - H3.mb + 0.1) / 0.25)} w={380} thick={40} img="stroke2.png" rot={-5} /></div>
          </div>
        </Stand>
      )}
      {s > H3.mb - 0.05 && (
        <Stand x={CARD3.x + 260} y={CARD3.y + 40} h={30} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -60, bottom: 0}}><Seal s={s} at={H3.mb} text="治" size={120} /></div>
        </Stand>
      )}
      <Line s={s} cam={cam} at={H3.zh} y={-330}>治好 AI：<Z>说一套</Z>，交<Z>另一套</Z></Line>
    </World>
  );
};
