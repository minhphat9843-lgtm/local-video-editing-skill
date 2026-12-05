/** 66.5–96.3s：用法 → 包里有什么 → 八款工具。时间为全片秒数。 */
import React from 'react';
import {Flat, Stand, Win, BotSvg, camAt, clamp, lerp, eout, ein, eio, rnd, pop, SERIF, BRUSH, INK, INK2, WASH, MIST, ZHU, PAPER2} from '../style/kit';
import {InkWord, slam, BookAt} from './ink3d';
import type {Burst, Decal} from './ink3d';
import {World, Cube, Seal, Tick, shakeFrom, punch, appear, inkFx, botDrop} from './common';

// ====================== 用法 ======================
const U = {a: 66.5, title: 66.72, link: 67.92, drop: 69.1, inst: 70.3, say: 70.86, type0: 72.02, type1: 75.4, table: 75.98, grow: [76.3, 76.6, 76.9, 77.2], end: 77.82};
const CMD = '用 dispatch-accept-verify，帮我登记一件活';
const CHAT = {x: -140, y: 60, w: 1040, h: 600};
export const Use: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[66.5, 46, 0, 60, -300, -60], [67.9, 43, -3, 200, -480, -40], [69.3, 41, 0, 300, -300, 20], [70.6, 41, 2, 320, -260, 40], [72.0, 40, 2, 380, -150, 220], [75.3, 40, 3, 380, -60, 220],
    [76.2, 45, -2, 140, 420, 80], [77.82, 46, -3, 120, 460, 70]]);
  cam = {...cam, z: cam.z + punch(s, U.drop, 60) + punch(s, U.table, 70)};
  const shake = shakeFrom(s, [[U.title, 6], [U.drop, 12], [U.inst, 6], [U.type1, 6], [U.table, 12]]);
  const fx = inkFx(s, [{t: U.drop, x: CHAT.x + 360, y: CHAT.y - 180, h: 10, n: 22, seed: 800, speed: 500, up: 300, size: 5}, {t: U.table, x: 820, y: 60, h: 8, n: 34, seed: 801, speed: 700, up: 400, size: 6}]);
  const fly = clamp((s - U.link) / (U.drop - U.link));
  const typed = CMD.slice(0, Math.floor(clamp((s - U.type0) / (U.type1 - U.type0 - 0.1)) * CMD.length));
  const sent = s > U.type1;
  const bubble = (who: 'me' | 'ai', at: number, child: React.ReactNode, key: string) => {
    const p = pop(s, at);
    if (s < at) return null;
    return (
      <div key={key} style={{display: 'flex', justifyContent: who === 'me' ? 'flex-end' : 'flex-start', alignItems: 'flex-start', gap: 14, marginBottom: 20, transform: `translateY(${(1 - p) * 24}px) scale(${0.7 + 0.3 * p})`, transformOrigin: who === 'me' ? '100% 50%' : '0 50%', opacity: clamp(p * 2)}}>
        {who === 'ai' && <BotSvg i={0} size={64} id={`ub${key}`} badge />}
        <div style={{padding: '14px 24px', borderRadius: who === 'me' ? '20px 20px 4px 20px' : '4px 20px 20px 20px', background: who === 'me' ? INK : '#ECE6DA', color: who === 'me' ? PAPER2 : INK,
          fontFamily: SERIF, fontWeight: 900, fontSize: 38, whiteSpace: 'nowrap'}}>{child}</div>
      </div>
    );
  };
  const tbl = appear(s, U.table, 0.4);
  const agent = botDrop(s, {i: 0, x: -840, y: 200, at: 66.8, size: 160, hops: [U.inst, U.type1 + 0.05, U.table], look: s > U.table ? 1 : s > U.say ? 0.6 : 0.3});
  return (
    <World s={s} cam={cam} shake={shake} drops={fx.drops} decals={fx.dots} bots={agent ? [agent] : []}>
      <InkWord x={-140} y={-330} h={30 + (1 - appear(s, U.title)) * 240} rx={cam.rx} w={1000} hgt={160} op={appear(s, U.title) * (1 - clamp((s - 71) / 0.4))}>
        <div style={{fontFamily: BRUSH, fontSize: 130, color: INK, whiteSpace: 'nowrap'}}>用法<span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 96}}>也简单</span></div>
      </InkWord>
      <Flat x={CHAT.x} y={CHAT.y} h={8} w={CHAT.w} hgt={CHAT.h}>
        <Win w={CHAT.w} h={CHAT.h} title="你的 AI agent">
          <div style={{position: 'absolute', left: 40, right: 40, top: 30, bottom: 120}}>
            {bubble('me', U.drop, <span style={{display: 'inline-flex', alignItems: 'center', gap: 14}}>
              <span style={{width: 40, height: 40, borderRadius: 20, background: PAPER2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}><svg width={26} height={26} viewBox="0 0 26 26"><circle cx={13} cy={13} r={11} fill={INK} /></svg></span>
              GitHub · solo-to-team-skills</span>, 'l')}
            {bubble('ai', U.inst, <span style={{display: 'inline-flex', alignItems: 'center', gap: 14}}>已安装 4 支 skill <span style={{color: ZHU}}>✓</span>
              {[0, 1, 2, 3].map((k) => <span key={k} style={{width: 18, height: 26, background: INK, borderRadius: 2, display: 'inline-block', transform: `scale(${pop(s, U.inst + 0.1 + k * 0.06)})`}} />)}</span>, 'i')}
            {sent && bubble('me', U.type1, CMD, 'c')}
            {sent && bubble('ai', U.table - 0.05, '好的，登记表已生成 ↓', 'r')}
          </div>
          {/* 输入框 */}
          <div style={{position: 'absolute', left: 30, right: 30, bottom: 26, height: 74, borderRadius: 14, border: `2.5px solid ${s > U.say && !sent ? INK : MIST}`, background: PAPER2, display: 'flex', alignItems: 'center', padding: '0 24px',
            fontFamily: SERIF, fontWeight: 900, fontSize: 32, color: INK, whiteSpace: 'nowrap', overflow: 'hidden'}}>
            {sent || s < U.type0 ? <span style={{color: MIST}}>跟它说一句…</span> : <span>{typed}<span style={{opacity: (s * 3) % 1 > 0.5 ? 1 : 0}}>|</span></span>}
            <span style={{marginLeft: 'auto', width: 46, height: 46, borderRadius: 23, background: s > U.type1 - 0.15 && s < U.type1 + 0.2 ? ZHU : INK, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: PAPER2, fontSize: 26}}>↑</span>
          </div>
        </Win>
      </Flat>
      {/* GitHub 链接卡：从左边飞进对话 */}
      {fly > 0 && fly < 1 && (
        <Flat x={lerp(-1700, CHAT.x + 360, eio(fly))} y={lerp(-200, CHAT.y - 250, eio(fly))} h={40 + 380 * 4 * fly * (1 - fly)} w={520} hgt={150} rot={lerp(-24, 0, eout(fly)) + 8 * Math.sin(fly * Math.PI)}>
          <div style={{width: 520, height: 150, borderRadius: 14, background: INK, color: PAPER2, display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', boxSizing: 'border-box', boxShadow: '0 16px 24px rgba(40,34,26,0.35)'}}>
            <svg width={60} height={60} viewBox="0 0 60 60"><circle cx={30} cy={30} r={28} fill={PAPER2} /><path d="M20 40 Q30 50 40 40 M24 24 h2 M34 24 h2" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /></svg>
            <div><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 24, opacity: 0.7}}>GitHub</div><div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 34, whiteSpace: 'nowrap'}}>solo-to-team-skills</div></div>
          </div>
        </Flat>
      )}
      {/* 登记表从对话里长出来：一行一行升起 */}
      {tbl > 0 && (
        <Flat x={lerp(CHAT.x + 300, 820, tbl)} y={60} h={10 + 40 * tbl} w={760} hgt={520} scale={0.6 + 0.4 * tbl}>
          <div style={{width: 760, height: 520, background: PAPER2, border: `3px solid ${INK}`, borderRadius: 14, boxShadow: '0 30px 50px rgba(40,34,26,0.3)', padding: '24px 34px', boxSizing: 'border-box'}}>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 38, color: INK, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18, whiteSpace: 'nowrap'}}><span style={{width: 14, height: 14, background: ZHU}} />登记表 · 一件活</div>
            {[['任务', '待填'], ['谁做', '待填'], ['谁收', '待填'], ['几点查', '待填']].map(([a, b], k) => {
              const g = eout(clamp((s - U.grow[k]) / 0.25));
              return (
                <div key={a} style={{display: 'flex', alignItems: 'center', gap: 20, height: 86, borderTop: `2px solid ${MIST}`, transform: `translateY(${(1 - g) * -40}px) scaleY(${g})`, transformOrigin: '50% 0', opacity: g}}>
                  <span style={{width: 150, fontFamily: SERIF, fontWeight: 900, fontSize: 34, color: INK}}>{a}</span>
                  <span style={{flex: 1, height: 14, background: MIST, borderRadius: 7, opacity: 0.8}} />
                  <span style={{fontFamily: SERIF, fontWeight: 700, fontSize: 24, color: WASH}}>{b}</span>
                </div>
              );
            })}
          </div>
        </Flat>
      )}
      {s > U.table + 0.3 && (
        <InkWord x={820} y={-330} h={30 + (1 - appear(s, U.table + 0.3)) * 200} rx={cam.rx} w={1000} hgt={150} op={appear(s, U.table + 0.3)}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}>自己就<span style={{fontFamily: BRUSH, fontSize: 120, color: ZHU, textShadow: '0 4px 0 #7E2412'}}>长</span>出来了</div>
        </InkWord>
      )}
    </World>
  );
};

