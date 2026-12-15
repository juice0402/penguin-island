// ペンギン島：なかまの仕事を決める（think）と、みんなで使う動き（歩く・ほる・釣る・運ぶ・助ける）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { ROLES, ROLE } from './data/items.js';
import { C } from './data/colors.js';
import { item, crack } from './models/items.js';
import { allEnts, tileOf, faceTo, mkHelper, restack, setRole } from './penguins.js';
import { removeIce } from './world.js';
import { updStock, addStock, addOver, stockFull, nextRecipe, readyWaiting, iname, freeDish } from './kitchen.js';
import { nearestDrop, putOnChute } from './logistics.js';
import { lifeThink, updLife, arriveLife, goPlay, assignHomes } from './life.js';
import { arriveWear } from './wear.js';
import { carryWork, siteWork, serveWork, arriveCarry, workBuild } from './carry.js';
import { sites, bAt, pierFront } from './build.js';
import { handShops, canWork, workTick } from './works.js';
import { updHud, hint, flyBar } from './hud.js';
import { sfx, jingle } from './sound.js';
import { power, hasTool } from './craft.js';
import { evNow } from './events.js';
import { sapDrop } from './plant.js';
import { contestCatch, contestOn } from './contest.js';
import { greet } from './talk.js';
import { whim, updWhim, whimP } from './whim.js';
import { objArrive } from './objact.js';
import { quickAct } from './acts.js';
import { socialArrive } from './social.js';
import { emote } from './emote.js';

// 道にそって進む（石の道の上は早い）。着いたら true
export function stepPath(e, dt, sp) {
  if (!e.path.length) return true;
  const G = ctx.G, gr = G.gr; if (G.roads.has(gr.key(...tileOf(e)))) sp *= TUNE.roadBoost;
  const [px, py] = e.path[0], gx = gr.wx(px), gz = gr.wz(py);
  const dx = gx - e.pos.x, dz = gz - e.pos.z, d = Math.hypot(dx, dz), st = sp * dt;
  if (d <= st) { e.pos.x = gx; e.pos.z = gz; e.path.shift(); }
  else { e.pos.x += dx / d * st; e.pos.z += dz / d * st; e.face = Math.atan2(dx, dz); }
  return !e.path.length;
}

// tiles のどれかへ行って (x,y) で仕事をする。ほかの子が立つ所は なるべくさける。調理台のうしろは料理係の場所
export function goNear(e, tiles, x, y, kind, wide) {
  const G = ctx.G, gr = G.gr; tiles = tiles.filter(([a, b]) => gr.walk(a, b)); if (!tiles.length) return false;
  const taken = new Set(); for (const o of allEnts()) if (o !== e && o.stand) taken.add(gr.key(o.stand[0], o.stand[1]));
  let goals = new Set(tiles.filter(c => !taken.has(gr.key(c[0], c[1]))).map(c => gr.key(c[0], c[1])));
  if (!goals.size && wide) {   // まわりが うまっていたら 外に ならぶ（3マスまで・かさならない）
    const seen = new Set(tiles.map(([a, b]) => gr.key(a, b))); let front = tiles;
    for (let n = 0; n < 3 && !goals.size; n++) {
      const nx = []; for (const [a, b] of front) for (const [c, d] of gr.adj(a, b)) { const k = gr.key(c, d); if (seen.has(k)) continue; seen.add(k); nx.push([c, d]); if (!taken.has(k) && (!G.bmap.has(k) || G.roads.has(k))) goals.add(k); }
      front = nx;
    }
  }
  if (!goals.size) goals = new Set(tiles.map(c => gr.key(c[0], c[1])));
  if (kind !== 'cook' && G.kitchen.built && goals.size > 1) goals.delete(gr.key(G.kitchen.x, G.kitchen.y - 1));
  const [sx, sy] = tileOf(e), p = gr.bfs(sx, sy, goals); if (!p) return false;
  e.path = p; e.target = { x, y, kind }; e.stand = p.length ? p[p.length - 1] : [sx, sy]; e.state = 'walk';
  return true;
}
export const goAdj = (e, x, y, kind, wide) => goNear(e, ctx.G.gr.adj(x, y), x, y, kind, wide);
// 長四角のまわりのマス
export function rectAdj(x0, y0, w, h) {
  const out = []; for (let i = 0; i < w; i++) out.push([x0 + i, y0 - 1], [x0 + i, y0 + h]);
  for (let j = 0; j < h; j++) out.push([x0 - 1, y0 + j], [x0 + w, y0 + j]); return out;
}

