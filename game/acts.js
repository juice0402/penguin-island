// ペンギンの しぐさ（12/14 しょーくん「ペンギンの 仕草とか、一生 見ていても 飽きない」）
// 表は data/acts.js。e.act（{ k, t, i, st, keep }）が あれば penguins.js の animEnt が actPose で 形を 上書きする
// しぐさは 見た目だけ（state は かえない）。state か 歩きが かわったら やめる（keep の ときは social.js が やめる）
// リーダーは ぼんやり 立っていると ときどき しぐさ（しゃべらない）・そばの なかまが まねを する ことも
import { makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { ACTS, SOLO, COLD, AFTER, FULL, QUICK, LEAD } from './data/acts.js';
import { leaderObj } from './objact.js';
import { setExpr } from './face.js';
import { emote } from './emote.js';
import { speak } from './talk.js';
import { evNow } from './events.js';
import { soloOf } from './persona.js';

const rnd = makeRnd(17);   // ゲームの 乱数とは べつ（見た目だけ）
export const one = a => a[Math.floor(rnd() * a.length)];
const pickW = list => { let n = rnd() * list.reduce((s, [, w]) => s + w, 0); for (const [k, w] of list) if ((n -= w) <= 0) return k; return list[0][0]; };
export const dist = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
export const lookAt = (a, b) => { a.face = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); };

export function startAct(e, k, keep) {
  const a = ACTS[k]; if (!a || !e?.P.root.visible) return false;
  if (e.act) stopAct(e);
  e.act = { k, t: 0, i: 0, st: e.state, keep: !!keep };
  if (a.x) setExpr(e, a.x[0], a.x[1]);
  return true;
}
export function stopAct(e) {
  const a = e.act && ACTS[e.act.k]; e.act = null; a?.end?.(e);
  e.P.fl.position.z = e.P.fr.position.z = .05;
}

// できごと（しぐさと social.js の ふたりの 流れで つかう）。w（言葉）は リーダーは 言わない
export function doEv(e, v) {
  if (v.x) setExpr(e, v.x[0], v.x[1]);
  if (v.e) emote(e, v.e);
  if (v.s) ctx.fx.float(v.s, e.pos, 1.25, 'sfx');
  if (v.w) speak(e, one(v.w));
  if (v.f === 'snow') ctx.fx.chips(e.pos, 0xffffff, 6, 1); else if (v.f === 'hearts') ctx.fx.hearts(e.pos);
  if (v.hop) e.joy = 1;
}

// 毎こま（penguins.js）：いまの しぐさの 形。おわったら null
export function actPose(e, tt, dt) {
  const s = e.act, a = ACTS[s.k];
  if (!s.keep && (e.state !== s.st || e.moving)) { stopAct(e); return null; }
  s.t += dt;
  while (a.at && s.i < a.at.length && a.at[s.i][0] <= s.t) doEv(e, a.at[s.i++][1]);
  if (s.t >= a.sec) { stopAct(e); return null; }
  return a.pose(s.t, e, dt);
}

// あいている なかま（しごと・食事・ねる・運ぶ・交流の とちゅう でない）
export function free(o) {
  if (!o?.P.root.visible || o.soc || o.objA || o.carry?.length || o.dish || o.nap > 0 || o.dance > 0 || o.trip > 0 || o.pop > 0) return false;
  if (o === ctx.G.player) return o.state === 'idle' && !o.moving && (o.idleT || 0) > 1.5;
  return o.state === 'idle' || (o.state === 'walk' && o.target?.kind === 'walk');
}

// なかまが ひとりで しぐさ（whim.js）：手を 止めて その場で
export function soloAct(h) {
  const G = ctx.G, c = G.clock, cold = evNow() === 'storm' || c >= 19 || c < 8;
  const k = cold && rnd() < .4 ? one(COLD) : h.hunger > .8 && rnd() < .5 ? 'rub' : h.hunger < .15 && rnd() < .25 ? one(FULL)
    : h.workedAt && ctx.t - h.workedAt < 8 && rnd() < .4 ? one(AFTER) : pickW(soloOf(h));   // 性格で よく する しぐさ（12/15）
  h.state = 'idle'; h.path = []; h.t = ACTS[k].sec + linger(); startAct(h, k);
}
// きまぐれの あとの ひと息（12/14（6）しょーくん「もう少し ゆったり」）
export const linger = () => .4 + rnd() * TUNE.whimLinger;
// 歩いて ついた とき（jobs.js の arriveH）：ちょっとした しぐさ
export function quickAct(h) { const k = one(QUICK); h.t = Math.max(h.t, ACTS[k].sec + .2); startAct(h, k); }

// リーダーが タップで なかまを えらんだ とき：その子の はんのう
export function poke(h) {
  if (h.state === 'sleep') { ctx.fx.float(one(['むにゃ…', 'すぴー']), h.pos, 1.1, 'zz'); return; }
  lookAt(h, ctx.G.player);
  if (free(h) || h.state === 'idle') { h.t = Math.max(h.t, 1.8); startAct(h, one(['wave2', 'shy', 'tilt', 'bounce', 'pose', 'jump', 'love', 'flap'])); }
  else { setExpr(h, one(['joy', 'wow', 'shy']), 1.2); emote(h, one(['note', 'spark', 'heart'])); }
}

// できあがり・Lv が 上がった とき：そばの なかまが はくしゅ・ばんざい（しごと中でも 見た目だけ）
export function cheer(pos, r = 6) {
  for (const h of ctx.G.helpers) {
    if (!h.P.root.visible || h.state === 'sleep' || h.state === 'eat' || h.soc || dist(h, { pos }) > r) continue;
    const k = one(['clap', 'cheer', 'bounce', 'clap']); setTimeout(() => { if (ctx.G?.helpers.includes(h) && !h.act) { lookAt(h, { pos }); startAct(h, k, h.state === 'work'); } }, rnd() * 500);
  }
}

// 毎こま（main.js）：リーダーの ぼんやり しぐさ と まね
let copyQ = null;
export function updActs(dt) {
  const G = ctx.G, P = G.player; if (!G) return;
  if (copyQ && (copyQ.t -= dt) <= 0) {
    const { h, k } = copyQ; copyQ = null;
    if (free(h) && h.state === 'idle') { lookAt(h, P); h.t = Math.max(h.t, ACTS[k].sec + .4); startAct(h, k); if (rnd() < .5) speak(h, one(['まね〜', 'ぼくも！', 'こう？'])); }
  }
  if (P.state !== 'idle' || P.moving || P.soc) { P.idleT = 0; P.nextAct = 0; return; }
  P.idleT = (P.idleT || 0) + dt;
  if (!TUNE.leaderIdle || P.act) return;
  P.nextAct ||= TUNE.leaderIdle;
  if (P.idleT < P.nextAct || P.objA) return;
  if (rnd() < TUNE.leaderObj && leaderObj(P)) { P.nextAct = P.idleT + 9 + rnd() * 6; return; }   // となりの 物に しぐさ（objact.js）
  const c = G.clock, k = P.idleT > 40 && rnd() < .5 ? 'doze' : (c >= 19 || c < 8) && rnd() < .3 ? one(COLD) : one(LEAD);
  startAct(P, k); P.nextAct = P.idleT + ACTS[k].sec + 4 + rnd() * 6;
  // そばの なかまが まねを する
  if (rnd() < TUNE.copyChance) {
    const h = G.helpers.filter(o => free(o) && o.state === 'idle' && !o.act && dist(o, P) < 4).sort((a, b) => dist(a, P) - dist(b, P))[0];
    if (h) copyQ = { h, k, t: .9 };
  }
}
