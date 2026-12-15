// アイコンと Game Center の バッジ（12/15・tools/kobo.py art が 撮る・アプリには 入らない）
// ゲームの 模型（game/models/）を 小さな 流氷に ならべて 撮る。字は 入れない。?id=icon か 実績の id
import { createStage, T, bx, makeRnd } from '../../engine/core.js';
import { peng, setWear, setRoleLook, toolModel } from '../../game/models/penguin.js';
import { buildingModel } from '../../game/models/buildings.js';
import { item, iceModel } from '../../game/models/items.js';
import { medal } from '../../game/models/onsen.js';
import { WEAR } from '../../game/data/wear.js';
import { C } from '../../game/data/colors.js';

const id = new URLSearchParams(location.search).get('id') || 'icon';
const SEA = 0x2f8fd6;
const S = createStage(document.getElementById('stage'), { sea: SEA, seaY: -.55 });
const { renderer, scene, cam, sun } = S;
renderer.setSize(512, 512, false);
S.shadowBox(9);
const rnd = makeRnd(11);
const W = Object.fromEntries(WEAR.map(w => [w.id, w]));

// 流氷（まるい 島）：r＝半径（マス）。上は 白い 雪・横は 水色の 氷
function floe(r, cx = 0, cz = 0, sq = 1) {
  const g = new T.Group(); scene.add(g); g.position.set(cx, 0, cz);
  for (let x = -Math.ceil(r); x <= r; x++) for (let z = -Math.ceil(r); z <= r; z++) {
    if ((x * x) / (sq * sq) + z * z > r * r + .3) continue;
    const top = (x + z) & 1 ? C.floeTop : C.floeTop2;
    bx(g, 1, .16, 1, x, -.08, z, top);
    bx(g, 1, .5, 1, x, -.41, z, (x * 3 + z) % 3 ? C.floe : C.floe2);
  }
  return g;
}

// 海の キラキラ（小さな 白い 板）
function sparkles(n, R) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = R * (.55 + rnd() * .5);
    bx(scene, .18 + rnd() * .25, .01, .05, Math.cos(a) * d, -.54, Math.sin(a) * d, 0xd9f2ff);
  }
}

// ペンギン：o = { lk 見た目・happy にっこり・open 口・wave 手を ふる・up 両手・rot 向き・wear {head,neck,eye}・dye {slot:色}・role 係・tool 持つ道具 }
const YAW = -.5;
function pen(x, z, o = {}) {
  const P = peng(o.kind || (o.lk ? 'helper' : 'player'), o.lk);
  P.root.position.set(x, o.y || 0, z); P.root.rotation.y = o.rot ?? YAW; scene.add(P.root);
  if (o.role) setRoleLook(P, o.role);
  for (const s of ['head', 'neck', 'eye']) if (o.wear?.[s]) setWear(P, s, W[o.wear[s]], o.dye?.[s]);
  if (o.happy) { for (const b of P.eyeBox.flat()) b.visible = false; for (const s of P.smile) s.visible = true; }
  if (o.open) P.jaw.rotation.x = .45;
  if (o.wave) P.ar.rotation.z = 2.3;
  if (o.up) { P.ar.rotation.z = 2.5; P.al.rotation.z = -2.5; }
  if (o.tool) P.tools[o.tool].visible = true;
  if (o.tilt) P.piv.rotation.z = o.tilt;
  return P;
}

function bld(type, x, z, o = {}) {
  const g = buildingModel(type, o.col); g.position.set(x, 0, z); g.rotation.y = o.rot || 0; scene.add(g);
  for (const m of g.userData.glows || []) m.material.emissiveIntensity = o.glow ?? .8;
  if (g.userData.beam) g.userData.beam.visible = false;
  return g;
}

function put(m, x, y, z, s = 1, ry = 0) { m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = ry; scene.add(m); return m; }

