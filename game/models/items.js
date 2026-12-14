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
