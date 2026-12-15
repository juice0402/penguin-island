// ペンギン島：きせかえ（12/15 しょーくん）。表は data/wear.js・模型は models/penguin.js の setWear・絵は wearicon.js
// 着る所は 頭・首・目もと。なかまの札の「きせかえ」・なかまの 一覧の いちばん上の「リーダー」から 札 #wear がひらく
// 札は 絵つきの 棚（12/15 しょーくん「札を 絵つきの 棚に」）：タブ → 棚（タップで すぐ 着る・まだの物は かげ）→ 下に 名前と 色（そめた 色から えらぶ）
// ひらいている間は その子に カメラを 近づけて ついていく（札に かくれない 高さ）。とじると 前の 見え方に もどす
// 1回 手に入れたら だれでも 何人でも 着られる（G.unlock の 'w_' + key）。key は id か id~色。着ている物は e.wear（{ head, neck, eye }・セーブ）
// おまかせ（12/15 しょーくん「おまかせ いいね・自分で 着せた場合は それ固定」）：なかまは 夜明けに ときどき 自分で 着がえる・新しい物は ひとりが さっそく 着てみる。札で 着せた子は h.wl（固定・セーブ）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { WEAR, WEAR_OF, WEAR_N, SLOTS, FROM, DYES } from './data/wear.js';
import { setWear } from './models/penguin.js';
import { wearIcon } from './wearicon.js';
import { addNigi } from './kitchen.js';
import { openPanel, closePanel, closeCrew, panelOf } from './hud.js';
import { closeCraft } from './craft.js';
import { emote, hop } from './emote.js';
import { speak } from './talk.js';
import { one } from './acts.js';
import { sfx } from './sound.js';
import { personaOf } from './data/persona.js';

const $ = id => document.getElementById(id);
export const hasWear = key => !!ctx.G && ctx.G.unlock.has('w_' + key);
const parse = key => { const [id, dy] = String(key).split('~'); return { id, dy, w: WEAR_OF[id] }; };
export const wearName = key => { const { w, dy } = parse(key); return w ? w.name + (dy ? '（' + DYES[dy].name + '）' : '') : ''; };
export const wearCount = () => ctx.G ? [...ctx.G.unlock].filter(k => k.startsWith('w_') && WEAR_OF[k.slice(2).split('~')[0]]).length : 0;

// 手に入れる（もう あれば false）。作業台・そめる・宝箱・行商・釣り大会・雪まつり・新しい なかまから。by：もう 着ている子（ほかの子は 着てみない）
export function giveWear(key, by) {
  const G = ctx.G, { w } = parse(key); if (!w || hasWear(key)) return false;
  G.unlock.add('w_' + key); ctx.fx.toast(wearName(key) + 'を 手に入れた！'); addNigi(1); if (!by) tryNew(key); ctx.saveSoon?.();
  return true;
}
// 新しい なかまは 何か 着てくる（12/15 しょーくん「そのまま 衣装アンロック」）。jobs.js の rescue（はじめての なかまは のぞく）・traveler.js の すむ とき
// まだの friend の 物を 表の 上から 順に 着て きて、そのまま 手に入る。ぜんぶ あれば 手に入れた物から おまかせ
export function arriveWear(h) {
  const key = wearLeft('friend', true);
  if (!key) { autoDress(h); return; }
  const first = !WEAR.some(q => hasWear(q.id));
  putOn(h, WEAR_OF[key].slot, key); giveWear(key, h);
  if (first) ctx.fx.toast('なかまの 札で 着られるよ');
}

