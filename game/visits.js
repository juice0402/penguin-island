// ペンギン島：島を深くする C の できごと（行商の舟・流れ星・宝の流氷）と、めずらしい かざりの 動き
// 行商：岸に そった 3マスの海に 舟（タップ → リーダーが 岸へ → こうかんの札＝作業台の札の trade）。こうかんは G.trade（その日だけ・セーブ）
// 流れ星：夜に 画面の上を 流れる #star（タップで おねがい → 次の朝 宝の流氷・events.js の newDay）
// 宝の流氷：宝箱（ひろうと まだない めずらしい かざり＋材料・data/trade.js）
import { T } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { ITEMS } from './data/items.js';
import { BUILDINGS } from './data/buildings.js';
import { OFFERS, TRADE_N, RARE, RARE_PRICE, WEAR_PRICE, TREASURE } from './data/trade.js';
import { WEAR_OF } from './data/wear.js';
import { hasWear, giveWear, wearLeft } from './wear.js';
import { boatModel } from './models/critters.js';
import { addStock, updStock, addNigi, stockCapOf } from './kitchen.js';
import { hub } from './logistics.js';
import { tileOf } from './penguins.js';
import { goNear } from './jobs.js';
import { openCraft, closeCraft, craftMode } from './craft.js';
import { sfx, jingle } from './sound.js';
import { updHud } from './hud.js';
import { hop } from './emote.js';
import { iconImg } from './modelicon.js';
import { wearIcon } from './wearicon.js';

const iname = k => ITEMS[k]?.name || k;
// ためた物に 入れる（はじめての物は 上の帯にも）。入った数
export function gain(k, n) {
  const G = ctx.G, got = addStock(k, n);
  if (got && !G.unlock.has(k)) { G.unlock.add(k); }
  return got;
}
// まだない めずらしい かざりを 1つ もらう（ぜんぶ あれば null）
function rareLeft() { return RARE.filter(t => BUILDINGS[t] && !ctx.G.unlock.has(BUILDINGS[t].need)); }
function giveRare(t) {
  const G = ctx.G, d = BUILDINGS[t]; if (!d) return; G.unlock.add(d.need);
  ctx.fx.toast(d.name + 'を 手に入れた！'); document.getElementById('buildBtn')?.classList.add('new'); addNigi(1);
}

