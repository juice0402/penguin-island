// ペンギン島：セーブ（島の いまを localStorage に入れる・開いたら つづきから）
// 場面（?scene=…）で開いたときは 読まない・書かない（確かめが 本当のセーブを こわさないように）
// 動いている とちゅうの物（運んでいる材料・すべり台の上・しかけ網・なべの中）は、ためた物とテーブルの料理に まとめて入れる
import { T, batch } from '../engine/core.js';
import { ctx } from './state.js';
import { MAP } from './data/maps.js';
import { TUNE } from './data/tune.js';
import { C } from './data/colors.js';
import { cargoModel } from './models/cargo.js';
import { baseRows, mapOrigin, landTile, mkIce, removeIce, walk, landBounds, cutDeco } from './world.js';
import { mkHelper, restack, tileOf } from './penguins.js';
import { applyWear } from './wear.js';
import { place, siteLook } from './build.js';
import { landKeys, rebuildLands } from './lands.js';
import { updStock, stockCapOf, addOver, serve, addStock } from './kitchen.js';
import { assignHomes, setClock } from './life.js';
import { updHud, hint } from './hud.js';
import { sproutSize, plantedField } from './plant.js';
import { keepOfName } from './persona.js';
import { BUILDINGS } from './data/buildings.js';
import { ITEMS } from './data/items.js';

const KEY = 'penguin-island-save', VER = 2;   // 版2（12/12）：広い海（MAP.size）。版1は ずらして読む（fromV1）
const q = new URLSearchParams(location.search);
// 氷の4つめ（ほれる物の種類）：0 氷・1 いし・2 木・3 貝・4 海そう
const ORE = [false, 'stone', 'wood', 'shell', 'kelp', 'berry', 'yu', 'glacier'];
export const sceneFixed = q.has('scene') || /scene=/.test(location.hash);
let timer = 0, off = false;

// いまの島を ひとまとめに（JSON にできる形）
export function snapshot() {
  const G = ctx.G, gr = G.gr, K = G.kitchen, P = G.player, cap = stockCapOf();
  const base = baseRows(), land = [];
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) if (G.grid[y][x] !== '~' && G.grid[y][x] !== 'P' && base[y][x] === '~') land.push([x, y]);   // 桟橋（P）は 建物から つくりなおす
  const stock = { ...K.stock }, over = [...(K.over || [])], dishes = [];
  const put = k => { if (!(k in stock)) return; if (stock[k] < cap) stock[k]++; else over.push(k); };   // 調理台の そばは 上限を こえても のこす（12/15 Codex #7 の 3）
  const dish = d => d && dishes.push([d.kind, d.val]);
  for (const h of G.helpers) dish(h.dish);   // なかまが 運んでいる 物は そのまま（h[].c）
  for (const it of G.cItems) put(it.k);
  for (const n of G.nets.values()) for (let i = 0; i < n.fish; i++) put('fish');
  for (const d of G.table.dishes) dish(d);
  for (const d of K.readyList) dish(d);
  for (const d of K.hopping || []) dish(d);   // テーブルへ とんでいる 皿
  if (K.cooking) dishes.push([K.cooking.r.dish, K.cooking.r.value]);   // なべの中は できた 皿に（作った 数にも 入れる）
  dish(P.dish);
  // 流れている とちゅうの流氷は、もういちど ながれてくるように 先頭へ
  const driftQ = G.drifts.map(d => {
    if (d.land) return { land: d.land, toast: d.toast };
    const xs = d.tiles.map(t => t[0]), ys = d.tiles.map(t => t[1]);
    return { plan: d.cargo.map(c => c.kind), shape: [Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1], toast: d.toast, again: 1 };
  }).concat(G.driftQ);
  const blds = G.blds.slice().sort((a, b) => a.id - b.id);
  return {
    v: VER, W: G.W, H: G.H, at: Date.now(),
    g: { clock: G.clock, day: G.day, nigi: G.nigi, lv: G.lv, made: G.made + (K.cooking ? 1 : 0), driftT: G.driftT, driftN: G.driftN, toldCook: G.toldCook, named: G.named, unlock: [...G.unlock], driftQ, regrowQ: G.regrowQ || [], decoCut: [...G.decoCut], craftV: 2, bar: G.bar || null, stage: G.stage || 1, lands: G.lands || [], ev: G.ev || null, evPrev: G.evPrev || '', evLast: G.evLast || 0, evGot: G.evGot || 0, trade: G.trade || null, ate: G.ate || [], planted: G.planted || [], cSc: G.cSc || null },
    land, ice: [...G.ice.values()].map(b => [b.x, b.y, b.p ? 1 : 0, ORE.indexOf(b.give) > 0 ? ORE.indexOf(b.give) : 0]),
    cargo: [...G.cargo.values()].map(c => [c.kind, c.x, c.y]),
    blds: blds.map(b => [b.type, b.x, b.y, b.rot, b.site ? 1 : 0, b.site ? b.have : 0, b.site ? +(b.t || 0).toFixed(2) : 0, b.def.plant ? b.day ?? G.day : 0, b.col || 0]),   // 7つめ＝トントンの進み・8つめ＝苗木を 植えた日・9つめ＝えらんだ 色（12/15）
    stock, over, dishes,
    p: [...tileOf(P), P.face, P.carry],
    h: G.helpers.map(h => ({ n: h.name, r: 'cRole' in h ? h.cRole : h.role, a: h.auto, hu: h.hunger, t: tileOf(h), home: h.home ? blds.indexOf(h.home) : -1, c: h.carry.slice(), w: h.wear || null, wl: h.wl ? 1 : 0, pe: h.pe, lk: h.lk })),
    pw: P.wear || null,   // きせかえ（12/15・{ head, neck, eye }）
  };
}

