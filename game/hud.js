// ペンギン島：画面の上の表示（Lv・時こく・ためた物）・下のヒント・なかまの札
import { ctx } from './state.js';
import { ITEMS, ROLES, ROLE } from './data/items.js';
import { LV } from './data/levels.js';
import { MAP } from './data/maps.js';
import { BUILDINGS } from './data/buildings.js';
import { setRole } from './penguins.js';
import { stockCapOf } from './kitchen.js';

const $ = id => document.getElementById(id);
const DISH = '<svg viewBox="0 0 18 18"><rect x="2" y="12" width="14" height="3" rx="1" fill="#c9d6e2"/><rect x="5" y="7" width="8" height="5" rx="1" fill="#ff8a6a"/><rect x="10" y="5" width="2" height="2" fill="#63c04a"/></svg>';
const PENG = '<svg viewBox="0 0 18 18"><rect x="4" y="3" width="10" height="13" rx="2" fill="#252a33"/><rect x="6" y="8" width="6" height="7" rx="1" fill="#fff"/><rect x="7.5" y="6" width="3" height="2" fill="#ff9a1f"/></svg>';

// アイテムの表から、上の表示を作る
export function buildHud() {
  $('stats').innerHTML = Object.entries(ITEMS).map(([k, it]) =>
    `<span class="st" id="st_${k}"${it.hidden ? ' hidden' : ''}>${it.icon}${it.name}<b id="s_${k}">0</b></span>`).join('') +
    `<span class="st">${DISH}りょうり<b id="s_made">0</b></span><span class="st">${PENG}なかま<b id="s_peng">0</b></span>`;
  $('pClose').addEventListener('click', closePanel);
  $('pRoles').addEventListener('click', e => {
    const r = e.target.dataset && e.target.dataset.r, h = panelH; if (!r || !h) return;
    if (r === 'auto') { h.auto = true; ctx.fx.float('おまかせ', h.pos, 1.5); }
    else { h.auto = false; if (r !== h.role) { setRole(h, r); h.job = null; if (h.state === 'work') { h.state = 'idle'; h.t = 0; } } ctx.fx.float(ROLE[r].name + 'に するね', h.pos, 1.5); }
    ctx.saveSoon?.(); drawPanel();
  });
}

export function updHud() {
  const G = ctx.G; if (!G) return;
  const s = G.kitchen.stock, cap = stockCapOf();
  for (const k in ITEMS) {
    const el = $('s_' + k); el.textContent = s[k] || 0; el.classList.toggle('full', (s[k] || 0) >= cap);
    if (ITEMS[k].hidden) $('st_' + k).hidden = !G.unlock.has(k);
  }
  $('s_made').textContent = G.made; $('s_peng').textContent = G.helpers.length + '/' + MAP.cap;
  $('lv').textContent = 'にぎわい Lv' + G.lv;
  const a = LV[G.lv], b = LV[Math.min(LV.length - 1, G.lv + 1)];
  $('barFill').style.width = (b > a ? Math.min(100, (G.nigi - a) / (b - a) * 100) : 100) + '%';
  const any = Object.values(BUILDINGS).some(d => G.lv >= d.lv);
  if (any && $('buildBtn').hidden && ctx.mode !== 'build') { $('buildBtn').hidden = false; $('buildBtn').classList.add('new'); }
}

// 時こく（何日め・何時・あさ／ひる／ゆうがた／よる）
export function clockHud() {
  const G = ctx.G; if (!G) return; const h = Math.floor(G.clock);
  const ph = h >= 21 || h < 5 ? 'よる' : h < 10 ? 'あさ' : h < 16 ? 'ひる' : h < 19 ? 'ゆうがた' : 'よる';
  $('clock').innerHTML = `<b>${G.day}日め</b> ${h}時 <i>${ph}</i>`;
  $('clock').classList.toggle('night', ph === 'よる');
}

export function hint(txt, warn) {
  const el = $('hint'), G = ctx.G;
  const alone = G && !G.helpers.length;
  el.textContent = txt || (
    alone && G.table.dishes.length && G.nigi < 3 ? 'テーブルの 料理を タップして 食べよう（にぎわいが ふえるよ）'
    : alone ? 'ひとりぐらしの はじまり。氷・つり穴・キッチンを タップして 料理を作ろう'
    : 'なかまを タップすると 札が出るよ。ドラッグで見わたす・2本指で大きさ');
  el.classList.toggle('warn', !!warn);
}

// ---------- なかまの札（名前・していること・おなか・係） ----------
let panelH = null;
export const panelOf = () => panelH;
const DOING = {
  fish: 'つりを している', ice: '氷を ほっている', cook: '料理を している', build: 'トントン 建てている', eat: 'もぐもぐ 食べている',
  sleep: 'すやすや ねている', play: 'あそんでいる', wake: 'おきたところ', enter: 'おうちに 入るところ',
  take: '材料を とりに行く', site: '材料を はこんでいる', net: 'しかけ網へ 行く', pile: 'すべり台の 物を ひろいに行く',
  dish: '料理を とりに行く', serve: '料理を はこんでいる', drop: '荷物を はこんでいる', chute: 'すべり台へ はこんでいる',
  home: 'おうちへ かえる', sleepOut: 'ねる場所を さがしている', walk: 'おさんぽ', idle: 'ひとやすみ',
};
function doing(h) {
  if (h.state === 'walk' || h.state === 'work') return DOING[h.target?.kind] || DOING.walk;
  if (h.state === 'play') return h.play?.type === 'look' ? '海を ながめている' : h.play?.type === 'ball' ? '雪だまで あそんでいる' : DOING.play;
  return DOING[h.state] || DOING.idle;
}
export function openPanel(h) { panelH = h; $('panel').hidden = false; drawPanel(); }
export function closePanel() { panelH = null; $('panel').hidden = true; }
export function drawPanel() {
  const h = panelH; if (!h) return;
  $('pName').textContent = h.name; $('pDo').textContent = doing(h);
  $('pHome').textContent = h.home ? 'おうち：' + h.home.def.name : 'おうち：まだない';
  $('pHunger').style.width = Math.max(4, Math.min(100, (1 - Math.min(1, h.hunger)) * 100)) + '%';
  $('pHunger').classList.toggle('low', h.hunger >= 1);
  $('pRoles').innerHTML = [['auto', 'おまかせ'], ...ROLES.map(r => [r, ROLE[r].name])].map(([r, n]) =>
    `<button type="button" data-r="${r}" class="${(r === 'auto' ? h.auto : !h.auto && h.role === r) ? 'on' : ''}">${n}${r !== 'auto' && h.auto && h.role === r ? '<small>いま</small>' : ''}</button>`).join('');
}
// 札は 0.5秒ごとに書きかえる
let pt = 0;
export function updPanel(dt) { if (!panelH) return; pt -= dt; if (pt <= 0) { pt = .5; $('pDo').textContent = doing(panelH); $('pHunger').style.width = Math.max(4, (1 - Math.min(1, panelH.hunger)) * 100) + '%'; } }