// 決まったマス (gx,gy) へ行って (x,y) で仕事をする（おうちへ帰るときは、ほかの子がいてもよい）
export function goTo(e, gx, gy, x, y, kind) {
  const gr = ctx.G.gr; if (!gr.walk(gx, gy)) return false;
  if (kind !== 'home') for (const o of allEnts()) if (o !== e && o.stand && o.stand[0] === gx && o.stand[1] === gy) return false;
  const [sx, sy] = tileOf(e), p = gr.bfs(sx, sy, new Set([gr.key(gx, gy)])); if (!p) return false;
  e.path = p; e.target = { x, y, kind }; e.stand = [gx, gy]; e.state = 'walk';
  return true;
}

// いちばん近い氷・岩（ok：ほってよいか。ほかの子がねらっているのは少し遠いあつかい）
export function nearestIce(e, ok) {
  const G = ctx.G, gr = G.gr, [sx, sy] = tileOf(e), dist = gr.distMap(sx, sy); let best = null, bd = 1e9;
  const taken = new Set(allEnts().filter(o => o !== e && o.target && o.target.kind === 'ice').map(o => gr.key(o.target.x, o.target.y)));
  for (const b of G.ice.values()) {
    if (b.grow < 1 || !power(b.give) || (ok && !ok(b))) continue; let d = 1e9;
    for (const [ax, ay] of gr.adj(b.x, b.y)) { const dd = dist.get(gr.key(ax, ay)); if (dd !== undefined && dd < d) d = dd; }
    if (d < 1e9 && taken.has(gr.key(b.x, b.y))) d += 6;
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}

function wander(h) {
  const gr = ctx.G.gr, [sx, sy] = tileOf(h), opts = [];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && gr.walk(sx + dx, sy + dy)) opts.push([sx + dx, sy + dy]);
  if (opts.length) { const t = opts[Math.floor(ctx.rnd() * opts.length)]; if (goTo(h, t[0], t[1], t[0], t[1], 'walk')) return; }
  h.state = 'idle'; h.t = 1;
}

// 足りない仕事をえらぶ（おまかせの子）
export function pickRole(self) {
  const G = ctx.G, s = G.kitchen.stock, n = {}; for (const r of ROLES) n[r] = 0;
  for (const h of G.helpers) if (h !== self) n[h.role]++;
  let siteIce = 0; for (const b of sites()) siteIce += Math.min(b.def.big ? 3 : 99, Math.max(0, (b.def.cost.ice || 0) - (b.have.ice || 0)));
  const need = {
    fish: !hasTool('rod') || stockFull('fish') ? 0 : Math.max(0, 4 - (s.fish || 0)) + 1,
    ice: (hasTool('pick') && !stockFull('ice') ? Math.max(0, 4 - (s.ice || 0)) + siteIce : 0) + (stockFull('wood') ? 0 : Math.max(0, 3 - (s.wood || 0))),
    cook: nextRecipe() || G.kitchen.cooking ? 4 : 0,
    carry: sites().length * 3 + [...G.nets.values()].filter(q => q.fish).length + (G.cItems.some(i => i.stuck) ? 2 : 0),
    craft: handShops().filter(canWork).length * 3,
  };
  let best = ROLES[0], bs = -1e9; const anyShop = handShops().length;
  for (const r of ROLES) { if (ROLE[r].shop && !anyShop) continue; const sc = (need[r] || 0) - n[r] * (r === 'cook' ? 6 : 3); if (sc > bs) { bs = sc; best = r; } }
  return bs <= 0 && self ? self.role : best;   // どこも いらないときは 係は そのまま（つりざおの前に「つり係に チェンジ」しない・12/14）
}

