// ペンギン島：場面の呼び出し（?scene=名前・start と craft のほかは 道具ぜんぶ あり・work は 工房）。遊んで待たずに確かめるため
import { ctx } from './state.js';
import { LV } from './data/levels.js';
import { BY_LV } from './data/drift.js';
import { mkHelper, faceTo, setRole } from './penguins.js';
import { mkIce } from './world.js';
import { spawnDrift } from './drift.js';
import { autoAct } from './player.js';
import { pickRole, think } from './jobs.js';
import { updStock, stockCapOf } from './kitchen.js';
import { place, whyNot } from './build.js';
import { assignHomes, setClock, sleepNow, goPlay } from './life.js';
import { openBuild, pickType } from './buildui.js';
import { updHud, clockHud } from './hud.js';
import { TOOLS } from './data/tools.js';
import { giveTool, openCraft } from './craft.js';

// (cx,cy) のまわりで、置ける所をさがして置く
function put(type, cx, cy, rot = 0, done = true) {
  for (let r = 0; r < 9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    if (!whyNot(type, cx + dx, cy + dy, rot)) return place(type, cx + dx, cy + dy, rot, done);
  }
  return null;
}
function stand(e, x, y, face) { const gr = ctx.G.gr; e.pos.set(gr.wx(x), 0, gr.wz(y)); e.stand = [x, y]; e.path = []; if (face !== undefined) e.face = face; }

export function addFriend() {
  const G = ctx.G, [x, y] = G.player.stand, h = mkHelper(x, y, pickRole()); h.pop = .7; h.state = 'idle'; h.t = .8;
  assignHomes(); updHud(); return h;
}

// Lv5 の村：仲間5人・イグルー・倉庫・すべり台・しかけ網・ゆきだるま・ランタン・石の道・新しい土地
function village(hour) {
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
  setClock(hour); updStock(); updHud(); clockHud();
}

const SCENES = {
  // はじめ
  start() { ctx.fx.toast('ひとりぐらしの はじまり'); },
  // 流氷が2秒でリーダーの近くにくっつく
  drift() { nearDrift({ near: true, dur: 2 }); },
  // Lv2 のごほうび：はじめての仲間が流氷でくる
  friend() { nearDrift({ ...BY_LV[2], near: true, dur: 2 }); },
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
