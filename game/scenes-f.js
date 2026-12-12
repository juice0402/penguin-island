// ペンギン島：島を深くする F の 場面（?scene=）。scenes.js の SCENES に まぜる
// yagurabuild（やぐらの工事）・matsuri（雪まつりの夕方）・yukimatsuri（ゆきまつりの島・氷河のかけら）・meisho（名所4つ）
// bigslide（大すべり台で あそぶ）・stars（星見台）・clock（時計塔と工房）・rndland（小さな土地いくつも）・gallerym（F の 模型）
import { ctx } from './state.js';
import { put, stand, still, landNow } from './scenes.js';
import { yuge } from './scenes-e.js';
import { siteLook } from './build.js';
import { startEv } from './events.js';
import { setClock } from './life.js';
import { rectAdj, think } from './jobs.js';
import { mkIce } from './world.js';
import { updStock } from './kitchen.js';
import { updHud } from './hud.js';

// ランタンを b の まわりに n こ
function lanternsAround(b, n) {
  const ring = rectAdj(b.x - 2, b.y - 2, b.w + 4, b.h + 4); let k = 0;   // 2マス あけて（道を ふさがない）
  for (let i = 0; i < ring.length && k < n; i += 4) if (put('lantern', ring[i][0], ring[i][1])) k++;
}
// ゆきまつりの島（段階6）：ゆげの里 ＋ やぐら・ランタン・氷河のかけら
export function snowTown(hour, site) {
  const { on } = yuge(hour), G = ctx.G, K = G.kitchen; G.stage = site ? 5 : 6; G.unlock.add('glacier');
  const y = still(put('yagura', K.x + 6, K.y - 3, 0, !site)); if (y) lanternsAround(y, 5);
  if (!site) landNow('glacier');
  Object.assign(K.stock, { glacier: 4, plank: 6 }); updStock(); ctx.fx.toastClear(); updHud();
  return { y, on };
}
// カメラを 遠くから（r：小さいほど ひろく）
const wide = (r, X, Z) => setTimeout(() => { if (!r) return ctx.camApi.fit(); if (X !== undefined) ctx.camApi.follow({ x: X, y: 0, z: Z }, 1); ctx.camApi.zoomBy(r); }, 200);
const near = b => b && stand(ctx.G.player, b.x + 1, b.y + 4, Math.PI);
// 名所を 建てて おく（つかう 場所を 先に きめる）
function meishoAll(list) {
  const K = ctx.G.kitchen, at = { bigslide: [-8, -2], observatory: [-6, -8], garden: [2, -9], clocktower: [9, 4] };
  return Object.fromEntries(list.map(k => [k, still(put(k, K.x + at[k][0], K.y + at[k][1]))]));
}

export const SCENES_F = {
  // やぐらの 工事（6わり・ランタン5つ）
  yagurabuild() {
    const { y } = snowTown(10, true); if (!y) return;
    for (const [k, n] of Object.entries(y.def.cost)) y.have[k] = Math.ceil(n * .6); siteLook(y);
    stand(ctx.G.player, y.x + 1, y.y + 4, Math.PI);
  },
  // 雪まつり（夕方・花火）
  matsuri() {
    const { y } = snowTown(18.3); startEv('matsuri'); ctx.fx.toastClear(); if (!y) return;
    const ring = rectAdj(y.x, y.y, y.w, y.h).filter(([x, v]) => ctx.G.gr.walk(x, v));
    [ctx.G.player, ...ctx.G.helpers].forEach((e, i) => { const [x, v] = ring[(i * 2) % ring.length]; stand(e, x, v); e.carry = []; e.hunger = 0; e.target = null; e.state = 'idle'; e.t = 0; if (e !== ctx.G.player) think(e); });
  },
  yukimatsuri() { const { y } = snowTown(10); near(y); wide(.5); },
  // 名所 4つ（ひる）
  meisho() { snowTown(10); meishoAll(['bigslide', 'observatory', 'garden', 'clocktower']); wide(0); },
  // 大すべり台で あそぶ（なかま3人・ずらして）
  bigslide() {
    snowTown(13); const { bigslide: b } = meishoAll(['bigslide']); if (!b) return; near(b);
    ctx.G.helpers.slice(0, 3).forEach((h, i) => { h.carry = []; h.hunger = 0; h.target = null; h.play = { type: 'bigslide', b }; h.state = 'play'; h.t = .7 + i * 1.3; });
  },
  // 星見台（夕方・なかまが 見上げる）
  stars() {
    snowTown(17.6); const { observatory: b } = meishoAll(['observatory']); if (!b) return; near(b);
    const ring = rectAdj(b.x, b.y, b.w, b.h).filter(([x, v]) => ctx.G.gr.walk(x, v));
    ctx.G.helpers.slice(0, 3).forEach((h, i) => { const [x, v] = ring[i * 3 % ring.length]; stand(h, x, v); h.carry = []; h.hunger = 0; h.play = { type: 'stars', b, full: true }; h.state = 'play'; h.t = 0; });
  },
  // 時計塔（12時の 少し前・かね）
  clock() { snowTown(11.9); near(meishoAll(['clocktower', 'garden']).clocktower); },
  // 小さな土地 いくつも（決まった 種で）
  rndland() { snowTown(10); for (const s of [11, 23, 37, 41, 59, 62, 78, 85]) landNow('r:' + s); ctx.fx.toastClear(); wide(0); },
  // 見本：F の 模型（やぐら・名所4つ・あおい氷）
  gallerym() {
    const G = ctx.G, B = G.bench, P = G.player; G.stage = 6; setClock(10);
    still(put('yagura', B.x - 4, B.y - 4)); still(put('bigslide', B.x, B.y - 4)); still(put('observatory', B.x + 4, B.y - 4));
    still(put('garden', B.x - 3, B.y + 3)); still(put('clocktower', B.x + 3, B.y + 3));
    for (const [dx, dy] of [[-1, 2], [1, 2]]) if (G.gr.walk(B.x + dx, B.y + dy)) mkIce(B.x + dx, B.y + dy, false, false, 'glacier');
    stand(P, B.x, B.y + 2, 0); ctx.fx.toastClear();
  },
};
// 1つずつ 近くで 見る（z_<種類>）：作業台の 上に 置いて 大きく 映す
for (const k of ['yagura', 'bigslide', 'observatory', 'garden', 'clocktower']) SCENES_F['z_' + k] = () => {
  const G = ctx.G, B = G.bench, P = G.player; G.stage = 6; setClock(10);
  const b = still(put(k, B.x, B.y - 3)); if (k === 'yagura' && b) lanternsAround(b, 5);
  stand(P, B.x + 2, B.y + 1, 0); ctx.fx.toastClear();
  setTimeout(() => { if (b) { const c = { x: G.gr.wx(b.x + 1), y: 0, z: G.gr.wz(b.y + 1) }; ctx.camApi.follow(c, 1); } ctx.camApi.zoomBy(2.2); }, 200);
};
