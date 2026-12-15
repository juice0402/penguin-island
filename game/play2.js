// ペンギン島：かざりで あそぶ（12/15・life.js の updPlay から PLAY2[種類]）
// swing ブランコ（2人）・seesaw シーソー（2人・ひとりだと かたむいた まま → あきらめる）・skate こおりの 池（何人でも・ときどき つるっ）・peek ぼうえんきょう（1人）
// すわる所は 模型の userData.slots（sit.js と 同じ えらび方＝いちばん 近い 空いた所）。のる（.5秒）→ あそぶ → おりる（.5秒）
// やめたときは yuge.js の endPlay が もとの マスへ・restPlay で 模型の 動く所を もどす。リーダーは しゃべらない
import { T } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { allEnts } from './penguins.js';
import { center } from './build.js';

const A = new T.Vector3();
const night = () => ctx.G.clock >= 17.5 || ctx.G.clock < 6.5;
const talk = (h, L) => { if (h !== ctx.G.player) ctx.fx.float(L[Math.floor(ctx.rnd() * L.length)], h.pos, 1.2); };
const at = (b, x, y, z) => { b.m.updateWorldMatrix(true, false); return b.m.localToWorld(A.set(x, y, z)); };
const mates = (h, b, type) => allEnts().filter(o => o !== h && o.state === 'play' && o.play?.type === type && o.play.b === b && o.play.slot != null);
// ぴょんと とぶ（k：0→1）
function hop(h, k, ax, ay, az, bx, by, bz) {
  h.pos.x = ax + (bx - ax) * k; h.pos.z = az + (bz - az) * k; h.pos.y = ay + (by - ay) * k + Math.sin(k * Math.PI) * .3;
}
function takeSlot(h, p, type) {
  const b = p.b, S = b.m.userData.slots; if (!S) return -1;
  const used = new Set(mates(h, b, type).map(o => o.play.slot)), free = S.map((_, i) => i).filter(i => !used.has(i));
  if (!free.length) return -1;
  const d = i => { at(b, S[i][0], 0, S[i][1]); return Math.hypot(A.x - p.x0, A.z - p.z0); };
  return free.reduce((a, i) => (d(i) < d(a) ? i : a), free[0]);
}
function full(h, p, w) { p.full = true; p.slot = -1; h.t = TUNE.playSec; talk(h, [w]); }
// おりる：さいごの .5秒（はじめに いた所を おぼえて もとの マスへ）
function off(h, p, t, D) {
  if (p.ex == null) { p.ex = h.pos.x; p.ey = h.pos.y; p.ez = h.pos.z; }
  hop(h, Math.min(1, (t - (D - .5)) / .5), p.ex, p.ey, p.ez, p.x0, 0, p.z0);
}

// ブランコ：だんだん 大きく こいで・さいごは しずかに とまる
function swing(h, p) {
  const b = p.b, u = b.m.userData, D = TUNE.playSec, t = h.t;
  if (p.slot == null) { p.slot = takeSlot(h, p, 'swing'); if (p.slot < 0) return full(h, p, 'いっぱい'); }
  const [sx, sz] = u.slots[p.slot], piv = u.swings[p.slot], R = u.rope;
  const amp = t < .5 ? 0 : Math.min(.6, (t - .5) * .12) * Math.min(1, Math.max(0, (D - .6 - t) / 1.6)), a = Math.sin((t - .5) * 2.7) * amp;
  h.face = b.m.rotation.y;
  if (t >= D - .5) { piv.rotation.x = 0; return off(h, p, t, D); }
  piv.rotation.x = a; at(b, sx, u.pivY - R * Math.cos(a) - .07, sz - R * Math.sin(a));
  if (t < .5) return hop(h, t / .5, p.x0, 0, p.z0, A.x, A.y, A.z);
  h.pos.copy(A);
  if (!p.said && t > 3) { p.said = true; talk(h, ['ゆ〜らゆら', 'たかーい！', 'きもちいい〜']); }
}

