/** 96.3–123s：彩蛋（17 个 Bot 的班子）→ 情怀（一人成阵，合力成事）→ 片尾卡。时间为全片秒数。 */
import React from 'react';
import {Flat, Stand, camAt, clamp, lerp, eout, ein, eio, rnd, pop, SERIF, BRUSH, INK, INK2, WASH, MIST, ZHU, PAPER2} from '../style/kit';
import type {BotD} from '../style/kit';
import {InkWord, slam, BookAt, FloorStroke, ZhuStrike} from '../final/ink3d';
import type {Burst, Decal} from '../final/ink3d';
import {SubsOn} from './subs';
import {World, CursorMark, Seal, shakeFrom, punch, appear, inkFx, botDrop} from '../final/common';

// ====================== 彩蛋：17 个 Bot 的班子 ======================
const TM = {a: 96.3, duile: 96.56, four: 97.22, zuo: 97.6, cong: 98.2, wo: 98.66, n17: 99.1, banzi: 100.54, books: [101.36, 101.62, 102.06, 102.42], end: 102.95};
const OFF = Array.from({length: 10}, (_, k) => ({i: k + 1, x: (k - 4.5) * 245, y: -60}));
const SPC = Array.from({length: 6}, (_, k) => ({i: [11, 12, 13, 2, 5, 8][k], x: (k - 2.5) * 330, y: 280}));
const GROUPS = ['参谋室', '创作院', '内务部', '运营署', '顾问团', '机务处'];
export const Team: React.FC<{s: number}> = ({s}) => {
  const cam = camAt(s, [[96.3, 46, 0, 40, 0, 150], [97.9, 48, 0, -60, 0, 120], [98.6, 54, 0, -380, 0, -60], [100.4, 57, -3, -470, 0, 0], [101.3, 53, -1, -400, 0, 20], [102.95, 47, 2, -300, 0, 60]]);
  const shake = shakeFrom(s, [[TM.cong, 8], [TM.n17, 5]]);
  const bots: BotD[] = [];
  const chief = botDrop(s, {i: 0, x: 0, y: -400, at: TM.cong, size: 175, look: 0});
  if (chief) bots.push(chief);
  OFF.forEach((o, k) => { const b = botDrop(s, {i: o.i, x: o.x, y: o.y, at: TM.wo + k * 0.045, size: 118, look: Math.sin(s + k) * 0.3}); if (b) bots.push(b); });
  SPC.forEach((o, k) => { const b = botDrop(s, {i: o.i, x: o.x, y: o.y, at: TM.n17 + k * 0.06, size: 118, label: false, look: Math.sin(s * 0.8 + k) * 0.3, hops: k >= 1 && k <= 4 ? [TM.books[k - 1] - 0.4] : [], hopH: 160}); if (b) bots.push(b); });
  const fx = inkFx(s, [{t: TM.cong, x: 0, y: -400, n: 20, seed: 900, speed: 500, up: 300, size: 6}, ...TM.books.map((t, k) => ({t, x: SPC[k + 1].x, y: SPC[k + 1].y, h: 4, n: 34, seed: 905 + k, speed: 800, up: 600, size: 8} as Burst))]);
  const pits: Decal[] = TM.books.map((t, k) => ({x: SPC[k + 1].x, y: SPC[k + 1].y, t: t - 0.35, size: 420, img: 'pool.png', grow: 0.3, op: 0.9}));
  const lineP = (t: number) => clamp((s - t) / 0.45);
  const plate = (k: number) => appear(s, TM.banzi - 0.3 + k * 0.08, 0.25);
  return (
    <World s={s} cam={cam} shake={shake} bots={bots} drops={fx.drops} decals={[...pits, ...fx.dots]}>
      {/* 组织线：首席 → 职官 → 专项 */}
      <FloorStroke x={0} y={-300} len={200} th={22} rot={90} p={lineP(TM.wo - 0.1)} img="stroke1.png" op={0.55} />
      <FloorStroke x={0} y={-200} len={2400} th={26} p={lineP(TM.wo)} img="stroke0.png" op={0.55} />
      <FloorStroke x={0} y={130} len={1750} th={24} rot={180} p={lineP(TM.n17)} img="stroke2.png" op={0.5} />
      {GROUPS.map((g, k) => {
        const p = plate(k);
        if (p <= 0) return null;
        return (
          <Stand key={g} x={SPC[k].x} y={SPC[k].y + 120} h={(1 - p) * 120} rx={cam.rx} w={10} hgt={10}>
            <div style={{position: 'absolute', left: -90, bottom: 0, width: 180, textAlign: 'center', padding: '8px 0 10px', background: PAPER2, border: `2.5px solid ${INK}`, borderRadius: 8, opacity: p, boxShadow: '0 6px 0 #1A1917',
              fontFamily: SERIF, fontWeight: 900, fontSize: 40, color: INK, whiteSpace: 'nowrap'}}>{g}</div>
          </Stand>
        );
      })}
      {s > TM.n17 - 0.1 && (
        <InkWord x={0} y={-700} h={40 + (1 - appear(s, TM.n17)) * 260} rx={cam.rx} w={2200} hgt={220} op={appear(s, TM.n17)}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 150, color: INK, whiteSpace: 'nowrap', textShadow: '0 5px 0 #000'}}>
            <span style={{color: ZHU, textShadow: '0 5px 0 #7E2412'}}>17</span> 个 AI · 一回一回踩出来
          </div>
        </InkWord>
      )}
      {/* 对了，这四支 skill：四本册子先悬在镜头前，随后落回班子里 */}
      {s < TM.cong + 0.6 && [0, 1, 2, 3].map((k) => {
        const inP = eout(clamp((s - TM.duile - k * 0.1) / 0.45));
        const back = ein(clamp((s - TM.cong + 0.1 - k * 0.06) / 0.55));
        if (inP <= 0) return null;
        return <BookAt key={`in${k}`} x={lerp((k - 1.5) * 330, SPC[k + 1].x, back)} y={lerp(200, SPC[k + 1].y, back)} h={lerp(lerp(500, 110, inP), 0, back) + 10 * Math.sin(s * 2 + k)} rx={cam.rx} ry={-24 + 18 * Math.sin(s * 1.4 + k) + back * 540} scale={0.55 * (1 - 0.6 * back)} op={1 - clamp((back - 0.85) * 7)} seal={1} />;
      })}
      {s > TM.four - 0.1 && s < TM.cong + 0.3 && (
        <InkWord x={0} y={-120} h={30 + (1 - appear(s, TM.four)) * 200} rx={cam.rx} w={1200} hgt={150} op={appear(s, TM.four) * (1 - clamp((s - TM.zuo + 0.1) / 0.3))}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}>这些<span style={{fontFamily: BRUSH, fontSize: 120}}>规矩</span></div>
        </InkWord>
      )}
      {s > TM.zuo - 0.1 && s < TM.cong + 0.3 && (
        <InkWord x={0} y={-330} h={30 + (1 - appear(s, TM.zuo)) * 200} rx={cam.rx} w={1600} hgt={150} op={appear(s, TM.zuo) * (1 - clamp((s - TM.cong) / 0.3))}>
          <div style={{position: 'relative', fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}>
            没一条是<span style={{position: 'relative', display: 'inline-block'}}>坐着想<div style={{position: 'absolute', left: 0, right: 0, top: '55%'}}><ZhuStrike p={clamp((s - TM.zuo - 0.45) / 0.2)} w={290} thick={40} img="stroke2.png" rot={-5} /></div></span>出来的
          </div>
        </InkWord>
      )}
      {/* 踩坑：班子脚下洇出墨坑 */}
      {/* 四本 skill 从班子里一本本飘出来 */}
      {TM.books.map((t, k) => {
        const q = clamp((s - t) / 0.9);
        if (q <= 0) return null;
        const from = SPC[k + 1];
        return <BookAt key={k} x={lerp(from.x, (k - 1.5) * 300, eout(q))} y={lerp(from.y, 120, eout(q))} h={lerp(0, 420, eout(q)) + 10 * Math.sin(s * 2 + k)} rx={cam.rx} ry={(1 - eout(q)) * 360 - 20} scale={0.45} seal={1} glow={0.5} />;
      })}
    </World>
  );
};

