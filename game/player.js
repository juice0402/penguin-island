// ペンギン島：リーダー（タップした所へ行く・またはスティックで動かす）となかまのタップ
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { ROLES, ROLE } from './data/items.js';
import { D4 } from '../engine/grid.js';
import { actKind } from './world.js';
import { tileOf, faceTo, setRole } from './penguins.js';
import { stepPath, goAdj, nearestIce, hitIce, catchFish, deliver } from './jobs.js';
import { pickupAt } from './drift.js';
import { hint } from './hud.js';

const isTap = () => ctx.input.mode !== 'stick';

function freeAt(X, Z) {
  const G = ctx.G, r = .26;
  for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (!G.gr.walk(Math.floor(X + ox + G.W / 2), Math.floor(Z + oz + G.H / 2))) return false;
  return true;
}
// 動いてかべに当たったら true
function moveFree(P, dx, dz) {
  const ok = freeAt(P.pos.x, P.pos.z); let hit = false;
  if (!ok || freeAt(P.pos.x + dx, P.pos.z)) P.pos.x += dx; else { hit = true; P.vx *= -.2; }
  if (!ok || freeAt(P.pos.x, P.pos.z + dz)) P.pos.z += dz; else { hit = true; P.vz *= -.2; }
  return hit;
}
function nearKitchen(e) { const [x, y] = tileOf(e), K = ctx.G.kitchen; return Math.abs(x - K.x) + Math.abs(y - K.y) === 1; }

// 止まったとき、向いている方（なければとなり）の物を使う
export function autoAct(P) {
  const [x, y] = tileOf(P), fx = Math.round(Math.sin(P.face)), fz = Math.round(Math.cos(P.face));
  for (const [ax, ay] of [[x + fx, y + fz], ...D4.map(([dx, dy]) => [x + dx, y + dy])]) {
    if (Math.abs(ax - x) + Math.abs(ay - y) !== 1) continue;
    const k = actKind(ax, ay);
    if (k === 'ice' || k === 'fish' || k === 'kitchen') {
      P.target = { x: ax, y: ay, kind: k }; P.state = 'work'; P.t = 0; faceTo(P, ax, ay);
      if (k === 'kitchen') deliver(P);
      return;
    }
  }
}

// スティックで動かす（タップのときは何もしない）
function stickMove(P, dt) {
  const s = ctx.input.vec(), fx = ctx.fx;
  if (s.m > .15) {
    if (P.state !== 'free') { P.state = 'free'; P.target = null; P.path = []; }
    P.hold = s.m > .88 ? P.hold + dt : 0; P.slide = !!TUNE.slideOn && P.hold >= TUNE.slideHold;
    const [mx, mz] = ctx.camApi.screenToWorldDir(s.x, s.y);
    const v = (P.slide ? TUNE.slide : TUNE.walk) * Math.min(1, s.m), k = Math.min(1, dt * (P.slide ? 2.5 : 14));
    P.vx += (mx * v - P.vx) * k; P.vz += (mz * v - P.vz) * k;
  } else if (P.state === 'free') {
    P.hold = 0; const f = Math.max(0, 1 - dt * (P.slide ? TUNE.slideFric : 20)); P.vx *= f; P.vz *= f;
    if (Math.hypot(P.vx, P.vz) < .35) { P.vx = P.vz = 0; P.slide = false; P.state = 'idle'; P.stand = tileOf(P); autoAct(P); }
  }
  if (P.state !== 'free') return false;
  const sp = Math.hypot(P.vx, P.vz);
  if (moveFree(P, P.vx * dt, P.vz * dt) && P.slide && sp > 3) { fx.chips(P.pos, 0xffffff, 8, 1.1); P.slide = false; P.hold = 0; }
  if (sp > .2) P.face = Math.atan2(P.vx, P.vz);
  P.moving = true; P.stand = tileOf(P);
  if (P.slide) { P.spray -= dt; if (P.spray <= 0) { P.spray = .06; fx.spray(P.pos, P.P.root.rotation.y); } }
  if (P.carry.length && nearKitchen(P)) deliver(P);
  pickupAt(P);
  return true;
}

export function updPlayer(dt) {
  const P = ctx.G.player; P.moving = false;
  if (isTap() || !stickMove(P, dt)) {
    if (P.state === 'walk') { P.moving = true; pickupAt(P); if (stepPath(P, dt, TUNE.walk)) arriveP(P); }
    else if (P.state === 'work') workP(P, dt);
  }
  updSelect(P);
}

