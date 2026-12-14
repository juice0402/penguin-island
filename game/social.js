// なかま同士の 交流（12/14 しょーくん「仲間同士の 交流とか、一生 見ていても 飽きない」）。表は data/social.js
// whim.js の trySocial：手の あいた 子が そばの なかま（リーダーも）を さそう → 歩いて となりへ（target 'meet'）→ 表の 流れ
// みんなで（group）は a の まわりに あつまる。おいかけっこ（run）・リーダーに ついていく（follow）・ずてっ の あとの なぐさめ（comfortNear）
// 交流の 間は state 'idle'（t 99）で まつ。おわると h.rested（つぎは しごと）。リーダーは しゃべらない・動いたら おしまい
import { makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { SOCIAL } from './data/social.js';
import { startAct, doEv, free, dist, lookAt, one, linger } from './acts.js';
import { goAdj, goTo } from './jobs.js';
import { tileOf } from './penguins.js';
import { speak, speakLater } from './talk.js';
import { personaOf } from './data/persona.js';
import { amp } from './persona.js';

const rnd = makeRnd(19), ON = [];   // ON：進んでいる 交流
const isP = e => e === ctx.G.player;
const WALK = { meet: 1, chase: 1, follow: 1 };
// m：さそう 子の 性格の おもさ（data/persona.js の social・12/15）
const pickW = (list, m = {}) => { const w = ([k, d]) => d.w * amp(m[k]); let n = rnd() * list.reduce((s, q) => s + w(q), 0); for (const q of list) if ((n -= w(q)) <= 0) return q[0]; return list[0]?.[0]; };
const kinds = (lead, group, c) => Object.entries(SOCIAL).filter(([, d]) => d.w && (!lead || d.lead) && !!d.group === group && (!d.cold || c >= 18 || c < 8.5)
  && (!d.morn || (c >= 6 && c < 9.5)) && (!d.nite || c >= 18.5 || c < 5));
const hold = e => { if (!isP(e)) { e.state = 'idle'; e.path = []; e.t = 99; } };

// さそう（whim.js）。あいてが いなければ false
export function trySocial(h) {
  const G = ctx.G, P = G.player, c = G.clock, m = personaOf(h)?.social;
  if (P.moving && dist(h, P) < 5 && rnd() < .25) return follow(h);
  const hs = G.helpers.filter(o => o !== h && free(o) && dist(o, h) < 4.5).sort((a, b) => dist(a, h) - dist(b, h));
  if (hs.length >= 2 && rnd() < .3) { const k = pickW(kinds(false, true, c), m); if (k && meet(h, k, hs.slice(0, 4))) return true; }
  // リーダーは ときどき（12秒に 1回まで・ずっと 来ると うるさい）
  const lead = free(P) && dist(P, h) < 4.5 && ctx.t - (P.socAt ?? -99) > 12 && rnd() < (hs.length ? .25 : .5);
  const b = lead ? P : hs[0]; if (!b) return false;
  if (lead) P.socAt = ctx.t;
  const k = pickW(kinds(lead, false, c), m);
  return !!k && meet(h, k, [b]);
}

// ずてっと こけた 子（whim.js）：そばの なかまが なぐさめに くる
export function comfortNear(h) {
  const f = ctx.G.helpers.filter(o => o !== h && free(o) && dist(o, h) < 4).sort((a, b) => dist(a, h) - dist(b, h))[0];
  return !!f && meet(f, 'comfort', [h]);
}

function meet(a, k, ms) {
  const s = { k, a, ms, G: ctx.G, t: 0, i: 0, wait: 7, go: false, hold: 0 };
  a.soc = s; hold(a); for (const m of ms) { m.soc = s; hold(m); lookAt(m, a); }
  ON.push(s);
  if (SOCIAL[k].group) {   // みんなは a の となりへ
    for (const m of ms) if (dist(m, a) > 1.7 && !goAdj(m, ...tileOf(a), 'meet')) { m.soc = null; m.t = .3; }
    s.ms = ms.filter(m => m.soc === s);
    if (s.ms.length < 2) { end(s, true); return false; }
  } else if (dist(a, ms[0]) > 1.7 && !goAdj(a, ...tileOf(ms[0]), 'meet')) { end(s, true); return false; }
  return true;
}

// 歩いて ついた（jobs.js の arriveH・target が meet・chase・follow）
export function socialArrive(h) {
  const s = h.soc; h.state = 'idle'; h.path = []; h.t = s ? 99 : .4;
  if (s) lookAt(h, h === s.a ? s.ms[0] : s.a);
}

function begin(s) {
  const d = SOCIAL[s.k], a = s.a, b = s.ms[0]; s.go = true;
  if (d.group) { lookAt(a, b); for (const m of s.ms) lookAt(m, a); }
  else if (d.side) { const f = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z) + Math.PI / 2; a.face = b.face = f; }
  else { lookAt(a, b); if (d.away) b.face = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); else lookAt(b, a); }
  const w = rnd() < .5; s.win = w ? a : b; s.lose = w ? b : a;
}

