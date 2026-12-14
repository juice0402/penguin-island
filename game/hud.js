// ペンギン島：画面の上の表示（Lv・時こく・ためた物）・下のヒント・なかまの札
import { ctx } from './state.js';
import { ITEMS, ROLES, ROLE } from './data/items.js';
import { STAGES } from './data/stages.js';
import { LV } from './data/levels.js';
import { MAP } from './data/maps.js';
import { BUILDINGS } from './data/buildings.js';
import { setRole } from './penguins.js';
import { stockCapOf } from './kitchen.js';
import { hasTool, craftTick, openCraft } from './craft.js';
import { ready, stillNeed } from './build.js';

const $ = id => document.getElementById(id);
const DISH = '<svg viewBox="0 0 18 18"><rect x="2" y="12" width="14" height="3" rx="1" fill="#c9d6e2"/><rect x="5" y="7" width="8" height="5" rx="1" fill="#ff8a6a"/><rect x="10" y="5" width="2" height="2" fill="#63c04a"/></svg>';
const PENG = '<svg viewBox="0 0 18 18"><rect x="4" y="3" width="10" height="13" rx="2" fill="#252a33"/><rect x="6" y="8" width="6" height="7" rx="1" fill="#fff"/><rect x="7.5" y="6" width="3" height="2" fill="#ff9a1f"/></svg>';

// アイテムの表から、上の表示を作る（手に入れた物は ぜんぶ 絵と数で ならべる・12/14 しょーくん。タップで くわしく）
export function buildHud() {
  $('stats').innerHTML = Object.entries(ITEMS).map(([k, it]) =>
    `<span class="st" id="st_${k}"${it.hidden ? ' hidden' : ''} title="${it.name}">${it.icon}<b id="s_${k}">0</b></span>`).join('') +
    `<span class="st" title="テーブルの料理">${DISH}<b id="s_dish">0</b></span>`;
  $('mItems').innerHTML = Object.entries(ITEMS).map(([k, it]) =>
    `<span id="m_${k}" data-k="${k}"${it.hidden ? ' hidden' : ''}>${it.icon}${it.name}<b id="mn_${k}">0</b></span>`).join('') +
    `<span>${DISH}テーブル<b id="mn_dish">0</b></span><span>${PENG}おうち<b id="mn_home">0</b></span>`;
  $('pill').addEventListener('click', () => toggleMore());
  $('more').addEventListener('click', () => toggleMore(false));
  // 下の ボタン（12/14 しょーくん）：作る＝その場で 作業台の札・なかま＝一覧
  $('craftBtn').addEventListener('click', () => { closeCrew(); openCraft(); });
  $('crewBtn').addEventListener('click', openCrew);
  $('crew').addEventListener('click', e => {
    if (e.target.closest('[data-x]')) return closeCrew();
    const i = e.target.closest('[data-i]')?.dataset.i, h = i !== undefined && ctx.G.helpers[+i]; if (!h) return;
    closeCrew(); ctx.camApi.follow(h.pos, 1); openPanel(h); ctx.fx.mark(h.pos.x, h.pos.z);
  });
  $('pClose').addEventListener('click', closePanel);
  $('pRoles').addEventListener('click', e => {
    const r = e.target.closest('[data-r]')?.dataset.r, h = panelH; if (!r || !h) return;
    if (r === 'auto') { h.auto = true; ctx.fx.float('おまかせ', h.pos, 1.5); }
    else { h.auto = false; if (r !== h.role) { setRole(h, r); h.job = null; if (h.state === 'work') { h.state = 'idle'; h.t = 0; } } ctx.fx.float(ROLE[r].name + 'に するね', h.pos, 1.5); }
    ctx.saveSoon?.(); drawPanel();
  });
}

// くわしく（日・時こく・にぎわいの棒・ためた物の名前と上限・なかま）を ひらく／とじる。8秒で とじる
let lastLv = 0, moreT = 0;
function toggleMore(on = $('more').hidden) {
  $('more').hidden = !on; $('pill').setAttribute('aria-expanded', on); moreT = on ? 8 : 0;
  if (on) { updHud(); clockHud(); }
}

