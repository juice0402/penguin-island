// 模型：ペンギン（kind：player＝リーダー・helper＝なかま・frozen＝氷の中）
import { T, bx } from '../../engine/core.js';
import { C } from '../data/colors.js';

export function peng(kind) {
  const root = new T.Group(), piv = new T.Group(); root.add(piv);
  const P = { root, piv };
  P.fl = new T.Group(); P.fl.position.set(-.11, 0, .05); root.add(P.fl); bx(P.fl, .14, .06, .18, 0, .03, .02, C.orange);
  P.fr = new T.Group(); P.fr.position.set(.11, 0, .05); root.add(P.fr); bx(P.fr, .14, .06, .18, 0, .03, .02, C.orange);
  bx(piv, .46, .44, .4, 0, .29, 0, C.black, null, true);
  bx(piv, .34, .34, .05, 0, .27, .2, C.white);
  bx(piv, .4, .3, .36, 0, .64, 0, C.black, null, true);
  bx(piv, .3, .15, .04, 0, .61, .18, C.white);
  for (const s of [-1, 1]) {
    bx(piv, .06, .07, .02, s * .08, .645, .205, C.black);
    bx(piv, .025, .025, .01, s * .08 + .015, .665, .217, 0xffffff);
    bx(piv, .05, .03, .01, s * .125, .585, .203, C.pink);
  }
  bx(piv, .12, .07, .1, 0, .575, .24, C.orange);
  P.al = new T.Group(); P.al.position.set(-.245, .46, 0); piv.add(P.al); bx(P.al, .06, .3, .22, 0, -.15, 0, C.black);
  P.ar = new T.Group(); P.ar.position.set(.245, .46, 0); piv.add(P.ar); bx(P.ar, .06, .3, .22, 0, -.15, 0, C.black);
  P.hat = new T.Group(); piv.add(P.hat);
  P.stack = new T.Group(); P.stack.position.y = .9; piv.add(P.stack);
  // 道具（右のつばさに持つ）
  const tl = P.tools = {};
  tl.ice = new T.Group(); bx(tl.ice, .04, .04, .34, 0, 0, .14, C.wood2); bx(tl.ice, .05, .22, .06, 0, 0, .3, 0x9aa5b1);
  tl.fish = new T.Group(); bx(tl.fish, .03, .03, .7, 0, 0, .32, C.wood); bx(tl.fish, .05, .05, .05, 0, 0, .68, C.red); tl.fish.rotation.x = -.5;
  tl.cook = new T.Group(); bx(tl.cook, .03, .03, .28, 0, 0, .12, 0xb8c2cc); bx(tl.cook, .11, .06, .11, 0, -.02, .28, 0xb8c2cc);
  for (const k in tl) { tl[k].position.set(0, -.27, .04); tl[k].visible = false; P.ar.add(tl[k]); }
  if (kind === 'player') { bx(piv, .5, .08, .44, 0, .475, 0, C.red); bx(piv, .1, .2, .05, .15, .37, -.22, C.red); }
  if (kind === 'frozen') { P.root.scale.setScalar(.62); P.al.rotation.z = -2.3; P.ar.rotation.z = 2.3; }
  return P;
}

// 係の見た目（帽子と道具）
export function setRoleLook(P, r) {
  P.hat.clear();
  if (r === 'fish') { bx(P.hat, .42, .08, .38, 0, .82, 0, C.blue); bx(P.hat, .3, .03, .14, 0, .79, .23, C.blue); }
  else if (r === 'ice') { bx(P.hat, .44, .13, .4, 0, .84, 0, C.yellow); bx(P.hat, .08, .07, .03, 0, .82, .21, 0xfff7c2); }
  else if (r === 'cook') { bx(P.hat, .4, .08, .36, 0, .82, 0, 0xffffff); bx(P.hat, .34, .2, .3, 0, .96, 0, 0xffffff); }
  for (const k in P.tools) P.tools[k].visible = (k === r);
  P.stack.position.y = r === 'cook' ? 1.1 : r ? .96 : .9;
}
