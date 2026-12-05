/**
 * 原片 · 开场 0–13.3s（按配音 v9 逐字时间卡点）
 * 为了不再听AI跟我说一句「差不多了」，我做了一套skill，装进Codex、Cursor，或者你手边任何一个AI agent，它就照着规矩，派活、收活、核活。它叫——
 * 原则：所有特效都在 3D 空间里（3D 墨滴 / 地面洇墨 / 立体书法字），不往屏幕上贴。
 */
import React from 'react';
import {Stage, Flat, Stand, Win, Bubble, Sidebar, BotGround, Stamp, camAt, clamp, lerp, eout, ein, eio, rnd, noise1, sp, pop, FPS, SERIF, BRUSH, INK, INK2, WASH, MIST, ZHU, PAPER2} from '../style/kit';
import type {BotD, Cam} from '../style/kit';
import {BotsLayer} from '../style/fx';
import type {Drop} from '../style/Bots';
import {burstAt, gatherAt, DecalView, landDecals, InkWord, slam, BookAt, ZhuStrike, FloorStroke, tex} from './ink3d';
import type {Burst, Decal} from './ink3d';

// ======== 逐字时间（秒，来自配音转写） ========
export const T = {
  drop: 0.2,
  ai: 0.78, chabuduo: 1.8, wo: 2.7, strike: 2.52, diss: 2.84,
  skill: 3.44, seal: 3.72,
  zhuang: 4.1, codex: 4.46, cursor: 5.28, huozhe: 5.96, renhe: 6.66, agent: 7.24,
  ta: 8.52, bots: [8.76, 8.88, 9.04, 9.18, 9.36],
  pai: 9.86, shou: 10.76, he: 11.54,
  jiao: 12.34, hush: 12.72, end: 13.33,
};

// ======== 开场：九个聊天窗口，在 3D 空间里层叠 ========
const HW = [
  {x: -80, y: -40, h: 40, r: -3, from: [-1, 0]},
  {x: 660, y: -300, h: 130, r: 8, from: [1, -0.3]},
  {x: -780, y: -320, h: 90, r: -9, from: [-1, -0.4]},
  {x: 720, y: 320, h: 70, r: -6, from: [1, 0.4]},
  {x: -760, y: 340, h: 160, r: 7, from: [-1, 0.5]},
  {x: 40, y: -600, h: 20, r: 3, from: [0.2, -1]},
  {x: 60, y: 560, h: 110, r: -3, from: [-0.2, 1]},
  {x: -1350, y: 10, h: 30, r: 11, from: [-1, 0]},
  {x: 1350, y: -10, h: 55, r: -9, from: [1, 0]},
];
const HIN = [0.0, 0.42, 0.62, 0.84, 1.02, 1.18, 1.32, 1.44, 1.54]; // 滑入落定
const MSG = ['差不多了', '已完成 ✓', '搞定了', '没问题 ✓', '差不多了', '好了 ✓', '交了 ✓', '完成 ✓', '差不多了'];
const MSG2 = ['应该没问题', '大概好了', '基本完成 ✓', '差不多了', '已交付 ✓', '差不多了', '搞定 ✓', '好啦', '可以了 ✓'];
const ROLE = [1, 2, 4, 6, 7, 3, 5, 8, 9];

// ======== 程序窗口网格（7×5） ========
const GX = 440, GY = 300;
type Cell = {c: number; r: number; x: number; y: number; d: number; name: string; key: 'codex' | 'cursor' | 'agent'};
const CELLS: Cell[] = [];
for (let r = -2; r <= 2; r++) for (let c = -3; c <= 3; c++) {
  if (c === 0 && r === 0) continue;
  const key = c === -1 && r === 0 ? 'codex' : c === 1 && r === 0 ? 'cursor' : 'agent';
  CELLS.push({c, r, x: c * GX, y: r * GY, d: Math.hypot(c, r * 1.2), name: key === 'codex' ? 'Codex' : key === 'cursor' ? 'Cursor' : 'AI agent', key});
}
const cellIn = (cl: Cell) => (cl.key === 'codex' ? T.zhuang - 0.06 : cl.key === 'cursor' ? T.cursor - 0.42 : T.huozhe + 0.05 + cl.d * 0.07);
const cellInstall = (cl: Cell) => (cl.key === 'codex' ? T.codex : cl.key === 'cursor' ? T.cursor : T.renhe + 0.1 + cl.d * 0.15);

// ======== 规矩格 + 五个 Bot ========
const BX = [0, 260, -260, 520, -520];
const BI = [0, 1, 4, 3, 6]; // 首席、情报官、审核官、生产官、写作官
const BY = 70;
const WORDS = [{c: '派', at: T.pai, x: -420}, {c: '收', at: T.shou, x: 0}, {c: '核', at: T.he, x: 420}];

