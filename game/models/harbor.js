// 模型：島を深くする C の建物（見はりの灯台・塩田・干し台・桟橋・めずらしい かざり）。まん中が 0・前が +z
// 動く所：灯台の光 g.userData.beam（stage.js）・塩田の しお g.userData.salt（works.js）・舵 g.userData.spin（visits.js）
import { T, bx, BOX } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { glowBox } from './glow.js';

const WHITE = 0xf4f6fa, STONE = 0xc9d1da, SEA = 0x7fd3f0;

export const HARBOR = {
  // 見はりの灯台（大工事・3×3）：土台 → 骨組み（下の塔）→ 完成（上の塔・あかり・屋根・光の帯）
  lighthouse(g) {
    const [base, frame, top] = [0, 1, 2].map(() => { const s = new T.Group(); g.add(s); return s; });
    bx(base, 2.74, .2, 2.74, 0, .1, 0, C.rock2, null, true); bx(base, 2.56, .06, 2.56, 0, .23, 0, STONE);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bx(base, .26, .14, .22, Math.cos(a) * 1.22, .3, Math.sin(a) * 1.22, i % 2 ? C.rock : C.rock2, null, true).rotation.y = -a; }
    bx(base, .8, .12, .34, 0, .06, 1.46, C.rock);
    bx(base, 1.5, .42, 1.5, 0, .47, 0, WHITE, null, true);
    bx(base, .36, .52, .04, 0, .5, .76, C.wood2); bx(base, .06, .06, .02, .1, .5, .785, C.yellow);
    // 下の塔（赤・白・赤）と 小さな窓
    bx(frame, 1.36, .5, 1.36, 0, .93, 0, C.red, null, true); bx(frame, 1.24, .5, 1.24, 0, 1.43, 0, WHITE, null, true);
    for (const [x, z] of [[0, .63], [.63, 0], [-.63, 0]]) bx(frame, x ? .02 : .18, .22, x ? .18 : .02, x, 1.45, z, 0x2c4f73);
    // 上の塔・見はり台・あかりの部屋・屋根
    bx(top, 1.12, .46, 1.12, 0, 1.91, 0, C.red, null, true);
    bx(top, 1.5, .08, 1.5, 0, 2.18, 0, C.grey, null, true);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const a = i % 2; bx(top, a ? .04 : 1.5, .2, a ? 1.5 : .04, a ? s * .73 : 0, 2.32, a ? 0 : s * .73, C.grey); }
    const lamp = glowBox(top, .62, .44, .62, 0, 2.44, 0, 0xfff2a8, 0xffd04a);
    for (const [x, z] of [[-.31, -.31], [.31, -.31], [-.31, .31], [.31, .31]]) bx(top, .06, .44, .06, x, 2.44, z, C.grey);
    bx(top, .86, .12, .86, 0, 2.72, 0, C.red, null, true); bx(top, .56, .14, .56, 0, 2.85, 0, C.red); bx(top, .18, .16, .18, 0, 2.99, 0, C.grey);
    // 光の帯（夜に まわる。材料は 1つだけ別）
    const beam = new T.Group(); beam.position.set(0, 2.44, 0); top.add(beam);
    const bm = new T.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    for (const s of [-1, 1]) for (const [w, h, L, z] of [[.34, .22, 2.2, 1.3], [.62, .3, 2.6, 3.6]]) { const m = new T.Mesh(BOX, bm); m.scale.set(w, h, L); m.position.z = s * z; m.renderOrder = 5; beam.add(m); }
    lamp.userData.lamp = true;
    g.userData.glows = top.userData.glows; g.userData.stages = [base, frame, top]; g.userData.beam = { g: beam, m: bm };
  },
  // 塩田（2×1・海のそば）：浅い池に 海の水・ひるに しおが たまる
  saltpan(g) {
    bx(g, 1.94, .12, .92, 0, .06, 0, C.wood2, null, true);
    for (const x of [-.47, .47]) { bx(g, .84, .02, .74, x, .125, 0, SEA); bx(g, .84, .005, .74, x, .137, 0, 0xbfeaf8, { transparent: true, opacity: .5 }); }
    bx(g, .06, .15, .88, 0, .075, 0, C.wood);
    const salt = new T.Group(); salt.position.y = .13; g.add(salt);
    for (const [x, z, w, h] of [[-.62, .14, .3, .14], [-.32, -.16, .22, .1], [.36, .12, .26, .12], [.64, -.18, .2, .09]]) { bx(salt, w, h, w * .9, x, h / 2, z, 0xffffff, null, true); bx(salt, w * .6, h * .5, w * .5, x, h, z, 0xf3f7fb); }
    salt.scale.y = .05; g.userData.salt = salt;
    bx(g, .05, .05, .7, .98, .24, -.05, C.wood2).rotation.x = .25; bx(g, .3, .1, .04, .98, .1, .3, C.wood2);
  },
  // 干し台（2×1）：棒に 干物が ならぶ・下に かご
  dryrack(g) {
    for (const x of [-.86, .86]) for (const z of [-.18, .18]) { const m = bx(g, .07, 1.04, .07, x, .5, z * .6, C.wood2, null, true); m.rotation.x = z > 0 ? -.18 : .18; }
    bx(g, 1.84, .05, .05, 0, .98, 0, C.wood, null, true);
    for (let i = 0; i < 5; i++) {
      const x = -.68 + i * .34; bx(g, .012, .1, .012, x, .9, 0, 0xd9c49a);
      bx(g, .14, .3, .035, x, .7, 0, 0xc98a4b, null, true); bx(g, .1, .2, .036, x, .7, 0, 0xe0b07a); bx(g, .12, .08, .03, x, .52, 0, 0xa86a35);
    }
    bx(g, .44, .18, .32, .46, .09, .3, C.wood, null, true); bx(g, .4, .03, .28, .46, .19, .3, 0xffffff);
  },
  // 桟橋（海の上の1マス・前が 沖）：板の道と くい・先に もやい杭
  pier(g) {
    bx(g, .86, .1, 1.3, 0, -.05, .12, C.wood, null, true);
    for (let i = 0; i < 6; i++) bx(g, .87, .012, .03, 0, .002, -.44 + i * .22, C.wood2);
    for (const x of [-.39, .39]) for (const z of [-.2, .66]) bx(g, .1, .74, .1, x, -.42, z, C.wood2, null, true);
    bx(g, .12, .16, .12, .3, .08, .64, C.grey); bx(g, .16, .04, .16, .3, .17, .64, C.grey);
    bx(g, .18, .05, .18, -.28, .025, .5, 0xd9c49a); bx(g, .1, .05, .1, -.28, .06, .5, 0xc4ad80);
  },
  // めずらしい かざり
  float(g) {
    bx(g, .07, .9, .07, 0, .45, -.1, C.wood2, null, true); bx(g, .5, .04, .04, 0, .82, -.1, C.wood2);
    for (const [x, y, c, e] of [[-.18, .62, 0x7fe0c8, 0x3fd0b0], [.18, .58, 0x8fc8ff, 0x4f9fff], [0, .36, 0xb6f0a6, 0x6fd06a]]) {
      glowBox(g, .22, .22, .22, x, y, -.02, c, e); bx(g, .24, .02, .24, x, y + .04, -.02, 0xd9c49a);
    }
  },
  anchor(g) {
    bx(g, .56, .12, .56, 0, .06, 0, C.rock2, null, true);
    const A = 0x3c4654; bx(g, .1, .76, .1, 0, .5, 0, A, null, true); bx(g, .4, .08, .08, 0, .78, 0, A);
    bx(g, .16, .16, .04, 0, .95, 0, A); bx(g, .08, .08, .05, 0, .95, 0, C.rock2);
    bx(g, .56, .08, .1, 0, .18, 0, A); for (const s of [-1, 1]) { bx(g, .08, .2, .1, s * .26, .26, 0, A); bx(g, .12, .06, .1, s * .3, .36, 0, A); }
    bx(g, .04, .5, .04, .14, .5, .07, 0xd9c49a).rotation.z = -.5;
  },
  wheel(g) {
    bx(g, .12, .7, .12, 0, .35, -.05, C.wood2, null, true); bx(g, .36, .1, .3, 0, .05, -.05, C.wood2);
    const s = new T.Group(); s.position.set(0, .74, .04); g.add(s);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, m = bx(s, .16, .05, .05, Math.cos(a) * .24, Math.sin(a) * .24, 0, C.wood); m.rotation.z = a + Math.PI / 2; }
    for (let i = 0; i < 4; i++) { const m = bx(s, .7, .04, .04, 0, 0, 0, C.wood2); m.rotation.z = i * Math.PI / 4; }
    bx(s, .1, .1, .08, 0, 0, .01, C.yellow);
    g.userData.spin = s;
  },
  starstone(g) {
    bx(g, .6, .3, .54, 0, .15, 0, 0x7d8794, null, true); bx(g, .4, .16, .36, -.04, .36, .02, C.rock, null, true);
    const c = 0xfff2a8, e = 0xffd04a;
    glowBox(g, .1, .34, .1, .02, .62, 0, c, e); glowBox(g, .34, .1, .1, .02, .62, 0, c, e); glowBox(g, .08, .08, .08, .02, .62, .06, 0xffffff, 0xfff6c8);
  },
};
