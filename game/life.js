// ペンギン島：くらし（時こく・朝昼夕夜の明るさ・おなか・ねる・おうち・あそぶ）
import { T } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { tileOf, faceTo, allEnts } from './penguins.js';
import { goAdj, goTo, goNear, rectAdj } from './jobs.js';
import { claimDish, eatDish, addNigi } from './kitchen.js';
import { updBath, endPlay } from './yuge.js';
import { updSit } from './sit.js';
import { PLAY2 } from './play2.js';
import { doorOf, doorTiles, center } from './build.js';
import { regrowAll } from './world.js';
import { newDay, shelter, storming } from './events.js';
import { growSaplings } from './plant.js';
import { whalePos } from './whale.js';
import { goBigSlide, updBigSlide } from './meisho.js';
import { matsuriThink } from './matsuri.js';
import { slideEnds } from './way.js';
import { emote } from './emote.js';
import { favOf, favSpot } from './persona.js';
import { FAV_PLAY } from './data/persona.js';

// ---------- 時こく ----------
export const isNight = h => h >= 21 || h < 5.5;
// 夜の深さ 0〜1（18時から暗くなって21時でいちばん暗い・5時から明るくなって7時で昼）
export function nightK(h = ctx.G.clock) {
  if (h >= 21 || h < 5) return 1;
  if (h >= 18) return (h - 18) / 3;
  if (h < 7) return 1 - (h - 5) / 2;
  return 0;
}
// 明るさの表：[時, 太陽, 空の光, 空と海の色, 太陽の色]
const SKY = [
  [0, .35, .62, 0x102a52, 0x9ab8ff], [5, .35, .62, 0x102a52, 0x9ab8ff], [6.5, 1.3, 1, 0x4a78b4, 0xffc89a],
  [8, 2.3, 1.2, 0x1e6fc4, 0xffe9cc], [16, 2.3, 1.2, 0x1e6fc4, 0xffe9cc], [19, 1.4, .95, 0x2f5a9c, 0xff9a62],
  [21, .35, .62, 0x102a52, 0x9ab8ff], [24, .35, .62, 0x102a52, 0x9ab8ff],
];
const cA = new T.Color(), cB = new T.Color();
function sky() {
  const h = ctx.G.clock, st = ctx.stage; let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= h) i++;
  const a = SKY[i], b = SKY[i + 1], k = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
  st.sun.intensity = a[1] + (b[1] - a[1]) * k; st.hemi.intensity = a[2] + (b[2] - a[2]) * k;
  cA.setHex(a[3]).lerp(cB.setHex(b[3]), k); st.scene.background.copy(cA); st.seaMesh.material.color.copy(cA);
  cA.setHex(a[4]).lerp(cB.setHex(b[4]), k); st.sun.color.copy(cA);
  st.sun.position.x = -7 + (h - 12) * .5;
}
export function setClock(h) { ctx.G.clock = h; sky(); glows(); }

// 光る物（昼も TUNE.dayGlow だけ うっすら・夜は しっかり。イグルーの入口は、中にだれかいると明るい）。まわりの光の輪は mood.js
function glows() {
  const G = ctx.G, n = TUNE.dayGlow + (1 - TUNE.dayGlow) * nightK();
  for (const b of G.blds) {
    if (b.site) continue; const inn = G.helpers.some(h => h.inside === b);
    for (const m of b.m.userData.glows || []) if (!m.userData.keep) m.material.emissiveIntensity = n * (m.userData.door ? (inn ? 2 : .35) : 1.8);
  }
}

