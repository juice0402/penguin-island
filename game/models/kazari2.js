// 模型：かざり その2（12/15・12こ）。まん中が 0・前が +z。pc＝えらんだ 色（data/paint.js・paint の ある物だけ）
// 動く所：ブランコの なわ userData.swings（x で ゆれる）・シーソーの 板 userData.saw（z で かたむく）・ぼうえんきょうの つつ userData.tube（play2.js が 動かす）
// すわる所：slots [x, z, 向き]・seatY（ピクニック テーブルは sit.js）
// 光るのは 街灯だけ（glowBox 1こ）
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { glowBox } from './glow.js';
import { tint } from '../data/paint.js';

const IRON = 0x3b4352, IRON2 = 0x2c323d, BRASS = 0xc9a44a, LEAFD = 0x3f7f4a, LEAFL = 0x56a15c, ROPE = 0xd9d2c4, SNOW = 0xffffff;

export const KAZARI2 = {
  // 雪玉の山（1×1）：雪の 山と 雪玉・バケツ（なかまが 雪玉を なげあう）
  snowpile(g) {
    bx(g, .86, .1, .8, 0, .05, 0, C.snow3, null, true);
    bx(g, .66, .16, .6, -.04, .18, -.04, SNOW, null, true);
    bx(g, .42, .14, .38, -.06, .33, -.06, SNOW, null, true);
    for (const [x, y, z, s] of [[.28, .18, .26, .16], [.08, .17, .32, .14], [.32, .165, .02, .13], [-.28, .16, .3, .12], [-.04, .475, -.06, .15], [.1, .46, -.16, .12]]) bx(g, s, s, s, x, y, z, SNOW, null, true);
    bx(g, .2, .18, .2, -.3, .19, .22, C.blue, null, true); bx(g, .22, .03, .22, -.3, .295, .22, 0x2e6aa0); bx(g, .14, .02, .14, -.3, .3, .22, SNOW);
  },
  // 雪の しげみ（1×1・ならべて 置ける）：みどりの しげみに 雪・赤い 実
  shrub(g) {
    bx(g, .86, .34, .74, 0, .17, 0, LEAFD, null, true);
    bx(g, .68, .2, .58, .02, .42, -.02, LEAFL, null, true);
    bx(g, .6, .06, .5, .02, .545, -.02, SNOW);
    for (const [x, z] of [[-.34, .28], [.32, .3], [-.36, -.28]]) bx(g, .16, .04, .14, x, .36, z, SNOW);
    for (const [x, y] of [[-.22, .22], [.05, .27], [.26, .16]]) bx(g, .06, .06, .03, x, y, .38, C.red);
  },
  // 木の かんばん（1×1）：板と 矢じるし（字の かわりに すじ）
  sign(g) {
    bx(g, .08, .96, .08, 0, .48, -.04, C.wood2, null, true);
    bx(g, .66, .32, .06, 0, .74, .02, C.wood, null, true); bx(g, .7, .04, .1, 0, .92, .02, SNOW);
    for (const [w, y] of [[.42, .8], [.3, .7]]) bx(g, w, .035, .01, -.04, y, .055, 0x5a3a20);
    bx(g, .44, .14, .05, .04, .38, .02, C.woodL, null, true);
    const t = bx(g, .12, .12, .05, .28, .38, .02, C.woodL); t.rotation.z = Math.PI / 4;
  },
  // ブランコ（2×1）：A の 形の はしら・なわ・板。すわる所は 2人
  swing(g, pc) {
    for (const s of [-1, 1]) for (const k of [-1, 1]) { const l = bx(g, .08, 1.34, .08, s * .9, .64, k * .135, pc, null, true); l.rotation.x = -k * .2; }
    bx(g, 1.96, .09, .09, 0, 1.3, 0, pc, null, true); bx(g, 1.96, .03, .1, 0, 1.36, 0, SNOW);
    const sw = [];
    for (const x of [-.42, .42]) {
      const p = new T.Group(); p.position.set(x, 1.26, 0); g.add(p);
      for (const k of [-1, 1]) bx(p, .025, .84, .025, k * .15, -.42, 0, ROPE);
      bx(p, .38, .05, .2, 0, -.86, 0, C.wood, null, true);
      sw.push(p);
    }
    Object.assign(g.userData, { swings: sw, slots: [[-.42, 0], [.42, 0]], pivY: 1.26, rope: .835 });
  },
  // 街灯（1×1）：鉄の はしらと ガラス（えらんだ 色で 光る）
  streetlamp(g, pc) {
    bx(g, .3, .1, .3, 0, .05, 0, IRON2, null, true); bx(g, .18, .1, .18, 0, .15, 0, IRON);
    bx(g, .08, 1.5, .08, 0, .85, 0, IRON, null, true); bx(g, .16, .05, .16, 0, 1.58, 0, IRON);
    const m = glowBox(g, .26, .3, .26, 0, 1.76, 0, tint(pc, .6), pc); m.userData.halo = tint(pc, .25);
    bx(g, .36, .06, .36, 0, 1.94, 0, IRON); bx(g, .22, .06, .22, 0, 2, 0, IRON); bx(g, .06, .08, .06, 0, 2.07, 0, IRON);
    bx(g, .34, .03, .34, 0, 1.985, 0, SNOW);
  },
  // 石づみ（1×1）：小さく なっていく 石・てっぺんに 雪
  cairn(g) {
    bx(g, .58, .16, .5, 0, .08, 0, C.rock, null, true);
    bx(g, .46, .15, .4, .03, .235, -.02, C.rock2, null, true).rotation.y = .25;
    bx(g, .34, .14, .3, -.02, .38, .01, C.rock, null, true).rotation.y = -.2;
    bx(g, .22, .12, .2, .02, .51, 0, C.rock2, null, true).rotation.y = .4;
    bx(g, .16, .04, .14, .02, .59, 0, SNOW).rotation.y = .4;
    for (const [x, z, s] of [[.34, .26, .12], [-.32, .28, .1], [.3, -.3, .09]]) bx(g, s, s * .7, s, x, s * .35, z, C.rock2);
  },
  // シーソー（2×1）：まん中の 台と 板（両はしに すわる所と とって）
  seesaw(g, pc) {
    bx(g, .34, .2, .34, 0, .1, 0, C.wood2, null, true); bx(g, .2, .14, .26, 0, .25, 0, IRON);
    const p = new T.Group(); p.position.y = .34; g.add(p);
    bx(p, 1.9, .06, .24, 0, 0, 0, pc, null, true);
    for (const s of [-1, 1]) {
      bx(p, .26, .05, .28, s * .8, .055, 0, C.wood);
      for (const z of [-.08, .08]) bx(p, .05, .2, .05, s * .58, .13, z, IRON);
      bx(p, .05, .05, .22, s * .58, .23, 0, IRON);
    }
    Object.assign(g.userData, { saw: p, slots: [[-.8, 0, Math.PI / 2], [.8, 0, -Math.PI / 2]], pivY: .34 });
  },
  // ピクニック テーブル（2×1）：市松の テーブルクロス・こしかけ 2つ・バスケット。すわる所は 4人（テーブルの ほうを 向く）
  picnic(g, pc) {
    for (const x of [-.72, .72]) { bx(g, .08, .46, .08, x, .23, 0, C.wood2, null, true); bx(g, .08, .06, .9, x, .26, 0, C.wood2); }
    bx(g, 1.7, .06, .52, 0, .49, 0, C.wood, null, true);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) bx(g, .2, .015, .16, -.7 + i * .2, .528, -.16 + j * .16, (i + j) % 2 ? pc : SNOW);
    for (const z of [-.38, .38]) { bx(g, 1.7, .05, .2, 0, .3, z, C.wood, null, true); for (const x of [-.6, .6]) bx(g, .06, .28, .06, x, .14, z, C.wood2); }
    bx(g, .26, .14, .18, .32, .6, 0, C.woodL, null, true); bx(g, .28, .03, .2, .32, .68, 0, 0xc98a4b);
    for (const x of [.21, .43]) bx(g, .03, .12, .03, x, .74, 0, 0xc98a4b);
    bx(g, .25, .03, .03, .32, .8, 0, 0xc98a4b);
    bx(g, .22, .02, .22, -.35, .545, .02, SNOW); bx(g, .14, .04, .06, -.35, .57, .02, C.fish);
    Object.assign(g.userData, { slots: [[-.42, .4, Math.PI], [.42, .4, Math.PI], [-.42, -.4, 0], [.42, -.4, 0]], seatY: .255 });
  },
  // こおりの 池（2×2）：まわりに 雪・つるつるの 氷（なかまが すべって あそぶ）
  pond(g) {
    bx(g, 1.96, .08, 1.96, 0, .04, 0, C.snow3, null, true);
    bx(g, 1.7, .025, 1.7, 0, .085, 0, 0x9fd3ea); bx(g, 1.58, .03, 1.58, 0, .095, 0, 0xc4eaf8);
    for (const [x, z, w] of [[-.3, -.2, .5], [.25, .3, .4], [.35, -.45, .3]]) bx(g, w, .01, .04, x, .112, z, SNOW).rotation.y = .5;
    for (const [x, z, s] of [[-.86, -.86, .28], [.88, -.8, .22], [-.84, .86, .2], [.86, .86, .3], [0, -.9, .16]]) bx(g, s, s * .6, s, x, .08 + s * .3, z, SNOW, null, true);
    g.userData.rink = { r: .5, y: .11 };
  },
  // パラソル（1×1）：しまもようの かさと デッキチェア
  parasol(g, pc) {
    bx(g, .24, .06, .24, -.2, .03, -.2, C.snow3); bx(g, .05, 1.3, .05, -.2, .68, -.2, 0xf4f4f4, null, true);
    [[1, pc], [.8, SNOW], [.56, pc], [.3, SNOW]].forEach(([s, c], i) => bx(g, s, .07, s, -.1, 1.26 + i * .065, -.1, c, null, i === 0));
    bx(g, .06, .08, .06, -.1, 1.56, -.1, pc);
    const ch = new T.Group(); ch.position.set(.16, 0, .14); ch.rotation.y = -.35; g.add(ch);
    for (const [x, z] of [[-.15, -.18], [.15, -.18], [-.15, .2], [.15, .2]]) bx(ch, .04, .14, .04, x, .07, z, C.wood2);
    bx(ch, .34, .04, .46, 0, .16, 0, pc, null, true); bx(ch, .34, .042, .06, 0, .161, .08, SNOW);
    bx(ch, .34, .04, .3, 0, .27, -.28, pc, null, true).rotation.x = .9;
  },
  // ぼうえんきょう（1×1）：三きゃくと 真ちゅうの つつ（右を むく・左から なかまが のぞく）
  telescope(g) {
    for (const a of [0, 2.1, 4.2]) { const l = bx(g, .04, .76, .04, Math.sin(a) * .12, .36, Math.cos(a) * .12 - .05, C.wood2, null, true); l.rotation.set(-Math.cos(a) * .32, 0, Math.sin(a) * .32); }
    bx(g, .14, .1, .14, 0, .74, -.05, IRON);
    const t = new T.Group(); t.position.set(0, .82, -.05); t.rotation.order = 'YXZ'; t.rotation.set(-.3, Math.PI / 2, 0); g.add(t);   // 右（+x）を むいて すこし 上へ
    bx(t, .14, .14, .62, 0, 0, .12, BRASS, null, true);
    bx(t, .18, .18, .08, 0, 0, .43, IRON); bx(t, .13, .13, .02, 0, 0, .475, 0x9fd8f5);
    bx(t, .1, .1, .14, 0, 0, -.24, IRON);
    for (const z of [0, .25]) bx(t, .152, .152, .03, 0, 0, z, IRON);
    Object.assign(g.userData, { tube: t, tubeY: Math.PI / 2, eye: [-.42, -.05, Math.PI / 2] });
  },
  // ポスト（1×1）：はしらの 上の 箱・まるい やね・入れ口と きいろの はた
  post(g, pc) {
    bx(g, .26, .06, .26, 0, .03, 0, C.rock2); bx(g, .08, .62, .08, 0, .34, 0, C.wood2, null, true);
    bx(g, .36, .3, .48, 0, .78, .04, pc, null, true);
    bx(g, .36, .06, .42, 0, .96, .04, pc); bx(g, .28, .05, .36, 0, 1.01, .04, pc); bx(g, .3, .03, .38, 0, 1.045, .04, SNOW);
    bx(g, .22, .03, .02, 0, .86, .285, 0x2a2f38);
    bx(g, .03, .22, .03, .2, .9, -.06, C.yellow); bx(g, .03, .08, .12, .2, .97, 0, C.yellow);
  },
};