let warned = false;   // セーブできないことは 1回だけ知らせる（できない間は ⚙ に しるし・せっていに 1行＝badMark）
export function saveGame(force) {
  if (off || !ctx.G || (sceneFixed && !force)) return false;
  try { localStorage.setItem(KEY, JSON.stringify(snapshot())); badMark(false); return true; } catch (e) {
    console.error(e); badMark(true); if (!warned) { warned = true; ctx.fx.toast('セーブ できないみたい'); } return false;
  }
}
function badMark(on) {
  const b = document.getElementById('setBtn'), r = document.getElementById('sSave');
  if (b) b.classList.toggle('bad', on); if (r) r.hidden = !on;
}
// 読む：セーブが ない → null。ある のに 読めない（こわれた・知らない 版・地図の 大きさが ちがう）→ エラー（main.js が よけて 開き直す）
function readSave() {
  let raw = null;
  try { if (sessionStorage.getItem('pi-skip')) { off = true; badMark(true); return null; } } catch (e) { /* なにもしない */ }
  if (/nosave/.test(location.hash)) { off = true; badMark(true); return null; }   // よけられなかった セーブは のこして、この回は セーブしない
  try { raw = localStorage.getItem(KEY); } catch (e) { off = true; badMark(true); return null; }   // 読めない 所は 新しい島で、元を 上書きしない（この回は セーブしない・12/15 Codex #7 の 1）
  if (!raw) return null;
  let s = JSON.parse(raw);
  if (s && s.v === 1) s = fromV1(s);
  if (!s || s.v !== VER || !s.g || !Array.isArray(s.blds) || !Array.isArray(s.h) || !Array.isArray(s.land) || !Array.isArray(s.ice)) throw new Error('こわれた セーブ');
  return s;
}
// 版1（まわりの海 MAP.oldPad マス）→ 版2（広い海のまん中）：マスを ずらす。大きさが合わない版1は 使わない
function fromV1(s) {
  const p0 = MAP.oldPad, W0 = MAP.rows[0].length + p0 * 2, H0 = MAP.rows.length + p0 * 2;
  if (s.W !== W0 || s.H !== H0) return null;
  const { W, H, ox, oy } = mapOrigin(), dx = ox - p0, dy = oy - p0, mv = ([x, y, ...r]) => [x + dx, y + dy, ...r];
  s.land = s.land.map(mv); s.ice = s.ice.map(mv); s.cargo = s.cargo.map(([k, ...r]) => [k, ...mv(r)]);
  s.blds = s.blds.map(([t, ...r]) => [t, ...mv(r)]); s.p = mv(s.p); for (const h of s.h) h.t = mv(h.t);
  s.g.regrowQ = (s.g.regrowQ || []).map(mv); s.g.decoCut = (s.g.decoCut || []).map(k => (Math.floor(k / W0) + dy) * W + k % W0 + dx);
  return Object.assign(s, { v: VER, W, H });
}