export function updClock(dt) {
  const G = ctx.G, was = G.clock;
  // はじめての なかまを 助けるまでは 朝の まま（12/14 しょーくん「夜に 助けると お礼の あと すぐ 寝ちゃう」）。前の セーブで 夜なら 朝へ
  if (!G.helpers.length) { if (isNight(G.clock)) G.clock = TUNE.startHour; sky(); glows(); return; }
  const hrs = 15.5 + 8.5 / TUNE.nightFast;   // 夜（21時〜5時半）が 早くても 1日ぜんぶで daySec 秒（12/15 Codex #5 の 17・しょーくん「ちょうど 4分」）
  G.clock += dt * hrs / TUNE.daySec * (isNight(G.clock) ? TUNE.nightFast : 1);
  if (G.clock >= 24) { G.clock -= 24; G.day++; }
  if (was < 21 && G.clock >= 21 && G.helpers.length) ctx.fx.toast('おやすみの じかん');
  if (was < 6 && G.clock >= 6) { regrowAll(); ctx.fx.toast(G.day + '日め の あさ！'); growSaplings(); newDay(); }   // 夜明けの できごとの くじ
  // おひる・ばんごはんは、みんなで テーブルへ
  for (const [hr, txt] of [[12, 'おひるごはん！'], [18, 'ばんごはん！']]) if (was < hr && G.clock >= hr && G.helpers.length) {
    ctx.fx.toast(txt); for (const h of G.helpers) if (h.state !== 'sleep') h.hunger = Math.max(h.hunger, 1);
  }
  sky(); glows();
}

// ---------- おうち ----------
export function assignHomes() {
  const G = ctx.G, homes = G.blds.filter(b => !b.site && b.def.home);
  for (const h of G.helpers) if (h.home && !homes.includes(h.home)) h.home = null;
  for (const b of homes) {
    let n = G.helpers.filter(h => h.home === b).length;
    for (const h of G.helpers) if (!h.home && n < b.def.home) { h.home = b; n++; }   // 名前は おうちを タップしたときだけ（12/15 しょーくん・player.js の homeInfo）
  }
}
// 建物を動かす・こわすとき、中でねている子と 入る とちゅうの子は 外へ
export function kickOut(b) {
  for (const h of ctx.G.helpers) if (h.inside === b || (h.state === 'enter' && h.home === b)) { const d = doorOf(b); outOf(h, d); h.state = 'idle'; h.t = .5; }
}
function outOf(h, d) {
  const gr = ctx.G.gr; h.inside = null; h.P.root.visible = true;
  if (d) { h.pos.set(gr.wx(d.sx), 0, gr.wz(d.sy)); h.stand = [d.sx, d.sy]; }
}

// ---------- 考える ----------
// くらしのこと（ねる・食べる）を先に決める。決めたら true
export function lifeThink(h) {
  const G = ctx.G;
  if (isNight(G.clock)) { goSleep(h); return true; }
  if (h.hunger >= 1 && goEat(h)) return true;
  if (shelter(h)) return true;   // ふぶきの間は 集まる
  if (matsuriThink(h)) return true;   // 雪まつりの間は やぐらで おどる
  return false;
}

function goSleep(h) {
  const b = h.home;
  if (b) { const d = doorOf(b); if (d && goTo(h, d.sx, d.sy, d.sx, d.sy, 'home')) return; }
  // おうちのない子は、テーブルのそばで まるくなって ねる
  const G = ctx.G, gr = G.gr, T2 = G.table.built ? G.table : G.bench, tiles = [];
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (gr.walk(T2.x + dx, T2.y + dy)) tiles.push([T2.x + dx, T2.y + dy]);
  if (goNear(h, tiles, T2.x, T2.y, 'sleepOut')) return;
  h.state = 'sleep'; h.t = 0;
}

export function goEat(h) {
  const d = claimDish(h); if (!d) return false;
  const T2 = ctx.G.table; if (goAdj(h, T2.x, T2.y, 'eat', true)) { h.eatD = d; return true; }
  d.claim = null; return false;
}