// 氷・岩を1回たたく。こわれたら true
// ほれる物ごとの かけらの色と 音（ないのは 氷）
const NODE = { wood: [C.pine, 'hammer', 'remove'], stone: [C.rock, 'rock', 'break'], shell: [0xf7b9a3, 'fish', 'break'], kelp: [0x3f9a6b, 'fish', 'break'], berry: [0xd23a5c, 'berry', 'berry'], yu: [0x9fe3f7, 'yu', 'yu'], glacier: [0x4f8fd0, 'ice', 'break'] };
export function hitIce(b, e) {
  const G = ctx.G, fx = ctx.fx, wood = b.give === 'wood', soft = ['shell', 'kelp', 'berry', 'yu'].includes(b.give);
  const [col, hitS, endS] = NODE[b.give] || [C.ice, 'ice', 'break'];
  const pw = power(b.give) * (b.give === 'ice' && evNow() === 'dust' ? TUNE.dustIce : 1); if (!pw) return false;   // ダイヤモンドダストの朝は 氷が ほりやすい
  b.hp -= pw; b.shake = .18; fx.chips(b.g.position, col, 4, .9); if (wood || b.give === 'berry') fx.chips(b.g.position, 0xffffff, 3, .7);
  const k = e === G.player ? 1 : .6; sfx(hitS, b.g.position, k);
  if ((b.give === 'stone' || b.give === 'glacier') && pw < 1 && e === G.player && !b.told) { b.told = true; emote(e, 'sweat'); }   // かたい（リーダーは しゃべらない）
  if (b.hp > .01) { if (b.give === 'ice') crack(b.g, ctx.rnd); return false; }
  removeIce(b); sfx(endS, b.g.position, k); fx.chips(b.g.position, col, 10, 1.3); fx.chips(b.g.position, wood ? C.wood : 0xffffff, 5, 1);
  if (wood && !G.unlock.has('wood')) { G.unlock.add('wood'); updHud(); }
  if (wood) sapDrop(e);   // 木を切ると ときどき 苗木（plant.js）
  if (e === G.player) setTimeout(() => hint(), 0);
  // リーダーは 上の欄（ためた物）へ すぐ入る・なかまは 頭に のせて 運ぶ（12/14 しょーくん）
  const me = e === G.player, n = me ? addStock(b.give, 2) : Math.max(0, Math.min(2, TUNE.helperCap - e.carry.length));
  if (me) updStock(); else { for (let i = 0; i < n; i++) e.carry.push(b.give); restack(e); }
  if (n) fx.float(iname(b.give) + '+' + n, e.pos, 1.2);
  if ((soft || b.give === 'glacier') && !G.unlock.has(b.give)) { G.unlock.add(b.give); fx.toast(iname(b.give) + ' ゲット！'); updHud(); }
  if (b.give === 'stone' && !G.unlock.has('stone')) { G.unlock.add('stone'); fx.toast('いし ゲット！'); document.getElementById('buildBtn').classList.add('new'); updHud(); }
  if (me && n) flyBar(b.give, e.pos);
  if (b.p) rescue(b);
  return true;
}

function rescue(b) {
  const G = ctx.G, h = mkHelper(b.x, b.y, pickRole()); h.pop = .7; h.state = 'idle'; h.t = .9; h.face = 0; ctx.saveSoon?.();
  ctx.fx.float('！', h.pos, 1.1, 'big'); jingle('friend');
  if (G.helpers.length === 1) ctx.fx.toast('はじめての なかま、' + h.name + '！');
  else ctx.fx.toast(h.name + 'が なかまに！');
  if (G.lv >= 2 && !G.blds.some(q => q.def.home)) ctx.fx.toast('イグルーを 建ててあげよう');   // イグルーは Lv2 から
  assignHomes(); updHud(); hint(); greet(h);   // ぶるるっ → たすかった〜 → ようこそ！ → よろしく！（talk.js）
  if (G.helpers.length > 1) arriveWear(h);   // 2人めからは 何か 着てくる（wear.js・12/15）
}

