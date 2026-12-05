import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

/** 字体：InkSerif（Noto Serif SC 700/900）+ InkBrush（马善政）。
 *  渲染 / Studio 里从 public/fonts 加载完整字库；单文件预览页由 build.py 注入子集字体，传 fonts={false} 跳过。 */
const FONTS: [string, string, string][] = [
  ['InkSerif', 'fonts/InkSerif-Black.woff2', '900'],
  ['InkSerif', 'fonts/InkSerif-Bold.woff2', '100 800'],
  ['InkBrush', 'fonts/InkBrush.woff2', '400'],
];
let loading: Promise<void> | null = null;
export const loadInkFonts = () => {
  if (!loading) {
    loading = Promise.all(FONTS.map(async ([family, file, weight]) => {
      const f = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight});
      await f.load();
      (document as any).fonts.add(f);
    })).then(() => undefined);
  }
  return loading;
};
export const useInkFonts = (enabled = true) => {
  const [handle] = useState(() => (enabled ? delayRender('ink fonts') : null));
  useEffect(() => {
    if (handle === null) return;
    loadInkFonts().then(() => continueRender(handle)).catch((e) => { console.error(e); continueRender(handle); });
  }, [handle]);
};
