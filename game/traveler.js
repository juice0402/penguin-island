// ペンギン島：島を深くする E の 旅のペンギン（できごと traveler・8〜17時）
// 海から ぴょんと 上がって、島の 建物を 見てまわる（おんせんが あれば つかる）。タップで あいさつ
// 17時に おうちが 空いていて なかまが TUNE.travelCap より 少なければ すむ（なかま+1）。だめなら 海へ 帰る。セーブしない（開きなおすと 島の上から）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { mkEnt, mkHelper, tileOf, faceTo, animEnt } from './penguins.js';
import { travelerGear } from './models/onsen.js';
import { stepPath, goNear, rectAdj, pickRole } from './jobs.js';
import { goPlayAt, arriveLife, updPlay, assignHomes } from './life.js';
import { arriveWear } from './wear.js';
import { endPlay } from './yuge.js';
import { hub } from './logistics.js';
import { sfx, jingle } from './sound.js';
import { updHud } from './hud.js';
import { frozenWaiting } from './drift.js';
import { MAP } from './data/maps.js';

let tv = null;
const WORDS = ['わぁ', 'いい島', 'すてき', 'ほー', 'にぎやか'];

// 岸の マス（歩ける・となりが 海・リーダーから 歩いて行ける）。hub に 近い物から 少し まぜて
function shore() {
  const G = ctx.G, gr = G.gr, c = hub(), out = [], reach = gr.distMap(...tileOf(G.player));
  for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) {
    const x = c.x + dx, y = c.y + dy; if (!gr.walk(x, y) || G.bmap.has(gr.key(x, y)) || !reach.has(gr.key(x, y))) continue;
    const s = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => gr.inside(x + a, y + b) && G.grid[y + b][x + a] === '~');
    if (s) out.push({ x, y, sx: s[0], sy: s[1], d: Math.abs(dx) + Math.abs(dy) + ctx.rnd() * 6 });
  }
  return out.sort((a, b) => a.d - b.d);
}
// ぴょん（a → b の 弧）
function jump(e, ax, az, bx, bz, dur, then, y0 = 0, y1 = 0) { tv.jump = { ax, az, bx, bz, t: 0, dur, then, y0, y1 }; e.state = 'jump'; }

export function travelerIn(resume) {
  const G = ctx.G, gr = G.gr, s = shore()[0]; if (!s || tv) return;
  const e = mkEnt('helper', s.x, s.y); travelerGear(e.P); e.P.root.scale.setScalar(1.12);
  e.P.root.userData.pick = { kind: 'traveler' }; G.pick.push(e.P.root);
  tv = { e, said: 0 };
  if (resume) { e.state = 'idle'; e.t = .5; return; }
  const X = gr.wx(s.x), Z = gr.wz(s.y), ox = X + s.sx * 1.6, oz = Z + s.sy * 1.6; e.pos.set(ox, -.3, oz); e.face = Math.atan2(-s.sx, -s.sy);
  ctx.fx.chips({ x: ox, z: oz }, 0xffffff, 8, 1.2); sfx('fish', { x: ox, z: oz });
  jump(e, ox, oz, X, Z, .8, () => { e.state = 'idle'; e.t = 1; ctx.fx.float('こんにちは', e.pos, 1.3); }, -.3, 0);
}

// 17時：すむか 帰るか（resume：島が かわった＝すぐ 消す）
export function travelerOut(resume) {
  if (!tv) return; const G = ctx.G, e = tv.e;
  if (resume || !G.helpers) { drop(); return; }
  endPlay(e);
  const cap = G.blds.filter(b => !b.site && b.def.home).reduce((a, b) => a + b.def.home, 0), free = cap - G.helpers.filter(h => h.home).length;
  if (free > 0 && G.helpers.length + frozenWaiting() < Math.min(TUNE.travelCap, MAP.cap)) {   // こおった なかまの 分は あけておく
    const [x, y] = tileOf(e); drop();
    const h = mkHelper(x, y, pickRole()); h.pop = .7; h.state = 'idle'; h.t = .9; h.face = 0;
    ctx.fx.float('！', h.pos, 1.1, 'big'); jingle('friend'); ctx.fx.toast(h.name + 'が すむことに！');
    assignHomes(); arriveWear(h); updHud(); ctx.saveSoon?.(); return;   // 何か 着てくる（wear.js・12/15）
  }
  ctx.fx.float('おうちが あればなぁ', e.pos, 1.5); ctx.fx.toast('旅の ペンギンが 帰っていく');
  const s = shore()[0]; tv.leave = s;
  if (s && goNear(e, [[s.x, s.y]], s.x, s.y, 'walk')) return;
  drop();
}
function drop() {
  const G = ctx.G, e = tv.e; e.P.root.parent?.remove(e.P.root);
  const i = G.pick.indexOf(e.P.root); if (i >= 0) G.pick.splice(i, 1); tv = null;
}

// タップ：あいさつ（手を ふる）
export function tapTraveler() {
  if (!tv) return; const e = tv.e, P = ctx.G.player;
  e.wave = 1.3; e.face = Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z);
  ctx.fx.float(tv.said++ % 2 ? '旅の とちゅう' : 'こんにちは', e.pos, 1.3); ctx.fx.hearts(e.pos);
}

// 次に 見に行く所（できている 建物。おんせんは つかる）
function next(e) {
  const G = ctx.G, list = G.blds.filter(b => !b.site && !b.def.road && !b.def.chute && !b.def.plant);
  const b = list[Math.floor(ctx.rnd() * list.length)];
  if (b && b.def.bath && ctx.rnd() < .6 && goPlayAt(e, b)) return;
  if (b && goNear(e, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'look')) { tv.at = b; return; }
  e.state = 'idle'; e.t = 2;
}

export function updTraveler(dt) {
  if (!tv) return; const e = tv.e, G = ctx.G; e.moving = false;
  if (e.state === 'jump') {
    const j = tv.jump; j.t += dt; const k = Math.min(1, j.t / j.dur);
    e.pos.x = j.ax + (j.bx - j.ax) * k; e.pos.z = j.az + (j.bz - j.az) * k; e.pos.y = j.y0 + (j.y1 - j.y0) * k + Math.sin(k * Math.PI) * .9;
    if (k >= 1) j.then();
  } else if (e.state === 'walk') {
    e.moving = true;
    if (stepPath(e, dt, TUNE.helperWalk * .85)) {
      if (tv.leave) { const s = tv.leave, X = G.gr.wx(s.x), Z = G.gr.wz(s.y); faceTo(e, s.x + s.sx, s.y + s.sy);
        jump(e, X, Z, X + s.sx * 1.8, Z + s.sy * 1.8, .8, () => { ctx.fx.chips(e.pos, 0xffffff, 10, 1.3); sfx('fish', e.pos); drop(); }, 0, -.5); }
      else if (e.target?.kind === 'play') { if (!arriveLife(e)) { e.state = 'idle'; e.t = 1; } }
      else { e.state = 'idle'; e.t = 3 + ctx.rnd() * 3; if (tv.at) { faceTo(e, tv.at.x, tv.at.y); ctx.fx.float(WORDS[Math.floor(ctx.rnd() * WORDS.length)], e.pos, 1.3); tv.at = null; } }
    }
  } else if (e.state === 'play') updPlay(e, dt, () => { e.state = 'idle'; e.t = 1.5; });
  else if (e.state === 'idle' && !tv.leave) { e.t -= dt; if (e.t <= 0) next(e); }
  if (tv) animEnt(e, dt);
}
export const travelerNow = () => tv && tv.e;