// 釣れた（k：'fish' か 桟橋の 'bigfish'）。大漁の日は さかなが TUNE.bigCatch 倍（頭に のるだけ）
export function catchFish(e, tg, k = 'fish') {
  const G = ctx.G, gr = G.gr, fx = ctx.fx, big = k !== 'fish', me = e === G.player;
  const n = !big && evNow() === 'bigcatch' ? (me ? TUNE.bigCatch : Math.max(1, Math.min(TUNE.bigCatch, TUNE.helperCap - e.carry.length))) : 1;   // 大漁の日
  const got = me ? addStock(k, n) : n;   // リーダーは 上の欄へ すぐ（12/14）
  if (me) updStock(); else { for (let i = 0; i < n; i++) e.carry.push(k); restack(e); }
  const hx = gr.wx(tg.x), hz = gr.wz(tg.y);
  fx.chips({ x: hx, z: hz }, 0x9fd8ff, big ? 12 : 6, big ? 1.6 : 1.2); sfx('fish', { x: hx, z: hz }, e === G.player ? 1 : .6);
  const f = item(k); f.position.set(hx, .1, hz); G.world.add(f); fx.part(f, (e.pos.x - hx) * 1.6, 4, (e.pos.z - hz) * 1.6, .55, 12, 9);
  const sc = contestCatch(e, k);   // 釣り大会の間は つった数
  fx.float(sc ? sc + 'ひき' : iname(k) + '+' + got, e.pos, 1.3, big || n > 1 ? 'big' : undefined); e.joy = big ? .7 : .35;
  if (big && !G.unlock.has(k)) { G.unlock.add(k); fx.toast(iname(k) + ' ゲット！'); updHud(); }
  if (me && got) flyBar(k, e.pos);
}
// 桟橋（できている・前が 海）。沖づりの竿が あって 大きな魚が いっぱいでない とき
const piers = () => hasTool('orod') && !stockFull('bigfish') ? ctx.G.blds.filter(b => b.def.pier && !b.site) : [];

// 頭の物を、ためる所に入れる（いっぱいの物は頭にのこる）。入った数
export function deliver(e) {
  if (!e.carry.length) return 0;
  const G = ctx.G, n = {}, keep = []; let over = 0;
  for (const k of e.carry) { if (addStock(k, 1)) n[k] = (n[k] || 0) + 1; else if (addOver(k)) over++; else keep.push(k); }
  e.carry = keep; restack(e); updStock(); updHud();
  const got = Object.entries(n);
  if (got.length) ctx.fx.float(got.map(([k, c]) => iname(k) + '+' + c).join(' '), e.pos, 1.6);
  if (over) ctx.fx.float('前に 置いたよ', e.pos, 1.9, 'warn');
  if (e === G.player) {
    // 置き場も いっぱいなら、リーダーは ぽいっ（頭に のこさない）
    if (keep.length) { ctx.fx.float('ぽいっ', e.pos, 1.3, 'sfx'); ctx.fx.chips(e.pos, 0xffffff, 4, .8); e.carry = []; restack(e); }
    if (over || keep.length) hint('いっぱい！ 倉庫を 建てよう', true); else hint();
    if (!G.toldCook && got.length && G.kitchen.built) { G.toldCook = true; ctx.fx.toast('そばに いると 料理が すすむよ'); }
  }
  return got.reduce((a, [, c]) => a + c, 0);
}

// いちばん近い「運びこむ所」か「すべり台」へ
export function deliverTo(e, noChute) {
  const d = nearestDrop(e, !noChute); if (!d) return false;
  const [x, y, w, h] = d.rect;
  if (d.kind === 'chute') return goAdj(e, x, y, 'chute');
  return goNear(e, rectAdj(x, y, w, h), x, y, 'drop');
}

