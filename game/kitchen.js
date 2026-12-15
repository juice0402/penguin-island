// ペンギン島：料理（なべで まぜる・できた料理・テーブル）と、にぎわい・Lv
import { T, ease } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { RECIPES } from './data/recipes.js';
import { LV } from './data/levels.js';
import { BY_LV } from './data/drift.js';
import { BUILDINGS } from './data/buildings.js';
import { WEAR } from './data/wear.js';
import { ITEMS } from './data/items.js';
import { item } from './models/items.js';
import { mixChunks, kitchenParts } from './models/stalls.js';
import { allEnts } from './penguins.js';
import { updHud, hint } from './hud.js';
import { sfx, jingle } from './sound.js';
import { emote, hop as joyHop } from './emote.js';
import { cheer } from './acts.js';
import { favDish } from './persona.js';

const SPOTS = [[-.24, -.14], [.24, -.14], [-.24, .16], [.24, .16]];   // テーブルの皿の場所
const READY = [[.2, .56, .17], [.4, .56, .17]];                        // 調理台の、できた料理の場所
const flies = [];   // 放物線で飛んでいる物（材料→なべ・料理→テーブル）

// auto の料理は 材料が そろえば 作れる・oven は 石のかまどが できてから
const canCook = (K, r) => K.built && (r.auto || ctx.G.unlock.has(r.id)) && (!r.oven || ctx.G.blds.some(b => b.def.boost && !b.site)) && Object.entries(r.need).every(([k, n]) => (K.stock[k] || 0) >= n);
// いろいろ食べる（島を深くする D）：さいきん 食べた皿の形（G.ate・TUNE.varietyN こ・セーブ）
// しばらく 食べていない料理は にぎわい +TUNE.varietyBonus・同じ物を TUNE.sameMax 回 続けて 食べると -1（1より へらない）
const ate = () => ctx.G.ate || (ctx.G.ate = []);
const sameRun = (list, kind) => list.length >= TUNE.sameMax && list.slice(-TUNE.sameMax).every(k => k === kind);
function taste(list, kind, val) {
  if (list.length >= 2 && !list.includes(kind)) return [val + TUNE.varietyBonus, 'いろいろ♪'];
  if (sameRun(list, kind)) return [Math.max(1, val - 1), 'また これ…'];
  return [val, ''];
}
// 次に作る料理：作れる物の中で いちばん うれしい物（値＋いろいろ。まだ 食べていない皿も 数える・同じなら 上から）
export function nextRecipe() {
  const G = ctx.G, K = G.kitchen, soon = [...ate(), ...K.readyList.map(q => q.kind), ...G.table.dishes.map(d => d.kind)];
  let best = null, bs = -1e9;
  for (const r of RECIPES) {
    if (!canCook(K, r)) continue;
    const sc = taste(soon, r.dish, r.value)[0] - soon.filter(k => k === r.dish).length * .01;
    if (sc > bs) { bs = sc; best = r; }
  }
  return best;
}

// いま料理している子の数（リーダーも）
export function cookCount() {
  const G = ctx.G, P = G.player;
  let n = G.helpers.filter(h => h.state === 'work' && h.target && h.target.kind === 'cook').length;
  if (P.state === 'work' && P.target && P.target.kind === 'kitchen') n++;
  return n;
}
const boost = () => ctx.G.blds.some(b => !b.site && b.def.boost) ? Math.max(...ctx.G.blds.filter(b => !b.site && b.def.boost).map(b => b.def.boost)) : 1;

function fly(m, a, b, dur, h, done) { ctx.G.world.add(m); m.position.copy(a); flies.push({ m, a, b, t: 0, dur, h, done }); }

