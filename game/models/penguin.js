// 模型：ペンギン（kind：player＝リーダー・helper＝なかま・frozen＝氷の中）
// 頭は P.head（首でまわる）・目は P.eyes（まばたき）・つばさは P.al / P.ar・足は P.fl / P.fr
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { tone } from '../data/wear.js';
import { lookCols } from '../data/persona.js';

// lk：なかまの 見た目（data/persona.js の 番号の ならび）。ないときは リーダーと 同じ（くろ・まんまるの 目・まゆげ なし）
export function peng(kind, lk) {
  const root = new T.Group(), piv = new T.Group(); root.add(piv);
  const P = { root, piv }, L = lk ? lookCols(lk) : null, BK = L?.body ?? C.black, WH = L?.belly ?? C.white, OR = L?.beak ?? C.orange, EY = L?.eye || { w: .06, h: .07, t: 0 };
  P.fl = new T.Group(); P.fl.position.set(-.11, 0, .05); root.add(P.fl); bx(P.fl, .14, .06, .18, 0, .03, .02, OR);
  P.fr = new T.Group(); P.fr.position.set(.11, 0, .05); root.add(P.fr); bx(P.fr, .14, .06, .18, 0, .03, .02, OR);
  bx(piv, .46, .44, .4, 0, .29, 0, BK, null, true);
  bx(piv, .34, .34, .05, 0, .27, .2, WH);
  // 頭（首 y .49 でまわる）
  const H = P.head = new T.Group(); H.position.y = .49; piv.add(H);
  bx(H, .4, .3, .36, 0, .15, 0, BK, null, true);
  bx(H, .3, .15, .04, 0, .12, .18, WH);
  // 表情の 部品（12/14・game/face.js が 動かす）：目 P.eyes（中の 箱 P.eyeBox）・にっこり P.smile・ハートの目 P.hearts・なみだ P.tears・ほっぺ P.cheeks・下の くちばし P.jaw
  // まゆげ P.brows（12/15・なかまの 見た目）・目の もとの かたむき P.eyeT と まゆげの P.browT（face.js が 表情に たす）
  P.eyes = []; P.eyeBox = []; P.smile = []; P.hearts = []; P.tears = []; P.cheeks = []; P.brows = []; P.eyeT = EY.t; P.browT = L?.brow?.t || 0;
  for (const s of [-1, 1]) {
    const eye = new T.Group(); eye.position.set(s * .08, .155, .205); eye.rotation.z = s * EY.t; H.add(eye); P.eyes.push(eye);
    const hl = EY.w * .42, box = [bx(eye, EY.w, EY.h, .02, 0, 0, 0, C.black), bx(eye, hl, hl, .01, EY.w * .25, EY.h * .29, .012, 0xffffff)];
    if (EY.two) box.push(bx(eye, hl * .5, hl * .5, .01, -EY.w * .22, -EY.h * .22, .012, 0xffffff));   // きらきら：小さな 光を もう1つ
    P.eyeBox.push(box);
    P.cheeks.push(bx(H, .05, .03, .01, s * .125, .095, .203, L?.cheek ?? C.pink));
    const bw = L?.brow;   // まゆげ（体の 色で しろ か こげ茶）
    if (bw) { const g = new T.Group(); g.position.set(s * (.08 + (bw.x || 0)), .222 + (bw.y || 0), .2); g.rotation.z = s * bw.t; g.userData.y = g.position.y; H.add(g); bx(g, bw.w, bw.h, .014, 0, 0, 0, L.browC); P.brows.push(g); }
    const sm = new T.Group(); sm.position.set(s * .08, .15, .207); sm.visible = false; H.add(sm); P.smile.push(sm);   // ^ ^
    bx(sm, .042, .017, .012, -.015, 0, 0, C.black).rotation.z = .62; bx(sm, .042, .017, .012, .015, 0, 0, C.black).rotation.z = -.62;
    const ht = new T.Group(); ht.position.set(s * .08, .155, .208); ht.visible = false; H.add(ht); P.hearts.push(ht);   // ハートの目
    bx(ht, .028, .028, .012, -.014, .008, 0, 0xff4f86); bx(ht, .028, .028, .012, .014, .008, 0, 0xff4f86); bx(ht, .034, .034, .012, 0, -.008, 0, 0xff4f86).rotation.z = .785;
    const tr = bx(H, .022, .034, .012, s * .1, .1, .212, 0x6fc2ff); tr.visible = false; P.tears.push(tr);           // なみだ
  }
  P.beak = bx(H, .12, .04, .1, 0, .1, .24, OR);                                   // 上の くちばし
  P.jaw = new T.Group(); P.jaw.position.set(0, .08, .19); H.add(P.jaw);                  // 下の くちばし（ひらく）
  bx(P.jaw, .11, .035, .09, 0, -.0175, .05, OR); bx(P.jaw, .07, .012, .06, 0, .003, .045, 0xc94a5c);
  P.al = new T.Group(); P.al.position.set(-.245, .46, 0); piv.add(P.al); bx(P.al, .06, .3, .22, 0, -.15, 0, BK);
  P.ar = new T.Group(); P.ar.position.set(.245, .46, 0); piv.add(P.ar); bx(P.ar, .06, .3, .22, 0, -.15, 0, BK);
  P.hat = new T.Group(); H.add(P.hat);
  // きせかえ（12/15・data/wear.js）：頭と 目もとは 頭の 中・首は 体の 中
  P.wear = { head: new T.Group(), eye: new T.Group(), neck: new T.Group() }; H.add(P.wear.head, P.wear.eye); piv.add(P.wear.neck);
  P.stack = new T.Group(); P.stack.position.y = .9; piv.add(P.stack);
  // 道具（右のつばさに持つ・形は 下の TOOLM）
  const tl = P.tools = {};
  for (const k in TOOLM) tl[k] = toolModel(k);
  for (const k in tl) { tl[k].position.set(0, -.27, .04); tl[k].visible = false; P.ar.add(tl[k]); }
  if (kind === 'player') { P.scarf = new T.Group(); piv.add(P.scarf); bx(P.scarf, .5, .08, .44, 0, .475, 0, C.red); bx(P.scarf, .1, .2, .05, .15, .37, -.22, C.red); }   // リーダーの 赤い マフラー（首の きせかえで かくれる）
  if (kind === 'frozen') { P.root.scale.setScalar(.62); P.al.rotation.z = -2.3; P.ar.rotation.z = 2.3; }
  return P;
}

