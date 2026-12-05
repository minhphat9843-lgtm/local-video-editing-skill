/** 13.29–44.95s：Solo to Team 爆点 + 四支 skill。所有时间为全片秒数（配音逐字时间）。 */
import React from 'react';
import {Flat, Stand, Win, Stamp, camAt, clamp, lerp, eout, ein, eio, rnd, sp, pop, SERIF, BRUSH, INK, INK2, WASH, MIST, ZHU, PAPER2} from '../style/kit';
import type {BotD} from '../style/kit';
import {InkRing} from '../style/fx';
import {InkWord, slam, BookAt, tex} from '../final/ink3d';
import type {Burst, Decal} from '../final/ink3d';
import {World, ChapterHead, Cube, CursorMark, Pill, Tick, Seal, shakeFrom, punch, appear, inkFx, botDrop} from '../final/common';

// ====================== 爆点：Solo to Team ======================
const BM = {boom: 13.29, to: 13.74, team: 13.8, yi: 14.38, yi2: 15.3, si: 15.48, mian: 16.54, end: 17.75}; // v2：yi2=第二声「一人成队」
const BACK = [13, 11, 5, 1, 3, 7, 9];
const FRONT = [10, 6, 2, 0, 4, 8, 12];
const FORM: {x: number; y: number}[] = [];
BACK.forEach((i, k) => (FORM[i] = {x: (k - 3) * 190, y: 30}));
FRONT.forEach((i, k) => (FORM[i] = {x: (k - 3) * 175, y: 230}));

