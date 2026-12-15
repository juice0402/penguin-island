// ペンギン島：作業台（道具を作る）。道具は村のみんなで使える・こわれない（data/tools.js）
// リーダーが作業台に着くと、頭の荷物を置いて（deliver）札がひらく。材料は ためた物から へる
import { ctx } from './state.js';
import { TOOLS, POWER } from './data/tools.js';
import { ITEMS } from './data/items.js';
import { updStock, addNigi } from './kitchen.js';
import { updHud, hint, closePanel, closeCrew } from './hud.js';
import { sfx } from './sound.js';
import { tradeCards, doTrade } from './visits.js';
import { hop } from './emote.js';
import { WMAKE, wReady, wearRows, dyeRows, wearCan, wearFresh, wearWait, seeWear as seeW, makeWear } from './wearcraft.js';
import { iconImg } from './modelicon.js';

const $ = id => document.getElementById(id);
export const hasTool = id => !!ctx.G && ctx.G.unlock.has('t_' + id);
export const giveTool = id => ctx.G.unlock.add('t_' + id);
// 1回たたくと へる かたさ（0 は ほれない）
export const power = give => (POWER[give] || (() => 1))(hasTool);
const need = t => (!t.need || hasTool(t.need)) && (!t.after || ctx.G.blds.some(b => b.type === t.after && !b.site)) && (!t.stage || (ctx.G.stage || 1) >= t.stage);
const canPay = t => Object.entries(t.cost).every(([k, n]) => (ctx.G.kitchen.stock[k] || 0) >= n);
// いま作れる道具があるか（ヒント用）
export const nextTool = () => TOOLS.find(t => !hasTool(t.id) && need(t));
export const canCraft = () => { const t = nextTool(); return !!t && canPay(t); };

let wasBuildHidden = true, pickId = null, mode = 'tool', tab = 'tool';   // mode：tool 作業台・trade 行商の こうかん（visits.js）  tab：tool 道具・wear きせかえ・dye そめる（12/15・wearcraft.js）
const TABS = [['tool', '道具'], ['wear', 'きせかえ'], ['dye', 'そめる']];
// タブは はじめから 3つとも 出す（12/15 しょーくん「あとで 表示が ズレるのが いや」・まだの 間は 上の ひとことで 進み方を）
const showTabs = () => mode === 'tool';
// 道具の ならび：作れる物 → まだ ひみつ → できた物（12/15 しょーくん「一度 作った物は 後ろに」・きせかえと 同じ）
const toolRank = t => t.made ? 2 : t.locked ? 1 : 0;
const rows = () => !showTabs() || tab === 'tool' ? TOOLS.map(t => ({ id: t.id, name: t.name, cost: t.cost, desc: t.desc, made: hasTool(t.id), locked: !need(t), lockTx: 'まだ ひみつ', icon: iconImg('t:' + t.id) })).sort((a, b) => toolRank(a) - toolRank(b))
  : tab === 'wear' ? wearRows() : dyeRows();
function seeWear() { if (tab === 'wear') seeW(); }
export const craftOpen = () => !$('craft').hidden;
export const craftMode = () => craftOpen() ? mode : null;

// 札は 建てるモードと同じ形：上に ひとこと・カード・下に ボタン（えらぶ前は とじる／えらんだら やめる・作る）
export function mountCraft() {
  $('cTabs').addEventListener('click', e => { const t = e.target.closest('[data-t]')?.dataset.t; if (t && t !== tab) { seeWear(); tab = t; pickId = null; draw(); $('cCards').scrollLeft = 0; } });
  $('cCards').addEventListener('click', e => { const b = e.target.closest('.bc'); if (b && !b.disabled) { pickId = pickId === b.dataset.id ? null : b.dataset.id; draw(); } });
  $('craft').querySelector('.tbar').addEventListener('click', e => {
    const a = e.target.closest('[data-c]')?.dataset.c;
    if (a === 'close') closeCraft(); else if (a === 'cancel') { pickId = null; draw(); }
    else if (a === 'ok' && pickId) { if (mode === 'trade') { const id = pickId; pickId = null; const ok = doTrade(id); draw(); if (ok) $('cMsg').textContent = 'まいど！'; } else craft(pickId); }
  });
}

export function openCraft(m = 'tool') {
  if (ctx.mode === 'build') return;
  closePanel(); closeCrew(); pickId = null; mode = m;
  const nb = $('craftBtn').classList; tab = nb.contains('new') && showTabs() ? 'wear' : 'tool'; nb.remove('new'); draw();   // 新しい きせかえで てんが ついていたら きせかえから
  const ok = $('craft').querySelector('[data-c="ok"]'); ok.textContent = m === 'trade' ? 'こうかん' : '作る';
  $('craft').setAttribute('aria-label', m === 'trade' ? '行商' : '作業台');
  if (!craftOpen()) { wasBuildHidden = $('buildBtn').hidden; $('buildBtn').hidden = true; $('hint').classList.add('off'); }
  $('craft').hidden = false;
}
export function closeCraft() {
  if (!craftOpen()) return;
  seeWear();
  $('craft').hidden = true; $('buildBtn').hidden = wasBuildHidden; $('hint').classList.remove('off'); updHud(); hint();
}

