// ペンギン島：場面の呼び出し（?scene=名前）。遊んで待たずに確かめるため
import { ctx } from './state.js';
import { mkHelper, faceTo } from './penguins.js';
import { mkIce } from './world.js';
import { spawnDrift } from './drift.js';
import { BY_LV } from './data/drift.js';
import { autoAct } from './player.js';
import { updStock } from './kitchen.js';
import { updHud } from './hud.js';

const SCENES = {
  // はじめ
  start() { ctx.fx.toast('ひとりぐらしの はじまり。料理を食べて にぎわいを ふやそう'); },
  // 流氷が2秒でリーダーの近くにくっつく
  drift() {
    const d = spawnDrift({ near: true, dur: 2 }); if (!d) return;
    const G = ctx.G, gr = G.gr, P = G.player;
    for (const [x, y] of d.tiles) for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      if (gr.walk(x + dx, y + dy)) { P.pos.set(gr.wx(x + dx), 0, gr.wz(y + dy)); P.stand = [x + dx, y + dy]; faceTo(P, x, y); return; }
    }
  },
  // Lv2 のごほうび：はじめての仲間が流氷でくる（?scene=friend）
  friend() {
    const d = spawnDrift({ ...BY_LV[2], near: true, dur: 2 }); if (!d) return;
    const G = ctx.G, gr = G.gr, P = G.player;
    for (const [x, y] of d.tiles) for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      if (gr.walk(x + dx, y + dy)) { P.pos.set(gr.wx(x + dx), 0, gr.wz(y + dy)); P.stand = [x + dx, y + dy]; faceTo(P, x, y); return; }
    }
  },
  // 料理係が調理台のうしろに立ち、材料がある
  cook() {
    const G = ctx.G, K = G.kitchen, gr = G.gr, P = G.player;
    P.pos.set(gr.wx(K.x + 1), 0, gr.wz(K.y + 2)); P.stand = [K.x + 1, K.y + 2]; P.face = Math.PI;
    const h = mkHelper(K.x, K.y - 1, 'cook');
    h.target = { x: K.x, y: K.y, kind: 'cook' }; h.stand = [K.x, K.y - 1]; h.state = 'work'; faceTo(h, K.x, K.y);
    K.stock.fish = 3; K.stock.ice = 3; updStock(); updHud();
  },
  // となりの氷づけの仲間を、リーダーがほる
  rescue() {
    const G = ctx.G, gr = G.gr, P = G.player, [x, y] = gr.tileAt(P.pos.x, P.pos.z);
    for (const [dx, dy] of [[-1, 0], [0, 1], [0, -1], [1, 0]]) {
      if (gr.walk(x + dx, y + dy)) { mkIce(x + dx, y + dy, true, false); faceTo(P, x + dx, y + dy); autoAct(P); break; }
    }
  },
};

export function applyScene(name) { (SCENES[name] || SCENES.start)(); }
