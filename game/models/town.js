// 模型：島を深くする D（みなとの市場・製材台・燻製小屋・苗木・ベリーの しげみ・クジラ）。まん中が 0・前が +z
// 動く所：製材台の 丸のこ g.userData.saw（works.js）・燻製小屋の えんとつの先 g.userData.chimney（works.js が けむり）
//         苗木の 芽 g.userData.sprout（plant.js が 日ごとに のばす）・クジラ whaleModel の userData（whale.js）
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { glowBox } from './glow.js';
import { item } from './items.js';

// 色は なるべく 今ある物を つかう（色ごとに 描く回数が ふえるため）
const PAVE = 0xc9d1da, PAVE2 = 0xa9b4c0, CANVAS = C.white;
const at = (m, x, y, z, ry = 0, s = 1) => { m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); return m; };

// 市場の 屋台（frame：台と はしら・top：しまの 屋根と 品物）
function stall(frame, top, x, z, col, goods) {
  const f = new T.Group(), t = new T.Group(); f.position.set(x, 0, z); t.position.set(x, 0, z); frame.add(f); top.add(t);
  bx(f, 1.02, .42, .46, 0, .21, .1, C.wood2, null, true); bx(f, 1.08, .05, .52, 0, .445, .1, C.woodL);
  bx(f, 1.02, .03, .02, 0, .3, .335, C.wood);
  for (const sx of [-.5, .5]) for (const [sz, h] of [[-.2, 1.2], [.38, 1.02]]) bx(f, .06, h, .06, sx, h / 2, sz, C.wood2, null, true);
  for (let i = 0; i < 6; i++) { const m = bx(t, .18, .03, .72, -.45 + i * .18, 1.1, .1, i % 2 ? CANVAS : col, null, true); m.rotation.x = .26; }
  for (let i = 0; i < 6; i++) bx(t, .18, .09, .02, -.45 + i * .18, .94, .46, i % 2 ? CANVAS : col);
  goods(t);
}

