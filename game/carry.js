// ペンギン島：はこぶ仕事（工事の材料・しかけ網の魚・すべり台のはしの物・できた料理）と、トントン
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { goAdj, goNear, rectAdj, deliverTo } from './jobs.js';
import { restack, faceTo, tileOf } from './penguins.js';
import { dropPoints, stuckPiles, takePile, takeNet, hub } from './logistics.js';
import { sites, stillNeed, ready, putIn, putStock, hammer, center } from './build.js';
import { takeReady, readyWaiting, tableFree, serve, updStock, iname, stockFull } from './kitchen.js';
import { updHud } from './hud.js';
import { sfx } from './sound.js';
import { nod } from './emote.js';
import { RECIPES } from './data/recipes.js';

// 大工事へは 料理に 使う物だけ TUNE.bigKeep のこす。板・石レンガなど 料理に 使わない物は 最後まで 運ぶ（12/15 Codex #5 の B2・しょーくん OK）
const FOOD = new Set(RECIPES.flatMap(r => Object.keys(r.need)));
const keepOf = (b, k) => b.def.big && FOOD.has(k) ? TUNE.bigKeep : 0;

const capOf = () => TUNE.helperCap;   // 頭に のせて 運ぶのは なかまだけ（12/14〜）
const near = (e, x, y) => { const [a, b] = tileOf(e); return Math.abs(a - x) + Math.abs(b - y); };

// 運びこむ所のまわり（いちばん近い所を goNear がえらぶ）
function dropTiles() { const out = []; for (const [x, y, w, h] of dropPoints()) out.push(...rectAdj(x, y, w, h)); return out; }

// 工事の仕事：材料を取りに行く・トントンする。見つけたら true
// small：大工事は のぞく（はこび係の いないときに ほかの係が 手つだうのは ふつうの工事だけ）
export function siteWork(e, small) {
  const list = sites().filter(b => !small || !b.def.big).sort((a, b) => near(e, a.x, a.y) - near(e, b.x, b.y));
  for (const b of list) if (siteFor(e, b)) return true;
  return false;
}
// この工事のために動く（頭の材料を入れる・取りに行く・トントン）。動いたら true
export function siteFor(e, b) {
  const G = ctx.G, s = G.kitchen.stock, around = rectAdj(b.x, b.y, b.w, b.h);
  if (ready(b)) { if (goNear(e, around, b.x, b.y, 'build')) { e.job = { b }; return true; } return false; }
  // リーダーは 上の欄（ためた物）から そのまま 入れる（12/14 しょーくん・頭には のせない）
  if (e === G.player) {
    if (Object.keys(stillNeed(b)).some(k => (s[k] || 0) > 0) && goNear(e, around, b.x, b.y, 'site')) { e.job = { b }; return true; }
    return false;
  }
  if (e.carry.some(k => (b.have[k] || 0) < (b.def.cost[k] || 0))) { if (goNear(e, around, b.x, b.y, 'site')) { e.job = { b }; return true; } }
  const need = stillNeed(b);
  if (Object.keys(need).some(k => (s[k] || 0) > keepOf(b, k)) && e.carry.length < capOf(e)) {
    const K = hub(); if (goNear(e, dropTiles(), K.x, K.y, 'take')) { e.job = { b }; return true; }
  }
  return false;
}

// はこび係の仕事：工事 → しかけ網 → すべり台のはし → できた料理。見つけたら true
export function carryWork(e) {
  const G = ctx.G;
  if (siteWork(e)) return true;
  let best = null, bd = 1e9;
  const fishOk = !stockFull('fish');
  for (const n of G.nets.values()) if (n.fish >= 2 && fishOk) { const d = near(e, n.x, n.y); if (d < bd) { bd = d; best = n; } }
  if (best && !taken('net', best.x, best.y, e) && goAdj(e, best.x, best.y, 'net')) return true;
  for (const p of stuckPiles()) if (!stockFull(p.k) && !taken('pile', p.x, p.y, e) && goAdj(e, p.x, p.y, 'pile')) return true;
  if (serveWork(e)) return true;
  return false;
}
const taken = (kind, x, y, e) => ctx.G.helpers.some(o => o !== e && o.target && o.target.kind === kind && o.target.x === x && o.target.y === y);