// あそぶ（仕事がないとき・夕方）。あそび場があればそこで。なければ雪だま・海をながめる
export function goPlay(h) {
  const G = ctx.G, gr = G.gr, rnd = ctx.rnd;
  const spots = G.blds.filter(b => !b.site && b.def.play), opts = [];
  for (const b of spots) opts.push(b, b);
  if (G.helpers.length > 1) opts.push('ball');
  opts.push('look');
  // すきな あそび場（12/15）：TUNE.favPlay の わりあいで そこへ（なければ いつもの えらび方）
  const fp = FAV_PLAY[favOf(h)?.play], fav = fp && rnd() < TUNE.favPlay && [...(fp.b ? spots.filter(b => fp.b.includes(b.type)) : []), ...(fp.p && !(fp.p === 'ball' && G.helpers.length < 2) ? [fp.p] : [])];
  const pick = fav && fav.length ? fav[Math.floor(rnd() * fav.length)] : opts[Math.floor(rnd() * opts.length)];
  if (pick === 'ball' || pick === 'look') {
    const [sx, sy] = tileOf(h), tiles = [];
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = sx + dx, y = sy + dy; if (!gr.walk(x, y)) continue;
      if (pick === 'look' && !gr.adj(x, y).length) continue;
      if (pick === 'look' && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => gr.inside(x + a, y + c) && G.grid[y + c][x + a] === '~')) continue;
      tiles.push([x, y]);
    }
    if (!tiles.length) return false;
    const t = tiles[Math.floor(rnd() * tiles.length)];
    if (goTo(h, t[0], t[1], t[0], t[1], 'play')) { h.play = { type: pick }; return true; }
    return false;
  }
  return goPlayAt(h, pick);
}
// あそび場 b で あそぶ（リーダーも）
export function goPlayAt(h, b) {
  const gr = ctx.G.gr;
  if ((b.def.play === 'slide' || b.def.play === 'bigslide') && !gr.walk(...slideEnds(b.def, b.x, b.y, b.rot)[1])) return false;   // 下りる所が 海や 建物なら すべらない
  if (b.def.play === 'bigslide') return goBigSlide(h, b);   // F：氷の大すべり台（meisho.js）
  if (b.def.play === 'slide') {
    // はしごの前（回した向きの左はし）へ
    const c = center(b), a = b.rot * Math.PI / 2, lx = -(b.def.w / 2 + .5);
    const X = c.X + lx * Math.cos(a), Z = c.Z - lx * Math.sin(a), [tx, ty] = gr.tileAt(X, Z);
    if (goTo(h, tx, ty, tx, ty, 'play')) { h.play = { type: 'slide', b }; return true; }
    return false;
  }
  const front = b.def.play === 'sit' && goNear(h, doorTiles(b.x, b.y, b.w, b.h, b.rot), b.x, b.y, 'play');   // ベンチは 前から
  if (front || goNear(h, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'play', !['bath', 'sit'].includes(b.def.play))) { h.play = { type: b.def.play, b }; return true; }
  return false;
}

