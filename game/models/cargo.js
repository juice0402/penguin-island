// 模型：漂流の荷物
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { item, iceModel, oreModel } from './items.js';
import { decorModel } from './decor.js';

// 流氷にのってくる物（wood・bottle・fishbox・frozen・ore・ice・log・treasure）
export function cargoModel(k) {
  if (k === 'frozen') return iceModel(true);
  if (k === 'ore') return oreModel();
  if (k === 'ice') return iceModel(false);
  if (k === 'log') return decorModel('tree', () => .5);   // 流木（島の 木と 同じ・ほり係も きる）
  const g = new T.Group();
  if (k === 'wood') {
    bx(g, .56, .14, .14, 0, .07, -.08, C.wood2, null, true); bx(g, .02, .12, .12, .28, .07, -.08, C.woodL);
    bx(g, .48, .14, .14, .04, .07, .1, C.wood, null, true); bx(g, .02, .12, .12, .28, .07, .1, C.woodL);
  } else if (k === 'bottle') {
    const o = { transparent: true, opacity: .72, roughness: .1 };
    bx(g, .18, .34, .18, 0, .17, 0, 0x8fe0b4, o, true); bx(g, .08, .1, .08, 0, .39, 0, 0x8fe0b4, o);
    bx(g, .09, .06, .09, 0, .47, 0, C.woodL); bx(g, .1, .2, .02, 0, .17, 0, 0xfff3d6);
  } else if (k === 'treasure') {
    // 宝箱：金の ふち・すこし あいた ふたから 光
    bx(g, .54, .28, .38, 0, .14, 0, 0x8d4f2a, null, true); bx(g, .56, .05, .4, 0, .27, 0, 0xffc83a, { emissive: 0xffb020, emissiveIntensity: .3 });
    for (const x of [-.18, .18]) bx(g, .05, .29, .39, x, .145, 0, 0xffc83a, { emissive: 0xffb020, emissiveIntensity: .3 });
    const lid = bx(g, .54, .12, .38, 0, .36, -.06, 0x9a5a30, null, true); lid.rotation.x = -.35;
    bx(g, .46, .06, .3, 0, .31, 0, 0xfff2a8, { emissive: 0xffd04a, emissiveIntensity: 1.2 });
    bx(g, .08, .1, .03, 0, .19, .2, 0xffc83a);
  } else {
    bx(g, .5, .28, .42, 0, .14, 0, C.wood, null, true); bx(g, .52, .04, .44, 0, .27, 0, C.wood2);
    for (let i = 0; i < 2; i++) { const f = item('fish'); f.position.set(-.08 + i * .14, .29, -.06 + i * .1); f.rotation.y = i * .6; g.add(f); }
  }
  return g;
}
