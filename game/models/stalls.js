// 模型：地面にある物（岩・つり穴・調理台・テーブル）。add(w,h,d,x,y,z,色) は動かない箱のまとめ描きへ
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';

export function rock(add, X, Z) {
  add(.72, .46, .62, X, .23, Z, C.rock); add(.42, .3, .4, X + .24, .15, Z + .22, C.rock2); add(.4, .09, .34, X - .06, .5, Z - .04, C.snow);
}

export function hole(add, X, Z) {
  add(1, .26, .16, X, -.13, Z - .42, C.snow); add(1, .26, .16, X, -.13, Z + .42, C.snow);
  add(.16, .26, .68, X - .42, -.13, Z, C.snow); add(.16, .26, .68, X + .42, -.13, Z, C.snow);
  add(.7, .05, .7, X, -.3, Z, C.hole); add(.14, .04, .1, X - .15, -.26, Z + .1, 0xe9f6ff);
  add(.06, .55, .06, X + .42, .27, Z - .42, C.wood2); add(.3, .18, .04, X + .42, .48, Z - .4, C.orange); add(.14, .06, .02, X + .42, .48, Z - .375, C.white);
}

// 調理台（屋台）。屋根は前だけ＝うしろに立つ料理係がカメラから見える
export function kitchenStatic(add, X, Z) {
  add(.92, .46, .66, X, .23, Z - .08, C.wood); add(.98, .07, .72, X, .495, Z - .08, C.woodL);
  add(.07, 1.15, .07, X - .44, .575, Z + .28, C.wood2); add(.07, 1.15, .07, X + .44, .575, Z + .28, C.wood2);
  for (let i = 0; i < 5; i++) {
    add(.2, .07, .34, X - .4 + i * .2, 1.18, Z + .14, i % 2 ? 0xffffff : C.red);
    add(.2, .1, .03, X - .4 + i * .2, 1.1, Z + .32, i % 2 ? C.red : 0xffffff);
  }
  add(.36, .18, .04, X, 1.32, Z + .33, 0xfff3dc); add(.16, .07, .02, X, 1.32, Z + .355, C.fish);
}

// 調理台の動く所（なべ・ふた・火の明かり・材料を置く所）
export function kitchenParts(X, Z) {
  const g = new T.Group(); g.position.set(X, 0, Z);
  bx(g, .34, .22, .34, -.18, .64, -.12, 0x3a4352, null, true); bx(g, .38, .04, .38, -.18, .76, -.12, 0x566273);
  const lid = new T.Group(); lid.position.set(-.18, .78, -.12); g.add(lid);
  bx(lid, .3, .04, .3, 0, 0, 0, 0x566273); bx(lid, .08, .05, .08, 0, .04, 0, 0x2b313b);
  const glow = bx(g, .34, .1, .02, -.18, .2, .26, 0xff7a1a, { emissive: 0xff6a00, emissiveIntensity: .2 });
  const sv = new T.Group(); g.add(sv);
  return { g, lid, glow, sv };
}

export function table(add, X, Z) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(.06, .38, .06, X + sx * .36, .19, Z + sz * .26, C.wood2);
  add(.9, .07, .68, X, .41, Z, C.wood); add(.9, .012, .22, X, .45, Z, 0x8fcdf2);
}
