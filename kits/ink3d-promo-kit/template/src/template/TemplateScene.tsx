/**
 * 新场景模板 —— 复制这个文件，改文案和时间点即可。
 * 结构固定为四层：① Stage（3D 平面：地面墨晕、窗口/卡片、落地墨点、Bot 影子）
 *               ② BotsLayer（three.js 真 3D Bot + 名牌，必须和 Stage 用同一个 cam/shake）
 *               ③ 屏幕层文字（Headline / 大字 / 印章）
 *               ④ 屏幕层特效（InkBurst 等）
 * s = 场景内秒数（由 InkTimeline 传入）。所有时间点写在 K 里，方便按音乐卡点。
 */
import React from 'react';
import {Stage, Flat, BotGround, Win, Bubble, Stamp, Headline, camAt, clamp, eout, noise1, FPS, SERIF, INK, WASH, ZHU, PAPER2} from '../style/kit';
import type {BotD} from '../style/kit';
import {BotsLayer, LandSplash} from '../style/fx';

// 时间点（秒，场景内）。按 112BPM 一拍 0.534s 排。
const K = {head: 0.15, msg: 0.6, cards: [1.2, 1.73, 2.27, 2.8], stamp: 3.6, line: 4.2};
const CARDS = ['文件出现', '消息送到', '对方接收', '实际用上'];

// 落地起跳小工具
const hopH = (s: number, at: number, hh = 120, dur = 0.42) => { const q = (s - at) / dur; return q > 0 && q < 1 ? hh * 4 * q * (1 - q) : 0; };
const squash = (s: number, at: number) => { const dt = s - at; return dt > 0 && dt < 0.6 ? 1 - 0.28 * Math.exp(-dt * 10) * Math.cos(dt * 28) : 1; };
const shakeAt = (s: number, hits: number[], amp = 10): [number, number] => {
  let x = 0, y = 0;
  for (const h of hits) { const df = (s - h) * FPS; if (df < 0 || df > 20) continue; const k = Math.exp(-df / 4); x += amp * k * noise1(s * 40, h * 99); y += amp * k * noise1(s * 40, h * 99 + 5); }
  return [x, y];
};

export const TemplateScene: React.FC<{s: number}> = ({s}) => {
  // 运镜关键帧: [时间, 俯仰rx, 旋转rz, 推近z, 看向x, 看向y] —— 中段慢推 + 轻微摇，别太猛
  const cam = camAt(s, [[0, 36, -6, 120, 0, -10], [1.4, 32, -2, 380, -160, -40], [2.9, 30, 2, 420, 200, -40], [3.8, 30, 0, 260, 0, 40], [5.6, 32, 3, 220, 0, 40]]);
  const shake = shakeAt(s, [...K.cards, K.stamp], 8);

  // 3D Bot：i 对应 kit.tsx 里 ROSTER 的角色（0=首席执行官 … 13=网络工程师），釉色/形状自动跟随
  const bots: BotD[] = CARDS.map((_, k) => ({
    i: [1, 2, 4, 5][k], x: -540 + k * 360, y: 300, size: 120, label: 1, look: 0,
    h: hopH(s, K.cards[k] - 0.3, 150), sq: squash(s, K.cards[k] + 0.12),
  }));

  return (
    <>
      <Stage cam={cam} shake={shake}>
        {/* ① 地面淡墨 */}
        <Flat x={0} y={120} w={3000} hgt={1700}>
          <div style={{width: '100%', height: '100%', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(26,25,23,0.07), rgba(26,25,23,0))', filter: 'url(#inkEdge)'}} />
        </Flat>
        {/* 宣纸窗口（Grok Bot 界面） */}
        <Flat x={0} y={-180} h={20} w={1200} hgt={300}>
          <Win w={1200} h={300} title="示例窗口">
            <div style={{position: 'absolute', left: 40, top: 30}}>
              <Bubble i={0} s={s} at={K.msg} id="tm0" text={<>交付不算完，<b style={{color: ZHU}}>用上</b>才算</>} />
            </div>
          </Win>
        </Flat>
        {/* 四张知识卡：依次落地 + 墨点 */}
        {CARDS.map((t, k) => {
          const at = K.cards[k];
          if (s < at - 0.2) return null;
          const p = eout(clamp((s - (at - 0.2)) / 0.2));
          const on = s >= at;
          return (
            <Flat key={k} x={-540 + k * 360} y={130} h={10 + (1 - p) * 400} w={300} hgt={150}>
              <div style={{width: 300, height: 150, background: on && k === 3 ? INK : PAPER2, border: `2px solid ${INK}`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: SERIF, fontWeight: 900, fontSize: 42, color: on && k === 3 ? PAPER2 : INK, boxShadow: '0 20px 40px rgba(40,34,26,0.2)', opacity: p}}>
                <span style={{color: WASH, fontSize: 26, marginRight: 10}}>{k + 1}</span>{t}
              </div>
            </Flat>
          );
        })}
        {CARDS.map((_, k) => <LandSplash key={`l${k}`} x={-540 + k * 360} y={130} dt={s - K.cards[k]} seed={k + 3} size={180} />)}
        {bots.map((d) => <BotGround key={d.i} d={d} />)}
      </Stage>

      {/* ② 3D Bot */}
      <BotsLayer cam={cam} shake={shake} bots={bots} />

      {/* ③ 屏幕层文字 */}
      <Headline s={s} at={K.head} out={K.line - 0.3} num="3">四件<span style={{color: ZHU}}>不同</span>的事</Headline>
      {/* 同一位置换下一句：上一句 out，下一句 at */}
      <Headline s={s} at={K.line} num="3">文件出现 ≠ <span style={{color: ZHU}}>实际用上</span></Headline>
      {s >= K.stamp && <div style={{position: 'absolute', right: 260, top: 300}}><Stamp s={s} at={K.stamp} text="已验收" /></div>}
    </>
  );
};
