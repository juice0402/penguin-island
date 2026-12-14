// ペンギン島：ペンギン（リーダーとなかま）の作りと、見た目の動き・しぐさ
import { ctx } from './state.js';
import { NAMES } from './data/items.js';
import { peng, setRoleLook } from './models/penguin.js';
import { item } from './models/items.js';
import { hasTool } from './craft.js';
import { waveTalk } from './talk.js';
import { updFace } from './face.js';
import { actPose } from './acts.js';
import { TUNE } from './data/tune.js';
import { newKeep } from './persona.js';

export const allEnts = () => [ctx.G.player, ...ctx.G.helpers];
export const tileOf = e => ctx.G.gr.tileAt(e.pos.x, e.pos.z);
export function faceTo(e, x, y) { const gr = ctx.G.gr; e.face = Math.atan2(gr.wx(x) - e.pos.x, gr.wz(y) - e.pos.z); }

export function mkEnt(kind, x, y, lk) {
  const P = peng(kind, lk), G = ctx.G;
  const e = {
    P, kind, pos: P.root.position, path: [], carry: [], state: 'idle', t: .4, face: 0, target: null, stand: [x, y],
    role: null, moving: false, pop: 0, ph: ctx.rnd() * 10, vx: 0, vz: 0, hold: 0, slide: false, spray: 0,
    blink: 1 + ctx.rnd() * 3, joy: 0, hit: 0, wave: 0, waveCd: 4, throwT: 0, look: 0,
  };
  e.pos.set(G.gr.wx(x), 0, G.gr.wz(y)); setRoleLook(P, null); G.world.add(P.root);
  return e;
}

export function setRole(e, r) { e.role = r; setRoleLook(e.P, r); }

// keep：性格と 見た目 { pe, lk }（セーブから）。ないときは persona.js の newKeep で きめる（12/15 なかまの 個性）
export function mkHelper(x, y, role, keep) {
  const G = ctx.G, K = newKeep(keep), e = mkEnt('helper', x, y, K.lk); setRole(e, role);
  Object.assign(e, {
    pe: K.pe, lk: K.lk,
    name: NAMES[G.named++ % NAMES.length], auto: true, hunger: .2 + ctx.rnd() * .3, grumble: 6, zz: 0,
    wakeAt: 6 + ctx.rnd() * .9, home: null, inside: null, job: null, dish: null,
  });
  e.P.root.scale.setScalar(1.12); e.P.root.userData.pick = { kind: 'helper', h: e };
  G.pick.push(e.P.root); G.helpers.push(e); e.face = ctx.rnd() * 6;
  return e;
}

// 頭に積んだ物の見た目（運んでいる料理は いちばん上）
export function restack(e) {
  e.P.stack.clear(); const list = e.dish ? [...e.carry, e.dish.kind] : e.carry;
  list.forEach((k, i) => { const m = item(k); m.position.y = i * .15; m.rotation.y = (i % 2) * .4; e.P.stack.add(m); });
}

const lerp = (o, k, v, q) => { o[k] += (v - o[k]) * q; };

