// ペンギン島：物の流れ（運びこむ所・氷のすべり台・しかけ網）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { item } from './models/items.js';
import { updStock, addStock, addOver } from './kitchen.js';
import { updHud } from './hud.js';
import { evNow } from './events.js';

// すべり台の向き（rot 0〜3）：+z（下）・+x（右）・−z（上）・−x（左）
export const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];

// 物を運びこめる所（調理台・倉庫）：[x0, y0, w, h, 建物]
// みんなの まん中（調理台が できるまでは 作業台）
export const hub = () => (ctx.G.kitchen.built ? ctx.G.kitchen : ctx.G.bench);

export function dropPoints() {
  const G = ctx.G, K = G.kitchen, B = G.bench, out = B ? [[B.x, B.y, 1, 1, null]] : [];
  if (K.built) out.push([K.x, K.y, 1, 1, null]);
  for (const b of G.blds) if (!b.site && b.def.drop) out.push([b.x, b.y, b.w, b.h, b]);
  return out;
}

// e からいちばん近い運びこむ先。chute：すべり台も入れる
export function nearestDrop(e, chute) {
  const [x, y] = ctx.G.gr.tileAt(e.pos.x, e.pos.z); let best = null, bd = 1e9;
  const dist = (x0, y0, w, h) => Math.max(0, x0 - x, x - (x0 + w - 1)) + Math.max(0, y0 - y, y - (y0 + h - 1));
  for (const p of dropPoints()) { const d = dist(p[0], p[1], p[2], p[3]); if (d < bd) { bd = d; best = { rect: p, kind: 'drop' }; } }
  if (chute) for (const c of ctx.G.chutes.values()) { if (!leads(c)) continue; const d = dist(c.x, c.y, 1, 1) + 1; if (d < bd) { bd = d; best = { rect: [c.x, c.y, 1, 1, c], kind: 'chute' }; } }
  return best;
}

// ---------- 氷のすべり台 ----------
export function addChute(b) { ctx.G.chutes.set(ctx.G.gr.key(b.x, b.y), { x: b.x, y: b.y, rot: b.rot, b }); }
export function removeChute(b) {
  const G = ctx.G; G.chutes.delete(G.gr.key(b.x, b.y));
  for (let i = G.cItems.length - 1; i >= 0; i--) { const it = G.cItems[i]; if (it.x === b.x && it.y === b.y) { if (!addStock(it.k, 1)) addOver(it.k, true); it.m.parent?.remove(it.m); G.cItems.splice(i, 1); } }   // 入らない分は 調理台の そばへ（12/15 Codex #7 の 3）
  updStock(); updHud();
}

// すべり台をたどると、運びこむ所に着くか
export function leads(c) {
  const G = ctx.G, gr = G.gr; let x = c.x, y = c.y, r = c.rot;
  for (let i = 0; i < 80; i++) {
    const [dx, dy] = DIRS[r]; x += dx; y += dy;
    if (receiver(x, y)) return true;
    const n = G.chutes.get(gr.key(x, y)); if (!n) return false; r = n.rot;
  }
  return false;
}

// すべり台の上に物をのせる
export function putOnChute(c, items) {
  const G = ctx.G;
  items.forEach((k, i) => {
    const m = item(k); G.world.add(m);
    G.cItems.push({ k, x: c.x, y: c.y, t: -i * .35, m, stuck: false });
  });
}

// 受けとる所：調理台か倉庫なら true
function receiver(x, y) {
  const G = ctx.G, K = G.kitchen, B = G.bench; if ((K.built && x === K.x && y === K.y) || (B && x === B.x && y === B.y)) return true;
  const b = G.bmap.get(G.gr.key(x, y)); return !!(b && !b.site && b.def.drop);
}

export function updChutes(dt) {
  const G = ctx.G, gr = G.gr;
  for (let i = G.cItems.length - 1; i >= 0; i--) {
    const it = G.cItems[i], c = G.chutes.get(gr.key(it.x, it.y));
    if (!c) { it.m.parent?.remove(it.m); G.cItems.splice(i, 1); continue; }
    const [dx, dy] = DIRS[c.rot];
    if (!it.stuck) it.t += dt * TUNE.chuteSpeed;
    if (it.t >= 1) {
      const nx = it.x + dx, ny = it.y + dy;
      if (G.chutes.has(gr.key(nx, ny))) { it.x = nx; it.y = ny; it.t -= 1; }
      else if (receiver(nx, ny) && addStock(it.k, 1)) { it.m.parent?.remove(it.m); G.cItems.splice(i, 1); updStock(); updHud(); continue; }
      else { it.t = 1; it.stuck = true; }
    }
    const k = Math.max(0, it.t) - .5;
    it.m.position.set(gr.wx(it.x) + dx * k, .12 + (it.stuck ? 0 : Math.abs(Math.sin(ctx.t * 9 + i)) * .02), gr.wz(it.y) + dy * k);
    it.m.rotation.y = c.rot * Math.PI / 2 + Math.PI / 2;
  }
}

// すべり台のはしで止まっている物
export function stuckPiles() {
  const out = new Map(), gr = ctx.G.gr;
  for (const it of ctx.G.cItems) if (it.stuck) { const k = gr.key(it.x, it.y); if (!out.has(k)) out.set(k, { x: it.x, y: it.y, n: 0, k: it.k }); out.get(k).n++; }
  return [...out.values()];
}
export function takePile(x, y, max) {
  const G = ctx.G, got = [];
  for (let i = G.cItems.length - 1; i >= 0 && got.length < max; i--) {
    const it = G.cItems[i]; if (it.stuck && it.x === x && it.y === y) { got.push(it.k); it.m.parent?.remove(it.m); G.cItems.splice(i, 1); }
  }
  return got;
}

// ---------- しかけ網 ----------
export function addNet(b) {
  ctx.G.nets.set(ctx.G.gr.key(b.x, b.y), { x: b.x, y: b.y, fish: 0, t: 0, b });
}
export function removeNet(b) { ctx.G.nets.delete(ctx.G.gr.key(b.x, b.y)); }
export function netAt(x, y) { return ctx.G.nets.get(ctx.G.gr.key(x, y)); }

function drawBasket(n) {
  const bk = n.b.m.userData.basket; bk.clear();
  for (let i = 0; i < n.fish; i++) { const f = item('fish'); f.scale.setScalar(.7); f.position.set((i - 1) * .08, i * .03, 0); f.rotation.y = i * .7; bk.add(f); }
}

export function updNets(dt) {
  const G = ctx.G, gr = G.gr;
  for (const n of G.nets.values()) {
    const fl = n.b.m.userData.floats; if (fl) fl.forEach((f, i) => { f.position.y = -.02 + Math.sin(ctx.t * 2 + i * 2) * .025; });
    if (n.fish >= 3) continue;
    n.t += dt * (evNow() === 'bigcatch' ? TUNE.bigCatch : 1);   // 大漁の日は 早い
    if (n.t >= TUNE.netTime) {
      n.t = 0; n.fish++; drawBasket(n);
      ctx.fx.chips({ x: gr.wx(n.x), z: gr.wz(n.y) }, 0x9fd8ff, 5, 1);
      const f = item('fish'); f.position.set(gr.wx(n.x), .1, gr.wz(n.y)); G.world.add(f); ctx.fx.part(f, .9, 3.2, .9, .5, 12, 8);
    }
  }
}

export function takeNet(n, max) {
  const k = Math.min(n.fish, max); n.fish -= k; drawBasket(n); return k;
}
