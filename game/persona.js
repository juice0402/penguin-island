// なかまの 個性（12/15）：あたらしい なかまの 性格 pe と 見た目 lk を きめる（表は data/persona.js）
// 性格は いまの なかまに 少ない物から（6人までは みんな ちがう）・目と まゆげは 6わり 性格に にあう形・のこりは でたらめ
// 前の セーブの なかま（pe・lk なし）は 名前と 読む じゅんばんから きめる（開くたびに 同じ）
import { makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { PERSONA, BODY, BELLY, BEAK, CHEEK, EYES, BROWS, FAV_PLAY } from './data/persona.js';
import { RECIPES } from './data/recipes.js';
import { SOLO } from './data/acts.js';

export const nextKeep = [];   // 場面・確かめ用：つぎの mkHelper に わたす { pe, lk }

const pickOf = (r, a) => a[Math.floor(r() * a.length)];
const idx = (r, n) => Math.floor(r() * n);
function roll(r, pe) {
  const p = PERSONA.find(q => q.id === pe) || PERSONA[0], used = new Set(ctx.G?.helpers.map(h => h.lk?.[0]) || []);
  const free = BODY.map((_, i) => i).filter(i => !used.has(i));   // 体の色は いまの なかまと かさならない ように（10人まで）
  return [free.length ? pickOf(r, free) : idx(r, BODY.length), r() < .6 ? pickOf(r, p.eyes) : idx(r, EYES.length), r() < .6 ? pickOf(r, p.brows) : idx(r, BROWS.length),
    r() < .55 ? 0 : idx(r, BEAK.length), idx(r, CHEEK.length), r() < .75 ? 0 : 1 % BELLY.length];
}
function pickPe(r) {
  const n = {}; for (const h of ctx.G?.helpers || []) n[h.pe] = (n[h.pe] || 0) + 1;
  const min = Math.min(...PERSONA.map(p => n[p.id] || 0));
  return pickOf(r, PERSONA.filter(p => (n[p.id] || 0) === min)).id;
}
// あたらしい なかま（keep が あれば それ）
export function newKeep(keep) {
  if (keep?.pe && keep.lk) return keep;
  if (nextKeep.length) return nextKeep.shift();
  const r = ctx.rnd, pe = pickPe(r); return { pe, lk: roll(r, pe) };
}
// 前の セーブの なかま：名前から
export function keepOfName(name) {
  let s = 7; for (const ch of String(name)) s = (s * 31 + ch.charCodeAt(0)) % 2147483629;
  const r = makeRnd(s + 1); r(); r();   // はじめの 数は 名前が にていると にるので すてる
  const pe = pickPe(r); return { pe, lk: roll(r, pe) };   // 性格は 読みこんだ 子に 少ない物から（読む じゅんばんは いつも 同じ）
}
// 性格の おもさを 強める（表の 3 → 5 倍・2 → 3 倍。性格が 見て わかる くらいに）
export const amp = m => (m ? 1 + (m - 1) * 2 : 1);
// ひとりの しぐさの おもさ（性格で かける）
const SOLO_BY = Object.fromEntries(PERSONA.map(p => [p.id, SOLO.map(([k, w]) => [k, w * amp(p.solo[k])])]));
export const soloOf = e => SOLO_BY[e.pe] || SOLO;

// すきな ごはんと あそび場（12/15 しょーくん「好きな遊び場・好きな料理くらいまで」）：名前と 性格から いつも 同じ（セーブは いらない）
// 6わり 性格に にあう物・のこりは でたらめ。見た目と ふんいきだけ（にぎわいは かわらない）
const FAVS = new WeakMap();
export function favOf(h) {
  if (!h || !h.name || h === ctx.G?.player) return null;
  let f = FAVS.get(h); if (f && f.n === h.name) return f;
  let s = 11; for (const ch of String(h.name) + (h.pe || '')) s = (s * 31 + ch.charCodeAt(0)) % 2147483629;
  const r = makeRnd(s + 3); r(); r();
  const p = PERSONA.find(q => q.id === h.pe), food = p && r() < .6 ? pickOf(r, p.food) : pickOf(r, RECIPES.map(x => x.id));
  const play = p && r() < .6 ? pickOf(r, p.play) : pickOf(r, Object.keys(FAV_PLAY));
  f = { n: h.name, food, play, dish: RECIPES.find(x => x.id === food)?.dish }; FAVS.set(h, f); return f;
}
export const favDish = h => favOf(h)?.dish || null;
export const favSpot = (h, b) => { const f = favOf(h); return !!(f && b && FAV_PLAY[f.play].b?.includes(b.type)); };
// 札の 字：まだ 島に ない物は ？？？（料理は 作ったことが ある・あそび場は 建てたことが ある）
export function favText(h) {
  const f = favOf(h), G = ctx.G; if (!f) return null;
  const r = RECIPES.find(x => x.id === f.food), fp = FAV_PLAY[f.play];
  const fk = r && (r.start || G.unlock.has(r.id)), pk = !fp.b || fp.b.some(t => G.unlock.has('b_' + t) || G.blds.some(b => b.type === t && !b.site));
  return [fk ? r.name : '？？？', pk ? fp.name : '？？？'];
}
