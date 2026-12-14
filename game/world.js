// ペンギン島：島をつくる・氷・まわりの動き
import { T, bx, batch, pickBox, ease, bounce } from '../engine/core.js';
import { createGrid } from '../engine/grid.js';
import { ctx } from './state.js';
import { C } from './data/colors.js';
import { MAP } from './data/maps.js';
import { TUNE } from './data/tune.js';
import { RECIPES } from './data/recipes.js';
import { blankStock } from './data/items.js';
import { rock, hole, kitchenStatic, kitchenParts, table, bench } from './models/stalls.js';
import { iceModel, oreModel, shellNode, kelpNode } from './models/items.js';
import { berryNode } from './models/town.js';
import { yuNode } from './models/onsen.js';
import { glacierNode } from './models/meisho.js';
import { HP } from './data/tools.js';
import { decorModel } from './models/decor.js';
import { mkEnt, mkHelper, allEnts, tileOf } from './penguins.js';
import { updStock, serve } from './kitchen.js';
import { regrowCuts } from './way.js';

// 地図（rows）を 広い海（MAP.size）の まん中に置く。ox,oy：rows の左上が 海の どのマスか
export function mapOrigin() {
  const [W, H] = MAP.size; return { W, H, ox: (W - MAP.rows[0].length) >> 1, oy: (H - MAP.rows.length) >> 1 };
}
export function baseRows() {
  const { W, H, ox, oy } = mapOrigin(), line = '~'.repeat(W), out = [];
  for (let y = 0; y < H; y++) { const q = MAP.rows[y - oy]; out.push(q ? '~'.repeat(ox) + q + '~'.repeat(W - ox - q.length) : line); }
  return out;
}

// 歩けるマス：雪（か 桟橋 P）で、氷も建物もない
export function walk(x, y) {
  const G = ctx.G, k = G.gr.key(x, y), c = G.gr.inside(x, y) && G.grid[y][x];
  return (c === '.' || c === 'P') && !G.ice.has(k) && !G.built.has(k) && !G.deco.has(k);
}

// 島のかざり（氷の柱）：通れない。上に建てると かたづく（かたづけた所は G.decoCut でセーブ）。雪の木は ほれる物（mkIce の 'wood'）
function mkDeco(type, x, y) {
  const G = ctx.G; if (G.grid[y][x] !== '.') return;
  const g = decorModel(type, ctx.rnd); g.position.set(G.gr.wx(x), 0, G.gr.wz(y)); G.world.add(g); G.deco.set(G.gr.key(x, y), g);
}
export function cutDeco(x, y, quiet) {
  const G = ctx.G, k = G.gr.key(x, y), g = G.deco.get(k); if (!g) return;
  G.world.remove(g); G.deco.delete(k); G.decoCut.add(k); if (!quiet) ctx.fx.chips(g.position, 0xe9f6ff, 6, .8);
}

// そのマスで何ができるか（ice〔木・いしも〕・fish・kitchen・table・bench・site・net・chute・bld・walk・null）
export function actKind(x, y) {
  const G = ctx.G; if (!G.gr.inside(x, y)) return null;
  if (G.ice.has(G.gr.key(x, y))) return 'ice';
  const c = G.grid[y][x];
  const b = G.bmap.get(G.gr.key(x, y));
  if (b && !b.def.road) return b.site ? 'site' : b.def.kitchen ? 'kitchen' : b.def.table ? 'table' : b.def.on === 'F' ? 'net' : b.def.chute ? 'chute' : 'bld';
  if (c === 'F') return 'fish'; if (c === 'K') return 'kitchen'; if (c === 'T') return 'table'; if (c === 'W') return 'bench';
  return walk(x, y) ? 'walk' : null;
}