// できた料理をテーブルへ。見つけたら true
export function serveWork(e) {
  const G = ctx.G, K = G.kitchen;
  if (!readyWaiting() || !tableFree() || G.helpers.some(o => o !== e && o.target && o.target.kind === 'dish')) return false;
  return goAdj(e, K.x, K.y, 'dish');
}

// 着いたとき。うけもったら true
export function arriveCarry(e, think) {
  const tg = e.target, G = ctx.G, k = tg && tg.kind;
  if (k === 'take') {
    const b = e.job && e.job.b; if (!b || !b.site) { e.job = null; return think(e), true; }
    const need = stillNeed(b), s = G.kitchen.stock, cap = capOf(e), got = {};
    for (const [it, n] of Object.entries(need)) for (let i = 0; i < n && e.carry.length < cap && (s[it] || 0) > keepOf(b, it); i++) { s[it]--; e.carry.push(it); got[it] = (got[it] || 0) + 1; }
    restack(e); updStock(); updHud();
    if (!Object.keys(got).length) { e.job = null; return think(e), true; }
    ctx.fx.float(Object.entries(got).map(([a, n]) => iname(a) + n).join(' ') + ' もった', e.pos, 1.3);
    if (!goNear(e, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'site')) { e.job = null; think(e); }
    else e.job = { b };
    return true;
  }
  if (k === 'site') {
    const b = e.job && e.job.b; if (!b) return think(e), true;
    if (e === G.player) { if (Object.keys(putStock(b)).length) nod(e); } else putIn(b, e);   // リーダーは 入れたら うなずく（しゃべらない）
    restack(e); faceTo(e, b.x, b.y);
    if (ready(b)) { e.state = 'work'; e.t = 0; e.target.kind = 'build'; return true; }
    if (e === G.player) { const n = Object.entries(stillNeed(b)); if (n.length) ctx.fx.float(n.map(([a, m]) => iname(a) + m).join(' ') + ' たりない', e.pos, 1.8, 'warn'); }
    e.job = null; think(e); return true;
  }
  if (k === 'build') {
    const b = e.job && e.job.b; if (!b || !b.site) { e.job = null; return think(e), true; }
    const c = center(b); e.face = Math.atan2(c.X - e.pos.x, c.Z - e.pos.z); e.state = 'work'; e.t = 0; return true;
  }
  if (k === 'net') {
    const n = G.nets.get(G.gr.key(tg.x, tg.y)), m = n ? takeNet(n, capOf(e) - e.carry.length) : 0;
    for (let i = 0; i < m; i++) e.carry.push('fish');
    restack(e); faceTo(e, tg.x, tg.y); if (m) ctx.fx.float('さかな+' + m, e.pos, 1.3);
    if (!e.carry.length || !deliverTo(e)) think(e);
    return true;
  }
  if (k === 'pile') {
    for (const it of takePile(tg.x, tg.y, capOf(e) - e.carry.length)) e.carry.push(it);
    restack(e); if (!e.carry.length || !deliverTo(e, true)) think(e);
    return true;
  }
  if (k === 'dish') {
    const d = takeReady(e); faceTo(e, tg.x, tg.y);
    if (!d) return think(e), true;
    e.dish = d; restack(e);
    const T2 = G.table; if (!goAdj(e, T2.x, T2.y, 'serve')) { serve(d.kind, d.val); e.dish = null; restack(e); think(e); }
    return true;
  }
  if (k === 'serve') {
    const d = e.dish; faceTo(e, tg.x, tg.y);
    // テーブルが いっぱいで 4回まっても あかなければ、そのまま出す（のらない皿は いつもと同じく にぎわいに）
    if (d && (tableFree() || (e.sw = (e.sw || 0) + 1) > 4)) { e.sw = 0; serve(d.kind, d.val); e.dish = null; restack(e); ctx.fx.float('どうぞ', e.pos, 1.2); e.state = 'idle'; e.t = .4; return true; }
    e.state = 'idle'; e.t = 1; return true;
  }
  return false;
}

// トントン中（work の build）。終わったら true
export function workBuild(e, dt) {
  const b = e.job && e.job.b; if (!b || !b.site) { e.job = null; return true; }
  e.t += dt; if (e.t > .45) { e.t = 0; ctx.fx.chips(b.g.position, 0xd9b98a, 2, .7); sfx('hammer', b.g.position, e === ctx.G.player ? 1 : .6); }
  if (hammer(b, dt)) { e.job = null; return true; }
  return false;
}