// 向かっている物・仕事をしている物を、うすく光らせる
const SHELL = { ice: .9, kitchen: .6, table: .5 };
function updSelect(P) {
  const tg = P.target, gr = ctx.G.gr;
  if ((P.state === 'walk' || P.state === 'work') && tg && tg.x !== undefined) ctx.fx.select(gr.wx(tg.x), gr.wz(tg.y), SHELL[tg.kind] || 0);
  else ctx.fx.unselect();
}

function arriveP(P) {
  const tg = P.target;
  if (!tg || tg.kind === 'walk' || tg.kind === 'table') { P.state = 'idle'; return; }
  if (tg.kind === 'ice' && !ctx.G.ice.has(ctx.G.gr.key(tg.x, tg.y))) { nextIce(P); return; }
  P.state = 'work'; P.t = 0; faceTo(P, tg.x, tg.y); if (tg.kind === 'kitchen') deliver(P);
}

function workP(P, dt) {
  const tg = P.target, G = ctx.G;
  if (tg.kind === 'ice') {
    const b = G.ice.get(G.gr.key(tg.x, tg.y)); if (!b) { nextIce(P); return; }
    if (P.carry.length >= TUNE.pcap) { full(P); return; }
    P.t += dt; if (P.t >= TUNE.iceHit) { P.t = 0; if (hitIce(b, P)) nextIce(P); }
  } else if (tg.kind === 'fish') {
    if (P.carry.length >= TUNE.pcap) { full(P); return; }
    P.t += dt; if (P.t >= TUNE.fishTime) { P.t = 0; catchFish(P, tg); }
  } else if (tg.kind === 'kitchen') { if (P.carry.length) deliver(P); }
}

// となりにまだ氷があれば続けてほる（タップのときは、近くの氷へ歩いていく）
function nextIce(P) {
  if (P.carry.length >= TUNE.pcap) { full(P); return; }
  const G = ctx.G, [x, y] = tileOf(P);
  for (const [dx, dy] of D4) {
    const b = G.ice.get(G.gr.key(x + dx, y + dy));
    if (b && b.grow >= 1) { P.target = { x: b.x, y: b.y, kind: 'ice' }; P.state = 'work'; P.t = 0; faceTo(P, b.x, b.y); return; }
  }
  if (isTap()) {
    const b = nearestIce(P);
    if (b && Math.abs(b.x - x) + Math.abs(b.y - y) <= TUNE.autoIceReach && goAdj(P, b.x, b.y, 'ice')) return;
  }
  P.state = 'idle';
}

function full(P) { P.state = 'idle'; hint(isTap() ? 'いっぱい！ キッチンを タップして はこぼう' : 'いっぱい！ キッチンの となりへ はこぼう', true); }

// タップ：なかまなら係を次へ。タップのときは、そこへ行って仕事をする
export function onTapWorld(cx, cy) {
  const G = ctx.G, gr = G.gr, P = G.player;
  const pk = ctx.camApi.pick(ctx.stage.renderer.domElement, G.pick, cx, cy);
  if (!pk) return;
  if (pk.kind === 'helper') {
    const h = pk.h, r = ROLES[(ROLES.indexOf(h.role) + 1) % ROLES.length];
    setRole(h, r); h.state = 'idle'; h.t = 0; h.target = null;
    ctx.fx.float(ROLE[r].name + 'に こうたい', h.pos, 1.4); ctx.fx.mark(h.pos.x, h.pos.z);
    return;
  }
  if (!isTap()) return;
  const [x, y] = pk.kind === 'ground' ? gr.tileAt(pk.x, pk.z) : [pk.x, pk.y];
  const k = actKind(x, y); if (!k) return;
  ctx.fx.mark(gr.wx(x), gr.wz(y)); ctx.camApi.free = false; hint();
  if (k === 'walk') {
    const [sx, sy] = tileOf(P), p = gr.bfs(sx, sy, new Set([gr.key(x, y)]));
    if (p) { P.path = p; P.target = { kind: 'walk', x, y }; P.stand = [x, y]; P.state = 'walk'; }
    else ctx.fx.toast('そこへは 行けないみたい');
    return;
  }
  if (goAdj(P, x, y, k)) return;
  // かこまれた氷をタップしたら、いちばん近い「ほれる氷」へ
  if (k === 'ice') {
    let best = null, bd = 1e9;
    for (const b of G.ice.values()) { if (!gr.adj(b.x, b.y).length) continue; const d = Math.abs(b.x - x) + Math.abs(b.y - y); if (d < bd) { bd = d; best = b; } }
    if (best && goAdj(P, best.x, best.y, 'ice')) return;
  }
  ctx.fx.toast('そこへは 行けないみたい');
}