// 上の帯には 手に入れた物を ぜんぶ 出す（12/14〜。前の「えらんで 出す」G.bar は 使わない）
const seen = k => !ITEMS[k].hidden || ctx.G.unlock.has(k);
// ふえた物は ぽよん（なかまが 運んだ物も）
let lastN = {};
function bump(el) { el.classList.remove('got'); void el.offsetWidth; el.classList.add('got'); }

// リーダーが 手に入れた物：絵が 体から 上の帯の その物へ とぶ（12/14 しょーくん「手に もって 運ぶんじゃなくて 上の欄に」）
export function flyBar(k, pos) {
  updHud();
  const app = $('app'), el = $('st_' + k), ic = el?.querySelector('svg'); if (!ic || el.hidden || !ITEMS[k]) return;
  const [x, y] = ctx.camApi.project({ x: pos.x, y: 1.1, z: pos.z }), a = app.getBoundingClientRect(), r = ic.getBoundingClientRect();
  const d = document.createElement('div'); d.className = 'fly'; d.innerHTML = ITEMS[k].icon;
  d.style.transform = `translate(${x}px,${y}px) scale(1.3)`; app.appendChild(d); void d.offsetWidth;
  d.style.transform = `translate(${r.left - a.left + r.width / 2}px,${r.top - a.top + r.height / 2}px) scale(.9)`;
  setTimeout(() => { d.remove(); bump(el); }, 560);
}
// 上の欄が いっぱい
export function fullHint() { hint(ctx.G.lv >= BUILDINGS.warehouse.lv ? 'いっぱい！ 倉庫を 建てよう' : 'いっぱい！', true); }

export function updHud() {
  const G = ctx.G; if (!G) return;
  const s = G.kitchen.stock, cap = stockCapOf();
  for (const k in ITEMS) {
    const n = s[k] || 0, el = $('s_' + k), sh = seen(k); el.textContent = n; el.classList.toggle('full', n >= cap);
    $('mn_' + k).textContent = n + '/' + cap;
    $('st_' + k).hidden = !sh; $('m_' + k).hidden = !sh;
    if (sh && n > (lastN[k] ?? n)) bump($('st_' + k));
    lastN[k] = n;
  }
  $('crewBtn').hidden = !G.helpers.length;
  $('s_dish').textContent = $('mn_dish').textContent = G.table.dishes.length;
  $('mn_home').textContent = G.helpers.filter(h => h.home).length + '/' + G.helpers.length;
  $('s_made').textContent = G.made; $('s_peng').textContent = G.helpers.length + '/' + MAP.cap;
  // にぎわいの Lv：上の輪（ふえると ぽよん）と、くわしくの棒
  const a = LV[G.lv], b = LV[Math.min(LV.length - 1, G.lv + 1)], p = b > a ? Math.max(0, Math.min(1, (G.nigi - a) / (b - a))) : 1;
  if (lastLv && G.lv > lastLv) { const pl = $('pill'); pl.classList.remove('up'); void pl.offsetWidth; pl.classList.add('up'); }
  lastLv = G.lv;
  $('lvNum').textContent = G.lv; $('lv').textContent = 'にぎわい Lv' + G.lv;
  $('stg').textContent = STAGES[G.stage || 1]?.name || '';   // 島の段階
  $('lvArc').style.strokeDasharray = (p * 100).toFixed(1) + ' 100'; $('barFill').style.width = p * 100 + '%';
  $('nigiNext').textContent = b > a ? 'あと ' + Math.max(1, Math.ceil(b - G.nigi)) : 'MAX';
  const any = Object.values(BUILDINGS).some(d => G.lv >= d.lv && (!d.need || G.unlock.has(d.need)));   // はじめは ピッケルが できてから
  if (any && $('buildBtn').hidden && ctx.mode !== 'build' && $('craft').hidden) { $('buildBtn').hidden = false; $('buildBtn').classList.add('new'); }
}

// 時こく（何日め・何時・あさ／ひる／ゆうがた／よる）
export function clockHud() {
  const G = ctx.G; if (!G) return; const h = Math.floor(G.clock);
  const ph = h >= 21 || h < 5 ? 'よる' : h < 10 ? 'あさ' : h < 16 ? 'ひる' : h < 19 ? 'ゆうがた' : 'よる';
  $('clock').innerHTML = `<b>${G.day}日め</b> ${h}時 <i>${ph}</i>`;
  $('clock').classList.toggle('night', ph === 'よる');
}

