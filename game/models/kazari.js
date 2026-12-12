// 模型：かざり（ベンチ・はた・木の さく・石だたみ・ランタン〔色つきも〕・ゆきだるま 2つ・こおりの ぞう・花だん）。まん中が 0・前が +z
// 動く所：ベンチの すわる所 g.userData.slots と 高さ seatY（sit.js）・はたの 布 g.userData.flag（stage.js が ゆらす）
// 光るのは ランタンだけ（glowBox 1こ）。光の輪の 色は glowBox の userData.halo（mood.js）
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { glowBox } from './glow.js';

const SOIL = 0x6b4226, LEAF = 0x4f9a52, PURPLE = 0x9b5de5, PAVE = 0xd5d9de, PAVE2 = 0xa9b2bc, GAP = 0x8a929b;

// ランタン（色を うけとる）：col＝箱の色・em＝光る色・halo＝光の輪の色（なければ いつもの）
function lamp(g, col = 0xffe7a8, em = 0xffb020, halo) {
  bx(g, .07, 1, .07, 0, .5, 0, C.wood2, null, true); bx(g, .32, .06, .06, .13, .98, 0, C.wood2);
  const m = glowBox(g, .2, .24, .2, .26, .82, 0, col, em); bx(g, .24, .04, .24, .26, .96, 0, C.grey);
  if (halo != null) m.userData.halo = halo;
}

// ゆきだるまの 顔（目・はな）。y＝目の高さ・z＝顔の前
function face(g, y, z, s = 1) {
  for (const k of [-1, 1]) bx(g, .05 * s, .05 * s, .02, k * .06 * s, y, z, C.black);
  bx(g, .05 * s, .05 * s, .14 * s, 0, y - .05 * s, z + .06 * s, C.orange);
}