// ====================== 情怀 ======================
const HT = {a: 102.95, wo: 103.02, shu: 103.66, buhui: 104.22, code: 104.68, zuo: 105.44, xiang: 106.34, ye: 107.72, dai: 108.1, dui: 109.02, yiren: 109.64, heli: 110.88, zuihou: 112.0, ren: 113.58, end: 114.2};
const ROWS = [[-260, -130], [260, -130], [-520, -280], [0, -280], [520, -280], [-780, -420], [-260, -420], [260, -420], [780, -420]];
export const Heart: React.FC<{s: number}> = ({s}) => {
  let cam = camAt(s, [[102.95, 63, 0, 140, 0, 140], [104.9, 60, -2, 120, 180, 140], [105.6, 48, -2, -20, -300, 200], [106.8, 44, 0, 60, 0, 120], [109.2, 43, 2, -260, 0, -200], [111.6, 41, -2, -320, 0, -240],
    [112.2, 46, 0, -260, 0, -60], [113.45, 50, 2, -80, 0, 100], [114.2, 50, 3, -40, 0, 120]]);
  cam = {...cam, z: cam.z + punch(s, HT.yiren, 170) + punch(s, HT.heli, 170) + punch(s, HT.ren, 90)};
  const shake = shakeFrom(s, [[HT.yiren, 40], [HT.heli, 40], [HT.ren, 16], [HT.buhui + 0.5, 6]]);
  // 光标“你”走到中间（三步一停）
  const walk = clamp((s - HT.zuo) / (HT.xiang + 0.3 - HT.zuo));
  const steps = 3;
  const stepP = walk * steps, si = Math.floor(stepP), sf = stepP - si;
  const curX = lerp(-900, 0, Math.min(1, (si + eio(Math.min(1, sf))) / steps));
  const curH = walk < 1 ? 40 * Math.sin(Math.PI * sf) : 0;
  const bots: BotD[] = [];
  ROWS.forEach(([x, y], k) => {
    const b = botDrop(s, {i: [0, 1, 4, 3, 6, 2, 8, 10, 12][k], x, y, at: HT.ye + k * 0.13, size: k === 0 ? 150 : 125, label: false, hops: [HT.yiren + 0.05 * k, HT.heli + 0.05 * k],
      look: s > HT.zuihou ? lerp(0, -0.7 * Math.sign(x), clamp((s - HT.zuihou) / 0.4)) : Math.sin(s + k) * 0.3});
    if (b) bots.push({...b, badge: k === 0});
  });
  const bursts: Burst[] = [{t: HT.yiren, x: -470, y: -600, n: 170, seed: 950, speed: 1600, up: 700, size: 12, zhu: 0.04}, {t: HT.heli, x: 470, y: -600, n: 170, seed: 951, speed: 1600, up: 700, size: 12, zhu: 0.04},
    {t: HT.ren, x: 0, y: 330, h: 4, n: 40, seed: 952, speed: 700, up: 400, size: 6, zhu: 1}];
  const fx = inkFx(s, bursts);
  const decals: Decal[] = [{x: -470, y: -560, t: HT.yiren, size: 1300, img: 'splash0.png', rot: 10, grow: 0.16, op: 0.8}, {x: 470, y: -560, t: HT.heli, size: 1300, img: 'splash1.png', rot: -30, grow: 0.16, op: 0.8}, ...fx.dots];
  const write = clamp((s - (HT.wo + 0.35)) / 0.75);
  const code = appear(s, HT.buhui, 0.25);
  const codeOut = clamp((s - (HT.code + 0.45)) / 0.5);
  const y1 = slam(s, HT.yiren, 0.15, 900), y2 = slam(s, HT.heli, 0.15, 900);
  const seal = s > HT.ren - 0.12 ? (s < HT.ren ? lerp(3, 1, ein((s - HT.ren + 0.12) / 0.12)) : 1 + 0.06 * Math.exp(-(s - HT.ren) * 8) * Math.cos((s - HT.ren) * 30)) : 0;
  return (
    <World s={s} cam={cam} shake={shake} bots={bots} drops={fx.drops} decals={decals}>
      {/* 我一个写书的：毛笔在纸上写出「写书」 */}
      {s < 106.2 && (
        <Flat x={-120} y={120} h={1} w={1100} hgt={480} rot={-4}>
          <div style={{width: 1100, height: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - clamp((s - 105.6) / 0.6)}}>
            <div style={{fontFamily: BRUSH, fontSize: 400, lineHeight: 1, color: INK, whiteSpace: 'nowrap', clipPath: `inset(-10% ${(1 - eout(write)) * 100}% -10% 0)`}}>写书</div>
          </div>
        </Flat>
      )}
      {/* 不会写代码：代码符号被朱砂划掉，化成淡墨 */}
      {code > 0 && codeOut < 1 && (
        <Flat x={660} y={120} h={1} w={620} hgt={300} rot={3}>
          <div style={{width: 620, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: code * (1 - codeOut), filter: `blur(${codeOut * 10}px)`, position: 'relative'}}>
            <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 210, color: WASH, whiteSpace: 'nowrap', position: 'relative'}}>{'</>'}
              <div style={{position: 'absolute', left: 0, right: 0, top: '52%'}}><ZhuStrike p={clamp((s - HT.code) / 0.2)} w={420} thick={50} img="stroke1.png" rot={-8} /></div>
            </div>
          </div>
        </Flat>
      )}
      {/* 光标“你” */}
      {s > HT.zuo - 0.2 && (
        <Stand x={curX} y={200} h={curH + 6 * Math.sin(s * 2)} rx={cam.rx} w={10} hgt={10}>
          <div style={{position: 'absolute', left: -20, bottom: 0, opacity: appear(s, HT.zuo - 0.2, 0.2), transform: `scale(${1 + 0.15 * Math.exp(-Math.max(0, s - HT.ren) * 5) * (s > HT.ren ? 1 : 0)})`, transformOrigin: '20% 100%'}}>
            <CursorMark label="你" size={150} />
          </div>
        </Stand>
      )}
      {/* 一人成阵，合力成事 */}
      {y1.vis && (
        <InkWord x={-470} y={-600} h={y1.h + 160 * clamp((s - HT.zuihou + 0.2) / 0.4)} rx={cam.rx} w={900} hgt={260} op={1 - clamp((s - HT.zuihou + 0.2) / 0.4)}>
          <div style={{fontFamily: BRUSH, fontSize: 200, lineHeight: 1, color: INK, whiteSpace: 'nowrap', transform: `scaleY(${y1.sq}) scaleX(${2 - y1.sq})`, transformOrigin: '50% 100%', textShadow: '0 6px 0 #000'}}>交得出去</div>
        </InkWord>
      )}
      {y2.vis && (
        <InkWord x={470} y={-600} h={y2.h + 160 * clamp((s - HT.zuihou + 0.2) / 0.4)} rx={cam.rx} w={900} hgt={260} op={1 - clamp((s - HT.zuihou + 0.2) / 0.4)}>
          <div style={{fontFamily: BRUSH, fontSize: 200, lineHeight: 1, color: ZHU, whiteSpace: 'nowrap', transform: `scaleY(${y2.sq}) scaleX(${2 - y2.sq})`, transformOrigin: '50% 100%', textShadow: '0 6px 0 #7E2412'}}>收得回来</div>
        </InkWord>
      )}
      {/* 最后拍板的，永远是人：朱砂大印压在纸上 */}
      {seal > 0 && (
        <Flat x={0} y={360} h={2 + (seal - 1) * 200} w={300} hgt={300} rot={-8} scale={seal}>
          <div style={{width: 300, height: 300, background: ZHU, color: PAPER2, fontFamily: BRUSH, fontSize: 230, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14,
            filter: 'url(#sealRough)', boxShadow: `inset 0 0 0 14px ${ZHU}, inset 0 0 0 22px ${PAPER2}`}}>人</div>
        </Flat>
      )}
      {s > HT.zuihou - 0.1 && (
        <InkWord x={0} y={-600} h={30 + (1 - appear(s, HT.zuihou)) * 200} rx={cam.rx} w={1500} hgt={150} op={appear(s, HT.zuihou)}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: INK, whiteSpace: 'nowrap', textShadow: '0 4px 0 #000'}}>最后拍板的，永远是<span style={{fontFamily: BRUSH, fontSize: 110, color: ZHU, textShadow: '0 4px 0 #7E2412'}}>人</span></div>
        </InkWord>
      )}
    </World>
  );
};

