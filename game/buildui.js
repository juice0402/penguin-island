// ペンギン島：建てるモード（神さま視点・建物のカードを 島へ ひっぱって置く・うすい見本・「ここに 建てる？」の札・移す・こわす）
import { ctx } from './state.js';
import { BUILDINGS, CATS } from './data/buildings.js';
import { ITEMS } from './data/items.js';
import { buildingModel, ghostModel } from './models/buildings.js';
import { PAINT } from './data/paint.js';
import { DIRS } from './logistics.js';
import { dims, whyNot, place, removeB, moveB, lack, pay, unlocked, lockText, bAt, pierRot } from './build.js';
import { closePanel, hint } from './hud.js';
import { wayNot } from './way.js';
import { sfx } from './sound.js';
import { iconImg } from './modelicon.js';
import { stockCapOf } from './kitchen.js';

const $ = id => document.getElementById(id);
const U = { tool: null, type: null, rot: 0, x: NaN, y: NaN, ghost: null, moving: null, cat: 'life', cd: null, grab: null, ask: false, noClick: 0, aw: 0, ah: 0 };
const LIFT = 46;   // カードから ひっぱる間、見本を 指の 少し上に 出す（指で かくれない）
const msg = t => { $('tMsg').textContent = t; };
const placing = () => U.tool === 'place' || U.tool === 'moving';

export function mountBuildUi() {
  $('buildBtn').addEventListener('click', openBuild);
  $('tray').addEventListener('click', e => {
    const tb = e.target.closest('[data-cat]'); if (tb) { seeCat(U.cat); U.cat = tb.dataset.cat; drawCards(); $('tCards').scrollLeft = 0; return; }
    const c = e.target.closest('[data-t]');
    if (c) { if (performance.now() - U.noClick > 400) pullTip(c); return; }   // カードは ひっぱって 置く（タップでは 出さない＝誤タップで 出ない）
    const a = e.target.closest('[data-b]')?.dataset.b; if (!a) return;
    if (a === 'close') closeBuild(); else setTool(U.tool === a ? null : a);
  });
  $('bAsk').addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'ok') confirm(); else if (a === 'rot') rotate(); else if (a === 'col') recolor(); else if (a === 'no') setTool(null);
  });
  const cards = $('tCards');
  cards.addEventListener('pointerdown', e => {
    const c = e.target.closest('[data-t]');
    if (c && !c.disabled && !U.cd && e.isPrimary) U.cd = { id: e.pointerId, x: e.clientX, y: e.clientY, t: c.dataset.t, el: c, on: false };
  });
  // うごかす・はなすは 画面の どこでも ひろう（カードの 外で はなしても のこらない・12/15 Codex #5 の 24）
  addEventListener('pointermove', cardMove);
  addEventListener('pointerup', cardUp);
  addEventListener('pointercancel', cardUp);
}

export function openBuild() {
  ctx.mode = 'build'; closePanel(); ctx.fx.unselect();
  $('tray').hidden = false; $('buildBtn').hidden = true; $('buildBtn').classList.remove('new'); $('hint').classList.add('off');
  const nw = CATS.find(([c]) => fresh(c)); if (nw) U.cat = nw[0];   // 新しい物のある タブから
  ctx.camApi.free = true; setTool(null); drawCards(); $('tCards').scrollLeft = 0;
}
export function closeBuild() {
  U.cd = null; $('tray').classList.remove('dragging');
  seeCat(U.cat); setTool(null); ctx.mode = null;
  $('tray').hidden = true; $('buildBtn').hidden = false; $('hint').classList.remove('off'); ctx.camApi.free = false; hint();
}

