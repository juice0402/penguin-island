// ペンギン島：作業台（道具を作る）。道具は村のみんなで使える・こわれない（data/tools.js）
// リーダーが作業台に着くと、頭の荷物を置いて（deliver）札がひらく。材料は ためた物から へる
import { ctx } from './state.js';
import { TOOLS, POWER } from './data/tools.js';
import { ITEMS } from './data/items.js';
import { updStock, addNigi } from './kitchen.js';
import { updHud, hint, closePanel } from './hud.js';
import { sfx } from './sound.js';

const $ = id => document.getElementById(id);
export const hasTool = id => !!ctx.G && ctx.G.unlock.has('t_' + id);
export const giveTool = id => ctx.G.unlock.add('t_' + id);
// 1回たたくと へる かたさ（0 は ほれない）
export const power = give => (POWER[give] || (() => 1))(hasTool);
const need = t => (!t.need || hasTool(t.need)) && (!t.after || ctx.G.blds.some(b => b.type === t.after && !b.site));
const canPay = t => Object.entries(t.cost).every(([k, n]) => (ctx.G.kitchen.stock[k] || 0) >= n);
// いま作れる道具があるか（ヒント用）
export const nextTool = () => TOOLS.find(t => !hasTool(t.id) && need(t));
export const canCraft = () => { const t = nextTool(); return !!t && canPay(t); };

let wasBuildHidden = true, pickId = null;
export const craftOpen = () => !$('craft').hidden;

// 札は 建てるモードと同じ形：上に ひとこと・カード・下に ボタン（えらぶ前は とじる／えらんだら やめる・作る）
export function mountCraft() {
  $('cCards').addEventListener('click', e => { const b = e.target.closest('.bc'); if (b && !b.disabled) { pickId = pickId === b.dataset.id ? null : b.dataset.id; draw(); } });
  $('craft').querySelector('.tbar').addEventListener('click', e => {
    const a = e.target.closest('[data-c]')?.dataset.c;
    if (a === 'close') closeCraft(); else if (a === 'cancel') { pickId = null; draw(); } else if (a === 'ok' && pickId) craft(pickId);
  });
}

export function openCraft() {
  if (ctx.mode === 'build') return;
  closePanel(); pickId = null; draw();
  if (!craftOpen()) { wasBuildHidden = $('buildBtn').hidden; $('buildBtn').hidden = true; $('hint').classList.add('off'); }
  $('craft').hidden = false;
}
export function closeCraft() {
  if (!craftOpen()) return;
  $('craft').hidden = true; $('buildBtn').hidden = wasBuildHidden; $('hint').classList.remove('off'); updHud(); hint();
}

function draw() {
  const s = ctx.G.kitchen.stock;
  $('cCards').innerHTML = TOOLS.map(t => {
    const made = hasTool(t.id), locked = !need(t), ok = !made && !locked && canPay(t);
    const cost = locked ? '' : Object.entries(t.cost).map(([k, n]) =>
      `<span${!made && (s[k] || 0) < n ? ' class="lack"' : ''}>${ITEMS[k].icon}${n}</span>`).join('');
    return `<button type="button" class="bc${made ? ' done' : ''}${pickId === t.id ? ' on' : ''}" data-id="${t.id}"${ok ? '' : ' disabled'}>` +
      `<b>${locked ? '？？？' : t.name}</b><span class="cost">${cost}</span><small>${made ? 'できた' : locked ? 'まだ ひみつ' : t.desc}</small></button>`;
  }).join('');
  const p = TOOLS.find(t => t.id === pickId);
  $('craft').classList.toggle('picking', !!p);
  $('cMsg').textContent = p ? p.name + 'を 作る？' : TOOLS.every(t => hasTool(t.id)) ? 'ぜんぶ できた！' : !nextTool() ? '建てると ふえるよ' : canCraft() ? 'なにを 作る？' : '材料を あつめよう';
}

function craft(id) {
  const G = ctx.G, t = TOOLS.find(q => q.id === id); if (!t || hasTool(id) || !need(t) || !canPay(t)) return;
  for (const [k, n] of Object.entries(t.cost)) G.kitchen.stock[k] -= n;
  giveTool(id); pickId = null; updStock(); updHud(); draw(); $('cMsg').textContent = t.name + 'が できた！'; ctx.saveSoon?.(); addNigi(1);
  sfx('done'); ctx.fx.toast(t.name + ' できた！'); ctx.fx.float(t.name, G.player.pos, 1.6, 'big'); ctx.fx.hearts?.(G.player.pos);
}