export const TOWN = {
  // みなとの市場（大工事・3×3）：石だたみ → 屋台の 台と はしら → しまの 屋根・品物・看板・あかり
  market(g) {
    const [base, frame, top] = [0, 1, 2].map(() => { const s = new T.Group(); g.add(s); return s; });
    bx(base, 2.86, .06, 2.86, 0, .03, 0, PAVE2, null, true);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) bx(base, .37, .012, .37, -1.2 + i * .4, .066, -1.2 + j * .4, PAVE);
    for (const [x, z] of [[1.18, 1.18], [-1.2, 1.2]]) { bx(base, .32, .28, .32, x, .2, z, C.wood, null, true); bx(base, .34, .03, .34, x, .35, z, C.woodL); }
    bx(base, .2, .14, .2, 1.2, .42, 1.18, 0xc9a77a);
    // さかなの 屋台（青）・くだものと しおの 屋台（赤）・板と 燻製の 屋台（きいろ）
    stall(frame, top, -.72, .44, C.blue, t => {
      bx(t, .9, .05, .34, 0, .5, .1, C.ice); bx(t, .9, .02, .34, 0, .53, .1, 0xeefcff);
      for (let i = 0; i < 4; i++) t.add(at(item('fish'), -.33 + i * .22, .55, .1 + (i % 2) * .05, .4, .8));
    });
    stall(frame, top, .72, .44, C.red, t => {
      for (const [x, k] of [[-.28, 'berry'], [.02, 'salt'], [.3, 'berry']]) { bx(t, .24, .1, .24, x, .52, .1, C.wood); t.add(at(item(k), x, .56, .1, 0, .9)); }
    });
    stall(frame, top, 0, -.74, C.yellow, t => {
      t.add(at(item('plank'), -.28, .47, .1, .2)); t.add(at(item('smoked'), .05, .47, .12, -.3)); t.add(at(item('himono'), .3, .47, .06, .4));
    });
    // 看板（うしろ）と あかりの ひも
    for (const x of [-1.25, 1.25]) bx(top, .08, 1.55, .08, x, .78, -1.3, C.wood2, null, true);
    bx(top, 1.5, .4, .06, 0, 1.62, -1.3, C.wood, null, true); bx(top, 1.4, .3, .02, 0, 1.62, -1.26, CANVAS);
    bx(top, .5, .14, .02, -.08, 1.62, -1.245, C.fish); bx(top, .14, .14, .02, .24, 1.62, -1.245, C.fish2); bx(top, .04, .04, .025, -.22, 1.64, -1.24, C.black);
    bx(top, 2.5, .015, .015, 0, 1.5, -1.3, 0xfff3dc);
    for (let i = 0; i < 3; i++) glowBox(top, .14, .16, .14, -.8 + i * .8, 1.4, -1.3, 0xffe7a8, 0xffb020);
    g.userData.glows = top.userData.glows; g.userData.stages = [base, frame, top];
  },
  // 製材台（2×1）：台の上に 丸太・まわる 丸のこ・できた板
  sawmill(g) {
    bx(g, 1.7, .08, .62, 0, .4, 0, C.woodL, null, true);
    for (const x of [-.75, .75]) for (const z of [-.24, .24]) bx(g, .08, .4, .08, x, .2, z, C.wood2, null, true);
    bx(g, 1.5, .05, .05, 0, .16, .24, C.wood2);
    bx(g, .86, .24, .24, -.36, .56, 0, C.wood2, null, true); bx(g, .02, .2, .2, .08, .56, 0, C.woodL); bx(g, .02, .2, .2, -.8, .56, 0, C.woodL);
    bx(g, .1, .34, .1, .28, .56, -.24, C.grey);
    const saw = new T.Group(); saw.position.set(.28, .62, 0); g.add(saw);
    bx(saw, .46, .46, .02, 0, 0, 0, PAVE); bx(saw, .2, .2, .03, 0, 0, 0, C.grey);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bx(saw, .06, .06, .02, Math.cos(a) * .25, Math.sin(a) * .25, 0, 0x9aa5b2).rotation.z = a; }
    g.add(at(item('plank'), .62, .44, .05, 0)); g.add(at(item('plank'), .62, .56, .02, .15));
    bx(g, .3, .05, .24, -.3, .025, .38, 0xd9c49a); bx(g, .16, .04, .14, -.26, .06, .36, 0xf0d2a4);
    g.userData.saw = saw;
  },
  // 燻製小屋（1×1）：木の 小屋・石の えんとつ・のきに 燻製
  smokehut(g) {
    bx(g, .86, .1, .86, 0, .05, 0, C.rock2, null, true);
    bx(g, .76, .62, .7, 0, .41, -.02, C.wood2, null, true);
    for (let i = 0; i < 4; i++) bx(g, .77, .02, .71, 0, .2 + i * .15, -.02, C.wood);
    for (const s of [-1, 1]) { const r = bx(g, .5, .06, .9, s * .22, .86, 0, 0x6b3518, null, true); r.rotation.z = s * -.55; }
    bx(g, .1, .1, .92, 0, .98, 0, 0x4a3020);
    bx(g, .26, .4, .02, -.14, .32, .34, 0x4a3020); bx(g, .04, .04, .02, -.05, .32, .355, C.yellow);
    bx(g, .2, .5, .2, .24, 1.0, -.2, C.rock, null, true); bx(g, .24, .06, .24, .24, 1.27, -.2, C.rock2);
    bx(g, .5, .03, .03, .2, .74, .4, C.wood2);
    for (const x of [.06, .32]) g.add(at(item('smoked'), x, .55, .41, Math.PI / 2, .8));
    g.userData.chimney = new T.Vector3(.24, 1.35, -.2);
  },
  // 苗木（1×1）：土の 小山に 小さな 木（日ごとに のびる）
  sapling(g) {
    bx(g, .62, .08, .62, 0, .04, 0, 0xa86a35, null, true); bx(g, .46, .04, .46, 0, .09, 0, C.wood2);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; bx(g, .1, .07, .1, Math.cos(a) * .34, .05, Math.sin(a) * .34, i % 2 ? C.rock : 0xa9b4c0); }
    const s = new T.Group(); s.position.y = .1; g.add(s);
    bx(s, .05, .28, .05, 0, .14, 0, C.wood2, null, true);
    bx(s, .26, .12, .26, 0, .28, 0, C.pine, null, true); bx(s, .17, .1, .17, 0, .38, 0, C.pine2); bx(s, .1, .07, .1, 0, .46, 0, C.pine);
    bx(s, .12, .03, .12, -.02, .43, -.02, C.snow);
    s.scale.setScalar(.7); g.userData.sprout = s;
  },
};

