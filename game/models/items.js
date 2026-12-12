// 模型：持つ物・料理・氷のブロック
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { peng } from './penguin.js';
import { ITEMS } from '../data/items.js';
import { PLATE, DISHES } from '../data/recipes.js';

// 頭に積む物とテーブルの料理（形は data の表：アイテムは ITEMS の look・料理は DISHES。知らない物は さしみの皿）
export function item(k) {
  const g = new T.Group(), L = ITEMS[k]?.look || [PLATE, ...(DISHES[k] || DISHES.dish)];
  for (const b of L) bx(g, ...b);
  return g;
}

// ほれる氷（p：中に仲間がいる）
export function iceModel(p) {
  const g = new T.Group();
  bx(g, .86, .84, .86, 0, .42, 0, C.ice, { transparent: true, opacity: .8, roughness: .15 }, true);
  bx(g, .56, .06, .46, -.1, .87, -.1, C.snow);
  bx(g, .06, .56, .02, -.3, .44, .435, 0xffffff, { transparent: true, opacity: .75 });
  if (p) { const fp = peng('frozen'); fp.root.position.set(0, .12, 0); g.add(fp.root); }
  return g;
}

// いしの岩（ほると いし）
export function oreModel() {
  const g = new T.Group();
  bx(g, .84, .62, .8, 0, .31, 0, 0x7d8794, null, true); bx(g, .6, .2, .56, -.06, .7, .04, 0x8c99a8, null, true);
  bx(g, .5, .07, .46, -.04, .83, .02, C.snow);
  for (const [x, y, z, c] of [[.3, .4, .41, 0xffd36b], [-.25, .25, .41, 0x9ff0ff], [.1, .55, .41, 0xffd36b], [.43, .3, .1, 0x9ff0ff]])
    bx(g, .1, .14, .03, x, y, z, c, { emissive: c, emissiveIntensity: .35 });
  return g;
}

// 氷のひび（たたくたびに1本）
export function crack(g, rnd) { bx(g, .24 + rnd() * .12, .025, .01, (rnd() - .5) * .4, .25 + rnd() * .4, .437, 0x6fbfe2); }

// 貝の浜の ひろう物（たも網）：ぬれた砂に 貝・海そうの山
export function shellNode(rnd) {
  const g = new T.Group(); bx(g, .74, .05, .62, 0, .025, 0, 0xd8c39a);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * .22 + (rnd() - .5) * .08, z = (rnd() - .5) * .3, c = [0xf7b9a3, 0xffe2c8, 0xf2c6e0][i];
    const s = new T.Group(); s.position.set(x, .05, z); s.rotation.y = rnd() * 6; g.add(s);
    bx(s, .2, .06, .16, 0, .03, 0, c, null, true); bx(s, .15, .04, .12, 0, .07, -.01, 0xffffff); bx(s, .07, .04, .04, 0, .03, .09, 0xe08a72);
  }
  bx(g, .08, .14, .08, .26, .12, -.18, 0xfff6ea); bx(g, .05, .07, .05, .26, .22, -.18, 0xf0d9c4);
  return g;
}
export function kelpNode(rnd) {
  const g = new T.Group(); bx(g, .72, .05, .6, 0, .025, 0, 0xc9b48d);
  for (let i = 0; i < 6; i++) {
    const m = bx(g, .08, .34 + rnd() * .2, .05, (rnd() - .5) * .5, .2, (rnd() - .5) * .36, [0x2c7a55, 0x3f9a6b, 0x57b585][i % 3], null, true);
    m.rotation.z = (rnd() - .5) * 1.1; m.rotation.x = (rnd() - .5) * .6;
  }
  bx(g, .5, .07, .3, 0, .07, .05, 0x2c7a55);
  return g;
}
