// 模型：建てる物（まん中が 0・前＝入口が +z）。夜に光る物は g.userData.glows に入れる
import { T, bx, BOX } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { item } from './items.js';
import { kitchenStatic, table } from './stalls.js';

// 夜に光る材料（1つずつ別にして、明るさを変えられるように）
const glowMat = (color, emissive) => new T.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0, roughness: .8 });
function glowBox(g, w, h, d, x, y, z, color, emissive) {
  const m = new T.Mesh(BOX, glowMat(color, emissive)); m.scale.set(w, h, d); m.position.set(x, y, z); g.add(m);
  (g.userData.glows ||= []).push(m); return m;
}

export function buildingModel(type) {
  const g = new T.Group();
  const M = MODELS[type]; if (M) M(g);
  return g;
}

const MODELS = {
  // 調理台・テーブル（なべ などの動く部品は、できたとき kitchen.js の setupKitchen が のせる）
  kitchen(g) { kitchenStatic((w, h, d, x, y, z, c) => bx(g, w, h, d, x, y, z, c, null, true), 0, 0); },
  table(g) { table((w, h, d, x, y, z, c) => bx(g, w, h, d, x, y, z, c, null, true), 0, 0); },
  // イグルー（2×2）。入口はペンギンがかがんで入れる大きさ
  igloo(g) {
    [[1.9, .3, 1.8, .15], [1.78, .28, 1.68, .44], [1.54, .26, 1.44, .71], [1.18, .22, 1.1, .95], [.7, .16, .66, 1.14]].forEach((l, i) => {
      bx(g, l[0], l[1], l[2], 0, l[3], -.05, i % 2 ? C.snow3 : 0xffffff, null, true);
      bx(g, l[0] + .012, .016, l[2] + .012, 0, l[3] + l[1] / 2 - .006, -.05, 0xcfe3f1);   // ブロックのつなぎ目
    });
    for (let i = 0; i < 6; i++) bx(g, .02, .3, .02, -.8 + i * .32, .15, .855, 0xd5e6f2);  // たての目地
    bx(g, .64, .92, .55, 0, .46, .98, 0xffffff, null, true);
    bx(g, .68, .06, .59, 0, .95, .98, C.snow3);
    glowBox(g, .46, .74, .02, 0, .37, 1.26, 0x2a3f57, 0xffa040).userData.door = true;    // 入口（夜、中にだれかいると光る）
    bx(g, .06, .5, .06, .42, .25, 1.18, C.wood2); glowBox(g, .14, .16, .14, .42, .58, 1.18, 0xffe0a0, 0xffb030); // 入口のランプ
  },
  // 倉庫（2×2）。前が開いていて、中の箱が見える
  warehouse(g) {
    bx(g, 1.9, .06, 1.9, 0, .03, 0, C.woodL);
    bx(g, 1.9, .9, .08, 0, .48, -.91, C.wood, null, true);
    for (const s of [-1, 1]) { bx(g, .08, .9, 1.8, s * .91, .48, 0, C.wood, null, true); bx(g, .1, .9, .1, s * .9, .48, .9, C.wood2, null, true); }
    bx(g, 2.1, .1, 2.1, 0, .98, 0, C.wood2, null, true); bx(g, 1.6, .1, 1.5, 0, 1.08, -.05, C.wood, null, true); bx(g, 1, .1, .8, 0, 1.18, -.1, C.wood2, null, true);
    bx(g, .8, .22, .04, 0, .8, .96, 0xfff3dc); bx(g, .3, .1, .02, 0, .8, .985, C.fish);
    for (const [x, z] of [[-.5, -.4], [.1, -.5], [.55, -.2], [-.3, .25]]) {
      bx(g, .4, .34, .4, x, .23, z, C.wood, null, true); bx(g, .42, .03, .42, x, .41, z, C.wood2);
    }
    for (const [k, x, z] of [['fish', -.5, -.4], ['ice', .1, -.5], ['wood', .55, -.2], ['fish', -.3, .25]]) {
      const m = item(k); m.position.set(x, .43, z); g.add(m);
    }
  },
  // しかけ網（つり穴の上）。かごに魚がたまる
  net(g) {
    for (const [x, z] of [[-.38, -.38], [.38, -.38], [-.38, .38], [.38, .38]]) bx(g, .05, .42, .05, x, .12, z, C.wood2);
    for (const s of [-1, 1]) { bx(g, .82, .04, .04, 0, .33, s * .38, C.wood); bx(g, .04, .04, .82, s * .38, .33, 0, C.wood); }
    for (let i = -1; i <= 1; i++) { bx(g, .76, .012, .012, 0, -.05, i * .22, 0xf4f4ee); bx(g, .012, .012, .76, i * .22, -.05, 0, 0xf4f4ee); }
    g.userData.floats = [];
    for (const [x, z] of [[-.3, 0], [.3, 0], [0, -.3]]) g.userData.floats.push(bx(g, .07, .07, .07, x, -.02, z, C.orange));
    const basket = new T.Group(); basket.position.set(.3, 0, .32); g.add(basket);
    bx(basket, .32, .16, .26, 0, .08, 0, 0xc9a26b); bx(basket, .34, .03, .28, 0, .16, 0, 0xa8814f);
    g.userData.basket = new T.Group(); g.userData.basket.position.y = .17; basket.add(g.userData.basket);
  },
  // 氷のすべり台（1マス）。+z の向きに物がすべる
  chute(g) {
    bx(g, .86, .08, 1, 0, .04, 0, 0xbfe9fb, null, true);
    for (const s of [-1, 1]) bx(g, .07, .18, 1, s * .43, .11, 0, 0x9fdcf5, null, true);
    for (const s of [-1, 1]) { const a = bx(g, .2, .012, .06, s * .07, .085, .12, 0xffffff); a.rotation.y = s * .7; }
  },
  // あそびのすべり台（2×1・左がはしご・右へすべる）
  slide(g) {
    for (const z of [-.28, .28]) bx(g, .06, 1.1, .06, -.88, .55, z, C.wood2, null, true);
    for (let i = 1; i <= 4; i++) bx(g, .06, .05, .56, -.88, i * .24, 0, C.wood);
    bx(g, .5, .08, .66, -.6, 1.04, 0, C.wood, null, true);
    for (let i = 0; i < 6; i++) bx(g, .24, .08, .6, -.3 + i * .23, .95 - i * .17, 0, i % 2 ? 0x9fdcf5 : 0xbfe9fb, null, true);
    for (const z of [-.32, .32]) for (let i = 0; i < 6; i++) bx(g, .24, .06, .04, -.3 + i * .23, 1.03 - i * .17, z, C.wood2);
  },
  snowman(g) {
    bx(g, .5, .4, .5, 0, .2, 0, 0xffffff, null, true); bx(g, .38, .3, .38, 0, .55, 0, 0xffffff, null, true); bx(g, .28, .24, .28, 0, .82, 0, 0xffffff, null, true);
    for (const s of [-1, 1]) { bx(g, .05, .05, .02, s * .06, .86, .145, C.black); bx(g, .3, .04, .04, s * .3, .58, 0, C.wood2); }
    bx(g, .05, .05, .14, 0, .8, .18, C.orange); bx(g, .3, .06, .3, 0, .96, 0, C.red); bx(g, .22, .14, .22, 0, 1.05, 0, C.red);
    for (let i = 0; i < 2; i++) bx(g, .05, .05, .02, 0, .5 + i * .1, .195, C.black);
  },
  lantern(g) {
    bx(g, .07, 1, .07, 0, .5, 0, C.wood2, null, true); bx(g, .32, .06, .06, .13, .98, 0, C.wood2);
    glowBox(g, .2, .24, .2, .26, .82, 0, 0xffe7a8, 0xffb020); bx(g, .24, .04, .24, .26, .96, 0, C.grey);
  },
  oven(g) {
    bx(g, .84, .3, .84, 0, .15, 0, 0x8c99a8, null, true); bx(g, .64, .26, .64, 0, .43, 0, 0x7d8794, null, true); bx(g, .38, .16, .38, 0, .64, 0, 0x8c99a8, null, true);
    bx(g, .12, .34, .12, .22, .8, -.2, 0x6f7d8d, null, true);
    const f = glowBox(g, .3, .2, .02, 0, .2, .43, 0x3a2a20, 0xff7a1a); f.material.emissiveIntensity = .9; f.userData.keep = true;
  },
  // 石切り台（工房）：石の台に 切りかけの いし・のみ・できた レンガ
  cutter(g) {
    bx(g, .8, .42, .7, 0, .21, 0, C.rock2, null, true); bx(g, .84, .08, .74, 0, .46, 0, C.rock, null, true);
    bx(g, .34, .22, .3, -.15, .61, -.06, 0x8c99a8, null, true); bx(g, .01, .22, .31, -.03, .61, -.06, 0xdfe6ec);
    for (let i = 0; i < 2; i++) { bx(g, .24, .1, .15, .22, .55 + i * .11, .14, 0xa9b4c0, null, true); bx(g, .24, .015, .15, .22, .6 + i * .11, .14, 0xdfe6ec); }
    bx(g, .04, .04, .26, .26, .52, -.18, C.wood2); bx(g, .06, .05, .08, .26, .52, -.34, C.grey);
  },
  road(g) {
    bx(g, .98, .04, .98, 0, .02, 0, 0xa7aaa3);
    for (const [x, z] of [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]]) bx(g, .44, .012, .44, x, .045, z, 0xb9bcb5);
  },
};

