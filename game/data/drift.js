// 漂流の表
// PLANS：時間でくる「材料の漂流」にのってくる物（ランダムに1つ）
// 本島は 生えなおさないので、氷と木は ここから（ice 氷のかたまり・log 流木＝なかまの ほり係も ほる・生えなおさない）
// 12/15 しょーくん「流氷の 木材の 抽選率を 上げたら」→ 1まいの 木（流木＋りゅうぼく）を 平均 3.75 → 4.5・氷は 2 → 1.5（Lv5 までの 4まい）
export const PLANS = [
  ['ice', 'ice', 'log', 'log', 'log', 'wood'],
  ['ice', 'log', 'log', 'log', 'log', 'wood'],
  ['ice', 'ice', 'log', 'log', 'log', 'wood'],
  ['ice', 'log', 'log', 'log', 'log', 'wood'],
  ['ore', 'ore', 'ice', 'log', 'log', 'log'],      // いしの岩（Lv5 から）
];
// BY_LV：にぎわいの Lv が上がったときにくる流氷（仲間は ここと、木のピッケルが できたときの はじめての なかま〔FIRST・drift.js の firstFriend〕だけ）。toast：流れてくるときのお知らせ
export const FIRST = { plan: ['frozen', 'wood'], toast: 'だれか のってる！' };
export const BY_LV = {
  2: { plan: ['fishbox', 'wood'] },
  3: { plan: ['bottle', 'wood'] },
  4: { plan: ['frozen', 'fishbox'], toast: 'また だれか のってる！' },
  5: { plan: ['ore', 'ore', 'frozen', 'fishbox'], shape: [4, 3], toast: '大きな 流氷が くる！' },
  6: { plan: ['frozen', 'fishbox', 'wood'], toast: 'また だれか のってる！' },
  7: { plan: ['frozen', 'wood'], toast: 'また だれか のってる！' },
};
// 流氷の形（横×縦のマス）
export const SHAPES = [[3, 2], [2, 3], [3, 3]];
// のってくる物ができること
// give：ひろうと頭に積む物  unlock：ひろうと使えるようになる物（アイテムか料理）  toast：はじめてのお知らせ
export const CARGO = {
  wood: { give: ['wood'], unlock: 'wood', toast: 'りゅうぼく ゲット！' },
  fishbox: { give: ['fish', 'fish'] },
  bottle: { unlock: 'yaki', big: 'レシピ！', toast: 'やき魚が 作れるように！' },
  frozen: { frozen: true },
  ore: { ore: true },     // いしの岩（ほると いし）
  ice: { node: 'ice' },   // 氷のかたまり（ほると こおり）
  log: { node: 'wood' },  // 流木（つつく・きると もくざい）
  treasure: { treasure: true },   // 宝箱（ひろうと data/trade.js の TREASURE）
};
