// ペンギン島：なかまの自動の仕事と、みんなで使う動き（歩く・ほる・釣る・運ぶ・助ける）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { ROLES, ROLE, ITEMS } from './data/items.js';
import { C } from './data/colors.js';
import { item, crack } from './models/items.js';
import { allEnts, tileOf, faceTo, mkHelper, restack } from './penguins.js';
import { removeIce } from './world.js';
import { updStock } from './kitchen.js';
import { updHud, hint } from './hud.js';

// 道にそって進む。着いたら true
export function stepPath(e, dt, sp) {
  if (!e.path.length) return true;
  const gr = ctx.G.gr, [px, py] = e.path[0], gx = gr.wx(px), gz = gr.wz(py);
  const dx = gx - e.pos.x, dz = gz - e.pos.z, d = Math.hypot(dx, dz), st = sp * dt;
  if (d <= st) { e.pos.x = gx; e.pos.z = gz; e.path.shift(); }
  else { e.pos.x += dx / d * st; e.pos.z += dz / d * st; e.face = Math.atan2(dx, dz); }
  return !e.path.length;
}

// (x,y) のとなりへ行く。ほかのペンギンが立つ所はなるべくさける。調理台のうしろは料理係の場所
export function goAdj(e, x, y, kind) {
  const G = ctx.G, gr = G.gr, cand = gr.adj(x, y); if (!cand.length) return false;
  const taken = new Set(); for (const o of allEnts()) if (o !== e && o.stand) taken.add(gr.key(o.stand[0], o.stand[1]));
  let goals = new Set(cand.filter(c => !taken.has(gr.key(c[0], c[1]))).map(c => gr.key(c[0], c[1])));
  if (!goals.size) goals = new Set(cand.map(c => gr.key(c[0], c[1])));
  if (kind !== 'cook' && G.kitchen && goals.size > 1) goals.delete(gr.key(G.kitchen.x, G.kitchen.y - 1));
  const [sx, sy] = tileOf(e), p = gr.bfs(sx, sy, goals); if (!p) return false;
  e.path = p; e.target = { x, y, kind }; e.stand = p.length ? p[p.length - 1] : [sx, sy]; e.state = 'walk';
  return true;
}

// 決まったマス (gx,gy) へ行って (x,y) で仕事をする
export function goTo(e, gx, gy, x, y, kind) {
  const gr = ctx.G.gr; if (!gr.walk(gx, gy)) return false;
  for (const o of allEnts()) if (o !== e && o.stand && o.stand[0] === gx && o.stand[1] === gy) return false;
  const [sx, sy] = tileOf(e), p = gr.bfs(sx, sy, new Set([gr.key(gx, gy)])); if (!p) return false;
  e.path = p; e.target = { x, y, kind }; e.stand = [gx, gy]; e.state = 'walk';
  return true;
}

// いちばん近い氷（ほかの子がねらっている氷は少し遠いあつかい）
export function nearestIce(e) {
  const G = ctx.G, gr = G.gr, [sx, sy] = tileOf(e), dist = gr.distMap(sx, sy); let best = null, bd = 1e9;
  const taken = new Set(allEnts().filter(o => o !== e && o.target && o.target.kind === 'ice').map(o => gr.key(o.target.x, o.target.y)));
  for (const b of G.ice.values()) {
    if (b.grow < 1) continue; let d = 1e9;
    for (const [ax, ay] of gr.adj(b.x, b.y)) { const dd = dist.get(gr.key(ax, ay)); if (dd !== undefined && dd < d) d = dd; }
    if (d < 1e9 && taken.has(gr.key(b.x, b.y))) d += 6;
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}

function wander(h) {
  const gr = ctx.G.gr, [sx, sy] = tileOf(h), opts = [];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && gr.walk(sx + dx, sy + dy)) opts.push(gr.key(sx + dx, sy + dy));
  if (opts.length) {
    const p = gr.bfs(sx, sy, new Set([opts[Math.floor(ctx.rnd() * opts.length)]]));
    if (p && p.length) { h.path = p; h.target = { kind: 'walk' }; h.stand = p[p.length - 1]; h.state = 'walk'; return; }
  }
  h.state = 'idle'; h.t = 1;
}

// 新しいなかまは、いま足りない仕事を自分でえらぶ（同じなら表の順）
export function pickRole() {
  const G = ctx.G, s = G.kitchen.stock, n = {}; for (const r of ROLES) n[r] = 0; for (const h of G.helpers) n[h.role]++;
  const need = { fish: 3 - (s.fish || 0), ice: 3 - (s.ice || 0), cook: (s.fish || 0) + (s.ice || 0) > 2 ? 2 : 0 };
  let best = ROLES[0], bs = -1e9;
  for (const r of ROLES) { const sc = (need[r] || 0) - n[r] * 3; if (sc > bs) { bs = sc; best = r; } }
  return best;
}

