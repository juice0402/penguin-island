// ペンギン島：場面の呼び出し（?scene=名前・start と craft のほかは 道具ぜんぶ あり・work は 工房）。遊んで待たずに確かめるため
// D：shops（製材台・燻製小屋）・market（市場の工事）・town（にぎわい町）・forest・plant・whale・bigcatch・galleryd
import { ctx } from './state.js';
import { LV } from './data/levels.js';
import { BY_LV, FIRST } from './data/drift.js';
import { mkHelper, faceTo, setRole } from './penguins.js';
import { mkIce, removeIce } from './world.js';
import { spawnDrift } from './drift.js';
import { autoAct } from './player.js';
import { pickRole, think } from './jobs.js';
import { updStock, stockCapOf } from './kitchen.js';
import { place, whyNot, finish, siteLook, dims } from './build.js';
import { BUILDINGS } from './data/buildings.js';
import { startEv } from './events.js';
import { spawnLand, dockLand } from './lands.js';
import { assignHomes, setClock, sleepNow, goPlay } from './life.js';
import { openBuild, pickType } from './buildui.js';
import { updHud } from './hud.js';
import { TOOLS } from './data/tools.js';
import { giveTool, openCraft } from './craft.js';
import { treasurePlan, starNow } from './visits.js';
import { pierFront } from './build.js';
import { cargoModel } from './models/cargo.js';
import { whaleAt, whaleShow } from './whale.js';
import { SCENES_E } from './scenes-e.js';
import { SCENES_F } from './scenes-f.js';
import { SCENES_K } from './scenes-k.js';
import { SCENES_K2 } from './scenes-k2.js';
import { SCENES_M } from './scenes-m.js';

// (cx,cy) のまわりで、置ける所をさがして置く。なければ 場面だけ 木・氷・荷を どけて 置く（大工事・名所の 場面が 空に ならないように・12/15 Codex #5 の 16）
export function put(type, cx, cy, rot = 0, done = true, col) {
  for (const clear of [false, true]) for (let r = 0; r < 9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = cx + dx, y = cy + dy; if (clear && !clearFor(type, x, y, rot)) continue;
    if (!whyNot(type, x, y, rot)) return place(type, x, y, rot, done, col);
  }
  return null;
}
// 陸で 建物が ない 所なら、上の 木・氷・荷を どけて true
function clearFor(type, x, y, rot) {
  const G = ctx.G, gr = G.gr, def = BUILDINGS[type], [w, h] = dims(def, rot); if (def.on) return false;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (!gr.inside(X, Y) || G.grid[Y][X] !== '.' || G.bmap.has(gr.key(X, Y))) return false; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = gr.key(x + i, y + j), q = G.ice.get(k), c = G.cargo.get(k);
    if (q) removeIce(q); if (c) { c.m.parent?.remove(c.m); G.cargo.delete(k); }
  }
  return true;
}
export function stand(e, x, y, face) { const gr = ctx.G.gr; e.pos.set(gr.wx(x), 0, gr.wz(y)); e.stand = [x, y]; e.path = []; if (face !== undefined) e.face = face; }

export function addFriend() {
  const G = ctx.G, [x, y] = G.player.stand, h = mkHelper(x, y, pickRole()); h.pop = .7; h.state = 'idle'; h.t = .8;
  assignHomes(); updHud(); return h;
}

