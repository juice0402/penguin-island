// ペンギン島：建てるモード（神さま視点・建物のカード・うすい見本・回す／決める・移す・こわす）
import { ctx } from './state.js';
import { BUILDINGS, CATS } from './data/buildings.js';
import { ITEMS } from './data/items.js';
import { buildingModel, ghostModel } from './models/buildings.js';
import { DIRS } from './logistics.js';
import { dims, whyNot, place, removeB, moveB, lack, pay, unlocked, lockText, bAt, pierRot } from './build.js';
import { closePanel, hint } from './hud.js';
import { wayNot } from './way.js';
import { sfx } from './sound.js';

const $ = id => document.getElementById(id);
const U = { tool: null, type: null, rot: 0, x: 0, y: 0, ghost: null, moving: null, cat: 'life' };
const msg = t => { $('tMsg').textContent = t; };

export function mountBuildUi() {
  $('buildBtn').addEventListener('click', openBuild);
  $('tray').addEventListener('click', e => {
    const tb = e.target.closest('[data-cat]'); if (tb) { U.cat = tb.dataset.cat; drawCards(); $('tCards').scrollLeft = 0; return; }
    const c = e.target.closest('[data-t]'); if (c) { pickType(c.dataset.t); return; }
    const a = e.target.closest('[data-b]')?.dataset.b; if (!a) return;
    if (a === 'close') closeBuild(); else if (a === 'rot') rotate(); else if (a === 'ok') confirm(); else if (a === 'cancel') setTool(null);
    else setTool(U.tool === a ? null : a);
  });
}

export function openBuild() {
  ctx.mode = 'build'; closePanel(); ctx.fx.unselect();
  $('tray').hidden = false; $('buildBtn').hidden = true; $('buildBtn').classList.remove('new'); $('hint').classList.add('off');
  const nw = CATS.find(([c]) => fresh(c)); if (nw) U.cat = nw[0];   // 新しい物のある タブから
  ctx.camApi.free = true; setTool(null); drawCards(); $('tCards').scrollLeft = 0;
}
export function closeBuild() {
  setTool(null); ctx.mode = null;
  $('tray').hidden = true; $('buildBtn').hidden = false; $('hint').classList.remove('off'); ctx.camApi.free = false; hint();
}

// 建てられるのに まだ 建てていない物（タブの ひし形）
// めずらしい かざり（secret）は 手に入るまで 出さない
const hidden = d => d.secret && !ctx.G.unlock.has(d.need);
const isNew = (t, d) => !lockText(d) && !ctx.G.unlock.has('b_' + t) && !ctx.G.blds.some(b => b.type === t);
const fresh = c => Object.entries(BUILDINGS).some(([t, d]) => d.cat === c && isNew(t, d));

function drawCards() {
  const tabs = CATS.filter(([c]) => Object.values(BUILDINGS).some(d => d.cat === c));   // 中身のない タブは 出さない
  if (!tabs.some(([c]) => c === U.cat)) U.cat = tabs[0][0];
  $('tTabs').innerHTML = tabs.map(([c, n]) => `<button type="button" data-cat="${c}"${c === U.cat ? ' class="on"' : ''}>${n}${fresh(c) ? '<i></i>' : ''}</button>`).join('');
  $('tCards').innerHTML = Object.entries(BUILDINGS).filter(([, d]) => d.cat === U.cat && !hidden(d)).map(([t, d]) => {
    const lock = lockText(d), ok = !lock;
    const cost = Object.entries(d.cost).map(([k, n]) => `<span>${ITEMS[k]?.icon || ''}${n}</span>`).join('');
    return `<button type="button" class="bc${U.type === t && U.tool ? ' on' : ''}" data-t="${t}"${ok ? '' : ' disabled'}>` +
      `<b>${d.name}</b><span class="cost">${cost}</span><small>${ok ? d.desc : lock}</small></button>`;
  }).join('');
}

// 道具：null（えらぶ）・place（置く）・moving（移す先）・move（移す物をえらぶ）・del（こわす物をえらぶ）
function setTool(t) {
  if (U.moving && t !== 'moving') { U.moving.g.visible = true; U.moving = null; }
  U.tool = t; if (t !== 'place' && t !== 'moving') { clearGhost(); U.type = null; }
  $('tray').classList.toggle('placing', t === 'place' || t === 'moving');
  for (const b of $('tray').querySelectorAll('[data-b]')) b.classList.toggle('on', b.dataset.b === t);
  msg(t === 'del' ? 'こわす物を タップ' : t === 'move' ? '移す物を タップ'
    : t ? '' : '建てる物を えらんでね');
  drawCards();
}

export function pickType(t) {
  const d = BUILDINGS[t]; if (!unlocked(d)) return;
  U.cat = d.cat; setTool('place'); U.type = t; U.rot = 0;
  // 画面のまん中あたりに見本を出す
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
  drawCards();
}

