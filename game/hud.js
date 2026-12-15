// ペンギン島：画面の上の表示（Lv・島の名前・もちもの）・下のヒント・なかまの札
import { ctx } from './state.js';
import { ITEMS, ROLES, ROLE } from './data/items.js';
import { STAGES } from './data/stages.js';
import { LV } from './data/levels.js';
import { MAP } from './data/maps.js';
import { BUILDINGS } from './data/buildings.js';
import { setRole } from './penguins.js';
import { stockCapOf } from './kitchen.js';
import { hasTool, craftTick, openCraft, closeCraft } from './craft.js';
import { closeBuild } from './buildui.js';
import { openWear, closeWear } from './wear.js';

const $ = id => document.getElementById(id);
const tx = (el, v) => { v = String(v); if (el.textContent !== v) el.textContent = v; };   // 同じなら 書かない（0.5秒ごとの 書きなおしで 画面を 描きなおさない・12/14）
const sw = (el, v) => { if (el._w !== v) { el._w = v; el.style.width = v; } };
const DISH = '<svg viewBox="0 0 18 18"><rect x="2" y="12" width="14" height="3" rx="1" fill="#c9d6e2"/><rect x="5" y="7" width="8" height="5" rx="1" fill="#ff8a6a"/><rect x="10" y="5" width="2" height="2" fill="#63c04a"/></svg>';

// アイテムの表から、上の表示を作る。手に入れた物は「もちもの」の ボタンに まとめて、タップで ひらく（12/14 しょーくん「上の 行が ふえる → 所持アイテムの ボタンに まとめて 展開」）
export function buildHud() {
  $('bagItems').innerHTML = Object.entries(ITEMS).map(([k, it]) =>
    `<span class="bi" id="st_${k}"${it.hidden ? ' hidden' : ''}>${it.icon}<b id="s_${k}">0</b><small>${it.name}</small></span>`).join('') +
    `<span class="bi">${DISH}<b id="s_dish">0</b><small>テーブル</small></span>`;
  $('pill').addEventListener('click', () => toggleMore());
  $('more').addEventListener('click', () => toggleMore(false));
  $('bagBtn').addEventListener('click', () => toggleBag());
  $('bag').addEventListener('click', () => toggleBag(false));
  // 下の ボタン（12/14 しょーくん）：作る＝その場で 作業台の札・なかま＝一覧
  $('craftBtn').addEventListener('click', () => { closeCrew(); openCraft(); });
  $('crewBtn').addEventListener('click', openCrew);
  $('crew').addEventListener('click', e => {
    if (e.target.closest('[data-x]')) return closeCrew();
    const i = e.target.closest('[data-i]')?.dataset.i; if (i === 'p') { closeCrew(); return openWear(ctx.G.player); }   // リーダーは きせかえ（12/15）
    const h = i !== undefined && ctx.G.helpers[+i]; if (!h) return;
    closeCrew(); ctx.camApi.follow(h.pos, 1); openPanel(h); ctx.fx.mark(h.pos.x, h.pos.z);
  });
  $('pClose').addEventListener('click', closePanel);
  $('pRoles').addEventListener('click', e => {
    const r = e.target.closest('[data-r]')?.dataset.r, h = panelH; if (!r || !h) return;
    if (r === 'auto') { h.auto = true; ctx.fx.float('おまかせ', h.pos, 1.5); }
    else if ('cRole' in h) { h.auto = false; h.cRole = r; ctx.fx.float(ROLE[r].name + 'に するね', h.pos, 1.5); }   // 釣り大会の 間は つりの まま・おわったら この係（12/15 Codex #5 の 12）
    else { h.auto = false; if (r !== h.role) { setRole(h, r); h.job = null; if (h.state === 'work') { h.state = 'idle'; h.t = 0; } } ctx.fx.float(ROLE[r].name + 'に するね', h.pos, 1.5); }
    ctx.saveSoon?.(); drawPanel();
  });
}

