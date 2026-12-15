// ペンギン島：建てる物（置けるか・工事・できあがり・こわす・移す・工事の札）
import { T } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { BUILDINGS } from './data/buildings.js';
import { ITEMS } from './data/items.js';
import { buildingModel, siteModel } from './models/buildings.js';
import { DIRS, addChute, removeChute, addNet, removeNet } from './logistics.js';
import { updStock, setupKitchen, setupTable, addNigi, addStock, addOver } from './kitchen.js';
import { TOOLS } from './data/tools.js';
import { updHud } from './hud.js';
import { allEnts, tileOf } from './penguins.js';
import { assignHomes, kickOut } from './life.js';
import { sfx } from './sound.js';
import { cutDeco } from './world.js';
import { stageUp } from './stage.js';
import { STAGES } from './data/stages.js';
import { sproutSize } from './plant.js';
import { cheer } from './acts.js';

// 回したときの大きさ [横, 縦]
export const dims = (def, rot) => rot % 2 ? [def.h, def.w] : [def.w, def.h];
export const bAt = (x, y) => ctx.G.bmap.get(ctx.G.gr.key(x, y));
export const blocks = def => !def.road && !def.chute && !def.on;
export const center = b => ({ X: ctx.G.gr.wx(b.x) + (b.w - 1) / 2, Z: ctx.G.gr.wz(b.y) + (b.h - 1) / 2 });
export const total = b => TUNE.buildTime * b.w * b.h * (b.def.big ? TUNE.bigBuild : 1);
const iname = k => ITEMS[k] ? ITEMS[k].name : k;

// 建てられるか（Lv と、使えるようになった物）
export const unlocked = def => !lockText(def);
// 建てられない わけ（建てられるときは ''）
export function lockText(def) {
  const G = ctx.G, type = Object.keys(BUILDINGS).find(k => BUILDINGS[k] === def);
  if (G.lv < def.lv) return 'Lv' + def.lv + 'で';
  if (def.big && (G.stage || 1) < def.big) return 'まだ 先';
  if (def.stage && (G.stage || 1) < def.stage) return STAGES[def.stage] ? STAGES[def.stage].name + 'で' : 'まだ 先';
  if (def.need && !G.unlock.has(def.need)) return (TOOLS.find(t => 't_' + t.id === def.need)?.name || ITEMS[def.need]?.name || def.need) + 'が いる';
  if (def.after && !G.blds.some(b => b.type === def.after && !b.site)) return BUILDINGS[def.after].name + 'の あとで';
  if (def.max && G.blds.filter(b => b.type === type).length >= def.max) return 'もう あるよ';
  if (def.lanterns) { const n = G.blds.filter(b => b.type.startsWith('lantern') && !b.site).length; if (n < def.lanterns) return 'ランタンが あと' + (def.lanterns - n); }   // F：やぐらは 島に ランタンが いる
  if (def.meisho && G.blds.some(b => b.def.meisho && b.site)) return '名所の 工事中';   // F：名所は 1つずつ
  return '';
}

// 前の面に接するマス（入口の前）
export function doorTiles(x, y, w, h, rot) {
  const [dx, dy] = DIRS[rot], out = [];
  if (dy) { const yy = dy > 0 ? y + h : y - 1; for (let i = 0; i < w; i++) out.push([x + i, yy]); }
  else { const xx = dx > 0 ? x + w : x - 1; for (let j = 0; j < h; j++) out.push([xx, y + j]); }
  return out;
}
// 入口：立つマス (sx,sy) と、入口の点 (X,Z)
export function doorOf(b) {
  const gr = ctx.G.gr, [dx, dy] = DIRS[b.rot];
  const ts = doorTiles(b.x, b.y, b.w, b.h, b.rot).filter(([a, c]) => gr.walk(a, c)); if (!ts.length) return null;
  const t = ts[Math.floor(ts.length / 2)], c = center(b);
  return { sx: t[0], sy: t[1], X: c.X + dx * (b.w / 2 - .1), Z: c.Z + dy * (b.h / 2 - .1) };
}

