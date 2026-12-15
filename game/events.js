// ペンギン島：ときどきの できごと（夜明けの くじ・ふぶき・オーロラ・アザラシ・ふぶきの次の朝の 雪）。クジラと 大漁の日は whale.js
// E：旅のペンギン traveler.js・釣り大会 contest.js・ダイヤモンドダスト dust.js／F：雪まつり matsuri.js・小さな土地 meisho.js の fDawn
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
import { shoreSpot, boatIn, boatOut, updVisits, visitsReset, treasurePlan } from './visits.js';
import { whaleIn, whaleOut, updWhale } from './whale.js';
import { endPlay } from './yuge.js';
import { travelerIn, travelerOut, updTraveler } from './traveler.js';
import { contestStart, contestEnd, contestDawn, contestReset } from './contest.js';
import { dustIn, dustOut, updDust } from './dust.js';
import { matsuriStart, matsuriEnd, matsuriReset, updMatsuri } from './matsuri.js';
import { fDawn, starK } from './meisho.js';
import { wearDawn } from './wear.js';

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
  if (G.ev?.id === 'star' && G.day === G.ev.day + 1 && G.evGot) G.driftQ.push(treasurePlan());   // 流れ星に おねがい した → 宝の流氷
  G.evGot = 0; contestDawn();   // 釣り大会の メダルを はずす
  wearDawn();   // きせかえ おまかせの なかまが ときどき 着がえる（12/15）
  fDawn();   // F：ゆきまつりの島から ときどき 小さな土地
  if (G.day < EVT.first || G.day - (G.evLast || -99) <= EVT.gap + 1 || r() >= EVT.chance) return;
  const list = Object.entries(EVENTS).filter(([id, d]) => (G.stage || 1) >= d.stage && G.day >= d.day && id !== G.evPrev);
  const mk = G.blds.some(b => b.def.trade && !b.site) ? TUNE.marketTrade : 1, w = (id, d) => d.w * (id === 'peddler' ? mk : id === 'star' ? starK() : 1);   // 市場が あると 行商・星見台が あると 流れ星が 来やすい
  let n = list.reduce((a, [id, d]) => a + w(id, d), 0) * r();
  for (const [id, d] of list) if ((n -= w(id, d)) <= 0) { startEv(id); break; }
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
  const G = ctx.G, list = [G.blds.find(q => q.def.bath && !q.site), G.blds.find(q => q.def.fire && !q.site), h.home && !h.home.site ? h.home : null, G.blds.find(q => q.def.kitchen && !q.site)];
  for (const b of list) if (b && goNear(h, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'play', true)) { h.play = { type: 'warm', b }; return true; }
  const B = G.bench; if (goNear(h, rectAdj(B.x, B.y, 1, 1), B.x, B.y, 'play', true)) { h.play = { type: 'warm' }; return true; }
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
function sealsIn() {
  const G = ctx.G, gr = G.gr, r = ctx.rnd, at = shoreSpot(); if (!at) return;   // 岸に そった 3マスの海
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
    // ころん：よこに ころがる間は 体の はしが 氷に しずまないよう 持ち上げる（むなびれの はし .21・おわりは 0 に もどす）
    if (q.roll > 0) { q.roll -= dt; const a = Math.sin((1 - Math.max(0, q.roll) / 1.2) * Math.PI) * 1.4; q.m.rotation.x = a; q.m.position.y = -.2 + Math.max(0, .21 * Math.sin(a) - .02 * Math.cos(a)); } else if (Math.sin(t * .37 + q.ph) > .998) q.roll = 1.2;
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
  const resume = forG !== G; if (resume) { forG = G; cur = null; sealsOut(true); visitsReset(); whaleOut(true); travelerOut(true); contestReset(); dustOut(); matsuriReset(); for (const s of snow) s.m.parent?.remove(s.m); snow = []; }
  const id = evNow();
  if (id !== cur) {
    const was = cur; cur = id;
    if (was === 'seals') sealsOut(resume);
    if (was === 'peddler') boatOut(resume);
    if (was === 'whale') whaleOut(resume);
    if (was === 'traveler') travelerOut(resume);
    if (was === 'contest') contestEnd(resume);
    if (was === 'dust') dustOut();
    if (was === 'matsuri') matsuriEnd(resume);
    if (was && !resume && EVENTS[was].end) ctx.fx.toast(EVENTS[was].end);
    if (id === 'seals') sealsIn();
    if (id === 'peddler') boatIn(resume);
    if (id === 'whale') whaleIn(resume);
    if (id === 'traveler') travelerIn(resume);
    if (id === 'contest') contestStart(resume);
    if (id === 'dust') dustIn();
    if (id === 'matsuri') matsuriStart(resume);
    if (id === 'treasure' && !resume) G.driftQ.push(treasurePlan());
    if (id && !resume && EVENTS[id].start) ctx.fx.toast(EVENTS[id].start);
    if (id === 'storm' && !resume) for (const h of G.helpers) if (!h.inside && !['sleep', 'enter', 'eat', 'wake'].includes(h.state)) { endPlay(h); h.state = 'idle'; h.t = ctx.rnd() * .5; }
    if (id === 'aurora' && !resume) for (const e of allEnts()) {
      if (e.inside || ['sleep', 'enter', 'eat', 'wake'].includes(e.state) || e.carry.length || (e === G.player && e.state !== 'idle')) continue;
      endPlay(e); e.play = { type: 'sky' }; e.state = 'play'; e.t = -ctx.rnd() * 2; e.path = []; e.target = null;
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
  updSeals(dt); updSnow(dt); updVisits(dt, id); updWhale(dt, id); updTraveler(dt); updDust(dt); updMatsuri(dt);
}