// カメラ：(tx, ty, tz) を まん中に・half＝半分の はば（マス）
function view(tx, ty, tz, half, el = .62, yaw = YAW) {
  cam.position.set(tx + Math.sin(yaw) * Math.cos(el) * 40, ty + Math.sin(el) * 40, tz + Math.cos(yaw) * Math.cos(el) * 40);
  cam.lookAt(tx, ty, tz);
  Object.assign(cam, { left: -half, right: half, top: half, bottom: -half, near: .1, far: 200 });
  cam.updateProjectionMatrix();
}

const LK = {   // [体, 目, まゆげ, くちばし, ほっぺ, おなか]（data/persona.js）
  blue: [4, 4, 0, 0, 0, 0], pink: [6, 0, 5, 1, 0, 1], mint: [8, 1, 1, 0, 2, 0], yellow: [9, 5, 0, 2, 1, 0],
  navy: [1, 2, 2, 0, 0, 0], purple: [7, 4, 3, 1, 0, 1], brown: [3, 3, 1, 0, 1, 1], sky: [5, 0, 0, 2, 0, 0], grey: [2, 5, 4, 0, 2, 0],
};

const ART = {
  icon() {
    floe(1.4); sparkles(16, 2.6);
    pen(.12, .25, { happy: true, open: true, wave: true });
    pen(-.5, -.3, { lk: LK.pink, happy: true, rot: YAW + .35, tilt: .14 });
    view(-.08, .62, 0, 1, .4);
  },
  petapeta_friend() {
    floe(2); sparkles(10, 3.4);
    put(iceModel(true), .45, 0, -.15, 1, -.3);
    pen(-.5, .25, { tool: 'ice', open: true, rot: YAW + .5 });
    view(0, .45, 0, 1.45, .55);
  },
  petapeta_lv5() {
    floe(2.2); sparkles(10, 3.6);
    bld('flag', 0, -.6);
    pen(-.55, .3, { happy: true, up: true }); pen(.55, .35, { lk: LK.blue, happy: true, wave: true, open: true });
    view(0, .55, 0, 1.6, .5);
  },
  petapeta_crew5() {
    floe(2.6); sparkles(10, 4);
    [[0, .15, null], [-.9, -.15, LK.pink], [.9, -.15, LK.mint], [-.5, -.75, LK.blue], [.5, -.75, LK.yellow]].forEach(([x, z, lk], i) =>
      pen(x, z, { lk, happy: i % 2 === 0, open: i === 0, wave: i === 0 }));
    view(0, .45, -.25, 1.75, .6);
  },
  petapeta_village() {
    floe(3); sparkles(10, 4.4);
    bld('campfire', 0, -.3, { glow: 1.2 });
    pen(-1.45, .95, { happy: true, rot: YAW + .6 }); pen(1.35, 1.05, { lk: LK.pink, happy: true, wave: true });
    view(0, .4, 0, 2.3, .62);
  },
  petapeta_wear30() {
    floe(1.8); sparkles(10, 3.2);
    pen(0, 0, { lk: LK.sky, happy: true, open: true, wave: true, wear: { head: 'beret', eye: 'round', neck: 'bowtie' } });
    view(0, .5, 0, .95, .45);
  },
  petapeta_lv10() {
    floe(2.8); sparkles(10, 4.2);
    bld('lantern_r', -1.3, -.8, { glow: 1.4 }); bld('lantern_b', 0, -1.3, { glow: 1.4 }); bld('lantern_g', 1.3, -.8, { glow: 1.4 });
    pen(-.7, .25, { happy: true, up: true, tilt: -.15 }); pen(.1, .55, { lk: LK.yellow, happy: true, up: true });
    pen(.85, .15, { lk: LK.purple, happy: true, up: true, tilt: .15 });
    view(0, .55, -.3, 2, .55);
  },
  petapeta_crew10() {
    floe(3); sparkles(8, 4.4);
    const L = [null, LK.pink, LK.mint, LK.blue, LK.yellow, LK.navy, LK.purple, LK.brown, LK.sky, LK.grey];
    L.forEach((lk, i) => { const row = i < 5 ? 0 : 1, k = row ? i - 5 : i; pen((k - 2) * .62 + row * .31, row ? -.7 : .1, { lk, happy: (i % 3) !== 1, wave: i === 0 }); });
    view(0, .4, -.3, 1.95, .6);
  },
  petapeta_dishes() {
    floe(2.2); sparkles(10, 3.6);
    bld('table', .25, -.1);
    ['kakigori', 'steak', 'salad', 'soup'].forEach((k, i) => put(item(k), .25 + (i - 1.5) * .26, .58, -.1 + (i % 2 ? .12 : -.08), 1));
    pen(-.85, .45, { lk: LK.yellow, role: 'cook', tool: 'cook', happy: true, open: true });
    view(0, .45, 0, 1.45, .62);
  },
  petapeta_wear100() {
    floe(2.4); sparkles(10, 3.8);
    pen(0, .15, { lk: LK.pink, happy: true, wear: { head: 'tiara', eye: 'heart', neck: 'pearls' } });
    pen(-.85, -.2, { happy: true, wave: true, wear: { head: 'tophat', eye: 'monocle', neck: 'bowtie' } });
    pen(.85, -.2, { lk: LK.mint, happy: true, open: true, wear: { head: 'crown', eye: 'kira', neck: 'lei' } });
    view(0, .55, 0, 1.45, .5);
  },
  petapeta_harbor() {
    floe(3); sparkles(12, 4.4);
    bld('lighthouse', 0, -.4, { glow: 1.2 });
    pen(1.4, 1.1, { happy: true, wave: true });
    view(0, 1.3, 0, 2.6, .5);
  },
  petapeta_town() {
    floe(3); sparkles(10, 4.4);
    bld('market', 0, -.3);
    pen(-1.3, 1.25, { lk: LK.brown, happy: true }); pen(1.3, 1.2, { happy: true, wave: true });
    view(0, .7, 0, 2.4, .58);
  },
  petapeta_onsen() {
    floe(3); sparkles(10, 4.4);
    const g = bld('onsen', 0, 0);
    [[0, null], [2, LK.pink], [4, LK.mint]].forEach(([k, lk]) => { const [x, z] = g.userData.slots[k]; pen(x, z, { lk, y: -.22, happy: true }); });
    view(0, .5, 0, 2.15, .62);
  },
  petapeta_contest() {
    floe(2.2); sparkles(10, 3.6);
    bld('trophy', .5, -.35);
    const P = pen(-.45, .3, { happy: true, open: true, tool: 'fish', up: true }); medal(P);
    view(0, .55, 0, 1.45, .55);
  },
  petapeta_matsuri() {
    floe(3); sparkles(10, 4.4);
    bld('yagura', 0, -.3, { glow: 1.6 });
    pen(-1.45, 1.1, { lk: LK.purple, happy: true, up: true }); pen(1.4, 1.15, { happy: true, up: true, tilt: .15 });
    view(0, 1, 0, 2.6, .55);
  },
  petapeta_meisho() {
    floe(3.6, 0, 0, 1.15); sparkles(10, 5);
    bld('clocktower', -1.65, -.3); bld('observatory', 1.65, -.1);
    pen(0, 1.4, { happy: true, wave: true });
    view(0, 1, 0, 3.1, .55);
  },
};

const PTS = { 10: 'linear-gradient(135deg,#e3a36b,#a8622f,#e9b483)', 25: 'linear-gradient(135deg,#f4f8fb,#9fb0c0,#e9eef3)', 50: 'linear-gradient(135deg,#ffe17a,#d49a1c,#fff0a8)', 100: 'conic-gradient(#ff7a8a,#ffc34d,#fff07a,#6fe08f,#5ec8ff,#a78bff,#ff7a8a)' };

async function main() {
  (ART[id] || ART.icon)();
  if (id !== 'icon') {
    const plan = await (await fetch('../../docs/kobo/gamecenter.json')).json(), a = plan.achievements.find(a => a.id === id);
    const ring = document.getElementById('ring'); ring.style.setProperty('--ring', PTS[a?.points] || PTS[10]); ring.classList.add('on');
  }
  sun.position.set(-7, 14, 8);
  renderer.render(scene, cam);
  requestAnimationFrame(() => { renderer.render(scene, cam); window.__ready = true; });
}
main();
