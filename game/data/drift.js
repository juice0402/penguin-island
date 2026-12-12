// 漂流の表
// PLANS：時間でくる「材料の漂流」にのってくる物（ランダムに1つ）
export const PLANS = [
  ['wood', 'fishbox'],
  ['wood', 'wood'],
  ['fishbox', 'wood'],
  ['ore', 'wood'],      // いしの岩（Lv5 から）
];
// BY_LV：にぎわいの Lv が上がったときにくる流氷（仲間はここでだけくる）。toast：流れてくるときのお知らせ
export const BY_LV = {
  2: { plan: ['frozen', 'wood'], toast: 'だれか のってる！' },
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
  treasure: { treasure: true },   // 宝箱（ひろうと data/trade.js の TREASURE）
};