export const Boom: React.FC<{s: number}> = ({s}) => {
  const words: [string, number][] = [['Solo', BM.boom], ['to', BM.to], ['Team', BM.team]];
  let cam = camAt(s, [[13.29, 30, 3, 560, 0, 10], [13.62, 37, -2, -380, 0, -210], [15.3, 40, 0, -290, 0, -150], [17.75, 44, 2, -180, 0, -100]]);
  cam = {...cam, z: cam.z + punch(s, BM.yi, 80) + punch(s, BM.yi2, 90) + punch(s, BM.mian, 60)};
  const shake = shakeFrom(s, [[BM.boom, 60], [BM.to, 10], [BM.team, 16], [BM.yi, 24], [BM.yi2, 26], [BM.si, 8], [BM.mian, 18]]);
  const bursts: Burst[] = [
    {t: BM.boom, x: 0, y: 10, h: 330, n: 300, seed: 500, speed: 2100, up: 500, size: 13, zhu: 0.05},
    {t: BM.yi, x: 0, y: -330, n: 50, seed: 501, speed: 900, up: 500, size: 9},
    {t: BM.mian, x: 620, y: -300, h: 40, n: 30, seed: 502, speed: 600, up: 400, size: 7, zhu: 0.7},
  ];
  // 墨球残影（爆前一帧）
  const fx = inkFx(s, bursts);
  if (s < BM.boom + 0.034) fx.drops.push({x: 0, y: 10, h: 330 - 106, r: 106 * (1 + 2 * clamp((s - BM.boom) / 0.04)), vx: 0, vy: 0, vh: 0});
  const decals: Decal[] = [
    {x: 0, y: 40, t: BM.boom + 0.02, size: 2600, img: 'splash0.png', rot: 12, grow: 0.2, op: 0.92 - 0.45 * clamp((s - 14.2) / 1.5)},
    {x: 0, y: 30, t: BM.boom + 0.05, size: 1100, img: 'blot1.png', rot: 40, grow: 0.3, op: 0.8 - 0.4 * clamp((s - 14.2) / 1.5)},
    {x: 0, y: -300, t: BM.yi, size: 900, img: 'splash1.png', rot: -10, grow: 0.15, op: 0.6},
    ...fx.dots,
  ];
  const bots: BotD[] = [];
  for (let k = 0; k < 14; k++) {
    const t0 = BM.boom + 0.03 + 0.025 * ((k * 5) % 14);
    const q = clamp((s - t0) / 0.75);
    if (q <= 0) continue;
    const F = FORM[k];
    let h = lerp(330, 0, q) + 620 * 4 * q * (1 - q) * (q < 1 ? 1 : 0), sq = q < 1 ? 1.15 : 1;
    const dt = s - (t0 + 0.75);
    if (dt > 0 && dt < 0.6) sq = 1 - 0.3 * Math.exp(-dt * 10) * Math.cos(dt * 28);
    for (const t of [BM.yi + 0.02 * k, BM.si + 0.03 * k, BM.mian]) { const hq = (s - t) / 0.36; if (hq > 0 && hq < 1 && rnd(k * 7 + t) > 0.35) { h += 70 * 4 * hq * (1 - hq); sq = 1.08; } }
    bots.push({i: k, x: lerp(0, F.x, eout(q)), y: lerp(10, F.y, eout(q)), h, sq, size: k === 0 ? 165 : 128, badge: k === 0, spin: (1 - eout(q)) * Math.PI * 4 * (k % 2 ? 1 : -1),
      look: Math.sin(s * 1.3 + k) * 0.4, blink: ((s * 0.6 + k * 0.29) % 1) > 0.95 ? 0.12 : 1, label: clamp((s - 15.0 - k * 0.03) / 0.25)});
  }
  // 四支 skill：从首席身上飞出，落到前排
  const books = [-480, -160, 160, 480].map((x, k) => {
    const t0 = BM.si + k * 0.12;
    const q = clamp((s - t0) / 0.5);
    if (q <= 0) return null;
    return <BookAt key={`bk${k}`} x={lerp(0, x, eout(q))} y={lerp(230, 470, eout(q))} h={360 * 4 * q * (1 - q) + 6 * Math.sin(s * 2 + k)} rx={cam.rx} ry={(1 - eout(q)) * 720 - 20 + 10 * Math.sin(s * 1.5 + k)} scale={0.42} seal={pop(s, t0 + 0.5)} />;
  });
  const grade = clamp(0.3 + 0.7 * eout((s - BM.boom) / 0.3), 0.3, 1);
  const titleH = 90;
  return (
    <div style={{position: 'absolute', inset: 0, filter: grade < 0.999 ? `brightness(${grade}) contrast(${2 - grade})` : undefined}}>
      <World s={s} cam={cam} shake={shake} bots={bots} drops={fx.drops} decals={decals}>
        <InkRing dt={s - BM.boom} />
        {/* Solo to Team：逐词从天而降，悬在空中 */}
        <InkWord x={0} y={-460} h={titleH + 8 * Math.sin(s * 1.4)} rx={cam.rx} w={1900} hgt={260} shadow={0.35}>
          <div style={{display: 'flex', gap: 46, whiteSpace: 'nowrap', alignItems: 'flex-end'}}>
            {words.map(([w, t], k) => {
              if (s < t - 0.12) return <span key={k} style={{fontFamily: SERIF, fontWeight: 900, fontSize: 230, opacity: 0}}>{w}</span>;
              const f = (s - t) / 0.12;
              const y = f < 1 ? lerp(-500, 0, f * f) : 0;
              const sc = f < 1 ? 1.3 : 1 + 0.1 * Math.exp(-(s - t - 0.12) * 12) * Math.cos((s - t) * 40);
              return <span key={k} style={{fontFamily: SERIF, fontWeight: 900, fontSize: 230, lineHeight: 1, letterSpacing: -3, color: k === 2 ? ZHU : INK, display: 'inline-block',
                transform: `translateY(${y}px) scale(${sc})`, transformOrigin: '50% 100%', textShadow: k === 2 ? '0 6px 0 #7E2412' : '0 6px 0 #000'}}>{w}</span>;
            })}
          </div>
        </InkWord>
        {/* 一人成队 */}
        {(() => { const sl = slam(s, BM.yi, 0.14, 700); if (!sl.vis) return null; return (
          <InkWord x={0} y={-280} h={sl.h} rx={cam.rx} w={1000} hgt={220} shadow={0.5}>
            <div style={{fontFamily: BRUSH, fontSize: 190, lineHeight: 1, color: INK, whiteSpace: 'nowrap', transform: `scaleY(${sl.sq}) scaleX(${2 - sl.sq})`, transformOrigin: '50% 100%', textShadow: '0 4px 0 #000'}}>一人成队</div>
          </InkWord>); })()}
        {/* 免费开源 · MIT */}
        {s > BM.mian - 0.1 && (
          <Stand x={860} y={-200} h={40} rx={cam.rx} w={10} hgt={10}>
            <div style={{position: 'absolute', left: -140, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
              <Stamp s={s} at={BM.mian} text="不收钱" />
              <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: INK, opacity: appear(s, BM.mian + 0.3), whiteSpace: 'nowrap', letterSpacing: 2}}>免费开源 · MIT</div>
            </div>
          </Stand>
        )}
        {false && (
          <InkWord x={-700} y={-300} h={30 + (1 - appear(s, BM.si)) * 200} rx={cam.rx} w={500} hgt={140} op={appear(s, BM.si)}>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}><span style={{fontFamily: BRUSH, fontSize: 110}}>四</span>支 skill</div>
          </InkWord>
        )}
      </World>
    </div>
  );
};