// Lv5 の村：仲間5人・イグルー・倉庫・すべり台・しかけ網・ゆきだるま・ランタン・石の道・新しい土地
export function village(hour) {
  const G = ctx.G, K = G.kitchen, P = G.player;
  G.lv = 5; G.nigi = LV[5] + 2; for (const u of ['wood', 'yaki', 'stone']) G.unlock.add(u);
  Object.assign(K.stock, { fish: 5, ice: 6, wood: 4, stone: 3 });
  put('igloo', K.x - 4, K.y - 4); put('igloo', K.x + 3, K.y - 4);
  put('warehouse', K.x - 4, K.y + 1); put('snowman', K.x + 3, K.y + 3); put('slide', K.x + 4, K.y + 5);
  put('lantern', K.x + 1, K.y - 2); put('lantern', K.x - 2, K.y + 4);
  for (let i = 1; i <= 3; i++) place('chute', K.x, K.y + i, 2, true);
  for (let i = 0; i < 3; i++) put('road', K.x + 1 + i, K.y + 1);
  const hole = G.holes[G.holes.length - 1]; place('net', hole.x, hole.y, 0, true);
  const s = put('oven', K.x - 2, K.y - 1, 0, false); if (s) { s.have = { stone: 3 }; }
  const roles = ['fish', 'ice', 'cook', 'carry', 'fish'];
  roles.forEach((r, i) => { const h = mkHelper(K.x - 2 + i, K.y + 2, r); h.auto = false; h.state = 'idle'; h.t = .2 + i * .15; h.hunger = .3; });
  G.helpers[2].auto = true;
  assignHomes(); stand(P, K.x + 1, K.y + 2, Math.PI);
  spawnDrift({ ...BY_LV[5], dur: .05 }); ctx.fx.toastClear();
  setClock(hour); updStock(); updHud();
}

// 上から おりてこないで その場に
export function still(b) { if (b) { ctx.G.anims = ctx.G.anims.filter(a => a.g !== b.m); b.m.position.y = 0; } return b; }
export function landNow(k) { const G = ctx.G, d = spawnLand(k); if (d && d.g) { G.drifts.splice(G.drifts.indexOf(d), 1); dockLand(d); } }   // すぐ くっつける
// こおりの村（段階2）：たき火の広場・岩の土地
function village2(hour) {
  village(hour); const G = ctx.G, K = G.kitchen; G.stage = 2;
  still(put('campfire', K.x, K.y - 4)); landNow('rock'); ctx.fx.toastClear(); updHud();
}
// さかなの港（段階3）：灯台・貝の浜・桟橋・塩田・干し台・かまど・めずらしい かざり
function harbor(hour) {
  village2(hour); const G = ctx.G, K = G.kitchen, P = G.player; G.stage = 3;
  for (const u of ['brick', 'salt', 'himono', 'bigfish', 'shell', 'kelp', 'r_float', 'r_wheel', 'r_star']) G.unlock.add(u);
  still(put('lighthouse', K.x + 5, K.y - 5)); landNow('beach');
  const ov = G.blds.find(b => b.type === 'oven'); if (ov) { ov.have = { ...ov.def.cost }; finish(ov, true); still(ov); }
  still(put('saltpan', K.x - 5, K.y + 4)); const dr = still(put('dryrack', K.x - 3, K.y + 2));
  for (const [t, dx, dy] of [['float', 2, 3], ['wheel', -1, -3], ['starstone', 3, -2]]) still(put(t, K.x + dx, K.y + dy));
  const pr = still(put('pier', K.x, K.y + 4));
  Object.assign(K.stock, { fish: 6, salt: 4, wood: 6, stone: 8, brick: 4, shell: 2, kelp: 2, bigfish: 1, himono: 1 }); updStock();
  if (pr) { stand(P, pr.x, pr.y); const [fx, fy] = pierFront(pr); P.target = { x: fx, y: fy, kind: 'ofish' }; P.state = 'work'; P.t = 0; faceTo(P, fx, fy); }
  const h = G.helpers[4]; if (h && dr) { setRole(h, 'craft'); h.auto = false; think(h); }
  ctx.fx.toastClear(); updHud();
}
// さかなの港の 工房（D）：製材台・燻製小屋（しょくにん係が 働く）
function shops(hour) {
  harbor(hour); const G = ctx.G, K = G.kitchen;
  G.unlock.add('plank'); G.unlock.add('smoked');
  const sm = still(put('sawmill', K.x + 3, K.y + 2)), sh = still(put('smokehut', K.x + 2, K.y + 4));
  Object.assign(K.stock, { wood: 10, fish: 6, plank: 2 }); updStock();
  [[G.helpers[3], sm], [G.helpers[1], sh]].forEach(([h, b]) => { if (h && b) { setRole(h, 'craft'); h.auto = false; think(h); } });
  return [sm, sh];
}
// にぎわい町（段階4）：みなとの市場・森の土地・植えた苗木
export function town(hour) {
  shops(hour); const G = ctx.G, K = G.kitchen; G.stage = 4;
  for (const u of ['berry', 'sapling', 'kakigori', 'smokeset']) G.unlock.add(u);
  still(put('market', K.x - 2, K.y + 7)); landNow('forest');
  Object.assign(K.stock, { plank: 4, smoked: 2, berry: 3, sapling: 3 }); updStock();
  ctx.fx.toastClear(); updHud();
}
// 陸の いちばん北の 歩ける所（x の列）
export function north(x) { const G = ctx.G; for (let y = 0; y < G.H; y++) if (G.gr.walk(x, y)) return [x, y]; return null; }

