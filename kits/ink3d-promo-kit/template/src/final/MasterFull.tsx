import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {FPS, InkDefs, Paper, Vignette, clamp, eio} from '../style/kit';
import {useInkFonts} from '../style/fonts';
import {Open13} from './Open13';
import {Boom, Sk1, Sk2, Sk3, Sk4} from './ScenesA';
import {Four, Memo} from './ScenesB';
import {Use, Pack, Tools} from './ScenesC';
import {Team, Heart, End} from './ScenesD';

/** 全片场景表（全片秒数）。whip=是否用甩镜转场（开场→爆点是同一镜头，直接接） */
export const SCENES: {from: number; to: number; C: React.FC<{s: number}>; whip: boolean}[] = [
  {from: 0, to: 13.29, C: Open13, whip: false},
  {from: 13.29, to: 17.75, C: Boom, whip: false},
  {from: 17.75, to: 24.85, C: Sk1, whip: true},
  {from: 24.85, to: 30.65, C: Sk2, whip: true},
  {from: 30.65, to: 38.15, C: Sk3, whip: true},
  {from: 38.15, to: 44.95, C: Sk4, whip: true},
  {from: 44.95, to: 54.3, C: Four, whip: true},
  {from: 54.3, to: 66.5, C: Memo, whip: true},
  {from: 66.5, to: 77.82, C: Use, whip: true},
  {from: 77.82, to: 82.45, C: Pack, whip: true},
  {from: 82.45, to: 96.3, C: Tools, whip: true},
  {from: 96.3, to: 102.95, C: Team, whip: true},
  {from: 102.95, to: 114.2, C: Heart, whip: true},
  {from: 114.2, to: 123.0, C: End, whip: true},
];
export const FULL_END = 123.0;
const W = 0.2; // 甩镜半宽（秒）

export const DabingFull: React.FC<{fonts?: boolean}> = ({fonts = true}) => {
  useInkFonts(fonts);
  const s = useCurrentFrame() / FPS;
  const layers: React.ReactNode[] = [];
  let blur = 0;
  SCENES.forEach(({from, to, C}, k) => {
    const next = SCENES[k + 1];
    const inW = SCENES[k].whip ? W : 0;
    const outW = next && next.whip ? W : 0;
    if (s < from - inW || s >= to + outW) return;
    const dir = k % 2 ? 1 : -1;
    let tx = 0;
    if (inW && s < from + inW) { const p = eio((s - (from - inW)) / (2 * inW)); tx = -dir * 1920 * (1 - p); blur = Math.max(blur, Math.sin(Math.PI * p) * 36); }
    if (outW && s > to - outW) { const p = eio((s - (to - outW)) / (2 * outW)); tx = (k + 1) % 2 ? 1920 * p : -1920 * p; blur = Math.max(blur, Math.sin(Math.PI * p) * 36); }
    layers.push(<AbsoluteFill key={k} style={{transform: tx ? `translateX(${tx}px)` : undefined}}><C s={s} /></AbsoluteFill>);
  });
  return (
    <AbsoluteFill style={{background: '#EFEADF', overflow: 'hidden'}}>
      <InkDefs />
      <Audio src={staticFile('audio/full_vo.mp3')} />
      <Audio src={staticFile('audio/full_bgm.mp3')} volume={(f) => interpolate(f, [0, 2], [0, 1], {extrapolateRight: 'clamp'})} />
      <Audio src={staticFile('audio/full_sfx.mp3')} />
      <Paper s={s} mount={0.55} />
      {blur > 0.5 && <svg width={0} height={0} style={{position: 'absolute'}}><filter id="whipBlur" x="-10%" y="-5%" width="120%" height="110%"><feGaussianBlur stdDeviation={`${blur} ${blur * 0.06}`} /></filter></svg>}
      <AbsoluteFill style={{filter: blur > 0.5 ? 'url(#whipBlur)' : undefined}}>{layers}</AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};