// ====================== 壹 dispatch-accept-verify ======================
const S1 = {a: 17.75, d: 18.5, ac: 19.48, v: 20.12, pai: 20.8, reg: 21.86, who: 22.74, recv: 23.4, when: 24.04, end: 24.85};
export const Sk1: React.FC<{s: number}> = ({s}) => {
  const cam = camAt(s, [[17.75, 46, -5, 40, 0, -170], [20.7, 44, -2, 80, 0, -150], [21.6, 41, 0, 230, -20, 50], [23.2, 40, 2, 290, 0, 70], [24.85, 40, -2, 330, 30, 80]]);
  const shake = shakeFrom(s, [[S1.d, 8], [S1.ac, 8], [S1.v, 8], [S1.who, 6], [S1.recv, 6]]);
  const chief = botDrop(s, {i: 0, x: -640, y: -10, at: 18.3, size: 150, hops: [S1.recv + 0.05], look: s > S1.recv ? 0.9 : 0.4});
  const intel = botDrop(s, {i: 1, x: -640, y: 260, at: S1.who - 0.12, hops: [S1.who + 0.4], look: 0.8});
  const bots = [chief, intel].filter(Boolean) as BotD[];
  const fx = inkFx(s, [{t: 18.3, x: -640, y: -10, n: 16, seed: 601, speed: 500, up: 260, size: 6}, {t: S1.who - 0.12, x: -640, y: 260, n: 14, seed: 602, speed: 500, up: 260, size: 6}]);
  const win = eout(clamp((s - (S1.reg - 0.3)) / 0.4));
  const typedTask = '找 3 条素材'.slice(0, Math.floor(clamp((s - S1.reg - 0.05) * 14, 0, 7)));
  const cell = (t: number, txt: string, w: number, zhu?: boolean) => {
    const p = appear(s, t, 0.2);
    return <div style={{width: w, position: 'relative', fontFamily: SERIF, fontWeight: 900, fontSize: 34, color: INK, whiteSpace: 'nowrap', opacity: clamp(p * 2), transform: `translateY(${(1 - p) * 16}px)`}}>
      {txt}{zhu && <div style={{position: 'absolute', left: 0, bottom: -8, height: 5, width: `${p * 100}%`, background: ZHU, borderRadius: 3}} />}
    </div>;
  };
  const st = s < 24.3 ? 0 : s < 24.48 ? 1 : s < 24.66 ? 2 : 3;
  return (
    <World s={s} cam={cam} shake={shake} bots={bots} drops={fx.drops} decals={fx.dots}>
      <ChapterHead s={s} rx={cam.rx} num="派" words={[['dispatch', S1.d], ['accept', S1.ac], ['verify', S1.v]]} cn="活派出去，先记一行" cnAt={S1.pai} out={21.5} />
      {/* 任务卡在首席手边 */}
      {s > S1.pai - 0.1 && (
        <Flat x={-440} y={90} h={6 + 10 * Math.sin(s * 3)} w={220} hgt={130} rot={-8} scale={pop(s, S1.pai)}>
          <div style={{width: 220, height: 130, background: PAPER2, border: `2.5px solid ${INK}`, borderRadius: 8, padding: '14px 18px', boxSizing: 'border-box', boxShadow: '0 10px 16px rgba(40,34,26,0.25)'}}>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 30, color: INK, display: 'flex', alignItems: 'center', gap: 8}}><span style={{width: 10, height: 10, background: ZHU}} />一件活</div>
            <div style={{height: 9, width: '80%', background: MIST, borderRadius: 5, marginTop: 14}} />
          </div>
        </Flat>
      )}
      {/* 登记表：从右侧滑入 */}
      {win > 0 && (
        <Flat x={lerp(1500, 180, win)} y={110} h={10} w={1120} hgt={470} rot={(1 - win) * -10}>
          <Win w={1120} h={470} title="登记表 · dispatch-accept-verify">
            <div style={{position: 'absolute', inset: 0, padding: '30px 40px'}}>
              <div style={{display: 'flex', gap: 24, fontFamily: SERIF, fontWeight: 700, fontSize: 24, color: WASH, borderBottom: `2px solid ${MIST}`, paddingBottom: 12}}>
                {[['任务', 230], ['谁干', 190], ['谁收', 230], ['几点去看', 150], ['状态', 170]].map(([t, w]) => <div key={t as string} style={{width: w as number}}>{t}</div>)}
              </div>
              <div style={{display: 'flex', gap: 24, alignItems: 'center', paddingTop: 26, height: 70}}>
                <div style={{width: 230, fontFamily: SERIF, fontWeight: 900, fontSize: 34, color: INK, whiteSpace: 'nowrap'}}>{typedTask}<span style={{opacity: s > S1.reg && s < S1.reg + 0.6 && (s * 4) % 1 > 0.5 ? 1 : 0}}>|</span></div>
                {cell(S1.who, '情报官', 190, true)}
                {cell(S1.recv, '首席执行官', 230, true)}
                <div style={{width: 150, display: 'flex', alignItems: 'center', gap: 8, opacity: appear(s, S1.when, 0.2)}}>
                  <svg width={34} height={34} viewBox="0 0 34 34"><circle cx={17} cy={17} r={14} fill="none" stroke={INK} strokeWidth={3} /><path d={`M17 17 L17 7 M17 17 L${17 + 8 * Math.cos(s * 6)} ${17 + 8 * Math.sin(s * 6)}`} stroke={ZHU} strokeWidth={3} strokeLinecap="round" /></svg>
                  <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 34, color: INK}}>15:00</span>
                </div>
                <div style={{width: 170}}>{s > S1.reg + 0.3 && <Pill text={['待收', '已接单', '已收到成果', '已验收'][st]} on={1} zhu={st === 3} size={22} />}</div>
              </div>
              {/* 状态流转条 */}
              <div style={{display: 'flex', gap: 14, marginTop: 70, alignItems: 'center'}}>
                {['待收', '已接单', '已收到成果', '已验收'].map((t, k) => (
                  <React.Fragment key={t}>
                    {k > 0 && <div style={{width: 60, height: 4, background: st >= k ? INK : MIST, borderRadius: 2}} />}
                    <Pill text={t} on={s > S1.reg + 0.3 && st >= k ? 1 : 0} zhu={k === 3 && st === 3} size={24} />
                  </React.Fragment>
                ))}
              </div>
              {s > 24.66 && <div style={{position: 'absolute', right: 40, bottom: 34}}><Seal s={s} at={24.66} text="已验收" size={46} /></div>}
            </div>
          </Win>
        </Flat>
      )}
    </World>
  );
};

