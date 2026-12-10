// ペンギン島：画面の上の表示と、下のヒント
import { ctx } from './state.js';
import { ITEMS } from './data/items.js';
import { LV } from './data/decos.js';
import { MAP } from './data/maps.js';

const $ = id => document.getElementById(id);
const DISH = '<svg viewBox="0 0 18 18"><rect x="2" y="12" width="14" height="3" rx="1" fill="#c9d6e2"/><rect x="5" y="7" width="8" height="5" rx="1" fill="#ff8a6a"/><rect x="10" y="5" width="2" height="2" fill="#63c04a"/></svg>';
const PENG = '<svg viewBox="0 0 18 18"><rect x="4" y="3" width="10" height="13" rx="2" fill="#252a33"/><rect x="6" y="8" width="6" height="7" rx="1" fill="#fff"/><rect x="7.5" y="6" width="3" height="2" fill="#ff9a1f"/></svg>';

// アイテムの表から、上の表示を作る
export function buildHud() {
  $('stats').innerHTML = Object.entries(ITEMS).map(([k, it]) =>
    `<span class="st" id="st_${k}"${it.hidden ? ' hidden' : ''}>${it.icon}${it.name}<b id="s_${k}">0</b></span>`).join('') +
    `<span class="st">${DISH}りょうり<b id="s_made">0</b></span><span class="st">${PENG}なかま<b id="s_peng">0</b></span>`;
}

export function updHud() {
  const G = ctx.G; if (!G) return;
  const s = G.kitchen.stock;
  for (const k in ITEMS) {
    $('s_' + k).textContent = s[k] || 0;
    if (ITEMS[k].hidden) $('st_' + k).hidden = !G.unlock.has(k);
  }
  $('s_made').textContent = G.made; $('s_peng').textContent = G.helpers.length + '/' + MAP.cap;
  $('lv').textContent = 'にぎわい Lv' + G.lv;
  const a = LV[G.lv], b = LV[Math.min(LV.length - 1, G.lv + 1)];
  $('barFill').style.width = (b > a ? Math.min(100, (G.nigi - a) / (b - a) * 100) : 100) + '%';
}

export function hint(txt, warn) {
  const el = $('hint');
  const alone = ctx.G && !ctx.G.helpers.length;
  el.textContent = txt || (ctx.input.mode === 'stick' ? '下をさわってスティックで歩くよ。止まると、となりの物を使うよ'
    : alone ? 'ひとりぐらしの はじまり。氷・つり穴・キッチンを タップして 料理を作ろう'
    : '氷・つり穴・キッチンをタップ。ドラッグで見わたす・2本指で大きさを変えられるよ');
  el.classList.toggle('warn', !!warn);
}
