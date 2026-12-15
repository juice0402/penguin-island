// ペンギン島：漂流（流氷が流れてきて島にくっつく・のってきた物をひろう）
import { T, batch } from '../engine/core.js';
import { D4 } from '../engine/grid.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { MAP } from './data/maps.js';
import { PLANS, SHAPES, CARGO, FIRST } from './data/drift.js';
import { ITEMS } from './data/items.js';
import { C } from './data/colors.js';
import { cargoModel } from './models/cargo.js';
import { mkIce, landTile, landBounds } from './world.js';
import { tileOf } from './penguins.js';
import { updHud, flyBar, fullHint, hint } from './hud.js';
import { addStock, updStock, addOver, fitsAll } from './kitchen.js';
import { sfx } from './sound.js';
import { spawnLand, dockLand, mergeLand } from './lands.js';
import { openChest } from './visits.js';
import { reachNow } from './way.js';

// opts.plan：のってくる物（なければ材料をランダム・いしの岩は Lv5 から）  opts.shape：[横, 縦]  opts.near：リーダーの近くにくっつける  opts.dur：着くまでの秒  opts.toast：お知らせ
export function spawnDrift(opts = {}) {
  const G = ctx.G, gr = G.gr, rnd = ctx.rnd, W = G.W, H = G.H;
  const [w, h] = opts.shape || SHAPES[Math.floor(rnd() * SHAPES.length)];
  const land = (x, y) => gr.inside(x, y) && G.grid[y][x] !== '~', cands = [], R = reachNow();
  const ok2 = (x, y) => gr.inside(x, y) && R[y * W + x];   // 歩いて 行ける マス（岩・つり穴・建物だけに くっつくと 行けない）
  for (let y = 1; y + h < H; y++) for (let x = 1; x + w < W; x++) {
    let ok = true, touch = 0;
    for (let j = 0; j < h && ok; j++) for (let i = 0; i < w; i++) {
      const X = x + i, Y = y + j;
      if (G.grid[Y][X] !== '~' || G.reserved.has(gr.key(X, Y))) { ok = false; break; }
      for (const [dx, dy] of D4) if (ok2(X + dx, Y + dy)) touch++;
    }
    if (ok && touch) cands.push([x, y]);
  }
  if (!cands.length) return null;
  let pick = cands[Math.floor(rnd() * cands.length)];
  if (opts.near) {
    const [px, py] = tileOf(G.player); let bd = 1e9;
    for (const c of cands) { const d = Math.abs(c[0] + w / 2 - px) + Math.abs(c[1] + h / 2 - py); if (d < bd) { bd = d; pick = c; } }
  }
  const [x0, y0] = pick;
  // 島のまん中から外へ向かう向きの、遠くから流れてくる
  let lx = 0, ly = 0, n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (land(x, y)) { lx += x; ly += y; n++; }
  let dx = x0 + w / 2 - lx / n, dy = y0 + h / 2 - ly / n; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  const plans = PLANS.filter(p => G.lv >= 5 || !p.includes('ore')), plan = opts.plan || plans[Math.floor(rnd() * plans.length)]; if (!opts.again) G.driftN++;   // 開き直して また 流れる物は 数えない
  const g = new T.Group(), S = [], tiles = [], add = (a, b, c, d, e, f, col) => S.push([a, b, c, d, e, f, col]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x0 + i, Y = y0 + j; tiles.push([X, Y]); G.reserved.add(gr.key(X, Y));
    landTile(add, gr.wx(X), gr.wz(Y), true, false, true, [rnd() < .5 ? C.floe : C.floe2, rnd() < .5 ? C.floeTop : C.floeTop2]);
  }
  const bm = batch(S, g);
  let frozen = 0; for (const b of G.ice.values()) if (b.p) frozen++;
  const order = tiles.slice().sort(() => rnd() - .5), cargo = [];
  plan.forEach((k, i) => {
    if (i >= order.length) return;
    if (CARGO[k].frozen) { if (G.helpers.length + frozen >= MAP.cap) k = 'wood'; else frozen++; }
    const [X, Y] = order[i], m = cargoModel(k); m.position.set(gr.wx(X), 0, gr.wz(Y));
    if (!CARGO[k].frozen) m.rotation.y = (rnd() - .5) * .6;
    g.add(m); cargo.push({ kind: k, x: X, y: Y, m });
  });
  const D = TUNE.driftDist; g.position.set(dx * D, 0, dy * D); G.world.add(g);
  const d = { g, tiles, cargo, ox: dx * D, oz: dy * D, t: 0, dur: opts.dur || D / TUNE.driftSpeed, toast: opts.toast, S, bm };
  G.drifts.push(d); ctx.fx.toast(opts.toast || 'なにか ながれてくる！');
  return d;
}