// (x,y) の近くの歩けるマス
function near(x, y) {
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && walk(x + dx, y + dy)) return [x + dx, y + dy];
  }
  const B = ctx.G.bench; return [B.x, B.y + 1];
}
function standAt(e, [x, y]) { const gr = ctx.G.gr; e.pos.set(gr.wx(x), 0, gr.wz(y)); e.stand = [x, y]; e.path = []; }

// セーブがあれば、つくったばかりの島（buildWorld のあと）に のせる。のせたら true
export function loadGame() {
  if (sceneFixed) return false;
  const s = readSave(), G = ctx.G; if (!s) return false;
  if (s.W !== G.W || s.H !== G.H) throw new Error('地図の 大きさが ちがう セーブ');   // 使わないで よける（上書きしない）
  const gr = G.gr, rnd = ctx.rnd, K = G.kitchen, P = G.player;
  const home = new Set(G.field.filter(f => f[4]).map(f => f[0] + ',' + f[1]));
  Object.assign(G, { ...s.g, unlock: new Set(s.g.unlock), regrowQ: (s.g.regrowQ || []).filter(q => TUNE.homeRegrow || !home.has(q[0] + ',' + q[1])), decoCut: G.decoCut });
  // craftV：1 作業台と道具（12/12）・2 調理台とテーブルが 建てる物に（12/12）
  // 作業台より前のセーブ（craftV なし）：つりざおと木のピッケルは もう あることに（いしが ほれていたら 石のピッケルも）。木は そのまま
  if (!s.g.craftV) { G.unlock.add('t_rod'); G.unlock.add('t_pick'); if (G.unlock.has('stone')) G.unlock.add('t_spick'); }
  for (const k of s.g.decoCut || []) { cutDeco(k % G.W, Math.floor(k / G.W), true); const t = G.ice.get(k); if (t && t.give === 'wood') removeIce(t); }   // かたづけた かざり（前は木も）
  // くっついた流氷の土地
  // 段階の 大きな土地（G.lands）は 形から つくりなおす。ほかは 流氷の色で
  const own = landKeys();
  if (s.land.length) {
    const S = [], add = (a, b, c, d, e, f, col) => S.push([a, b, c, d, e, f, col]), g = new T.Group();
    for (const [x, y] of s.land) { G.grid[y][x] = '.'; if (own.has(gr.key(x, y))) continue; landTile(add, gr.wx(x), gr.wz(y), true, false, true, [rnd() < .5 ? C.floe : C.floe2, rnd() < .5 ? C.floeTop : C.floeTop2]); }
    batch(S, g); G.world.add(g);
  }
  rebuildLands(); plantedField();   // 植えて 木に なった所（G.planted）も 夜明けに 生えなおす
  for (const b of [...G.ice.values()]) if (s.g.craftV || b.give !== 'wood') removeIce(b);
  for (const [x, y, p, ore] of s.ice) mkIce(x, y, !!p, false, ORE[ore] || false);
  for (const [k, x, y] of s.cargo) { const m = cargoModel(k); m.position.set(gr.wx(x), 0, gr.wz(y)); G.world.add(m); G.cargo.set(gr.key(x, y), { kind: k, x, y, m }); }
  // 建物（できている物は、上から おりてこないで その場に）
  const inMap = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < G.W && y < G.H;
  const blds = s.blds.map(([type, x, y, rot, site, have, t, day, col]) => {
    if (!BUILDINGS[type] || !inMap(x, y)) return null;   // 知らない 建物・地図の 外は 置かない（おうちの 番号は そのまま）
    const b = place(type, x, y, rot, !site, col); if (b.def.plant && day) { b.day = day; sproutSize(b); }
    if (site) { b.have = { ...have }; if (t > 0) b.t = t; siteLook(b); } else { G.anims = G.anims.filter(a => a.g !== b.m); b.m.position.y = 0; }
    return b;
  });
  // 調理台とテーブルが 地図にあったころの セーブ（craftV 2 より前）：もとの場所に できている物として置く
  if ((s.g.craftV || 0) < 2) for (const [t, x] of [['kitchen', 6], ['table', 8]]) {
    if (G.blds.some(b => b.type === t)) continue;
    const O = mapOrigin(), b = place(t, x + O.ox, 8 + O.oy, 0, true); G.anims = G.anims.filter(a => a.g !== b.m); b.m.position.y = 0; G.unlock.add('b_' + t);
  }
  for (const k in s.stock || {}) if (ITEMS[k]) K.stock[k] = Math.max(0, Math.floor(+s.stock[k] || 0));   // マイナス・数でない物は 0
  K.over = []; for (const k of s.over || []) if (ITEMS[k]) addOver(k, true);
  for (const d of G.table.dishes) G.world.remove(d.m);
  G.table.dishes.length = 0; for (const [kind, val] of s.dishes) serve(kind, val);   // テーブルに のらない皿は、いつもと同じく にぎわいに
  for (const h of G.helpers) { G.world.remove(h.P.root); const i = G.pick.indexOf(h.P.root); if (i >= 0) G.pick.splice(i, 1); }
  G.helpers.length = 0;
  for (const d of s.h) {
    const h = mkHelper(...near(...d.t), d.r, d.lk ? { pe: d.pe, lk: d.lk } : keepOfName(d.n)); Object.assign(h, { name: d.n, auto: d.a, hunger: d.hu, home: blds[d.home] || null }); applyWear(h, d.w);
    h.wl = d.wl != null ? !!d.wl : !!(d.w && Object.values(d.w).some(Boolean));   // きせかえの 固定（12/15・前の セーブで 着ている子は 札で 着せた＝固定）
    if (Array.isArray(d.c)) { h.carry = d.c.filter(k => ITEMS[k]); restack(h); }   // 運んでいた 物（12/15〜）
  }
  G.named = s.g.named;
  standAt(P, near(s.p[0], s.p[1])); P.face = s.p[2]; P.carry = []; for (const k of s.p[3] || []) addStock(k, 1); applyWear(P, s.pw); restack(P);   // 12/14〜 リーダーは 運ばない（前の セーブの 頭の物は 上の欄へ）
  assignHomes(); setClock(G.clock); updStock(); landBounds(); updHud(); hint();
  ctx.fx.toast('おかえり！ ' + G.day + '日め');
  return true;
}