// ---------- おまかせ ----------
const ownKeys = s => [...ctx.G.unlock].filter(k => k.startsWith('w_')).map(k => k.slice(2)).filter(k => parse(k).w?.slot === s);
const auto = h => h !== ctx.G.player && !h.wl;
// 自分で えらんで 着る（手に入れた物から・ほかの 子と ちがう物を 7わり）。force：いまと ちがう 見た目に なるまで（札の「おまかせ」）
export function autoDress(h, force) {
  const m = personaOf(h)?.wear || {}, r = ctx.rnd, before = JSON.stringify(h.wear || {});
  const used = new Set(ctx.G.helpers.filter(q => q !== h).flatMap(q => Object.values(q.wear || {}).map(k => parse(k).id)));
  for (let n = 0; n < (force ? 6 : 1); n++) {
    for (const [s] of SLOTS) {
      const own = ownKeys(s), p = TUNE['wear' + s[0].toUpperCase() + s.slice(1)] * (m[s] ?? 1);
      if (!own.length || r() >= p) { putOn(h, s, null); continue; }
      const free = own.filter(k => !used.has(parse(k).id)), l = free.length && r() < .7 ? free : own;
      putOn(h, s, l[Math.floor(r() * l.length)]);
    }
    if (!force || JSON.stringify(h.wear || {}) !== before) break;
  }
  return JSON.stringify(h.wear || {}) !== before;
}
// 夜明け（events.js の newDay）：おまかせの 子は ときどき 着がえる（ねている 間に）
export function wearDawn() {
  for (const h of ctx.G.helpers) if (auto(h) && ctx.rnd() < TUNE.wearDay * (personaOf(h)?.wear?.ch ?? 1)) autoDress(h);
}
// 新しい 物を 手に入れたら：おまかせの 子の ひとり（リーダーに いちばん 近い 子）が さっそく 着てみる
function tryNew(key) {
  const G = ctx.G, P = G.player, s = parse(key).w?.slot; if (!s) return;
  const l = G.helpers.filter(auto).sort((a, b) => a.pos.distanceToSquared(P.pos) - b.pos.distanceToSquared(P.pos)); if (!l.length) return;
  putOn(l[0], s, key); react(l[0], key);
}
// まだない できごとの きせかえ（from）。first：表の 上から 順に（釣り大会・雪まつり）・ほかは でたらめ。なければ null
export function wearLeft(from, first) {
  const l = WEAR.filter(w => w.from === from && !hasWear(w.id)); if (!l.length) return null;
  return (first ? l[0] : l[Math.floor(ctx.rnd() * l.length)]).id;
}

// 着る・ぬぐ（key が null で ぬぐ）
export function putOn(e, slot, key) {
  e.wear = e.wear || {}; if (key) e.wear[slot] = key; else delete e.wear[slot];
  const { w, dy } = key ? parse(key) : {}; setWear(e.P, slot, w || null, dy ? DYES[dy].c : undefined);
}
// セーブから（ない物・手に入れていない物は 着ない）
export function applyWear(e, wr) {
  for (const [s] of SLOTS) { const k = wr?.[s], p = k && parse(k); putOn(e, s, p && p.w?.slot === s && hasWear(k) ? k : null); }
}

// ---------- 札 ----------
let who = null, slot = 'head', cam = null, focus = null;
export const wearOpen = () => !!who;
const nameOf = e => e === ctx.G.player ? 'リーダー' : e.name;
// 着ない ときの 名前：なかまの 頭は 係の ぼうし・リーダーの 首は 赤い マフラー
const noneTx = s => s === 'head' && who !== ctx.G.player && who.role ? '係の ぼうし' : s === 'neck' && who === ctx.G.player ? '赤い マフラー' : 'なし';
const howTx = w => w.from === 'friend' ? '新しい なかまが 着てくる' : w.from ? FROM[w.from] + 'で 見つかる' : w.lv && ctx.G.lv < w.lv ? 'Lv' + w.lv + 'で 作れる' : w.stage && (ctx.G.stage || 1) < w.stage ? '島が 大きくなったら' : '作業台で 作れる';
const keysOf = w => [w.id, ...(w.dye || []).map(d => w.id + '~' + d)];

export function mountWear() {
  $('wTabs').addEventListener('click', e => { const s = e.target.closest('[data-s]')?.dataset.s; if (s && s !== slot) { slot = s; focus = null; draw(); $('wShelf').scrollTop = 0; } });
  $('wShelf').addEventListener('click', e => {
    const b = e.target.closest('[data-id]'); if (!b || !who) return;
    const id = b.dataset.id; focus = id || null;
    if (!id) { if (who.wear?.[slot]) { putOn(who, slot, null); fix(); react(who, null); ctx.saveSoon?.(); } return draw(); }
    const w = WEAR_OF[id]; if (!hasWear(id) && !keysOf(w).some(hasWear)) { sfx('tap'); return draw(); }   // まだの物は 名前の 所に 手に入れ方
    const cur = who.wear?.[slot], key = cur && parse(cur).id === id ? cur : keysOf(w).find(hasWear);
    if (cur !== key) { putOn(who, slot, key); fix(); react(who, key); ctx.saveSoon?.(); }
    draw();
  });
  $('wDyes').addEventListener('click', e => {
    const k = e.target.closest('[data-k]')?.dataset.k; if (!k || !who || !hasWear(k) || who.wear?.[slot] === k) return;
    putOn(who, slot, k); fix(); react(who, k); ctx.saveSoon?.(); draw();
  });
  $('wear').querySelector('[data-w="close"]').addEventListener('click', () => closeWear());
  // おまかせ：その子が 自分で えらぶ（もう おまかせなら えらびなおす）
  $('wAuto').addEventListener('click', () => {
    if (!who || who === ctx.G.player) return;
    who.wl = false; const ch = autoDress(who, true); focus = null;
    if (ch) react(who, Object.values(who.wear || {})[0] || null); else { sfx('tap'); emote(who, 'ques'); }
    ctx.saveSoon?.(); draw();
  });
  $('pWear').addEventListener('click', () => { const h = panelOf(); if (h) openWear(h); });
}
// 札で 着せた・ぬがせた → その子は 固定（おまかせで かえない）
const fix = () => { if (who && who !== ctx.G.player) who.wl = true; };
function react(e, key) {
  sfx(key ? 'pop' : 'tap'); if (!e.moving) e.face = 0;   // こっちを むく
  if (!key) return;
  if (e === ctx.G.player) hop(e); else { e.joy = .7; emote(e, one(['spark', 'heart', 'note'])); speak(e, one(['にあう？', 'えへへ', 'じゃーん！', 'どう？'])); }
}