// くわしく（日・時こく・にぎわいの棒・ためた物の名前と上限・なかま）を ひらく／とじる。8秒で とじる
let lastLv = 0, moreT = 0;
function toggleMore(on = $('more').hidden) {
  $('more').hidden = !on; $('pill').setAttribute('aria-expanded', on); moreT = on ? 8 : 0;
  if (on) { toggleBag(false); updHud(); }
  placeToast();
}
// お知らせの 高さ：上の帯の 下（main.js の layout が base を わたす）。くわしくが 開いている 間は その下（12/15 Codex #5 の 21・#7 の 7）
let toastBase = 0;
export function placeToast(base) {
  if (base != null) toastBase = base;
  $('toast').style.top = ($('more').hidden ? toastBase : $('more').getBoundingClientRect().bottom + 6) + 'px';
}
// もちもの（ひらいたら そのまま・ボタンか 札か 島を タップで とじる）
function toggleBag(on = $('bag').hidden) {
  $('bag').hidden = !on; $('bagBtn').setAttribute('aria-expanded', on);
  if (on) { toggleMore(false); updHud(); }
}
// 島を タップしたら もちものと くわしくを とじる（12/14 しょーくん）。ひらいていたら true＝その タップは とじるだけ
export function closePops() {
  const open = !$('bag').hidden || !$('more').hidden;
  if (open) { toggleBag(false); toggleMore(false); }
  return closeWear(false) || open;   // きせかえの札も（12/15）
}

// 手に入れた物は ぜんぶ もちものに 出す（前の「えらんで 出す」G.bar は 使わない）
const seen = k => !ITEMS[k].hidden || ctx.G.unlock.has(k);
// ふえた物は ぽよん（なかまが 運んだ物も）。もちものが とじていれば ボタンが ぽよん
let lastN = {};
function bump(el) { if (!el) return; el.classList.remove('got'); void el.offsetWidth; el.classList.add('got'); }

// リーダーが 手に入れた物：絵が 体から もちもの（ひらいていれば その物）へ とぶ（12/14 しょーくん「手に もって 運ぶんじゃなくて 上の欄に」）
export function flyBar(k, pos) {
  updHud();
  const app = $('app'), el = $('st_' + k), open = !$('bag').hidden && el && !el.hidden;
  const ic = (open ? el : $('bagBtn')).querySelector('svg'); if (!ic || !ITEMS[k]) return;
  const [x, y] = ctx.camApi.project({ x: pos.x, y: 1.1, z: pos.z }), a = app.getBoundingClientRect(), r = ic.getBoundingClientRect();
  const d = document.createElement('div'); d.className = 'fly'; d.innerHTML = ITEMS[k].icon;
  d.style.transform = `translate(${x}px,${y}px) scale(1.3)`; app.appendChild(d); void d.offsetWidth;
  d.style.transform = `translate(${r.left - a.left + r.width / 2}px,${r.top - a.top + r.height / 2}px) scale(.9)`;
  setTimeout(() => { d.remove(); bump(open ? el : $('bagBtn')); }, 560);
}
// 上の欄が いっぱい
export function fullHint() { hint(ctx.G.lv >= BUILDINGS.warehouse.lv ? 'いっぱい！ 倉庫を 建てよう' : 'いっぱい！', true); }