const SCENES = {
  // はじめ
  start() { ctx.fx.toast('ひとりぐらしの はじまり'); },
  // 流氷が2秒でリーダーの近くにくっつく
  drift() { nearDrift({ near: true, dur: 2 }); },
  // Lv2 のごほうび：はじめての仲間が流氷でくる
  friend() { nearDrift({ ...FIRST, near: true, dur: 2 }); },   // はじめての なかまの 流氷（12/15 Codex #5 の 25）
  // 料理係が調理台のうしろで、なべを まぜる
  cook() {
    const G = ctx.G, K = G.kitchen, P = G.player;
    stand(P, K.x + 1, K.y + 2, Math.PI);
    const h = mkHelper(K.x, K.y - 1, 'cook');
    h.target = { x: K.x, y: K.y, kind: 'cook' }; h.stand = [K.x, K.y - 1]; h.state = 'work'; faceTo(h, K.x, K.y); h.hunger = 0;
    K.stock.fish = 3; K.stock.ice = 3; updStock(); updHud();
  },
  // となりの氷づけの仲間を、リーダーがほる
  rescue() {
    const G = ctx.G, gr = G.gr, P = G.player, [x, y] = gr.tileAt(P.pos.x, P.pos.z);
    for (const [dx, dy] of [[-1, 0], [0, 1], [0, -1], [1, 0]]) {
      if (gr.walk(x + dx, y + dy)) { mkIce(x + dx, y + dy, true, false); faceTo(P, x + dx, y + dy); autoAct(P); break; }
    }
  },
  // Lv5 の村（ひる）
  village() { village(10); },
  // 夕方：仕事が楽になって あそぶ（材料がいっぱい）
  evening() {
    village(17.6); const s = ctx.G.kitchen.stock, c = stockCapOf(); s.fish = c; s.ice = c;
    for (const h of ctx.G.helpers) { h.hunger = 0; goPlay(h); }
  },
  // 夜：イグルーの子は中で、おうちのない子は外で ねる
  night() {
    village(22.5); addFriend(); addFriend();
    for (const h of ctx.G.helpers) sleepNow(h);
    const b = ctx.G.blds.find(q => q.def.home); if (b) stand(ctx.G.player, b.x + 2, b.y + 3, Math.PI);
  },
  // 建てるモード：イグルーの見本
  build() { village(10); openBuild(); pickType('igloo'); },
  // 工房：石切り台で しょくにん係が いしを レンガに（リーダーは となり）
  work() {
    village(10); const G = ctx.G, K = G.kitchen, b = put('cutter', K.x + 2, K.y - 2); if (!b) return;
    G.anims = G.anims.filter(a => a.g !== b.m); b.m.position.y = 0; K.stock.stone = 8;
    const h = G.helpers[1]; setRole(h, 'craft'); h.auto = false; think(h);
    stand(G.player, b.x - 1, b.y + 1, 0); updStock(); updHud();
  },
  // 大工事：たき火の広場の工事中（材料が 6わり＝土台と 骨組み）・はこび係が 運ぶ
  big() {
    village(10); const G = ctx.G, K = G.kitchen, b = put('campfire', K.x, K.y - 4, 0, false); if (!b) return;
    for (const [k, n] of Object.entries(b.def.cost)) b.have[k] = Math.ceil(n * .62); siteLook(b);
    Object.assign(K.stock, { wood: 8, ice: 8, fish: 6 }); updStock(); stand(G.player, b.x + 3, b.y + 1, -Math.PI / 2);
  },
  // お祝い：たき火の広場が できた夜（みんな おどる・花火 → こおりの村 → 岩の土地が 流れてくる）
  fest() {
    village(19.2); const G = ctx.G, K = G.kitchen, b = put('campfire', K.x, K.y - 4, 0, false); if (!b) return;
    b.have = { ...b.def.cost }; finish(b); for (const h of G.helpers) h.hunger = 0; stand(G.player, b.x + 3, b.y + 1, -Math.PI / 2);
  },
  // こおりの村：岩の土地が くっついた島（東）
  rock() {
    village(10); const G = ctx.G, K = G.kitchen; G.stage = 2;
    const b = put('campfire', K.x, K.y - 4); if (b) { G.anims = G.anims.filter(a => a.g !== b.m); b.m.position.y = 0; }
    const d = spawnLand('rock'); if (d && d.g) { d.dur = .05; d.t = 0; } ctx.fx.toastClear();
    stand(G.player, K.x + 5, K.y, Math.PI / 2); updHud();
  },
  // ふぶき（ひる）：なかまは たき火の広場に集まる
  storm() {
    village(11.5); const G = ctx.G, K = G.kitchen, b = put('campfire', K.x, K.y - 4); if (b) { G.anims = G.anims.filter(a => a.g !== b.m); b.m.position.y = 0; }
    startEv('storm'); ctx.fx.toastClear(); for (const h of G.helpers) { h.hunger = 0; h.state = 'idle'; h.t = .1; }
  },
  // オーロラ（よる）：おきている子は 見上げる
  aurora() {
    village(19.8); const G = ctx.G; startEv('aurora'); ctx.fx.toastClear();
    for (const e of [G.player, ...G.helpers]) { e.hunger = 0; e.play = { type: 'sky' }; e.state = 'play'; e.t = 0; e.path = []; }
  },
  // アザラシ（あさ）：島の そばの流氷で ひなたぼっこ
  seals() { village(8); const G = ctx.G, K = G.kitchen; startEv('seals'); ctx.fx.toastClear(); stand(G.player, K.x - 4, K.y, -Math.PI / 2); },
  // 見はりの灯台の工事中（こおりの村・材料 6わり＝土台と 下の塔）
  light() {
    village2(10); const G = ctx.G, K = G.kitchen; G.unlock.add('brick'); still(put('cutter', K.x + 2, K.y - 2));
    const b = put('lighthouse', K.x + 5, K.y - 5, 0, false); if (!b) return;
    for (const [k, n] of Object.entries(b.def.cost)) b.have[k] = Math.ceil(n * .62); siteLook(b);
    Object.assign(K.stock, { stone: 8, brick: 4, wood: 6 }); updStock(); stand(G.player, b.x - 1, b.y + 3, Math.PI);
  },
  // さかなの港（ひる）：リーダーは 桟橋で 沖づり・なかまは 貝ひろい・干し台
  harbor() { harbor(10); },
  // さかなの港の夜：灯台の 光の帯
  beam() {
    harbor(21.5); const G = ctx.G, b = G.blds.find(q => q.type === 'lighthouse');
    if (b) { G.player.state = 'idle'; G.player.target = null; stand(G.player, b.x + 1, b.y + 4, Math.PI); }
  },
  // 行商の舟（あさ）
  peddler() { harbor(9.5); startEv('peddler'); ctx.fx.toastClear(); },
  // 行商の こうかんの札
  trade() { harbor(9.5); startEv('peddler'); ctx.fx.toastClear(); setTimeout(() => openCraft('trade'), 600); },
  // 流れ星（よる・こおりの村）
  star() { village2(20.4); startEv('star'); ctx.fx.toastClear(); starNow(.2); },
  // 宝の流氷（あさ・こおりの村）：キラキラの流氷が リーダーの近くに
  treasure() { village2(8.5); nearDrift({ ...treasurePlan(), near: true, dur: 1.2 }); },
  // 建てるモード：桟橋の見本（岸の前の海）
  pierbuild() { village2(10); openBuild(); pickType('pier'); },
  // ---------- 島を深くする D ----------
  // さかなの港の 工房：製材台と 燻製小屋（けむり）
  shops() { const [sm] = shops(10); if (sm) stand(ctx.G.player, sm.x, sm.y + 1, Math.PI); },
  // みなとの市場の 工事中（材料 6わり＝石だたみと 屋台の 台）
  market() {
    shops(10); const G = ctx.G, K = G.kitchen, b = put('market', K.x - 2, K.y + 7, 0, false); if (!b) return;
    for (const [k, n] of Object.entries(b.def.cost)) b.have[k] = Math.ceil(n * .62); siteLook(b);
    Object.assign(K.stock, { plank: 6, himono: 3, brick: 6 }); updStock(); stand(G.player, b.x + 1, b.y + 4, Math.PI);
  },
  // にぎわい町：森の土地（北）・市場・苗木
  town() {
    town(10); const G = ctx.G, gr = G.gr, P = G.player, n = north(G.bench.x); if (!n) return;
    for (const [dx, dy] of [[-2, 3], [2, 3], [3, 4]]) { const x = n[0] + dx, y = n[1] + dy; if (!whyNot('sapling', x, y, 0)) { const b = place('sapling', x, y, 0, true); still(b); b.day = G.day - (dx > 2 ? 1 : 0); } }
    stand(P, n[0], n[1] + 2, Math.PI);
  },
  // 森で ベリーつみ・木を切る（リーダーと ほり係）
  forest() {
    town(10.5); const G = ctx.G, gr = G.gr, P = G.player, n = north(G.bench.x); if (!n) return;
    const bs = [...G.ice.values()].filter(b => b.give === 'berry').sort((a, b) => Math.hypot(a.x - n[0], a.y - n[1]) - Math.hypot(b.x - n[0], b.y - n[1]));
    for (const b of bs) { const a = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([dx, dy]) => gr.walk(b.x + dx, b.y + dy)); if (a) { stand(P, b.x + a[0], b.y + a[1]); faceTo(P, b.x, b.y); autoAct(P); break; } }
    const h = G.helpers[0]; if (h) { setRole(h, 'ice'); h.auto = false; stand(h, n[0], n[1]); think(h); }
  },
  // 建てるモード：苗木を 植える
  plant() { town(10); const G = ctx.G, n = north(G.bench.x); if (n) stand(G.player, n[0], n[1] + 3, Math.PI); openBuild(); pickType('sapling'); },
  // クジラ（ひる）：沖を とおる・みんな ながめる
  whale() {
    harbor(9.4); const G = ctx.G, n = north(G.bench.x); startEv('whale'); ctx.fx.toastClear();
    if (n) { G.player.state = 'idle'; G.player.target = null; stand(G.player, n[0], n[1] + 1, Math.PI); }
    for (const e of [G.player, ...G.helpers]) { e.hunger = 0; e.carry = []; e.play = { type: 'whale' }; e.state = 'play'; e.t = 0; e.path = []; e.target = null; }
    setTimeout(() => whaleAt(.42), 250);
  },
  // 大漁の日（あさ）：つり穴で 魚が はねる・つれる数が ふえる
  bigcatch() { harbor(6.4); startEv('bigcatch'); ctx.fx.toastClear(); },
  // 見本：D の 模型（市場・製材台・燻製小屋・苗木・ベリー・クジラ）
  galleryd() {
    const G = ctx.G, B = G.bench, P = G.player; G.stage = 4; setClock(10);
    for (const u of ['plank', 'smoked', 'berry', 'sapling']) G.unlock.add(u);
    still(put('market', B.x, B.y - 4)); still(put('sawmill', B.x - 3, B.y + 3)); still(put('smokehut', B.x + 3, B.y + 3)); still(put('sapling', B.x + 2, B.y + 1));
    for (const [dx, dy] of [[-2, 1], [-1, 2], [1, 2]]) if (G.gr.walk(B.x + dx, B.y + dy)) mkIce(B.x + dx, B.y + dy, false, false, 'berry');
    whaleShow(B.x, B.y + 9); stand(P, B.x, B.y + 1, Math.PI); ctx.fx.toastClear();
  },
  // 見本：C の 模型を ならべる（灯台・塩田・干し台・桟橋・かざり・貝・海そう・宝箱・行商の舟）
  gallery() {
    const G = ctx.G, B = G.bench, P = G.player; G.stage = 3; setClock(10);
    for (const u of ['r_float', 'r_anchor', 'r_wheel', 'r_star']) G.unlock.add(u);
    still(put('lighthouse', B.x, B.y - 4)); still(put('saltpan', B.x - 3, B.y + 3)); still(put('dryrack', B.x + 2, B.y + 3));
    [['float', -3, 1], ['anchor', -2, 2], ['wheel', 3, 1], ['starstone', 3, 2]].forEach(([t, dx, dy]) => still(put(t, B.x + dx, B.y + dy)));
    still(put('pier', B.x, B.y + 5));
    for (const [k, dx, dy] of [['shell', -1, 2], ['kelp', 1, 2]]) if (!whyNot('igloo', B.x + dx, B.y + dy, 0) || G.gr.walk(B.x + dx, B.y + dy)) mkIce(B.x + dx, B.y + dy, false, false, k);
    const t = { kind: 'treasure', x: B.x, y: B.y + 2 }; t.m = cargoModel('treasure'); t.m.position.set(G.gr.wx(t.x), 0, G.gr.wz(t.y)); G.world.add(t.m); G.cargo.set(G.gr.key(t.x, t.y), t);
    startEv('peddler'); setClock(10); ctx.fx.toastClear(); stand(P, B.x + 1, B.y + 1, Math.PI);
  },
  // 作業台：もくざい5で、つりざおが作れる
  craft() {
    const G = ctx.G, B = G.bench; G.kitchen.stock.wood = 5; G.unlock.add('wood');
    stand(G.player, B.x, B.y + 1, Math.PI); faceTo(G.player, B.x, B.y); updStock(); updHud(); openCraft();
  },
};