// はじめの ヒント（12/12）：木を つつく → 木のピッケル → 氷 → 調理台 → つりざお → テーブル → 料理。'' は ふつうの ヒントへ
// 調理台とテーブルが できたら ヒントは おしまい（12/12 しょーくん「くどい」）。工事は タップすると 上の欄から 入れる（12/14〜）
function startTip(G) {
  const has = k => G.kitchen.stock[k] || 0;
  const bOf = t => G.blds.find(b => b.type === t);
  const tool = (id, name, wood) => hasTool(id) ? '' : has('wood') >= wood ? '「作る」で ' + name + 'を 作ろう' : '木を つついてみよう';
  const site = (t, name) => {
    const b = bOf(t); if (b && !b.site) return ''; if (!b) return name + 'を 建てよう';
    if (ready(b)) return '工事を タップしよう';
    const need = Object.entries(stillNeed(b)), lack = need.find(([k, n]) => has(k) < n);
    if (!lack) return need.length ? '工事を タップしよう' : '';
    return lack[0] === 'ice' ? '氷を ほろう' : '木を つつこう';
  };
  return tool('pick', 'ピッケル', 3) || site('kitchen', '調理台') || tool('rod', 'つりざお', 2) || site('table', 'テーブル');
}

// 下のヒント：はじめの流れ（startTip・調理台とテーブルが できるまで）と、できごとの知らせ（txt・warn）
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
export function openPanel(h) { closeCrew(); panelH = h; $('panel').hidden = false; drawPanel(); }
export function closePanel() { panelH = null; $('panel').hidden = true; }
export function drawPanel() {
  const h = panelH; if (!h) return;
  $('pName').textContent = h.name; $('pDo').textContent = doing(h);
  $('pHome').textContent = h.home ? h.home.def.name : 'おうち なし';
  $('pHunger').style.width = Math.max(4, Math.min(100, (1 - Math.min(1, h.hunger)) * 100)) + '%';
  $('pHunger').classList.toggle('low', h.hunger >= 1);
  const rs = ROLES.filter(r => !ROLE[r].shop || h.role === r || ctx.G.blds.some(b => b.def.work && !b.site));   // しょくにん係は 工房が できてから
  $('pRoles').style.setProperty('--n', rs.length + 1 > 5 ? 3 : rs.length + 1);
  $('pRoles').innerHTML = [['auto', 'おまかせ'], ...rs.map(r => [r, ROLE[r].name])].map(([r, n]) =>
    `<button type="button" data-r="${r}" class="${(r === 'auto' ? h.auto : !h.auto && h.role === r) ? 'on' : ''}">${n}${r !== 'auto' && h.auto && h.role === r ? '<small>いま</small>' : ''}</button>`).join('');
}
// なかまの一覧（下の「なかま」・12/14 しょーくん）。タップで その子の札へ
function openCrew() { closePanel(); drawCrew(true); $('crew').hidden = false; }
export function closeCrew() { $('crew').hidden = true; }
const roleTx = h => h.auto ? 'おまかせ' : ROLE[h.role]?.name || '';
function drawCrew(all) {
  const hs = ctx.G.helpers, L = $('crewList'); $('crewN').textContent = hs.length + '/' + MAP.cap;
  if (all || L.children.length !== hs.length) { L.innerHTML = hs.map((h, i) => `<button type="button" data-i="${i}"><b>${h.name}</b><span>${roleTx(h)}</span><small>${doing(h)}</small></button>`).join(''); return; }
  hs.forEach((h, i) => { const r = L.children[i]; r.children[1].textContent = roleTx(h); r.children[2].textContent = doing(h); });   // 0.5秒ごとは 字だけ（押している 途中で 作りなおさない）
}
// 上の数・くわしく・札は 0.5秒ごとに書きかえる
let pt = 0, ht = 0;
export function updPanel(dt) {
  if ((ht -= dt) <= 0) { ht = .5; updHud(); craftTick(); if (moreT > 0 && (moreT -= .5) <= 0) toggleMore(false); if (!$('crew').hidden) drawCrew(); }
  if (!panelH) return; pt -= dt; if (pt <= 0) { pt = .5; $('pDo').textContent = doing(panelH); $('pHunger').style.width = Math.max(4, (1 - Math.min(1, panelH.hunger)) * 100) + '%'; } }
