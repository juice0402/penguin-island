// ペンギン島：きせかえの 小さな絵（12/15 しょーくん「札を 絵つきの 棚に」）。data/wear.js の 箱を SVG に 描く（WebGL を 使わない・1回 描いたら とっておく）
// ななめ上 右から 見た 形（上の 面は 明るく・横は くらく）。うしろに ペンギンの 頭か 体を うすく 描いて、どこに 着るか わかるように
import { WEAR_OF, DYES, tone } from './data/wear.js';

const YAW = .42, EL = .42, cy = Math.cos(YAW), sy = Math.sin(YAW), ce = Math.cos(EL), se = Math.sin(EL);
const DIR = [sy * ce, se, cy * ce], R = [cy, 0, -sy], U = [-sy * se, ce, -cy * se];
const FACES = [[[1, 3, 7, 5], [1, 0, 0]], [[0, 4, 6, 2], [-1, 0, 0]], [[2, 6, 7, 3], [0, 1, 0]], [[0, 1, 5, 4], [0, -1, 0]], [[4, 5, 7, 6], [0, 0, 1]], [[0, 2, 3, 1], [0, 0, -1]]];
const LIT = [.82, .7, 1.14, .6, 1, .6];
// うしろの ペンギン（頭と 目もとは 頭・首は 体と 頭の 下）
// うすい 色の ペンギン（すけさせると 中の 箱が 見えるので、色を うすくする）
const HEAD = [[.4, .3, .36, 0, .15, 0, 0x8e98a6], [.3, .15, .04, 0, .12, .18, 0xf4f6f8], [.06, .07, .02, -.08, .155, .205, 0x5b6470], [.06, .07, .02, .08, .155, .205, 0x5b6470], [.12, .04, .1, 0, .1, .24, 0xf5b27a]];
const BODY = [[.46, .44, .4, 0, .29, 0, 0x8e98a6], [.34, .34, .05, 0, .27, .2, 0xf4f6f8], ...HEAD.map(b => { const c = b.slice(); c[4] += .49; return c; })];
const FOCUS = { head: [-.24, .24, -.02, .5], eye: [-.24, .24, .02, .32], neck: [-.3, .3, .26, .62] };   // 見せる はんい（x0 x1 y0 y1）

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const hex = (c, k) => { const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + ((f(c >> 16) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255)).toString(16).padStart(6, '0'); };
function faces(boxes, list, base) {
  for (const [w, h, d, x, y, z, col, rz = 0] of boxes) {
    const c = Math.cos(rz), s = Math.sin(rz), P = [];
    for (let i = 0; i < 8; i++) { const lx = (i & 1 ? .5 : -.5) * w, ly = (i & 2 ? .5 : -.5) * h, lz = (i & 4 ? .5 : -.5) * d; P.push([x + lx * c - ly * s, y + lx * s + ly * c, z + lz]); }
    FACES.forEach(([ix, n], fi) => {
      const N = [n[0] * c - n[1] * s, n[0] * s + n[1] * c, n[2]]; if (dot(N, DIR) <= .001) return;
      const pts = ix.map(i => P[i]), mid = pts.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]);
      list.push({ z: dot(mid, DIR) + (base ? -.01 : 0), pts: pts.map(p => [dot(p, R), -dot(p, U)]), fill: hex(col, LIT[fi]), base });
    });
  }
}
const cache = new Map();
// key：id か id~色。じぶんの 色が きまった 箱の 色に なおして 描く
export function wearIcon(key) {
  if (cache.has(key)) return cache.get(key);
  const [id, dy] = key.split('~'), w = WEAR_OF[id]; if (!w) return '';
  const m0 = dy ? DYES[dy].c : w.c, boxes = w.box.map(b => { const q = b.slice(); q[6] = q[6] === 0 ? m0 : q[6] < 3 ? tone(m0, q[6]) : q[6]; return q; });
  const list = []; faces(w.slot === 'neck' ? BODY : HEAD, list, true); faces(boxes, list, false);
  // 見せる はんい：着る物と その場所を あわせて 少し ゆとり
  const F = FOCUS[w.slot], cs = [];
  for (const [bw, bh, bd, x, y, z] of boxes) for (const ax of [-.5, .5]) for (const ay of [-.5, .5]) for (const az of [-.5, .5]) { const p = [x + ax * bw, y + ay * bh, z + az * bd]; cs.push([dot(p, R), -dot(p, U)]); }
  for (const x of [F[0], F[1]]) for (const y of [F[2], F[3]]) for (const z of [-.2, .2]) cs.push([dot([x, y, z], R), -dot([x, y, z], U)]);
  let x0 = Math.min(...cs.map(p => p[0])), x1 = Math.max(...cs.map(p => p[0])), y0 = Math.min(...cs.map(p => p[1])), y1 = Math.max(...cs.map(p => p[1]));
  const sz = Math.max(x1 - x0, y1 - y0) * 1.12, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  list.sort((a, b) => a.z - b.z);
  const f = v => v.toFixed(3);
  const svg = `<svg viewBox="${f(mx - sz / 2)} ${f(my - sz / 2)} ${f(sz)} ${f(sz)}" aria-hidden="true">` +
    list.map(q => `<polygon points="${q.pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${q.fill}" stroke="${q.fill}" stroke-width=".004"/>`).join('') + '</svg>';
  cache.set(key, svg); return svg;
}
