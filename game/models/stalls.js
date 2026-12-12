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

// 調理台（屋根なし＝うしろの料理係となべの中がよく見える）
export function kitchenStatic(add, X, Z) {
  add(.92, .46, .66, X, .23, Z - .08, C.wood); add(.98, .07, .72, X, .495, Z - .08, C.woodL);
  add(.94, .05, .05, X, .45, Z + .26, C.wood2);
  // よこの小さな看板
  add(.06, .62, .06, X + .46, .31, Z - .38, C.wood2); add(.3, .2, .04, X + .46, .66, Z - .36, 0xfff3dc); add(.14, .07, .02, X + .46, .66, Z - .335, C.fish);
}

// 調理台の動く所：ふたのない、なべ（中のスープと具がまざる）・火の明かり・材料を置く所・できた料理を置く所
export function kitchenParts(X, Z) {
  const g = new T.Group(); g.position.set(X, 0, Z);
  const px = -.16, pz = -.12;
  bx(g, .4, .04, .4, px, .54, pz, 0x2b313b);                                     // なべの底
  for (const [w, d, x, z] of [[.4, .05, 0, .175], [.4, .05, 0, -.175], [.05, .3, .175, 0], [.05, .3, -.175, 0]])
    bx(g, w, .24, d, px + x, .66, pz + z, 0x3a4352, null, true);                   // なべのかべ
  bx(g, .1, .04, .04, px + .26, .74, pz, 0x2b313b); bx(g, .1, .04, .04, px - .26, .74, pz, 0x2b313b); // とって
  const soup = bx(g, .3, .02, .3, px, .7, pz, 0x9fd8ef); soup.userData.live = true;   // 料理ごとに色を変える
  const mix = new T.Group(); mix.position.set(px, .72, pz); g.add(mix); mix.visible = false;
  const glow = bx(g, .34, .1, .02, px, .2, .26, 0xff7a1a, { emissive: 0xff6a00, emissiveIntensity: .2 }); glow.userData.live = true;   // 毎こま光り方を変える（まとめ描きしない）
  const lid = new T.Group(); lid.position.set(-.38, .55, .12); g.add(lid);   // ふたは横に置いてある
  bx(lid, .26, .03, .26, 0, 0, 0, 0x566273); bx(lid, .07, .04, .07, 0, .03, 0, 0x2b313b);
  const sv = new T.Group(); g.add(sv);       // ためた材料
  const ready = new T.Group(); g.add(ready); // できた料理
  return { g, soup, mix, glow, sv, ready, pot: { x: px, y: .72, z: pz } };
}

// なべの具（材料ごとの色の小さな箱）
export function mixChunks(group, kinds) {
  group.clear();
  const col = { fish: [0xff8a6a, 0xffffff], ice: [0xe6fbff, 0x9fe3f7], wood: [0xb86a32, 0xffb04a], stone: [0x8c99a8, 0xb0b8c2] };
  let i = 0;
  for (const k of kinds) for (const c of col[k] || [0xffffff]) {
    const a = i * 1.6; bx(group, .075, .06, .075, Math.cos(a) * .08, .012 * (i % 2), Math.sin(a) * .08, c); i++;
  }
}

// 作業台：木の台に のこぎり・かなづち・木ぎれ。下に たな
export function bench(add, X, Z) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(.09, .5, .09, X + sx * .38, .25, Z + sz * .26, C.wood2);
  add(.94, .1, .7, X, .54, Z, C.wood); add(.94, .03, .1, X, .6, Z + .3, C.woodL);
  add(.8, .05, .56, X, .16, Z, C.wood2); add(.3, .12, .2, X - .2, .25, Z, C.woodL);
  add(.4, .02, .14, X - .12, .61, Z - .08, 0xb8c2cc); add(.12, .05, .08, X + .14, .62, Z - .08, C.wood2);
  add(.05, .05, .24, X + .3, .62, Z + .08, C.wood); add(.12, .08, .07, X + .3, .64, Z - .06, 0x6f7a86);
  add(.18, .14, .14, X - .28, .66, Z + .14, C.wood); add(.03, .15, .15, X - .19, .66, Z + .14, C.woodL);
}

export function table(add, X, Z) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(.06, .38, .06, X + sx * .36, .19, Z + sz * .26, C.wood2);
  add(.9, .07, .68, X, .41, Z, C.wood); add(.9, .012, .22, X, .45, Z, 0x8fcdf2);
}