export const KAZARI = {
  lantern(g) { lamp(g); },
  lantern_r(g) { lamp(g, 0xffc2b8, 0xff3a24, 0xff5a48); },
  lantern_b(g) { lamp(g, 0xc4e2ff, 0x2f86ff, 0x5aa2ff); },
  lantern_g(g) { lamp(g, 0xc8f5c2, 0x2fcf4a, 0x6ee07e); },
  // ベンチ（2×1）：板の すわる所・せもたれ・あし。すわる所は 2人
  bench(g) {
    for (const x of [-.78, .78]) {
      bx(g, .08, .3, .08, x, .15, .1, C.wood2, null, true);              // 前の あし
      bx(g, .08, .78, .08, x, .39, -.24, C.wood2, null, true);            // うしろの あし（せもたれの はしら）
      bx(g, .08, .06, .4, x, .29, -.06, C.wood2);                       // すわる所の ささえ
    }
    for (const z of [-.15, -.03, .09]) bx(g, 1.84, .05, .1, 0, .335, z, C.wood, null, true);   // すわる板
    for (const y of [.52, .68]) bx(g, 1.84, .1, .04, 0, y, -.26, C.wood, null, true);           // せもたれ
    bx(g, 1.7, .03, .06, 0, .745, -.26, 0xffffff);                                               // つもった雪
    g.userData.slots = [[-.45, .02], [.45, .02]]; g.userData.seatY = .29;
  },
  // はた（1×1）：石の 台・はしら・布（3つに 分けて つなぐ・stage.js が ゆらす）
  flag(g) {
    bx(g, .4, .14, .4, -.2, .07, 0, C.rock, null, true); bx(g, .3, .06, .3, -.2, .17, 0, C.rock2);
    bx(g, .06, 1.5, .06, -.2, .9, 0, C.wood2, null, true); bx(g, .1, .1, .1, -.2, 1.68, 0, C.yellow);
    const segs = []; let p = new T.Group(); p.position.set(-.17, 1.36, 0); g.add(p);
    for (let i = 0; i < 3; i++) {
      segs.push(p);
      bx(p, .2, .2, .025, .1, .08, 0, C.blue); bx(p, .2, .14, .025, .1, -.09, 0, C.white);
      if (i === 1) bx(p, .1, .08, .03, .1, .08, 0, C.yellow);              // まん中に 星の しるし
      const n = new T.Group(); n.position.x = .2; p.add(n); p = n;
    }
    g.userData.flag = segs;
  },
  // 木の さく（1×1）：はしら2本・よこ木2本（となりの さくと つながる）
  fence(g) {
    for (const x of [-.25, .25]) { bx(g, .1, .6, .1, x, .3, 0, C.wood2, null, true); bx(g, .12, .04, .12, x, .62, 0, 0xffffff); }
    for (const y of [.22, .44]) bx(g, 1, .07, .05, 0, y, .05, C.wood, null, true);
  },
  // 石だたみ（1×1）：四角い 石を 市松に（となりと つづく）
  paving(g) {
    bx(g, .98, .04, .98, 0, .02, 0, GAP);
    for (const [x, z, c] of [[-.24, -.24, PAVE], [.24, -.24, PAVE2], [-.24, .24, PAVE2], [.24, .24, PAVE]]) bx(g, .44, .02, .44, x, .05, z, c);
  },
  // ぼうしの ゆきだるま：2だん・黒い ぼうし・赤い マフラー
  snowman_hat(g) {
    bx(g, .54, .44, .54, 0, .22, 0, 0xffffff, null, true); bx(g, .4, .36, .4, 0, .62, 0, 0xffffff, null, true);
    face(g, .68, .2);
    for (let i = 0; i < 2; i++) bx(g, .05, .05, .02, 0, .18 + i * .13, .275, C.black);
    bx(g, .44, .08, .44, 0, .46, 0, C.red); bx(g, .12, .24, .04, .12, .34, .23, C.red);         // マフラー
    bx(g, .46, .04, .46, 0, .82, 0, C.black); bx(g, .3, .28, .3, 0, .98, 0, C.black);            // ぼうし
    bx(g, .31, .05, .31, 0, .88, 0, C.red);
  },
  // 大きな ゆきだるま：3だん・木の枝の うで
  snowman_big(g) {
    bx(g, .78, .56, .78, 0, .28, 0, 0xffffff, null, true); bx(g, .6, .46, .6, 0, .79, 0, 0xffffff, null, true);
    bx(g, .44, .36, .44, 0, 1.2, 0, 0xffffff, null, true);
    face(g, 1.26, .23, 1.2);
    for (let i = 0; i < 3; i++) bx(g, .06, .06, .02, 0, .66 + i * .14, .305, C.black);
    for (const s of [-1, 1]) {
      const a = bx(g, .46, .05, .05, s * .48, .95, 0, C.wood2); a.rotation.z = s * .45;
      const b = bx(g, .16, .04, .04, s * .62, 1.1, 0, C.wood2); b.rotation.z = s * 1.2;
    }
  },
  // こおりの ぞう：ペンギンの形（水色〜白の 氷・とうめいに しない）
  icestatue(g) {
    bx(g, .78, .16, .78, 0, .08, 0, C.snow3, null, true); bx(g, .66, .06, .66, 0, .19, 0, C.ice2);
    bx(g, .5, .5, .42, 0, .47, 0, C.ice, null, true); bx(g, .36, .38, .04, 0, .44, .21, C.iceHi);
    bx(g, .4, .32, .36, 0, .86, 0, C.ice2, null, true); bx(g, .26, .14, .03, 0, .86, .18, C.iceHi);
    bx(g, .12, .06, .12, 0, .82, .22, 0xbfeaf8);
    for (const s of [-1, 1]) {
      bx(g, .05, .05, .02, s * .08, .92, .185, 0x5fb3d9);
      const w = bx(g, .06, .32, .22, s * .27, .5, 0, C.ice2); w.rotation.z = s * .25;
      bx(g, .14, .05, .18, s * .11, .245, .06, 0xbfeaf8);
    }
    bx(g, .02, .2, .02, -.12, .6, .215, 0xffffff); bx(g, .02, .12, .02, .16, .9, .185, 0xffffff);   // ひかりの すじ
  },
  // 花だん：木の わくに 土・小さな 花（あか・きいろ・むらさき）
  flowerbed(g) {
    for (const s of [-1, 1]) { bx(g, .9, .18, .08, 0, .09, s * .41, C.wood, null, true); bx(g, .08, .18, .74, s * .41, .09, 0, C.wood, null, true); }
    bx(g, .76, .14, .76, 0, .08, 0, SOIL);
    const F = [C.red, C.yellow, PURPLE];
    [[-.22, -.22], [.05, -.24], [.26, -.12], [-.25, .04], [0, 0], [.24, .14], [-.14, .25], [.12, .26]].forEach(([x, z], i) => {
      bx(g, .03, .14 + (i % 3) * .03, .03, x, .2 + (i % 3) * .015, z, LEAF);
      bx(g, .09, .06, .09, x, .29 + (i % 3) * .03, z, F[i % 3]); bx(g, .04, .03, .04, x, .32 + (i % 3) * .03, z, 0xfff3dc);
      if (i % 2) bx(g, .1, .02, .05, x + .05, .18, z, LEAF);
    });
  },
};
