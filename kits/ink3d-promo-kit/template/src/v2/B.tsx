/** 44.95–61.4s：四件事分开记 + 纪要漏了仨字。时间为全片秒数。 */
import React from 'react';
import {Flat, Stand, Win, camAt, clamp, lerp, eout, ein, eio, pop, SERIF, BRUSH, INK, INK2, WASH, MIST, ZHU, PAPER2} from '../style/kit';
import type {BotD} from '../style/kit';
import {InkWord, slam, ZhuStrike} from '../final/ink3d';
import type {Burst, Decal} from '../final/ink3d';
import {World, ChapterHead, Cube, Seal, shakeFrom, punch, appear, inkFx, botDrop} from '../final/common';

// ====================== 四件事 ======================
const F = {a: 44.95, give: 45.2, worry: 46.2, crack: 46.95, items: [47.2, 48.32, 49.24, 50.38], four: 47.02, sep: 52.36, chk: [53.4, 53.58, 53.72, 53.88], end: 54.3};
const ITEMS = ['文件出现', '消息送到', '对方接收', '真正用上'];
const XS = [-600, -200, 200, 600];
const Icon: React.FC<{k: number; c: string}> = ({k, c}) => (
  <svg width={70} height={70} viewBox="0 0 70 70" fill="none" stroke={c} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    {k === 0 && <><path d="M18 8 H42 L54 20 V62 H18 Z" /><path d="M42 8 V20 H54" /><path d="M27 36 H45 M27 47 H45" /></>}
    {k === 1 && <><path d="M10 14 H60 V48 H32 L20 60 V48 H10 Z" /><path d="M22 30 H48" /></>}
    {k === 2 && <><circle cx={35} cy={35} r={25} /><path d="M23 36 L32 45 L48 26" /></>}
    {k === 3 && <><path d="M35 10 L39 20 L50 17 L48 28 L58 33 L49 40 L53 51 L42 50 L37 60 L31 51 L20 54 L22 43 L12 37 L22 31 L19 20 L30 22 Z" /><circle cx={35} cy={36} r={8} /></>}
  </svg>
);
export const Four: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[44.95, 46, -4, 40, 0, -170], [45.6, 45, -3, 60, 0, -100], [46.4, 41, 0, 260, 0, -80], [47.2, 42, -3, 250, -600, 40], [48.32, 42, -1, 250, -200, 40], [49.24, 42, 1, 250, 200, 40], [50.38, 42, 3, 250, 600, 40],
    [51.5, 50, 0, -170, 0, 130], [54.3, 51, -2, -110, 0, 150]]);
  cam = {...cam, z: cam.z + punch(s, F.worry, 90) + punch(s, F.crack, 60)};
  const shake = shakeFrom(s, [[F.give + 0.05, 20], [F.worry, 16], [F.crack, 22], ...F.items.map((t) => [t, 6] as [number, number]), ...F.chk.map((t) => [t, 5] as [number, number])]);
  const box = slam(s, F.give + 0.05, 0.22, 900);
  const crack = clamp((s - F.crack) / 0.32);
  const bursts: Burst[] = [{t: F.give + 0.05, x: 0, y: 40, n: 40, seed: 700, speed: 800, up: 400, size: 8}, {t: F.crack, x: 0, y: 60, h: 120, n: 70, seed: 701, speed: 1100, up: 600, size: 8},
    {t: F.worry, x: 0, y: -330, n: 24, seed: 702, speed: 600, up: 400, size: 6, zhu: 0.3}, ...F.chk.map((t, k) => ({t, x: XS[k], y: 330, h: 4, n: 10, seed: 710 + k, speed: 380, up: 220, size: 4, zhu: 1, dots: false} as Burst))];
  const fx = inkFx(s, bursts);
  const decals: Decal[] = [{x: 0, y: 60, t: F.crack, size: 1500, img: 'splash1.png', rot: 20, grow: 0.18, op: 0.55}, ...fx.dots];
  const worry = slam(s, F.worry, 0.14, 700);
  return (
    <World s={s} cam={cam} shake={shake} drops={fx.drops} decals={decals}>
      <ChapterHead s={s} rx={cam.rx} num="收" words={[['accept', 45.0]]} cn="交上来的活" cnAt={F.give} out={46.0} />
      {/* 交上来的活：一个封好的墨色包裹砸在纸上 */}
      {box.vis && crack < 1 && (
        <Cube x={0} y={50} w={300} d={300} H={180} h={box.h} tone="ink" scale={(1 + (1 - box.sq) * 0.6) * (1 - 0.3 * crack)} op={1 - crack}
          top={<div style={{width: 300, height: 300, position: 'relative'}}><div style={{position: 'absolute', left: 135, top: 0, bottom: 0, width: 30, background: ZHU}} /><div style={{position: 'absolute', top: 135, left: 0, right: 0, height: 30, background: ZHU}} /></div>}
          front={<div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: PAPER2, whiteSpace: 'nowrap'}}>交上来的活</div>} />
      )}
      {worry.vis && (
        <InkWord x={0} y={-330} h={worry.h} rx={cam.rx} w={900} hgt={220} op={1 - clamp((s - 47.0) / 0.4)}>
          <div style={{fontFamily: BRUSH, fontSize: 190, lineHeight: 1, color: INK, whiteSpace: 'nowrap', transform: `scaleY(${worry.sq}) scaleX(${2 - worry.sq})`, transformOrigin: '50% 100%', textShadow: '0 4px 0 #000'}}>
            不放心<span style={{color: ZHU, textShadow: '0 4px 0 #7E2412'}}>？</span>
          </div>
        </InkWord>
      )}
      {/* 四块：先粘成一整块，咔地分开，逐个点亮 */}
      {s > F.crack - 0.05 && XS.map((x, k) => {
        const merged = -330 + k * 220;
        const sp2 = eout(clamp((s - F.crack - 0.05) / 0.35));
        const lit = appear(s, F.items[k], 0.2);
        const bump = s > F.items[k] && s < F.items[k] + 0.5 ? 40 * Math.sin(Math.PI * clamp((s - F.items[k]) / 0.5)) : 0;
        return (
          <React.Fragment key={k}>
            <Cube x={lerp(merged, x, sp2)} y={60} w={lerp(220, 320, sp2)} d={260} H={110} h={bump} tone={lit > 0.5 ? 'ink' : 'paper'} scale={0.6 + 0.4 * eout(clamp((s - F.crack) / 0.2))}
              top={<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: sp2}}>
                <Icon k={k} c={lit > 0.5 ? PAPER2 : MIST} />
                <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: lit > 0.5 ? PAPER2 : WASH, whiteSpace: 'nowrap'}}>{ITEMS[k]}</div>
              </div>}
              front={<div style={{fontFamily: BRUSH, fontSize: 64, color: lit > 0.5 ? ZHU : WASH}}>{'一二三四'[k]}</div>} />
            {/* 分开记：每块一张记录卡 */}
            {s > F.sep + k * 0.1 && (
              <Flat x={x} y={330} h={4} w={300} hgt={150} rot={(k - 1.5) * 2} scale={pop(s, F.sep + k * 0.1)}>
                <div style={{width: 300, height: 150, background: PAPER2, border: `2.5px solid ${INK}`, borderRadius: 10, padding: '16px 20px', boxSizing: 'border-box', position: 'relative', boxShadow: '0 8px 14px rgba(40,34,26,0.2)'}}>
                  <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 28, color: INK, whiteSpace: 'nowrap'}}>单记 · {ITEMS[k]}</div>
                  {[0.85, 0.6].map((w, j) => <div key={j} style={{height: 9, width: `${w * 100}%`, background: MIST, borderRadius: 5, marginTop: 14}} />)}
                  {s > F.chk[k] && <div style={{position: 'absolute', right: 14, bottom: 12}}><Seal s={s} at={F.chk[k]} text="对上" size={34} /></div>}
                </div>
              </Flat>
            )}
          </React.Fragment>
        );
      })}
      {s > F.four - 0.1 && (
        <InkWord x={0} y={-330} h={30 + (1 - appear(s, F.four)) * 260} rx={cam.rx} w={1400} hgt={180} op={appear(s, F.four)}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 104, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}>
            <span style={{fontFamily: BRUSH, fontSize: 140}}>四</span>件事 · <span style={{color: s > F.chk[0] ? ZHU : INK, textShadow: s > F.chk[0] ? '0 4px 0 #7E2412' : '0 4px 0 #000'}}>一样一样对</span>
          </div>
        </InkWord>
      )}
    </World>
  );
};