// シーソー：2人で ぎっこんばったん。ひとりだと じぶんの ほうに かたむいた まま（5秒で あきらめる）
function seesaw(h, p, dt) {
  const b = p.b, u = b.m.userData, D = TUNE.playSec, t = h.t;
  if (p.slot == null) { p.slot = takeSlot(h, p, 'seesaw'); if (p.slot < 0) return full(h, p, 'いっぱい'); }
  const [sx, sz, f] = u.slots[p.slot], on = t >= .5 && t < D - .5;
  const pal = mates(h, b, 'seesaw').some(o => o.t >= .5 && o.t < TUNE.playSec - .5); if (pal && on) p.pal = true;
  const want = on ? (pal ? Math.sin(ctx.t * 2.4) * .3 : -Math.sign(sx) * .28) : pal ? null : 0;
  if (want != null && u.sawT !== ctx.t) { u.sawT = ctx.t; u.sawA = (u.sawA || 0) + (want - (u.sawA || 0)) * Math.min(1, dt * 8); u.saw.rotation.z = u.sawA; }
  const a = u.saw.rotation.z; h.face = b.m.rotation.y + f;
  if (t >= D - .5) return off(h, p, t, D);
  at(b, sx * Math.cos(a), u.pivY + sx * Math.sin(a) + .01, sz);
  if (t < .5) return hop(h, t / .5, p.x0, 0, p.z0, A.x, A.y, A.z);
  h.pos.copy(A);
  if (!pal && !p.pal && !p.said && t > 2.5) { p.said = true; talk(h, ['あれ？', 'だれか〜', 'うごかない…']); }
  if (!p.pal && t > 5.5) { p.full = true; h.t = D - .5; talk(h, ['つまんない…', 'また こんど']); }   // ひとりで あきらめる（にぎわいは なし）
  if (p.pal && !p.said2 && t > 3) { p.said2 = true; talk(h, ['ぎっこん', 'ばったん', 'きゃはは！']); }
}

// こおりの 池：わを かいて すべる（ときどき おなかで）。4わりで いちど つるっと まわる
function skate(h, p, dt) {
  const b = p.b, R = b.m.userData.rink, D = TUNE.playSec, t = h.t, c = center(b);
  if (p.ph == null) { p.ph = ctx.rnd() * 6.28; p.dir = ctx.rnd() < .5 ? 1 : -1; p.slip = ctx.rnd() < .4 ? 2.5 + ctx.rnd() * 5 : -1; }
  if (t >= D - .5) { h.sliding = false; return off(h, p, t, D); }
  const tt = Math.max(t, .5), th = p.ph + p.dir * (tt - .5) * 1.5, r = R.r * (.75 + .25 * Math.sin(tt * .9 + p.ph));
  const X = c.X + Math.cos(th) * r, Z = c.Z + Math.sin(th) * r * .85;
  if (t < .5) { h.face = Math.atan2(X - p.x0, Z - p.z0); return hop(h, t / .5, p.x0, 0, p.z0, X, R.y, Z); }
  h.pos.set(X, R.y, Z);
  const s = t - p.slip;
  if (p.slip > 0 && s >= 0 && s < .9) {   // つるっ → くるくる
    if (!p.slipped) { p.slipped = true; talk(h, ['つるっ！', 'わわっ']); h.sliding = false; }
    h.face += dt * 14; h.pos.y = R.y + Math.abs(Math.sin(s / .9 * Math.PI)) * .15; return;
  }
  if (p.slipped && !p.said && s > 1.2) { p.said = true; talk(h, ['えへへ', 'セーフ！']); }
  h.face = Math.atan2(-Math.sin(th) * p.dir, Math.cos(th) * .85 * p.dir);
  h.sliding = Math.sin(t * .6 + p.ph) > .55;   // ときどき おなかで すべる
}

// ぼうえんきょう：よこから のぞいて つつを ゆっくり まわす（1人ずつ）
function peek(h, p) {
  const b = p.b, u = b.m.userData, D = TUNE.playSec, t = h.t;
  if (p.slot == null) { if (mates(h, b, 'peek').length) return full(h, p, 'じゅんばん'); p.slot = 0; }
  h.face = b.m.rotation.y + u.eye[2];
  if (t >= D - .5) { u.tube.rotation.y = u.tubeY; return off(h, p, t, D); }
  at(b, u.eye[0], 0, u.eye[1]);
  if (t < .5) return hop(h, t / .5, p.x0, 0, p.z0, A.x, 0, A.z);
  h.pos.set(A.x, 0, A.z); u.tube.rotation.y = u.tubeY + Math.sin((t - .5) * .8) * .35;
  if (!p.said && t > 3) { p.said = true; talk(h, night() ? ['ほしが いっぱい', 'おつきさま！', 'まっくら…'] : ['ふねが みえる！', 'あ、とり！', 'くじら…いない', 'ふたが してあった']); }
}

export const PLAY2 = { swing, seesaw, skate, peek };

// やめたとき（endPlay）：模型の 動く所を もどす
export function restPlay(p) {
  const u = p?.b?.m.userData; if (!u) return;
  if (p.type === 'swing' && u.swings && p.slot >= 0) u.swings[p.slot].rotation.x = 0;
  if (p.type === 'seesaw' && u.saw && p.slot >= 0) { u.sawA = 0; u.saw.rotation.z = 0; }
  if (p.type === 'peek' && u.tube && p.slot === 0) u.tube.rotation.y = u.tubeY;
}