// 毎こま：TUNE.saveEvery 秒ごとに入れる。アプリを とじる・うしろに回すときも入れる
// 大事なこと（建てる・できた・こわす・移す・Lv・なかま・係）のあとは ctx.saveSoon() → つぎのこまで入れる
export function autoSave(dt) { timer += dt; if (timer >= TUNE.saveEvery) { timer = 0; saveGame(); } }
export function initSave() {
  ctx.saveSoon = () => { timer = TUNE.saveEvery; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
  addEventListener('pagehide', () => saveGame());
}
// こわれたセーブを よける（消さずに キー＋-bad へ）。開き直すと 最初から。よけられたら true
// よけられない（入れる所が いっぱい など）ときは skipSave：元は のこして、この回は 読まない・セーブしない（開き直しを くりかえさない）
export function shelveSave() {
  let s = null; try { s = localStorage.getItem(KEY); } catch (e) { return false; }
  if (s) {
    try { localStorage.setItem(KEY + '-bad', s); } catch (e) { return false; }   // 書けなければ 前に よけた物も 元も のこす（skipSave へ・12/15 Codex #7 の 4）
  }
  try { localStorage.removeItem(KEY); } catch (e) { return false; }
  try { sessionStorage.setItem('pi-shelved', '1'); } catch (e) { /* なにもしない */ }
  return true;
}
export function skipSave() {
  try { sessionStorage.setItem('pi-skip', '1'); } catch (e) { location.hash = 'nosave'; }
}
export function stopSave() { off = true; }
// 最初から（セーブを消して 開き直す）
// 場面（?scene=）のときは 本当の セーブを 消さない（その 場面を 開き直すだけ・12/15 Codex #5）
export function resetGame() {
  off = true;
  if (!sceneFixed) {
    try { localStorage.removeItem(KEY); sessionStorage.removeItem('pi-skip'); } catch (e) { /* 入れられない所では なにもしない */ }
    if (/nosave/.test(location.hash)) { location.hash = ''; }
  }
  location.reload();
}
