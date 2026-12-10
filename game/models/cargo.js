// 模型：漂流の荷物
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { item, iceModel, oreModel } from './items.js';

// 流氷にのってくる物（wood・bottle・fishbox・frozen・ore）
export function cargoModel(k) {
  if (k === 'frozen') return iceModel(true);
  if (k === 'ore') return oreModel();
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
