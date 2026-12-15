// ペンギン島：段階が上がると流れてくる 大きな土地（data/stages.js の LANDS）と F の 小さな土地（rndland.js）。決まった岸に くっつく
// くっついた土地は G.lands（{ k, x, y }＝左上のマス）に入れて セーブ。開いたら rebuildLands で 形から つくりなおす
import { T, batch, pickBox } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { MAP } from './data/maps.js';
import { LANDS } from './data/stages.js';
import { landTile, mkIce, landBounds, mapOrigin, nodeModel } from './world.js';
import { rock, hole } from './models/stalls.js';
import { rndLand } from './rndland.js';

// ほれる物の 文字 → mkIce の種類（夜明けに生えなおす）
const FIELD = { o: 'stone', i: undefined, s: 'shell', k: 'kelp', t: 'wood', b: 'berry', h: 'yu', g: 'glacier' };
// 土地の表（段階の 大きな土地 LANDS か、F の 小さな土地 'r:<種>'）
export const landOf = k => LANDS[k] || rndLand(k);
const fieldModel = ch => nodeModel(FIELD[ch], false);

// くっついた土地の 地面は ぜんぶ 1つの まとめ描きに（土地が ふえても 描く回数が ふえない・ふつうの 流氷も drift.js から・12/15）
let mFor = null, mesh = null, allS = [];
export function mergeLand(S) {
  const G = ctx.G; if (mFor !== G) { mFor = G; mesh = null; allS = []; }
  allS.push(...S); if (mesh) { mesh.parent?.remove(mesh); mesh.dispose(); }
  mesh = batch(allS, G.world);
}

const isLand = (x, y) => { const G = ctx.G; return G.gr.inside(x, y) && G.grid[y][x] !== '~'; };

// どこに くっつくか（左上のマス）。海が ふさがっていたら（桟橋・流氷の 陸など）岸に そって 12マスまで ずらす。だめなら null
function spot(L) {
  const ew = L.side === 'e' || L.side === 'w';
  for (let n = 0; n <= 12; n++) for (const o of n ? [n, -n] : [0]) { const at = spotAt(L, ew ? 0 : o, ew ? o : 0); if (at) return at; }
  return null;
}
function spotAt(L, ox, oy) {
  const G = ctx.G, O = mapOrigin(), R = L.rows, h = R.length, w = R[0].length;
  const cx = O.ox + (MAP.rows[0].length >> 1) + (L.dx || 0) + ox, cy = O.oy + (MAP.rows.length >> 1) + (L.dy || 0) + oy;
  let x0 = cx - (w >> 1), y0 = cy - (h >> 1);
  const rowEnds = (r, last) => { const s = R[r]; let i = last ? s.length - 1 : 0; while (s[i] === '~' && i >= 0 && i < s.length) i += last ? -1 : 1; return i; };
  const colEnds = (c, last) => { let j = last ? h - 1 : 0; while (j >= 0 && j < h && R[j][c] === '~') j += last ? -1 : 1; return j; };
  // その岸の いちばん外の陸に 合わせる（行ごと・列ごとに 重ならず くっつく）
  if (L.side === 'e' || L.side === 'w') {
    let best = L.side === 'e' ? -1e9 : 1e9;
    for (let r = 0; r < h; r++) {
      const y = y0 + r; let lo = 1e9, hi = -1e9; for (let x = 0; x < G.W; x++) if (isLand(x, y)) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
      if (hi < 0) continue;
      best = L.side === 'e' ? Math.max(best, hi + 1 - rowEnds(r, false)) : Math.min(best, lo - 1 - rowEnds(r, true));
    }
    x0 = Math.abs(best) < 1e8 ? best : x0;
  } else {
    let best = L.side === 's' ? -1e9 : 1e9;
    for (let c = 0; c < w; c++) {
      const x = x0 + c; let lo = 1e9, hi = -1e9; for (let y = 0; y < G.H; y++) if (isLand(x, y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
      if (hi < 0) continue;
      best = L.side === 's' ? Math.max(best, hi + 1 - colEnds(c, false)) : Math.min(best, lo - 1 - colEnds(c, true));
    }
    y0 = Math.abs(best) < 1e8 ? best : y0;
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (R[j][i] === '~') continue; const x = x0 + i, y = y0 + j;
    if (x < 1 || y < 1 || x >= G.W - 1 || y >= G.H - 1 || G.grid[y][x] !== '~' || G.reserved.has(G.gr.key(x, y))) return null;
  }
  return [x0, y0];
}

// 形のマス [x, y, 文字]
function cells(L, x0, y0) {
  const out = []; L.rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '~') out.push([x0 + i, y0 + j, ch]); })); return out;
}

