import React from 'react';
import {Composition} from 'remotion';
import {InkTimeline} from './style/Timeline';
import {TemplateScene} from './template/TemplateScene';
import {StyleDemo, STYLE_DEMO_LEN} from './StyleDemo';

const TemplateDemo: React.FC = () => <InkTimeline scenes={[{from: 0, to: 6, C: TemplateScene}]} end={6} bgm="" sfx="" />;

// 模板不带配音：成片总控示例在 src/v2/Film.tsx（派收核判版），做新片时照它写自己的 Film 再在这里注册
export const Root: React.FC = () => (
  <>
    <Composition id="StyleDemo" component={StyleDemo} durationInFrames={Math.round(STYLE_DEMO_LEN * 30)} fps={30} width={1920} height={1080} />
    <Composition id="InkTemplate" component={TemplateDemo} durationInFrames={180} fps={30} width={1920} height={1080} />
  </>
);