// 毎こま：向き・よちよち・仕事やくらしの しぐさ（まばたき・見まわす・手をふる・のび・ねる・食べる・おどる…）
export function animEnt(e, dt) {
  const P = e.P, G = ctx.G; if (!P.root.visible) return;
  const isP = e === G.player, st = e.state, wk = st === 'work' && e.target ? e.target.kind : null;
  e.clk = (e.clk || 0) + dt * (isP ? 1 : TUNE.helperTempo);   // なかまは おっとり（12/15・しぐさの テンポ）
  const tt = e.clk + e.ph, k = Math.min(1, dt * 12), K = G.kitchen;
  // 向き（雪だまが当たったら くるっ）
  if (e.hit > 0) { e.hit -= dt; P.root.rotation.y += dt * 16; e.face = P.root.rotation.y; }
  else { let da = e.face - P.root.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); P.root.rotation.y += da * Math.min(1, dt * 12); }
  // まばたき（ねているときは目をとじる）
  e.blink -= dt; if (e.blink <= 0) e.blink = 2 + ctx.rnd() * 3;
  const hard = st === 'sleep' || e.nap > 0 || (st === 'wake' && e.t > .9);
  updFace(e, dt, tt, hard || e.blink < .12, hard);   // 表情（face.js）
  // なかまは、リーダーが近くを通ると 手をふる
  if (!isP) {
    e.waveCd -= dt; const pl = G.player.pos;
    if (e.waveCd <= 0 && (st === 'idle' || st === 'walk') && Math.hypot(pl.x - e.pos.x, pl.z - e.pos.z) < 1.8) { e.wave = 1.3; e.waveCd = 14 + ctx.rnd() * 8; waveTalk(e); }
  }
  if (e.wave > 0) e.wave -= dt; if (e.joy > 0) e.joy -= dt; if (e.nod > 0) e.nod -= dt; if (e.throwT > 0) e.throwT -= dt;

  let ax = 0, az = 0, alx = 0, al = 0, lx = 0, py = 0, hx = 0, hy = 0, hz = 0, sy = 1 + Math.sin(tt * 2.2) * .012;
  const holding = e.carry.length || e.dish;
  if (e.moving && !e.slide) {
    const s = Math.sin(tt * 14); P.piv.rotation.z = s * .16; P.fl.position.y = Math.max(0, s) * .05; P.fr.position.y = Math.max(0, -s) * .05;
    if (!holding) { az = .25 + Math.abs(Math.sin(tt * 14)) * .2; al = -az; }
  } else { P.piv.rotation.z *= .8; P.fl.position.y *= .7; P.fr.position.y *= .7; }
  if (holding && (st === 'walk' || st === 'idle')) { az = 2.55; al = -2.55; hx = -.08; }     // 頭の荷物を つばさで ささえる

  // 木は おのが ないうちは くちばしで つつく
  const tb = wk === 'ice' && e.target ? G.ice.get(G.gr.key(e.target.x, e.target.y)) : null, wood = !!tb && tb.give === 'wood', peck = wood && !hasTool('axe');
  const scoop = !!tb && ['shell', 'kelp', 'yu'].includes(tb.give), oke = !!tb && tb.give === 'yu';   // たも網で すくう・おけで 湯を くむ
  if (scoop) { const s = Math.sin(tt * 5); ax = -1.2 + s * .55; lx = .22 + Math.max(0, s) * .12; hx = .3; }
  else if (peck) { const s = Math.max(0, Math.sin(tt * 12)); lx = .3 + s * .3; hx = .25 + s * .35; az = .5; al = -.5; }
  else if (wk === 'ice') { ax = -1.5 - Math.sin(tt * 10) * .8; lx = .12 + Math.sin(tt * 10) * .08; }
  else if (wk === 'fish' || wk === 'ofish') { ax = -1.1 + Math.sin(tt * 3) * .12; hx = .18; hy = Math.sin(tt * .8) * .15; }
  else if (wk === 'cook' || wk === 'kitchen') {
    const ph = K.cooking ? K.phase : null; hx = .22;
    if (ph === 'add') { ax = -2.3 + Math.sin(tt * 12) * .4; az = .35; alx = -1.2; }               // 材料を ぽいっ
    else if (ph === 'mix') { ax = -1.15 + Math.sin(tt * 6) * .28; az = .25 + Math.cos(tt * 6) * .28; hz = Math.sin(tt * 3) * .06; }  // ぐるぐる
    else if (ph === 'taste') { ax = -2.5; az = .55; hx = -.1; hz = .22 + Math.sin(tt * 8) * .06; }   // あじみ
    else { hy = Math.sin(tt * .9) * .4; hx = 0; }
  } else if (wk === 'build' || wk === 'craft') { ax = -1.6 - Math.sin(tt * 12) * .9; lx = .1 + Math.sin(tt * 12) * .06; hx = .2; }
  else if (st === 'eat' || wk === 'table') { hx = .35 + Math.sin(tt * 10) * .22; az = .45 + Math.sin(tt * 10) * .2; al = -az; }  // もぐもぐ
  else if (st === 'sleep') {
    lx = 1.45; py = .2; az = .3; al = -.3; hx = -.4;
    if (!e.home && Math.sin(tt * .9) > .92) P.piv.rotation.z = Math.sin(tt * 50) * .06;          // おうちがないと ぶるっ
  } else if (st === 'wake') {
    if (e.t < .9) { az = 2.8; al = -2.8; sy = 1.08; hx = -.25; }                                // のびー
    else { hx = -.4; sy = 1.02; }                                                                 // あくび
  } else if (st === 'play') {
    const p = e.play || {};
    if (p.type === 'dance') { py = Math.abs(Math.sin(tt * 8)) * .18; az = 1.5 + Math.sin(tt * 8); al = -(1.5 - Math.sin(tt * 8)); e.face += dt * 3; }
    else if (p.type === 'slide' || p.type === 'bigslide') { if (e.climb) { az = 1.4 + Math.sin(tt * 12) * .5; al = -(1.4 - Math.sin(tt * 12) * .5); } else if (e.sliding) { az = 2.6; al = -2.6; lx = -.35; } }
    else if (p.type === 'warm') { az = .95; al = -.95; hx = .18; if (Math.sin(tt * 1.7 + e.pos.x) > .6) P.piv.rotation.z = Math.sin(tt * 48) * .05; }   // ふぶき：ぶるぶる
    else if (p.type === 'admire') { hx = -.15; az = .5 + Math.max(0, Math.sin(tt * 7)) * .5; al = -az; }                       // 雪像に はくしゅ
    else if (p.type === 'sky' || p.type === 'stars') { hx = -.6; hy = Math.sin(tt * .5) * .35; az = .45; al = -.45; }                                  // オーロラを 見上げる
    else if (p.type === 'bath') { hx = -.3; hy = Math.sin(tt * .4) * .35; az = .35; al = -.35; }                                 // 温泉で ふぅ〜
    else if (p.type === 'sit') { sy = .86; lx = -.08; hx = -.12; hy = Math.sin(tt * .5) * .4; az = .18; al = -.18; }             // ベンチで ひとやすみ（ちぢんで 少し うしろに もたれる）
    else if (p.type === 'whale') { hx = -.3; py = Math.abs(Math.sin(tt * 4)) * .06; az = 1.7 + Math.sin(tt * 9) * .5; al = -.5; }        // クジラに 手を ふる
    else if (p.type === 'ball') { if (e.throwT > 0) { ax = -2.8 + (.35 - e.throwT) * 9; } else { lx = .25; az = .6; al = -.6; } }
    else { hy = Math.sin(tt * .6) * .6; hx = -.15; py = -.04; }                                   // 海を ながめる
  } else if (st === 'idle' && !holding) { hy = Math.sin(tt * .7) * .45 * (Math.sin(tt * .23) > 0 ? 1 : 0); }
  if (e.act) ({ ax = ax, az = az, alx = alx, al = al, lx = lx, py = py, hx = hx, hy = hy, hz = hz, sy = sy } = actPose(e, tt, dt) || {});   // しぐさ（acts.js）
  if (e.wave > 0) { az = 2.5 + Math.sin(tt * 16) * .35; hz = .12; }
  if (e.joy > 0) { py = Math.max(py, Math.sin(Math.min(1, e.joy) * Math.PI) * .35); az = 2.6; al = -2.6; }
  if (e.nod > 0) hx = Math.max(0, Math.sin((1 - e.nod / .8) * Math.PI * 4)) * .5;   // うなずく（2回・emote.js の nod）
  if (e.nap > 0) { hx = .38; hy = 0; sy = .93 + Math.sin(tt * 2) * .025; az = .15; al = -.15; }                          // おひるね（whim.js）
  if (e.dance > 0) { py = Math.abs(Math.sin(tt * 8)) * .18; az = 1.5 + Math.sin(tt * 8); al = -(1.5 - Math.sin(tt * 8)); e.face += dt * 3; }   // その場で おどる
  if (e.trip > 0) { lx = 1.35; az = 1.4; al = -1.4; py = 0; hx = -.3; }                                                  // ずてっ（まえに こける）
  if (e.slide) { ax = 0; az = 1.35; al = -1.35; lx = 1.45; }

  lerp(P.ar.rotation, 'x', ax, k); lerp(P.ar.rotation, 'z', az, k); lerp(P.al.rotation, 'x', alx, k); lerp(P.al.rotation, 'z', al, k);
  lerp(P.piv.rotation, 'x', lx, k); lerp(P.head.rotation, 'x', hx, k); lerp(P.head.rotation, 'y', hy, k); lerp(P.head.rotation, 'z', hz, k);
  lerp(P.piv.scale, 'y', sy, k);
  P.piv.position.y = e.pop > 0 ? Math.sin((1 - e.pop / .7) * Math.PI) * .6 : P.piv.position.y + ((e.slide ? .2 : py) - P.piv.position.y) * Math.min(1, dt * 18);
  // 持つ道具
  const pickT = hasTool('spick') ? 'spick' : hasTool('pick') ? 'ice' : null, role = e.role === 'ice' ? pickT : e.role === 'fish' && !hasTool('rod') ? null : e.role === 'craft' ? 'build' : e.role;
  const tool = wk === 'build' || wk === 'craft' ? 'build' : wk === 'ice' ? (oke ? 'oke' : scoop ? 'tamo' : peck ? null : wood ? 'axe' : pickT) : wk === 'fish' ? 'fish' : wk === 'ofish' ? 'orod' : wk === 'cook' || wk === 'kitchen' ? 'cook'
    : !isP && !holding && (st === 'walk' || st === 'idle') ? role : null;
  for (const n in P.tools) P.tools[n].visible = n === tool;
}
