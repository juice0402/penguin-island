// 料理の表（上から順に、作れる物を作る）。ここに1行足すと 料理がふえる
// need：使う物  dish：テーブルに出る見た目（下の DISHES）  value：にぎわいがいくつ上がるか  start：はじめから作れる  soup：なべの色
// start でない料理は G.unlock に id が入ると作れる（いまは流氷のびん data/drift.js の CARGO.bottle）
export const RECIPES = [
  { id: 'yaki', name: 'やき魚', need: { fish: 1, wood: 1 }, dish: 'dish2', value: 2, soup: 0xd9944f },
  { id: 'sashimi', name: 'さしみ', need: { fish: 1, ice: 1 }, dish: 'dish', value: 1, start: true, soup: 0x6fc0e4 },
];

// 料理の見た目：お皿（PLATE）の上の [横, 高さ, 奥, x, y, z, 色] の箱。セーブの皿は この名前で入る（名前は変えない）
export const PLATE = [.28, .03, .28, 0, .015, 0, 0xffffff];
export const DISHES = {
  dish: [[.18, .08, .12, 0, .07, 0, 0xff8a6a], [.05, .03, .05, .05, .12, 0, 0x63c04a]],
  dish2: [[.2, .07, .1, 0, .065, 0, 0xb86a32], [.06, .08, .08, -.12, .07, 0, 0x8a4a22], [.05, .03, .05, .06, .11, 0, 0xffd36b]],
};
