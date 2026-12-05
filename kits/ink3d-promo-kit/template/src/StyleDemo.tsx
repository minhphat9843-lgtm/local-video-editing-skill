/**
 * 风格样片（无声，约 52 秒）：把成片里最能代表风格的几场按原时间截出来连播，
 * 用来快速看「水墨 3D」的镜头、砸字、墨滴、印章、立体卡片是什么样。
 * 每段 [场景组件, 场景内起点秒, 终点秒]；场景用的是全片绝对秒，这里只是平移过去。
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, InkDefs, Paper, Vignette} from './style/kit';
import {useInkFonts} from './style/fonts';
import {Hook17, PSKP, Hi1, Hi3} from './v2/New';
import {Boom} from './v2/A';
import {warp} from './v2/Film';

const BoomW: React.FC<{s: number}> = ({s}) => <Boom s={warp(s, [[17.97, 13.29], [18.61, 13.74], [18.85, 13.8], [19.69, 14.38], [21.29, 15.3], [23.24, 16.54], [24.6, 17.75]])} />;
const CUTS: [React.FC<{s: number}>, number, number][] = [
  [Hook17, 0, 3.45],
  [BoomW, 17.97, 24.6],
  [PSKP, 24.6, 31.2],
  [Hi1, 102.0, 119.0],
  [Hi3, 131.0, 146.6],
];
export const STYLE_DEMO_LEN = CUTS.reduce((a, [, f, t]) => a + t - f, 0);

export const StyleDemo: React.FC = () => {
  useInkFonts(true);
  let t = useCurrentFrame() / FPS;
  let node: React.ReactNode = null;
  for (const [C, f, to] of CUTS) {
    if (t < to - f) { node = <C s={f + t} />; break; }
    t -= to - f;
  }
  return (
    <AbsoluteFill style={{background: '#EFEADF', overflow: 'hidden'}}>
      <InkDefs />
      <Paper s={t} mount={0.55} />
      <AbsoluteFill>{node}</AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};
