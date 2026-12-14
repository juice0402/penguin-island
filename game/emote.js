// しぐさ（12/14 しょーくん）：キャラクターから 出る 絵 emote（data/emotes.js）と、リーダーの うなずき nod・うれしくて はねる hop
// リーダーは しゃべらない（12/14 しょーくん「ゲームに よくある 喋らない 設定」）＝言葉の かわりに しぐさと 絵
import { makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { EMOTES } from './data/emotes.js';

const rnd = makeRnd(13);   // ゲームの 乱数とは べつ
export function emote(e, k) {
  const m = EMOTES[k]; if (!m || !e?.P.root.visible) return;
  ctx.fx.emote(Array.isArray(m.svg) ? m.svg[Math.floor(rnd() * m.svg.length)] : m.svg, e.pos, m.o);
}
export function nod(e) { e.nod = .8; }                       // うなずく（penguins.js の animEnt で 頭を 2回）
export function hop(e, k = 'spark') { e.joy = 1; if (k) emote(e, k); }   // うれしくて はねる
