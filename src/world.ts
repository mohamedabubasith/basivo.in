// Shared, mutable state between the scroll code (Motion.tsx) and the 3D world (World.tsx,
// Holos.tsx). Motion writes, the render loop reads every frame; no React state, so nothing
// re-renders while it animates.
//
// `t` is the journey's position in stops: 0 = intro, 1..n = the plugin stations, n+1 = outro.
// Its fraction is the progress through that stop. Within a station:
//   0.02-0.10 the agent plugs in      0.12 / 0.30 / 0.48 the three beats start
//   0.64-0.70 it unplugs               0.70-0.96 it flies on, 0.72-1 the camera follows
export const world = {
  t: 0, // target, set from the scroll
  s: 0, // smoothed t, set by the render loop; everything visual reads this
  intro: 0, // 0..1 after the loader: particles gather into the agent, the modules pop in
  ready: false, // the 3D world has drawn its first frame; the loader waits for it
};

// How much scroll each kind of stop gets, in units of UNIT_VH viewport heights.
export const W_INTRO = 1;
export const W_STATION = 1.5;
export const W_OUTRO = 0.8;
export const UNIT_VH = 130;
export const totalUnits = (n: number) => W_INTRO + W_STATION * n + W_OUTRO;
// scroll progress (0..1) -> t
export function toT(p: number, n: number) {
  const x = p * totalUnits(n);
  if (x < W_INTRO) return x / W_INTRO;
  if (x < W_INTRO + W_STATION * n) return 1 + (x - W_INTRO) / W_STATION;
  return n + 1 + (x - W_INTRO - W_STATION * n) / W_OUTRO;
}

// t -> scroll progress (0..1)
export function toP(t: number, n: number) {
  const x = t < 1 ? t * W_INTRO : t < n + 1 ? W_INTRO + (t - 1) * W_STATION : W_INTRO + n * W_STATION + (t - n - 1) * W_OUTRO;
  return x / totalUnits(n);
}
// where in a station the scroll comes to rest: the job is done, the icon is lit
export const REST = 0.58;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// smoothstep from a to b
export const ss = (a: number, b: number, v: number) => {
  const x = clamp01((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const backOut = (x: number) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
// 0 -> 1 between a and b, with a little overshoot: for things that pop in
export const pop = (v: number, a: number, b: number) => backOut(clamp01((v - a) / (b - a)));
// in between a and b, out between c and d
export const win = (v: number, a: number, b: number, c: number, d: number) => ss(a, b, v) * (1 - ss(c, d, v));
