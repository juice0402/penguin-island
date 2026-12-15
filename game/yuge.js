// ペンギン島：島を深くする E の おんせん（つかる あそび 'bath'・湯気）と 湯の わき口の 湯気
// つかる場所は 模型の userData.slots（6つ）・湯気は userData.steamAt。つかる秒は TUNE.bathSec（life.js の updPlay から）
import { T } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { allEnts } from './penguins.js';
import { sfx } from './sound.js';
import { restPlay } from './play2.js';

const SIT = -.12, v = new T.Vector3();

// あそびを やめる（温泉の中・ベンチの上なら もとの マスへ もどす）。夜・ふぶき・タップで
export function endPlay(e) {
  const p = e.play, gr = ctx.G.gr;   // すべり台の とちゅうで やめたときも、歩けない所（すべり台の上・海）なら もとの マスへ
  if (p?.x0 != null && (p.type === 'bath' || p.type === 'sit' || !gr.walk(...gr.tileAt(e.pos.x, e.pos.z)))) { e.pos.x = p.x0; e.pos.z = p.z0; e.stand = gr.tileAt(e.pos.x, e.pos.z); }
  restPlay(p);   // ブランコ・シーソー・ぼうえんきょうの 動く所を もどす（play2.js）
  e.play = null; e.pos.y = 0; e.sliding = e.climb = false;
}

// 温泉に つかる：ぴょんと 入る（.5秒）→ つかる → ぴょんと 出る（.5秒）。空いていなければ すぐ おわる（p.full）
export function updBath(h, p) {
  const b = p.b, u = b.m.userData, D = TUNE.bathSec, t = h.t;
  if (!u.slots || !ctx.G.blds.includes(b)) { p.full = true; h.t = D; return; }
  if (p.slot == null) {
    const used = new Set(allEnts().filter(o => o !== h && o.play?.type === 'bath' && o.play.b === b).map(o => o.play.slot));
    const free = u.slots.map((_, i) => i).filter(i => !used.has(i));
    if (!free.length) { p.full = true; h.t = D; ctx.fx.float('いっぱい', h.pos, 1.3); return; }
    p.slot = free[Math.floor(ctx.rnd() * free.length)];
    const [lx, lz] = u.slots[p.slot]; v.set(lx, 0, lz); b.m.localToWorld(v); p.sx = v.x; p.sz = v.z;
  }
  const hop = (k, ax, az, bx2, bz, y0, y1) => { h.pos.x = ax + (bx2 - ax) * k; h.pos.z = az + (bz - az) * k; h.pos.y = y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * .35; };
  if (t < .5) { hop(t / .5, p.x0, p.z0, p.sx, p.sz, 0, SIT); if (t + .02 >= .45 && !p.in) { p.in = true; ctx.fx.chips(h.pos, 0xc8f1fb, 8, 1); sfx('bath', h.pos); } return; }
  if (t < D - .5) {
    h.pos.x = p.sx; h.pos.z = p.sz; h.pos.y = SIT + Math.sin(ctx.t * 1.6 + p.slot) * .012; h.face = b.m.rotation.y + (p.slot % 3 - 1) * .25;
    if (!p.said && t > 1.6) { p.said = true; ctx.fx.float(ctx.rnd() < .5 ? 'ぽかぽか' : 'ふぅ〜', h.pos, 1.2); }
    if (!p.heart && t > D * .6) { p.heart = true; ctx.fx.hearts(h.pos); }
    return;
  }
  if (!p.out) { p.out = true; ctx.fx.chips(h.pos, 0xc8f1fb, 6, .9); }
  hop(Math.min(1, (t - (D - .5)) / .5), p.sx, p.sz, p.x0, p.z0, SIT, 0);
}

// 湯気（おんせんの 湯の上・湯の わき口）。fx の 湯気は ぜんぶで 1つの まとめ描き
let tOn = 0, tYu = 0;
export function updYuge(dt) {
  const G = ctx.G;
  if ((tOn -= dt) <= 0) {
    tOn = .28;
    for (const b of G.blds) {
      const at = b.m.userData.steamAt; if (!at || b.site) continue;
      const [lx, lz] = at[Math.floor(ctx.rnd() * at.length)]; v.set(lx, .3, lz); b.m.localToWorld(v); ctx.fx.steam(v.x, v.y, v.z);
    }
  }
  if ((tYu -= dt) <= 0) {
    tYu = .7; const list = []; for (const q of G.ice.values()) if (q.give === 'yu' && q.grow >= 1) list.push(q);
    if (list.length) { const q = list[Math.floor(ctx.rnd() * list.length)]; ctx.fx.steam(q.g.position.x, .2, q.g.position.z); }
  }
}