const shakeFrom = (s: number, hits: [number, number][]): [number, number] => {
  let x = 0, y = 0;
  for (const [t, a] of hits) {
    const df = (s - t) * FPS;
    if (df < 0 || df > 24) continue;
    const k = Math.exp(-df / 3.6);
    x += a * k * noise1(s * 42, t * 97); y += a * k * noise1(s * 42, t * 97 + 7);
  }
  return [x, y];
};
const punch = (s: number, t: number, amp: number) => (s < t ? 0 : amp * (1 - Math.exp(-(s - t) * 22)) * Math.exp(-(s - t) * 3.2));

// ======== 镜头（按配音设计） ========
const camBase = (s: number): Cam => camAt(s, [
  [0.0, 24, -18, 1050, HW[0].x + 60, HW[0].y + 60],   // 贴近纸面，低角度
  [0.42, 33, -8, 860, HW[1].x - 40, HW[1].y + 40],     // 甩向窗口 2
  [0.8, 37, 7, 820, HW[2].x + 40, HW[2].y + 40],       // 甩向窗口 3
  [1.2, 40, -5, 760, HW[3].x - 40, HW[3].y - 20],      // 甩向窗口 4
  [1.72, 53, 0, -40, 0, 20],                           // 「差不多了」猛拉全景
  [2.55, 55, 3, 40, 0, 30],
  [3.3, 47, 0, 300, 0, 20],                            // 聚墨，推近中心
  [3.95, 42, -3, 300, 0, -10],
  [4.42, 40, -10, 380, -GX + 80, -40],                 // 甩到 Codex
  [4.95, 41, -6, 400, -GX + 130, -40],
  [5.3, 40, 10, 380, GX - 80, -40],                    // 甩到 Cursor
  [5.9, 42, 6, 400, GX - 130, -40],
  [7.0, 63, 0, -1180, 0, 10],                          // 「任何一个 AI agent」拉到俯瞰全局
  [8.25, 66, -4, -1120, 0, 10],
  [9.0, 45, 0, 300, 0, BY - 20],                       // 「它就照着规矩」俯冲进格子
  [9.7, 43, -2, 330, 0, BY - 20],
  [12.3, 41, -4, 470, 0, BY - 30],
  [13.33, 30, 3, 560, 0, BY - 60],                     // 「它叫——」压低仰拍，逼近墨球
]);