// ---------- 着いたとき ----------
export function arriveLife(h) {
  const k = h.target && h.target.kind, gr = ctx.G.gr;
  if (k === 'home') {
    const b = h.home, d = b && doorOf(b); if (!d) { h.state = 'sleep'; h.t = 0; return true; }
    h.state = 'enter'; h.t = 0; h.door = d; h.face = Math.atan2(d.X - h.pos.x, d.Z - h.pos.z); return true;
  }
  if (k === 'sleepOut') { h.state = 'sleep'; h.t = 0; h.face = ctx.rnd() * 6; return true; }
  if (k === 'eat') {
    const d = h.eatD; if (!d || !d.m.parent) { h.eatD = null; return false; }
    h.state = 'eat'; h.t = 0; faceTo(h, ctx.G.table.x, ctx.G.table.y); return true;
  }
  if (k === 'play') {
    h.state = 'play'; h.t = 0; const p = h.play || { type: 'look' };
    if (p.b) { const c = center(p.b); h.face = Math.atan2(c.X - h.pos.x, c.Z - h.pos.z); p.x0 = h.pos.x; p.z0 = h.pos.z; }
    else if (p.type === 'look') {
      const [x, y] = tileOf(h); for (const [a, c] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (gr.inside(x + a, y + c) && ctx.G.grid[y + c][x + a] === '~') { faceTo(h, x + a, y + c); break; }
    }
    return true;
  }
  return false;
}

// ---------- 毎こま（くらしの動き）。動かしたら true ----------
export function updLife(h, dt, think) {
  const G = ctx.G; h.hunger += dt / TUNE.hungerSec;
  if (h.hunger > 1.2 && h.state !== 'sleep' && h.state !== 'eat') {
    h.grumble -= dt; if (h.grumble <= 0) { h.grumble = 18; ctx.fx.float('おなか すいた…', h.pos, 1.5, 'warn'); }
  }
  // 歩いているとちゅうで夜になったら、ねに帰る
  if (isNight(G.clock) && (['idle', 'work', 'play'].includes(h.state) || (h.state === 'walk' && !['home', 'sleepOut'].includes(h.target?.kind)))) {
    endPlay(h); think(h); return true;
  }
  const s = h.state;
  if (s === 'enter') {
    h.t += dt; const d = h.door, k = Math.min(1, h.t / .7);
    h.pos.x += (d.X - h.pos.x) * Math.min(1, dt * 5); h.pos.z += (d.Z - h.pos.z) * Math.min(1, dt * 5); h.moving = true;
    if (k >= 1) { if (h.home && G.blds.includes(h.home)) { h.inside = h.home; h.P.root.visible = false; } h.state = 'sleep'; h.t = 0; }   // おうちが なくなっていたら 外で ねる
    return true;
  }
  if (s === 'sleep') {
    h.t += dt; h.zz -= dt;
    if (h.zz <= 0) { h.zz = 1.6 + ctx.rnd(); const p = h.inside ? center(h.inside) : null; ctx.fx.float('Zz', p ? { x: p.X, z: p.Z } : h.pos, p ? 1.7 : .8, 'zz'); }
    if (!isNight(G.clock) && G.clock >= h.wakeAt) {
      if (h.inside) outOf(h, doorOf(h.inside)); h.P.root.visible = true;   // 朝は かならず 見える
      h.state = 'wake'; h.t = 0; h.face = 0; h.hunger = Math.max(h.hunger, .9); h.wakeAt = 6 + ctx.rnd() * .9;
    }
    return true;
  }
  if (s === 'wake') { h.t += dt; if (h.t > 1.6) { h.morning = true; think(h); } return true; }
  if (s === 'eat') {
    h.t += dt; const d = h.eatD;
    if (!d || !d.m.parent) { h.eatD = null; think(h); return true; }
    if (h.t >= TUNE.eatTime) { eatDish(d, h); h.eatD = null; h.hunger = 0; think(h); }
    return true;
  }
  if (s === 'play') { updPlay(h, dt, think); return true; }
  return false;
}

// あそびの中身（おどる・すべり台・雪だま・海をながめる）
export function updPlay(h, dt, think) {
  const p = h.play || { type: 'look' }, G = ctx.G; h.t += dt;
  if (p.b && p.type !== 'bath' && p.type !== 'sit' && !G.blds.includes(p.b)) { endPlay(h); h.playDone = ctx.t; think(h); return; }   // こわした あそび場（にぎわいは なし）
  if (p.type === 'whale') { const w = whalePos(); if (w) h.face = Math.atan2(w.x - h.pos.x, w.z - h.pos.z); }   // クジラの ほうを 見る
  if (p.type === 'warm') { if (storming()) h.t = 0; else { h.play = null; think(h); } return; }   // ふぶきの間は 集まって ぶるぶる
  if (p.type === 'bath' && p.b) updBath(h, p);   // 温泉に つかる（yuge.js）
  if (p.type === 'bigslide' && p.b) updBigSlide(h, p);   // 氷の大すべり台（meisho.js）
  if (p.type === 'sit' && p.b) updSit(h, p);     // ベンチで ひとやすみ（sit.js）
  if (PLAY2[p.type] && p.b) PLAY2[p.type](h, p, dt);   // ブランコ・シーソー・こおりの池・ぼうえんきょう（play2.js・12/15）
  if (p.type === 'slide' && p.b) {
    // はしごを のぼって（0〜1.2秒）・すべって（〜2秒）・下で ぴょん
    const b = p.b, c = center(b), a = b.rot * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), k = h.t % 3.2;
    let lx, y;
    if (k < 1.2) { lx = -.88; y = k / 1.2 * 1.05; h.climb = true; }
    else if (k < 2) { const q = (k - 1.2) / .8; lx = -.5 + q * 1.5; y = 1.0 - q * .95; h.climb = false; h.sliding = true; }
    else { lx = b.def.w / 2 + .35; y = Math.max(0, Math.sin((k - 2) / .4 * Math.PI) * .25) * (k < 2.4 ? 1 : 0); h.sliding = false; }
    h.pos.x = c.X + lx * ca; h.pos.z = c.Z - lx * sa; h.pos.y = y; h.face = a + Math.PI / 2;
    if (k >= 2 && k - dt < 2) { ctx.fx.chips(h.pos, 0xffffff, 6, 1); ctx.fx.float('きゃー！', h.pos, 1.3); }
  }
  if (p.type === 'ball') {
    p.cd = (p.cd ?? .8) - dt;
    if (p.cd <= 0) {
      p.cd = 2 + ctx.rnd() * 1.5;
      const tgt = G.helpers.filter(o => o !== h && o.P.root.visible && Math.hypot(o.pos.x - h.pos.x, o.pos.z - h.pos.z) < 5)[0];
      const to = tgt ? tgt.pos : { x: h.pos.x + Math.sin(h.face) * 3, z: h.pos.z + Math.cos(h.face) * 3 };
      if (tgt) h.face = Math.atan2(to.x - h.pos.x, to.z - h.pos.z);
      h.throwT = .35; throwBall(h, to, tgt);
    }
  }
  if (h.t >= (p.type === 'bath' ? TUNE.bathSec : p.type === 'sit' ? TUNE.sitSec : TUNE.playSec)) {
    h.pos.y = 0; h.sliding = h.climb = false;
    const love = p.b ? favSpot(h, p.b) : (p.type === 'look' || p.type === 'ball') && favOf(h)?.play === p.type;   // すきな あそび場（12/15・見た目だけ）
    if (p.b && p.b.def.play && !p.full) { addNigi(TUNE.playNigi); ctx.fx.float((love ? 'だいすき！ +' : p.type === 'bath' ? 'ぽかぽか +' : p.type === 'sit' ? 'ほっと ひといき +' : 'たのしい！ +') + TUNE.playNigi, h.pos, 1.4); ctx.fx.hearts(h.pos); emote(h, love ? 'heart' : 'note'); }
    else if (love) { ctx.fx.float('すき〜', h.pos, 1.2); emote(h, 'heart'); }
    if (p.type === 'sky') { addNigi(TUNE.skyNigi); ctx.fx.float('きれい… +' + TUNE.skyNigi, h.pos, 1.4); ctx.fx.hearts(h.pos); }   // オーロラ
    if (p.type === 'whale') { addNigi(TUNE.whaleNigi); ctx.fx.float('すごい… +' + TUNE.whaleNigi, h.pos, 1.4); ctx.fx.hearts(h.pos); }   // クジラ
    if ((p.type === 'slide' || p.type === 'bigslide') && p.b) { const [tx, ty] = G.gr.tileAt(h.pos.x, h.pos.z); if (!G.gr.walk(tx, ty)) { h.pos.x = p.x0; h.pos.z = p.z0; } h.stand = G.gr.tileAt(h.pos.x, h.pos.z); }
    h.play = null; h.playDone = ctx.t; think(h);
  }
}

// 雪だまを投げる（当たった子は くるっ）
const BALL = {};   // 雪だまの形と材料は 1つを 使いまわす
function throwBall(h, to, tgt) {
  const G = ctx.G, m = new T.Mesh(BALL.g ||= new T.BoxGeometry(.13, .13, .13), BALL.m ||= new T.MeshStandardMaterial({ color: 0xffffff }));
  m.position.set(h.pos.x, .7, h.pos.z); G.world.add(m);
  const dur = .6, g = 9; ctx.fx.part(m, (to.x - h.pos.x) / dur, g * dur / 2 - .3 / dur, (to.z - h.pos.z) / dur, dur, g, 6);
  if (tgt) setTimeout(() => { if (!ctx.G || !tgt.P.root.visible) return; tgt.hit = .6; ctx.fx.chips(tgt.pos, 0xffffff, 6, 1); ctx.fx.float('きゃっ', tgt.pos, 1.2); }, dur * 1000);
}

// 場面用：いますぐ ねる
export function sleepNow(h) {
  const d = h.home && doorOf(h.home);
  if (d) { h.inside = h.home; h.P.root.visible = false; h.pos.set(d.X, 0, d.Z); }
  h.state = 'sleep'; h.t = 0; h.path = []; h.target = null;
}
