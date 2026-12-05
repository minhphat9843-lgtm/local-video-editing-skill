/**
 * 一人成队 · 派收核判版（配音 178.24s）全片总控。
 * 旧场景（v9 甲版）按「新秒 → 旧秒」分段线性映射复用：map 里每一对 [新, 旧] 是一个卡点。
 * 新场景（Hook17 / PSKP / Hi0–Hi3 / EndV2）直接用新配音时间。逐字时间见 docs/vo_pskp_word_timings.txt
 */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {FPS, InkDefs, Paper, Vignette, eio} from '../style/kit';
import {useInkFonts} from '../style/fonts';
import {OpenV2} from './Open';
import {Boom, Sk1, Sk2, Sk3, Sk4} from './A';
import {Four, Memo} from './B';
import {Use, Tools} from './C';
import {Team, Heart, EndV2} from './D';
import {Hook17, PSKP, Hi0, Hi1, Hi2, Hi3} from './New';
import {SUBS_T, SubsOn} from './subs';
import {SERIF, INK, INK2, PAPER2, clamp} from '../style/kit';

export type Warp = [number, number][];
/** 新秒 → 旧秒（两端按首尾段斜率外推，甩镜重叠时也连续） */
export const warp = (s: number, m: Warp) => {
  let i = 0;
  if (s >= m[m.length - 1][0]) i = m.length - 2;
  else while (i < m.length - 2 && s > m[i + 1][0]) i++;
  const [a, b] = [m[i], m[i + 1]];
  return a[1] + ((s - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
};

type Scene = {from: number; to: number; C: React.FC<{s: number}>; whip: boolean; map?: Warp};
export const SCENES2: Scene[] = [
  {from: 0, to: 3.45, C: Hook17, whip: false},
  {from: 3.45, to: 17.97, C: OpenV2, whip: true, map: [[3.45, 0], [5.29, 1.8], [5.95, 2.52], [6.35, 2.84], [7.41, 3.44], [7.81, 3.72], [9.29, 4.1], [9.73, 4.46], [11.1, 5.28], [12.17, 5.96], [13.25, 6.66], [13.89, 7.24], [15.09, 8.52], [15.75, 9.36], [16.13, 9.86], [16.5, 10.3], [16.85, 12.34], [17.97, 13.29]]},
  {from: 17.97, to: 24.6, C: Boom, whip: false, map: [[17.97, 13.29], [18.61, 13.74], [18.85, 13.8], [19.69, 14.38], [21.29, 15.3], [23.24, 16.54], [24.6, 17.75]]},
  {from: 24.6, to: 31.2, C: PSKP, whip: true},
  {from: 31.2, to: 36.75, C: Sk1, whip: true, map: [[31.2, 17.75], [31.74, 18.5], [31.95, 19.48], [32.15, 20.12], [32.9, 20.8], [33.86, 21.86], [34.82, 22.74], [35.34, 23.4], [35.86, 24.04], [36.3, 24.48], [36.5, 24.66], [36.75, 24.85]]},
  {from: 36.75, to: 47.05, C: Four, whip: true, map: [[36.75, 44.95], [37.1, 45.05], [37.98, 45.2], [39.02, 46.2], [39.78, 46.95], [41.94, 47.2], [43.22, 48.32], [44.1, 49.24], [45.02, 50.38], [45.6, 51.12], [46.18, 52.36], [46.5, 53.4], [46.9, 53.88], [47.05, 54.1]]},
  {from: 47.05, to: 52.4, C: Sk2, whip: true, map: [[47.05, 24.85], [47.42, 25.68], [47.7, 26.72], [47.9, 26.86], [48.54, 27.44], [49.46, 28.42], [50.0, 28.9], [50.94, 29.3], [51.62, 29.96], [51.9, 30.3], [52.4, 30.65]]},
  {from: 52.4, to: 61.6, C: Memo, whip: true, map: [[52.4, 54.3], [52.68, 54.48], [53.8, 55.38], [54.2, 55.68], [55.76, 56.66], [56.0, 57.0], [56.32, 57.24], [57.44, 57.98], [58.8, 59.22], [59.1, 59.62], [59.5, 60.44], [59.84, 61.54], [60.92, 62.74], [61.6, 63.5]]},
  {from: 61.6, to: 71.7, C: Sk3, whip: true, map: [[61.6, 30.65], [62.42, 31.46], [62.7, 32.46], [62.9, 32.7], [63.51, 33.42], [64.0, 34.0], [64.99, 34.44], [65.9, 35.42], [66.63, 36.1], [67.11, 36.46], [68.43, 36.75], [70.19, 37.24], [71.7, 38.15]]},
  {from: 71.7, to: 77.6, C: Sk4, whip: true, map: [[71.7, 38.15], [71.99, 38.92], [72.2, 39.58], [72.4, 39.94], [72.75, 40.88], [73.43, 41.36], [74.79, 41.86], [75.3, 42.74], [75.9, 43.5], [76.27, 43.94], [77.6, 44.95]]},
  {from: 77.6, to: 90.2, C: Use, whip: true, map: [[77.6, 66.5], [78.02, 66.72], [79.54, 67.92], [80.46, 69.1], [81.1, 70.3], [82.06, 70.86], [83.0, 72.02], [86.95, 75.4], [87.99, 75.98], [89.0, 77.2], [90.2, 77.82]]},
  {from: 90.2, to: 97.2, C: Tools, whip: true, map: [[90.2, 82.45], [90.35, 88.0], [90.75, 89.0], [90.9, 89.8], [92.15, 90.84], [93.8, 92.4], [94.11, 93.08], [95.51, 94.98], [96.27, 95.74], [97.2, 96.3]]},
  {from: 97.2, to: 102.0, C: Hi0, whip: true},
  {from: 102.0, to: 119.0, C: Hi1, whip: true},
  {from: 119.0, to: 131.0, C: Hi2, whip: true},
  {from: 131.0, to: 146.6, C: Hi3, whip: true},
  {from: 146.6, to: 158.1, C: Team, whip: true, map: [[146.6, 96.3], [146.94, 96.56], [147.7, 97.22], [148.98, 97.6], [150.3, 98.05], [152.14, 98.2], [152.6, 98.66], [153.3, 99.1], [155.0, 100.54], [156.46, 101.36], [157.38, 102.42], [158.1, 102.95]]},
  {from: 158.1, to: 170.8, C: Heart, whip: true, map: [[158.1, 102.95], [158.36, 103.02], [159.48, 104.22], [159.76, 104.68], [160.92, 105.44], [162.44, 106.34], [163.56, 107.72], [165.64, 109.64], [166.92, 110.88], [168.28, 112.0], [170.0, 113.58], [170.8, 114.2]]},
  {from: 170.8, to: 180.6, C: EndV2, whip: true},
];
export const FILM2_END = 180.6;
const W = 0.2; // 甩镜半宽（秒）

/** 双语字幕：中文在上、英文小一号在下，墨色字 + 宣纸色描边，贴底居中 */
const Subs: React.FC<{s: number}> = ({s}) => {
  const c = SUBS_T.find(([a, b]) => s >= a && s < b);
  if (!c) return null;
  const op = clamp((s - c[0]) / 0.06) * clamp((c[1] - s) / 0.06);
  const halo = `0 0 6px ${PAPER2}, 0 0 3px ${PAPER2}, 0 0 12px rgba(250,247,240,0.9)`;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 66, pointerEvents: 'none'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: op, whiteSpace: 'nowrap', padding: '10px 34px 12px', borderRadius: 14,
        background: 'rgba(246,242,233,0.86)', boxShadow: '0 0 26px 14px rgba(246,242,233,0.86)'}}>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 46, lineHeight: 1.2, color: INK, textShadow: halo, letterSpacing: 1}}>{c[2]}</div>
        {c[3] && <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 28, lineHeight: 1.2, color: INK2, textShadow: halo}}>{c[3]}</div>}
      </div>
    </AbsoluteFill>
  );
};

