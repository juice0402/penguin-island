// 物に むけた しぐさ（12/14（6）しょーくん「特定の オブジェクトに 対する 動作も 増やしたら いい」）。表は data/objacts.js
// whim.js の tryObj：手の あいた 子が そばの 物（建物・かざり・木・氷・岸・作業台）を えらぶ → 歩いて となりへ（target 'obj'）→ 物を 見て 表の 流れ
// 流れの 間は state 'idle'（t 99）で まつ。おわると h.rested（つぎは しごと）。見た目だけ（材料や にぎわいは かわらない）
// リーダーは となりに ある 物に だけ（歩かない・しゃべらない・acts.js の updActs から leaderObj）
import { makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { OBJ, ALIAS } from './data/objacts.js';
import { startAct, doEv, one, linger } from './acts.js';
import { goNear, rectAdj } from './jobs.js';
import { tileOf } from './penguins.js';

const rnd = makeRnd(23), ON = [];   // ON：進んでいる 流れ
const isP = e => e === ctx.G.player;
const pickW = list => { let n = rnd() * list.reduce((s, d) => s + d.w, 0); for (const d of list) if ((n -= d.w) <= 0) return d; return list[0]; };

// そばの 物：{ kind, x, y, w, h, ref（建物か ほれる物）}。R マスより 遠い物は 見ない
function near(e, R) {
  const G = ctx.G, gr = G.gr, [sx, sy] = tileOf(e), out = [], sea = new Set();
  const add = (k, x, y, w = 1, h = 1, ref = null) => { if (OBJ[k] && x + w - 1 >= sx - R && x <= sx + R && y + h - 1 >= sy - R && y <= sy + R) out.push({ k, x, y, w, h, ref }); };
  for (const b of G.blds) if (!b.site && b.g.visible) add(ALIAS[b.type] || b.type, b.x, b.y, b.w, b.h, b);
  if (G.bench) add('bench', G.bench.x, G.bench.y);
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const x = sx + dx, y = sy + dy, n = G.ice.get(gr.key(x, y));
    if (n) { if (!n.p && n.grow >= 1) add(n.give === 'wood' ? 'tree' : ALIAS[n.give] || n.give, x, y, 1, 1, n); continue; }   // こおった なかまの 氷は さわらない
    if (!gr.walk(x, y)) continue;
    for (const [a, c] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {   // 歩ける マスの となりの 海＝岸
      const k = gr.key(a, c); if (sea.has(k) || !gr.inside(a, c) || G.grid[c][a] !== '~' || G.reserved.has(k)) continue;
      sea.add(k); add('shore', a, c);
    }
  }
  return out;
}
// 種類ごとに まとめて えらぶ（岸や 木が たくさん あっても かたよらない）
function choose(list, G) {
  const by = {}; for (const o of list) (by[o.k] ||= []).push(o);
  const ks = Object.keys(by).map(k => [k, OBJ[k].filter(d => !d.if || d.if(G))]).filter(([, v]) => v.length);
  if (!ks.length) return null;
  const [k, vs] = ks[Math.floor(rnd() * ks.length)];
  return { o: one(by[k]), d: pickW(vs) };
}

// なかまの きまぐれ（whim.js）。そばに 物が なければ false
export function tryObj(h) {
  if (!TUNE.objR) return false;
  const c = choose(near(h, TUNE.objR), ctx.G); if (!c) return false;
  const { o, d } = c;
  if (!goNear(h, rectAdj(o.x, o.y, o.w, o.h), o.x, o.y, 'obj')) return false;
  const s = { d, o, e: h, G: ctx.G, t: 0, i: 0, go: false, wait: 8 };
  h.objA = s; ON.push(s); return true;
}
// 歩いて ついた（jobs.js の arriveH）
export function objArrive(h) {
  const s = h.objA; h.state = 'idle'; h.path = [];
  if (!s) { h.t = .4; return; }
  h.t = 99; begin(s);
}
// リーダー（acts.js の updActs）：立っている マスの となりの 物に
export function leaderObj(P) {
  const [sx, sy] = tileOf(P), G = ctx.G;
  const list = near(P, 2).filter(o => rectAdj(o.x, o.y, o.w, o.h).some(([a, b]) => a === sx && b === sy));
  const c = choose(list, G); if (!c) return false;
  const s = { d: c.d, o: c.o, e: P, G, t: 0, i: 0, go: false, wait: 0 };
  P.objA = s; ON.push(s); begin(s); return true;
}

function center(o) { const gr = ctx.G.gr; return { x: gr.wx(o.x + (o.w - 1) / 2), y: 0, z: gr.wz(o.y + (o.h - 1) / 2) }; }
function faceObj(e, o, away) { const c = center(o); e.face = Math.atan2(c.x - e.pos.x, c.z - e.pos.z) + (away ? Math.PI : 0); }
function begin(s) { s.go = true; faceObj(s.e, s.o, s.d.away); }

// 物の はんのう：pop ぽよん・shake ゆれる・snow 雪が まう・drop 頭に 雪が どさっ・splash 水しぶき
function react(s, k) {
  const o = s.o, r = o.ref, p = center(o), e = s.e;
  if (k === 'pop' || k === 'shake') { if (r && 'shake' in r) r.shake = .3; else if (r) r.pop = .35; }
  if (k === 'snow' || k === 'shake') ctx.fx.chips(p, 0xffffff, k === 'snow' ? 6 : 4, .8);
  if (k === 'drop') { ctx.fx.chips(e.pos, 0xffffff, 12, .45); ctx.fx.chips(p, 0xffffff, 6, .7); }
  if (k === 'splash') ctx.fx.chips(p, 0x9fd8ff, 9, 1.1);
}

function step(s, v) {
  const e = s.e;
  if (v.look) faceObj(e, s.o);
  if (v.act) startAct(e, v.act, true);
  doEv(e, v);   // 表情・絵・擬音・言葉（リーダーは 言わない）・しぶき・はねる
  if (v.o) react(s, v.o);
}

// まだ いられるか（物が なくなった・動いた・ほかの ことを はじめた）
function ok(s) {
  const e = s.e, r = s.o.ref, G = ctx.G;
  if (!e.P.root.visible || (r && (r.site || (r.def ? !G.blds.includes(r) : G.ice.get(G.gr.key(r.x, r.y)) !== r)))) return false;
  if (isP(e)) return e.state === 'idle' && !e.moving;
  return e.state === 'idle' || (e.state === 'walk' && e.target?.kind === 'obj');
}

function end(s, abort) {
  const i = ON.indexOf(s); if (i >= 0) ON.splice(i, 1);
  const e = s.e; if (s.G !== ctx.G || e.objA !== s) return;
  e.objA = null;
  if (e.act?.keep) { e.act.keep = false; e.act.st = e.state; }
  if (isP(e)) return;
  if (e.state === 'walk' && e.target?.kind === 'obj') { e.path = []; e.state = 'idle'; }
  if (e.state === 'idle') e.t = abort ? .3 : linger();
  e.rested = true;
}

// 毎こま（main.js）
export function updObjs(dt) {
  for (let i = ON.length - 1; i >= 0; i--) {
    const s = ON[i]; if (s.G !== ctx.G || s.e.objA !== s) { ON.splice(i, 1); continue; }
    if (!ok(s)) { end(s, true); continue; }
    if (!s.go) { if ((s.wait -= dt) <= 0) end(s, true); continue; }
    s.t += dt;
    const st = s.d.steps;
    while (s.i < st.length && st[s.i][0] <= s.t) step(s, st[s.i++][1]);
    if (s.t >= s.d.sec) end(s);
  }
}
export const objNow = () => ON.length;
// 場面（scenes-m.js）：この 子を この 物へ（種類 k の 表の i ばんめ）
export function startObj(h, o, i = 0) {
  const d = OBJ[o.k][i]; if (!d) return false;
  const s = { d, o, e: h, G: ctx.G, t: 0, i: 0, go: false, wait: 8 };
  h.objA = s; ON.push(s); begin(s); h.state = 'idle'; h.t = 99; return true;
}
