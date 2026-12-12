// ペンギン島：画面の上の表示（Lv・時こく・ためた物）・下のヒント・なかまの札
import { ctx } from './state.js';
import { ITEMS, ROLES, ROLE } from './data/items.js';
import { LV } from './data/levels.js';
import { MAP } from './data/maps.js';
import { BUILDINGS } from './data/buildings.js';
import { setRole } from './penguins.js';
import { stockCapOf } from './kitchen.js';
import { hasTool } from './craft.js';

const $ = id => document.getElementById(id);
const DISH = '<svg viewBox="0 0 18 18"><rect x="2" y="12" width="14" height="3" rx="1" fill="#c9d6e2"/><rect x="5" y="7" width="8" height="5" rx="1" fill="#ff8a6a"/><rect x="10" y="5" width="2" height="2" fill="#63c04a"/></svg>';
const PENG = '<svg viewBox="0 0 18 18"><rect x="4" y="3" width="10" height="13" rx="2" fill="#252a33"/><rect x="6" y="8" width="6" height="7" rx="1" fill="#fff"/><rect x="7.5" y="6" width="3" height="2" fill="#ff9a1f"/></svg>';

// アイテムの表から、上の表示を作る（ふだんは 絵と数だけ。タップで くわしく）
export function buildHud() {
  $('stats').innerHTML = Object.entries(ITEMS).map(([k, it]) =>
    `<span class="st" id="st_${k}"${it.hidden ? ' hidden' : ''} title="${it.name}">${it.icon}<b id="s_${k}">0</b></span>`).join('') +
    `<span class="st" title="テーブルの料理">${DISH}<b id="s_dish">0</b></span>`;
  $('mItems').innerHTML = Object.entries(ITEMS).map(([k, it]) =>
    `<span id="m_${k}"${it.hidden ? ' hidden' : ''}>${it.icon}${it.name}<b id="mn_${k}">0</b></span>`).join('') +
    `<span>${DISH}テーブル<b id="mn_dish">0</b></span><span>${PENG}おうち<b id="mn_home">0</b></span>`;
  $('pill').addEventListener('click', () => toggleMore());
  $('more').addEventListener('click', () => toggleMore(false));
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

export function updHud() {
  const G = ctx.G; if (!G) return;
  const s = G.kitchen.stock, cap = stockCapOf();
  for (const k in ITEMS) {
    const n = s[k] || 0, el = $('s_' + k); el.textContent = n; el.classList.toggle('full', n >= cap);
    $('mn_' + k).textContent = n + '/' + cap;
    if (ITEMS[k].hidden) $('st_' + k).hidden = $('m_' + k).hidden = !G.unlock.has(k);
  }
  $('s_dish').textContent = $('mn_dish').textContent = G.table.dishes.length;
  $('mn_home').textContent = G.helpers.filter(h => h.home).length + '/' + G.helpers.length;
  $('s_made').textContent = G.made; $('s_peng').textContent = G.helpers.length + '/' + MAP.cap;
  // にぎわいの Lv：上の輪（ふえると ぽよん）と、くわしくの棒
  const a = LV[G.lv], b = LV[Math.min(LV.length - 1, G.lv + 1)], p = b > a ? Math.max(0, Math.min(1, (G.nigi - a) / (b - a))) : 1;
  if (lastLv && G.lv > lastLv) { const pl = $('pill'); pl.classList.remove('up'); void pl.offsetWidth; pl.classList.add('up'); }
  lastLv = G.lv;
  $('lvNum').textContent = G.lv; $('lv').textContent = 'にぎわい Lv' + G.lv;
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
function startTip(G) {
  const has = k => (G.kitchen.stock[k] || 0) + G.player.carry.filter(q => q === k).length;
  const built = t => G.blds.some(b => b.type === t && !b.site), site = t => G.blds.some(b => b.type === t && b.site);
  const tool = (id, name, wood) => hasTool(id) ? '' : has('wood') >= wood ? '作業台で ' + name + 'を 作ろう' : '木を つついてみよう';
  return tool('pick', 'ピッケル', 3)
    || (built('kitchen') ? '' : site('kitchen') ? '工事を タップしよう' : has('ice') < 3 ? '氷を ほってみよう' : has('wood') < 2 ? '木を つついてみよう' : '調理台を 建てよう')
    || tool('rod', 'つりざお', 2)
    || (built('table') ? '' : site('table') ? '工事を タップしよう' : !has('fish') && !G.kitchen.readyList.length ? 'つり穴を タップしよう' : has('wood') < 3 ? '木を つついてみよう' : 'テーブルを 建てよう')
    || (G.unlock.has('ate') || G.table.dishes.length ? '' : G.kitchen.cooking || G.kitchen.readyList.length || has('fish') ? '調理台を タップしよう' : 'つり穴を タップしよう');
}

// 下のヒント：ひとりぐらしの間と、なかまが来てから しばらく（札を ひらくか 40秒で 出さない）・いっぱいの知らせ
let tipTimer = 0;
export function hint(txt, warn) {
  const el = $('hint'), G = ctx.G;
  const alone = G && !G.helpers.length;
  const st = G && startTip(G);
  const t = txt || (
    alone && G.table.dishes.length && !G.unlock.has('ate') ? '料理を タップして 食べよう'
    : st ? st
    : alone ? '氷や つり穴を タップしよう'
    : ctx.tipDone ? '' : 'なかまを タップしてみよう');
  el.textContent = t; el.hidden = !t; el.classList.toggle('warn', !!warn);
  if (!alone && !txt && !st && t && !tipTimer) tipTimer = setTimeout(() => { ctx.tipDone = true; hint(); }, 40000);
}

// ---------- なかまの札（名前・していること・おなか・係） ----------
let panelH = null;
export const panelOf = () => panelH;
const DOING = {
  fish: 'つり中', ice: 'ほり中', cook: 'りょうり中', build: 'トントン', eat: 'もぐもぐ',
  sleep: 'すやすや', play: 'あそび中', wake: 'おはよう', enter: 'おうちへ',
  take: '材料を とりに', site: '材料を はこび中', net: '網へ', pile: 'ひろいに',
  dish: '料理を とりに', serve: '料理を はこび中', drop: 'はこび中', chute: 'すべり台へ',
  home: 'おうちへ', sleepOut: 'ねる場所 さがし', walk: 'おさんぽ', idle: 'ひとやすみ',
};
function doing(h) {
  if (h.state === 'walk' || h.state === 'work') return DOING[h.target?.kind] || DOING.walk;
  if (h.state === 'play') return h.play?.type === 'look' ? '海を ながめ中' : h.play?.type === 'ball' ? '雪がっせん' : DOING.play;
  return DOING[h.state] || DOING.idle;
}
export function openPanel(h) { panelH = h; $('panel').hidden = false; drawPanel(); if (!ctx.tipDone) { ctx.tipDone = true; hint(); } }
export function closePanel() { panelH = null; $('panel').hidden = true; }
export function drawPanel() {
  const h = panelH; if (!h) return;
  $('pName').textContent = h.name; $('pDo').textContent = doing(h);
  $('pHome').textContent = h.home ? h.home.def.name : 'おうち なし';
  $('pHunger').style.width = Math.max(4, Math.min(100, (1 - Math.min(1, h.hunger)) * 100)) + '%';
  $('pHunger').classList.toggle('low', h.hunger >= 1);
  $('pRoles').innerHTML = [['auto', 'おまかせ'], ...ROLES.map(r => [r, ROLE[r].name])].map(([r, n]) =>
    `<button type="button" data-r="${r}" class="${(r === 'auto' ? h.auto : !h.auto && h.role === r) ? 'on' : ''}">${n}${r !== 'auto' && h.auto && h.role === r ? '<small>いま</small>' : ''}</button>`).join('');
}
// 上の数・くわしく・札は 0.5秒ごとに書きかえる
let pt = 0, ht = 0;
export function updPanel(dt) {
  if ((ht -= dt) <= 0) { ht = .5; updHud(); if (moreT > 0 && (moreT -= .5) <= 0) toggleMore(false); }
  if (!panelH) return; pt -= dt; if (pt <= 0) { pt = .5; $('pDo').textContent = doing(panelH); $('pHunger').style.width = Math.max(4, (1 - Math.min(1, panelH.hunger)) * 100) + '%'; } }