export function updKitchen(dt) {
  if (!ctx.G.kitchen.built) return;
  const G = ctx.G, K = G.kitchen, gr = G.gr, fx = ctx.fx, X = gr.wx(K.x), Z = gr.wz(K.y);
  const cooks = cookCount(), P = K.pot;
  if (!K.soup.userData.own) { K.soup.material = K.soup.material.clone(); K.soup.userData.own = true; }
  // はじめる：材料を なべへ ぽいっ
  if (!K.cooking && cooks && K.readyList.length < READY.length) {
    const r = nextRecipe();
    if (r) {
      for (const [k, n] of Object.entries(r.need)) K.stock[k] -= n;
      K.cooking = { r, t: 0 }; updStock(); updHud();
      if (!G.unlock.has(r.id)) { G.unlock.add(r.id); fx.toast('新しい 料理！ ' + r.name); }   // auto の料理を はじめて 作る
      let i = 0;
      for (const [k, n] of Object.entries(r.need)) for (let j = 0; j < n; j++, i++) {
        const m = item(k); m.scale.setScalar(.8);
        fly(m, { x: X + .3, y: .6, z: Z - .1 }, { x: X + P.x, y: .74, z: Z + P.z }, .45 + i * .12, .55, () => fx.chips({ x: X + P.x, z: Z + P.z }, 0xbfe6f5, 3, .5));
      }
      mixChunks(K.mix, Object.keys(r.need)); K.mix.visible = true; K.soup.material.color.setHex(r.soup || 0x9fd8ef);
    }
  }
  const C = K.cooking;
  K.on = !!(C && cooks);
  if (C) {
    const sp = cooks ? (cooks > 1 ? 1.5 : 1) * boost() : 0;
    C.t += dt * sp; const k = C.t / TUNE.cookTime;
    K.phase = k < .18 ? 'add' : k > .82 ? 'taste' : 'mix';
    K.mix.rotation.y += dt * sp * 4; K.mix.position.y = P.y + Math.sin(ctx.t * 9) * .012 * (sp ? 1 : 0);
    if (sp) {
      K.steam -= dt; if (K.steam <= 0) { K.steam = .22; fx.steam(X + P.x, .86, Z + P.z); }
      K.bub = (K.bub || 0) - dt; if (K.bub <= 0) { K.bub = .3; fx.chips({ x: X + P.x, z: Z + P.z - .3 }, 0xffffff, 1, .15); }
    }
    if (C.t >= TUNE.cookTime) {
      K.cooking = null; K.mix.visible = false; K.phase = null; G.made++;
      const i = K.readyList.length, m = item(C.r.dish); m.position.set(...READY[i]); K.ready.add(m);
      K.readyList.push({ m, kind: C.r.dish, val: C.r.value, wait: 0, taken: null });
      fx.float(C.r.name + ' できた！', { x: X, z: Z }, 1.5); fx.chips({ x: X + P.x, z: Z + P.z }, 0xfff1a8, 6, .9); updHud();
    }
  } else if (!cooks && nextRecipe() && G.toldCook) {
    K.nag -= dt;
    if (K.nag <= 0) { K.nag = 8; fx.float('りょうり係が いないよ', { x: X, z: Z }, 1.7, 'warn'); }
  }
  K.glow.material.emissiveIntensity = K.on ? 1.3 + Math.sin(ctx.t * 20) * .3 : .15;
  // 前に置いた物は、あいたら 調理台へ
  if (K.over && K.over.length) {
    K.overT = (K.overT || 0) - dt;
    if (K.overT <= 0) {
      K.overT = .4; const i = K.over.findIndex(k => !stockFull(k));
      if (i >= 0) { const k = K.over.splice(i, 1)[0]; addStock(k, 1); drawOver(); updStock(); updHud(); fx.chips({ x: X, z: Z + .4 }, 0xffffff, 3, .5); }
    }
  }
  // できた料理：だれも運ばなければ、少しまって テーブルへ ぴょん
  for (const d of K.readyList) {
    d.wait += dt;
    if (!d.taken && d.wait > TUNE.serveWait && tableFree()) { takeReady(null, d); hop(d); break; }
  }
  for (let i = flies.length - 1; i >= 0; i--) {
    const f = flies[i]; f.t += dt; const q = Math.min(1, f.t / f.dur);
    f.m.position.set(f.a.x + (f.b.x - f.a.x) * q, f.a.y + (f.b.y - f.a.y) * q + Math.sin(q * Math.PI) * f.h, f.a.z + (f.b.z - f.a.z) * q);
    f.m.rotation.y += dt * 6;
    if (q >= 1) { flies.splice(i, 1); f.m.parent?.remove(f.m); f.done && f.done(); }
  }
}