export function buildWorld() {
  const { scene, rnd } = ctx;
  if (ctx.G) { scene.remove(ctx.G.world); ctx.G.world.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); ctx.fx.clear(); }
  const R = baseRows(), O = mapOrigin();
  const G = ctx.G = {
    W: R[0].length, H: R.length, grid: [], ice: new Map(), built: new Set(), field: [], holes: [], pick: [], helpers: [],
    anims: [], floes: [], flags: [], cargo: new Map(), drifts: [], reserved: new Set(),
    blds: [], bmap: new Map(), chutes: new Map(), cItems: [], nets: new Map(), roads: new Set(), named: 0, bid: 0,
    clock: TUNE.startHour, day: 1,
    unlock: new Set([...RECIPES.filter(r => r.start).map(r => r.id), 'wood']),
    nigi: 0, lv: 1, stage: 1, lands: [], ev: null, evPrev: '', evLast: 0, evGot: 0, made: 0, regrow: 0, driftT: TUNE.driftFirst, driftN: 0, driftQ: [], toldCook: false, ate: [], planted: [], world: new T.Group(),
  };
  // 調理台とテーブルは 建てる物（はじめは まだない・地図に K・T があれば そこにある）。G.kitchen.stock が ためた物
  G.kitchen = { built: false, x: -99, y: -99, stock: blankStock(), t: 0, on: false, steam: 0, nag: 3, cooking: null, readyList: [] };
  G.table = { built: false, x: -99, y: -99, dishes: [] };
  const gr = G.gr = createGrid(G.W, G.H, walk), world = G.world;
  scene.add(world); rnd.reset(13);
  const S = [], add = (w, h, d, x, y, z, c) => S.push([w, h, d, x, y, z, c]);
  let start = [G.W >> 1, G.H >> 1];
  for (let y = 0; y < G.H; y++) {
    G.grid.push([]);
    for (let x = 0; x < G.W; x++) {
      const ch = R[y][x], X = gr.wx(x), Z = gr.wz(y);
      if (ch === '~') {
        G.grid[y].push('~');
        let land = false;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c2 = (R[y + dy] || '')[x + dx]; if (c2 && c2 !== '~') land = true; }
        if (land) add(1, .04, 1, X, -.54, Z, C.shallow);
        continue;
      }
      G.grid[y].push('Sipd'.includes(ch) ? '.' : ch);
      if (ch === 'S') start = [x, y];
      if (ch === 'i' || ch === 'p') G.field.push([x, y, ch === 'p', undefined, 1]);   // 5つめ 1＝本島（生えなおさない）
      landTile(add, X, Z, ch !== 'F', (R[y + 1] || '')[x] === '~', ch === '.');
      if (ch === 'R') rock(add, X, Z);
      if (ch === 'F') { hole(add, X, Z); G.holes.push({ x, y }); G.pick.push(pickBox(world, 1, .4, 1, X, .2, Z, { kind: 'tile', x, y })); }
      if (ch === 'K') {
        kitchenStatic(add, X, Z); const kp = kitchenParts(X, Z); world.add(kp.g);
        G.kitchen = { x, y, stock: { ...blankStock(), fish: 2 }, t: 0, on: false, steam: 0, nag: 3, cooking: null, readyList: [], ...kp, built: true };
        G.pick.push(pickBox(world, 1, 1.3, 1, X, .65, Z, { kind: 'tile', x, y }));
      }
      if (ch === 'W') { bench(add, X, Z); G.bench = { x, y }; G.pick.push(pickBox(world, 1, .9, 1, X, .45, Z, { kind: 'tile', x, y })); }
      if (ch === 'T') { table(add, X, Z); G.table = { x, y, dishes: [], built: true }; G.pick.push(pickBox(world, 1, .7, 1, X, .35, Z, { kind: 'tile', x, y })); }
    }
  }
  batch(S, world);
  G.deco = new Map(); G.decoCut = new Set();
  for (const [type, x0, y0] of MAP.deco || []) {
    const x = x0 + O.ox, y = y0 + O.oy; if (G.grid[y][x] !== '.') continue;
    if (type === 'tree') G.field.push([x, y, false, 'wood', 1]); else mkDeco(type, x, y);
  }
  floes(R);
  for (const [x, y, p, kind] of G.field) mkIce(x, y, p, false, kind);
  G.player = mkEnt('player', start[0], start[1]); G.player.P.root.scale.setScalar(1.22);
  for (let i = 0; i < (MAP.startHelpers || 0); i++) mkHelper(start[0] + 1, start[1], 'fish');
  updStock(); if (G.table.built) serve('dish', 1);   // テーブルが 地図にあるときだけ、はじめの1皿
}

