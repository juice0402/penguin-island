// しぐさの 絵（12/14 しょーくん「キャラクターから エフェクトが 出ると 画面が 華やか」）。コードで 描いた 小さな SVG（白い ふちは CSS の .emo）
// svg：絵（配列なら ランダム）  o：動き（h 出す高さ・life 秒・vy 上へ〔- で 下へ〕・vx 横へ・dx 横に ずらす・pop ポロっと とび出す）
const S = (body, fill, vb = '0 0 20 20') => `<svg viewBox="${vb}" fill="${fill}" aria-hidden="true">${body}</svg>`;
const NOTE = '<ellipse cx="6.6" cy="15" rx="3.6" ry="2.7" transform="rotate(-20 6.6 15)"/><rect x="8.7" y="3" width="2" height="12"/><path d="M10.7 3c1 2.6 4.6 3 4.6 6.6-.7-1.6-2.5-2.5-4.6-2.7Z"/>';
export const EMOTES = {
  note: { svg: ['#ff6f9f', '#5aa8ff', '#ffb020'].map(c => S(NOTE, c)), o: { h: 1.25, life: 1.5, vy: .7, pop: false } },                // ♪ たのしい
  spark: { svg: S('<path d="M10 1.5 12 8l6.5 2L12 12l-2 6.5L8 12l-6.5-2L8 8Z"/>', '#ffd84a'), o: { h: 1.2, life: 1, vy: 2, pop: true } },      // キラッ できた
  heart: { svg: S('<path d="M10 17.5s-7.2-4.4-7.2-9.3a3.9 3.9 0 0 1 7.2-2.1 3.9 3.9 0 0 1 7.2 2.1c0 4.9-7.2 9.3-7.2 9.3Z"/>', '#ff6f8e'), o: { h: 1.2, life: 1.4, vy: .8, pop: false } },   // うれしい
  sweat: { svg: S('<path d="M10 2c3 4.5 5 7.3 5 10a5 5 0 0 1-10 0c0-2.7 2-5.5 5-10Z"/><ellipse cx="8.2" cy="12.2" rx="1.2" ry="2" fill="#fff" opacity=".85"/>', '#6fc2ff'), o: { h: 1.05, life: .9, vy: -.35, vx: 0, dx: .26, pop: false } },   // あせ がんばる
  lines: { svg: S('<g stroke="#ff7a3a" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M10 2v5"/><path d="M3.5 4.8l3 3.6"/><path d="M16.5 4.8l-3 3.6"/></g>', 'none', '0 0 20 11'), o: { h: 1.15, life: .8, vy: 0, vx: 0, pop: false } },   // ！ びっくり
};
// ひとりごとの 種類 → 絵（talk.js。言葉の かわりに ときどき 絵を 出す）
export const EMO_OF = { play: 'note', idle: 'note', morning: 'spark', fish: 'note', cook: 'heart', craft: 'spark', ice: 'sweat', carry: 'sweat', build: 'sweat', storm: 'lines' };