function hop(d) {
  const G = ctx.G, gr = G.gr, K = G.kitchen, T2 = G.table, m = item(d.kind), f = { kind: d.kind, val: d.val };
  (K.hopping ||= []).push(f);   // とんでいる 間も セーブに 入れる（save.js・12/15 Codex #5 の 9）
  fly(m, { x: gr.wx(K.x) + READY[0][0], y: .56, z: gr.wz(K.y) + READY[0][2] }, { x: gr.wx(T2.x), y: .445, z: gr.wz(T2.y) }, .6, .8, () => { K.hopping.splice(K.hopping.indexOf(f), 1); serve(d.kind, d.val); });
}

// 調理台の上に、ためた物を少し見せる
export function updStock() {
  const K = ctx.G.kitchen, s = K.stock; if (!K.built) return; K.sv.clear();
  for (let i = 0; i < Math.min(3, s.fish || 0); i++) { const f = item('fish'); f.position.set(.18, .53 + i * .11, -.16 + (i % 2) * .04); f.rotation.y = (i % 2) * .4; K.sv.add(f); }
  for (let i = 0; i < Math.min(3, s.ice || 0); i++) { const c = item('ice'); c.position.set(.38, .53 + i * .19, -.2); K.sv.add(c); }
  for (let i = 0; i < Math.min(2, s.wood || 0); i++) { const w = item('wood'); w.position.set(-.2, .53 + i * .12, .2); K.sv.add(w); }
}

// ためた物を n こ 入れる（いっぱいなら入らない）。入った数
export function stockCapOf() {
  let n = TUNE.stockCap; for (const b of ctx.G.blds) if (!b.site && b.def.store) n += b.def.store; return n;
}
export function addStock(k, n) {
  const s = ctx.G.kitchen.stock, c = Math.max(0, Math.min(n, stockCapOf() - (s[k] || 0)));
  s[k] = (s[k] || 0) + c; return c;
}
export const stockFull = k => (ctx.G.kitchen.stock[k] || 0) >= stockCapOf();

// 調理台・テーブルは 建てる物（data/buildings.js の kitchen・table）。できたとき build.js の finish から
export function setupKitchen(b) {
  const K = ctx.G.kitchen, kp = kitchenParts(0, 0); b.m.add(kp.g);
  Object.assign(K, kp, { built: true, x: b.x, y: b.y }); updStock(); updHud();
}
export function setupTable(b) { Object.assign(ctx.G.table, { built: true, x: b.x, y: b.y }); updHud(); }

// list の物が ぜんぶ 入るか（上の欄 ＋ 調理台の そばの あき）
export function fitsAll(list) {
  const K = ctx.G.kitchen, s = K.stock, cap = stockCapOf(), need = {};
  for (const k of list) need[k] = (need[k] || 0) + 1;
  let extra = 0; for (const [k, n] of Object.entries(need)) extra += Math.max(0, n - Math.max(0, cap - (s[k] || 0)));
  return extra <= (K.built ? Math.max(0, TUNE.overCap - (K.over?.length || 0)) : 0);
}
// 置き場：いっぱいのときは、調理台の前に置いておく（TUNE.overCap まで）。置けたら true
// force：上限を こえても 置く（こわして もどす物・網と すべり台の 物・セーブから。消さない・12/15 Codex #7 の 3）
export function addOver(k, force) {
  const K = ctx.G.kitchen; K.over ||= [];
  if (!K.built || (!force && K.over.length >= TUNE.overCap)) return false;
  K.over.push(k); drawOver(); return true;
}
function drawOver() {
  const K = ctx.G.kitchen; if (!K.og) { K.og = new T.Group(); K.g.add(K.og); }
  K.og.clear();
  K.over.forEach((k, i) => { const m = item(k); m.position.set(-.33 + (i % 4) * .22, Math.floor(i / 4) * .17, .4); m.rotation.y = (i % 3) * .3; K.og.add(m); });
}

// できた料理を ひとつ取る（e：運ぶ子・d：取る皿）
export function takeReady(e, d) {
  const K = ctx.G.kitchen; d = d || K.readyList.find(q => !q.taken); if (!d) return null;
  K.readyList.splice(K.readyList.indexOf(d), 1); K.ready.remove(d.m);
  K.readyList.forEach((q, i) => q.m.position.set(...READY[i]));
  return d;
}
export const readyWaiting = () => ctx.G.kitchen.readyList.some(q => !q.taken);