// 置けないわけ（置けるときは ''）。x,y：左上のマス。skip：移している建物
export function whyNot(type, x, y, rot, skip) {
  const G = ctx.G, gr = G.gr, def = BUILDINGS[type], [w, h] = dims(def, rot);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x + i, Y = y + j; if (!gr.inside(X, Y)) return '置けないよ';
    const k = gr.key(X, Y), c = G.grid[Y][X], b = G.bmap.get(k);
    if (b && b !== skip) return 'ふさがってるよ';
    if (def.on === 'sea') { if (c !== '~' || G.reserved.has(k)) return '岸の 前の 海に 置いてね'; continue; }
    if (def.on) { if (c !== def.on) return 'つり穴に 置いてね'; continue; }
    const q = G.ice.get(k);   // 大工事も ほかと 同じ：木・氷・岩の 上には 置けない（陸の あいた所だけ・12/15）
    if (c !== '.' || q || G.cargo.has(k)) return c === '~' ? '海には 置けないよ' : '置けないよ';
  }
  if (def.door) {
    const ok = doorTiles(x, y, w, h, rot).some(([a, c]) => gr.walk(a, c) || (skip && bAt(a, c) === skip));
    if (!ok) return '入口を あけてね';
  }
  if (def.pier && pierRot(x, y) < 0) return '岸に つけてね';
  if (def.shore && !rectAround(x, y, w, h).some(([a, c]) => gr.inside(a, c) && G.grid[c][a] === '~')) return '海の そばに 置いてね';
  return '';
}
const rectAround = (x, y, w, h) => { const o = []; for (let i = 0; i < w; i++) o.push([x + i, y - 1], [x + i, y + h]); for (let j = 0; j < h; j++) o.push([x - 1, y + j], [x + w, y + j]); return o; };

// 桟橋の向き（DIRS の番号）：うしろが 歩ける岸（か 桟橋）・前が 海。むりなら -1
export function pierRot(x, y) {
  const G = ctx.G, gr = G.gr, sea = (a, c) => gr.inside(a, c) && G.grid[c][a] === '~' && !G.reserved.has(gr.key(a, c));
  for (let r = 0; r < 4; r++) { const [dx, dy] = DIRS[r]; if (gr.walk(x - dx, y - dy) && sea(x + dx, y + dy)) return r; }
  return -1;
}
// 桟橋の 前の海（沖づりの的）
export const pierFront = b => { const [dx, dy] = DIRS[b.rot]; return [b.x + dx, b.y + dy]; };
// 桟橋を 海に のせる（on）・はずす。のっている間は マスと 前の海を あけておく（流氷が くっつかない）。できたら 歩ける P
function pierOn(b, on) {
  const G = ctx.G, gr = G.gr, [fx, fy] = pierFront(b);
  for (const [a, c] of [[b.x, b.y], [fx, fy]]) { if (on) G.reserved.add(gr.key(a, c)); else G.reserved.delete(gr.key(a, c)); }
  if (!b.site) G.grid[b.y][b.x] = on ? 'P' : '~';
}

// 材料がたりるか（たりないときは、たりない物の名前）
export function lack(def) {
  const s = ctx.G.kitchen.stock;
  return Object.entries(def.cost).filter(([k, n]) => (s[k] || 0) < n).map(([k]) => iname(k));
}
export function pay(def) { const s = ctx.G.kitchen.stock; for (const [k, n] of Object.entries(def.cost)) s[k] -= n; updStock(); updHud(); }
export const costText = def => Object.entries(def.cost).map(([k, n]) => iname(k) + n).join(' ');

