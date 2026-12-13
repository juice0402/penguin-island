// ペンギン島：道を ふさがないか（建てるモードで 置く・移す／夜明けに 氷や木が 生えなおす）
// いま 行ける 建物・つり穴・作業台・ペンギンに、ふさいだ あとも 行けるか。数えるのは まん中（hub）の となりから
// すべり台は はしごの前と 下りる所が 歩けること（下りる所が 海だと 海の上に 立ってしまう）
import { ctx } from './state.js';
import { BUILDINGS } from './data/buildings.js';
import { dims, blocks, doorTiles } from './build.js';
import { hub } from './logistics.js';
import { tileOf } from './penguins.js';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const ring = (x, y, w, h) => { const o = []; for (let i = 0; i < w; i++) o.push([x + i, y - 1], [x + i, y + h]); for (let j = 0; j < h; j++) o.push([x - 1, y + j], [x + w, y + j]); return o; };
// 行かないと 使えない 建物（道・すべり台・桟橋と、あそばない かざりは いらない）
const needs = def => (blocks(def) || def.on === 'F') && (!def.instant || !!def.play);
const isSlide = def => def.play === 'slide' || def.play === 'bigslide';

// すべり台の はしごの前と 下りる所 [[x,y],[x,y]]（回した向きの はしの 外。life.js・meisho.js の 動きと 同じ）
export function slideEnds(def, x, y, rot) {
  const gr = ctx.G.gr, [w, h] = dims(def, rot), X = gr.wx(x) + (w - 1) / 2, Z = gr.wz(y) + (h - 1) / 2, a = rot * Math.PI / 2;
  return [-(def.w / 2 + .5), def.w / 2 + .4].map(l => gr.tileAt(X + l * Math.cos(a), Z - l * Math.sin(a)));
}

// walk2 で 歩けるマスのうち、hub の となりから 行ける所（1 が 行ける）
function reach(walk2) {
  const G = ctx.G, W = G.W, H = G.H, seen = new Uint8Array(W * H), q = [], c = hub();
  const add = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const k = y * W + x; if (seen[k] || !walk2(x, y)) return; seen[k] = 1; q.push(k); };
  for (const [dx, dy] of D4) add(c.x + dx, c.y + dy);
  for (let i = 0; i < q.length; i++) { const k = q[i], x = k % W, y = (k / W) | 0; for (const [dx, dy] of D4) add(x + dx, y + dy); }
  return seen;
}
const hit = (m, ts) => { const G = ctx.G; return ts.some(([x, y]) => x >= 0 && y >= 0 && x < G.W && y < G.H && m[y * G.W + x]); };

// 行けないと こまる所（マスの 組。どれか 1つに 行ければ よい）
function targets(skip, under) {
  const G = ctx.G, out = [];
  for (const b of G.blds) {
    if (b === skip || !needs(b.def)) continue;
    out.push(b.def.door ? doorTiles(b.x, b.y, b.w, b.h, b.rot) : ring(b.x, b.y, b.w, b.h));
    if (isSlide(b.def)) for (const t of slideEnds(b.def, b.x, b.y, b.rot)) out.push([t]);
  }
  for (const o of G.holes) out.push(ring(o.x, o.y, 1, 1));
  // 氷・木・岩など ほれる物：つながった かたまりごとに、どこか 1つから ほれれば よい（本島は 生えなおさないので とじこめない）
  const seen = new Set(), gr = G.gr;
  for (const [k, q] of G.ice) {
    if (seen.has(k)) continue; seen.add(k); const acc = [], st = [q];
    while (st.length) { const c = st.pop(); for (const [dx, dy] of D4) { const X = c.x + dx, Y = c.y + dy, kk = gr.key(X, Y), n = G.ice.get(kk); if (!n) acc.push([X, Y]); else if (!seen.has(kk)) { seen.add(kk); st.push(n); } } }
    out.push(acc);
  }
  out.push(ring(G.bench.x, G.bench.y, 1, 1));
  for (const e of [G.player, ...G.helpers]) {   // 置く所に 立っている子は 歩いて 出るので 見ない
    if (e.inside) continue; const t = G.gr.walk(...tileOf(e)) || !e.stand ? tileOf(e) : e.stand;
    if (!under || !under(...t)) out.push([t]);
  }
  return out;
}
// いま まん中から 歩いて 行ける マス（1 が 行ける・y*W+x）。流氷が くっつく所（drift.js）
export const reachNow = () => reach(ctx.G.gr.walk);
// 前（いま）は 行けたのに、あと（walk2）では 行けなくなる所が あるか
function cuts(after, skip, under) {
  const before = reach(ctx.G.gr.walk);
  return targets(skip, under).some(ts => hit(before, ts) && !hit(after, ts));
}

// 置けるか（道のこと。置けるときは ''）。whyNot（build.js）の あとに 見る。skip：移している建物
export function wayNot(type, x, y, rot, skip) {
  const G = ctx.G, gr = G.gr, def = BUILDINGS[type], [w, h] = dims(def, rot);
  const old = skip && blocks(skip.def) ? skip : null;
  if (!blocks(def) && !old) return '';
  const inR = (X, Y, b) => X >= b.x && Y >= b.y && X < b.x + b.w && Y < b.y + b.h, me = { x, y, w, h };
  const walk2 = (X, Y) => {
    if (blocks(def) && inR(X, Y, me)) return false;
    if (gr.walk(X, Y)) return true;
    if (!old || !inR(X, Y, old)) return false;   // 移す前の 場所は あく
    const c = G.grid[Y][X], k = gr.key(X, Y); return (c === '.' || c === 'P') && !G.ice.has(k) && !G.deco.has(k);
  };
  if (isSlide(def) && slideEnds(def, x, y, rot).some(([a, c]) => !gr.inside(a, c) || !walk2(a, c))) return 'すべり台の 両はしを あけてね';
  const after = reach(walk2);
  if (needs(def) && !hit(after, def.door ? doorTiles(x, y, w, h, rot) : ring(x, y, w, h))) return 'ここには 行けないよ';
  return cuts(after, skip, (X, Y) => blocks(def) && inR(X, Y, me)) ? '道が ふさがるよ' : '';
}

// 夜明けに (x,y) に 氷や木が 生えると、道が ふさがるか（world.js の regrowOne）
export function regrowCuts(x, y) {
  const gr = ctx.G.gr;
  return cuts(reach((X, Y) => !(X === x && Y === y) && gr.walk(X, Y)));
}