export const DabingPSKP: React.FC<{fonts?: boolean; subs?: boolean}> = ({fonts = true, subs = false}) => {
  useInkFonts(fonts);
  const s = useCurrentFrame() / FPS;
  const layers: React.ReactNode[] = [];
  let blur = 0;
  SCENES2.forEach(({from, to, C, map}, k) => {
    const next = SCENES2[k + 1];
    const inW = SCENES2[k].whip ? W : 0;
    const outW = next && next.whip ? W : 0;
    if (s < from - inW || s >= to + outW) return;
    const dir = k % 2 ? 1 : -1;
    let tx = 0;
    if (inW && s < from + inW) { const p = eio((s - (from - inW)) / (2 * inW)); tx = -dir * 1920 * (1 - p); blur = Math.max(blur, Math.sin(Math.PI * p) * 36); }
    if (outW && s > to - outW) { const p = eio((s - (to - outW)) / (2 * outW)); tx = (k + 1) % 2 ? 1920 * p : -1920 * p; blur = Math.max(blur, Math.sin(Math.PI * p) * 36); }
    layers.push(<AbsoluteFill key={k} style={{transform: tx ? `translateX(${tx}px)` : undefined}}><C s={map ? warp(s, map) : s} /></AbsoluteFill>);
  });
  return (
    <AbsoluteFill style={{background: '#EFEADF', overflow: 'hidden'}}>
      <InkDefs />
      <Audio src={staticFile('audio/pskp_vo.mp3')} />
      <Audio src={staticFile('audio/pskp_bgm.mp3')} volume={(f) => interpolate(f, [0, 2], [0, 1], {extrapolateRight: 'clamp'})} />
      <Audio src={staticFile('audio/pskp_sfx.mp3')} />
      <Paper s={s} mount={0.55} />
      {blur > 0.5 && <svg width={0} height={0} style={{position: 'absolute'}}><filter id="whipBlur" x="-10%" y="-5%" width="120%" height="110%"><feGaussianBlur stdDeviation={`${blur} ${blur * 0.06}`} /></filter></svg>}
      <SubsOn.Provider value={subs}><AbsoluteFill style={{filter: blur > 0.5 ? 'url(#whipBlur)' : undefined}}>{layers}</AbsoluteFill></SubsOn.Provider>
      <Vignette />
      {subs && <Subs s={s} />}
    </AbsoluteFill>
  );
};