// 建てられるのに まだ 建てていない物（タブの ひし形）。見た タブから はなれると 消える（G.unlock の 'v_' + 種類・12/15 しょーくん「見たら 消えて」）
// めずらしい かざり（secret）は 手に入るまで 出さない。先の 楽しみを のこす（12/14 しょーくん）：
// 大工事は いまの 段階の物まで・ほかは 次の 段階の物まで（目標に なる）
const hidden = d => { const st = ctx.G.stage || 1; return (d.secret && !ctx.G.unlock.has(d.need)) || (d.big && d.big > st) || (d.stage && d.stage > st + 1); };
const full = (t, d) => !!d.max && ctx.G.blds.filter(b => b.type === t).length >= d.max;   // もう ある（カードは 右はしへ）
const isNew = (t, d) => !lockText(d) && !ctx.G.unlock.has('b_' + t) && !ctx.G.unlock.has('v_' + t) && !ctx.G.blds.some(b => b.type === t);
function seeCat(c) { let n = 0; for (const [t, d] of Object.entries(BUILDINGS)) if (d.cat === c && !hidden(d) && isNew(t, d)) { ctx.G.unlock.add('v_' + t); n++; } if (n) ctx.saveSoon?.(); }
const fresh = c => Object.entries(BUILDINGS).some(([t, d]) => d.cat === c && !hidden(d) && isNew(t, d));

function drawCards() {
  if (U.cd?.on) { markCards(); return; }   // ひっぱっている カードを 消さない
  const tabs = CATS.filter(([c]) => Object.values(BUILDINGS).some(d => d.cat === c));   // 中身のない タブは 出さない
  if (!tabs.some(([c]) => c === U.cat)) U.cat = tabs[0][0];
  $('tTabs').innerHTML = tabs.map(([c, n]) => `<button type="button" data-cat="${c}"${c === U.cat ? ' class="on"' : ''}>${n}${fresh(c) ? '<i></i>' : ''}</button>`).join('');
  $('tCards').innerHTML = Object.entries(BUILDINGS).filter(([, d]) => d.cat === U.cat && !hidden(d)).sort((a, b) => full(...a) - full(...b)).map(([t, d]) => {
    const lock = lockText(d), ok = !lock;
    const cost = Object.entries(d.cost).map(([k, n]) => `<span>${ITEMS[k]?.icon || ''}${n}</span>`).join('');
    return `<button type="button" class="bc wc${d.big ? ' big' : ''}${U.type === t && U.tool ? ' on' : ''}" data-t="${t}"${ok ? '' : ' disabled'}>` +
      `<b>${iconImg('b:' + t)}${d.name}</b><span class="cost">${cost}</span><small>${ok ? d.desc : lock}</small></button>`;
  }).join('');
  // はじめて ひっぱるまで：えらべる 1まいめに 上むきの 矢印（12/15 Codex #5 の U1・しょーくん OK）
  const c0 = !ctx.G.unlock.has('pulled') && $('tCards').querySelector('[data-t]:not([disabled])');
  if (c0) { c0.classList.add('hint'); c0.insertAdjacentHTML('beforeend', '<i class="up" aria-hidden="true"></i>'); }
}
function markCards() { for (const c of $('tCards').querySelectorAll('[data-t]')) c.classList.toggle('on', !!U.tool && c.dataset.t === U.type); }

// カードを タップしただけ：ひっぱるように 知らせる
function pullTip(c) {
  msg('島へ ひっぱってね'); c.classList.remove('pull'); void c.offsetWidth; c.classList.add('pull');
}

// 道具：null（えらぶ）・place（置く）・moving（移す先）・move（移す物をえらぶ）・del（こわす物をえらぶ）
function setTool(t) {
  if (U.moving && t !== 'moving') { U.moving.g.visible = true; U.moving = null; }
  U.tool = t; U.grab = null; if (t !== 'place' && t !== 'moving') { clearGhost(); U.type = null; hideAsk(); }
  $('tray').classList.toggle('placing', placing());
  for (const b of $('tray').querySelectorAll('[data-b]')) b.classList.toggle('on', b.dataset.b === t);
  msg(t === 'del' ? 'こわす物を タップ' : t === 'move' ? '移す物を タップ'
    : placing() ? '見本を ひっぱって 動かせるよ' : '建てる物を 島へ ひっぱってね');
  drawCards();
}

