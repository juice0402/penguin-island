// ペンギン島：島を深くする F の 小さな土地（ゆきまつりの島から・名所が できるたびと TUNE.rndLandDays 日ごと）
// キーは 'r:<種>'。種から いつも 同じ 形・中身・色に なる（セーブは G.lands の k と driftQ の land のまま）
// 形の文字は data/stages.js の LANDS と 同じ。くっつく岸は 種で えらび、海が ふさがっていたら lands.js が ほかの岸を ためす
import { makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';

// 小島の 種類：col 色・pool ほれる物の 文字（多いほど 出やすい）・done くっついたときの お知らせ
const KINDS = [
  { col: [0x8fb2c9, 0xe8f3fa, 0xd9eaf5], pool: 'iiigo', done: '氷の 小島が くっついた！' },
  { col: [0xc9b48d, 0xf0e2bf, 0xe8d6ae], pool: 'ssskkF', done: '浜の 小島が くっついた！' },
  { col: [0x7f9a8a, 0xe6f0e8, 0xd7e7dc], pool: 'tttbbF', done: '森の 小島が くっついた！' },
  { col: [0x8a7a70, 0xddd3ca, 0xd0c5bb], pool: 'ooohR', done: '岩の 小島が くっついた！' },
  { col: [0xa3adb8, 0xe9edf2, 0xdde3ea], pool: 'itosbgk', done: '小島が くっついた！' },
];
const cache = new Map();

export const isRnd = k => typeof k === 'string' && k.startsWith('r:');
export const newRndKey = () => 'r:' + (1 + Math.floor(ctx.rnd() * 2e9));
// 小さな土地を 待ち列へ（くっついた・ながれている・まっている 物を ぜんぶ 数えて TUNE.rndLandMax まで）。名所（stage.js）と 夜明け（meisho.js の fDawn）から
export function queueRnd() {
  const G = ctx.G, n = (G.lands || []).filter(l => isRnd(l.k)).length + G.drifts.filter(d => isRnd(d.land)).length + G.driftQ.filter(q => isRnd(q.land)).length;
  if (n >= TUNE.rndLandMax) return false;
  G.driftQ.push({ land: newRndKey(), toast: '小さな 土地が くる！' }); return true;
}

// 種から 土地の表（LANDS と 同じ形）。rnd：ほかの岸も ためしてよい
export function rndLand(k) {
  if (!isRnd(k)) return null; if (cache.has(k)) return cache.get(k);
  const r = makeRnd(+k.slice(2) || 1); for (let i = 0; i < 3; i++) r();
  const K = KINDS[Math.floor(r() * KINDS.length)], w = 4 + Math.floor(r() * 3), h = 4 + Math.floor(r() * 3), rows = [];
  let F = 0, R = 0;
  for (let j = 0; j < h; j++) {
    let s = '';
    for (let i = 0; i < w; i++) {
      const dx = (i - (w - 1) / 2) / (w / 2), dy = (j - (h - 1) / 2) / (h / 2), mid = i === (w >> 1) || j === (h >> 1);
      if (!mid && dx * dx + dy * dy > .95 + (r() - .5) * .4) { s += '~'; continue; }   // まるい形（まんなかの 十字は いつも 陸）
      let c = r() < .42 ? K.pool[Math.floor(r() * K.pool.length)] : '.';
      if ((c === 'F' && F++) || (c === 'R' && (R++ || mid))) c = '.';   // つり穴と 大きな岩は 1つまで・大きな岩は 十字に 置かない
      s += c;
    }
    rows.push(s);
  }
  const L = { rnd: true, side: 'ewns'[Math.floor(r() * 4)], dx: Math.floor(r() * 13) - 6, dy: Math.floor(r() * 13) - 6, toast: '小さな 土地が くる！', done: K.done, col: K.col, rows };
  cache.set(k, L); return L;
}