// ====================== 包里还有 ======================
const P = {a: 77.82, bao: 77.88, tpl: 78.76, doc: 79.58, ex: 81.04, end: 82.45};
const FOLDERS = [
  {name: 'templates/', files: ['登记表.md', '验收单.md', '案例卡.md'], at: P.tpl, x: -640},
  {name: 'docs/  中 · EN', files: ['README 中文', 'README English', '上手指南'], at: P.doc, x: 0},
  {name: 'examples/', files: ['跟做例子 01', '跟做例子 02', '完整流程'], at: P.ex, x: 640},
];
export const Pack: React.FC<{s: number}> = ({s}) => {
  const cam = camAt(s, [[77.82, 42, 0, 160, 0, 160], [78.9, 42, -3, 40, -260, -10], [80.0, 42, 0, 40, 0, -10], [81.3, 42, 3, 40, 260, -10], [82.45, 44, 0, -40, 0, 20]]);
  const shake = shakeFrom(s, FOLDERS.map((f) => [f.at, 8] as [number, number]));
  const fx = inkFx(s, FOLDERS.map((f, k) => ({t: f.at + 0.35, x: f.x, y: -40, h: 4, n: 14, seed: 820 + k, speed: 450, up: 260, size: 5} as Burst)));
  const book = appear(s, P.a, 0.3);
  return (
    <World s={s} cam={cam} shake={shake} drops={fx.drops} decals={fx.dots}>
      <InkWord x={0} y={-560} h={340 + (1 - appear(s, P.bao)) * 220} rx={cam.rx} w={1200} hgt={150} op={appear(s, P.bao)}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}><span style={{fontFamily: BRUSH, fontSize: 118}}>包里</span>还有</div>
      </InkWord>
      <BookAt x={0} y={330} h={60 + 14 * Math.sin(s * 2.4)} rx={cam.rx} ry={-20 + 30 * Math.sin(s * 1.2) + (s > P.tpl - 0.2 && s < P.ex + 0.4 ? 360 * eout(clamp((s - P.tpl + 0.2) / 0.5)) : 0)} scale={lerp(0.95, 0.62, clamp((s - P.tpl + 0.3) / 0.6)) * book} glow={0.4} />
      {FOLDERS.map((f, k) => {
        const q = clamp((s - (f.at - 0.1)) / 0.45);
        if (q <= 0) return null;
        const e = eout(q);
        return (
          <Stand key={k} x={lerp(0, f.x, e)} y={lerp(330, -40, e)} h={lerp(100, 50, e) + 260 * 4 * q * (1 - q) + 8 * Math.sin(s * 2 + k)} rx={cam.rx} w={10} hgt={10}>
            <div style={{position: 'absolute', left: -230, bottom: 0, width: 460, transform: `scale(${0.4 + 0.6 * e}) rotate(${(1 - e) * (k - 1) * 30}deg)`, transformOrigin: '50% 100%'}}>
              <div style={{width: 170, height: 34, background: k === 1 ? ZHU : INK, borderRadius: '10px 10px 0 0', marginLeft: 20}} />
              <div style={{background: PAPER2, border: `3px solid ${INK}`, borderRadius: '0 14px 14px 14px', padding: '20px 28px 24px', boxShadow: '0 12px 0 #1A1917'}}>
                <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 46, color: INK, whiteSpace: 'nowrap', marginBottom: 16}}>{f.name}</div>
                {f.files.map((fl, j) => {
                  const r = appear(s, f.at + 0.3 + j * 0.12, 0.2);
                  return <div key={fl} style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, opacity: r, transform: `translateX(${(1 - r) * 24}px)`}}>
                    <svg width={24} height={28} viewBox="0 0 24 28"><path d="M3 2 H15 L21 8 V26 H3 Z" fill="none" stroke={INK2} strokeWidth={2.5} /></svg>
                    <span style={{fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: INK2, whiteSpace: 'nowrap'}}>{fl}</span>
                  </div>;
                })}
              </div>
            </div>
          </Stand>
        );
      })}
    </World>
  );
};

