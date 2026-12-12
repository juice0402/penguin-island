// ペンギン島：島の段階（大工事が できると 1つ上がる）・お祝い（みんなで おどる・花火）・たき火の ゆらゆら
// 段階は すぐ上げて セーブ（お祝いは 見た目だけ・セーブしない）。次の土地は お祝いの あとに 流れてくる（drift.js が G.fest を まつ）
import { bx } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { STAGES, LANDS } from './data/stages.js';
import { center } from './build.js';
import { allEnts } from './penguins.js';
import { goPlayAt, nightK } from './life.js';
import { jingle, sfx } from './sound.js';
import { updHud } from './hud.js';
import { newRndKey } from './rndland.js';
import { treasurePlan } from './visits.js';

export const stageName = () => STAGES[ctx.G.stage || 1]?.name || '';

// 大工事が できた（build.js の finish から）。F の 名所は 段階を 上げない
export function stageUp(b) {
  const G = ctx.G, fest = () => { G.fest = { b, t: 0, gone: false, fw: 0, told: false }; };
  if (b.def.meisho) { fest(); G.driftQ.push({ land: newRndKey(), toast: '小さな 土地が くる！' }, treasurePlan()); ctx.saveSoon?.(); updHud(); return; }   // F：名所は 段階を 上げずに 小さな土地と 宝の流氷
  const next = STAGES[(G.stage || 1) + 1]; if (!next) return;
  G.stage = (G.stage || 1) + 1; fest();
  if (next.land) G.driftQ.push({ land: next.land, toast: LANDS[next.land].toast });
  ctx.saveSoon?.(); updHud();
}

const COLS = [0xff6b6b, 0xffd84a, 0x7dd6ff, 0xb48cff, 0x7dffb0, 0xffffff];
const rockets = [];
export function rocket(X, Z) {
  const r = ctx.rnd, c = COLS[Math.floor(r() * COLS.length)];
  const m = bx(ctx.G.world, .1, .16, .1, X + (r() - .5) * 1.2, .8, Z + (r() - .5) * 1.2, 0xfff3dc, { emissive: 0xfff3dc, emissiveIntensity: 1 });
  rockets.push({ m, vy: 6 + r() * 1.2, t: 0, c }); sfx('boom', m.position);
}
function burst(p, c) {
  const r = ctx.rnd, n = 26;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, e = (r() - .5) * 1.2, sp = 2.6 + r() * .9;
    const m = bx(ctx.G.world, .13, .13, .13, p.x, p.y, p.z, c, { emissive: c, emissiveIntensity: 1.6 });
    ctx.fx.part(m, Math.cos(a) * sp, Math.sin(e) * sp + 1, Math.sin(a) * sp * .6, 1.1 + r() * .4, 2.2, 0);
  }
  sfx('pop', p);
}

// 毎こま：お祝いと 花火・たき火の ゆらゆら
export function updStage(dt) {
  const G = ctx.G, f = G.fest;
  for (let i = rockets.length - 1; i >= 0; i--) {
    const k = rockets[i]; k.t += dt; k.vy -= 5 * dt; k.m.position.y += k.vy * dt;
    if (k.t > .95) { burst(k.m.position, k.c); k.m.parent?.remove(k.m); rockets.splice(i, 1); }
  }
  for (const b of G.blds) if (b.def.fire && !b.site) for (const m of b.m.userData.glows || []) if (m.userData.flame) {
    const s = 1 + Math.sin(ctx.t * 9 + m.position.y * 7) * .12 + Math.sin(ctx.t * 23) * .05; m.scale.y = (m.userData.h ||= m.scale.y) * s;
  }
  // 灯台の 光の帯（夜に まわる）
  for (const b of G.blds) { const bm = !b.site && b.m.userData.beam; if (bm) { bm.g.rotation.y += dt * .8; bm.m.opacity = .3 * nightK(); bm.g.visible = bm.m.opacity > .01; } }
  for (const b of G.blds) { const fl = b.m.userData.flag; if (fl) fl.forEach((s, i) => { s.rotation.y = Math.sin(ctx.t * 4 - i * 1.3 + b.x) * (.16 + i * .1); }); }   // はたが はためく
  if (!f) return;
  const t0 = f.t; f.t += dt; const c = center(f.b), at = s => t0 < s && f.t >= s;
  // みんな 集まって おどる（ねている子・中にいる子は そのまま）
  if (at(.4)) {
    jingle('lvup');
    for (const e of allEnts()) if (!e.inside && !['sleep', 'enter', 'eat'].includes(e.state) && !(e === G.player && e.carry.length)) { e.joy = 1; goPlayAt(e, f.b); }
  }
  if (f.t < TUNE.festSec && (f.fw -= dt) <= 0) { f.fw = .45 + ctx.rnd() * .35; rocket(c.X, c.Z); }
  if (at(2.6)) { const m = f.b.def.meisho; ctx.fx.toast(m ? f.b.def.name + 'が できた！' : stageName() + 'に なった！'); ctx.fx.float(m ? '島の 名所！' : '島が 大きくなる！', { x: c.X, z: c.Z }, 2.2, 'big'); }
  if (f.t >= TUNE.festSec + 1) G.fest = null;
}
