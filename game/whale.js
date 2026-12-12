// ペンギン島：クジラ（沖を ゆっくり 通る・しおふき・おきている子は ながめる）と 大漁の日（つり穴で 魚が はねる）
// どちらも できごと（data/events.js の whale・bigcatch）。始まりと おわりは events.js の updEvents から。セーブは しない（G.ev だけ）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { whaleModel } from './models/town.js';
import { item } from './models/items.js';
import { allEnts } from './penguins.js';
import { sfx } from './sound.js';
import { endPlay } from './yuge.js';

let whale = null, hop = 0;
// 陸の 北の はしの 2マス先を、西から 東へ
function lane() {
  const G = ctx.G, gr = G.gr; let x0 = 1e9, x1 = -1e9, y0 = 1e9;
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) if (G.grid[y][x] !== '~') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
  return { a: gr.wx(x0) - 4, b: gr.wx(x1) + 4, z: gr.wz(y0) - 2.4 };
}
export const whalePos = () => whale && !whale.out ? whale.g.position : null;

// きた：沖に クジラ。resume（開きなおした）でなければ、おきている子は ながめる
export function whaleIn(resume) {
  const G = ctx.G; if (whale) return;
  const L = lane(), g = whaleModel(); g.position.set(L.a, 0, L.z); g.userData.body.position.y = -1; G.world.add(g);
  whale = { g, L, t: resume ? TUNE.whaleSec * .3 : 0, sp: 3, out: false, k: 0 };
  if (resume) return;
  for (const e of allEnts()) {
    if (e.inside || ['sleep', 'enter', 'eat', 'wake'].includes(e.state) || e.carry.length || (e === G.player && e.state !== 'idle')) continue;
    endPlay(e); e.play = { type: 'whale' }; e.state = 'play'; e.t = -ctx.rnd() * 2; e.path = []; e.target = null;
  }
}
// 行く（now：すぐ けす）
export function whaleOut(now) {
  if (!whale) return;
  if (now) { whale.g.parent?.remove(whale.g); whale = null; } else whale.out = true;
}

// 毎こま（id：いまの できごと）
export function updWhale(dt, id) {
  const G = ctx.G, rnd = ctx.rnd;
  // 大漁の日：つり穴で 魚が ぴょん
  if (id === 'bigcatch' && G.holes.length && (hop -= dt) <= 0) {
    hop = .7 + rnd() * .9; const h = G.holes[Math.floor(rnd() * G.holes.length)], X = G.gr.wx(h.x), Z = G.gr.wz(h.y);
    const f = item('fish'); f.position.set(X, .05, Z); f.rotation.y = rnd() * 6; G.world.add(f);
    ctx.fx.part(f, (rnd() - .5) * .8, 3 + rnd(), (rnd() - .5) * .8, .7, 9, 10); ctx.fx.chips({ x: X, z: Z }, 0x9fd8ff, 5, .9);
  }
  if (!whale) return;
  const w = whale, u = w.g.userData, t = ctx.t; w.t += dt;
  // うかぶ → すすむ → しずむ（out か、はしまで 来たら）
  const end = w.out || w.t >= TUNE.whaleSec; w.k = Math.max(0, Math.min(1, w.k + (end ? -dt : dt) / 2.5));
  if (end && w.k <= 0) { whaleOut(true); return; }
  const q = Math.min(1, w.t / TUNE.whaleSec);
  w.g.position.x = w.L.a + (w.L.b - w.L.a) * q; w.g.position.z = w.L.z + Math.sin(w.t * .25) * .4;
  u.body.position.y = -1 + w.k + Math.sin(t * 1.1) * .06; u.body.rotation.z = Math.sin(t * 1.1 + 1) * .03;
  u.tail.rotation.z = Math.sin(t * 1.6) * .28;
  // しおふき（ときどき）
  w.sp -= dt; const s = u.spout;
  if (w.sp <= 0 && w.k > .8) { w.sp = 5 + rnd() * 3; s.userData.t = 0; sfx('spout', w.g.position); }
  if (s.userData.t !== undefined) {
    const k = (s.userData.t += dt) / 1.6, y = k < .3 ? k / .3 : Math.max(0, 1 - (k - .3) / .7);
    s.scale.set(.6 + .4 * y, Math.max(.01, y), .6 + .4 * y);
    if (k < .5 && Math.floor(k * 10) !== Math.floor((k - dt / 1.6) * 10)) ctx.fx.chips({ x: w.g.position.x + 1.4, z: w.g.position.z }, 0xeefcff, 3, 1.1);
    if (k >= 1) s.userData.t = undefined;
  }
}

// 場面（確かめ用）：クジラを とちゅうから（q：0〜1）・見本に 止めて 置く
export function whaleAt(q) { if (whale) { whale.t = TUNE.whaleSec * q; whale.k = 1; whale.sp = .3; } }
export function whaleShow(x, y) {
  const G = ctx.G, g = whaleModel(); g.position.set(G.gr.wx(x), 0, G.gr.wz(y)); g.userData.spout.scale.set(1, 1, 1); G.world.add(g);
}
