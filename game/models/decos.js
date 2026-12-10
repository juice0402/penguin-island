// 模型：Lv で立つ建物・漂流の荷物
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { item, iceModel } from './items.js';

export function deco(type) {
  const g = new T.Group();
  if (type === 'igloo') {
    [[.92, .22, .86, .11], [.8, .2, .76, .32], [.62, .18, .6, .51], [.38, .12, .38, .66]]
      .forEach((l, i) => bx(g, l[0], l[1], l[2], 0, l[3], -.04, i % 2 ? C.snow3 : 0xffffff, null, true));
    bx(g, .42, .42, .26, 0, .21, .38, 0xffffff, null, true); bx(g, .26, .3, .02, 0, .17, .515, 0x31506e);
  } else if (type === 'snowman') {
    bx(g, .5, .4, .5, 0, .2, 0, 0xffffff, null, true); bx(g, .38, .3, .38, 0, .55, 0, 0xffffff, null, true); bx(g, .28, .24, .28, 0, .82, 0, 0xffffff, null, true);
    for (const s of [-1, 1]) { bx(g, .05, .05, .02, s * .06, .86, .145, C.black); bx(g, .3, .04, .04, s * .3, .58, 0, C.wood2); }
    bx(g, .05, .05, .14, 0, .8, .18, C.orange); bx(g, .3, .06, .3, 0, .96, 0, C.red); bx(g, .22, .14, .22, 0, 1.05, 0, C.red);
    for (let i = 0; i < 2; i++) bx(g, .05, .05, .02, 0, .5 + i * .1, .195, C.black);
  } else if (type === 'flag') {
    bx(g, .3, .1, .3, 0, .05, 0, C.rock2, null, true); bx(g, .08, 1.5, .08, 0, .75, 0, C.wood2, null, true);
    const f = new T.Group(); f.position.set(0, 1.3, 0); g.add(f);
    bx(f, .5, .3, .03, .25, 0, 0, C.orange, null, true); bx(f, .22, .1, .034, .27, 0, 0, 0xffffff); bx(f, .07, .12, .034, .13, 0, 0, 0xffffff);
    g.userData.flag = f;
  } else if (type === 'rack') {
    for (const s of [-1, 1]) bx(g, .07, .85, .07, s * .38, .42, 0, C.wood2, null, true);
    bx(g, .86, .06, .06, 0, .82, 0, C.wood);
    for (let i = 0; i < 3; i++) { const f = item('fish'); f.rotation.z = -Math.PI / 2; f.position.set(-.26 + i * .24, .76, 0); g.add(f); }
  } else {
    bx(g, .07, 1, .07, 0, .5, 0, C.wood2, null, true); bx(g, .32, .06, .06, .13, .98, 0, C.wood2);
    bx(g, .2, .24, .2, .26, .82, 0, 0xffd36b, { emissive: 0xffb020, emissiveIntensity: .9 }); bx(g, .24, .04, .24, .26, .96, 0, C.grey);
  }
  return g;
}

// 流氷にのってくる物（wood・bottle・fishbox・frozen）
export function cargoModel(k) {
  if (k === 'frozen') return iceModel(true);
  const g = new T.Group();
  if (k === 'wood') {
    bx(g, .56, .14, .14, 0, .07, -.08, C.wood2, null, true); bx(g, .02, .12, .12, .28, .07, -.08, C.woodL);
    bx(g, .48, .14, .14, .04, .07, .1, C.wood, null, true); bx(g, .02, .12, .12, .28, .07, .1, C.woodL);
  } else if (k === 'bottle') {
    const o = { transparent: true, opacity: .72, roughness: .1 };
    bx(g, .18, .34, .18, 0, .17, 0, 0x8fe0b4, o, true); bx(g, .08, .1, .08, 0, .39, 0, 0x8fe0b4, o);
    bx(g, .09, .06, .09, 0, .47, 0, C.woodL); bx(g, .1, .2, .02, 0, .17, 0, 0xfff3d6);
  } else {
    bx(g, .5, .28, .42, 0, .14, 0, C.wood, null, true); bx(g, .52, .04, .44, 0, .27, 0, C.wood2);
    for (let i = 0; i < 2; i++) { const f = item('fish'); f.position.set(-.08 + i * .14, .29, -.06 + i * .1); f.rotation.y = i * .6; g.add(f); }
  }
  return g;
}