// カードを 上へ ひっぱると 見本が 出て 指に ついてくる・島の上で はなすと「ここに 建てる？」
function cardMove(e) {
  const d = U.cd; if (!d || e.pointerId !== d.id) return;
  if (!d.on) {
    const ax = Math.abs(e.clientX - d.x), up = d.y - e.clientY;
    if (ax > 14 && ax * .6 > up) { U.cd = null; return; }   // 横に 近ければ カードの スクロール（ななめ上は ひっぱる）
    if (up < 14) return;
    if (!unlocked(BUILDINGS[d.t])) { U.cd = null; return; }
    d.on = true; try { d.el.setPointerCapture(d.id); } catch (_) { }
    if (!ctx.G.unlock.has('pulled')) { ctx.G.unlock.add('pulled'); d.el.querySelector('.up')?.remove(); }   // 矢印は 1回 ひっぱったら おしまい
    $('tray').classList.add('dragging'); startPlace(d.t);
  }
  dragTo(e.clientX, e.clientY - LIFT);
}
function cardUp(e) {
  const d = U.cd; if (!d || e.pointerId !== d.id) return; U.cd = null;
  if (!d.on) return;
  U.noClick = performance.now(); $('tray').classList.remove('dragging'); drawCards();
  const r = $('tray').getBoundingClientRect();
  if (e.type === 'pointerup' && e.clientY > r.top && e.clientX > r.left && e.clientX < r.right) { setTool(null); return; }   // 札の上に もどしたら やめる
  if (U.ghost) showAsk();
}
function startPlace(t) {
  setTool('place'); U.type = t; U.rot = 0; U.col = BUILDINGS[t].paint; makeGhost(); hideAsk(); markCards();
}

// 島の上で 見本を つかんだら、ひっぱって 動かす（つかめたら true＝島は 動かさない）
export function grabGhost(cx, cy) {
  if (!U.ghost || !placing() || U.cd) return false;
  const pk = ctx.camApi.pick(ctx.stage.renderer.domElement, [], cx, cy); if (!pk) return false;
  const [tx, ty] = ctx.G.gr.tileAt(pk.x, pk.z), [w, h] = dims(BUILDINGS[U.type], U.rot);
  if (tx < U.x - 1 || tx > U.x + w || ty < U.y - 1 || ty > U.y + h) return false;   // 見本の まわり 1マスまで つかめる
  U.grab = { ox: U.x - tx, oy: U.y - ty }; hideAsk(); return true;
}
export function grabMove(cx, cy) { if (U.grab) dragTo(cx, cy); }
export function grabEnd() { if (!U.grab) return; U.grab = null; if (U.ghost && placing()) showAsk(); }

// 指の下の 地面へ 見本を 合わせる（つかんだときは つかんだ所が ずれないように）
function dragTo(cx, cy) {
  if (!U.ghost) return;
  const pk = ctx.camApi.pick(ctx.stage.renderer.domElement, [], cx, cy); if (!pk) return;
  const G = ctx.G;
  if (U.grab) { const [tx, ty] = G.gr.tileAt(pk.x, pk.z), x = tx + U.grab.ox, y = ty + U.grab.oy; if (x !== U.x || y !== U.y) setAnchor(x, y); }
  else at(pk.x, pk.z);
}

export function pickType(t) {   // 場面（scenes.js）用：画面の まん中あたりに 見本を 出して 札も 出す
  const d = BUILDINGS[t]; if (!unlocked(d)) return;
  U.cat = d.cat; setTool('place'); U.type = t; U.rot = 0; U.col = d.paint;
  const r = ctx.stage.renderer.domElement.getBoundingClientRect(), pk = ctx.camApi.pick(ctx.stage.renderer.domElement, [], r.left + r.width / 2, r.top + r.height * .45);
  makeGhost(); at(pk ? pk.x : 0, pk ? pk.z : 0);
  // 置けなければ、近くの置ける所へ
  const bad = (x, y) => whyNot(U.type, x, y, U.rot) || wayNot(U.type, x, y, U.rot);
  if (bad(U.x, U.y)) {
    const x0 = U.x, y0 = U.y;
    search: for (let r = 1; r < 7; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) === r && !bad(x0 + dx, y0 + dy)) { setAnchor(x0 + dx, y0 + dy); break search; }
    }
  }
  drawCards(); showAsk();
}