// ====================== 片尾 ======================
// v2：本场直接用新配音时间（不做映射）
const ED = {a: 170.8, xiang: 170.95, star: 171.35, n124: 172.63, n124e: 173.5, sou: 174.79, kw: 175.95, kw1: 177.9, url: 178.1, gai: 178.3, end: 180.6};
const KW = 'solo-to-team-skills';
export const EndV2: React.FC<{s: number}> = ({s}) => {
  const subsOn = React.useContext(SubsOn);
  const cam0 = camAt(s, [[170.8, 46, 0, -80, 0, -60], [172.4, 45, 0, -150, 0, 110], [174.6, 45, -1, -140, 0, 100], [177.9, 45, -2, -130, 0, 90], [180.6, 49, 2, -120, 0, 80]]);
  // 双语版：镜头拉远一点、往下看，整组画面上移，底部留给字幕
  const cam = subsOn ? {...cam0, z: cam0.z - 170, y: cam0.y + 120} : cam0;
  const shake = shakeFrom(s, [[ED.xiang + 0.1, 8], [ED.n124e, 8], [ED.url, 5]]);
  const bots: BotD[] = [];
  [10, 6, 2, 0, 4, 8, 12].forEach((i, k) => { const b = botDrop(s, {i, x: (k - 3) * 200, y: -60, at: ED.a + 0.1 + Math.abs(k - 3) * 0.08, size: i === 0 ? 135 : 110, label: false, hops: [ED.n124e + 0.05 + k * 0.04, ED.gai + 0.1 + k * 0.04]}); if (b) bots.push(b); });
  const title = appear(s, ED.xiang - 0.1, 0.4);
  const typed = KW.slice(0, Math.floor(clamp((s - ED.kw) / (ED.kw1 - ED.kw)) * KW.length));
  const bar = appear(s, ED.sou - 0.3, 0.35);
  const tail = clamp((s - ED.star) / 0.9);
  const n124 = Math.round(125 * eout(clamp((s - ED.n124) / (ED.n124e - ED.n124))));
  const fadeOut = clamp((s - 179.2) / 1.4);
  const fx = inkFx(s, [{t: ED.n124e, x: 330, y: 540, h: 10, n: 24, seed: 990, speed: 500, up: 320, size: 5, zhu: 0.6}]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - fadeOut * 0.85}}>
      <World s={s} cam={cam} shake={shake} bots={bots} drops={fx.drops} decals={fx.dots}>
        <InkWord x={0} y={-330} h={150 + (1 - title) * 260} rx={cam.rx} w={1800} hgt={250} op={title} shadow={0.35}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 200, lineHeight: 1, letterSpacing: -3, color: INK, whiteSpace: 'nowrap', textShadow: '0 6px 0 #000'}}>Solo to <span style={{color: ZHU, textShadow: '0 6px 0 #7E2412'}}>Team</span></div>
        </InkWord>
        <InkWord x={0} y={-300} h={(1 - appear(s, ED.xiang + 0.3, 0.3)) * 300} rx={cam.rx} w={900} hgt={180} op={appear(s, ED.xiang + 0.3, 0.3)} shadow={0.5}>
          <div style={{fontFamily: BRUSH, fontSize: 140, lineHeight: 1, color: INK, whiteSpace: 'nowrap'}}>一人成队</div>
        </InkWord>
        {/* 搜索条 */}
        {bar > 0 && (
          <Flat x={0} y={260} h={8} w={1200} hgt={250} scale={0.8 + 0.2 * bar}>
            <div style={{width: 1200, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: bar}}>
              <div style={{width: 1100, height: 120, borderRadius: 60, background: PAPER2, border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 40px', boxSizing: 'border-box', boxShadow: '0 12px 0 #1A1917'}}>
                <svg width={52} height={52} viewBox="0 0 52 52"><circle cx={22} cy={22} r={15} fill="none" stroke={INK} strokeWidth={6} /><path d="M33 33 L46 46" stroke={INK} strokeWidth={7} strokeLinecap="round" /></svg>
                <span style={{fontFamily: SERIF, fontWeight: 700, fontSize: 36, color: WASH, whiteSpace: 'nowrap'}}>GitHub 搜</span>
                <span style={{fontFamily: SERIF, fontWeight: 900, fontSize: 56, color: INK, whiteSpace: 'nowrap'}}>{typed}<span style={{opacity: s < ED.kw1 + 0.6 && (s * 3) % 1 > 0.5 ? 1 : 0}}>|</span></span>
              </div>
              <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 34, color: INK2, whiteSpace: 'nowrap', letterSpacing: 1, opacity: appear(s, ED.url, 0.35)}}>github.com/dabingfy-dot/solo-to-team-skills</div>
            </div>
          </Flat>
        )}
        {/* 上线 9 小时 · 获得 125 枚 star：一笔飞白写出来，数字滚到 125 */}
        <FloorStroke x={-40} y={470} len={1000} th={30} p={tail} img="stroke0.png" op={0.75} />
        {s > ED.star && (
          <Flat x={0} y={540} h={2} w={1500} hgt={140}>
            <div style={{width: 1500, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, fontFamily: BRUSH, fontSize: 92, color: INK, whiteSpace: 'nowrap', clipPath: `inset(-20% ${(1 - eout(tail)) * 100}% -20% 0)`}}>
              上线 <span style={{fontFamily: SERIF, fontWeight: 900}}>9</span> 小时 · 获得
              <span style={{fontFamily: SERIF, fontWeight: 900, color: ZHU, display: 'inline-block', minWidth: 170, textAlign: 'center', transform: `scale(${1 + 0.25 * Math.exp(-Math.max(0, s - ED.n124e) * 8) * (s > ED.n124e ? 1 : 0)})`}}>{n124}</span>
              枚 <span style={{display: 'inline-flex', alignItems: 'center', gap: 10}}><svg width={70} height={70} viewBox="0 0 24 24"><path d="M12 2.5 L14.9 8.6 L21.5 9.3 L16.6 13.8 L18 20.4 L12 17 L6 20.4 L7.4 13.8 L2.5 9.3 L9.1 8.6 Z" fill={s > ED.n124e ? ZHU : INK} /></svg>star</span>
            </div>
          </Flat>
        )}
      </World>
    </div>
  );
};