function nearDrift(opts) {
  const d = spawnDrift(opts); if (!d) return;
  const G = ctx.G, gr = G.gr, P = G.player;
  for (const [x, y] of d.tiles) for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
    if (gr.walk(x + dx, y + dy)) { stand(P, x + dx, y + dy); faceTo(P, x, y); return; }
  }
}

// はじめ（start）と作業台（craft）のほかは、道具が ぜんぶ ある島で
Object.assign(SCENES, SCENES_E);   // E の場面（scenes-e.js）
Object.assign(SCENES, SCENES_F);   // F の場面（scenes-f.js）
Object.assign(SCENES, SCENES_K);   // かざりの場面（scenes-k.js）
Object.assign(SCENES, SCENES_K2);   // かざり その2の場面（scenes-k2.js・12/15）
Object.assign(SCENES, SCENES_M);   // しぐさ・表情・交流の場面（scenes-m.js）
export function applyScene(name) {
  if (SCENES[name] && !['start', 'craft'].includes(name)) { for (const t of TOOLS) giveTool(t.id); base(); }
  (SCENES[name] || SCENES.start)();
}
// 調理台（作業台の左）とテーブル（右）が できている島に
function base() {
  const G = ctx.G, B = G.bench;
  for (const [t, dx] of [['kitchen', -2], ['table', 2]]) {
    const b = place(t, B.x + dx, B.y, 0, true); G.anims = G.anims.filter(a => a.g !== b.m); b.m.position.y = 0; G.unlock.add('b_' + t);
  }
  G.unlock.add('ate'); G.kitchen.stock.fish = 2; updStock();   // ate：はじめの ヒントは おわった島
}
