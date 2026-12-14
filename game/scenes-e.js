// ペンギン島：島を深くする E の 場面（?scene=）。scenes.js の SCENES に まぜる
// onsenbuild（おんせんの工事）・yuge（ゆげの里）・yugenight・bath（温泉に つかる）・yu（湯を くむ）・greenhouse（温室）
// traveler（旅のペンギン）・contest（釣り大会）・dust（ダイヤモンドダスト）・gallerye（E の 模型）
import { ctx } from './state.js';
import { D4 } from '../engine/grid.js';
import { put, stand, still, town, landNow, village } from './scenes.js';
import { siteLook } from './build.js';
import { startEv } from './events.js';
import { setClock } from './life.js';
import { rectAdj, think } from './jobs.js';
import { mkIce } from './world.js';
import { mkEnt, faceTo, setRole } from './penguins.js';
import { autoAct } from './player.js';
import { updStock } from './kitchen.js';
import { updHud } from './hud.js';
import { travelerGear, medal } from './models/onsen.js';
import { travelerNow } from './traveler.js';

// ゆげの里（段階5）：にぎわい町 ＋ おんせん・温泉の岩場（南）・温室
export function yuge(hour) {
  town(hour); const G = ctx.G, K = G.kitchen; G.stage = 5;
  for (const u of ['yu', 'veg', 'vegsoup', 'gochiso']) G.unlock.add(u);
  const on = still(put('onsen', K.x + 4, K.y + 6)); landNow('onsen');
  const gh = still(put('greenhouse', K.x - 5, K.y + 4));
  Object.assign(K.stock, { yu: 3, veg: 2 }); updStock(); ctx.fx.toastClear(); updHud();
  return { on, gh };
}
// いちばん近い 湯の わき口の となりに 立って くむ
function scoop(e, b) {
  const gr = ctx.G.gr, a = D4.find(([dx, dy]) => gr.walk(b.x + dx, b.y + dy)); if (!a) return false;
  stand(e, b.x + a[0], b.y + a[1]); faceTo(e, b.x, b.y); return true;
}

export const SCENES_E = {
  // おんせんの 工事（6わり）
  onsenbuild() {
    town(10); const G = ctx.G, K = G.kitchen, b = put('onsen', K.x + 4, K.y + 6, 0, false); if (!b) return;
    for (const [k, n] of Object.entries(b.def.cost)) b.have[k] = Math.ceil(n * .62); siteLook(b);
    Object.assign(K.stock, { brick: 8, plank: 6, salt: 4 }); updStock(); stand(G.player, b.x + 1, b.y + 4, Math.PI);
  },
  yuge() { const { on } = yuge(10); if (on) stand(ctx.G.player, on.x + 1, on.y + 4, Math.PI); },
  yugenight() { const { on } = yuge(20.4); if (on) stand(ctx.G.player, on.x + 1, on.y + 4, Math.PI); },
  // 温泉に つかる（リーダーと なかま4人）
  bath() {
    const { on } = yuge(15.5); if (!on) return; const G = ctx.G, gr = G.gr;
    const ring = rectAdj(on.x, on.y, on.w, on.h).filter(([x, y]) => gr.walk(x, y));
    [G.player, ...G.helpers.slice(0, 4)].forEach((e, i) => {
      const [x, y] = ring[(i * 2) % ring.length]; stand(e, x, y); e.carry = []; e.hunger = 0; e.target = null;
      e.play = { type: 'bath', b: on, x0: gr.wx(x), z0: gr.wz(y) }; e.state = 'play'; e.t = .6 + i * .3;
    });
  },
  // 湯を くむ（リーダーと ほり係）
  yu() {
    yuge(10); const G = ctx.G, P = G.player, bs = [...G.ice.values()].filter(b => b.give === 'yu');
    if (bs[0] && scoop(P, bs[0])) autoAct(P);
    const h = G.helpers[0]; if (h && bs[1] && scoop(h, bs[1])) { setRole(h, 'ice'); h.auto = false; think(h); }
  },
  // 温室：湯で やさいと ベリーが 育つ（はんぶん 育った ところ）
  greenhouse() { const { gh } = yuge(10); if (!gh) return; gh.wt = 12; stand(ctx.G.player, gh.x + 1, gh.y + 3, Math.PI); },
  // 旅のペンギン：海から 上がってくる
  traveler() {
    town(8.6); startEv('traveler'); ctx.fx.toastClear();
    setTimeout(() => { const e = travelerNow(), P = ctx.G.player; if (e) { const [x, y] = ctx.G.gr.tileAt(e.pos.x, e.pos.z); stand(P, x, y + 2, Math.PI); ctx.camApi.follow(P.pos, 1); } }, 300);
  },
  // 釣り大会：なかまが みんな つり係
  contest() { yuge(9.3); startEv('contest'); ctx.fx.toastClear(); },
  // ダイヤモンドダストの 朝
  dust() { village(7.2); startEv('dust'); ctx.fx.toastClear(); },
  // 見本：E の 模型（おんせん・温室・トロフィー・湯の わき口・旅のペンギン・メダル）
  gallerye() {
    const G = ctx.G, B = G.bench, P = G.player; G.stage = 5; setClock(10);
    for (const u of ['r_trophy', 'yu', 'veg']) G.unlock.add(u);
    still(put('onsen', B.x, B.y - 4)); still(put('greenhouse', B.x - 3, B.y + 3)); still(put('trophy', B.x + 3, B.y + 3));
    for (const [dx, dy] of [[-2, 1], [2, 1]]) if (G.gr.walk(B.x + dx, B.y + dy)) mkIce(B.x + dx, B.y + dy, false, false, 'yu');
    const e = mkEnt('helper', B.x + 1, B.y + 2); travelerGear(e.P); e.P.root.scale.setScalar(1.12);
    medal(P.P); stand(P, B.x - 1, B.y + 2, 0); ctx.fx.toastClear();
  },
};