// マスに しるしをつける・はずす
function mark(b, on) {
  const G = ctx.G, gr = G.gr;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) {
    const k = gr.key(b.x + i, b.y + j);
    if (on) { G.bmap.set(k, b); if (blocks(b.def)) G.built.add(k); if (b.def.road) G.roads.add(k); }
    else { G.bmap.delete(k); G.built.delete(k); G.roads.delete(k); }
  }
  if (!on) return;
  // 上に立っていた子は となりへ ぴょん・通る道がかかった子は 考えなおす
  if (!blocks(b.def)) return;
  for (const e of allEnts()) {
    if (e.inside) continue;   // イグルーの中で ねている子は そのまま
    const [x, y] = tileOf(e), inside = G.built.has(gr.key(x, y));
    if (inside) { const a = nearFree(x, y); if (a) { e.pos.x = gr.wx(a[0]); e.pos.z = gr.wz(a[1]); e.stand = a; e.pop = .35; } }
    if (inside || e.path.some(([px, py]) => G.built.has(gr.key(px, py)))) { e.path = []; e.state = 'idle'; e.t = .2; }
  }
}
// 桟橋が なくなる：上に いた子は 岸へ ぴょん
function pierOff(b) {
  const G = ctx.G, gr = G.gr;
  for (const e of allEnts()) {
    const [x, y] = tileOf(e); if (x !== b.x || y !== b.y) continue;
    const a = nearFree(x, y); if (a) { e.pos.x = gr.wx(a[0]); e.pos.z = gr.wz(a[1]); e.stand = a; e.pop = .35; }
    e.path = []; e.state = 'idle'; e.t = .2; e.target = null;
  }
}
function nearFree(x, y) {
  const gr = ctx.G.gr; for (let r = 1; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (gr.walk(x + dx, y + dy)) return [x + dx, y + dy];
  return null;
}

function setPos(b) {
  const c = center(b); b.g.position.set(c.X, 0, c.Z); b.m.rotation.y = b.rot * Math.PI / 2;
  b.g.userData.pick = { kind: 'tile', x: b.x, y: b.y };
}

// 置く。done：工事なしで すぐできあがり（材料は先に払っておく）
// 建てる所の かざり（氷の柱）を かたづける（木・氷・岩の 上には 置けない＝whyNot）
function cutUnder(x, y, w, h) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cutDeco(x + i, y + j);
}

// 工事の札の はば（字や 大きさが かわったら はかりなおす・12/15 Codex #7 の 6）
const tagRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(es => { for (const e of es) e.target._w = e.target.offsetWidth; }) : null;
function dropTag(b) { if (!b.tag) return; tagRO?.unobserve(b.tag); b.tag.remove(); b.tag = null; }

export function place(type, x, y, rot, done, col) {
  const G = ctx.G, def = BUILDINGS[type]; if (def.norot) rot = 0; if (def.pier) rot = Math.max(0, pierRot(x, y)); const [w, h] = dims(def, rot); ctx.saveSoon?.();
  cutUnder(x, y, w, h);
  const b = { id: ++G.bid, type, def, x, y, w, h, rot, site: !done, have: {}, t: 0, pop: 0, g: new T.Group(), m: buildingModel(type, col) };
  if (def.paint != null) b.col = col ?? def.paint;   // 色を えらべる かざり（12/15・セーブの 9つめ）
  b.g.add(b.m); setPos(b); G.world.add(b.g); G.pick.push(b.g); G.blds.push(b); mark(b, true); if (def.pier) pierOn(b, true);
  if (done) { b.m.position.y = 2.8; G.anims.push({ g: b.m, t: 0 }); finish(b, true); }
  else {
    b.frame = siteModel(w, h); b.g.add(b.frame); siteLook(b);
    b.tag = document.createElement('div'); b.tag.className = 'tag'; document.getElementById('fx').appendChild(b.tag); tagRO?.observe(b.tag);
    ctx.fx.chips(b.g.position, 0xd9b98a, 8, 1);
  }
  return b;
}

// できあがり
export function finish(b, quiet) {
  b.site = false; b.t = total(b); siteLook(b); ctx.saveSoon?.();
  if (b.frame) { b.g.remove(b.frame); b.frame = null; }
  dropTag(b);
  if (b.def.chute) addChute(b);
  if (b.def.on === 'F') addNet(b);
  if (b.def.pier) pierOn(b, true);
  if (b.def.home) assignHomes();
  if (b.def.kitchen) setupKitchen(b);
  if (b.def.table) setupTable(b);
  if (b.def.plant) { b.day ??= ctx.G.day; sproutSize(b); }   // 苗木：植えた日（TUNE.sapDays 日で 木に・plant.js）
  // はじめて建てた物は にぎわい+1
  if (!quiet && !ctx.G.unlock.has('b_' + b.type)) { ctx.G.unlock.add('b_' + b.type); addNigi(1); }
  if (!quiet) { sfx('done', b.g.position); b.pop = .6; ctx.fx.chips(b.g.position, 0xffffff, 16, 1.6); ctx.fx.hearts(b.g.position); ctx.fx.toast(b.def.name + 'が できた！'); cheer(b.g.position); }   // そばの なかまが はくしゅ（acts.js）
  if (b.def.big && !quiet) stageUp(b);
  updHud();
}