const OUT = { fish: 'fish', ice: 'ice' };
// 係の仕事。見つけたら true
function roleWork(h) {
  const G = ctx.G, K = G.kitchen;
  if (OUT[h.role] && h.carry.length >= ROLE[h.role].full) return false;   // 手が いっぱい（運べない所に いるときも、それ以上 とらない）
  if (h.role === 'fish') {
    // 桟橋が あれば ときどき 沖づり（だれも 立っていない 桟橋）
    const pl = piers().filter(b => !G.helpers.some(z => z !== h && z.stand && z.stand[0] === b.x && z.stand[1] === b.y));
    if (pl.length && (stockFull('fish') || ctx.rnd() < .45)) { const b = pl[Math.floor(ctx.rnd() * pl.length)], [fx, fy] = pierFront(b); if (goTo(h, b.x, b.y, fx, fy, 'ofish')) return true; }
    if (!hasTool('rod') || (stockFull('fish') && !contestOn())) return false;   // 釣り大会の間は いっぱいでも つる
    let best = null, bn = 1e9;
    for (const o of G.holes) {
      const n = G.helpers.filter(z => z !== h && z.target && z.target.kind === 'fish' && z.target.x === o.x && z.target.y === o.y).length + ctx.rnd() * .5;
      if (n < bn && G.gr.adj(o.x, o.y).length) { bn = n; best = o; }
    }
    return !!best && goAdj(h, best.x, best.y, 'fish');
  }
  if (h.role === 'ice') { const b = nearestIce(h, q => !stockFull(q.give)); return !!b && goAdj(h, b.x, b.y, 'ice'); }
  if (h.role === 'cook') {
    if (!K.built) return false;
    if (K.cooking || nextRecipe()) return goTo(h, K.x, K.y - 1, K.x, K.y, 'cook') || goAdj(h, K.x, K.y, 'cook');
    return readyWaiting() && serveWork(h);
  }
  if (h.role === 'carry') return carryWork(h);
  if (h.role === 'craft') {
    // 動かせる工房のうち、働いている子の少ない所へ
    let best = null, bn = 1e9;
    for (const b of handShops().filter(canWork)) {
      const n = G.helpers.filter(z => z !== h && z.target?.kind === 'craft' && z.target.x === b.x && z.target.y === b.y).length;
      if (n < bn) { bn = n; best = b; }
    }
    return !!best && goNear(h, rectAdj(best.x, best.y, best.w, best.h), best.x, best.y, 'craft');
  }
  return false;
}

// なかまが次の仕事を決める
export function think(h) {
  const G = ctx.G; h.path = [];
  if (h.morning) {
    h.morning = false;
    if (h.auto) { const r = pickRole(h); if (r !== h.role) { setRole(h, r); ctx.fx.float('きょうは ' + ROLE[r].name, h.pos, 1.5); } }
  }
  if (lifeThink(h)) return;
  if (h.dish && goAdj(h, G.table.x, G.table.y, 'serve')) return;
  // きまぐれ（12/14 しょーくん「ずっと お仕事じゃなくて 気まぐれ・五分五分」）：手が あいたら TUNE.whimChance で あそぶ・ぶらぶら・おひるね・おどる（whim.js・つぎは 仕事へ）
  if (!h.carry.length && !h.rested && !contestOn() && ctx.rnd() < whimP()) { h.rested = true; whim(h, wander); return; }
  h.rested = false;
  const b = h.job && h.job.b;
  if (b && b.site && h.carry.length && goNear(h, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'site')) return;
  h.job = null;
  const out = OUT[h.role], producing = out && h.carry.length < ROLE[h.role].full && h.carry.every(k => k === out) && !stockFull(out);
  if (h.carry.length && !(h.waitFull > 0) && !producing && deliverTo(h)) return;
  // 夕方は、ときどき あそぶ
  if (G.clock >= 17.5 && ctx.rnd() < .3 && goPlay(h)) return;
  let ok = false;
  if (h.role !== 'carry' && sites().length && !G.helpers.some(o => o.role === 'carry')) ok = siteWork(h, true);
  if (!ok) ok = roleWork(h);
  if (ok) { h.noWorkSince = null; return; }
  // 仕事がない：しばらく続いたら（おまかせの子は）ほかの係へ。それまでは あそぶ
  h.noWorkSince ??= ctx.t;
  if (h.auto && ctx.t - h.noWorkSince > TUNE.noWorkSec) {
    h.noWorkSince = null; const r = pickRole(h);
    if (r !== h.role) { setRole(h, r); ctx.fx.float(ROLE[r].name + 'に チェンジ', h.pos, 1.5); h.state = 'idle'; h.t = .6; return; }
  }
  if (!(h.playDone && ctx.t - h.playDone < 3) && goPlay(h)) return;
  wander(h);
}