// ====================== 贰 evidence-before-done ======================
const S2 = {a: 24.85, e: 25.68, b: 26.72, d: 26.86, said: 27.44, take: 28.42, cur: 29.3, ticks: [29.54, 29.76, 29.96], stamp: 30.3, end: 30.65};
export const Sk2: React.FC<{s: number}> = ({s}) => {
  const cam = camAt(s, [[24.85, 46, 5, 40, 0, -170], [27.1, 43, 1, 120, -200, -60], [28.3, 41, -2, 220, -60, 30], [29.4, 40, 2, 300, 300, 80], [30.65, 40, 3, 330, 340, 90]]);
  const shake = shakeFrom(s, [[S2.e, 8], [S2.b, 6], [S2.d, 8], [S2.cur, 8], [S2.stamp, 14]]);
  const writer = botDrop(s, {i: 6, x: -620, y: 140, at: 25.3, hops: [S2.said, S2.take], look: s > S2.take ? 0.9 : 0.2});
  const fx = inkFx(s, [{t: 25.3, x: -620, y: 140, n: 14, seed: 611, speed: 500, up: 260, size: 6}, {t: S2.stamp, x: 560, y: 160, h: 20, n: 18, seed: 612, speed: 500, up: 300, size: 5, zhu: 1}]);
  const ev = clamp((s - S2.take) / (S2.cur - S2.take));
  const evX = lerp(-620, 600, eio(ev)), evY = lerp(140, 210, eio(ev)), evH = 40 + 300 * 4 * ev * (1 - ev);
  const plate = (x: number, at: number, ver: string, tag: string, cur: boolean) => {
    const p = appear(s, at, 0.35);
    if (p <= 0) return null;
    const wrong = !cur && s > S2.cur - 0.15;
    return (
      <Flat x={x} y={60} h={8} w={520} hgt={360} rot={cur ? 2 : -3} scale={0.7 + 0.3 * p}>
        <div style={{opacity: clamp(p * 2) * (wrong ? 0.55 : 1), filter: wrong ? 'grayscale(1)' : undefined}}>
          <Win w={520} h={360} title={ver}>
            <div style={{position: 'absolute', inset: 0, padding: '20px 26px'}}>
              <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 30, color: cur ? INK : WASH, marginBottom: 14, whiteSpace: 'nowrap'}}>{tag}</div>
              {['文件指纹', '修改时间', '版本号'].map((r, k) => (
                <div key={r} style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12}}>
                  {cur ? <Tick p={clamp((s - S2.ticks[k]) / 0.15)} /> : <span style={{width: 26, height: 26, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 26, color: wrong ? INK2 : MIST}}>{wrong ? '✕' : '·'}</span>}
                  <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 24, color: INK, whiteSpace: 'nowrap'}}>{r}</span>
                </div>
              ))}
            </div>
            {cur && s > S2.stamp && <div style={{position: 'absolute', right: 20, bottom: 16}}><Seal s={s} at={S2.stamp} text="证据对上" size={34} /></div>}
          </Win>
        </div>
      </Flat>
    );
  };
  const bub = appear(s, S2.said, 0.25);
  return (
    <World s={s} cam={cam} shake={shake} bots={writer ? [writer] : []} drops={fx.drops} decals={fx.dots}>
      <ChapterHead s={s} rx={cam.rx} num="核" words={[['evidence', S2.e], ['before', S2.b], ['done', S2.d]]} cn="说干完了，拿出来对" cnAt={S2.said} out={28.2} />
      {bub > 0 && (
        <Stand x={-620} y={140} h={250} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -20, bottom: 0, transform: `scale(${bub})`, transformOrigin: '0 100%', padding: '14px 26px', background: PAPER2, border: `3px solid ${INK}`, borderRadius: '22px 22px 22px 4px',
            fontFamily: SERIF, fontWeight: 900, fontSize: 46, color: INK, whiteSpace: 'nowrap', boxShadow: '0 8px 0 #1A1917'}}>干完了 ✓</div>
        </Stand>
      )}
      {plate(-160, 28.7, 'v1.2 · 旧版', '对不上', false)}
      {plate(420, 28.9, 'v1.3 · 眼下这一版', '眼下这一版', true)}
      {s > S2.take - 0.05 && (
        <Flat x={evX + 60} y={evY + 40} h={evH} w={230} hgt={150} rot={lerp(-10, 6, ev) + (ev < 1 ? ev * 360 : 0)} scale={pop(s, S2.take)}>
          <div style={{width: 230, height: 150, background: INK, borderRadius: 8, padding: '16px 18px', boxSizing: 'border-box', boxShadow: '0 14px 20px rgba(40,34,26,0.35)', color: PAPER2}}>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap'}}><span style={{width: 10, height: 10, background: ZHU}} />证据</div>
            <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 22, opacity: 0.8, marginTop: 10, whiteSpace: 'nowrap'}}>截图 · v1.3</div>
          </div>
        </Flat>
      )}
    </World>
  );
};

