// ペンギン島：作業台（道具を作る）。道具は村のみんなで使える・こわれない（data/tools.js）
// リーダーが作業台に着くと、頭の荷物を置いて（deliver）札がひらく。材料は ためた物から へる
import { ctx } from './state.js';
import { TOOLS, POWER } from './data/tools.js';
import { ITEMS } from './data/items.js';
import { updStock } from './kitchen.js';
import { updHud, hint, closePanel } from './hud.js';
import { sfx } from './sound.js';

const $ = id => document.getElementById(id);
export const hasTool = id => !!ctx.G && ctx.G.unlock.has('t_' + id);
export const giveTool = id => ctx.G.unlock.add('t_' + id);
// 1回たたくと へる かたさ（0 は ほれない）
export const power = give => (POWER[give] || (() => 1))(hasTool);
const need = t => (t.need ? hasTool(t.need) : true);
const canPay = t => Object.entries(t.cost).every(([k, n]) => (ctx.G.kitchen.stock[k] || 0) >= n);
// いま作れる道具があるか（ヒント用）
export const nextTool = () => TOOLS.find(t => !hasTool(t.id) && need(t));
export const canCraft = () => { const t = nextTool(); return !!t && canPay(t); };

let wasBuildHidden = true;
export const craftOpen = () => !$('craft').hidden;

export function mountCraft() {
  $('cClose').addEventListener('click', closeCraft);
  $('cCards').addEventListener('click', e => { const b = e.target.closest('.bc'); if (b && !b.disabled) craft(b.dataset.id); });
}

export function openCraft() {
  if (ctx.mode === 'build') return;
  closePanel(); draw();
  if (!craftOpen()) { wasBuildHidden = $('buildBtn').hidden; $('buildBtn').hidden = true; $('hint').classList.add('off'); }
  $('craft').hidden = false;
}
export function closeCraft() {
  if (!craftOpen()) return;
  $('craft').hidden = true; $('buildBtn').hidden = wasBuildHidden; $('hint').classList.remove('off'); hint();
}

function draw() {
  const s = ctx.G.kitchen.stock;
  $('cCards').innerHTML = TOOLS.map(t => {
    const made = hasTool(t.id), locked = !need(t), ok = !made && !locked && canPay(t);
    const cost = locked ? '' : Object.entries(t.cost).map(([k, n]) =>
      `<span${!made && (s[k] || 0) < n ? ' class="lack"' : ''}>${ITEMS[k].icon}${n}</span>`).join('');
    return `<button type="button" class="bc${made ? ' done' : ''}" data-id="${t.id}"${ok ? '' : ' disabled'}>` +
      `<b>${locked ? '？？？' : t.name}</b><span class="cost">${cost}</span><small>${made ? 'できた' : locked ? 'まだ ひみつ' : t.desc}</small></button>`;
  }).join('');
  $('cMsg').textContent = TOOLS.every(t => hasTool(t.id)) ? 'ぜんぶ できた！' : canCraft() ? '' : 'もくざいを あつめよう';
}

function craft(id) {
  const G = ctx.G, t = TOOLS.find(q => q.id === id); if (!t || hasTool(id) || !need(t) || !canPay(t)) return;
  for (const [k, n] of Object.entries(t.cost)) G.kitchen.stock[k] -= n;
  giveTool(id); updStock(); updHud(); draw(); ctx.saveSoon?.();
  sfx('done'); ctx.fx.toast(t.name + ' できた！'); ctx.fx.float(t.name, G.player.pos, 1.6, 'big'); ctx.fx.hearts?.(G.player.pos);
}
