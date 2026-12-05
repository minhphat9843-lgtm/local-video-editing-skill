/** 去句内停顿后的时间对照（未启用）。
 *  用法：在 MasterFull 里把 `const s = useCurrentFrame() / FPS;` 改成
 *        `const s = oldOf(useCurrentFrame() / FPS);`，
 *        并把 Root.tsx 里 DabingFull 的 durationInFrames 改成 Math.ceil(TW.newEnd * 30)，
 *        音频换成 tools/make_full_audio_tight_wip.py 生成的三轨。
 *  原理：画面仍按原时间轴（旧时间）写；每个剪口前后 0.3s 内平滑加速追上，字和动作保持对齐。 */
import TW from './timewarp.json';
export {TW};
export const oldOf = (t: number) => {
  let o = t;
  for (const c of TW.cuts) {
    const q = Math.min(1, Math.max(0, (t - c.p + TW.w) / (2 * TW.w)));
    o += c.r * q * q * (3 - 2 * q);
  }
  return o;
};