// 雪のマス（下の氷・上の雪・南の岸のつらら・雪のでこぼこ）。col：[下の色, 上の色] を決めるとき
export function landTile(add, X, Z, snowTop, southShore, bumps, col) {
  const rnd = ctx.rnd;
  add(1, .62, 1, X, -.61, Z, col ? col[0] : rnd() < .5 ? C.body : C.body2);
  if (snowTop) add(1, .3, 1, X, -.15, Z, col ? col[1] : [C.snow, C.snow2, C.snow3][Math.floor(rnd() * 3)]);
  if (southShore) for (let k = 0; k < 2; k++) if (rnd() < .6) add(.1, .14 + rnd() * .12, .06, X - .3 + rnd() * .6, -.36, Z + .52, 0xe9f6ff);
  if (bumps && rnd() < .28) add(.2 + rnd() * .12, .1, .16 + rnd() * .1, X - .3 + rnd() * .6, .05, Z - .3 + rnd() * .6, 0xffffff);
}

// 海にうかぶ小さな氷（かざり）
function floes(R) {
  const G = ctx.G, rnd = ctx.rnd, { ox, oy } = mapOrigin(), w = MAP.rows[0].length + 12, h = MAP.rows.length + 12;   // 島のまわり6マスの海に
  for (let i = 0, n = 0; i < 60 && n < 8; i++) {
    const x = ox - 6 + Math.floor(rnd() * w), y = oy - 6 + Math.floor(rnd() * h); let near = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c2 = (R[y + dy] || '')[x + dx]; if (c2 && c2 !== '~') near = true; }
    if (near || (R[y] && R[y][x] && R[y][x] !== '~')) continue;
    G.floes.push({ m: bx(G.world, .5 + rnd() * .4, .12, .4 + rnd() * .3, G.gr.wx(x), -.52, G.gr.wz(y), C.snow2), ph: rnd() * 6 }); n++;
  }
}

// ほれる物（p：中に仲間・grow：にょきっと生える・ore：true か 'stone' で いしの岩・'wood' で 雪の木・'shell' 貝・'kelp' 海そう・'berry' ベリーの しげみ・'yu' 湯の わき口・'glacier' あおい氷）
const FIELD = { wood: r => decorModel('tree', r), stone: () => oreModel(), shell: shellNode, kelp: kelpNode, berry: berryNode, yu: yuNode, glacier: glacierNode };
export const nodeModel = (give, p) => FIELD[give] ? FIELD[give](ctx.rnd) : iceModel(p);
export function mkIce(x, y, p, grow, ore) {
  const G = ctx.G, give = typeof ore === 'string' ? ore : ore ? 'stone' : 'ice', g = nodeModel(give, p);
  g.position.set(G.gr.wx(x), 0, G.gr.wz(y)); g.userData.pick = { kind: 'tile', x, y };
  const b = { x, y, p: give === 'ice' && p, hp: HP[give] || 3, g, shake: 0, grow: grow ? 0 : 1, give };
  if (grow) g.scale.setScalar(.01);
  G.ice.set(G.gr.key(x, y), b); G.world.add(g); G.pick.push(g); return b;
}
export function removeIce(b) {
  const G = ctx.G; G.ice.delete(G.gr.key(b.x, b.y)); G.world.remove(b.g);
  const i = G.pick.indexOf(b.g); if (i >= 0) G.pick.splice(i, 1);
}

// カメラが映してよい範囲＝陸の外わく＋1.4マス
export function landBounds() {
  const G = ctx.G; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) if (G.grid[y][x] !== '~') {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const m = 1.4, { wx, wz } = G.gr;
  ctx.camApi.setBounds(wx(x0) - .5 - m, wx(x1) + .5 + m, wz(y0) - .5 - m, wz(y1) + .5 + m);
  // 影をつける範囲も 陸に合わせる（広い海ぜんぶに つけると 影が あらくなる）
  ctx.stage.shadowBox(Math.max(-wx(x0), wx(x1), -wz(y0), wz(y1)) + 7);
}

