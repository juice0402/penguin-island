// ペンギン島：なかま どうしが 重ならない（12/22 しょーくん「ペンギンどうしが 同じマスに 入らない・すこし よける」）
// 止まっている なかまが、TUNE.spreadR より 近い 子から すこしずつ はなれる。立った 所（e.spA）から TUNE.spreadMax まで・立った マスの 中だけ
// 前後の マスに ならんで 重なって 見える 子（横の ずれ TUNE.spreadX より 小さく・前後 TUNE.spreadZ より 近い）は 横へ ずれる（カメラは 北から 見おろす）
// リーダーも 止まっている ときは よける。歩いている 子は よけないが、まわりの 止まっている 子は よける
// 交流の 相手どうし（同じ soc）は TUNE.spreadSoc まで 近くて よい（くっつく しぐさは そのまま・同じ 所には 立たない）
// 動かさない：中に いる・席や 乗り物の ある あそび（温泉・ベンチ・すべり台・ブランコ など）
import { ctx } from './state.js';
import { allEnts } from './penguins.js';
import { PLAY2 } from './play2.js';
import { TUNE } from './data/tune.js';

const FIXED = new Set(['bath', 'sit', 'slide', 'bigslide', ...Object.keys(PLAY2)]);
const FREE = new Set(['idle', 'work', 'eat', 'play']);

function movable(e) {
  if (e.moving || e.inside || e.pop > 0) return false;
  if (!FREE.has(e.state)) return false;
  return !(e.state === 'play' && e.play && FIXED.has(e.play.type));
}

export function updSpread(dt) {
  const G = ctx.G, R = TUNE.spreadR, L = allEnts().filter(e => e.P.root.visible && !e.inside);
  for (const e of L) { e.spX = 0; e.spZ = 0; if (!movable(e)) e.spA = null; else if (!e.spA) e.spA = { x: e.pos.x, z: e.pos.z }; }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], ma = !!a.spA, mb = !!b.spA; if (!ma && !mb) continue;
    const r = a.soc && a.soc === b.soc ? TUNE.spreadSoc : R;
    let dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), sa = ma && mb ? .5 : 1;
    if (d < 1e-3) { const ang = (i * 7 + j * 13) * 2.4; dx = Math.cos(ang) * 1e-3; dz = Math.sin(ang) * 1e-3; d = 1e-3; }   // ぴったり 同じ 所：きまった 向きに
    if (d < r) {   // 近すぎる：はなれる
      const p = (r - d) * sa, ux = dx / d, uz = dz / d;
      if (ma) { a.spX -= ux * p; a.spZ -= uz * p; }
      if (mb) { b.spX += ux * p; b.spZ += uz * p; }
    }
    const ax = Math.abs(dx);
    if (ax < TUNE.spreadX && Math.abs(dz) < TUNE.spreadZ) {   // 前後に ならんで 重なって 見える：横へ
      const sx = ax > 1e-3 ? Math.sign(dx) : ((i + j) % 2 ? 1 : -1), q = (TUNE.spreadX - ax) * sa;
      if (ma) a.spX -= sx * q;
      if (mb) b.spX += sx * q;
    }
  }
  const k = Math.min(1, dt * 5), gr = G.gr, M = TUNE.spreadMax;
  for (const e of L) {
    if (!e.spA || (!e.spX && !e.spZ)) continue;
    let x = e.pos.x + e.spX * k, z = e.pos.z + e.spZ * k;
    const ox = x - e.spA.x, oz = z - e.spA.z, o = Math.hypot(ox, oz);
    if (o > M) { x = e.spA.x + ox / o * M; z = e.spA.z + oz / o * M; }
    const [tx, ty] = gr.tileAt(x, z), [ax, ay] = gr.tileAt(e.spA.x, e.spA.z);
    if (tx !== ax || ty !== ay) continue;   // マスは かえない（仕事・運ぶ・道さがしは いまの マスの まま＝海や 建物にも 出ない）
    e.pos.x = x; e.pos.z = z;
  }
}
