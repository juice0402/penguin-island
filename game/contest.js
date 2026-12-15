// ペンギン島：島を深くする E の 釣り大会（できごと contest・9〜14時）
// なかまは みんな その間だけ つり係（もとの係は h.cRole・セーブは もとの係で）。リーダーも つれば 入る
// つった数を 数えて（大きな魚は 2）、いちばんの子に メダル（次の朝まで）と にぎわい +TUNE.contestNigi。はじめての 優勝で トロフィー（かざり）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { BUILDINGS } from './data/buildings.js';
import { setRole } from './penguins.js';
import { medal } from './models/onsen.js';
import { addNigi } from './kitchen.js';
import { sfx, jingle } from './sound.js';
import { updHud } from './hud.js';
import { endPlay } from './yuge.js';
import { giveWear, wearLeft } from './wear.js';

let C = null, medals = [];
// つった数は G.cSc（{ day, s: { 名前: 数 } }・リーダーは '@'）に。セーブに 入るので 開き直しても 続きから（12/15 Codex #5 の 12）
const keyOf = e => e === ctx.G.player ? '@' : e.name;

export function contestStart(resume) {
  const G = ctx.G; C = { on: true };
  if (!(G.cSc && G.cSc.day === G.day)) G.cSc = { day: G.day, s: {} };
  for (const h of G.helpers) {
    if ('cRole' in h) continue; h.cRole = h.role;   // もとの係（null でも 大会の間は 持っている＝'cRole' in h）
    if (h.role !== 'fish') { setRole(h, 'fish'); if (!resume) ctx.fx.float('がんばる！', h.pos, 1.3); }
    if (!resume && ['play', 'idle'].includes(h.state) && !h.inside) { endPlay(h); h.state = 'idle'; h.t = ctx.rnd() * .6; }   // あそびを やめて つりへ
  }
  if (!resume) sfx('whistle', G.player.pos);
}
// つれた（jobs.js の catchFish から）。いまの数（大会でなければ 0）
export function contestCatch(e, k) {
  if (!C) return 0; const s = ctx.G.cSc.s, key = keyOf(e), n = (s[key] || 0) + (k === 'bigfish' ? 2 : 1); s[key] = n; return n;
}
export function contestEnd(resume) {
  const G = ctx.G; if (!C) return;
  for (const h of G.helpers) if ('cRole' in h) { setRole(h, h.cRole); delete h.cRole; }
  C = null; if (resume) return;
  const s = G.cSc?.s || {}; G.cSc = null;
  let best = null, bn = 0; for (const e of [G.player, ...G.helpers]) { const n = s[keyOf(e)] || 0; if (n > bn) { bn = n; best = e; } }
  if (!best) { ctx.fx.toast('だれも つれなかった…'); return; }
  const name = best === G.player ? 'リーダー' : best.name;
  ctx.fx.toast('優勝は ' + name + '！ ' + bn + 'ひき'); jingle('lvup');
  best.joy = 1; ctx.fx.float('優勝！', best.pos, 1.6, 'big'); ctx.fx.hearts(best.pos);
  medals.push({ e: best, g: medal(best.P) }); addNigi(TUNE.contestNigi);
  if (!G.unlock.has('r_trophy')) { G.unlock.add('r_trophy'); ctx.fx.toast(BUILDINGS.trophy.name + 'を 手に入れた！'); document.getElementById('buildBtn')?.classList.add('new'); }
  const wl = wearLeft('contest', true); if (wl) giveWear(wl);   // 優勝の きせかえ（表の 上から 順に・12/15）
  updHud(); ctx.saveSoon?.();
}
// メダルは 次の朝 はずす（events.js の newDay）・島が かわったら すてる
export function contestDawn() { for (const m of medals) m.g.parent?.remove(m.g); medals = []; }
export function contestReset() { C = null; medals = []; }
export const contestOn = () => !!C;