// ====================== 八款工具 ======================
const TL = {a: 82.45, names: [82.66, 83.68, 84.72, 85.48, 86.24, 87.08, 87.8, 88.74], eight: 89.8, ok0: 90.84, ok1: 92.4, grok: 93.08, wrench: 93.66, buduo: 94.98, buchui: 95.74, end: 96.3};
const TOOLS = ['Codex', 'WorkBuddy', 'Cursor', 'CodeBuddy', 'DeepSeek', 'Kimi', '千问', 'Grok Bot'];
const TX = (k: number) => [-630, -210, 210, 630][k % 4];
const TY = (k: number) => (k < 4 ? -110 : 190);
export const Tools: React.FC<{s: number}> = ({s}) => {
  const keys: [number, number, number, number, number, number][] = [[82.45, 44, -4, 120, TX(0), TY(0)]];
  TL.names.forEach((t, k) => keys.push([t + 0.05, 44, (k % 4 - 1.5) * 1.6, 130, TX(k) * 0.85, TY(k)]));
  keys.push([90.0, 53, 0, -290, 0, 30], [92.7, 51, 2, -250, 0, 30], [93.5, 45, 3, 150, TX(7), TY(7)], [94.6, 45, 3, 160, TX(7), TY(7)], [95.3, 52, 0, -280, 0, 0], [96.3, 53, -2, -250, 0, 0]);
  let cam = camAt(s, keys);
  cam = {...cam, z: cam.z + punch(s, TL.eight, 60) + punch(s, TL.buduo, 80) + punch(s, TL.buchui, 80)};
  const shake = shakeFrom(s, [...TL.names.map((t) => [t, 8] as [number, number]), [TL.eight, 12], [TL.buduo, 18], [TL.buchui, 18]]);
  const okAt = (k: number) => TL.ok0 + 0.05 + k * ((TL.ok1 - TL.ok0) / 7);
  const bursts: Burst[] = TL.names.map((t, k) => ({t: t + 0.12, x: TX(k), y: TY(k), h: 60, n: 16, seed: 840 + k, speed: 520, up: 360, size: 6} as Burst));
  bursts.push({t: TL.buduo, x: -260, y: -470, n: 30, seed: 850, speed: 700, up: 400, size: 7}, {t: TL.buchui, x: 300, y: -470, n: 30, seed: 851, speed: 700, up: 400, size: 7, zhu: 0.4});
  const fx = inkFx(s, bursts);
  const decals: Decal[] = [...TL.names.map((t, k) => ({x: TX(k), y: TY(k), t: t + 0.12, size: 560, img: `splash${k % 3}.png`, rot: k * 47, grow: 0.15, op: 0.45} as Decal)), ...fx.dots];
  const eight = appear(s, TL.eight - 0.05, 0.3);
  const bd = slam(s, TL.buduo, 0.14, 700), bc = slam(s, TL.buchui, 0.14, 700);
  const wrench = appear(s, TL.grok + 0.25, 0.3);
  return (
    <World s={s} cam={cam} shake={shake} drops={fx.drops} decals={decals}>
      {TOOLS.map((n, k) => {
        const at = TL.names[k];
        const lit = s > at;
        const pop2 = s > at && s < at + 0.5 ? 70 * Math.sin(Math.PI * clamp((s - at) / 0.5)) : 0;
        return (
          <Cube key={n} x={TX(k)} y={TY(k)} w={360} d={240} H={60} h={pop2} tone={lit ? 'ink' : 'paper'} scale={0.92 + 0.08 * appear(s, 82.45 + k * 0.05)}
            top={<div style={{width: 360, height: 240, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
              <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: n.length > 6 ? 48 : 56, color: lit ? PAPER2 : MIST, whiteSpace: 'nowrap'}}>{n}</div>
              {s > okAt(k) && <div style={{position: 'absolute', right: 14, bottom: 12}}><Seal s={s} at={okAt(k)} text="已验收 ×1" size={26} /></div>}
              {k === 7 && wrench > 0 && (
                <div style={{position: 'absolute', left: 16, top: 14, display: 'flex', alignItems: 'center', gap: 8, transform: `scale(${wrench})`, transformOrigin: '0 0'}}>
                  <svg width={46} height={46} viewBox="0 0 46 46" style={{transform: `rotate(${-30 + 40 * Math.sin((s - TL.grok) * 8) * Math.exp(-(s - TL.grok) * 1.5)}deg)`}}>
                    <path d="M30 6 a10 10 0 0 0 -8 14 L6 36 a4 4 0 0 0 6 6 L28 26 a10 10 0 0 0 14 -8 l-6 6 -6 -2 -2 -6 Z" fill={ZHU} stroke={PAPER2} strokeWidth={2} />
                  </svg>
                  <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 24, color: PAPER2, whiteSpace: 'nowrap'}}>手动配一下</span>
                </div>
              )}
            </div>} />
        );
      })}
      {eight > 0 && s < TL.buduo && (
        <InkWord x={0} y={-470} h={30 + (1 - eight) * 240 + 200 * clamp((s - TL.buduo + 0.3) / 0.3)} rx={cam.rx} w={1500} hgt={170} op={eight * (1 - clamp((s - TL.buduo + 0.3) / 0.3))}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 100, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}>
            <span style={{fontFamily: BRUSH, fontSize: 150}}>八</span>款工具 · 各有一回<span style={{color: ZHU, textShadow: '0 4px 0 #7E2412'}}>验收过</span>
          </div>
        </InkWord>
      )}
      {bd.vis && (
        <InkWord x={-260} y={-470} h={bd.h} rx={cam.rx} w={600} hgt={200}>
          <div style={{fontFamily: BRUSH, fontSize: 170, lineHeight: 1, color: INK, whiteSpace: 'nowrap', transform: `scaleY(${bd.sq}) scaleX(${2 - bd.sq})`, transformOrigin: '50% 100%', textShadow: '0 4px 0 #000'}}>不多</div>
        </InkWord>
      )}
      {bc.vis && (
        <InkWord x={300} y={-470} h={bc.h} rx={cam.rx} w={600} hgt={200}>
          <div style={{fontFamily: BRUSH, fontSize: 170, lineHeight: 1, color: ZHU, whiteSpace: 'nowrap', transform: `scaleY(${bc.sq}) scaleX(${2 - bc.sq})`, transformOrigin: '50% 100%', textShadow: '0 4px 0 #7E2412'}}>不吹</div>
        </InkWord>
      )}
    </World>
  );
};
