// ペンギン島：島を深くする E の ダイヤモンドダスト（できごと dust・6〜9時半）
// 空中に きらきら光る つぶ（Points 1つ＝描く回数 1）・空が 少し 明るい。氷が TUNE.dustIce 倍 ほりやすい（jobs.js の hitIce）
import { T, makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { STAR } from './mood.js';
import { sfx } from './sound.js';

const rnd = makeRnd(11), SKY = new T.Color(0xeaf6ff), col = new T.Color();
let pts = null, D = [], k = 0, on = false, dingT = 2;

function make() {
  const n = TUNE.dustN, geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 4), 4));   // 4つめは こさ（雪の上でも 見えるように 水色で ふつうに 重ねる）
  pts = new T.Points(geo, new T.PointsMaterial({ size: 8, sizeAttenuation: false, map: STAR, vertexColors: true, transparent: true, depthWrite: false }));
  pts.frustumCulled = false; pts.renderOrder = 5; pts.visible = false; ctx.scene.add(pts);
  D = Array.from({ length: n }, () => ({ ph: rnd() * 9, sp: .6 + rnd() * 1.4 }));
  for (let i = 0; i < n; i++) spot(i, true);
}
// つぶを リーダーの まわりに（上から ゆっくり おりる）
function spot(i, any) {
  const P = ctx.G.player.pos, a = pts.geometry.attributes.position.array, j = i * 3;
  a[j] = P.x + (rnd() - .5) * 14; a[j + 1] = any ? .3 + rnd() * 4 : 4.2; a[j + 2] = P.z + (rnd() - .5) * 18;
}
export const dustIn = () => { on = true; };
export const dustOut = () => { on = false; };
export function updDust(dt) {
  k += Math.max(-dt * .5, Math.min(dt * .5, (on ? 1 : 0) - k));
  if (!pts) { if (k <= 0) return; make(); }
  pts.visible = k > .001; if (!pts.visible) return;
  const a = pts.geometry.attributes.position.array, c = pts.geometry.attributes.color.array, P = ctx.G.player.pos, t = ctx.t;
  for (let i = 0; i < D.length; i++) {
    const d = D[i], j = i * 3;
    a[j] += Math.sin(t * .5 + d.ph) * .25 * dt; a[j + 1] -= .22 * d.sp * dt; a[j + 2] += Math.cos(t * .4 + d.ph) * .2 * dt;
    if (a[j + 1] < .15 || Math.abs(a[j] - P.x) > 8 || Math.abs(a[j + 2] - P.z) > 10) spot(i, a[j + 1] >= .15);
    const s = Math.max(0, Math.sin(t * d.sp * 2.4 + d.ph)) ** 2 * k, q = i * 4; c[q] = .55; c[q + 1] = .84; c[q + 2] = 1; c[q + 3] = s;
  }
  pts.geometry.attributes.position.needsUpdate = true; pts.geometry.attributes.color.needsUpdate = true;
  const C = ctx.camApi; if (C) pts.material.size = .34 * C.s;
  const st = ctx.stage; col.copy(st.scene.background).lerp(SKY, .22 * k); st.scene.background.copy(col);
  if (k > .5 && (dingT -= dt) <= 0) { dingT = 2.5 + rnd() * 3; sfx('dust', P, .6); }
}
