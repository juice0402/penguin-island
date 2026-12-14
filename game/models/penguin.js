// 模型：ペンギン（kind：player＝リーダー・helper＝なかま・frozen＝氷の中）
// 頭は P.head（首でまわる）・目は P.eyes（まばたき）・つばさは P.al / P.ar・足は P.fl / P.fr
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';
import { tone } from '../data/wear.js';

export function peng(kind) {
  const root = new T.Group(), piv = new T.Group(); root.add(piv);
  const P = { root, piv };
  P.fl = new T.Group(); P.fl.position.set(-.11, 0, .05); root.add(P.fl); bx(P.fl, .14, .06, .18, 0, .03, .02, C.orange);
  P.fr = new T.Group(); P.fr.position.set(.11, 0, .05); root.add(P.fr); bx(P.fr, .14, .06, .18, 0, .03, .02, C.orange);
  bx(piv, .46, .44, .4, 0, .29, 0, C.black, null, true);
  bx(piv, .34, .34, .05, 0, .27, .2, C.white);
  // 頭（首 y .49 でまわる）
  const H = P.head = new T.Group(); H.position.y = .49; piv.add(H);
  bx(H, .4, .3, .36, 0, .15, 0, C.black, null, true);
  bx(H, .3, .15, .04, 0, .12, .18, C.white);
  // 表情の 部品（12/14・game/face.js が 動かす）：目 P.eyes（中の 箱 P.eyeBox）・にっこり P.smile・ハートの目 P.hearts・なみだ P.tears・ほっぺ P.cheeks・下の くちばし P.jaw
  P.eyes = []; P.eyeBox = []; P.smile = []; P.hearts = []; P.tears = []; P.cheeks = [];
  for (const s of [-1, 1]) {
    const eye = new T.Group(); eye.position.set(s * .08, .155, .205); H.add(eye); P.eyes.push(eye);
    P.eyeBox.push([bx(eye, .06, .07, .02, 0, 0, 0, C.black), bx(eye, .025, .025, .01, .015, .02, .012, 0xffffff)]);
    P.cheeks.push(bx(H, .05, .03, .01, s * .125, .095, .203, C.pink));
    const sm = new T.Group(); sm.position.set(s * .08, .15, .207); sm.visible = false; H.add(sm); P.smile.push(sm);   // ^ ^
    bx(sm, .042, .017, .012, -.015, 0, 0, C.black).rotation.z = .62; bx(sm, .042, .017, .012, .015, 0, 0, C.black).rotation.z = -.62;
    const ht = new T.Group(); ht.position.set(s * .08, .155, .208); ht.visible = false; H.add(ht); P.hearts.push(ht);   // ハートの目
    bx(ht, .028, .028, .012, -.014, .008, 0, 0xff4f86); bx(ht, .028, .028, .012, .014, .008, 0, 0xff4f86); bx(ht, .034, .034, .012, 0, -.008, 0, 0xff4f86).rotation.z = .785;
    const tr = bx(H, .022, .034, .012, s * .1, .1, .212, 0x6fc2ff); tr.visible = false; P.tears.push(tr);           // なみだ
  }
  P.beak = bx(H, .12, .04, .1, 0, .1, .24, C.orange);                                   // 上の くちばし
  P.jaw = new T.Group(); P.jaw.position.set(0, .08, .19); H.add(P.jaw);                  // 下の くちばし（ひらく）
  bx(P.jaw, .11, .035, .09, 0, -.0175, .05, C.orange); bx(P.jaw, .07, .012, .06, 0, .003, .045, 0xc94a5c);
  P.al = new T.Group(); P.al.position.set(-.245, .46, 0); piv.add(P.al); bx(P.al, .06, .3, .22, 0, -.15, 0, C.black);
  P.ar = new T.Group(); P.ar.position.set(.245, .46, 0); piv.add(P.ar); bx(P.ar, .06, .3, .22, 0, -.15, 0, C.black);
  P.hat = new T.Group(); H.add(P.hat);
  // きせかえ（12/15・data/wear.js）：頭と 目もとは 頭の 中・首は 体の 中
  P.wear = { head: new T.Group(), eye: new T.Group(), neck: new T.Group() }; H.add(P.wear.head, P.wear.eye); piv.add(P.wear.neck);
  P.stack = new T.Group(); P.stack.position.y = .9; piv.add(P.stack);
  // 道具（右のつばさに持つ）
  const tl = P.tools = {};
  tl.ice = new T.Group(); bx(tl.ice, .04, .04, .34, 0, 0, .14, C.wood2); bx(tl.ice, .05, .22, .06, 0, 0, .3, C.woodL);      // 木のピッケル
  tl.spick = new T.Group(); bx(tl.spick, .04, .04, .34, 0, 0, .14, C.wood2); bx(tl.spick, .06, .24, .07, 0, 0, .3, 0x9aa5b1); // 石のピッケル
  tl.axe = new T.Group(); bx(tl.axe, .04, .04, .36, 0, 0, .14, C.wood2); bx(tl.axe, .05, .16, .11, 0, .05, .29, 0x9aa5b1);     // おの
  tl.fish = new T.Group(); bx(tl.fish, .03, .03, .7, 0, 0, .32, C.wood); bx(tl.fish, .05, .05, .05, 0, 0, .68, C.red); tl.fish.rotation.x = -.5;
  tl.orod = new T.Group(); bx(tl.orod, .04, .04, .95, 0, 0, .44, C.wood2); bx(tl.orod, .08, .08, .06, 0, -.05, .08, C.grey); bx(tl.orod, .05, .05, .05, 0, 0, .93, C.yellow); tl.orod.rotation.x = -.7;   // 沖づりの竿
  tl.tamo = new T.Group(); bx(tl.tamo, .03, .03, .42, 0, 0, .18, C.wood); for (const [w, d, x, z] of [[.24, .03, 0, .38], [.24, .03, 0, .6], [.03, .24, -.12, .49], [.03, .24, .12, .49]]) bx(tl.tamo, w, .03, d, x, 0, z, C.wood2); bx(tl.tamo, .2, .02, .2, 0, -.05, .49, 0xe9f1f5);   // たも網
  tl.oke = new T.Group(); bx(tl.oke, .03, .03, .2, 0, 0, .08, C.wood2); bx(tl.oke, .2, .14, .2, 0, -.02, .24, C.woodL); bx(tl.oke, .16, .02, .16, 0, .05, .24, 0x9fe3f7);   // おけ
  tl.cook = new T.Group(); bx(tl.cook, .03, .03, .28, 0, 0, .12, 0xb8c2cc); bx(tl.cook, .11, .06, .11, 0, -.02, .28, 0xb8c2cc);
  tl.build = new T.Group(); bx(tl.build, .04, .04, .3, 0, 0, .12, C.wood); bx(tl.build, .07, .12, .1, 0, 0, .28, 0x6f7a86);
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