// ====================== 纪要漏了仨字 ======================
const M = {a: 54.3, once: 54.48, memo: 55.38, miss: 55.68, chars: [56.66, 57.0, 57.24], no: 57.98, fill: 59.22, landed: 59.62, keep: 60.44, orig: 61.54, recheck: 62.74, reuse: [64.18, 64.4, 64.62], end: 66.5};
const LINES: [string, string, string][] = [['1.', '选题会改到周三上午', ''], ['2.', '素材统一放进共享盘', ''], ['3.', '例会', '改为线上'], ['4.', '截稿时间不变', '']];
const LY = (k: number) => -106 + k * 104; // 每行中心 y（文档坐标 → 世界坐标）
const SLOT = {x: -263, y: LY(2)};
export const Memo: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[54.3, 45, 4, 60, 0, -40], [55.6, 40, 0, 420, SLOT.x + 120, SLOT.y + 40], [56.5, 42, -2, 190, -80, -60], [57.8, 44, 2, 120, -260, -90], [59.15, 42, 0, 230, -80, 0],
    [59.7, 40, 0, 400, SLOT.x + 120, SLOT.y + 30], [61.3, 44, 3, 120, 0, 30], [62.4, 48, 0, -220, 650, 60], [63.3, 42, -2, 260, SLOT.x + 160, SLOT.y + 20], [64.4, 46, 2, -60, 200, 60], [66.5, 47, 3, -120, 300, 40]]);
  cam = {...cam, z: cam.z + punch(s, M.no, 60) + punch(s, M.landed, 70)};
  const shake = shakeFrom(s, [[M.miss, 6], ...M.chars.map((t) => [t, 8] as [number, number]), [M.no + 0.2, 10], [M.landed, 16], [M.keep, 5], [M.orig, 8], [M.recheck, 14], ...M.reuse.map((t) => [t, 4] as [number, number])]);
  const fly = clamp((s - M.fill) / (M.landed - M.fill));
  const fx = inkFx(s, [{t: M.landed, x: SLOT.x, y: SLOT.y, h: 12, n: 26, seed: 730, speed: 500, up: 360, size: 5, zhu: 1}, {t: M.recheck, x: 470, y: SLOT.y, h: 12, n: 20, seed: 731, speed: 450, up: 320, size: 5, zhu: 1}, ...M.chars.map((t, k) => ({t, x: -150 + k * 150, y: -260, h: 0, n: 10, seed: 735 + k, speed: 400, up: 300, size: 5, zhu: 0.5} as Burst))]);
  const blink = s > M.miss && fly <= 0 ? 0.55 + 0.45 * Math.sin(s * 14) : 1;
  const noP = appear(s, M.no, 0.25);
  const noOut = clamp((s - 59.0) / 0.35);
  return (
    <World s={s} cam={cam} shake={shake} drops={fx.drops} decals={fx.dots}>
      <Flat x={0} y={60} h={8} w={1240} hgt={620} rot={-1}>
        <Win w={1240} h={620} title="会议纪要 · 第 12 期">
          <div style={{position: 'absolute', inset: 0, padding: '40px 70px'}}>
            {LINES.map(([n, a, b], k) => (
              <div key={k} style={{height: 104, display: 'flex', alignItems: 'center', gap: 16, fontFamily: SERIF, fontWeight: 900, fontSize: 52, color: INK, whiteSpace: 'nowrap', position: 'relative'}}>
                <span style={{color: WASH, width: 56}}>{n}</span>
                <span>{a}</span>
                {k === 2 && (
                  <span style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 190, height: 74, border: fly >= 1 ? 'none' : `3px dashed ${ZHU}`, borderRadius: 8, opacity: blink,
                    background: fly >= 1 ? 'rgba(194,58,34,0.08)' : 'transparent'}}>
                    {fly >= 1 && <span style={{color: ZHU, fontFamily: BRUSH, fontSize: 64, transform: `scale(${1 + 0.2 * Math.exp(-(s - M.landed) * 8)})`}}>下周起</span>}
                  </span>
                )}
                {b && <span>{b}</span>}
                {/* 每行原本就有的核验印 */}
                <span style={{position: 'absolute', right: 0, opacity: k === 2 ? (s > M.recheck ? 1 : 0.85) : 0.9}}>
                  {k === 2 ? (s > M.recheck ? <Seal s={s} at={M.recheck} text="补核" size={34} /> : <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 26, color: ZHU}}>待核</span>)
                    : <span style={{display: 'inline-flex', alignItems: 'center', gap: 12}}>
                      {s > M.keep + k * 0.08 && <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 24, color: WASH, opacity: appear(s, M.keep + k * 0.08, 0.2)}}>不动</span>}
                      <span style={{display: 'inline-block', padding: '4px 12px', background: ZHU, color: PAPER2, fontFamily: BRUSH, fontSize: 30, borderRadius: 4, transform: 'rotate(-6deg)', filter: 'url(#sealRough)',
                        boxShadow: (() => { const r = M.reuse[Math.min(2, k === 3 ? 2 : k)]; return s > r ? `0 0 0 ${3 + 10 * Math.exp(-(s - r) * 4)}px rgba(194,58,34,${0.25 + 0.3 * Math.exp(-(s - r) * 4)})` : s > M.keep + k * 0.08 ? `0 0 0 ${6 * Math.exp(-(s - M.keep - k * 0.08) * 5)}px rgba(194,58,34,0.35)` : 'none'; })()}}>已核</span>
                    </span>}
                </span>
              </div>
            ))}
          </div>
        </Win>
      </Flat>
      {/* 「漏了仨字」：朱砂圈 */}
      {s > M.miss && fly <= 0 && (
        <Flat x={SLOT.x} y={SLOT.y} h={10} w={300} hgt={150}>
          <svg width={300} height={150} viewBox="0 0 300 150" style={{overflow: 'visible'}}>
            <ellipse cx={150} cy={75} rx={140} ry={66} fill="none" stroke={ZHU} strokeWidth={7} strokeDasharray={700} strokeDashoffset={700 * (1 - eout(clamp((s - M.miss) / 0.35)))} filter="url(#inkEdgeFine)" transform="rotate(-4 150 75)" />
          </svg>
        </Flat>
      )}
      {/* 下周起：悬在半空，补上时落进空位 */}
      {s > M.chars[0] - 0.1 && fly < 1 && (
        <InkWord x={lerp(0, SLOT.x, eio(fly))} y={lerp(-260, SLOT.y, eio(fly))} h={lerp(220, 8, ein(fly))} rx={cam.rx} w={700} hgt={200} scale={lerp(1, 0.42, eio(fly))} tilt={-80 * ein(fly)}>
          <div style={{fontFamily: BRUSH, fontSize: 170, lineHeight: 1, color: ZHU, whiteSpace: 'nowrap', textShadow: '0 5px 0 #7E2412'}}>
            {'下周起'.split('').map((c, k) => <span key={k} style={{display: 'inline-block', opacity: clamp((s - M.chars[k]) / 0.08), transform: `translateY(${(1 - eout(clamp((s - M.chars[k]) / 0.18))) * -120}px)`}}>{c}</span>)}
          </div>
        </InkWord>
      )}
      {/* 不推倒重来 */}
      {noP > 0 && noOut < 1 && (
        <InkWord x={-560} y={-300} h={40 + 60 * noOut} rx={cam.rx} w={1200} hgt={180} op={1 - noOut}>
          <div style={{position: 'relative', fontFamily: BRUSH, fontSize: 130, lineHeight: 1, color: INK, whiteSpace: 'nowrap', opacity: noP}}>
            <span style={{color: ZHU}}>不用</span>推倒重来
            <div style={{position: 'absolute', left: 270, right: 0, top: '55%'}}><ZhuStrike p={clamp((s - M.no - 0.3) / 0.25)} w={520} thick={44} img="stroke2.png" rot={-4} /></div>
          </div>
        </InkWord>
      )}
      {false && (
        <InkWord x={0} y={-330} h={30 + (1 - appear(s, M.keep)) * 200 + 200 * clamp((s - 61.3) / 0.4)} rx={cam.rx} w={900} hgt={150} op={appear(s, M.keep) * (1 - clamp((s - 61.3) / 0.4))}>
          <div style={{fontFamily: BRUSH, fontSize: 120, color: INK, whiteSpace: 'nowrap'}}>别的不动</div>
        </InkWord>
      )}
      {/* 再对原文：录音稿滑进来，扫描线逐行对照 */}
      {s > M.orig - 0.4 && (() => {
        const p = eout(clamp((s - (M.orig - 0.4)) / 0.45));
        const scan = clamp((s - M.orig - 0.1) / 0.8);
        return (
          <>
            <Flat x={lerp(2600, 1340, p)} y={60} h={8} w={1000} hgt={620} rot={1.5 - (1 - p) * 8}>
              <Win w={1000} h={620} title="原文 · 例会录音稿">
                <div style={{position: 'absolute', inset: 0, padding: '40px 56px'}}>
                  {['选题会改到周三上午', '素材统一放进共享盘', '例会下周起改为线上', '截稿时间不变'].map((t, k) => (
                    <div key={k} style={{height: 104, display: 'flex', alignItems: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: INK2, whiteSpace: 'nowrap', gap: 14}}>
                      <span style={{color: MIST}}>“</span>{k === 2 ? <span>例会<span style={{color: ZHU, fontWeight: 900}}>下周起</span>改为线上</span> : t}<span style={{color: MIST}}>”</span>
                    </div>
                  ))}
                </div>
              </Win>
            </Flat>
            {scan > 0 && scan < 1 && (
              <Flat x={640} y={lerp(-200, 330, scan)} h={30} w={2500} hgt={14}>
                <div style={{width: '100%', height: '100%', background: `linear-gradient(90deg, rgba(194,58,34,0), rgba(194,58,34,0.75) 15%, rgba(194,58,34,0.75) 85%, rgba(194,58,34,0))`, borderRadius: 7, filter: 'blur(1px)'}} />
              </Flat>
            )}
          </>
        );
      })()}
      {s > M.reuse[0] - 0.1 && (
        <InkWord x={500} y={-340} h={30 + (1 - appear(s, M.reuse[0])) * 220} rx={cam.rx} w={1300} hgt={160} op={appear(s, M.reuse[0])}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}>
            改过的<span style={{color: ZHU, textShadow: '0 4px 0 #7E2412'}}>补核</span> · 没动的证据<span style={{fontFamily: BRUSH, fontSize: 120}}>接着用</span>
          </div>
        </InkWord>
      )}
    </World>
  );
};