// 地面・大きな岩・つり穴を S に（見た目）。南の岸は つらら
function drawCells(L, list, add) {
  const G = ctx.G, gr = G.gr, rnd = ctx.rnd, own = new Set(list.map(([x, y]) => gr.key(x, y)));
  for (const [x, y, ch] of list) {
    const X = gr.wx(x), Z = gr.wz(y), south = !own.has(gr.key(x, y + 1));
    landTile(add, X, Z, ch !== 'F', south, ch === '.', [L.col[0], rnd() < .5 ? L.col[1] : L.col[2]]);
    if (ch === 'R') rock(add, X, Z);
    if (ch === 'F') hole(add, X, Z);
  }
}

// マスの中身を 島に入れる（地図の文字・つり穴・夜明けに生えなおす物）。fresh：岩と氷も 置く（開いたときは セーブから）
function settle(list, fresh) {
  const G = ctx.G, gr = G.gr;
  for (const [x, y, ch] of list) {
    G.grid[y][x] = ch === 'R' ? 'R' : ch === 'F' ? 'F' : '.';
    if (ch === 'F') { G.holes.push({ x, y }); G.pick.push(pickBox(G.world, 1, .4, 1, gr.wx(x), .2, gr.wz(y), { kind: 'tile', x, y })); }
    if (ch in FIELD) { const kind = FIELD[ch]; G.field.push([x, y, false, kind]); if (fresh) mkIce(x, y, false, false, kind); }
  }
}

// 流してくる（drift.js の updDrift が G.driftQ の { land } から）
export function spawnLand(key) {
  const G = ctx.G, gr = G.gr, L0 = landOf(key); if (!L0) return true;   // 表にない土地は すてる
  let L = L0, at = spot(L);
  if (!at) for (const side of 'ewns') { if (side === L0.side) continue; L = { ...L0, side }; at = spot(L); if (at) break; }   // ほかの岸も（大きな土地も・12/15 Codex #5 の 3）
  if (!at) return L0.rnd ? true : null;   // 小さな土地は 海が うまっていたら すてる
  const list = cells(L, at[0], at[1]), g = new T.Group(), S = [], add = (a, b, c, d, e, f, col) => S.push([a, b, c, d, e, f, col]);
  drawCells(L, list, add); const bm = batch(S, g);
  const items = [];
  for (const [x, y, ch] of list) {
    G.reserved.add(gr.key(x, y));
    if (ch in FIELD) { const m = fieldModel(ch); m.position.set(gr.wx(x), 0, gr.wz(y)); g.add(m); items.push(m); }
  }
  const D = TUNE.driftDist * 1.8, dir = { e: [1, 0], w: [-1, 0], s: [0, 1], n: [0, -1] }[L.side];
  g.position.set(dir[0] * D, 0, dir[1] * D); G.world.add(g);
  const d = { g, tiles: list.map(([x, y]) => [x, y]), cargo: [], items, ox: dir[0] * D, oz: dir[1] * D, t: 0, dur: TUNE.landSec, toast: L.toast, land: key, x0: at[0], y0: at[1], S, bm };
  G.drifts.push(d); ctx.fx.toast(L.toast); return d;
}

// くっついた（drift.js の dock から）
export function dockLand(d) {
  const G = ctx.G, gr = G.gr, L = landOf(d.land), list = cells(L, d.x0, d.y0);
  d.g.position.set(0, 0, 0); for (const m of d.items) d.g.remove(m);
  d.g.remove(d.bm); d.bm.dispose(); mergeLand(d.S);   // 流れている間の 地面は すてて、まとめ描きへ
  for (const [x, y] of list) G.reserved.delete(gr.key(x, y));
  settle(list, true); (G.lands ||= []).push({ k: d.land, x: d.x0, y: d.y0 });
  const c = list[Math.floor(list.length / 2)]; ctx.fx.chips({ x: gr.wx(c[0]), z: gr.wz(c[1]) }, 0xffffff, 16, 1.8);
  ctx.fx.toast(L.done); landBounds(); ctx.saveSoon?.();
}

// セーブから：くっついた土地の マス（ふつうの流氷の色で 描かないように）
export function landKeys() {
  const G = ctx.G, s = new Set();
  for (const l of G.lands || []) if (landOf(l.k)) for (const [x, y] of cells(landOf(l.k), l.x, l.y)) s.add(G.gr.key(x, y));
  return s;
}
// セーブから：くっついた土地を つくりなおす（岩と氷は セーブの ice から）
export function rebuildLands() {
  const G = ctx.G, S = [];
  for (const l of G.lands || []) {
    const L = landOf(l.k); if (!L) continue;
    const list = cells(L, l.x, l.y), add = (a, b, c, d, e, f, col) => S.push([a, b, c, d, e, f, col]);
    drawCells(L, list, add); settle(list, false);
  }
  if (S.length) mergeLand(S);
}
