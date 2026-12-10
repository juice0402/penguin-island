// 漂流の表
// PLANS：流氷にのってくる物。1回目・2回目は順番どおり、3回目からは3つ目より後ろからランダム
export const PLANS = [
  ['wood', 'wood', 'frozen'],
  ['bottle', 'wood'],
  ['fishbox', 'wood', 'frozen'],
  ['wood', 'fishbox'],
  ['frozen', 'wood', 'wood'],
];
// 流氷の形（横×縦のマス）
export const SHAPES = [[3, 2], [2, 3], [3, 3]];
// のってくる物ができること
// give：ひろうと頭に積む物  unlock：ひろうと使えるようになる物（アイテムか料理）  toast：はじめてのお知らせ
export const CARGO = {
  wood: { give: ['wood'], unlock: 'wood', toast: '新しい アイテム：りゅうぼく！ キッチンへ はこぼう' },
  fishbox: { give: ['fish', 'fish'] },
  bottle: { unlock: 'yaki', big: 'レシピ！', toast: 'レシピの びん！ やき魚（にぎわい2ばい）が 作れるように なったよ' },
  frozen: { frozen: true },
};
