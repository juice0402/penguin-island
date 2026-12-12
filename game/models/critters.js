// 模型：できごとの いきもの と つもった雪（絵はコードだけ）
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { peng } from './penguin.js';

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

// 行商の舟（長さ 3マス・まん中が 0・長い向きが x）。商人の ペンギン g.userData.who（P）
export function boatModel() {
  const g = new T.Group();
  bx(g, 2.3, .3, .86, 0, -.3, 0, C.wood2, null, true); bx(g, 2.2, .05, .72, 0, -.13, 0, C.wood);
  for (const s of [-1, 1]) { bx(g, 2.3, .08, .06, 0, -.12, s * .42, C.woodL); bx(g, .34, .26, .6 - .1, s * 1.27, -.26, 0, C.wood2, null, true); bx(g, .2, .2, .3, s * 1.48, -.22, 0, C.wood2); }
  for (const [x, z] of [[-.55, -.32], [.15, -.32], [-.55, .32], [.15, .32]]) bx(g, .05, .74, .05, x, .22, z, C.wood2);
  for (let i = 0; i < 4; i++) bx(g, .2, .04, .82, -.55 + .1 + i * .2, .6, 0, i % 2 ? 0xffffff : C.red, null, true);
  bx(g, .32, .22, .28, -.85, -.01, -.14, C.wood, null, true); bx(g, .28, .2, .24, -.82, .2, -.12, C.wood);
  bx(g, .26, .1, .2, -.84, .35, -.12, 0x6aa6d6); bx(g, .22, .14, .2, .62, -.04, .18, 0xc9a77a); bx(g, .18, .06, .16, .62, .06, .18, 0xffffff);
  bx(g, .05, .9, .05, 1.0, .3, 0, C.wood2); bx(g, .32, .2, .02, 1.17, .66, 0, 0xffc83a);
  const P = peng('helper'); P.root.position.set(-.2, -.12, .05); P.root.rotation.y = Math.PI / 2; g.add(P.root);
  bx(P.hat, .66, .04, .6, 0, .32, 0, 0xe8c97a); bx(P.hat, .34, .14, .32, 0, .4, 0, 0xe8c97a); bx(P.hat, .35, .04, .33, 0, .36, 0, C.red);
  g.userData.who = P; return g;
}
