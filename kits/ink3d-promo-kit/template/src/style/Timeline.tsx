import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {FPS, clamp, ein, eout, InkDefs, Paper, Vignette} from './kit';
import {InkWipe} from './fx';
import {useInkFonts} from './fonts';

export type SceneEntry = {from: number; to: number; C: React.FC<{s: number}>};
const PRE = 0.26; // 墨漫过来（切点前）
const POST = 0.32; // 墨退开（切点后）

/** 水墨成片外壳：宣纸底 + 远山 + 场景串联 + 墨染转场 + 暗角 + 音频。每个场景拿到的 s 是场景内秒数。 */
export const InkTimeline: React.FC<{scenes: SceneEntry[]; end: number; bgm?: string; sfx?: string; mix?: string; fonts?: boolean; mountains?: number}> = ({scenes, end, bgm, sfx, mix, fonts = true, mountains = 1}) => {
  useInkFonts(fonts);
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const vol = (f: number) => interpolate(f, [0, 3, (end - 1.2) * FPS, end * FPS], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#F2EDE2', overflow: 'hidden'}}>
      <InkDefs />
      {mix ? <Audio src={mix} volume={vol} /> : (
        <>
          {bgm !== '' && <Audio src={bgm ?? staticFile('audio/ink_bgm.wav')} volume={vol} />}
          {sfx !== '' && <Audio src={sfx ?? staticFile('audio/ink_sfx.wav')} volume={1} />}
        </>
      )}
      <Paper s={s} mount={mountains} />
      {scenes.map(({from: a, to: b, C}, k) => {
        if (s < a - 0.01 || s >= b) return null;
        let sc = 1;
        if (k > 0 && s < a + POST) sc = 1.08 - 0.08 * eout(clamp((s - a) / POST));
        if (k < scenes.length - 1 && s > b - PRE) sc = 1 + 0.05 * ein(clamp((s - (b - PRE)) / PRE));
        return (
          <AbsoluteFill key={k} style={{transform: `scale(${sc})`}}>
            <C s={s - a} />
          </AbsoluteFill>
        );
      })}
      {scenes.slice(1).map(({from: a}, k) => (
        <InkWipe key={k} p={(s - (a - PRE)) / (PRE + POST)} dir={k % 2 ? -1 : 1} id={`w${k}`} />
      ))}
      <Vignette />
    </AbsoluteFill>
  );
};
