// ペンギン島：かざり その2の 場面（?scene=・12/15）。scenes.js の SCENES に まぜる
// kazari2（12この 見本・昼・色ちがいも）・kazari2n（同じ 夜・街灯の 色）・play2（なかまが ブランコ・シーソー・池・ぼうえんきょう・ピクニックで あそぶ）・paint（「ここに 建てる？」の 色ボタン）
import { ctx } from './state.js';
import { put, stand, still, village } from './scenes.js';
import { setClock } from './life.js';
import { mkHelper } from './penguins.js';
import { openBuild, pickType } from './buildui.js';

function show(hour) {
  const G = ctx.G, B = G.bench, P = G.player; G.stage = 6; setClock(hour);
  const at = (t, dx, dy, rot = 0, col) => still(put(t, B.x + dx, B.y + dy, rot, true, col));
  at('swing', -4, -4); at('seesaw', -1, -4); at('picnic', 2, -4);
  at('snowpile', -4, -2); at('sign', -3, -2); at('cairn', -2, -2); at('telescope', 3, -2); at('post', 4, -2);
  for (let i = 0; i < 3; i++) at('shrub', -4 + i, 3);
  at('pond', 0, 3); at('parasol', 3, 3);
  [1, 3, 5, 6].forEach((c, i) => at('streetlamp', -4 + i, 6, 0, c));
  at('post', 1, 6, 0, 4); at('parasol', 2, 6, 0, 2); at('swing', 3, 6, 0, 3);
  stand(P, B.x, B.y + 1, 0); ctx.fx.toastClear();
}
// あそぶ：b の となりの 歩ける マスに 立って、あそぶ とちゅうから（t 秒め）
function playOn(e, b, type, t) {
  if (!b || !e) return; const gr = ctx.G.gr, adj = [];
  for (let y = b.y - 1; y <= b.y + b.h; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) if ((x < b.x || x >= b.x + b.w || y < b.y || y >= b.y + b.h) && gr.walk(x, y)) adj.push([x, y]);
  if (!adj.length) return; const [x, y] = adj[(t * 7 | 0) % adj.length];
  stand(e, x, y); e.carry = []; e.hunger = 0; e.target = null;
  e.play = { type, b, x0: gr.wx(x), z0: gr.wz(y) }; e.state = 'play'; e.t = t;
}

export const SCENES_K2 = {
  kazari2() { show(10); },
  kazari2n() { show(20.4); },
  play2() {
    village(14); const G = ctx.G, K = G.kitchen, P = G.player; G.stage = 6;
    for (let i = 0; i < 3; i++) { const h = mkHelper(K.x + i, K.y + 3, 'carry'); h.auto = false; }
    const sw = still(put('swing', K.x - 3, K.y + 4)), ss = still(put('seesaw', K.x + 2, K.y + 5)), pd = still(put('pond', K.x - 1, K.y + 7));
    const tl = still(put('telescope', K.x + 5, K.y + 2)), pc = still(put('picnic', K.x + 3, K.y + 8, 0, true, 6));
    const H = G.helpers;
    if (sw) { playOn(H[0], sw, 'swing', 4.2); playOn(H[1], sw, 'swing', 2.6); }
    if (ss) { playOn(H[2], ss, 'seesaw', 3); playOn(H[3], ss, 'seesaw', 3.3); }
    if (pd) { playOn(H[4], pd, 'skate', 3); playOn(H[5], pd, 'skate', 4.4); }
    if (tl) playOn(P, tl, 'peek', 3.4);
    if (pc) { playOn(H[6], pc, 'sit', 3); playOn(H[7], pc, 'sit', 3.5); }
    ctx.fx.toastClear();
  },
  // 色ボタン：シーソーを えらんで「色」を 2回
  paint() {
    village(10); const G = ctx.G; G.stage = 3; G.lv = 6; openBuild(); pickType('seesaw');
    for (let i = 0; i < 2; i++) document.querySelector('#bAsk [data-a="col"]')?.click();
  },
};