// ベリーの しげみ（森の土地・ほれる物）：みどりの かたまりに 雪と 赤い実
export function berryNode(rnd) {
  const g = new T.Group();
  for (const [w, h, x, z, c] of [[.62, .3, 0, 0, C.pine], [.4, .26, -.16, .12, C.pine2], [.38, .24, .18, -.1, C.pine2], [.36, .2, 0, .02, C.pine]]) bx(g, w, h, w * .9, x, h / 2 + (c === C.pine && w < .4 ? .2 : 0), z, c, null, true);
  bx(g, .42, .05, .36, -.04, .43, -.04, C.snow); bx(g, .2, .04, .18, .16, .32, .14, C.snow2);
  for (let i = 0; i < 9; i++) {
    const a = rnd() * Math.PI * 2, r = .2 + rnd() * .12, y = .1 + rnd() * .3, c = i % 2 ? 0xd23a5c : 0xa82a6e;
    bx(g, .08, .08, .08, Math.cos(a) * r, y, Math.sin(a) * r, c);
  }
  return g;
}

// クジラ（沖を 通る）：体は 半分 海の中。尾びれ tail・しおふき spout（whale.js が 動かす）。頭が +x
export function whaleModel() {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const D = 0x2c4f73, D2 = 0x3c4654, L = C.body2;
  bx(body, 2.4, .56, 1.0, 0, -.32, 0, D, null, true); bx(body, 1.9, .26, .9, .15, -.66, 0, L);
  bx(body, .9, .48, .94, 1.5, -.36, 0, D, null, true); bx(body, .5, .3, .84, 2.06, -.42, 0, D);
  bx(body, .7, .12, .7, 1.4, -.02, 0, D2); bx(body, .3, .14, .18, -.4, .02, 0, D2);
  for (const s of [-1, 1]) { bx(body, .07, .07, .02, 1.82, -.36, s * .48, C.black); bx(body, .5, .06, .3, .9, -.56, s * .56, D2).rotation.y = s * .4; }
  for (let i = 0; i < 4; i++) bx(body, .5, .02, .02, 1.7 - i * .02, -.58 - i * .04, .47, L);
  const tail = new T.Group(); tail.position.set(-1.25, -.3, 0); body.add(tail);
  bx(tail, .7, .34, .5, -.3, 0, 0, D); bx(tail, .34, .07, 1.2, -.72, .02, 0, D2, null, true); bx(tail, .2, .07, .3, -.86, .02, .5, D2); bx(tail, .2, .07, .3, -.86, .02, -.5, D2);
  const spout = new T.Group(); spout.position.set(1.4, 0, 0); g.add(spout);
  for (const [w, y, x] of [[.14, .16, 0], [.2, .4, .02], [.3, .64, -.04], [.38, .82, .06], [.2, .96, .16], [.2, .94, -.2]]) bx(spout, w, .24, w, x, y, 0, y > .7 ? 0xf3fbff : 0xffffff);
  spout.scale.set(.6, .01, .6);
  g.userData.body = body; g.userData.tail = tail; g.userData.spout = spout;
  return g;
}
