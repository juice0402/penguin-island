// ペンギン島：ときどきの できごと（夜明けの くじ・ふぶき・オーロラ・アザラシ・ふぶきの次の朝の 雪）
// おきているかは G.ev（{ id, day }）と 時こくで 毎こま決める（セーブは G.ev・G.evPrev・G.evLast・G.evGot だけ）
// 空と海の色は life.js の sky() の あとに 少し変える・画面の上の ふぶきと オーロラは #wx（style.css）
import { T } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { EVENTS, EVT } from './data/events.js';
import { sealModel, sealFloe, snowPile } from './models/critters.js';
import { allEnts, tileOf } from './penguins.js';
import { goNear, rectAdj } from './jobs.js';
import { nightK } from './life.js';
import { addStock, updStock, addNigi } from './kitchen.js';
import { hub } from './logistics.js';
import { sfx } from './sound.js';
import { updHud } from './hud.js';

const wxEl = document.getElementById('wx');

// いま おきている できごと（id か null）
export function evNow() {
  const G = ctx.G, e = G.ev, d = e && EVENTS[e.id]; if (!d) return null;
  const h = G.clock, day = G.day === e.day;
  if (d.to > d.from) return day && h >= d.from && h < d.to ? e.id : null;
  return (day && h >= d.from) || (G.day === e.day + 1 && h < d.to) ? e.id : null;
}
export const storming = () => evNow() === 'storm';

// 夜明けの くじ（life.js の updClock・6時）
export function newDay() {
  const G = ctx.G, r = ctx.rnd;
  if (G.ev?.id === 'storm' && G.day === G.ev.day + 1) piles();
  G.evGot = 0;
  if (G.day < EVT.first || G.day - (G.evLast || -99) <= EVT.gap + 1 || r() >= EVT.chance) return;
  const list = Object.entries(EVENTS).filter(([id, d]) => (G.stage || 1) >= d.stage && G.day >= d.day && id !== G.evPrev);
  let n = list.reduce((a, [, d]) => a + d.w, 0) * r();
  for (const [id, d] of list) if ((n -= d.w) <= 0) { startEv(id); break; }
}
// できごとを きょうに（確かめ用のボタンからも）
export function startEv(id) {
  const G = ctx.G, d = EVENTS[id]; if (!d) return;
  G.ev = { id, day: G.day }; G.evPrev = id; G.evLast = G.day; G.evGot = 0;
  if (d.dawn) ctx.fx.toast(d.dawn); ctx.saveSoon?.();
}

// ---------- ふぶき ----------
// なかまは たき火の広場か おうちに集まる（life.js の lifeThink から）。集まったら true
export function shelter(h) {
  if (!storming()) return false;
  const G = ctx.G, list = [G.blds.find(q => q.def.fire && !q.site), h.home && !h.home.site ? h.home : null, G.blds.find(q => q.def.kitchen && !q.site)];
  for (const b of list) if (b && goNear(h, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'play')) { h.play = { type: 'warm', b }; return true; }
  const B = G.bench; if (goNear(h, rectAdj(B.x, B.y, 1, 1), B.x, B.y, 'play')) { h.play = { type: 'warm' }; return true; }
  h.play = { type: 'warm' }; h.state = 'play'; h.t = 0; h.path = []; return true;
}
// ふぶきの次の朝：つもった雪（通れる・ふむと ぽふっ・おひるまでに とける。セーブしない）
let snow = [];
function piles() {
  const G = ctx.G, gr = G.gr, r = ctx.rnd, c = hub(), cand = [];
  for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) if (gr.walk(c.x + dx, c.y + dy) && !G.bmap.has(gr.key(c.x + dx, c.y + dy))) cand.push([c.x + dx, c.y + dy]);
  for (let i = 0; i < 14 && cand.length; i++) {
    const [x, y] = cand.splice(Math.floor(r() * cand.length), 1)[0], m = snowPile(r);
    m.position.set(gr.wx(x), 0, gr.wz(y)); m.rotation.y = r() * 6; G.world.add(m); snow.push({ m, x, y, k: 1 });
  }
  if (snow.length) ctx.fx.toast(EVENTS.storm.after);
}
function updSnow(dt) {
  const G = ctx.G; if (!snow.length) return;
  const on = new Set(allEnts().filter(e => e.P.root.visible).map(e => G.gr.key(...tileOf(e))));
  for (let i = snow.length - 1; i >= 0; i--) {
    const s = snow[i], step = on.has(G.gr.key(s.x, s.y));
    if (G.clock > 10.5 || G.clock < 6) s.k -= dt * .1;
    if (step || s.k <= 0) { if (step) ctx.fx.chips(s.m.position, 0xffffff, 6, .9); s.m.parent?.remove(s.m); snow.splice(i, 1); continue; }
    s.m.scale.set(1, Math.max(.05, s.k), 1);
  }
}

