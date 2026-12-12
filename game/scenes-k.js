// ペンギン島：かざりの 場面（?scene=）。scenes.js の SCENES に まぜる
// galleryf（新しい かざりを ならべた 見本・昼）・galleryfn（同じ 夜・ランタンの色）・bench（なかまが ベンチに すわる）・buildf（建てるモードの かざりタブ）
import { ctx } from './state.js';
import { put, stand, still, village } from './scenes.js';
import { yuge } from './scenes-e.js';
import { setClock } from './life.js';
import { doorTiles } from './build.js';
import { openBuild } from './buildui.js';

// 見本：作業台 B の まわりに ならべる
function gallery(hour) {
  const G = ctx.G, B = G.bench, P = G.player; G.stage = 5; setClock(hour);
  const at = (t, dx, dy, rot = 0) => still(put(t, B.x + dx, B.y + dy, rot));
  at('bench', -3, -3); at('flag', 0, -3); at('snowman_hat', 1, -3); at('snowman_big', 2, -3); at('icestatue', 3, -3);
  [['lantern', -3], ['lantern_r', -2], ['lantern_b', -1], ['lantern_g', 0]].forEach(([t, dx]) => at(t, dx, 2));
  at('flowerbed', 2, 2); at('flowerbed', 3, 2);
  at('fence', -3, 4); at('fence', -2, 4); at('fence', -4, 4, 1);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) at('paving', 1 + i, 4 + j);
  stand(P, B.x, B.y + 1, 0); ctx.fx.toastClear();
}
// すわる：b の 前の マスに 立って、すわる とちゅうから
function sitOn(e, b, i, t) {
  const gr = ctx.G.gr, fr = doorTiles(b.x, b.y, b.w, b.h, b.rot).filter(([x, y]) => gr.walk(x, y)); if (!fr.length) return;
  const [x, y] = fr[i % fr.length]; stand(e, x, y); e.carry = []; e.hunger = 0; e.target = null;
  e.play = { type: 'sit', b, x0: gr.wx(x), z0: gr.wz(y) }; e.state = 'play'; e.t = t;
}

export const SCENES_K = {
  galleryf() { gallery(10); },
  galleryfn() { gallery(20.4); },
  // ベンチに すわる：前向きの ベンチに リーダーと 1人・横向きの ベンチに 2人（1人は ぴょんと すわる とちゅう）
  bench() {
    village(15); const G = ctx.G, K = G.kitchen, P = G.player;
    const a = still(put('bench', K.x + 1, K.y + 4)), b = still(put('bench', K.x - 2, K.y + 5, 1));
    if (a) { sitOn(P, a, 0, 1.6); sitOn(G.helpers[0], a, 1, 2.4); }
    if (b) { sitOn(G.helpers[1], b, 0, 1.2); sitOn(G.helpers[2], b, 1, .25); }
  },
  // 建てるモードの かざりタブ（カードが ならぶか）
  buildf() {
    yuge(10); ctx.G.lv = 6; openBuild();
    document.querySelector('#tTabs [data-cat="deco"]')?.click();
  },
};