// 工事中（わく・看板・うすい形）
export function siteModel(w, h) {
  const g = new T.Group(), hw = w / 2 - .1, hh = h / 2 - .1;
  for (const [x, z] of [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]]) bx(g, .07, .9, .07, x, .45, z, C.wood2, null, true);
  for (const s of [-1, 1]) { bx(g, w - .16, .05, .05, 0, .88, s * hh, C.wood); bx(g, .05, .05, h - .16, s * hw, .88, 0, C.wood); }
  bx(g, w - .1, .04, h - .1, 0, .02, 0, 0xd9b98a);
  bx(g, .06, .6, .06, hw - .1, .3, hh + .12, C.wood2); bx(g, .4, .26, .04, hw - .1, .62, hh + .14, 0xfff3dc);
  bx(g, .16, .06, .02, hw - .1, .64, hh + .165, C.orange);
  return g;
}

// 置く前の見本（マスの板）。ok で緑か赤
const ghostOk = new T.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: .45, depthWrite: false });
const ghostNg = new T.MeshBasicMaterial({ color: 0xff6b6b, transparent: true, opacity: .45, depthWrite: false });
export function ghostModel(w, h) {
  const g = new T.Group();
  for (let x = 0; x < w; x++) for (let z = 0; z < h; z++) {
    const m = new T.Mesh(BOX, ghostOk); m.scale.set(.94, .06, .94); m.position.set(x - (w - 1) / 2, .05, z - (h - 1) / 2); g.add(m);
  }
  const arrow = new T.Mesh(BOX, ghostOk); arrow.scale.set(.18, .07, .5); arrow.position.set(0, .07, h / 2 + .15); g.add(arrow);
  g.userData.setOk = ok => g.children.forEach(m => { m.material = ok ? ghostOk : ghostNg; });
  return g;
}