function makeGhost() {
  clearGhost(); const d = BUILDINGS[U.type], [w, h] = dims(d, U.rot);
  const g = ghostModel(w, h), m = buildingModel(U.type, U.col); m.rotation.y = U.rot * Math.PI / 2;
  m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.ghost = 1; o.material.transparent = true; o.material.opacity = .55; o.material.depthWrite = false; o.castShadow = false; } });
  g.add(m); g.userData.m = m; U.ghost = g; U.x = U.y = NaN; ctx.G.world.add(g);
}
function clearGhost() {
  if (!U.ghost) return; U.ghost.parent?.remove(U.ghost);
  U.ghost.traverse(o => { if (o.isMesh && o.material.userData.ghost) o.material.dispose(); }); U.ghost = null;   // 写した材料は すてる
}

// 世界の点 (px,pz) のまわりに見本を合わせる（同じ マスなら なにもしない）
function at(px, pz) {
  const G = ctx.G, [w, h] = dims(BUILDINGS[U.type], U.rot);
  const x = Math.round(px + G.W / 2 - w / 2), y = Math.round(pz + G.H / 2 - h / 2);
  if (x !== U.x || y !== U.y) setAnchor(x, y);
}
function setAnchor(x, y) {
  const G = ctx.G, gr = G.gr, [w, h] = dims(BUILDINGS[U.type], U.rot); U.x = x; U.y = y;
  U.ghost.position.set(gr.wx(x) + (w - 1) / 2, 0, gr.wz(y) + (h - 1) / 2);
  if (BUILDINGS[U.type].pier) { const r = pierRot(x, y); if (r >= 0) { U.rot = r; U.ghost.userData.m.rotation.y = r * Math.PI / 2; } }   // 桟橋は 沖を 向く
  const why = whyNot(U.type, x, y, U.rot, U.moving) || wayNot(U.type, x, y, U.rot, U.moving); U.ghost.userData.setOk(!why);
  U.why = why; if (U.ask) askText();
}

// 見本の上の札「ここに 建てる？」（建てる・回す・やめる）
function askText() {
  const d = BUILDINGS[U.type], el = $('bAsk'), lk = d.instant && !U.moving ? lack(d) : [];
  $('bWhy').textContent = U.why || (lk.length ? lk.join('・') + 'が たりないよ' : U.moving ? 'ここに 移す？' : d.instant ? 'ここに 置く？' : 'ここに 建てる？');
  const ok = el.querySelector('[data-a="ok"]');
  ok.textContent = U.moving ? '移す' : d.instant ? '置く' : '建てる'; ok.disabled = !!(U.why || lk.length);
  el.querySelector('[data-a="rot"]').hidden = !!(d.norot || d.pier);
  el.querySelector('[data-a="col"]').hidden = d.paint == null; if (d.paint != null) $('bCol').style.background = '#' + PAINT[U.col ?? d.paint].c.toString(16).padStart(6, '0');   // 色を えらべる かざり（12/15）
  U.aw = el.offsetWidth; U.ah = el.offsetHeight; U.top = d.big ? 2.6 : 1.4;
}
function showAsk() { U.ask = true; $('bAsk').hidden = false; askText(); updBuildUi(); }
function hideAsk() { U.ask = false; $('bAsk').hidden = true; }
// 毎こま：札を 見本の 上に（画面の 中に おさめる）
export function updBuildUi() {
  if (!U.ask || !U.ghost) return;
  const el = $('bAsk'), p = U.ghost.position, [x, y] = ctx.camApi.project({ x: p.x, y: U.top, z: p.z }), W = el.parentNode.clientWidth;
  // 上の帯と 下の 一覧の 間に おさめる（よこ持ちで 一覧の 下に かくれない・12/15 Codex #5 の 15）。せまいときは ボタンが 見える 下を 先に
  const top0 = el.parentNode.getBoundingClientRect().top, tb = $('tuneBtn'), hi = Math.max($('hud').getBoundingClientRect().bottom, tb.hidden ? 0 : tb.getBoundingClientRect().bottom) - top0 + 6;   // 調整（dev）の 下も あける
  const lo = ($('tray').hidden ? el.parentNode.clientHeight : $('tray').getBoundingClientRect().top - top0) - U.ah - 6;
  let Y = y - U.ah - 8;
  if (Y < hi) Y = ctx.camApi.project({ x: p.x, y: 0, z: p.z })[1] + 22;   // 上に 入らなければ 見本の 下へ（見本を かくさない）
  Y = Math.max(Math.min(Y, lo), Math.min(hi, lo));
  const X = Math.max(8, Math.min(W - U.aw - 8, x - U.aw / 2));
  el.style.transform = `translate(${X}px,${Y}px)`;
}