// ペンギンが立っている・これから通るマス
export function occupied() {
  const G = ctx.G, gr = G.gr, s = new Set();
  for (const e of allEnts()) {
    const [x, y] = tileOf(e); s.add(gr.key(x, y));
    if (e.stand) s.add(gr.key(e.stand[0], e.stand[1]));
    for (const p of e.path) s.add(gr.key(p[0], p[1]));
    for (const o of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) {
      const x2 = Math.floor(e.pos.x + o[0] + G.W / 2), y2 = Math.floor(e.pos.z + o[1] + G.H / 2);
      if (gr.inside(x2, y2)) s.add(gr.key(x2, y2));
    }
  }
  return s;
}

// 夜が明けたら、ほった所に氷が また生える（1つずつ にょきっ）
export function regrowAll() {
  const G = ctx.G; G.regrowQ = G.field.filter(([x, y, , , home]) => (!home || TUNE.homeRegrow) && !G.ice.has(G.gr.key(x, y))).sort(() => ctx.rnd() - .5);   // 本島は 整地したら そのまま（12/13）
  return G.regrowQ.length;
}
function regrowOne() {
  const G = ctx.G, gr = G.gr, occ = occupied();
  while (G.regrowQ.length) {
    const [x, y, , kind] = G.regrowQ.shift(), k = gr.key(x, y);
    if (!walk(x, y) || occ.has(k) || G.bmap.has(k) || G.cargo.has(k)) continue;
    if (regrowCuts(x, y)) continue;   // 生えると 道が ふさがる所は、つぎの 夜明けまで まつ
    let frozen = 0; for (const b of G.ice.values()) if (b.p) frozen++;
    mkIce(x, y, !kind && G.helpers.length + frozen < MAP.cap && ctx.rnd() < TUNE.frozenChance, true, kind); return;
  }
}

export function updWorld(dt) {
  const G = ctx.G, gr = G.gr, t = ctx.t;
  for (const b of G.ice.values()) {
    if (b.grow < 1) { b.grow = Math.min(1, b.grow + dt * 2.2); b.g.scale.setScalar(Math.max(.01, ease(b.grow))); }
    if (b.p && TUNE.gataSec && (b.gata = (b.gata ?? 2 + Math.random() * 3) - dt) <= 0) { b.gata = TUNE.gataSec * (.6 + Math.random() * .8); b.shake = .32; b.hop = 1; }   // こおった なかまは たまに ガタッ（12/14・見た目だけ）
    if (b.shake > 0) { b.shake = Math.max(0, b.shake - dt); b.g.position.x = gr.wx(b.x) + Math.sin(b.shake * 90) * .05 * (b.shake / .18); if (b.hop) b.g.position.y = b.shake ? Math.abs(Math.sin(b.shake * 30)) * .07 * (b.shake / .32) : (b.hop = 0); }
  }
  if (G.regrowQ && G.regrowQ.length) { G.regrow -= dt; if (G.regrow <= 0) { G.regrow = TUNE.regrowGap; regrowOne(); } }
  // できた建物が、上から ぽんと おりてくる
  for (let i = G.anims.length - 1; i >= 0; i--) {
    const a = G.anims[i]; a.t += dt; const k = Math.min(1, a.t / .55); a.g.position.y = 2.8 * (1 - bounce(k));
    if (k >= 1) { G.anims.splice(i, 1); ctx.fx.chips(a.g.position, 0xffffff, 12, 1.4); }
  }
  for (const f of G.floes) { f.m.position.y = -.52 + Math.sin(t * 1.5 + f.ph) * .025; f.m.rotation.y = Math.sin(t * .4 + f.ph) * .08; }
  for (const f of G.flags) f.rotation.y = Math.sin(t * 3) * .25;
}
