// しぐさの 絵（12/14 しょーくん「キャラクターから エフェクトが 出ると 画面が 華やか」）。コードで 描いた 小さな SVG（白い ふちは CSS の .emo）
// svg：絵（配列なら ランダム）  o：動き（h 出す高さ・life 秒・dx 横に ずらす・arc 山なりに 落ちる〔12/14 しょーくん〕・arc が ないと その場で ぱっと）
const S = (body, fill, vb = '0 0 20 20') => `<svg viewBox="${vb}" fill="${fill}" aria-hidden="true">${body}</svg>`;
const NOTE = '<ellipse cx="6.6" cy="15" rx="3.6" ry="2.7" transform="rotate(-20 6.6 15)"/><rect x="8.7" y="3" width="2" height="12"/><path d="M10.7 3c1 2.6 4.6 3 4.6 6.6-.7-1.6-2.5-2.5-4.6-2.7Z"/>';
export const EMOTES = {
  note: { svg: ['#ff6f9f', '#5aa8ff', '#ffb020'].map(c => S(NOTE, c)), o: { h: 1.25, life: .8, arc: true } },                // ♪ たのしい
  spark: { svg: S('<path d="M10 1.5 12 8l6.5 2L12 12l-2 6.5L8 12l-6.5-2L8 8Z"/>', '#ffd84a'), o: { h: 1.2, life: .8, arc: true } },      // キラッ できた
  heart: { svg: S('<path d="M10 17.5s-7.2-4.4-7.2-9.3a3.9 3.9 0 0 1 7.2-2.1 3.9 3.9 0 0 1 7.2 2.1c0 4.9-7.2 9.3-7.2 9.3Z"/>', '#ff6f8e'), o: { h: 1.2, life: .8, arc: true } },   // うれしい
  sweat: { svg: S('<path d="M10 2c3 4.5 5 7.3 5 10a5 5 0 0 1-10 0c0-2.7 2-5.5 5-10Z"/><ellipse cx="8.2" cy="12.2" rx="1.2" ry="2" fill="#fff" opacity=".85"/>', '#6fc2ff'), o: { h: 1.05, life: .8, dx: .2, arc: true } },   // あせ がんばる
  lines: { svg: S('<g stroke="#ff7a3a" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M10 2v5"/><path d="M3.5 4.8l3 3.6"/><path d="M16.5 4.8l-3 3.6"/></g>', 'none', '0 0 20 11'), o: { h: 1.15, life: .8 } },   // ！ びっくり
  // 12/14 しぐさと 交流（data/acts.js・data/social.js）で ふやした 絵
  ques: { svg: S('<path d="M6.4 6.6a3.7 3.7 0 1 1 5.7 3.1c-1.4.9-2.1 1.6-2.1 3.3" fill="none" stroke="#3d7fb8" stroke-width="2.7" stroke-linecap="round"/><circle cx="10" cy="17.2" r="1.7"/>', '#3d7fb8'), o: { h: 1.2, life: .9, arc: true } },   // ？ はてな
  idea: { svg: S('<g stroke="#ffc21a" stroke-width="1.6" stroke-linecap="round"><path d="M10 .9v1.5M3.3 3.5l1.1 1.1M16.7 3.5l-1.1 1.1M1.5 9.2h1.5M17 9.2h1.5"/></g><circle cx="10" cy="9" r="5.4"/><rect x="7.6" y="13.4" width="4.8" height="3.8" rx="1.1" fill="#a7b3be"/>', '#ffe066'), o: { h: 1.25, life: .9, arc: true } },   // ひらめき
  dots: { svg: S('<circle cx="4" cy="10" r="2.1"/><circle cx="10" cy="10" r="2.1"/><circle cx="16" cy="10" r="2.1"/>', '#5b6b7a', '0 0 20 16'), o: { h: 1.2, life: 1.2 } },   // …
  puff: { svg: S('<g stroke="#ff5a4a" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M3 7.5Q7.5 7.5 7.5 3M12.5 3Q12.5 7.5 17 7.5M17 12.5Q12.5 12.5 12.5 17M7.5 17Q7.5 12.5 3 12.5"/></g>', 'none'), o: { h: 1.15, life: .9, dx: .2, arc: true } },   // ぷんぷん
  swirl: { svg: S('<path d="M10 10m-1 0a1 1 0 1 1 2 0a3 3 0 1 1-6 0a5 5 0 1 1 10 0a7 7 0 1 1-14 0" fill="none" stroke="#8a6cff" stroke-width="2" stroke-linecap="round"/>', 'none'), o: { h: 1.15, life: 1 } },   // くらくら
  stars: { svg: S('<path d="M6 2l1.2 3.3 3.3 1.2-3.3 1.2L6 11 4.8 7.7 1.5 6.5l3.3-1.2Z"/><path d="M14.5 8l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9Z"/>', '#ffcf3a'), o: { h: 1.1, life: .9, arc: true } },   // ☆ いてて
  flower: { svg: S('<g fill="#ffb3cf"><circle cx="10" cy="5" r="3.3"/><circle cx="15" cy="9" r="3.3"/><circle cx="13" cy="15" r="3.3"/><circle cx="7" cy="15" r="3.3"/><circle cx="5" cy="9" r="3.3"/></g><circle cx="10" cy="10.5" r="2.6" fill="#ffe066"/>', 'none'), o: { h: 1.2, life: .9, arc: true } },   // ほわ〜
};
// ひとりごとの 種類 → 絵（talk.js。言葉の かわりに ときどき 絵を 出す）
export const EMO_OF = { play: 'note', idle: 'flower', morning: 'spark', night: 'dots', fish: 'ques', cook: 'heart', craft: 'idea', ice: 'sweat', carry: 'sweat', build: 'sweat', storm: 'lines' };
