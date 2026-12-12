// 模型：島を深くする F（雪まつりの やぐら・名所4つ・氷河のかけらの あおい氷）。まん中が 0・前が +z
// 大工事は userData.stages＝[土台, 骨組み, 完成]。動く所：時計塔の はり userData.hands・星見台の 望遠鏡 userData.scope・やぐらの たいこ userData.drum
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { glowBox } from './glow.js';

const LIT = { emissive: 0xffd36b, emissiveIntensity: .35 };   // ちょうちん（いしの岩の 光る石と 同じ材料＝描く回数が ふえない）
const ICE = { transparent: true, opacity: .8, roughness: .15 };   // 氷の ブロックと 同じ材料
const BLUE = 0x4f8fd0, BLUE2 = 0x9fd4ff, BRICK = 0xb9634a, BRICK2 = 0x9c4f3b, BRASS = 0xd9a441, NAVY = 0x2f4f7a, CLOTH = 0xe8463c;
const parts = g => { const s = [0, 1, 2].map(() => { const p = new T.Group(); g.add(p); return p; }); g.userData.stages = s; return s; };
// ちょうちんを ならべる（a から b へ・n こ）
function lanterns(p, a, b, n) {
  for (let i = 0; i < n; i++) {
    const q = (i + .5) / n, x = a[0] + (b[0] - a[0]) * q, z = a[2] + (b[2] - a[2]) * q, y = a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * .18;
    bx(p, .14, .17, .14, x, y, z, i % 2 ? C.white : CLOTH, LIT); bx(p, .08, .03, .08, x, y + .1, z, C.black);
  }
}

// 氷河のかけらの あおい氷（ほれる物）
export function glacierNode(r) {
  const g = new T.Group(), s = .9 + r() * .06;
  bx(g, .88 * s, .7, .86 * s, 0, .35, 0, BLUE, ICE, true);
  bx(g, .5, .34, .44, -.12, .86, .06, 0x6fb0e8, ICE, true);
  bx(g, .62, .06, .5, -.05, .73, -.08, C.snow); bx(g, .34, .05, .3, -.12, 1.05, .06, C.snow);
  bx(g, .05, .5, .02, .25, .38, .44, BLUE2); bx(g, .03, .3, .02, -.28, .3, .44, 0xdff3ff);
  return g;
}