// この 建物へ 行く・ここで 働く 子を とめる（こわす・移す・12/15 Codex #5 の 2・13）。なかまは つぎの こまで 考えなおす
function letGo(b, x0, y0, w, h) {
  for (const e of allEnts()) {
    const t = e.target, inR = t && t.x >= x0 && t.x < x0 + w && t.y >= y0 && t.y < y0 + h;
    if (e.job?.b !== b && !(inR && (e.state === 'walk' || e.state === 'work') && t.kind !== 'home')) continue;
    e.job = null; e.path = []; e.target = null; e.state = 'idle'; e.t = 0;
  }
}

// かたづける（材料はもどる・noBack：もどさない〔苗木が 木に なった〕）
export function removeB(b, noBack) {
  const G = ctx.G, back = noBack ? {} : b.site ? b.have : b.def.cost; ctx.saveSoon?.();
  letGo(b, b.x, b.y, b.w, b.h);
  if (b.def.chute) removeChute(b);
  if (b.def.on === 'F') { netFish(b); removeNet(b); }
  if (b.def.pier) { pierOn(b, false); pierOff(b); }
  kickOut(b); mark(b, false);
  G.world.remove(b.g); G.blds.splice(G.blds.indexOf(b), 1);
  const i = G.pick.indexOf(b.g); if (i >= 0) G.pick.splice(i, 1);
  dropTag(b);
  for (const e of allEnts()) if (e.job && e.job.b === b) e.job = null;
  for (const [k, n] of Object.entries(back)) { const c = addStock(k, n); for (let i = c; i < n && addOver(k, true); i++); }   // こわした あとの 上限で（倉庫）。多い分は 調理台の そばへ（上限を こえても）
  if (b.def.home) assignHomes();
  if (!noBack) ctx.fx.chips(b.g.position, 0xffffff, 10, 1.2); updStock(); updHud();
}

// しかけ網に たまった魚は ためた物へ（こわす・移す）
function netFish(b) { const n = ctx.G.nets.get(ctx.G.gr.key(b.x, b.y)); if (n?.fish) { const c = addStock('fish', n.fish); for (let i = c; i < n.fish && addOver('fish', true); i++); n.fish = 0; b.m.userData.basket?.clear(); updStock(); } }

// 移す（工事のとちゅうでも、そのまま）
export function moveB(b, x, y, rot, col) {
  kickOut(b); ctx.saveSoon?.(); letGo(b, b.x, b.y, b.w, b.h);
  for (const e of allEnts()) if (e.play?.b === b && e.state === 'play') { e.play.full = true; e.t = 1e9; }   // あそんでいる子は おしまい（にぎわいは なし）
  if (b.def.chute && !b.site) removeChute(b);
  if (b.def.on === 'F' && !b.site) { netFish(b); removeNet(b); }
  if (b.def.pier) { pierOn(b, false); pierOff(b); rot = Math.max(0, pierRot(x, y)); }
  mark(b, false);
  const [w, h] = dims(b.def, rot); Object.assign(b, { x, y, w, h, rot }); cutUnder(x, y, w, h); if (b.def.pier) pierOn(b, true);
  if (b.frame) { b.g.remove(b.frame); b.frame = siteModel(w, h); b.g.add(b.frame); }
  if (b.def.paint != null && col != null && col !== b.col) { b.g.remove(b.m); b.m = buildingModel(b.type, col); b.g.add(b.m); b.col = col; siteLook(b); }   // 色を かえた（12/15）
  setPos(b); mark(b, true); b.g.visible = true; b.pop = .4;
  if (b.def.chute && !b.site) addChute(b);
  if (b.def.on === 'F' && !b.site) addNet(b);
  if (b.def.home) assignHomes();
}

