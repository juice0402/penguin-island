// ペンギン島：工房（data/works.js の表で動く）。しょくにん係の なかま・タップした リーダーが そばで 働くと、
// ためた物（in）を使って 新しい物（out）を ためた物に入れる。進みは 工房ごと（b.wt・セーブしない）
import { T } from '../engine/core.js';
import { ctx } from './state.js';
import { WORKS } from './data/works.js';
import { ITEMS } from './data/items.js';
import { addStock, stockFull, updStock } from './kitchen.js';
import { center } from './build.js';
import { updHud } from './hud.js';
import { sfx } from './sound.js';
import { TUNE } from './data/tune.js';
import { clockK } from './meisho.js';   // 時計塔が あると 早い

// できている工房（handShops：働く子が いる工房＝auto でない物）
export const shops = () => ctx.G.blds.filter(b => b.def.work && !b.site);
export const workOf = b => WORKS[b.def.work];
export const handShops = () => shops().filter(b => !workOf(b).auto);
// 動かせないわけ（動かせるときは ''）：材料が たりない・できる物が いっぱい
export function whyIdle(b) {
  const w = workOf(b), s = ctx.G.kitchen.stock;
  const lack = Object.entries(w.in).filter(([k, n]) => (s[k] || 0) < n).map(([k]) => ITEMS[k]?.name || k);
  if (lack.length) return lack.join('・') + 'が たりない';
  return Object.keys(w.out).some(stockFull) ? 'いっぱい！' : '';
}
export const canWork = b => !whyIdle(b);

// 1こま 働く（e：働く子・b：工房）。もう働けないとき true
export function workTick(e, b, dt) {
  const G = ctx.G; if (!b || b.site || !b.def.work || !G.blds.includes(b) || !canWork(b)) return true;   // 工房で なくなった（道に かわった など）ら やめる
  const w = workOf(b), c = center(b), me = e === G.player;
  b.wt = (b.wt || 0) + dt * clockK(); busy(b, w, dt);
  e.tick = (e.tick || 0) - dt;
  if (e.tick <= 0) { e.tick = .45; ctx.fx.chips({ x: c.X, z: c.Z }, w.chip, 3, .7); sfx(w.sfx, b.g.position, me ? .7 : .4); }
  if (b.wt < w.time) return false;
  b.wt = 0; produce(b, w); e.joy = .35;
  return !canWork(b);
}
// 働いている間の 動き：製材台の 丸のこ（userData.saw）・燻製小屋の けむり（w.smoke・userData.chimney）
const tip = new T.Vector3();
function busy(b, w, dt) {
  const u = b.m.userData; if (u.saw) u.saw.rotation.z -= dt * 14;
  if (w.smoke) puff(b, dt);
}
function puff(b, dt) {
  const u = b.m.userData; if (u.chimney && (b.puff = (b.puff || 0) - dt) <= 0) { b.puff = .5; tip.copy(u.chimney); b.m.localToWorld(tip); ctx.fx.steam(tip.x, tip.y, tip.z); }
}
// 1回ぶん できた：材料を へらして できた物を ためた物へ
function produce(b, w) {
  const G = ctx.G, c = center(b), s = G.kitchen.stock, got = [];
  for (const [k, n] of Object.entries(w.in)) s[k] -= n;
  for (const [k, n] of Object.entries(w.out)) {
    addStock(k, n); got.push((ITEMS[k]?.name || k) + '+' + n);
    if (!G.unlock.has(k)) { G.unlock.add(k); ctx.fx.toast((ITEMS[k]?.name || k) + ' ゲット！'); }   // はじめての物は 上の帯にも出る
  }
  ctx.fx.float(got.join(' '), { x: c.X, z: c.Z }, 1.4); ctx.fx.chips({ x: c.X, z: c.Z }, w.chip, 8, 1.1);
  updStock(); updHud();
}

// だれも 働かなくても できる工房（塩田：ひるだけ・温室：いつも）。毎こま
const sunny = () => ctx.G.clock >= TUNE.sunFrom && ctx.G.clock < TUNE.sunTo;
export function updWorks(dt) {
  for (const b of shops()) {
    const w = workOf(b); if (!w.auto) continue;
    const run = (!w.sun || sunny()) && canWork(b);
    if (run) { b.wt = (b.wt || 0) + dt * clockK(); if (b.wt >= w.time) { b.wt = 0; produce(b, w); sfx(w.sfx, b.g.position, .5); } }
    const u = b.m.userData, k = Math.min(1, (b.wt || 0) / w.time);
    if (u.salt) u.salt.scale.y = .05 + .95 * k;
    if (u.crop) u.crop.scale.y = .45 + .55 * k;   // 温室の 芽が のびる
    if (run && w.smoke) puff(b, dt);
  }
}
// リーダーが タップしたときの ひとこと
export const autoInfo = b => whyIdle(b) || (workOf(b).sun && !sunny() ? 'ひるに できるよ' : Math.floor((b.wt || 0) / workOf(b).time * 100) + '%');