export const Open13: React.FC<{s: number}> = ({s}) => {
  // ---------- 镜头 ----------
  let cam = camBase(s);
  const pz = punch(s, T.chabuduo, 160) + punch(s, T.codex, 70) + punch(s, T.cursor, 70) + punch(s, T.ta, 90) + punch(s, T.pai, 110) + punch(s, T.shou, 110) + punch(s, T.he, 150);
  const prz = punch(s, T.pai, 2.4) - punch(s, T.shou, 2.4) + punch(s, T.he, 1.6);
  cam = {...cam, z: cam.z + pz, rz: cam.rz + prz};
  if (s > T.hush) { // 静默半拍：心跳式呼吸
    const hb = Math.exp(-(((s - 12.98) / 0.06) ** 2)) * 22 + Math.exp(-(((s - 13.2) / 0.05) ** 2)) * 12;
    cam = {...cam, z: cam.z + hb};
  }
  const HITS: [number, number][] = [[T.drop, 10], [T.chabuduo, 34], [T.strike, 8], [T.skill, 14], [T.seal, 6], [T.codex, 16], [T.cursor, 16], [T.ta, 22],
    ...T.bots.map((b) => [b, 9] as [number, number]), [T.pai, 22], [T.shou, 22], [T.he, 30], [12.98, 6], [13.2, 4]];
  const shake = shakeFrom(s, HITS);

  // ---------- 粒子 / 墨迹 ----------
  const drops: Drop[] = [];
  const decals: Decal[] = [];
  const bursts: Burst[] = [];
  const lands: {x: number; y: number; t: number; r: number; seed: number; zhu: boolean}[] = [];

  // 0) 第一滴墨从镜头上方落下
  if (s < T.drop) {
    const p = s / T.drop;
    drops.push({x: HW[0].x + 120, y: HW[0].y + 40, h: 520 * (1 - p * p) + 50, r: 17, vh: -2600 * p, vx: 0, vy: 0});
  }
  bursts.push({t: T.drop, x: HW[0].x + 120, y: HW[0].y + 40, h: HW[0].h + 4, n: 34, seed: 1, speed: 700, up: 420, size: 7});
  // 1) 「差不多了」砸字
  bursts.push({t: T.chabuduo, x: 0, y: 90, n: 110, seed: 2, speed: 1250, up: 650, size: 11, zhu: 0.05});
  decals.push({x: 0, y: 120, t: T.chabuduo, size: 1500, img: 'splash0.png', rot: 8, out: T.diss + 0.2, grow: 0.16});
  // 2) 窗口被墨吃掉
  HW.forEach((w, k) => bursts.push({t: T.diss + k * 0.025, x: w.x, y: w.y, h: w.h + 10, n: 12, seed: 10 + k, speed: 600, up: 500, size: 8, dots: false}));
  // 3) 聚墨 → 册子
  gatherAt(s, T.diss, T.skill, 0, 0, 120, 130, 30, 1100, drops);
  bursts.push({t: T.skill, x: 0, y: 10, h: 40, n: 46, seed: 31, speed: 800, up: 600, size: 8});
  decals.push({x: 0, y: 20, t: T.skill - 0.35, size: 760, img: 'blot0.png', out: T.huozhe + 0.4, grow: 0.4, op: 0.9});
  // 4) 装进 Codex / Cursor / 所有 agent
  for (const cl of CELLS) {
    const ti = cellInstall(cl);
    const big = cl.key !== 'agent';
    bursts.push({t: ti, x: cl.x, y: cl.y, h: 20, n: big ? 30 : 5, seed: 40 + cl.c * 7 + cl.r * 13, speed: big ? 750 : 420, up: big ? 520 : 300, size: big ? 8 : 6, dots: false});
  }
  // 5) 规矩：册子扎进地面，墨线放射
  bursts.push({t: T.ta, x: 0, y: BY, h: 10, n: 70, seed: 60, speed: 1100, up: 500, size: 9});
  decals.push({x: 0, y: BY, t: T.ta, size: 900, img: 'splash2.png', rot: -20, grow: 0.18, op: 0.85, out: T.jiao + 0.1});
  BX.forEach((x, k) => {
    bursts.push({t: T.bots[k], x, y: BY, n: 16, seed: 70 + k, speed: 520, up: 260, size: 6});
    decals.push({x, y: BY + 6, t: T.bots[k], size: 300, img: `blot${k % 3}.png`, rot: k * 70, grow: 0.15, op: 0.55, out: T.jiao + 0.3});
  });
  // 6) 派 / 收 / 核
  WORDS.forEach((w, k) => {
    bursts.push({t: w.at, x: w.x, y: -200, n: 40, seed: 80 + k, speed: 1000, up: 600, size: 9, zhu: k === 2 ? 0.35 : 0.03});
    decals.push({x: w.x, y: -250, t: w.at, size: 400, img: `splash${k}.png`, rot: k * 40 - 30, grow: 0.15, zhu: false, op: 0.55, out: T.jiao + 0.25});
  });
  bursts.push({t: T.he + 0.04, x: 0, y: 230, n: 22, seed: 90, speed: 520, up: 300, size: 5, zhu: 1});
  for (const b of bursts) burstAt(b, s, drops, lands);
  const dotOut = (t: number) => (t < T.diss ? T.diss + 0.25 : t < T.huozhe ? T.huozhe + 0.4 : t < T.ta ? T.ta + 0.1 : T.jiao + 0.25);
  for (const d of landDecals(lands)) decals.push({...d, out: dotOut(d.t)});
  // 7) 它叫——：所有墨吸进一颗悬浮墨球
  const BALL = {x: 0, y: BY - 40, h: 330};
  gatherAt(s, T.jiao - 0.05, T.hush + 0.15, BALL.x, BALL.y, BALL.h, 180, 99, 1400, drops);
  if (s > T.jiao) {
    const g = eout(clamp((s - T.jiao) / 0.5));
    const beat = Math.exp(-(((s - 12.98) / 0.05) ** 2)) * 0.22 + Math.exp(-(((s - 13.2) / 0.045) ** 2)) * 0.12;
    const r = (14 + 92 * g) * (1 + beat) * (1 + 0.03 * Math.sin(s * 31));
    drops.push({x: BALL.x, y: BALL.y, h: BALL.h - r, r, vx: 0, vy: 0, vh: 40 * noise1(s * 6, 3)});
  }

  // ---------- 开场窗口 ----------
  const strike = (k: number) => clamp((s - T.strike - k * 0.022) / 0.16);
  const hook = s < T.diss + 0.7 ? HW.map((w, k) => {
    const tin = HIN[k];
    if (s < tin - 0.32) return null;
    const pin = eout(clamp((s - (tin - 0.32)) / 0.32));
    const off = (1 - pin) * 1500;
    const dq = clamp((s - T.diss - k * 0.025) / 0.55);
    const dirx = w.x / (Math.hypot(w.x, w.y) + 1), diry = w.y / (Math.hypot(w.x, w.y) + 1);
    // 「差不多了」落下前，窗口像潮水一样向两侧分开，给大字让出一条“字槽”——字和窗口在空间里永不相交
    const pq = eio(clamp((s - (T.chabuduo - 0.3)) / 0.3));
    const above = w.y < 90;
    const needX = Math.abs(w.x) < 1250;
    const ty = !needX ? w.y : above ? Math.min(w.y, 90 - 340) : Math.max(w.y, 90 + 640);
    const x = w.x + w.from[0] * off + dirx * 1300 * ein(dq) + (w.x === 0 ? 0 : Math.sign(w.x)) * 120 * pq;
    const y = lerp(w.y, ty, pq) + w.from[1] * off + diry * 900 * ein(dq);
    const h = lerp(w.h, above ? w.h : 12, pq) + (1 - pin) * 160 + 700 * ein(dq) + 120 * Math.sin(Math.PI * clamp((s - T.chabuduo + 0.3) / 0.6)) * (s > T.chabuduo - 0.3 && s < T.chabuduo + 0.3 ? 1 : 0);
    const land = s - tin;
    const bounce = land > 0 && land < 0.5 ? 1 + 0.035 * Math.exp(-land * 9) * Math.cos(land * 26) : 1;
    const first = 1;
    return (
      <Flat key={`hw${k}`} x={x} y={y} h={h} w={760} hgt={460} rot={w.r + (1 - pin) * (k % 2 ? 14 : -14) + dq * 40 * (k % 2 ? 1 : -1)} scale={bounce * (k === 0 ? 0.3 + 0.7 * first : 1)}>
        <div style={{opacity: (1 - dq) * (k === 0 ? clamp(first * 3) : 1), filter: dq > 0 ? `blur(${dq * 6}px)` : undefined}}>
          <Win w={760} h={460} title={`Grok Bot · ${['团队群', '创作院', '运营署', '参谋室', '内务部', '顾问团', '机务处', '情报组', '生产线'][k]}`}>
            <Sidebar rows={[0, ROLE[k], 2, 4, 6]} s={s} active={ROLE[k]} />
            <div style={{position: 'absolute', left: 318, top: 24, right: 20}}>
              {[MSG[k], MSG2[k]].map((m, j) => {
                const at = tin + 0.06 + j * 0.26;
                return (
                  <div key={j} style={{position: 'relative'}}>
                    <Bubble i={j ? ROLE[(k + 3) % 9] : ROLE[k]} s={s} at={at} id={`b${k}_${j}`} tint={s > T.strike ? '#F1DED5' : undefined}
                      text={<span style={{position: 'relative'}}>{m}<ZhuStrike p={strike(k + j)} w={m.length * 27} thick={22} img={`stroke${(k + j) % 3}.png`} /></span>} />
                    {s > T.strike + 0.08 && (
                      <div style={{position: 'absolute', left: 250 + m.length * 6, top: 36, width: 50, height: 50, background: ZHU, color: PAPER2, fontFamily: BRUSH, fontSize: 38, borderRadius: 5,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(-9deg) scale(${pop(s, T.strike + 0.08 + (k + j) * 0.02)})`, filter: 'url(#sealRough)'}}>空</div>
                    )}
                  </div>
                );
              })}
            </div>
          </Win>
        </div>
      </Flat>
    );
  }) : null;

  // ---------- 「差不多了」立体砸字 ----------
  const cb = slam(s, T.chabuduo, 0.16, 1000);
  const cbFall = clamp((s - T.diss) / 0.42); // 被划掉后向后仰倒
  const cbStrike = clamp((s - T.strike + 0.06) / 0.2);

  // ---------- 册子 ----------
  const bookUp = sp(s, T.skill, {damping: 10, stiffness: 120, mass: 0.8});
  const dive = clamp((s - (T.ta - 0.22)) / 0.22);
  const bookH = s < T.ta ? lerp(-60, 150, bookUp) + 14 * Math.sin(s * 3.1) - 210 * ein(dive) : -100;
  const bookRy = (1 - eout(clamp((s - T.skill) / 0.7))) * 540 - 26 + 12 * Math.sin(s * 1.7) + 720 * ein(dive);
  const bookVis = s > T.skill - 0.05 && s < T.ta + 0.02;

  // 飞出去的副本
  const copies = CELLS.map((cl) => {
    const ti = cellInstall(cl);
    const dur = cl.key === 'agent' ? 0.42 : 0.34;
    const q = (s - (ti - dur)) / dur;
    if (q < 0 || q > 1) return null;
    const e = eio(q);
    return <BookAt key={`cp${cl.c}_${cl.r}`} x={lerp(0, cl.x, e)} y={lerp(0, cl.y, e)} h={lerp(150, 20, e) + 260 * 4 * q * (1 - q)} rx={cam.rx} ry={q * 720} scale={cl.key === 'agent' ? 0.42 : 0.5} seal={1} />;
  });

  // ---------- 程序窗口：滑入 / 换位 / 装载 ----------
  const gridOut = clamp((s - (T.ta - 0.3)) / 0.45);
  const grid = s > T.zhuang - 0.5 && gridOut < 1 ? CELLS.map((cl) => {
    const tin = cellIn(cl);
    if (s < tin - 0.4) return null;
    const pin = eout(clamp((s - (tin - 0.4)) / 0.4));
    const ti = cellInstall(cl);
    const inst = clamp((s - ti) / 0.5);
    const big = cl.key !== 'agent';
    // Codex/Cursor：先以“程序窗口”大尺寸滑进镜头，「或者」时缩回网格
    const shrink = big ? eio(clamp((s - T.huozhe) / 0.6)) : 1;
    const sideX = cl.key === 'codex' ? -1 : cl.key === 'cursor' ? 1 : Math.sign(cl.c || 0.5);
    const fromX = cl.x + sideX * 1700 * (big ? 1 : 0.8), fromY = cl.y + (big ? 0 : cl.r * 500);
    const x = lerp(fromX, cl.x, pin) + (big ? lerp(-sideX * 30, 0, shrink) : 0);
    const y = lerp(fromY, cl.y, pin);
    const sc = big ? lerp(1.32, 1, shrink) : 1;
    const thump = s > ti && s < ti + 0.5 ? 1 + 0.05 * Math.exp(-(s - ti) * 9) * Math.cos((s - ti) * 28) : 1;
    const op = (1 - gridOut) * clamp(pin * 2);
    return (
      <Flat key={`g${cl.c}_${cl.r}`} x={x} y={y} h={8 + 40 * (1 - pin) + 30 * gridOut} w={400} hgt={256} scale={sc * thump} rot={(1 - pin) * sideX * 12}>
        <div style={{opacity: op, filter: gridOut > 0 ? `blur(${gridOut * 5}px)` : undefined}}>
          <Win w={400} h={256} title={cl.name}>
            <div style={{position: 'absolute', inset: 0, padding: '18px 22px', display: 'flex', gap: 18}}>
              {/* skill 槽位 */}
              <div style={{width: 74, height: 98, borderRadius: 6, border: `2px dashed ${inst > 0 ? 'transparent' : MIST}`, position: 'relative', flexShrink: 0}}>
                {inst > 0 && (
                  <div style={{position: 'absolute', inset: 0, borderRadius: '2px 6px 6px 2px', background: `linear-gradient(150deg, #3A3835, ${INK})`, transform: `scale(${pop(s, ti)})`, boxShadow: '0 6px 14px rgba(0,0,0,0.3)'}}>
                    <div style={{position: 'absolute', right: 9, top: 9, width: 20, height: 62, background: PAPER2}} />
                    <div style={{position: 'absolute', left: 7, top: 0, bottom: 0, width: 1.5, background: 'rgba(250,247,240,0.4)'}} />
                  </div>
                )}
              </div>
              <div style={{flex: 1, paddingTop: 4}}>
                {inst <= 0 ? (
                  <>
                    <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 19, color: WASH, whiteSpace: 'nowrap', marginBottom: 14}}>等待指令…</div>
                    {[0.9, 0.7, 0.8].map((w, j) => <div key={j} style={{height: 12, width: `${w * 100}%`, background: MIST, borderRadius: 6, marginBottom: 12, opacity: 0.7}} />)}
                  </>
                ) : (
                  <>
                    <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 19, color: INK2, whiteSpace: 'nowrap', marginBottom: 10, opacity: clamp(inst * 4)}}>skill 已装载</div>
                    {['派活', '收活', '核活'].map((t, j) => {
                      const q = clamp((s - ti - 0.08 - j * 0.07) / 0.14);
                      return (
                        <div key={t} style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, opacity: q, transform: `translateX(${(1 - q) * 20}px)`}}>
                          <span style={{width: 22, height: 22, border: `2px solid ${INK}`, borderRadius: 4, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: INK}}>✓</span>
                          <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 24, color: INK, whiteSpace: 'nowrap'}}>{t}</span>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
              {inst > 0 && (
                <div style={{position: 'absolute', right: 18, bottom: 16, width: 50, height: 50, background: ZHU, color: PAPER2, fontFamily: BRUSH, fontSize: 24, lineHeight: 1, borderRadius: 5,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `rotate(-8deg) scale(${s < ti + 0.12 ? lerp(2.2, 1, ein(clamp((s - ti) / 0.12))) : 1})`,
                  opacity: clamp((s - ti) / 0.05), filter: 'url(#sealRough)'}}>已装</div>
              )}
            </div>
          </Win>
        </div>
      </Flat>
    );
  }) : null;

  // ---------- Bots ----------
  const bots: BotD[] = [];
  const grounds: React.ReactNode[] = [];
  if (s > T.bots[0] - 0.3) {
    BX.forEach((x, k) => {
      const t0 = T.bots[k];
      const sl = slam(s, t0, 0.26, 1200);
      if (!sl.vis) return;
      let h = sl.h, sq = sl.sq;
      // 收到 / 交回时小跳，核活时全员欢跳
      const hop = (at: number, hh: number, dur = 0.38) => { const q = (s - at) / dur; if (q > 0 && q < 1) { h += hh * 4 * q * (1 - q); sq = 1.1; } };
      if (k === 1) { hop(T.pai + 0.34, 90); hop(T.shou - 0.1, 70); }
      if (k === 0) hop(T.pai - 0.16, 50);
      hop(T.he + 0.12 + k * 0.05, 120);
      const sucked = clamp((s - T.jiao) / 0.6);
      const look = k === 0 ? (s > T.jiao ? 0 : s > T.shou ? 0.9 : s > T.pai ? 0.9 : 0) : k === 1 && s > T.pai && s < T.he ? -0.9 : Math.sin(s * 1.1 + k) * 0.3;
      const d: BotD = {i: BI[k], x: lerp(x, x * 0.6, ein(sucked)), y: BY, h, size: k === 0 ? 170 : 132, sq, badge: k === 0, look,
        blink: ((s * 0.7 + k * 0.31) % 1) > 0.95 ? 0.12 : 1, label: clamp((s - t0 - 0.25) / 0.2) * (1 - clamp((s - T.jiao) / 0.25)), rot: s < t0 ? (k % 2 ? 1 : -1) * 200 * (1 - (s - (t0 - 0.26)) / 0.26) : 0};
      bots.push(d);
      grounds.push(<BotGround key={`bg${k}`} d={d} />);
    });
  }

  // ---------- 任务卡 ----------
  const card = (() => {
    if (s < T.pai - 0.05 || s > T.jiao + 0.5) return null;
    let x = 0, y = 210, h = 0, rot = 0, txt = '任务';
    const a = clamp((s - T.pai) / 0.36), b = clamp((s - T.shou) / 0.34);
    if (s < T.shou) { x = lerp(20, 260, eio(a)); y = lerp(230, 230, a); h = 260 * 4 * a * (1 - a) + (a < 1 ? 0 : 0); rot = lerp(-6, 8, a) + a * (a < 1 ? 360 : 0); }
    else { x = lerp(260, 0, eio(b)); y = 230; h = 220 * 4 * b * (1 - b); rot = lerp(8, -4, b) - (b < 1 ? b * 360 : 0); txt = '成果'; }
    const suck = clamp((s - T.jiao) / 0.45);
    h += 330 * ein(suck); x = lerp(x, 0, ein(suck));
    const appear = pop(s, T.pai - 0.05);
    return (
      <>
        <Flat x={x} y={y} w={220} hgt={140} h={0.8}>
          <div style={{width: '100%', height: '100%', borderRadius: 10, background: 'radial-gradient(closest-side, rgba(26,25,23,0.35), rgba(26,25,23,0))', opacity: clamp(1 - h / 400) * appear}} />
        </Flat>
        <Flat x={x} y={y} h={h + 3} w={200} hgt={128} rot={rot} scale={appear * (1 - 0.6 * suck)}>
          <div style={{width: 200, height: 128, borderRadius: 8, background: PAPER2, border: `2px solid ${INK}`, boxShadow: '0 10px 18px rgba(40,34,26,0.25)', padding: '14px 18px', boxSizing: 'border-box', opacity: 1 - suck}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 8, fontFamily: SERIF, fontWeight: 900, fontSize: 30, color: INK, whiteSpace: 'nowrap'}}>
              <span style={{width: 10, height: 10, background: ZHU}} />{txt}
            </div>
            {[0.85, 0.6].map((w, j) => <div key={j} style={{height: 9, width: `${w * 100}%`, background: MIST, borderRadius: 5, marginTop: 12}} />)}
            {s > T.he && <div style={{position: 'absolute', left: 30, top: 10, transform: 'scale(0.62)', transformOrigin: '0 0'}}><Stamp s={s} at={T.he + 0.02} text="已核" /></div>}
          </div>
        </Flat>
      </>
    );
  })();

  // ---------- 规矩：飞白墨线画出格子 ----------
  const gl = (k: number) => clamp((s - T.ta - 0.02 - k * 0.05) / 0.38);
  const lines = s > T.ta ? (
    <>
      {/* 横线：从中心向两侧刷开 */}
      {[BY - 140, BY + 140].map((y, k) => (
        <React.Fragment key={`h${k}`}>
          <FloorStroke x={390} y={y} len={780} th={44} p={gl(k)} img={`stroke${k}.png`} />
          <FloorStroke x={-390} y={y} len={780} th={44} rot={180} p={gl(k + 0.5)} img={`stroke${(k + 1) % 3}.png`} />
        </React.Fragment>
      ))}
      {[-650, -390, -130, 130, 390, 650].map((x, k) => (
        <FloorStroke key={`v${k}`} x={x} y={BY} len={320} th={34} rot={90 + (k % 2 ? 180 : 0)} p={gl(1 + Math.abs(x) / 260)} img={`stroke${k % 3}.png`} op={0.85} />
      ))}
      {/* 米字格淡墨虚线 */}
      <Flat x={0} y={BY} w={1300} hgt={280} h={0.5}>
        <svg width={1300} height={280} style={{opacity: 0.4 * clamp((s - T.ta - 0.3) / 0.4) * (1 - clamp((s - T.jiao) / 0.4))}}>
          {[0, 1, 2, 3, 4].map((c) => {
            const x0 = c * 260;
            return <g key={c} stroke={WASH} strokeWidth={2} strokeDasharray="10 9" fill="none">
              <line x1={x0} y1={0} x2={x0 + 260} y2={280} /><line x1={x0 + 260} y1={0} x2={x0} y2={280} />
              <line x1={x0 + 130} y1={0} x2={x0 + 130} y2={280} /><line x1={x0} y1={140} x2={x0 + 260} y2={140} />
            </g>;
          })}
        </svg>
      </Flat>
    </>
  ) : null;

  // ---------- 立体大字 ----------
  const suckAll = clamp((s - T.jiao) / 0.5);
  const words = WORDS.map((w, k) => {
    const sl = slam(s, w.at, 0.15, 900);
    if (!sl.vis) return null;
    const up = ein(suckAll);
    return (
      <InkWord key={w.c} x={lerp(w.x, 0, up)} y={lerp(-280, BY - 40, up)} h={sl.h + 330 * up} rx={cam.rx} w={420} hgt={300} op={1 - up} scale={(1 - 0.7 * up) * (sl.sq < 1 ? 1 : 1)}>
        <div style={{display: 'flex', alignItems: 'flex-end', transform: `scaleY(${sl.sq}) scaleX(${2 - sl.sq})`, transformOrigin: '50% 100%', whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: BRUSH, fontSize: 210, lineHeight: 0.9, color: k === 2 ? ZHU : INK, textShadow: k === 2 ? '0 3px 0 #8E2614' : '0 3px 0 #000'}}>{w.c}</span>
          <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 120, lineHeight: 1, color: INK, marginLeft: 6, marginBottom: 10}}>活</span>
        </div>
      </InkWord>
    );
  });

  // 「AI agent」立在网格后方
  const agentP = clamp((s - T.renhe) / 0.3);
  const agentOut = clamp((s - (T.ta - 0.35)) / 0.3);

  // 「它叫——」
  const jiao = clamp((s - T.jiao - 0.22) / 0.3);

  // 动态模糊（按镜头速度）
  const c0 = camBase(s - 1 / FPS);
  const vel = Math.hypot(cam.x - c0.x, cam.y - c0.y) * Math.pow(2, cam.z / 900) + Math.abs(cam.z - c0.z - (pz - (punch(s - 1 / FPS, T.chabuduo, 160)))) * 0.15 + Math.abs(cam.rz - c0.rz) * 14;
  const mb = clamp((vel - 30) * 0.08, 0, 4);
  const dim = clamp((s - T.jiao) / 0.4) * 0.16 + clamp((s - T.hush) / 0.5) * 0.08;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {mb > 0.3 && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id="camBlur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${mb} ${mb * 0.35}`} /></filter>
        </svg>
      )}
      <div style={{position: 'absolute', inset: 0, filter: mb > 0.3 ? 'url(#camBlur)' : undefined}}>
        <Stage cam={cam} shake={shake}>
          {/* 3D 宣纸地面：纹理随镜头透视移动 */}
          <Flat x={0} y={0} w={16000} hgt={12000} h={-1}>
            <div style={{width: '100%', height: '100%', backgroundImage: `url(${tex('paper.jpg')})`, backgroundSize: '1400px 788px',
              WebkitMaskImage: 'radial-gradient(closest-side, #000 40%, transparent 100%)', maskImage: 'radial-gradient(closest-side, #000 40%, transparent 100%)'}} />
          </Flat>
          {decals.map((d, k) => <DecalView key={`d${k}`} d={d} s={s} />)}
          {lines}
          {grounds}
          {hook}
          {grid}
          {/* 「差不多了」 */}
          {cb.vis && cbFall < 1 && (
            <InkWord x={0} y={90} h={cb.h} rx={cam.rx} w={1500} hgt={340} tilt={-85 * ein(cbFall)} op={1 - cbFall} shadow={1 - cbFall}>
              <div style={{position: 'relative', transform: `scaleY(${cb.sq}) scaleX(${2 - cb.sq})`, transformOrigin: '50% 100%', whiteSpace: 'nowrap'}}>
                <span style={{fontFamily: BRUSH, fontSize: 300, lineHeight: 0.95, color: INK, textShadow: '0 4px 0 #000, 0 14px 24px rgba(0,0,0,0.25)'}}>差不多了</span>
                <div style={{position: 'absolute', left: 0, right: 0, top: '52%'}}><ZhuStrike p={cbStrike} w={1200} thick={70} img="stroke2.png" rot={-6} /></div>
              </div>
            </InkWord>
          )}
          {/* AI agent */}
          {agentP > 0 && agentOut < 1 && (
            <InkWord x={0} y={-3 * GY - 160} h={(1 - eout(agentP)) * 500} rx={cam.rx} w={2800} hgt={360} op={(1 - agentOut) * clamp(agentP * 3)}>
              <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 270, lineHeight: 1, color: INK, letterSpacing: 4, whiteSpace: 'nowrap', textShadow: '0 5px 0 #000'}}>
                任何一个 <span style={{color: ZHU, textShadow: '0 5px 0 #8E2614'}}>AI agent</span>
              </div>
            </InkWord>
          )}
          {/* Codex / Cursor 立牌 */}
          {[{n: 'Codex', at: T.codex - 0.1, x: -GX}, {n: 'Cursor', at: T.cursor - 0.12, x: GX}].map((l) => {
            const p = sp(s, l.at, {damping: 10, stiffness: 170, mass: 0.6});
            const o = clamp((s - T.huozhe) / 0.35);
            if (p <= 0.001 || o >= 1) return null;
            return (
              <InkWord key={l.n} x={l.x} y={-60} h={200 + (1 - p) * 300} rx={cam.rx} w={600} hgt={150} op={1 - o} scale={0.6 + 0.4 * p}>
                <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 34px 14px', background: PAPER2, border: `3px solid ${INK}`, borderRadius: 10, boxShadow: '0 10px 0 #1A1917', whiteSpace: 'nowrap'}}>
                  <span style={{width: 18, height: 18, background: ZHU}} />
                  <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 92, lineHeight: 1, color: INK}}>{l.n}</span>
                </div>
              </InkWord>
            );
          })}
          {bookVis && <BookAt x={0} y={0} h={Math.max(0, bookH)} rx={cam.rx} ry={bookRy} scale={(0.3 + 0.42 * bookUp) * (1 - 0.4 * dive)} seal={pop(s, T.seal)} op={1 - clamp((dive - 0.85) * 7)} glow={clamp((s - T.skill) * 2) * (1 - clamp(s - T.skill - 0.6))} />}
          {copies}
          {card}
          {words}
          {/* 它叫—— */}
          {jiao > 0 && (
            <InkWord x={0} y={-300} h={0} rx={cam.rx} w={900} hgt={200} op={1}>
              <div style={{position: 'relative', whiteSpace: 'nowrap', fontFamily: BRUSH, fontSize: 150, lineHeight: 1, color: INK, clipPath: `inset(-20% ${(1 - eout(jiao)) * 100}% -20% 0)`}}>
                它叫<span style={{display: 'inline-block', width: 220 * clamp((s - T.jiao - 0.25) / 0.4), height: 14, background: INK, verticalAlign: 'middle', marginLeft: 14, borderRadius: 7,
                  WebkitMaskImage: `url(${tex('stroke0.png')})`, maskImage: `url(${tex('stroke0.png')})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}} />
              </div>
            </InkWord>
          )}
        </Stage>
        <BotsLayer cam={cam} shake={shake} bots={bots} drops={drops} />
      </div>
      {/* 收光：只压曝光，不贴图 */}
      {dim > 0 && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 42%, rgba(10,10,9,0) 30%, rgba(10,10,9,0.9) 100%)', opacity: dim * 4, pointerEvents: 'none'}} />}
    </div>
  );
};
