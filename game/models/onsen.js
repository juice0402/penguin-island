// 模型：島を深くする E（ゆげの おんせん・温室・トロフィー・湯の わき口・旅のペンギンの 荷物・優勝の メダル）。まん中が 0・前が +z
// 動く所：おんせんの つかる場所 g.userData.slots（yuge.js）・湯気の 出る所 g.userData.steamAt・温室の 芽 g.userData.crop（works.js が のばす）・えんとつ g.userData.chimney
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { glowBox } from './glow.js';

const WATER = 0x9fe3f7, WATER2 = 0xc8f1fb, PAVE = 0xc9d1da, PAVE2 = 0xa9b4c0, SOIL = 0x6b4226;
const GLASS = { transparent: true, opacity: .42 };   // 温室の ガラス（1つの材料を 使いまわす）

// 岩を ぐるっと（x0〜x1・z0〜z1 の わく）。高さを 少しずつ 変える
function rim(p, x0, x1, z0, z1, s, h) {
  let i = 0;
  const one = (x, z) => { const k = i++ % 3; bx(p, s * (k === 1 ? 1.1 : .95), h * (k === 2 ? 1.25 : 1), s, x, h * (k === 2 ? .62 : .5), z, k === 1 ? C.rock2 : k ? PAVE2 : C.rock, null, true); };
  for (let x = x0; x <= x1 + 1e-6; x += s) { one(x, z0); one(x, z1); }
  for (let z = z0 + s; z <= z1 - s + 1e-6; z += s) { one(x0, z); one(x1, z); }
}

export const ONSEN = {
  // ゆげの おんせん（大工事・3×3）：石の床と ゆぶね → 岩の ふち・うしろの 板べい → 湯・屋根・石の あかり・のれん
  onsen(g) {
    const [base, frame, top] = [0, 1, 2].map(() => { const s = new T.Group(); g.add(s); return s; });
    bx(base, 2.9, .06, 2.9, 0, .03, 0, PAVE2, null, true);
    for (let i = 0; i < 7; i++) if (i % 2) bx(base, .37, .012, 2.8, -1.2 + i * .4, .066, 0, PAVE);
    bx(base, 2.1, .1, 1.7, 0, .1, .12, C.rock2);
    // 岩の ふち（ゆぶねの まわり）と うしろの 板べい
    rim(frame, -1.08, 1.08, -.72, .96, .24, .26);
    for (let i = 0; i < 8; i++) bx(frame, .3, 1.1 + (i % 2) * .08, .08, -1.05 + i * .3, .58, -1.32, i % 2 ? C.woodL : C.wood, null, true);
    bx(frame, 2.5, .06, .1, 0, 1.0, -1.26, C.wood2); bx(frame, 2.5, .06, .1, 0, .3, -1.26, C.wood2);
    for (const x of [-1.35, 1.35]) bx(frame, .1, 1.7, .1, x, .85, -1.3, C.wood2, null, true);
    // 湯・ゆげの 屋根（うしろ半分）・石の あかり・のれん・ゆの しるし
    bx(top, 1.95, .05, 1.5, 0, .2, .12, WATER);
    for (const [x, z, w] of [[-.5, -.2, .5], [.35, .35, .4], [-.15, .55, .3]]) bx(top, w, .012, .06, x, .23, z, WATER2);
    const roof = new T.Group(); roof.position.set(0, 1.72, -1.05); roof.rotation.x = .32; top.add(roof);
    bx(roof, 3.1, .1, 1.15, 0, 0, 0, C.wood2, null, true); bx(roof, 3.14, .06, 1.19, 0, .08, 0, C.white);
    for (const s of [-1, 1]) {
      bx(top, .3, .3, .3, s * 1.25, .15, 1.2, C.rock, null, true); bx(top, .12, .3, .12, s * 1.25, .45, 1.2, PAVE2);
      bx(top, .34, .06, .34, s * 1.25, .84, 1.2, C.rock2); glowBox(top, .22, .2, .22, s * 1.25, .7, 1.2, 0xffe7a8, 0xffb020);
    }
    for (let i = 0; i < 3; i++) bx(top, .3, .42, .02, -.32 + i * .32, 1.18, -1.2, i === 1 ? C.white : C.blue);
    bx(top, .5, .3, .03, .85, 1.15, -1.24, C.white); bx(top, .24, .05, .035, .85, 1.08, -1.23, C.red);
    for (const x of [.77, .85, .93]) bx(top, .03, .1, .035, x, 1.18, -1.23, C.red);
    g.userData.glows = top.userData.glows; g.userData.stages = [base, frame, top];
    g.userData.slots = [[-.55, -.28], [.1, -.32], [.62, -.25], [-.6, .48], [0, .55], [.58, .45]];
    g.userData.steamAt = [[-.6, .1], [.3, -.2], [.55, .55], [-.2, .6]];
  },
  // 温室（2×2）：板の 床と 土の うね（やさいと ベリー）・白い わく・ガラスの 屋根・湯の パイプと えんとつ
  greenhouse(g) {
    bx(g, 1.94, .08, 1.94, 0, .04, 0, C.wood2, null, true);
    const crop = new T.Group(); crop.position.y = .1; g.add(crop);
    for (const z of [-.42, .38]) {
      bx(g, 1.5, .1, .42, 0, .13, z, SOIL);
      for (let i = 0; i < 4; i++) {
        const x = -.54 + i * .36, veg = (i + (z > 0 ? 1 : 0)) % 2 === 0;
        if (veg) { bx(crop, .14, .12, .14, x, .16, z, 0xf4f1fa); bx(crop, .15, .04, .15, x, .2, z, 0xc98fd0); bx(crop, .05, .14, .05, x - .03, .28, z, 0x3f9a6b); bx(crop, .05, .12, .05, x + .04, .27, z + .02, 0x57b585); }
        else { bx(crop, .22, .16, .22, x, .2, z, C.pine2); for (const [a, b] of [[-.06, .07], [.07, -.04], [0, .1]]) bx(crop, .06, .06, .06, x + a, .27, z + b, 0xd23a5c); }
      }
    }
    for (const x of [-.92, .92]) for (const z of [-.92, .92]) bx(g, .08, 1.0, .08, x, .54, z, C.white, null, true);
    for (const z of [-.92, .92]) bx(g, 1.9, .06, .08, 0, 1.02, z, C.white);
    for (const x of [-.92, .92]) bx(g, .08, .06, 1.9, x, 1.02, 0, C.white);
    for (const s of [-1, 1]) {
      const r = new T.Group(); r.position.set(s * .47, 1.27, 0); r.rotation.z = -s * .5; g.add(r);
      bx(r, 1.06, .04, 1.94, 0, 0, 0, C.iceHi, GLASS); bx(r, 1.06, .05, .06, 0, .02, -.94, C.white); bx(r, 1.06, .05, .06, 0, .02, .94, C.white); bx(r, 1.06, .05, .06, 0, .02, 0, C.white);
    }
    bx(g, .06, .2, 1.9, 0, 1.52, 0, C.white);
    for (const x of [-.92, .92]) bx(g, .04, .7, 1.8, x, .45, 0, C.iceHi, GLASS);
    bx(g, 1.8, .7, .04, 0, .45, -.92, C.iceHi, GLASS);
    // 湯の パイプ（うしろ）と えんとつ
    bx(g, 1.6, .08, .08, 0, .22, -.8, C.grey); bx(g, .12, 1.4, .12, .75, .7, -.8, C.grey, null, true); bx(g, .18, .06, .18, .75, 1.42, -.8, C.rock2);
    g.userData.crop = crop; g.userData.chimney = new T.Vector3(.75, 1.5, -.8);
  },
  // トロフィー（釣り大会の しるし）：石の台に 金の カップ
  trophy(g) {
    bx(g, .5, .3, .5, 0, .15, 0, C.rock, null, true); bx(g, .54, .04, .54, 0, .31, 0, PAVE2);
    bx(g, .24, .06, .24, 0, .36, 0, C.yellow); bx(g, .07, .16, .07, 0, .47, 0, C.yellow);
    bx(g, .3, .24, .3, 0, .67, 0, C.yellow, null, true); bx(g, .26, .02, .26, 0, .8, 0, 0xfff1a8);
    for (const s of [-1, 1]) { bx(g, .06, .16, .04, s * .19, .68, 0, C.yellow); bx(g, .04, .04, .04, s * .17, .77, 0, C.yellow); }
    bx(g, .14, .06, .02, 0, .66, .155, C.fish); bx(g, .05, .07, .02, -.09, .66, .155, C.fish2);
  },
};