// ====================== 叁 beginner-ops-writing ======================
const S3 = {a: 30.65, b: 31.46, o: 32.46, w: 32.7, steps: [33.42, 33.6, 33.78, 34.0], hops: [34.44, 34.84, 35.12, 35.42], gate: 36.1, pay: 36.46, four: 36.75, back: 37.24, end: 38.15};
const STX = [-720, -300, 120, 540];
const STEPS = ['打开登记表', '填写执行人', '填到点时间', '保存并通知'];
export const Sk3: React.FC<{s: number}> = ({s}) => {
  const cam = camAt(s, [[30.65, 46, -5, 40, 0, -170], [33.2, 48, 0, -60, -120, 60], [35.0, 44, 3, 60, 160, 110], [36.4, 42, 2, 150, 560, 110], [38.15, 41, 4, 200, 680, 120]]);
  const shake = shakeFrom(s, [[S3.b, 8], [S3.o, 6], [S3.w, 8], ...S3.steps.map((t) => [t, 5] as [number, number]), [S3.gate, 10], [S3.back, 12]]);
  // 新手 Bot 踩着步骤卡往前跳
  let bot = botDrop(s, {i: 8, x: -1060, y: 180, at: 33.95, label: true, look: 0.5});
  if (bot) {
    let x = -1060, h = 0, sq = bot.sq;
    S3.hops.forEach((t, k) => {
      const q = clamp((s - t + 0.3) / 0.3);
      if (q > 0) { const from = k === 0 ? -1060 : STX[k - 1]; x = lerp(from, STX[k], q); if (q < 1) { h = 180 * 4 * q * (1 - q); sq = 1.12; } }
      const dt = s - t; if (dt > 0 && dt < 0.4) sq = 1 - 0.25 * Math.exp(-dt * 12) * Math.cos(dt * 30);
    });
    const onStone = s > S3.hops[0] - 0.01 ? 26 : 0;
    bot = {...bot, x, h: h + onStone + (s < 34.0 ? bot.h : 0), sq, look: s > S3.gate ? 1 : 0.6};
  }
  const fx = inkFx(s, [...S3.hops.map((t, k) => ({t, x: STX[k], y: 180, h: 26, n: 8, seed: 620 + k, speed: 380, up: 200, size: 5, dots: false} as Burst)), {t: S3.back, x: 960, y: 170, h: 120, n: 16, seed: 630, speed: 500, up: 300, size: 5, zhu: 1}]);
  const gate = appear(s, S3.gate - 0.15, 0.35);
  const cur = clamp((s - (S3.back + 0.05)) / 0.45);
  return (
    <World s={s} cam={cam} shake={shake} bots={bot ? [bot] : []} drops={fx.drops} decals={fx.dots}>
      <ChapterHead s={s} rx={cam.rx} num="判" words={[['beginner', S3.b], ['ops', S3.o], ['writing', S3.w]]} cn="教新手，一次一步" cnAt={S3.steps[0]} out={34.6} />
      {STX.map((x, k) => {
        const sl = slam(s, S3.steps[k], 0.16, 500);
        if (!sl.vis) return null;
        const lit = s > S3.hops[k] - 0.02;
        return (
          <Cube key={k} x={x} y={180} w={320} d={210} H={26} h={sl.h} tone={lit ? 'ink' : 'paper'}
            top={<div style={{display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap'}}>
              <span style={{fontFamily: BRUSH, fontSize: 64, color: lit ? PAPER2 : ZHU, lineHeight: 1}}>{'一二三四'[k]}</span>
              <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 36, color: lit ? PAPER2 : INK}}>{STEPS[k]}</span>
            </div>} />
        );
      })}
      {/* 关卡：登录 · 付款 */}
      {gate > 0 && (
        <Stand x={960} y={170} h={(1 - gate) * 300} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -190, bottom: 0, width: 380, padding: '26px 0 22px', background: PAPER2, border: `3px solid ${INK}`, borderRadius: 14, boxShadow: '0 10px 0 #1A1917',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: gate}}>
            <svg width={64} height={74} viewBox="0 0 64 74"><path d="M16 32 V22 a16 16 0 0 1 32 0 V32" fill="none" stroke={INK} strokeWidth={7} /><rect x={6} y={32} width={52} height={40} rx={8} fill={INK} /><circle cx={32} cy={50} r={5} fill={PAPER2} /></svg>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 46, color: INK, whiteSpace: 'nowrap'}}>登录 · 付款</div>
            {/* v2：只写四个字——四个空印位，「请本人来」时一起盖满 */}
            {s > S3.four && <div style={{display: 'flex', gap: 10, marginTop: 6}}>{'请本人来'.split('').map((c, k) => {
              const p = appear(s, S3.four + k * 0.06, 0.2), on = s > S3.back + k * 0.07;
              return <div key={k} style={{width: 66, height: 66, border: `3px ${on ? 'solid' : 'dashed'} ${ZHU}`, borderRadius: 6, background: on ? ZHU : 'transparent', color: PAPER2, fontFamily: BRUSH, fontSize: 50,
                display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${(0.6 + 0.4 * p) * (on ? 1 + 0.25 * Math.exp(-(s - S3.back - k * 0.07) * 14) : 1)}) rotate(${on ? -4 : 0}deg)`, filter: on ? 'url(#sealRough)' : undefined}}>{on ? c : ''}</div>;
            })}</div>}
          </div>
        </Stand>
      )}
      {cur > 0 && (
        <Stand x={lerp(1500, 1060, eout(cur))} y={300} h={lerp(260, 20, eout(cur))} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: 0, bottom: 0}}><CursorMark label="本人" size={110} /></div>
        </Stand>
      )}
    </World>
  );
};

// ====================== 肆 ops-case-notes ======================
const S4 = {a: 38.15, o: 38.92, c: 39.58, n: 39.94, pit: 40.88, mask: 41.86, write: 42.74, cols: [42.92, 43.12, 43.32, 43.5], keep: 43.94, end: 44.95};
export const Sk4: React.FC<{s: number}> = ({s}) => {
  const cam = camAt(s, [[38.15, 46, 5, 40, 0, -170], [40.5, 43, -2, 170, -420, 80], [41.6, 42, 0, 110, 330, 60], [43.6, 44, 3, 20, 330, -40], [44.95, 46, 4, -30, 320, -60]]);
  const shake = shakeFrom(s, [[S4.o, 6], [S4.c, 6], [S4.n, 8], [S4.pit + 0.3, 18], [S4.write, 8]]);
  // 踩坑：Bot 跳进墨坑，溅起墨
  let bot = botDrop(s, {i: 3, x: -820, y: 170, at: 39.9, look: 0.6});
  if (bot) {
    const q = clamp((s - S4.pit) / 0.32);
    const fall = clamp((s - S4.pit - 0.32) / 0.25);
    const out = clamp((s - 41.5) / 0.45);
    bot = {...bot, x: lerp(-820, -520, q) - 300 * eout(out), h: (q < 1 ? 170 * 4 * q * (1 - q) : -70 * ein(fall) * (1 - out) + 150 * 4 * out * (1 - out)), rot: 24 * fall * (1 - out), sq: q >= 1 && out <= 0 ? 0.82 : bot.sq};
  }
  const keeper = botDrop(s, {i: 10, x: 760, y: -120, at: S4.keep, look: -0.8});
  const fx = inkFx(s, [{t: 39.9, x: -820, y: 170, n: 12, seed: 640, speed: 450, up: 250, size: 6}, {t: S4.pit + 0.32, x: -520, y: 170, n: 60, seed: 641, speed: 900, up: 700, size: 9}]);
  const decals: Decal[] = [{x: -520, y: 170, t: S4.pit - 0.4, size: 620, img: 'pool.png', grow: 0.35, op: 0.95}, {x: -520, y: 170, t: S4.pit + 0.32, size: 900, img: 'splash2.png', grow: 0.15, op: 0.7}, ...fx.dots];
  const card = appear(s, S4.mask - 0.5, 0.4);
  const lift = eio(clamp((s - S4.keep + 0.3) / 0.6));
  const cols = ['真问题', '改法', '结果', '仍未解决'];
  return (
    <World s={s} cam={cam} shake={shake} bots={[bot, keeper].filter(Boolean) as BotD[]} drops={fx.drops} decals={decals}>
      <ChapterHead s={s} rx={cam.rx} num="判" words={[['ops', S4.o], ['case', S4.c], ['notes', S4.n]]} cn="走过的弯路，记下来" cnAt={S4.pit} out={40.6} />
      {/* 往届案例堆 */}
      {s > 41 && [0, 1].map((k) => (
        <Flat key={k} x={360 + k * 14} y={-160 - k * 10} h={4 + k * 8} w={560} hgt={300} rot={-4 + k * 5} scale={0.62}>
          <div style={{width: 560, height: 300, background: k ? PAPER2 : '#ECE6DA', border: `2px solid ${INK}`, borderRadius: 10, opacity: appear(s, 41 + k * 0.1), boxShadow: '0 6px 12px rgba(40,34,26,0.2)'}} />
        </Flat>
      ))}
      {card > 0 && (
        <Flat x={lerp(300, 380, lift)} y={lerp(110, -150, lift)} h={10 + 30 + 220 * Math.sin(Math.PI * lift)} w={980} hgt={470} rot={lerp(0, 2, lift)} scale={lerp(1, 0.62, lift) * (0.8 + 0.2 * card)}>
          <div style={{opacity: clamp(card * 2)}}>
            <Win w={980} h={470} title="案例 · 改稿踩坑">
              <div style={{position: 'absolute', inset: 0, padding: '22px 34px'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 20, fontFamily: SERIF, fontWeight: 900, fontSize: 30, color: INK, whiteSpace: 'nowrap'}}>
                  当事人：
                  {['张晓明', '李大伟'].map((n, k) => (
                    <span key={n} style={{position: 'relative'}}>{n}
                      {s > S4.mask + k * 0.14 && <img src={tex(`blot${k}.png`)} style={{position: 'absolute', left: -24, top: -34, width: 150, height: 110, transform: `scale(${eout(clamp((s - S4.mask - k * 0.14) / 0.2))})`}} />}
                    </span>
                  ))}
                  {s > S4.mask + 0.3 && <span style={{marginLeft: 10}}><Seal s={s} at={S4.mask + 0.3} text="名字抹掉" size={26} /></span>}
                </div>
                <div style={{display: 'flex', gap: 18, marginTop: 30}}>
                  {cols.map((c, k) => {
                    const p = appear(s, S4.cols[k], 0.25);
                    return (
                      <div key={c} style={{flex: 1, opacity: clamp(p * 2), transform: `translateY(${(1 - p) * 20}px)`, border: `2px solid ${k === 3 ? MIST : INK}`, borderRadius: 10, padding: '14px 16px', minHeight: 210}}>
                        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 30, color: k === 3 ? WASH : INK, whiteSpace: 'nowrap', marginBottom: 16}}>{c}</div>
                        {[0.9, 0.7, 0.8].map((w, j) => <div key={j} style={{height: 10, width: `${w * 100}%`, background: MIST, borderRadius: 5, marginBottom: 14}} />)}
                      </div>
                    );
                  })}
                </div>
              </div>
            </Win>
          </div>
        </Flat>
      )}
      {s > S4.keep + 0.2 && (
        <InkWord x={360} y={-330} h={20} rx={cam.rx} w={900} hgt={120} op={appear(s, S4.keep + 0.2)}>
          <div style={{fontFamily: BRUSH, fontSize: 92, color: INK, whiteSpace: 'nowrap'}}>留给下一个人</div>
        </InkWord>
      )}
    </World>
  );
};
