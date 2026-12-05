import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {FPS, InkDefs, Paper, Vignette} from '../style/kit';
import {useInkFonts} from '../style/fonts';
import {Open13} from './Open13';

/** 原片 · 开场预览（0–13.33s）：配音 + 合成 BGM + 水墨音效 */
export const DabingOpen: React.FC<{fonts?: boolean; mix?: string}> = ({fonts = true, mix}) => {
  useInkFonts(fonts);
  const f = useCurrentFrame();
  const s = f / FPS;
  return (
    <AbsoluteFill style={{background: '#EFEADF', overflow: 'hidden'}}>
      <InkDefs />
      {mix ? <Audio src={mix} /> : (
        <>
          <Audio src={staticFile('audio/db_vo.wav')} />
          <Audio src={staticFile('audio/db_bgm.wav')} volume={(fr) => interpolate(fr, [0, 2], [0, 1], {extrapolateRight: 'clamp'})} />
          <Audio src={staticFile('audio/db_sfx.wav')} />
        </>
      )}
      <Paper s={s} mount={0.55} />
      <Open13 s={s} />
      <Vignette />
    </AbsoluteFill>
  );
};