export function updHud() {
  const G = ctx.G; if (!G) return;
  const s = G.kitchen.stock, cap = stockCapOf(), open = !$('bag').hidden;
  for (const k in ITEMS) {
    const n = s[k] || 0, el = $('s_' + k), sh = seen(k); tx(el, n); el.classList.toggle('full', n >= cap);
    $('st_' + k).hidden = !sh;
    if (open && sh && n > (lastN[k] ?? n)) bump($('st_' + k));
    lastN[k] = n;
  }
  // もちものの ボタンの てんは なし（12/15 しょーくん「基本 いつも ついちゃうから 消して」）
  tx($('bagCap'), cap);
  $('crewBtn').hidden = !G.helpers.length;
  tx($('s_dish'), G.table.dishes.length);
  tx($('mn_home'), G.helpers.filter(h => h.home).length + '/' + G.helpers.length);
  tx($('s_made'), G.made); tx($('s_peng'), G.helpers.length + '/' + MAP.cap);
  // にぎわいの Lv：上の輪（ふえると ぽよん）と、くわしくの棒
  const a = LV[G.lv], b = LV[Math.min(LV.length - 1, G.lv + 1)], p = b > a ? Math.max(0, Math.min(1, (G.nigi - a) / (b - a))) : 1;
  if (lastLv && G.lv > lastLv) { const pl = $('pill'); pl.classList.remove('up'); void pl.offsetWidth; pl.classList.add('up'); }
  lastLv = G.lv;
  tx($('lvNum'), G.lv); tx($('lv'), 'にぎわい Lv' + G.lv);
  const sn = STAGES[G.stage || 1]?.name || ''; tx($('stg'), sn); tx($('pStg'), sn);   // 島の段階（上の帯にも）
  const da = (p * 100).toFixed(1) + ' 100', arc = $('lvArc'); if (arc._w !== da) { arc._w = da; arc.style.strokeDasharray = da; }
  const pw = (p * 100).toFixed(2) + '%'; sw($('barFill'), pw); sw($('pFill'), pw);
  tx($('nigiNext'), b > a ? 'あと ' + Math.max(1, Math.ceil(b - G.nigi)) : 'MAX');
  const any = Object.values(BUILDINGS).some(d => G.lv >= d.lv && (!d.need || G.unlock.has(d.need)));   // はじめは ピッケルが できてから
  if (any && $('buildBtn').hidden && ctx.mode !== 'build' && $('craft').hidden) { $('buildBtn').hidden = false; $('buildBtn').classList.add('new'); }
}

// はじめの ヒント（12/14 しょーくん）：木を つつく → 木のピッケル → こおった なかまの 流氷が くる → ほって 助けたら おしまい（なかまの 自動化が はじまる）
// あとは できごとの知らせだけ（12/12 しょーくん「くどい」）
function startTip(G) {
  if (G.helpers.length) return '';
  if (!hasTool('pick')) return (G.kitchen.stock.wood || 0) >= 3 ? '「作る」で ピッケルを 作ろう' : '木を つついてみよう';
  return [...G.ice.values()].some(b => b.p) ? 'こおった なかまを ほろう' : '';
}

// 下のヒント：はじめの流れ（startTip・はじめての なかまを 助けるまで）と、できごとの知らせ（txt・warn）
export function hint(txt, warn) {
  const el = $('hint'), G = ctx.G;
  const t = txt || (G && startTip(G)) || '';
  el.textContent = t; el.hidden = !t; el.classList.toggle('warn', !!warn);
}