function step(s, [, who, v]) {
  const list = who === 'a' ? [s.a] : who === 'b' ? [s.ms[0]] : who === 'm' ? s.ms : who === 'win' ? [s.win] : who === 'lose' ? [s.lose] : [s.a, ...s.ms];
  if (v.run) return run(s);
  list.forEach((e, n) => {
    if (e.soc !== s) return;
    if (v.look) lookAt(e, e === s.a ? s.ms[0] : s.a);
    if (v.act) startAct(e, v.act === 'same' ? s.pk : Array.isArray(v.act) ? (s.pk ??= one(v.act)) : v.act, true);
    if (v.nap && !isP(e)) { e.soc = null; e.nap = TUNE.napSec * (.8 + rnd() * .4); e.t = e.nap; e.zzT = .8; e.rested = true; return; }
    doEv(e, { ...v, w: null });
    if (v.w && !isP(e)) { if (n === 0) speak(e, one(v.w)); else speakLater(n * .45, e, one(v.w)); }
  });
}

// おいかけっこ：b が 3〜5マス にげて、a が おいかける
function run(s) {
  const a = s.a, b = s.ms[0], gr = ctx.G.gr, [x0, y0] = tileOf(b); if (isP(b)) return;
  for (let n = 0; n < 14; n++) {
    const x = x0 + Math.round((rnd() - .5) * 10), y = y0 + Math.round((rnd() - .5) * 10);
    if (Math.abs(x - x0) + Math.abs(y - y0) < 3 || !goTo(b, x, y, x, y, 'chase')) continue;
    if (!goAdj(a, x, y, 'chase')) hold(a);
    s.hold = 7; return;
  }
}

// リーダーに ついていく
function follow(h) {
  const s = { k: 'follow', a: h, ms: [ctx.G.player], G: ctx.G, t: 0, go: true, dur: 7 + rnd() * 5, tick: 0 };
  h.soc = s; hold(h); ON.push(s); speak(h, one(['ついてく〜', 'まって〜', 'どこ いくの？']));
  return true;
}
function updFollow(s, dt) {
  const h = s.a, P = ctx.G.player; s.t += dt;
  if (dist(h, P) > 9) return end(s, true);
  if ((s.tick -= dt) <= 0) { s.tick = .7; if (h.state === 'idle' && dist(h, P) > 1.6) goAdj(h, ...tileOf(P), 'follow'); else if (h.state === 'idle' && !P.moving) lookAt(h, P); }
  if (s.t >= s.dur) { end(s); if (h.state === 'idle') { startAct(h, 'wave2'); speak(h, one(['またね〜', 'たのしかった！'])); } }
}

// 交流の とちゅうで いられるか（リーダーは 立ちどまって いる 間だけ）
function ok(e, s) {
  if (e.soc !== s) return true;   // おひるねに 入った 子など
  if (!e.P.root.visible) return false;
  if (isP(e)) return e.state === 'idle' && !e.moving;
  return e.state === 'idle' || (e.state === 'walk' && WALK[e.target?.kind]);
}

function end(s, abort) {
  const i = ON.indexOf(s); if (i >= 0) ON.splice(i, 1);
  if (s.G !== ctx.G) return;
  for (const e of [s.a, ...s.ms]) {
    if (e.soc !== s) continue; e.soc = null;
    if (e.act?.keep) { e.act.keep = false; e.act.st = e.state; }
    if (isP(e)) continue;
    if (e.state === 'walk' && WALK[e.target?.kind]) { e.path = []; e.state = 'idle'; }
    if (e.state === 'idle') e.t = abort ? .3 : linger();   // ひと息（ゆったり）
    e.rested = true;
  }
}

// 毎こま（main.js）
export function updSocial(dt) {
  for (let i = ON.length - 1; i >= 0; i--) {
    const s = ON[i]; if (s.G !== ctx.G) { ON.splice(i, 1); continue; }
    if (s.k === 'follow') { if (s.a.soc !== s || !ok(s.a, s)) end(s, true); else updFollow(s, dt); continue; }
    const all = [s.a, ...s.ms];
    if (all.some(e => !ok(e, s))) { end(s, true); continue; }
    if (!s.go) {
      s.wait -= dt;
      if (all.every(e => e.state !== 'walk')) begin(s);
      else if (s.wait <= 0) end(s, true);
      continue;
    }
    if (s.hold > 0) { s.hold -= dt; if (all.some(e => e.state === 'walk') && s.hold > 0) continue; s.hold = 0; lookAt(s.a, s.ms[0]); lookAt(s.ms[0], s.a); }
    s.t += dt;
    const d = SOCIAL[s.k];
    while (s.i < d.steps.length && d.steps[s.i][0] <= s.t) step(s, d.steps[s.i++]);
    if (s.t >= d.sec || all.every(e => e.soc !== s)) end(s);
  }
}
export const socialNow = () => ON.length;
// 場面（scenes-m.js）：すぐ はじめる
export function startSocial(k, a, ms) { return meet(a, k, ms); }
