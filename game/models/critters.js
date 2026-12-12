// 模型：できごとの いきもの と つもった雪（絵はコードだけ）
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';

// アザラシ（まん中が 0・頭が +x）。動く所：g.userData.head・g.userData.tail
export function sealModel(rnd) {
  const g = new T.Group(), body = rnd() < .5 ? 0x8f9aa6 : 0x7d8996, belly = 0xc9d1da;
  bx(g, .62, .26, .32, 0, .13, 0, body, null, true); bx(g, .5, .06, .26, 0, .02, 0, belly);
  for (let i = 0; i < 4; i++) bx(g, .05, .04, .04, -.18 + i * .1, .27, (rnd() - .5) * .18, 0x6c7783);   // もよう
  const head = new T.Group(); head.position.set(.32, .2, 0); g.add(head);
  bx(head, .26, .22, .26, .06, .06, 0, body, null, true); bx(head, .1, .08, .14, .2, .02, 0, belly);
  for (const z of [-.07, .07]) bx(head, .04, .04, .04, .16, .11, z, C.black);
  bx(head, .03, .03, .04, .26, .05, 0, C.black);
  const tail = new T.Group(); tail.position.set(-.33, .08, 0); g.add(tail);
  for (const z of [-.07, .07]) bx(tail, .16, .04, .1, -.07, 0, z, body);
  for (const z of [-.17, .17]) bx(g, .14, .04, .08, .14, .04, z, body);   // むなびれ
  g.userData.head = head; g.userData.tail = tail; return g;
}

// アザラシの のる流氷（w×h マス）
export function sealFloe(w, h, rnd) {
  const g = new T.Group();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i - (w - 1) / 2, z = j - (h - 1) / 2;
    bx(g, .98, .3, .98, x, -.42, z, rnd() < .5 ? C.floe : C.floe2); bx(g, .98, .05, .98, x, -.25, z, rnd() < .5 ? C.floeTop : C.floeTop2);
  }
  return g;
}

// ふぶきの次の朝の つもった雪（通れる・だんだん とける）
export function snowPile(rnd) {
  const g = new T.Group();
  bx(g, .5 + rnd() * .2, .1, .44 + rnd() * .2, 0, .05, 0, 0xffffff, null, true);
  bx(g, .3 + rnd() * .1, .08, .28, (rnd() - .5) * .1, .13, (rnd() - .5) * .1, C.snow2);
  if (rnd() < .5) bx(g, .16, .06, .14, (rnd() - .5) * .2, .19, 0, 0xffffff);
  return g;
}
