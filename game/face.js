// ペンギンの 表情（12/14 しょーくん「一生 見ていても 飽きない 表情」）
// 部品は models/penguin.js（目 P.eyes・にっこり P.smile・ハートの目 P.hearts・なみだ P.tears・ほっぺ P.cheeks・下の くちばし P.jaw・まゆげ P.brows〔12/15 なかまの 個性〕）
// 表情は e.expr（{ k 種類, t のこりの秒}）。ないときは していることで きまる（autoExpr）。penguins.js の animEnt から 毎こま
import { ctx } from './state.js';

// eye：目の たての 大きさ（1 ふつう）・tilt：目の かたむき（＋ きりっ・－ しょんぼり）・smile：^ ^・heart：ハートの目・spin：目が まわる
// cheek：ほっぺの 大きさ・tear：なみだ・jaw：くちばしの ひらき（数 か 動き laugh・chew・sing・chatter）・big：目を 大きく
const FACES = {
  joy: { smile: 1, jaw: .22 },                 // にこっ
  laugh: { smile: 1, jaw: 'laugh', cheek: 1.3 }, // あはは
  yum: { smile: 1, jaw: 'chew', cheek: 1.2 },  // もぐもぐ おいしい
  bliss: { smile: 1, cheek: 1.7 },             // ぽかぽか しあわせ
  shy: { smile: 1, cheek: 2 },                 // てれっ
  sing: { smile: 1, jaw: 'sing' },             // うたう
  wow: { big: 1.35, jaw: .45 },                // びっくり・わぁ
  sleepy: { eye: .35 },                        // ねむい
  focus: { eye: .72, tilt: .2 },               // きりっ（しごと）
  pout: { eye: .55, tilt: .42, cheek: 1.55 },  // むっ
  sad: { eye: .7, tilt: -.38 },                // しょんぼり
  cry: { eye: .14, tilt: -.38, tear: 1, jaw: 'chatter' },   // えーん
  dizzy: { spin: 1, jaw: .2 },                 // くらくら
  love: { heart: 1, cheek: 1.7, jaw: .15 },    // ハートの目
  smug: { eye: .42, cheek: 1.15 },             // ドヤ
  yawn: { eye: .12, jaw: .78 },                // ふあ〜
  cold: { eye: .66, tilt: -.15, jaw: 'chatter' },          // さむい
  stare: { big: 1.15, tilt: .25 },             // じーっ
};
export const FACE_KEYS = Object.keys(FACES);

export function setExpr(e, k, sec = 1.5) { if (e && FACES[k]) e.expr = { k, t: sec }; }

// していることで きまる 表情（なにも ないときは ふつうの 顔）
function autoExpr(e, tt) {
  const st = e.state, p = e.play?.type, tk = e.target?.kind;
  if (e.trip > 0) return 'dizzy';
  if (e.dance > 0) return 'laugh';
  if (e.joy > 0 || e.wave > 0) return 'joy';
  if (st === 'eat' || (st === 'work' && tk === 'table')) return 'yum';
  if (st === 'play') return p === 'bath' || p === 'sit' ? 'bliss' : p === 'warm' ? 'cold' : p === 'sky' || p === 'stars' || p === 'whale' ? 'wow' : p === 'look' ? null : 'joy';
  if (e.hunger > 1.1 && st !== 'sleep') return 'sad';
  if (st === 'work' && Math.sin(tt * .35) > .1) return tk === 'cook' || tk === 'kitchen' ? 'sing' : tk === 'ice' || tk === 'build' || tk === 'craft' ? 'focus' : null;
  return null;
}

const near = (o, k, v, q) => { o[k] += (v - o[k]) * q; };
// shut：まばたき・hard：ねている（目を とじる）
export function updFace(e, dt, tt, shut, hard) {
  const P = e.P; if (!P.smile) return;
  if (e.expr && (e.expr.t -= dt) <= 0) e.expr = null;
  const k = hard ? null : e.expr?.k || autoExpr(e, tt), f = (k && FACES[k]) || {};
  const q = Math.min(1, dt * 18), smile = !!f.smile && !hard, heart = !!f.heart && !hard;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, ey = P.eyes[i], on = !smile && !heart;
    for (const m of P.eyeBox[i]) m.visible = on; P.smile[i].visible = smile; P.hearts[i].visible = heart;
    if (heart) P.hearts[i].scale.setScalar(1 + Math.abs(Math.sin(tt * 9)) * .2);
    const h = hard || (shut && on) ? .15 : (f.eye || 1) * (f.big || 1);
    near(ey.scale, 'y', h, Math.min(1, dt * 30)); near(ey.scale, 'x', f.big || 1, q);
    if (f.spin && !hard) ey.rotation.z -= dt * 14 * s;
    else { const r = Math.atan2(Math.sin(ey.rotation.z), Math.cos(ey.rotation.z)); ey.rotation.z = r + (s * ((f.tilt || 0) + (P.eyeT || 0)) - r) * q; }   // P.eyeT：その子の 目の 形（たれ目・つり目）
    const bw = P.brows?.[i];   // まゆげ：表情の かたむきに ついていく・びっくりで 上へ・目を ほそめると 下へ
    if (bw) { near(bw.position, 'y', bw.userData.y + ((f.big || 1) - 1) * .06 + (f.eye && f.eye < .5 ? -.008 : 0), q); bw.rotation.z += (s * ((P.browT || 0) + (f.tilt || 0) * .9) - bw.rotation.z) * q; }
    const c = P.cheeks[i], cv = f.cheek || 1; near(c.scale, 'x', .05 * cv, q); near(c.scale, 'y', .03 * cv, q);
    const tr = P.tears[i]; tr.visible = !!f.tear;
    if (f.tear) { const u = (tt * 1.6 + i * .45) % 1; tr.position.y = .11 - u * .17; tr.scale.y = .034 * (1 - u * .5); }
  }
  const j = f.jaw, v = typeof j === 'number' ? j : j === 'laugh' ? .28 + Math.abs(Math.sin(tt * 17)) * .3 : j === 'chew' ? .08 + Math.abs(Math.sin(tt * 10)) * .2
    : j === 'sing' ? .12 + Math.abs(Math.sin(tt * 4.5)) * .38 : j === 'chatter' ? .06 + Math.abs(Math.sin(tt * 38)) * .1 : 0;
  near(P.jaw.rotation, 'x', hard ? 0 : v, Math.min(1, dt * 22));
}

// 場面・確かめ用：いまの 表情の 名前
export const exprOf = e => e.expr?.k || autoExpr(e, ctx.t + e.ph) || '';