// 湯の わき口（ほれる物・おけで くむ）：岩の わと 湯
export function yuNode(r) {
  const g = new T.Group();
  bx(g, .7, .05, .7, 0, .025, 0, C.rock2);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + r() * .3, s = .14 + r() * .06;
    bx(g, s, .1 + r() * .08, s, Math.cos(a) * .3, .07, Math.sin(a) * .3, i % 3 ? C.rock : PAVE2, null, true);
  }
  bx(g, .42, .05, .42, 0, .1, 0, WATER); bx(g, .12, .012, .05, -.06, .126, .05, WATER2);
  return g;
}

// 旅のペンギンの 荷物（つばの ひろい ぼうし・しまの マフラー・せなかの リュック）
export function travelerGear(P) {
  const H = P.head, piv = P.piv;
  bx(H, .56, .03, .52, 0, .31, 0, C.woodL, null, true); bx(H, .32, .12, .3, 0, .37, 0, C.woodL); bx(H, .33, .04, .31, 0, .33, 0, C.red);
  for (let i = 0; i < 3; i++) bx(piv, .51, .03, .45, 0, .455 + i * .03, 0, i % 2 ? C.white : 0x3b7d5b);
  bx(piv, .1, .18, .05, .14, .36, .22, 0x3b7d5b);
  bx(piv, .34, .32, .16, 0, .32, -.27, C.wood2, null, true); bx(piv, .3, .08, .17, 0, .4, -.27, C.wood);
  bx(piv, .42, .1, .1, 0, .53, -.27, 0x3b7d5b); bx(piv, .04, .3, .04, -.13, .3, -.2, C.wood); bx(piv, .04, .3, .04, .13, .3, -.2, C.wood);
}

// 優勝の メダル（むねに・次の朝 はずす）
export function medal(P) {
  const g = new T.Group(); P.piv.add(g);
  bx(g, .05, .14, .02, -.04, .42, .215, C.red); bx(g, .05, .14, .02, .04, .42, .215, C.blue);
  bx(g, .13, .13, .03, 0, .31, .225, C.yellow); bx(g, .07, .07, .035, 0, .31, .228, 0xfff1a8);
  return g;
}