// ---------- 工事 ----------
// 工事中の見た目：ふつうは 下から のびる（トントンの進み）。大工事は 運んだ材料で 土台 → 骨組み・できたら 完成（模型の userData.stages）
const got = b => { let h = 0, n = 0; for (const [k, c] of Object.entries(b.def.cost)) { n += c; h += Math.min(c, b.have[k] || 0); } return n ? h / n : 1; };
export function siteLook(b) {
  const st = b.m.userData.stages;
  if (!st) { b.m.scale.y = b.site ? Math.max(.02, (b.t || 0) / total(b)) : 1; return; }
  const p = b.site ? got(b) : 1; st[0].visible = p >= .15; st[1].visible = p >= .6; st[2].visible = !b.site;
}
export const sites = () => ctx.G.blds.filter(b => b.site);
// e 以外が頭にのせて運んでいる、その工事の材料
function onTheWay(b, k) { let n = 0; for (const e of allEnts()) if (e.job && e.job.b === b) for (const c of e.carry) if (c === k) n++; return n; }
// まだ運ばないといけない物 { k: 数 }
export function stillNeed(b) {
  const out = {};
  for (const [k, n] of Object.entries(b.def.cost)) { const r = n - (b.have[k] || 0) - onTheWay(b, k); if (r > 0) out[k] = r; }
  return out;
}
export const ready = b => Object.entries(b.def.cost).every(([k, n]) => (b.have[k] || 0) >= n);

// リーダー：上の欄（ためた物）から そのまま 工事に 入れる（12/14 しょーくん）。入れた物 {k: 数}
export function putStock(b) {
  const s = ctx.G.kitchen.stock, got = {};
  for (const [k, n] of Object.entries(stillNeed(b))) { const m = Math.min(n, s[k] || 0); if (m) { s[k] -= m; b.have[k] = (b.have[k] || 0) + m; got[k] = m; } }
  if (Object.keys(got).length) { ctx.fx.chips(b.g.position, 0xd9b98a, 6, 1); siteLook(b); updStock(); updHud(); }
  return got;
}
// 運んできた物を工事に入れる。入れた数
export function putIn(b, e) {
  let n = 0;
  for (let i = e.carry.length - 1; i >= 0; i--) {
    const k = e.carry[i]; if ((b.have[k] || 0) < (b.def.cost[k] || 0)) { b.have[k] = (b.have[k] || 0) + 1; e.carry.splice(i, 1); n++; }
  }
  if (n) { ctx.fx.chips(b.g.position, 0xd9b98a, 4 + n, 1); siteLook(b); }
  return n;
}

// トントン（たたく子の数だけ早い）。できたら true
export function hammer(b, dt) {
  if (!b.site) return true;
  b.t += dt; siteLook(b);
  if (b.t >= total(b)) { finish(b); return true; }
  return false;
}

// 毎こま：できたときの ぷるん・工事の札の場所と中身
export function updBuild(dt) {
  const G = ctx.G, s = G.kitchen.stock, fxW = document.getElementById('fx').clientWidth;
  for (const b of G.blds) {
    if (b.pop > 0) { b.pop = Math.max(0, b.pop - dt); const k = Math.sin(b.pop / .6 * Math.PI) * b.pop; b.m.scale.set(1 + k * .25, (b.site && !b.def.big ? Math.max(.02, (b.t || 0) / total(b)) : 1) * (1 - k * .2), 1 + k * .25); }   // 工事中は 工事の高さのまま
    if (!b.tag) continue;
    // 工事の札：材料は 絵と数だけ（たりない物は 赤く）
    let txt;
    if (ready(b)) txt = 'トントン ' + Math.floor(b.t / total(b) * 100) + '%';
    else txt = Object.entries(b.def.cost).map(([k, n]) => {
      const h = b.have[k] || 0, no = h < n && !(s[k] > 0) && !onTheWay(b, k);
      return `<span${no ? ' class="lack"' : ''}>${ITEMS[k]?.icon || iname(k)}${h}/${n}</span>`;
    }).join('');
    if (b.tagS !== txt) { b.tagS = txt; b.tag.innerHTML = txt; b.tag._w = b.tag.offsetWidth; }
    // 画面の はしで 切れないように 中へ。工事が 画面の 外なら 札も かくす（12/15 Codex #5 の 20）
    const [x, y] = ctx.camApi.project({ x: b.g.position.x, y: 1.5, z: b.g.position.z }), hw = (b.tag._w || 0) / 2 + 4, off = x < -8 || x > fxW + 8;
    if (b.tagOff !== off) { b.tagOff = off; b.tag.style.visibility = off ? 'hidden' : ''; }
    b.tag.style.transform = `translate(${Math.max(hw, Math.min(fxW - hw, x))}px,${y}px) translate(-50%,-100%)`;
  }
}