export const MEISHO = {
  // 雪まつりの やぐら（大工事・3×3）：石の 土台 → 木の 足と ゆか → 紅白の まく・屋根・たいこ・ちょうちん
  yagura(g) {
    const [base, frame, top] = parts(g);
    bx(base, 2.9, .08, 2.9, 0, .04, 0, C.snow2, null, true); bx(base, 2.2, .14, 2.2, 0, .12, 0, C.rock2, null, true);
    for (const s of [-1, 1]) bx(base, .6, .07, .3, 0, .04, s * 1.35, C.rock);
    for (const x of [-.95, .95]) for (const z of [-.95, .95]) bx(frame, .16, 1.5, .16, x, .9, z, C.wood2, null, true);
    for (const y of [.55, 1.05]) { bx(frame, 2.0, .07, .08, 0, y, -.95, C.wood); bx(frame, 2.0, .07, .08, 0, y, .95, C.wood); bx(frame, .08, .07, 2.0, -.95, y, 0, C.wood); bx(frame, .08, .07, 2.0, .95, y, 0, C.wood); }
    bx(frame, 2.25, .1, 2.25, 0, 1.4, 0, C.woodL, null, true);
    for (let i = 0; i < 4; i++) bx(frame, .5, .07, .12, 0, .2 + i * .3, 1.2 - i * .06, C.wood, null, true);   // はしご
    // まわりの 紅白の まく（ゆかの 下）
    for (let i = 0; i < 9; i++) { const c = i % 2 ? C.white : CLOTH, x = -1.0 + i * .25; bx(top, .25, .34, .03, x, 1.2, 1.13, c); bx(top, .25, .34, .03, x, 1.2, -1.13, c); bx(top, .03, .34, .25, 1.13, 1.2, x, c); bx(top, .03, .34, .25, -1.13, 1.2, x, c); }
    // てすり・柱・屋根
    for (const x of [-1.05, 1.05]) for (const z of [-1.05, 1.05]) bx(top, .1, 1.0, .1, x, 1.95, z, C.wood2, null, true);
    bx(top, 2.2, .06, .06, 0, 1.68, 1.05, C.wood); bx(top, 2.2, .06, .06, 0, 1.68, -1.05, C.wood); bx(top, .06, .06, 2.2, 1.05, 1.68, 0, C.wood); bx(top, .06, .06, 2.2, -1.05, 1.68, 0, C.wood);
    for (let i = 0; i < 3; i++) { const s = 1.5 - i * .42; bx(top, s, .12, s, 0, 2.48 + i * .12, 0, i % 2 ? C.white : CLOTH, null, true); }
    bx(top, .3, .18, .3, 0, 2.9, 0, C.yellow); bx(top, 1.1, .04, 1.1, 0, 2.43, 0, C.snow);
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) bx(top, .06, .06, 1.15, x * .6, 2.45, z * .6, C.wood2).rotation.y = Math.atan2(x, z);
    // たいこ（まつりの 間 たたく）
    const drum = new T.Group(); drum.position.set(0, 1.45, 0); top.add(drum);
    bx(drum, .62, .5, .5, 0, .3, 0, 0x9a5a2e, null, true); bx(drum, .64, .52, .04, 0, .3, .26, 0xf3e6cf); bx(drum, .64, .52, .04, 0, .3, -.26, 0xf3e6cf);
    for (const z of [-.2, .2]) bx(drum, .66, .04, .04, 0, .55, z, C.black);
    bx(drum, .5, .1, .4, 0, .02, 0, C.wood2);
    g.userData.drum = drum;
    // ちょうちんの 線（屋根の かどから 土台の かどへ）・大きな ちょうちん（夜に 光る）
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) lanterns(top, [x * .75, 2.4, z * .75], [x * 1.42, .55, z * 1.42], 6);
    for (const x of [-.55, .55]) { bx(top, .05, .2, .05, x, 1.95, 1.18, C.black); glowBox(top, .24, .3, .24, x, 1.72, 1.18, 0xffe1c2, 0xff6a3a); }
    g.userData.glows = top.userData.glows;
  },

  // 氷の大すべり台（名所・3×3）：左の やぐらに はしご → 右へ ながい すべり台（あそび bigslide）
  bigslide(g) {
    const [base, frame, top] = parts(g);
    bx(base, 2.9, .1, 2.9, 0, .05, 0, 0xcfe8f7, null, true); bx(base, 1.2, .04, .8, 1.0, .12, 0, C.snow);
    bx(frame, .9, 1.7, .9, -1.0, .95, 0, BLUE, ICE, true); bx(frame, 1.0, .1, 1.0, -1.0, 1.85, 0, BLUE2, null, true);
    for (let i = 0; i < 6; i++) bx(frame, .06, .06, .5, -1.48, .2 + i * .3, 0, C.wood2);   // はしご
    for (const z of [-.25, .25]) bx(frame, .06, 1.9, .06, -1.49, .95, z, C.wood);
    // すべる道（9まい・だんだん ゆるく）
    const N = 9, X0 = -.55, X1 = 1.45, yAt = q => .14 + 1.72 * Math.pow(1 - q, 1.7);
    for (let i = 0; i < N; i++) {
      const q0 = i / N, q1 = (i + 1) / N, x0 = X0 + (X1 - X0) * q0, x1 = X0 + (X1 - X0) * q1, y0 = yAt(q0), y1 = yAt(q1);
      const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      bx(top, len + .04, .08, .66, mx, my, 0, i % 2 ? BLUE2 : 0xbfe6ff, null, true).rotation.z = ang;
      for (const z of [-.36, .36]) bx(top, len + .04, .16, .06, mx, my + .08, z, BLUE, null, true).rotation.z = ang;
    }
    for (const [x, h] of [[-.2, 1.1], [.4, .55]]) bx(top, .12, h, .12, x, h / 2, -.38, C.ice2, null, true);
    bx(top, .04, .5, .04, -1.3, 2.15, -.3, C.wood2); bx(top, .34, .22, .02, -1.12, 2.28, -.3, CLOTH);
    bx(top, .8, .05, .8, -1.0, 1.93, 0, C.snow);
  },

  // 星見台（名所・3×3）：石の 台 → 塔と かいだん → まるい 屋根と 望遠鏡（あそび stars）
  observatory(g) {
    const [base, frame, top] = parts(g);
    bx(base, 2.8, .12, 2.8, 0, .06, 0, C.rock2, null, true); bx(base, 2.5, .06, 2.5, 0, .15, 0, 0xd7dde6);
    for (let i = 0; i < 4; i++) bx(base, .7, .12, .26, .7, .1 + i * .14, 1.25 - i * .22, C.rock, null, true);   // かいだん
    bx(frame, 1.7, 1.0, 1.7, -.15, .68, -.2, 0xe3e8ef, null, true); bx(frame, 1.8, .1, 1.8, -.15, 1.22, -.2, C.rock2, null, true);
    for (let i = 0; i < 6; i++) bx(frame, .07, .32, .07, -.95 + i * .32, 1.42, .66, C.wood2);
    bx(frame, .42, .52, .04, -.15, .45, .66, NAVY);
    // まるい 屋根（だんだん 小さく）と すきま
    for (let i = 0; i < 4; i++) { const s = 1.3 - i * .28; bx(top, s, .2, s, -.35, 1.4 + i * .2, -.45, i % 2 ? 0x3b5f8f : NAVY, null, true); }
    for (const [x, y, z] of [[-.7, 1.52, .21], [-.1, 1.72, .07], [-.55, 1.92, -.07], [.1, 1.45, .21], [-.35, 2.1, -.2]]) bx(top, .07, .07, .02, x, y, z, 0xfff1a8, LIT);
    bx(top, .22, .62, .52, .02, 1.62, -.45, 0x1b2f4f);
    const scope = new T.Group(); scope.position.set(.42, 1.3, .25); top.add(scope);
    bx(scope, .1, .4, .1, 0, .2, 0, C.black); bx(scope, .34, .04, .34, 0, .02, 0, C.black); const tube = new T.Group(); tube.position.y = .42; tube.rotation.x = -.75; scope.add(tube);
    bx(tube, .2, .2, 1.0, 0, 0, -.15, BRASS, null, true); bx(tube, .26, .26, .1, 0, 0, -.66, 0xb08430); bx(tube, .1, .1, .14, 0, 0, .4, C.black);
    g.userData.scope = scope;
    for (const [x, z] of [[-1.2, 1.2], [1.25, -1.2], [-1.25, -1.1]]) bx(top, .1, .1, .1, x, .25, z, 0xfff1a8, LIT);   // 足もとの 星の石
  },

  // 雪像の庭（名所・3×3）：雪の いけがき → 石の 道 → 雪像（ペンギン・さかな・お城）（あそび admire）
  garden(g) {
    const [base, frame, top] = parts(g);
    bx(base, 2.9, .06, 2.9, 0, .03, 0, C.snow2, null, true);
    for (let i = 0; i < 3; i++) bx(base, .44, .03, .44, 0, .07, .95 - i * .55, 0xc3cbd6);
    const hedge = (x, z, w, d) => { bx(frame, w, .3, d, x, .18, z, C.pine, null, true); bx(frame, w + .02, .07, d + .02, x, .35, z, C.snow); };   // 雪の つもった いけがき
    for (let i = 0; i < 6; i++) { const x = -1.3 + i * .52; hedge(x, -1.3, .44, .3); if (Math.abs(x) > .4) hedge(x, 1.3, .44, .3); }
    for (let i = 1; i < 5; i++) { const z = -1.3 + i * .52; hedge(-1.3, z, .3, .44); hedge(1.3, z, .3, .44); }
    for (const [x, z] of [[-1.3, 1.3], [1.3, 1.3]]) { bx(frame, .05, .7, .05, x, .7, z, C.wood2); bx(frame, .26, .16, .02, x + .14, .96, z, x < 0 ? CLOTH : BLUE); }
    // ペンギンの 雪像（まんなか うしろ・大きい）
    bx(top, .62, .9, .52, 0, .55, -.55, C.white, null, true); bx(top, .5, .4, .46, 0, 1.18, -.55, C.white, null, true);
    bx(top, .14, .08, .14, 0, 1.15, -.27, C.snow3); bx(top, .6, .1, .3, 0, .08, -.4, C.snow3);
    for (const s of [-1, 1]) { bx(top, .1, .5, .2, s * .36, .6, -.55, C.snow3); bx(top, .06, .06, .02, s * .1, 1.26, -.31, 0x5a6f8a); }
    bx(top, .8, .14, .7, 0, .07, -.55, BLUE2, null, true); bx(top, .14, .1, .02, 0, .32, -.27, 0x8fa3b8);
    // さかなの 雪像（左）と お城（右）
    bx(top, .62, .3, .18, -.78, .5, .25, 0xeef4fb, null, true); bx(top, .2, .3, .14, -1.12, .5, .25, 0xeef4fb); bx(top, .4, .14, .3, -.78, .14, .25, BLUE2, null, true);
    for (const [x, z, h] of [[.6, .1, .7], [1.0, .1, .5], [.6, .5, .5], [1.0, .5, .7]]) { bx(top, .24, h, .24, x, h / 2 + .04, z, 0xf4f8fc, null, true); bx(top, .18, .12, .18, x, h + .1, z, BLUE); }
    bx(top, .5, .35, .5, .8, .2, .3, 0xf4f8fc, null, true); bx(top, .14, .2, .02, .8, .16, .56, 0x9fb7cf);
    for (const [x, z] of [[-.5, .85], [.5, .85]]) bx(top, .16, .22, .16, x, .11, z, 0xdff3ff, ICE);
  },

  // 時計塔（名所・3×3）：石の 広場 → レンガの 塔 → 時計・かね・屋根（工房が 少し 早くなる・6・12・18時に かね）
  clocktower(g) {
    const [base, frame, top] = parts(g);
    bx(base, 2.9, .08, 2.9, 0, .04, 0, 0xc9d1da, null, true);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) bx(base, .5, .02, .5, -1.1 + i * .55, .09, -1.1 + j * .55, 0xa9b4c0);
    bx(base, 1.5, .3, 1.5, 0, .2, -.2, C.rock2, null, true);
    bx(frame, 1.1, 2.4, 1.1, 0, 1.5, -.2, BRICK, null, true);
    for (let i = 0; i < 4; i++) bx(frame, 1.14, .06, 1.14, 0, .6 + i * .6, -.2, BRICK2);
    bx(frame, .36, .56, .04, 0, .63, .37, C.wood2);
    // 時計（前）・かね・屋根
    bx(top, .8, .8, .06, 0, 2.25, .38, C.white, null, true); bx(top, .86, .86, .04, 0, 2.25, .36, BRASS);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bx(top, .05, i % 3 ? .04 : .09, .02, Math.sin(a) * .3, 2.25 + Math.cos(a) * .3, .42, C.black).rotation.z = -a; }
    const hands = [.2, .3].map((l, i) => { const h = new T.Group(); h.position.set(0, 2.25, .43 + i * .015); top.add(h); bx(h, .05, l, .02, 0, l / 2, 0, i ? NAVY : C.black); return h; });
    g.userData.hands = hands;
    for (const x of [-.45, .45]) bx(top, .1, .6, .1, x, 3.0, -.2, BRICK2, null, true);
    bx(top, .1, .6, .1, 0, 3.0, -.62, BRICK2); bx(top, .3, .3, .3, 0, 3.05, -.2, C.yellow, null, true); bx(top, .06, .1, .06, 0, 2.86, -.2, BRASS);
    for (let i = 0; i < 4; i++) { const s = 1.3 - i * .3; bx(top, s, .18, s, 0, 3.38 + i * .18, -.2, NAVY, null, true); }
    bx(top, .1, .3, .1, 0, 4.2, -.2, BRASS); bx(top, 1.32, .04, 1.32, 0, 3.47, -.2, C.snow);
    for (const x of [-1.1, 1.1]) { bx(top, .1, .7, .1, x, .35, .95, NAVY); glowBox(top, .2, .2, .2, x, .8, .95, 0xffe7a8, 0xffb020); }
    g.userData.glows = top.userData.glows;
  },
};