// 係の見た目（頭の帽子と、持つ道具）
export function setRoleLook(P, r) {
  P.hat.clear();
  if (r === 'fish') { bx(P.hat, .42, .08, .38, 0, .33, 0, C.blue); bx(P.hat, .3, .03, .14, 0, .3, .23, C.blue); }
  else if (r === 'ice') { bx(P.hat, .44, .13, .4, 0, .35, 0, C.yellow); bx(P.hat, .08, .07, .03, 0, .33, .21, 0xfff7c2); }
  else if (r === 'cook') { bx(P.hat, .4, .08, .36, 0, .33, 0, 0xffffff); bx(P.hat, .34, .2, .3, 0, .47, 0, 0xffffff); }
  else if (r === 'craft') { bx(P.hat, .44, .08, .4, 0, .31, 0, C.orange); bx(P.hat, .1, .08, .06, -.1, .29, -.22, C.orange); bx(P.hat, .44, .02, .41, 0, .35, 0, 0xffd36b); }
  else if (r === 'carry') { bx(P.hat, .42, .07, .38, 0, .32, 0, 0x3fae6a); bx(P.hat, .12, .1, .06, 0, .29, -.21, 0x3fae6a); }
  for (const k in P.tools) P.tools[k].visible = false;   // 持つ道具は 毎こま animEnt が決める（作った道具だけ）
  P.role = r; P.hat.visible = !P.headTop;   // 頭の きせかえを 着ていたら 係の ぼうしは かくす
  P.stack.position.y = stackY(P);
}
const stackY = P => P.headTop || (P.role === 'cook' ? 1.1 : P.role ? .96 : .9);   // 頭の 荷物の 高さ

// きせかえ（data/wear.js の 1行・null で ぬぐ）。c：そめた 色（なければ その物の 色）。色の 0・1・2 は その色・こい・うすい
export function setWear(P, slot, w, c) {
  const g = P.wear[slot]; g.clear(); const m0 = c ?? w?.c;
  if (w) for (const [a, b, d, x, y, z, col, rz] of w.box) { const m = bx(g, a, b, d, x, y, z, col === 0 ? m0 : col < 3 ? tone(m0, col) : col); if (rz) m.rotation.z = rz; }
  if (slot === 'neck' && P.scarf) P.scarf.visible = !w;
  if (slot === 'head') { P.headTop = w ? w.top || .96 : 0; P.hat.visible = !w; P.stack.position.y = stackY(P); }
}

// 持つ道具の 形（12/15〜 作業台の 小さな絵 modelicon.js も 使う）
const TOOLM = {
  ice(g) { bx(g, .04, .04, .34, 0, 0, .14, C.wood2); bx(g, .05, .22, .06, 0, 0, .3, C.woodL); },   // 木のピッケル
  spick(g) { bx(g, .04, .04, .34, 0, 0, .14, C.wood2); bx(g, .06, .24, .07, 0, 0, .3, 0x9aa5b1); },   // 石のピッケル
  axe(g) { bx(g, .04, .04, .36, 0, 0, .14, C.wood2); bx(g, .05, .16, .11, 0, .05, .29, 0x9aa5b1); },   // おの
  fish(g) { bx(g, .03, .03, .7, 0, 0, .32, C.wood); bx(g, .05, .05, .05, 0, 0, .68, C.red); g.rotation.x = -.5; },
  orod(g) { bx(g, .04, .04, .95, 0, 0, .44, C.wood2); bx(g, .08, .08, .06, 0, -.05, .08, C.grey); bx(g, .05, .05, .05, 0, 0, .93, C.yellow); g.rotation.x = -.7; },   // 沖づりの竿
  tamo(g) { bx(g, .03, .03, .42, 0, 0, .18, C.wood); for (const [w, d, x, z] of [[.24, .03, 0, .38], [.24, .03, 0, .6], [.03, .24, -.12, .49], [.03, .24, .12, .49]]) bx(g, w, .03, d, x, 0, z, C.wood2); bx(g, .2, .02, .2, 0, -.05, .49, 0xe9f1f5); },   // たも網
  oke(g) { bx(g, .03, .03, .2, 0, 0, .08, C.wood2); bx(g, .2, .14, .2, 0, -.02, .24, C.woodL); bx(g, .16, .02, .16, 0, .05, .24, 0x9fe3f7); },   // おけ
  cook(g) { bx(g, .03, .03, .28, 0, 0, .12, 0xb8c2cc); bx(g, .11, .06, .11, 0, -.02, .28, 0xb8c2cc); },
  build(g) { bx(g, .04, .04, .3, 0, 0, .12, C.wood); bx(g, .07, .12, .1, 0, 0, .28, 0x6f7a86); },
};
export function toolModel(k) { const g = new T.Group(); TOOLM[k](g); return g; }