function dock(d) {
  if (d.land) return dockLand(d);   // 段階の 大きな土地
  const G = ctx.G, gr = G.gr; d.g.position.set(0, 0, 0);
  d.g.remove(d.bm); d.bm.dispose(); mergeLand(d.S);   // 地面は 土地の まとめ描きへ（流氷が ふえても 描く回数が ふえない・12/15 Codex #5 の 18）
  for (const [x, y] of d.tiles) { G.grid[y][x] = '.'; G.reserved.delete(gr.key(x, y)); }
  for (const c of d.cargo) {
    const cg = CARGO[c.kind];
    if (cg.frozen || cg.ore || cg.node) { d.g.remove(c.m); mkIce(c.x, c.y, !!cg.frozen, false, cg.node === 'ice' ? false : cg.node || !!cg.ore); }   // 生えなおさない（G.field に 入れない）
    else G.cargo.set(gr.key(c.x, c.y), c);
  }
  const ct = d.tiles[0]; ctx.fx.chips({ x: gr.wx(ct[0]), z: gr.wz(ct[1]) }, 0xffffff, 10, 1.4);
  ctx.fx.toast('島が ひろがった！'); landBounds();
  if (!G.helpers.length) {   // はじめての なかまが ついた →「こおった なかまを ほろう」・リーダーと なかまの まん中へ カメラを すーっと
    hint(); const f = d.cargo.find(c => CARGO[c.kind].frozen);
    if (f && ctx.mode !== 'build') look = { p: new T.Vector3((gr.wx(f.x) + G.player.pos.x) / 2, 0, (gr.wz(f.y) + G.player.pos.z) / 2), t: 1.4 };
  }
}

// こおった なかまが 島と 海に 何人 まっているか（なかまの 数の 上限に 入れる・旅のペンギンも・12/15 Codex #5 の 11）
export function frozenWaiting() {
  const G = ctx.G; let n = 0; for (const b of G.ice.values()) if (b.p) n++;
  for (const d of G.drifts) for (const c of d.cargo || []) if (CARGO[c.kind].frozen) n++;
  return n;
}

let qWait = 0;   // ごほうびの流氷を 置ける海がないときは 5秒あとに また
let look = null;   // はじめての なかまの 流氷が ついたとき、カメラを すーっと（{ p, t }）
// はじめての なかま（12/14 しょーくん）：木のピッケルが できたら、こおった なかまの 流氷が くる（助けたら はじめの ヒントは おしまい）
// 前の セーブで もう なかまが いる・こおった なかまが 島か 海に いるときは 来ない。場面（?scene=）では 来ない
const inScene = /[?&]scene=/.test(location.search) || /scene=/.test(location.hash);
function firstFriend(G) {
  G.unlock.add('f1'); if (inScene || G.helpers.length) return;
  const wait = [...G.ice.values()].some(b => b.p) || G.drifts.some(d => d.cargo?.some(c => CARGO[c.kind].frozen)) || G.driftQ.some(q => q.plan?.includes('frozen'));
  if (!wait) G.driftQ.unshift(FIRST);
}
export function updDrift(dt) {
  const G = ctx.G; G.driftT -= dt;
  if (!G.unlock.has('f1') && G.unlock.has('t_pick')) firstFriend(G);
  if (look) { look.t -= dt; ctx.camApi.follow(look.p, Math.min(1, dt * 3)); if (look.t <= 0 || ctx.mode === 'build') look = null; }
  // Lv のごほうびの流氷・段階の土地（お祝いの あと）を先に。なければ、時間で材料の流氷
  // 先頭が 置けないときは うしろの物を 先に（先頭は のこして また ためす・12/15 Codex #5 の 3）
  if (!G.drifts.length && G.driftQ.length && !G.fest && (qWait -= dt) <= 0) {
    const i = G.driftQ.findIndex(q => q.land ? spawnLand(q.land) : spawnDrift({ plan: q.plan, shape: q.shape, toast: q.toast, near: true, again: q.again }));
    if (i >= 0) G.driftQ.splice(i, 1); else qWait = 5;
  }
  else if (G.driftT <= 0 && !G.drifts.length) { G.driftT = TUNE.driftEvery * (G.blds.some(b => b.def.drift && !b.site) ? TUNE.lightDrift : 1); spawnDrift(); }   // 灯台が あると 早く
  for (let i = G.drifts.length - 1; i >= 0; i--) {
    const d = G.drifts[i]; d.t += dt; const k = Math.min(1, d.t / d.dur), e = 1 - Math.pow(1 - k, 3);
    d.g.position.set(d.ox * (1 - e), Math.sin(ctx.t * 1.6) * .04 * (1 - k), d.oz * (1 - e));
    if (k >= 1) { G.drifts.splice(i, 1); dock(d); }
  }
}

// リーダーがのってきた物の上を通ったら、ひろう
export function pickupAt(P) {
  const G = ctx.G, gr = G.gr, [x, y] = tileOf(P), k = gr.key(x, y), c = G.cargo.get(k); if (!c) return;
  const def = CARGO[c.kind], give = def.give || [];
  // リーダーは 上の欄へ すぐ入る（12/14）。ぜんぶ いっぱいなら ひろわない
  if (give.length && !fitsAll(give)) {   // ぜんぶ 入らなければ ひろわない（調理台の そばも いっぱい・12/15 Codex #7 の 3）
    if (!c.warned) { c.warned = true; fullHint(); }
    return;
  }
  G.cargo.delete(k); c.m.parent?.remove(c.m); sfx('pickup', P.pos);
  const got = {}; for (const a of give) if (addStock(a, 1)) got[a] = (got[a] || 0) + 1; else addOver(a);   // 入らない分は 調理台の そばへ（fitsAll で 入ると わかっている）
  if (give.length) { updStock(); ctx.fx.float(Object.entries(got).map(([a, m]) => (ITEMS[a] ? ITEMS[a].name : a) + '+' + m).join(' '), P.pos, 1.3); }
  if (def.treasure) openChest(P);   // 宝箱
  if (def.unlock && !G.unlock.has(def.unlock)) {
    G.unlock.add(def.unlock);
    if (def.big) ctx.fx.float(def.big, P.pos, 1.3, 'big');
    if (def.toast) ctx.fx.toast(def.toast);
    updHud();
  }
  for (const a in got) flyBar(a, P.pos);
}