// 色を つぎへ（色を えらべる かざり・見本を 作りなおす）
function recolor() {
  const d = BUILDINGS[U.type]; if (!U.ghost || d?.paint == null) return; const c = U.ghost.position.clone();
  U.col = ((U.col ?? d.paint) + 1) % PAINT.length; makeGhost(); at(c.x, c.z); askText();
}

function rotate() {
  if (!U.ghost || BUILDINGS[U.type]?.norot) return; const c = U.ghost.position.clone();
  U.rot = (U.rot + 1) % 4; makeGhost(); at(c.x, c.z);
}

function confirm() {
  if (!U.ghost) return;
  const d = BUILDINGS[U.type], why = whyNot(U.type, U.x, U.y, U.rot, U.moving) || wayNot(U.type, U.x, U.y, U.rot, U.moving);
  if (why) { U.why = why; askText(); return; }
  if (U.tool === 'moving' && !ctx.G.blds.includes(U.moving)) { U.moving = null; setTool(null); msg('もう ないよ'); return; }   // 移す とちゅうに なくなった（苗木が 木に なった など）
  if (U.tool === 'moving') { moveB(U.moving, U.x, U.y, U.rot, U.col); sfx('place'); U.moving = null; setTool(null); msg('移したよ'); return; }
  if (d.instant) {
    if (lack(d).length) { askText(); return; }
    pay(d); place(U.type, U.x, U.y, U.rot, true, U.col); sfx('place');
    if (d.repeat) { const [dx, dy] = DIRS[U.rot]; setAnchor(U.x + dx, U.y + dy); drawCards(); return; }   // 続けて置ける物は、向きの先へ
    setTool(null); msg(d.name + 'を 置いたよ'); return;
  }
  place(U.type, U.x, U.y, U.rot, false, U.col); sfx('place'); setTool(null);
  msg(ctx.G.helpers.length ? 'なかまが 建てるよ！' : '材料を はこんでね');
}

// 倉庫を こわすと 上限を こえる 物が あるか（12/15 Codex #5 の 10）
const overStore = b => { const cap = stockCapOf() - b.def.store; return Object.values(ctx.G.kitchen.stock).some(n => n > cap); };

// 建てるモードのタップ（見本を 置いている間は、島の タップでは 動かさない＝ひっぱって 動かす）
export function buildTap(cx, cy) {
  const G = ctx.G, dom = ctx.stage.renderer.domElement;
  if (placing()) return;
  const pk = ctx.camApi.pick(dom, G.pick.filter(o => o.userData.pick?.kind !== 'helper'), cx, cy); if (!pk) return;
  const [x, y] = pk.kind === 'ground' ? G.gr.tileAt(pk.x, pk.z) : [pk.x, pk.y], b = bAt(x, y);
  if (!b) { if (U.tool) msg('建物が ないよ'); return; }
  if ((U.tool === 'del' || U.tool === 'move') && b.def.fixed) { msg(b.def.name + 'は うごかせないよ'); return; }
  if (U.tool === 'del' && b.def.big && !b.site) { msg(b.def.name + 'は こわせないよ'); return; }
  if (U.tool === 'del' && b.def.store && !b.site && overStore(b)) { msg('ものが あふれちゃうよ'); return; }   // 倉庫：こわすと 上限を こえる 物が ある
  if (U.tool === 'del') { removeB(b); sfx('remove'); msg(b.def.name + 'を こわしたよ'); return; }
  if (U.tool === 'move') {
    U.moving = b; b.g.visible = false; U.type = b.type; U.rot = b.rot; U.col = b.col ?? b.def.paint; setTool('moving');
    makeGhost(); setAnchor(b.x, b.y); showAsk(); return;
  }
  msg(b.def.name + '：' + b.def.desc + (b.site ? '（工事中）' : ''));
}