// ---------- アザラシ ----------
let seals = null;
// 岸に そった 3マスの海（3×1 か 1×3・カメラの はしに かくれないように 岸の すぐそば）。調理台に いちばん近い所
function sealSpot() {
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
function sealsIn() {
  const G = ctx.G, gr = G.gr, r = ctx.rnd, at = sealSpot(); if (!at) return;
  const [x0, y0, w, h] = at, g = new T.Group(), floe = sealFloe(w, h, r); g.add(floe);
  const list = [-1, 0, 1].map((o, i) => { const m = sealModel(r); m.position.set(w > 1 ? o * .95 : (r() - .5) * .2, -.2, h > 1 ? o * .95 : (r() - .5) * .2); m.rotation.y = [.4, -2.7, 1.5][i] + (r() - .5) * .5; floe.add(m); return { m, ph: r() * 9, roll: 0 }; });
  const X = gr.wx(x0) + (w - 1) / 2, Z = gr.wz(y0) + (h - 1) / 2, L = Math.hypot(X, Z) || 1, dx = X / L * 9, dz = Z / L * 9;   // 島の まん中から 外へ向かう向きの 遠くから
  g.position.set(X + dx, 0, Z + dz); G.world.add(g);
  g.userData.pick = { kind: 'seal' }; G.pick.push(g);
  const keys = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = gr.key(x0 + i, y0 + j); keys.push(k); G.reserved.add(k); }
  seals = { g, floe, list, X, Z, dx, dz, t: 0, out: false, keys };
}
function sealsOut(now) {
  if (!seals) return; const G = ctx.G;
  if (now) { seals.g.parent?.remove(seals.g); const i = G.pick.indexOf(seals.g); if (i >= 0) G.pick.splice(i, 1); for (const k of seals.keys) G.reserved.delete(k); seals = null; return; }
  seals.out = true; seals.t = 0;
}
function updSeals(dt) {
  if (!seals) return; const s = seals, t = ctx.t; s.t += dt;
  const k = Math.min(1, s.t / 4), e = 1 - Math.pow(1 - k, 3);
  const q = s.out ? e : 1 - e; s.g.position.set(s.X + s.dx * q, Math.sin(t * 1.3) * .03, s.Z + s.dz * q);
  if (s.out && k >= 1) { sealsOut(true); return; }
  for (const q of s.list) {
    const h = q.m.userData.head, tl = q.m.userData.tail;
    h.rotation.z = .15 + Math.max(0, Math.sin(t * .7 + q.ph)) * .5; tl.rotation.z = Math.sin(t * 2.2 + q.ph) * .3;
    if (q.roll > 0) { q.roll -= dt; q.m.rotation.x = Math.sin((1 - q.roll / 1.2) * Math.PI) * 1.4; } else if (Math.sin(t * .37 + q.ph) > .998) q.roll = 1.2;
  }
}
// タップ：1日1回 さかなを くれる（にぎわいも +1）
export function tapSeal() {
  const G = ctx.G; if (!seals) return; const p = { x: seals.g.position.x, z: seals.g.position.z };
  sfx('seal', p); ctx.fx.float('オウッ！', p, 1.2); ctx.fx.hearts(p);
  for (const q of seals.list) if (q.roll <= 0) { q.roll = 1.2; break; }
  if (G.evGot) return;
  G.evGot = 1; const n = addStock('fish', TUNE.sealFish); updStock(); addNigi(1); updHud(); ctx.saveSoon?.();
  ctx.fx.float(n ? 'さかな+' + n : 'さかな いっぱい', p, 1.8, n ? 'big' : 'warn');
}

// ---------- 毎こま ----------
let cur = null, forG = null, wxK = 0, wxKind = '', wxT = 0;
const cBg = new T.Color(), STORM = new T.Color(0xa8bbcf), AUR = new T.Color(0x1e6b72);
export function updEvents(dt) {
  const G = ctx.G; if (!G) return;
  const resume = forG !== G; if (resume) { forG = G; cur = null; sealsOut(true); for (const s of snow) s.m.parent?.remove(s.m); snow = []; }
  const id = evNow();
  if (id !== cur) {
    const was = cur; cur = id;
    if (was === 'seals') sealsOut(resume);
    if (was && !resume && EVENTS[was].end) ctx.fx.toast(EVENTS[was].end);
    if (id === 'seals') sealsIn();
    if (id && !resume && EVENTS[id].start) ctx.fx.toast(EVENTS[id].start);
    if (id === 'storm' && !resume) for (const h of G.helpers) if (!h.inside && !['sleep', 'enter', 'eat', 'wake'].includes(h.state)) { h.play = null; h.pos.y = 0; h.state = 'idle'; h.t = ctx.rnd() * .5; }
    if (id === 'aurora' && !resume) for (const e of allEnts()) {
      if (e.inside || ['sleep', 'enter', 'eat', 'wake'].includes(e.state) || e.carry.length || (e === G.player && e.state !== 'idle')) continue;
      e.play = { type: 'sky' }; e.state = 'play'; e.t = -ctx.rnd() * 2; e.path = []; e.target = null;
    }
  }
  G.slow = id === 'storm' ? TUNE.stormWalk : 1;
  // 空と海の色・画面の上（ふぶき・オーロラ）
  const want = id === 'storm' ? 1 : id === 'aurora' ? nightK() : 0;
  if (id === 'storm' || id === 'aurora') wxKind = id;
  wxK += Math.max(-dt * .4, Math.min(dt * .4, want - wxK));
  if (wxK > .001) {
    const st = ctx.stage;
    if (wxKind === 'storm') { st.sun.intensity *= 1 - .5 * wxK; st.hemi.intensity *= 1 - .15 * wxK; cBg.copy(st.scene.background).lerp(STORM, .6 * wxK); }
    else cBg.copy(st.scene.background).lerp(AUR, .35 * wxK);
    st.scene.background.copy(cBg); st.seaMesh.material.color.copy(cBg);
  }
  if (wxEl && (wxT -= dt) <= 0) {
    wxT = .2; const cls = wxK > .001 ? wxKind : '';
    if (wxEl.className !== cls) wxEl.className = cls;
    wxEl.style.opacity = wxK.toFixed(2);
  }
  updSeals(dt); updSnow(dt);
}