// 岸に そった 3マスの海（3×1 か 1×3・岸の すぐそば）。いちばん 島の まん中に近い所 [x, y, w, h]
export function shoreSpot() {
  const G = ctx.G, gr = G.gr, c = hub(), land = (x, y) => gr.inside(x, y) && G.grid[y][x] !== '~';
  let best = null, bd = 1e9;
  for (const [w, h] of [[3, 1], [1, 3]]) for (let y = 2; y < G.H - 4; y++) for (let x = 2; x < G.W - 4; x++) {
    let ok = true, touch = 0;
    for (let j = 0; j < h && ok; j++) for (let i = 0; i < w; i++) {
      const X = x + i, Y = y + j; if (G.grid[Y][X] !== '~' || G.reserved.has(gr.key(X, Y))) { ok = false; break; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (land(X + a, Y + b)) touch++;
    }
    if (!ok || touch < 2) continue;
    const d = Math.abs(x + (w >> 1) - c.x) + Math.abs(y + (h >> 1) - c.y); if (d < bd) { bd = d; best = [x, y, w, h]; }
  }
  return best;
}

// ---------- 行商の舟 ----------
let boat = null;
// きょうの こうかん（G.trade）：ふつうの こうかんを TRADE_N - 1 こ（わたす物を 手に入れたことが ある物だけ）＋ めずらしい かざり1つ
function makeTrade() {
  const G = ctx.G, r = ctx.rnd, has = k => G.unlock.has(k) || (G.kitchen.stock[k] || 0) > 0;
  const pool = OFFERS.filter(o => Object.keys(o.give).every(has)).sort(() => r() - .5);
  const list = pool.slice(0, TRADE_N - 1).map(o => ({ give: o.give, get: o.get }));
  const left = rareLeft(); if (left.length) list.push({ give: RARE_PRICE, rare: left[Math.floor(r() * left.length)] });
  for (let i = 0; i < 6 && list.filter(o => o.wear).length < 2; i++) { const w = wearLeft('peddler'); if (w && !list.some(o => o.wear === w)) list.push({ give: WEAR_PRICE, wear: w }); }   // きせかえ 2つまで（12/15）
  G.trade = { day: G.day, list, done: list.map(() => 0) };
}
export function boatIn(resume) {
  const G = ctx.G, gr = G.gr, at = shoreSpot(); if (!at) return;
  if (!G.trade || G.trade.day !== G.day) makeTrade();
  const [x0, y0, w, h] = at, g = new T.Group(), m = boatModel(); m.rotation.y = w > 1 ? 0 : Math.PI / 2; g.add(m);
  const X = gr.wx(x0) + (w - 1) / 2, Z = gr.wz(y0) + (h - 1) / 2, L = Math.hypot(X, Z) || 1, dx = X / L * 10, dz = Z / L * 10;
  g.position.set(X + (resume ? 0 : dx), 0, Z + (resume ? 0 : dz)); G.world.add(g);
  g.userData.pick = { kind: 'boat' }; G.pick.push(g);
  const keys = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = gr.key(x0 + i, y0 + j); keys.push(k); G.reserved.add(k); }
  const who = m.userData.who; who.face = 0;
  boat = { g, m, who, X, Z, dx, dz, t: resume ? 4 : 0, out: false, keys, rect: [x0, y0, w, h], bell: !resume };
}
export function boatOut(now) {
  if (!boat) return; const G = ctx.G;
  if (craftMode() === 'trade') closeCraft();
  if (now) { boat.g.parent?.remove(boat.g); const i = G.pick.indexOf(boat.g); if (i >= 0) G.pick.splice(i, 1); for (const k of boat.keys) G.reserved.delete(k); boat = null; return; }
  boat.out = true; boat.t = 0;
}
function updBoat(dt) {
  if (!boat) return; const b = boat, t = ctx.t; b.t += dt;
  const k = Math.min(1, b.t / 4), e = 1 - Math.pow(1 - k, 3), q = b.out ? e : 1 - e;
  b.g.position.set(b.X + b.dx * q, Math.sin(t * 1.4) * .04, b.Z + b.dz * q); b.m.rotation.z = Math.sin(t * 1.1) * .03;
  if (b.out && k >= 1) { boatOut(true); return; }
  if (b.bell && k >= 1) { b.bell = false; sfx('bell', b.g.position); }
  // 商人は リーダーが 近いと 手をふる
  const P = ctx.G.player, near = Math.hypot(P.pos.x - b.X, P.pos.z - b.Z) < 3.2, W = b.who;
  W.ar.rotation.z = near ? 2.4 + Math.sin(t * 14) * .35 : W.ar.rotation.z * .9;
  W.head.rotation.y = Math.sin(t * .6) * .4;
}
// 舟が いて まだ 帰らない（こうかん できる）
export const boatHere = () => !!boat && !boat.out;
// タップ：リーダーが 舟の前の岸へ → こうかんの札（行けなければ その場で）
export function tapBoat() {
  const G = ctx.G, P = G.player; if (!boat || boat.out) return;
  const [x0, y0, w, h] = boat.rect, tiles = [];
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) tiles.push([x0 + i, y0 + j]);
  ctx.fx.mark(boat.X, boat.Z);
  if (!goNear(P, tiles, x0 + (w >> 1), y0 + (h >> 1), 'trade')) openCraft('trade');
}

// こうかんの札（craft.js の draw から）。カード：{ id, name, cost, desc, ok, done }
export function tradeCards() {
  const G = ctx.G, T2 = G.trade, s = G.kitchen.stock, cap = stockCapOf(); if (!T2) return [];
  return T2.list.map((o, i) => {
    const done = !!T2.done[i], pay = Object.entries(o.give).every(([k, n]) => (s[k] || 0) >= n);
    // full：わたした あとに ぜんぶ 入らない（12/15 Codex #5 の 7）
    const full = o.get && Object.entries(o.get).some(([k, n]) => cap - ((s[k] || 0) - (o.give[k] || 0)) < n), owned = o.rare ? G.unlock.has(BUILDINGS[o.rare].need) : o.wear ? hasWear(o.wear) : false;
    const name = o.rare ? BUILDINGS[o.rare].name : o.wear ? WEAR_OF[o.wear].name : Object.entries(o.get).map(([k, n]) => iname(k) + n).join('・');
    const icon = o.rare ? iconImg('b:' + o.rare) : o.wear ? wearIcon(o.wear) : ITEMS[Object.keys(o.get)[0]]?.icon || '';   // 小さな 絵（12/15 しょーくん）
    return { id: String(i), name, icon, give: o.give, done: done || owned, ok: !done && !owned && pay && !full, desc: done || owned ? 'こうかんした' : full ? 'いっぱい' : o.rare ? 'めずらしい かざり' : o.wear ? 'きせかえ' : 'こうかん' };
  });
}
export function doTrade(id) {
  const G = ctx.G, T2 = G.trade, i = +id, o = T2?.list[i], c = tradeCards()[i]; if (!o || !c || !c.ok || !boatHere()) return false;   // 舟が 帰ったら できない
  for (const [k, n] of Object.entries(o.give)) G.kitchen.stock[k] -= n;
  if (o.rare) giveRare(o.rare);
  else if (o.wear) giveWear(o.wear);
  else { const got = Object.entries(o.get).map(([k, n]) => iname(k) + '+' + gain(k, n)); ctx.fx.float(got.join(' '), G.player.pos, 1.6, 'big'); }
  T2.done[i] = 1; sfx('chest'); ctx.fx.hearts(G.player.pos); updStock(); updHud(); ctx.saveSoon?.();
  return true;
}