export function updHelper(h, dt) {
  h.moving = false;
  if (h.waitFull > 0) h.waitFull -= dt;
  if (h.pop > 0) { h.pop -= dt; return; }
  if (updLife(h, dt, think)) return;
  if (updWhim(h, dt)) return;   // ずてっと こけている間（whim.js）
  // おなかがすいて、テーブルに料理があれば、手を止めて食べに行く
  if (h.state === 'work' && h.hunger >= 1 && h.target?.kind !== 'build' && ctx.G.table.dishes.some(freeDish)) { think(h); return; }
  if (h.state === 'walk') { h.moving = true; if (stepPath(h, dt, TUNE.helperWalk)) arriveH(h); }
  else if (h.state === 'idle') { h.t -= dt; if (h.t <= 0) think(h); }
  else if (h.state === 'work') {
    const tg = h.target, G = ctx.G, K = G.kitchen; if (!tg) { think(h); return; }
    h.workedAt = ctx.t;   // しごとの あとの しぐさ（acts.js の soloAct）
    if (tg.kind === 'build') { if (workBuild(h, dt)) think(h); return; }
    if (h.role !== (tg.kind === 'ofish' ? 'fish' : tg.kind)) { think(h); return; }
    if (tg.kind === 'ofish') {
      h.t += dt;
      if (h.t >= TUNE.helperOFishTime) { h.t = 0; catchFish(h, tg, 'bigfish'); if (h.carry.length >= 2 || stockFull('bigfish')) think(h); }
    } else if (tg.kind === 'fish') {
      h.t += dt;
      if (h.t >= TUNE.helperFishTime) { h.t = 0; catchFish(h, tg); if (h.carry.length >= ROLE.fish.full || stockFull('fish')) think(h); }
    } else if (tg.kind === 'ice') {
      const b = G.ice.get(G.gr.key(tg.x, tg.y)); if (!b) { think(h); return; }
      h.t += dt; if (h.t >= TUNE.helperIceHit) { h.t = 0; if (hitIce(b, h)) think(h); }
    } else if (tg.kind === 'craft') { if (workTick(h, bAt(tg.x, tg.y), dt)) think(h); }
    else if (tg.kind === 'cook') {
      if (!K.cooking && !nextRecipe()) { h.t += dt; if (h.t > 1.5) { h.t = 0; if (!serveWork(h)) think(h); } }
      else if (K.readyList.length >= 2 && !G.helpers.some(o => o.target && ['dish', 'serve'].includes(o.target.kind))) serveWork(h);
    }
  }
}

function arriveH(h) {
  const tg = h.target, G = ctx.G;
  if (!tg || tg.kind === 'walk') { h.state = 'idle'; h.t = .6 + ctx.rnd(); if (tg && !h.soc && ctx.rnd() < .3) quickAct(h); return; }   // ついたら ときどき しぐさ（acts.js）
  if (tg.kind === 'meet' || tg.kind === 'chase' || tg.kind === 'follow') { socialArrive(h); return; }   // 交流（social.js）
  if (tg.kind === 'obj') { objArrive(h); return; }                                                      // 物に むけた しぐさ（objact.js）
  if (arriveLife(h)) return;
  if (tg.kind === 'eat' || tg.kind === 'play') { think(h); return; }
  if (arriveCarry(h, think)) return;
  if (tg.kind === 'drop') {
    deliver(h); faceTo(h, tg.x, tg.y);
    // いっぱいで入らなかった物：魚は ぱくっと食べる・ほかは ぽいっ
    if (h.carry.length) {
      if (h.carry.includes('fish')) { h.hunger = Math.max(0, h.hunger - .4); ctx.fx.float('ぱくっ', h.pos, 1.3, 'sfx'); }
      else ctx.fx.float('ぽいっ', h.pos, 1.3, 'sfx');
      ctx.fx.chips(h.pos, 0xffffff, 4, .8); h.carry = []; restack(h);
    }
    // おまかせの子は、運んだら 足りない仕事を 考えなおす
    if (h.auto) { const r = pickRole(h); if (r !== h.role) { setRole(h, r); ctx.fx.float(ROLE[r].name + 'に チェンジ', h.pos, 1.6); } }
    h.state = 'idle'; h.t = .3; return;
  }
  if (tg.kind === 'chute') {
    const c = G.chutes.get(G.gr.key(tg.x, tg.y)); faceTo(h, tg.x, tg.y);
    if (c) { putOnChute(c, h.carry); ctx.fx.float('すーっ', h.pos, 1.2, 'sfx'); h.carry = []; restack(h); }
    h.state = 'idle'; h.t = .3; return;
  }
  if (tg.kind === 'ice' && !G.ice.has(G.gr.key(tg.x, tg.y))) { think(h); return; }
  h.state = 'work'; h.t = 0; faceTo(h, tg.x, tg.y);
}
