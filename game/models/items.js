// 模型：持つ物・料理・氷のブロック
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { peng } from './penguin.js';

// 頭に積む物とテーブルの料理（fish・ice・wood・dish・dish2）
export function item(k) {
  const g = new T.Group();
  if (k === 'fish') {
    bx(g, .26, .11, .12, 0, .055, 0, C.fish); bx(g, .18, .035, .121, .01, .02, 0, 0xd7ecfa);
    bx(g, .07, .12, .1, -.16, .06, 0, C.fish2); bx(g, .025, .025, .125, .08, .075, 0, C.black);
  } else if (k === 'ice') {
    bx(g, .2, .17, .2, 0, .085, 0, C.ice); bx(g, .2, .03, .2, 0, .18, 0, 0xffffff);
  } else if (k === 'stone') {
    bx(g, .2, .14, .18, 0, .07, 0, C.rock); bx(g, .06, .06, .06, .04, .15, .02, 0xffd36b);
  } else if (k === 'wood') {
    bx(g, .34, .12, .12, 0, .06, 0, C.wood2); bx(g, .02, .1, .1, .17, .06, 0, C.woodL); bx(g, .02, .1, .1, -.17, .06, 0, C.woodL);
  } else if (k === 'dish2') {
    bx(g, .28, .03, .28, 0, .015, 0, 0xffffff); bx(g, .2, .07, .1, 0, .065, 0, 0xb86a32);
    bx(g, .06, .08, .08, -.12, .07, 0, 0x8a4a22); bx(g, .05, .03, .05, .06, .11, 0, 0xffd36b);
  } else {
    bx(g, .28, .03, .28, 0, .015, 0, 0xffffff); bx(g, .18, .08, .12, 0, .07, 0, 0xff8a6a); bx(g, .05, .03, .05, .05, .12, 0, 0x63c04a);
  }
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
