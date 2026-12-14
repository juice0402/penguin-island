// 模型：島のかざり（雪の木・氷の柱）。まん中が 0。絵はコードだけ（箱を積む）
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';

// 雪のつもった木：みきの上に、だんだん小さくなる葉の段。段ごとに雪をのせる。r は 0〜1 の乱数
function tree(g, r) {
  const s = .82 + r() * .3, ox = (r() - .5) * .16, oz = (r() - .5) * .16;
  bx(g, .16, .34, .16, ox, .17, oz, C.wood2, null, true);
  [[.86, .3, .42], [.64, .28, .7], [.42, .26, .96], [.2, .2, 1.18]].forEach(([w, h, y], i) => {
    const W = w * s, Y = y * s;
    bx(g, W, h * s, W, ox, Y, oz, i % 2 ? C.pine2 : C.pine, null, true);
    bx(g, W * .7, .07, W * .7, ox - W * .06, Y + h * s / 2 + .03, oz - W * .06, C.snow);    // 段の上の雪（はしは 緑を のこす）
    if (i < 3) bx(g, W * .5, .05, .06, ox + W * .2, Y + h * s / 2 - .04, oz + W / 2 + .01, C.snow2);   // 前に たれた雪
  });
}

// 氷の柱：すきとおった水色の柱を 2〜3本。上は白く光る
function pillar(g, r) {
  const n = 2 + (r() < .5 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const w = .24 + r() * .14, h = .7 + r() * .9, x = (i - (n - 1) / 2) * .3 + (r() - .5) * .08, z = (r() - .5) * .3;
    bx(g, w, h, w, x, h / 2, z, i % 2 ? C.ice2 : C.ice, null, true);
    bx(g, w * .3, h * .8, .02, x - w * .22, h * .45, z + w / 2 + .01, C.iceHi);            // 前の面の光
    bx(g, w * .8, .05, w * .8, x, h + .02, z, C.iceHi);
  }
}

const MAKE = { tree, pillar };
export function decorModel(type, r) {
  const g = new T.Group(); MAKE[type](g, r); return g;
}