export function openWear(e) {
  if (ctx.mode === 'build' || !e) return;
  closePanel(); closeCrew(); closeCraft();
  const C = ctx.camApi; if (!who) cam = { s: C.s, cx: C.cx, cy: C.cy, free: C.free };
  who = e; slot = 'head'; focus = null; C.free = false; C.zoomBy(99); if (!e.moving) e.face = 0;
  $('wear').hidden = false; $('hint').classList.add('off'); draw(); follow(1);
}
// back：なかまの札に もどる（島を タップして とじたときは もどらない）
export function closeWear(back = true) {
  if (!who) return false;
  const e = who, C = ctx.camApi; who = null; $('wear').hidden = true; $('hint').classList.remove('off');
  if (cam) { Object.assign(C, cam); C.apply(); cam = null; }
  if (back && e !== ctx.G.player && ctx.G.helpers.includes(e)) openPanel(e);
  return true;
}
function draw() {
  if (!who) return;
  const cur = who.wear?.[slot] || null, curId = cur && parse(cur).id, list = WEAR.filter(w => w.slot === slot);
  $('wMsg').innerHTML = `${nameOf(who)}の きせかえ<span>${wearCount()}/${WEAR_N}</span>`;
  const wa = $('wAuto'); wa.hidden = who === ctx.G.player; wa.classList.toggle('on', !who.wl);   // リーダーは おまかせ なし
  $('wTabs').innerHTML = SLOTS.map(([s, n]) => `<button type="button" data-s="${s}"${s === slot ? ' class="on"' : ''}>${n}</button>`).join('');
  const own = w => keysOf(w).some(hasWear);
  $('wShelf').innerHTML = `<button type="button" class="wi none${cur ? '' : ' on'}" data-id="" aria-label="${noneTx(slot)}"><small>なし</small></button>` +
    list.map(w => { const ok = own(w), k = curId === w.id ? cur : keysOf(w).find(hasWear) || w.id;
      return `<button type="button" class="wi${ok ? '' : ' lk'}${curId === w.id ? ' on' : ''}${focus === w.id ? ' fo' : ''}" data-id="${w.id}" aria-label="${ok ? w.name : 'まだ'}">${wearIcon(k)}</button>`; }).join('');
  // 下の 行：えらんだ物の 名前・文（まだの物は 手に入れ方）・色
  const fw = WEAR_OF[focus || curId];
  if (!fw) { $('wItem').textContent = noneTx(slot); $('wDesc').textContent = cur ? '' : 'いまの まま'; $('wDyes').innerHTML = ''; return; }
  const ok = own(fw); $('wItem').textContent = ok ? fw.name : '？？？'; $('wDesc').textContent = ok ? fw.desc : howTx(fw);
  $('wDyes').innerHTML = ok ? keysOf(fw).map(k => { const d = parse(k).dy, c = d ? DYES[d].c : fw.c, has = hasWear(k);
    return `<button type="button" data-k="${k}" class="dy${has ? '' : ' no'}${cur === k ? ' on' : ''}" style="--c:#${c.toString(16).padStart(6, '0')}" aria-label="${d ? DYES[d].name : 'もとの 色'}"${has ? '' : ' disabled'}></button>`; }).join('') : '';
}
// その子が 札に かくれない 高さに なるよう ついていく（k=1 で すぐ）
function follow(k) {
  const C = ctx.camApi, v = C.v, top = $('wear').getBoundingClientRect().top || v.h * .55;
  const want = v.top + (top - v.top) * .55, dz = (v.acy - want) / (C.s * Math.sin(TUNE.camEl * Math.PI / 180));
  C.follow({ x: who.pos.x, y: 0, z: who.pos.z + dz }, k);
}
// 毎こま（main.js）：その子に ついていく（指で ずらしたら やめる）・いなくなったら とじる
export function updWear(dt) {
  if (!who) return;
  if (who !== ctx.G.player && !ctx.G.helpers.includes(who)) return closeWear();
  if (!ctx.camApi.free) follow(Math.min(1, dt * 6));
}