// ---------- なかまの札（名前・していること・おなか・係） ----------
let panelH = null;
export const panelOf = () => panelH;
const DOING = {
  fish: 'つり中', ice: 'ほり中', cook: 'りょうり中', build: 'トントン', craft: 'しょくにん中', eat: 'もぐもぐ',
  sleep: 'すやすや', play: 'あそび中', wake: 'おはよう', enter: 'おうちへ',
  take: '材料を とりに', site: '材料を はこび中', net: '網へ', pile: 'ひろいに',
  dish: '料理を とりに', serve: '料理を はこび中', drop: 'はこび中', chute: 'すべり台へ',
  home: 'おうちへ', sleepOut: 'ねる場所 さがし', walk: 'おさんぽ', idle: 'ひとやすみ',
};
function doing(h) {
  if (h.state === 'walk' || h.state === 'work') return DOING[h.target?.kind] || DOING.walk;
  if (h.state === 'play') return h.play?.type === 'look' ? '海を ながめ中' : h.play?.type === 'ball' ? '雪がっせん' : h.play?.type === 'sit' ? 'ベンチで ひとやすみ' : DOING.play;
  return DOING[h.state] || DOING.idle;
}
export function openPanel(h) { closeCrew(); closeCraft(); panelH = h; $('panel').hidden = false; drawPanel(); }
export function closePanel() { panelH = null; $('panel').hidden = true; }
export function drawPanel() {
  const h = panelH; if (!h) return;
  tx($('pName'), h.name);   // 性格と すきな物は 出さない（12/15 しょーくん「情報が 多くなる・見てたら なんとなく わかるくらいで」）
  $('pDo').textContent = doing(h);
  $('pHome').textContent = h.home ? h.home.def.name : 'おうち なし';
  sw($('pHunger'), Math.max(4, Math.min(100, (1 - Math.min(1, h.hunger)) * 100)).toFixed(1) + '%');
  $('pHunger').classList.toggle('low', h.hunger >= 1);
  const cur = 'cRole' in h ? h.cRole : h.role;   // 釣り大会の 間は おわったあとの 係を えらんだ 色に（12/15 Codex #7 の 9）
  const rs = ROLES.filter(r => !ROLE[r].shop || h.role === r || cur === r || ctx.G.blds.some(b => b.def.work && !b.site));   // しょくにん係は 工房が できてから
  $('pRoles').style.setProperty('--n', rs.length + 1 > 5 ? 3 : rs.length + 1);
  $('pRoles').innerHTML = [['auto', 'おまかせ'], ...rs.map(r => [r, ROLE[r].name])].map(([r, n]) =>
    `<button type="button" data-r="${r}" class="${(r === 'auto' ? h.auto : !h.auto && cur === r) ? 'on' : ''}">${n}${r !== 'auto' && h.role === r && (h.auto || cur !== r) ? '<small>いま</small>' : ''}</button>`).join('');
}
// なかまの一覧（下の「なかま」・12/14 しょーくん）。タップで その子の札へ
function openCrew() { if (ctx.mode === 'build') closeBuild(); closeCraft(); closeWear(false); closePanel(); drawCrew(true); $('crew').hidden = false; }   // 下の 札は 1まいだけ（12/15 Codex #5 の 14）
export function closeCrew() { $('crew').hidden = true; }
const roleTx = h => h.auto ? 'おまかせ' : ROLE[h.role]?.name || '';
function drawCrew(all) {
  const hs = ctx.G.helpers, L = $('crewList'); $('crewN').textContent = hs.length + '/' + MAP.cap;
  if (all || L.children.length !== hs.length + 1) { L.innerHTML = '<button type="button" data-i="p"><b>リーダー</b><span>きせかえ</span><small></small></button>' + hs.map((h, i) => `<button type="button" data-i="${i}"><b>${h.name}</b><span>${roleTx(h)}</span><small>${doing(h)}</small></button>`).join(''); return; }
  hs.forEach((h, i) => { const r = L.children[i + 1]; r.children[1].textContent = roleTx(h); r.children[2].textContent = doing(h); });   // 0.5秒ごとは 字だけ（押している 途中で 作りなおさない）
}
// 上の数・くわしく・札は 0.5秒ごとに書きかえる
let pt = 0, ht = 0;
export function updPanel(dt) {
  if ((ht -= dt) <= 0) { ht = .5; updHud(); craftTick(); if (moreT > 0 && (moreT -= .5) <= 0) toggleMore(false); if (!$('crew').hidden) drawCrew(); }
  if (!panelH) return; pt -= dt; if (pt <= 0) { pt = .5; tx($('pDo'), doing(panelH)); sw($('pHunger'), Math.max(4, (1 - Math.min(1, panelH.hunger)) * 100).toFixed(1) + '%'); } }
