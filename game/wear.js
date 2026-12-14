// ペンギン島：きせかえ（12/15 しょーくん）。表は data/wear.js・模型は models/penguin.js の setWear
// 着る所は 頭・首・目もと。なかまの札の「きせかえ」・なかまの 一覧の「リーダー」から 札 #wear がひらく
// ひらいている間は その子に カメラを 近づけて ついていく。とじると 前の 見え方に もどす
// 1回 手に入れたら だれでも 何人でも 着られる（G.unlock の 'w_' + id）。着ている物は e.wear（{ head, neck, eye }・セーブ）
import { ctx } from './state.js';
import { WEAR, WEAR_OF, SLOTS, FROM } from './data/wear.js';
import { setWear } from './models/penguin.js';
import { addNigi } from './kitchen.js';
import { openPanel, closePanel, closeCrew, panelOf } from './hud.js';
import { closeCraft } from './craft.js';
import { emote, hop } from './emote.js';
import { speak } from './talk.js';
import { one } from './acts.js';
import { sfx } from './sound.js';

const $ = id => document.getElementById(id);
export const hasWear = id => !!ctx.G && ctx.G.unlock.has('w_' + id);

// 手に入れる（もう あれば false）。作業台・宝箱・行商・釣り大会・雪まつりから
export function giveWear(id) {
  const G = ctx.G, w = WEAR_OF[id]; if (!w || hasWear(id)) return false;
  G.unlock.add('w_' + id); ctx.fx.toast(w.name + 'を 手に入れた！'); addNigi(1); ctx.saveSoon?.();
  return true;
}
// まだない できごとの きせかえ（from）から 1つ（なければ null）
export function wearLeft(from) { const l = WEAR.filter(w => w.from === from && !hasWear(w.id)); return l.length ? l[Math.floor(ctx.rnd() * l.length)].id : null; }

// 着る・ぬぐ（id が null で ぬぐ）
export function putOn(e, slot, id) {
  e.wear = e.wear || {}; if (id) e.wear[slot] = id; else delete e.wear[slot];
  setWear(e.P, slot, id ? WEAR_OF[id] : null);
}
// セーブから（ない物・手に入れていない物は 着ない）
export function applyWear(e, wr) {
  for (const [s] of SLOTS) { const id = wr?.[s]; putOn(e, s, id && WEAR_OF[id]?.slot === s && hasWear(id) ? id : null); }
}

// ---------- 札 ----------
let who = null, slot = 'head', cam = null;
export const wearOpen = () => !!who;
const nameOf = e => e === ctx.G.player ? 'リーダー' : e.name;
const hex = c => '#' + c.toString(16).padStart(6, '0');
// 着ない ときの カード：なかまの 頭は 係の ぼうし・リーダーの 首は 赤い マフラー
const noneTx = s => s === 'head' && who !== ctx.G.player && who.role ? '係の ぼうし' : s === 'neck' && who === ctx.G.player ? '赤い マフラー' : 'なし';
const howTx = w => w.from ? FROM[w.from] + 'で' : w.lv && ctx.G.lv < w.lv ? 'Lv' + w.lv + 'で 作れる' : w.stage && (ctx.G.stage || 1) < w.stage ? '島が 大きくなったら' : '作業台で 作れる';

export function mountWear() {
  $('wTabs').addEventListener('click', e => { const s = e.target.closest('[data-s]')?.dataset.s; if (s) { slot = s; draw(); $('wCards').scrollLeft = 0; } });
  $('wCards').addEventListener('click', e => {
    const b = e.target.closest('.bc'); if (!b || b.disabled || !who) return;
    const id = b.dataset.id || null; if ((who.wear?.[slot] || null) === id) return;
    putOn(who, slot, id); react(who, id); draw(); ctx.saveSoon?.();
  });
  $('wear').querySelector('[data-w]').addEventListener('click', () => closeWear());
  $('pWear').addEventListener('click', () => { const h = panelOf(); if (h) openWear(h); });
}
function react(e, id) {
  sfx(id ? 'pop' : 'tap'); if (!e.moving) e.face = 0;   // こっちを むく
  if (!id) return;
  if (e === ctx.G.player) hop(e); else { e.joy = .7; emote(e, one(['spark', 'heart', 'note'])); speak(e, one(['にあう？', 'えへへ', 'じゃーん！', 'どう？'])); }
}

export function openWear(e) {
  if (ctx.mode === 'build' || !e) return;
  closePanel(); closeCrew(); closeCraft();
  const C = ctx.camApi; if (!who) cam = { s: C.s, cx: C.cx, cy: C.cy, free: C.free };
  who = e; slot = 'head'; C.free = false; C.zoomBy(99); C.follow(e.pos, 1); if (!e.moving) e.face = 0;
  $('wear').hidden = false; $('hint').classList.add('off'); draw();
}
// back：なかまの札に もどる（島を タップして とじたときは もどらない）
export function closeWear(back = true) {
  if (!who) return false; const e = who, C = ctx.camApi; who = null; $('wear').hidden = true; $('hint').classList.remove('off');
  if (cam) { Object.assign(C, cam); C.apply(); cam = null; }
  if (back && e !== ctx.G.player && ctx.G.helpers.includes(e)) openPanel(e);
  return true;
}
function draw() {
  if (!who) return;
  const cur = who.wear?.[slot] || null, list = WEAR.filter(w => w.slot === slot);
  $('wMsg').textContent = nameOf(who) + 'の きせかえ';
  $('wTabs').innerHTML = SLOTS.map(([s, n]) => `<button type="button" data-s="${s}"${s === slot ? ' class="on"' : ''}>${n}</button>`).join('');
  const card = (id, name, desc, c, ok) => `<button type="button" class="bc wc${cur === id ? ' on' : ''}" data-id="${id || ''}"${ok ? '' : ' disabled'}>` +
    `<b>${c ? `<i style="background:${hex(c)}"></i>` : ''}${name}</b><small>${desc}</small></button>`;
  const got = list.filter(w => hasWear(w.id)), not = list.filter(w => !hasWear(w.id));
  $('wCards').innerHTML = card(null, noneTx(slot), cur ? 'ぬぐ' : 'いまの まま', 0, true) +
    got.map(w => card(w.id, w.name, w.desc, w.box[0][6], true)).join('') +
    not.map(w => card(w.id, '？？？', howTx(w), 0, false)).join('');
}
// 毎こま（main.js）：その子に ついていく（指で ずらしたら やめる）・いなくなったら とじる
export function updWear(dt) {
  if (!who) return;
  if (who !== ctx.G.player && !ctx.G.helpers.includes(who)) return closeWear();
  if (!ctx.camApi.free) ctx.camApi.follow(who.pos, Math.min(1, dt * 6));
}