// テーブルに料理を置く
export const tableFree = () => ctx.G.table.built && ctx.G.table.dishes.length < SPOTS.length;
export function serve(kind, val) {
  const G = ctx.G, T2 = G.table; if (!tableFree()) { addNigi(val); return; }
  const used = new Set(T2.dishes.map(d => d.i)); let i = 0; while (used.has(i)) i++;
  const m = item(kind); m.position.set(G.gr.wx(T2.x) + SPOTS[i][0], .445, G.gr.wz(T2.y) + SPOTS[i][1]); m.scale.setScalar(.01);
  G.world.add(m); T2.dishes.push({ m, i, age: 0, val, claim: null, kind });
  if (!G.helpers.length && G.nigi < 3) hint();
}
// だれも 食べに来ていない皿（予約した子が もう その皿に向かっていなければ あいている）
export const freeDish = q => !q.claim || q.claim.eatD !== q;
export function claimDish(e) {
  const L = ctx.G.table.dishes.filter(q => freeDish(q) || q.claim === e), fd = favDish(e);   // すきな ごはんが あれば それから（12/15）
  const d = (fd && L.find(q => q.kind === fd)) || L[0]; if (d) d.claim = e; return d || null;
}
// 食べる：にぎわいが上がる（いろいろ 食べると 少し多く・同じ物ばかりだと 少し へる）
export function eatDish(d, e) {
  const G = ctx.G, T2 = G.table, i = T2.dishes.indexOf(d); if (i < 0) return;
  T2.dishes.splice(i, 1); G.world.remove(d.m); ctx.fx.hearts(d.m.position); sfx('eat', d.m.position, e === G.player ? 1 : .6);
  const list = ate(), [v, note] = taste(list, d.kind, d.val); list.push(d.kind); if (list.length > TUNE.varietyN) list.splice(0, list.length - TUNE.varietyN);
  const love = e && e !== G.player && d.kind === favDish(e);   // すきな ごはん（12/15・見た目だけ）
  if (e === G.player) { ctx.fx.float('+' + v, e.pos, 1.3); emote(e, 'heart'); } else { ctx.fx.float((love ? 'だいすき！' : note || 'おいしい！') + ' +' + v, e ? e.pos : d.m.position, 1.3); if (e && (love || Math.random() < .3)) emote(e, 'heart'); if (love) e.joy = .7; }   // リーダーは しゃべらない
  addNigi(v);
  if (e === G.player && !G.unlock.has('ate')) { G.unlock.add('ate'); hint(); }   // はじめて食べたら「料理を タップ」の ヒントは おしまい
}

export function updTable(dt) {
  for (const d of ctx.G.table.dishes) { d.age += dt; d.m.scale.setScalar(Math.max(.01, ease(Math.min(1, d.age * 3)))); }
}

export function addNigi(n) {
  const G = ctx.G; G.nigi += n;
  while (G.lv < LV.length - 1 && G.nigi >= LV[G.lv + 1]) { G.lv++; levelUp(); ctx.saveSoon?.(); }
  updHud();
}

function levelUp() {
  const G = ctx.G;
  if (BY_LV[G.lv]) G.driftQ.push(BY_LV[G.lv]);
  jingle('lvup'); joyHop(G.player); cheer(G.player.pos, 8);   // うれしくて はねる・そばの なかまも
  const nb = Object.values(BUILDINGS).filter(b => b.lv === G.lv && (!b.need || G.unlock.has(b.need))).map(b => b.name);
  const nw = WEAR.some(w => w.cost && w.lv === G.lv && (!w.stage || (G.stage || 1) >= w.stage));   // 新しい きせかえ（12/15・作るの てん）
  ctx.fx.toast('にぎわい Lv' + G.lv + '！' + (nb.length ? ' 新しい建物' : nw ? ' 新しい きせかえ' : ''));
  if (nb.length) document.getElementById('buildBtn').classList.add('new');
  if (nw) document.getElementById('craftBtn').classList.add('new');
  for (const e of allEnts()) e.joy = 1;
}

// アイテムの名前
export const iname = k => ITEMS[k] ? ITEMS[k].name : k;
