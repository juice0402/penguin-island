// ペンギン島：ペンギン（リーダーとなかま）の作りと、見た目の動き
import { ctx } from './state.js';
import { peng, setRoleLook } from './models/penguin.js';
import { item } from './models/items.js';

export const allEnts = () => [ctx.G.player, ...ctx.G.helpers];
export const tileOf = e => ctx.G.gr.tileAt(e.pos.x, e.pos.z);
export function faceTo(e, x, y) { const gr = ctx.G.gr; e.face = Math.atan2(gr.wx(x) - e.pos.x, gr.wz(y) - e.pos.z); }

export function mkEnt(kind, x, y) {
  const P = peng(kind), G = ctx.G;
  const e = {
    P, kind, pos: P.root.position, path: [], carry: [], state: 'idle', t: .4, face: 0, target: null, stand: [x, y],
    role: null, moving: false, pop: 0, ph: ctx.rnd() * 10, vx: 0, vz: 0, hold: 0, slide: false, spray: 0,
  };
  e.pos.set(G.gr.wx(x), 0, G.gr.wz(y)); setRoleLook(P, null); G.world.add(P.root);
  return e;
}

export function setRole(e, r) { e.role = r; setRoleLook(e.P, r); }

export function mkHelper(x, y, role) {
  const e = mkEnt('helper', x, y); setRole(e, role);
  e.P.root.scale.setScalar(1.12); e.P.root.userData.pick = { kind: 'helper', h: e };
  ctx.G.pick.push(e.P.root); ctx.G.helpers.push(e); e.face = ctx.rnd() * 6;
  return e;
}

// 頭に積んだ物の見た目
export function restack(e) {
  e.P.stack.clear();
  e.carry.forEach((k, i) => { const m = item(k); m.position.y = i * .15; m.rotation.y = (i % 2) * .4; e.P.stack.add(m); });
}

// 毎こま：向き・よちよち歩き・仕事のしぐさ・助けられたときのジャンプ
export function animEnt(e, dt) {
  const P = e.P; let da = e.face - P.root.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da));
  P.root.rotation.y += da * Math.min(1, dt * 12);
  const tt = ctx.t + e.ph, k = Math.min(1, dt * 14);
  if (e.moving && !e.slide) {
    const s = Math.sin(tt * 14); P.piv.rotation.z = s * .16; P.fl.position.y = Math.max(0, s) * .05; P.fr.position.y = Math.max(0, -s) * .05;
  } else { P.piv.rotation.z *= .8; P.fl.position.y *= .7; P.fr.position.y *= .7; }
  const wk = e.state === 'work' && e.target ? e.target.kind : null;
  let ax = 0, az = 0, al = 0, lx = 0;
  if (wk === 'ice') { ax = -1.5 - Math.sin(tt * 10) * .8; lx = .12 + Math.sin(tt * 10) * .08; }
  else if (wk === 'fish') ax = -1.1 + Math.sin(tt * 3) * .12;
  else if (wk === 'cook' || wk === 'kitchen') { ax = -1.15; az = .25 + Math.sin(tt * 7) * .3; }
  else if (e.moving) { az = .25 + Math.abs(Math.sin(tt * 14)) * .2; al = -az; }
  else if (e.pop > 0) { az = 2.3; al = -2.3; }
  if (e.slide) { ax = 0; az = 1.35; al = -1.35; lx = 1.45; }
  P.ar.rotation.x += (ax - P.ar.rotation.x) * k; P.ar.rotation.z += (az - P.ar.rotation.z) * k; P.al.rotation.z += (al - P.al.rotation.z) * k;
  P.piv.rotation.x += (lx - P.piv.rotation.x) * k;
  P.piv.position.y = e.pop > 0 ? Math.sin((1 - e.pop / .7) * Math.PI) * .6 : P.piv.position.y + ((e.slide ? .2 : 0) - P.piv.position.y) * k;
  if (e === ctx.G.player) for (const n in P.tools) P.tools[n].visible = (n === wk) || (n === 'cook' && wk === 'kitchen');
}