// ---------- 宝箱 ----------
// ひろった（drift.js の pickupAt から）
export function openChest(P) {
  const G = ctx.G, r = ctx.rnd, left = rareLeft(), pick = TREASURE[Math.floor(r() * TREASURE.length)];
  sfx('chest', P.pos); jingle('friend'); ctx.fx.hearts(P.pos); ctx.fx.chips(P.pos, 0xffd04a, 14, 1.4);
  const got = Object.entries(pick).map(([k, n]) => iname(k) + '+' + gain(k, n));
  ctx.fx.float('宝箱！', P.pos, 1.4, 'big'); hop(P); setTimeout(() => ctx.fx.float(got.join(' '), P.pos, 1.8), 500);
  if (left.length) giveRare(left[Math.floor(r() * left.length)]); else addNigi(1);
  const w = wearLeft('chest'); if (w) giveWear(w);   // きせかえ（12/15）
  updStock(); updHud(); ctx.saveSoon?.();
}
export const treasurePlan = () => ({ plan: ['treasure', 'wood', 'fishbox'], shape: [3, 2], toast: 'キラキラの 流氷が くる！' });

// ---------- 流れ星 ----------
let starEl = null, star = null, starWait = 2;
function mountStar() {
  starEl = document.createElement('button'); starEl.type = 'button'; starEl.id = 'star'; starEl.hidden = true; starEl.setAttribute('aria-label', '流れ星');
  document.getElementById('app').appendChild(starEl);
  starEl.addEventListener('pointerdown', e => { e.stopPropagation(); wish(); });
}
function wish() {
  const G = ctx.G; if (!star || star.got) return; star.got = true; starEl.classList.add('got');
  if (G.evGot) { sfx('star'); return; }
  G.evGot = 1; sfx('wish'); ctx.fx.toast('おねがい したよ！ あしたの 朝に…'); ctx.fx.hearts(G.player.pos); ctx.saveSoon?.();
}
function updStar(dt, on) {
  if (!starEl) mountStar();
  if (star) {
    star.t += dt; const k = star.t / TUNE.starSec, e = k * k * (3 - 2 * k);
    starEl.style.transform = `translate(${star.x0 + (star.x1 - star.x0) * e}px,${star.y0 + (star.y1 - star.y0) * e}px) rotate(${star.a}rad)`;
    starEl.style.opacity = Math.min(1, k * 6, (1 - k) * 4).toFixed(2);
    if (k >= 1) { star = null; starEl.hidden = true; starEl.classList.remove('got'); }
    return;
  }
  if (!on) { starWait = 2; return; }
  if ((starWait -= dt) > 0) return;
  starWait = TUNE.starEvery * (.7 + ctx.rnd() * .6);
  const W = innerWidth, H = innerHeight, r = ctx.rnd, x0 = W * (.55 + r() * .4), y0 = H * (.12 + r() * .12), x1 = x0 - W * (.5 + r() * .2), y1 = y0 + H * (.16 + r() * .1);
  star = { t: 0, x0, y0, x1, y1, a: Math.atan2(y1 - y0, x1 - x0), got: false };
  starEl.hidden = false; sfx('star');
}

// ---------- 毎こま ----------
let shine = 0;
export function updVisits(dt, id) {
  const G = ctx.G; updBoat(dt); updStar(dt, id === 'star' && G.player.state !== 'sleep');
  // 宝箱は キラキラ・舵は くるくる・星の石は ちらちら
  if ((shine -= dt) <= 0) {
    shine = .45;
    for (const d of G.drifts) for (const c of d.cargo) if (c.kind === 'treasure') ctx.fx.chips(c.m.getWorldPosition(new T.Vector3()), 0xfff2a8, 2, .6);
    for (const c of G.cargo.values()) if (c.kind === 'treasure') ctx.fx.chips(c.m.position, 0xfff2a8, 2, .6);
  }
  for (const b of G.blds) if (!b.site && b.m.userData.spin) b.m.userData.spin.rotation.z += dt * .7;
}
export function visitsReset() { boatOut(true); star = null; if (starEl) starEl.hidden = true; }
export function starNow(sec = 0) { starWait = sec; }   // 場面の確かめ用