function makeGhost() {
  clearGhost(); const d = BUILDINGS[U.type], [w, h] = dims(d, U.rot);
  const g = ghostModel(w, h), m = buildingModel(U.type); m.rotation.y = U.rot * Math.PI / 2;
  m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.ghost = 1; o.material.transparent = true; o.material.opacity = .55; o.material.depthWrite = false; o.castShadow = false; } });
  g.add(m); g.userData.m = m; U.ghost = g; ctx.G.world.add(g);
}
function clearGhost() {
  if (!U.ghost) return; U.ghost.parent?.remove(U.ghost);
  U.ghost.traverse(o => { if (o.isMesh && o.material.userData.ghost) o.material.dispose(); }); U.ghost = null;   // 写した材料は すてる
}

// 世界の点 (px,pz) のまわりに見本を合わせる
function at(px, pz) {
  const G = ctx.G, [w, h] = dims(BUILDINGS[U.type], U.rot);
  setAnchor(Math.round(px + G.W / 2 - w / 2), Math.round(pz + G.H / 2 - h / 2));
}
function setAnchor(x, y) {
  const G = ctx.G, gr = G.gr, [w, h] = dims(BUILDINGS[U.type], U.rot); U.x = x; U.y = y;
  U.ghost.position.set(gr.wx(x) + (w - 1) / 2, 0, gr.wz(y) + (h - 1) / 2);
  if (BUILDINGS[U.type].pier) { const r = pierRot(x, y); if (r >= 0) { U.rot = r; U.ghost.userData.m.rotation.y = r * Math.PI / 2; } }   // 桟橋は 沖を 向く
  const why = whyNot(U.type, x, y, U.rot, U.moving) || wayNot(U.type, x, y, U.rot, U.moving); U.ghost.userData.setOk(!why);
  const d = BUILDINGS[U.type], lk = d.instant && !U.moving ? lack(d) : [];
  msg(why || (lk.length ? lk.join('・') + 'が たりないよ' : U.moving ? 'ここに 移す？' : d.instant ? 'ここに 置く？' : 'ここに 建てる？'));
}

function rotate() {
  if (!U.ghost || BUILDINGS[U.type]?.norot) return; const c = U.ghost.position.clone();
  U.rot = (U.rot + 1) % 4; makeGhost(); at(c.x, c.z);
}

function confirm() {
  if (!U.ghost) return;
  const d = BUILDINGS[U.type], why = whyNot(U.type, U.x, U.y, U.rot, U.moving) || wayNot(U.type, U.x, U.y, U.rot, U.moving);
  if (why) { msg(why); return; }
  if (U.tool === 'moving') { moveB(U.moving, U.x, U.y, U.rot); sfx('place'); U.moving = null; setTool(null); msg('移したよ'); return; }
  if (d.instant) {
    const lk = lack(d); if (lk.length) { msg(lk.join('・') + 'が たりないよ'); return; }
    pay(d); place(U.type, U.x, U.y, U.rot, true); sfx('place');
    if (d.repeat) { const [dx, dy] = DIRS[U.rot]; setAnchor(U.x + dx, U.y + dy); return; }   // 続けて置ける物は、向きの先へ
    setTool(null); msg(d.name + 'を 置いたよ'); return;
  }
  place(U.type, U.x, U.y, U.rot, false); sfx('place'); setTool(null);
  msg(ctx.G.helpers.length ? 'なかまが 建てるよ！' : '材料を はこんでね');
}

// 建てるモードのタップ
export function buildTap(cx, cy) {
  const G = ctx.G, dom = ctx.stage.renderer.domElement;
  if (U.tool === 'place' || U.tool === 'moving') { const pk = ctx.camApi.pick(dom, [], cx, cy); if (pk) { at(pk.x, pk.z); ctx.fx.mark(pk.x, pk.z); } return; }
  const pk = ctx.camApi.pick(dom, G.pick.filter(o => o.userData.pick?.kind !== 'helper'), cx, cy); if (!pk) return;
  const [x, y] = pk.kind === 'ground' ? G.gr.tileAt(pk.x, pk.z) : [pk.x, pk.y], b = bAt(x, y);
  if (!b) { if (U.tool) msg('建物が ないよ'); return; }
  if ((U.tool === 'del' || U.tool === 'move') && b.def.fixed) { msg(b.def.name + 'は うごかせないよ'); return; }
  if (U.tool === 'del' && b.def.big && !b.site) { msg(b.def.name + 'は こわせないよ'); return; }
  if (U.tool === 'del') { removeB(b); sfx('remove'); msg(b.def.name + 'を こわしたよ'); return; }
  if (U.tool === 'move') {
    U.moving = b; b.g.visible = false; U.tool = 'moving'; U.type = b.type; U.rot = b.rot;
    $('tray').classList.add('placing'); makeGhost(); setAnchor(b.x, b.y); return;
  }
  msg(b.def.name + '：' + b.def.desc + (b.site ? '（工事中）' : ''));
}