// ひらいている間に 作れる／たりないが かわったら 札を 書きなおす（hud.js の 0.5秒ごと）
let sig = '';
const view = () => {
  const s = ctx.G.kitchen.stock, has = c => Object.entries(c).map(([k, n]) => (s[k] || 0) >= n).join();
  return mode === 'trade' ? tradeCards().map(c => c.ok + c.desc + has(c.give)).join('|') : tab + showTabs() + wearCan() + wearFresh() + rows().map(t => [t.made, t.locked, canPay(t), has(t.cost)].join()).join('|');
};
export function craftTick() { if (craftOpen() && view() !== sig) draw(); }
function draw() {
  sig = view();
  if (mode === 'trade') return drawTrade();
  const tabs = showTabs(); if (!tabs) tab = 'tool';
  const list = rows(); $('cTabs').hidden = !tabs;
  if (tabs) $('cTabs').innerHTML = TABS.map(([k, n]) => `<button type="button" data-t="${k}"${k === tab ? ' class="on"' : ''}>${n}${k === 'wear' && tab !== 'wear' && wearFresh() ? '<i></i>' : ''}</button>`).join('');
  if (pickId && !list.some(t => t.id === pickId && !t.made && !t.locked && canPay(t))) pickId = null;   // 材料が たりなくなった
  const s = ctx.G.kitchen.stock;
  $('cCards').innerHTML = list.map(t => {
    const { made, locked } = t, ok = !made && !locked && canPay(t);
    const cost = locked ? '' : Object.entries(t.cost).map(([k, n]) =>
      `<span${!made && (s[k] || 0) < n ? ' class="lack"' : ''}>${ITEMS[k].icon}${n}</span>`).join('');
    return `<button type="button" class="bc${t.icon ? ' wc' : ''}${made ? ' done' : ''}${pickId === t.id ? ' on' : ''}" data-id="${t.id}"${ok ? '' : ' disabled'}>` +
      `<b>${t.icon && !locked ? t.icon : ''}${locked ? '？？？' : t.name}</b><span class="cost">${cost}</span><small>${made ? 'できた' : locked ? t.lockTx : t.desc}</small></button>`;
  }).join('');
  const p = list.find(t => t.id === pickId);
  $('craft').classList.toggle('picking', !!p);
  $('cMsg').textContent = p ? (tab === 'dye' ? p.name.split('（')[0] + 'を ' + p.desc + '？' : p.name + 'を 作る？') : tab === 'dye' ? (!list.length ? 'きせかえを 手に入れたら そめられるよ' : list.every(t => t.made) ? 'ぜんぶ そめた！' : 'どれを そめる？')
    : tab === 'wear' ? (!WMAKE.some(wReady) ? wearWait() + ' 作れるよ' : list.every(t => t.made || t.locked) ? (wearWait() ? wearWait() + ' ふえるよ' : 'ぜんぶ できた！') : wearCan() ? 'なにを 作る？' : '材料を あつめよう')
    : TOOLS.every(t => hasTool(t.id)) ? 'ぜんぶ できた！' : !nextTool() ? '建てると ふえるよ' : canCraft() ? 'なにを 作る？' : '材料を あつめよう';
}

// 行商の こうかん：カードは 上に もらう物・まんなかに わたす物
function drawTrade() {
  const s = ctx.G.kitchen.stock, list = tradeCards();
  if (pickId && !list.find(c => c.id === pickId)?.ok) pickId = null;
  $('cCards').innerHTML = list.map(c => {
    const cost = Object.entries(c.give).map(([k, n]) => `<span${!c.done && (s[k] || 0) < n ? ' class="lack"' : ''}>${ITEMS[k].icon}${n}</span>`).join('');
    return `<button type="button" class="bc${c.icon ? ' wc' : ''}${c.done ? ' done' : ''}${pickId === c.id ? ' on' : ''}" data-id="${c.id}"${c.ok ? '' : ' disabled'}>` +
      `<b>${c.icon}${c.name}</b><span class="cost">${cost}</span><small>${c.desc}</small></button>`;
  }).join('');
  const p = list.find(c => c.id === pickId);
  $('craft').classList.toggle('picking', !!p);
  $('cMsg').textContent = p ? p.name + 'と こうかん？' : list.every(c => c.done) ? 'また きてね！' : 'いらっしゃい！ なにと こうかん？';
}

function craft(id) {
  if (id.startsWith('w:') || id.startsWith('d:')) return craftWear(id);
  const G = ctx.G, t = TOOLS.find(q => q.id === id); if (!t || hasTool(id) || !need(t) || !canPay(t)) return;
  for (const [k, n] of Object.entries(t.cost)) G.kitchen.stock[k] -= n;
  giveTool(id); pickId = null; updStock(); updHud(); draw(); $('cMsg').textContent = t.name + 'が できた！'; ctx.saveSoon?.(); addNigi(1);
  sfx('done'); ctx.fx.toast(t.name + ' できた！'); ctx.fx.float(t.name, G.player.pos, 1.6, 'big'); ctx.fx.hearts?.(G.player.pos); hop(G.player);
}

// きせかえを 作る・そめる（12/15・wearcraft.js）
function craftWear(id) {
  const G = ctx.G, name = makeWear(id); if (!name) return;
  pickId = null; updStock(); updHud(); draw();
  $('cMsg').textContent = name + 'が できた！'; sfx('done'); ctx.fx.float(name, G.player.pos, 1.6, 'big'); ctx.fx.hearts?.(G.player.pos); hop(G.player);
}
