// 料理の表（上から順に、作れる物を作る）
// need：使う物  dish：テーブルに出る見た目  value：にぎわいがいくつ上がるか  start：はじめから作れる
export const RECIPES = [
  { id: 'yaki', name: 'やき魚', need: { fish: 1, wood: 1 }, dish: 'dish2', value: 2 },
  { id: 'sashimi', name: 'さしみ', need: { fish: 1, ice: 1 }, dish: 'dish', value: 1, start: true },
];