// 氷を1回たたく。こわれたら true
export function hitIce(b, e) {
  const G = ctx.G, fx = ctx.fx; b.hp--; b.shake = .18; fx.chips(b.g.position, C.ice, 4, .9);
  if (b.hp > 0) { crack(b.g, ctx.rnd); return false; }
  removeIce(b); fx.chips(b.g.position, C.ice, 10, 1.3); fx.chips(b.g.position, 0xffffff, 5, 1);
  const cap = e === G.player ? TUNE.pcap : TUNE.helperCap, n = Math.max(0, Math.min(2, cap - e.carry.length));
  for (let i = 0; i < n; i++) e.carry.push('ice'); restack(e);
  if (n) fx.float('こおり+' + n, e.pos, 1.2);
  if (b.p) rescue(b);
  return true;
}

function rescue(b) {
  const h = mkHelper(b.x, b.y, pickRole()); h.pop = .7; h.state = 'idle'; h.t = .9; h.face = 0;
  ctx.fx.float('！', h.pos, 1.1, 'big');
  if (ctx.G.helpers.length === 1) ctx.fx.toast('はじめての なかま！ いっしょに くらそう'); 
  ctx.fx.toast('じぶんで ' + ROLE[h.role].name + 'を えらんだよ'); updHud(); hint();
}

export function catchFish(e, tg) {
  const G = ctx.G, gr = G.gr, fx = ctx.fx; e.carry.push('fish'); restack(e);
  const hx = gr.wx(tg.x), hz = gr.wz(tg.y);
  fx.chips({ x: hx, z: hz }, 0x9fd8ff, 6, 1.2);
  const f = item('fish'); f.position.set(hx, .1, hz); G.world.add(f); fx.part(f, (e.pos.x - hx) * 1.6, 4, (e.pos.z - hz) * 1.6, .55, 12, 9);
  fx.float('さかな+1', e.pos, 1.3);
}

// 頭に積んだ物をキッチンにわたす
export function deliver(e) {
  if (!e.carry.length) return;
  const G = ctx.G, K = G.kitchen, n = {};
  for (const k of e.carry) { K.stock[k] = (K.stock[k] || 0) + 1; n[k] = (n[k] || 0) + 1; }
  e.carry = []; restack(e); updStock(); updHud();
  ctx.fx.float(Object.entries(n).map(([k, c]) => (ITEMS[k] ? ITEMS[k].name : k) + '+' + c).join(' '), { x: G.gr.wx(K.x), z: G.gr.wz(K.y) }, 1.6);
  if (e === G.player) { hint(); if (!G.toldCook) { G.toldCook = true; ctx.fx.toast('キッチンに いるあいだ、りょうりが すすむよ'); } }
}

// なかまが次の仕事を決める
export function think(h) {
  const G = ctx.G, K = G.kitchen;
  if (h.carry.length >= ROLE[h.role].full && goAdj(h, K.x, K.y, 'drop')) return;
  if (h.role === 'fish') {
    let best = null, bn = 1e9;
    for (const o of G.holes) {
      const n = G.helpers.filter(z => z !== h && z.target && z.target.kind === 'fish' && z.target.x === o.x && z.target.y === o.y).length + ctx.rnd() * .5;
      if (n < bn && G.gr.adj(o.x, o.y).length) { bn = n; best = o; }
    }
    if (best && goAdj(h, best.x, best.y, 'fish')) return;
  } else if (h.role === 'ice') {
    const b = nearestIce(h); if (b && goAdj(h, b.x, b.y, 'ice')) return;
    if (h.carry.length && goAdj(h, K.x, K.y, 'drop')) return;
  } else if (h.role === 'cook') {
    if (goTo(h, K.x, K.y - 1, K.x, K.y, 'cook') || goAdj(h, K.x, K.y, 'cook')) return;
  }
  wander(h);
}

export function updHelper(h, dt) {
  h.moving = false; h.slide = false;
  if (h.pop > 0) { h.pop -= dt; return; }
  if (h.state === 'walk') {
    h.moving = true; h.slide = !!TUNE.slideOn && h.path.length >= TUNE.helperSlideMin;
    if (h.slide) { h.spray -= dt; if (h.spray <= 0) { h.spray = .09; ctx.fx.spray(h.pos, h.P.root.rotation.y); } }
    if (stepPath(h, dt, h.slide ? TUNE.helperSlide : TUNE.helperWalk)) arriveH(h);
  } else if (h.state === 'idle') { h.t -= dt; if (h.t <= 0) think(h); }
  else if (h.state === 'work') {
    const tg = h.target; if (!tg || h.role !== tg.kind) { think(h); return; }
    if (tg.kind === 'fish') { h.t += dt; if (h.t >= TUNE.helperFishTime) { h.t = 0; catchFish(h, tg); if (h.carry.length >= ROLE.fish.full) think(h); } }
    else if (tg.kind === 'ice') {
      const b = ctx.G.ice.get(ctx.G.gr.key(tg.x, tg.y)); if (!b) { think(h); return; }
      h.t += dt; if (h.t >= TUNE.helperIceHit) { h.t = 0; if (hitIce(b, h)) think(h); }
    }
  }
}

function arriveH(h) {
  const tg = h.target;
  if (!tg || tg.kind === 'walk') { h.state = 'idle'; h.t = .6 + ctx.rnd(); return; }
  if (tg.kind === 'drop') { deliver(h); think(h); return; }
  if (tg.kind === 'ice' && !ctx.G.ice.has(ctx.G.gr.key(tg.x, tg.y))) { think(h); return; }
  h.state = 'work'; h.t = 0; faceTo(h, tg.x, tg.y);
}
