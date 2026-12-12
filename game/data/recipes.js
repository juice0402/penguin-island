// 料理の表（作れる物の中から、値と いろいろ食べる〔kitchen.js の pickRecipe〕で えらぶ。同じなら 上から）。ここに1行足すと 料理がふえる
// need：使う物  dish：テーブルに出る見た目（下の DISHES）  value：にぎわいがいくつ上がるか  start：はじめから作れる  soup：なべの色
// start でない料理は G.unlock に id が入ると作れる（やき魚は 流氷のびん data/drift.js の CARGO.bottle）
// auto：材料が そろったら 作れる（はじめて できたとき「新しい料理」）  oven：石のかまどが できてから
export const RECIPES = [
  { id: 'gochiso', name: 'ゆげの ごちそう', need: { bigfish: 1, veg: 1, berry: 1 }, oven: true, auto: true, dish: 'gochiso', value: 5, soup: 0xd9944f },
  { id: 'vegsoup', name: 'やさいスープ', need: { veg: 1, yu: 1 }, auto: true, dish: 'vegsoup', value: 3, soup: 0xe8d7a0 },
  { id: 'steak', name: '大魚のステーキ', need: { bigfish: 1, wood: 1 }, oven: true, auto: true, dish: 'steak', value: 4, soup: 0xc9773d },
  { id: 'smokeset', name: '燻製の盛り合わせ', need: { smoked: 1 }, auto: true, dish: 'smoked', value: 3, soup: 0x9c5a2c },
  { id: 'kakigori', name: 'ベリーのかき氷', need: { ice: 1, berry: 1 }, auto: true, dish: 'kakigori', value: 3, soup: 0xe2506e },
  { id: 'teishoku', name: '干物定食', need: { himono: 1 }, auto: true, dish: 'teishoku', value: 3, soup: 0xd9a35f },
  { id: 'shellsoup', name: '貝のスープ', need: { shell: 1, kelp: 1 }, auto: true, dish: 'soup', value: 3, soup: 0xf1dcc4 },
  { id: 'salad', name: '海そうサラダ', need: { kelp: 1, salt: 1 }, auto: true, dish: 'salad', value: 2, soup: 0x57b585 },
  { id: 'yaki', name: 'やき魚', need: { fish: 1, wood: 1 }, dish: 'dish2', value: 2, soup: 0xd9944f },
  { id: 'sashimi', name: 'さしみ', need: { fish: 1, ice: 1 }, dish: 'dish', value: 1, start: true, soup: 0x6fc0e4 },
];

// 料理の見た目：お皿（PLATE）の上の [横, 高さ, 奥, x, y, z, 色] の箱。セーブの皿は この名前で入る（名前は変えない）
export const PLATE = [.28, .03, .28, 0, .015, 0, 0xffffff];
export const DISHES = {
  dish: [[.18, .08, .12, 0, .07, 0, 0xff8a6a], [.05, .03, .05, .05, .12, 0, 0x63c04a]],
  dish2: [[.2, .07, .1, 0, .065, 0, 0xb86a32], [.06, .08, .08, -.12, .07, 0, 0x8a4a22], [.05, .03, .05, .06, .11, 0, 0xffd36b]],
  steak: [[.22, .07, .16, 0, .065, 0, 0x8f4f28], [.18, .015, .12, 0, .105, 0, 0xb86a32], [.05, .03, .05, .09, .12, .05, 0x63c04a], [.04, .04, .04, -.09, .1, .06, 0xffd36b]],
  soup: [[.2, .1, .2, 0, .08, 0, 0xffffff], [.16, .02, .16, 0, .13, 0, 0xf1dcc4], [.06, .03, .05, -.03, .145, .02, 0xf7b9a3], [.04, .02, .07, .04, .145, -.02, 0x3f9a6b]],
  teishoku: [[.24, .04, .1, -.01, .05, -.05, 0xc98a4b], [.05, .05, .07, -.14, .05, -.05, 0xa86a35], [.1, .08, .1, .07, .07, .08, 0xffffff], [.08, .02, .08, .07, .11, .08, 0xf6efe0], [.06, .03, .05, -.07, .045, .08, 0x57b585]],
  smoked: [[.28, .03, .18, 0, .045, 0, 0xc0844f], [.07, .05, .13, -.08, .085, 0, 0x8a4a22], [.07, .05, .13, .01, .085, 0, 0xb86a32], [.06, .04, .11, .09, .08, 0, 0xa86a35], [.03, .03, .03, .1, .1, .06, 0x57b585]],
  kakigori: [[.14, .07, .14, 0, .065, 0, 0xa3e4f8], [.16, .08, .16, 0, .13, 0, 0xffffff], [.12, .05, .12, 0, .19, 0, 0xf3f7fb], [.1, .02, .1, 0, .215, 0, 0xd23a5c], [.05, .05, .05, 0, .24, 0, 0xa82a6e]],
  salad: [[.2, .05, .18, 0, .05, 0, 0x2c7a55], [.15, .05, .13, 0, .095, 0, 0x57b585], [.03, .03, .03, .04, .125, .03, 0xffffff], [.03, .03, .03, -.05, .125, -.02, 0xffffff], [.03, .03, .03, 0, .125, -.05, 0xffffff]],
  // E：やさいスープ・ゆげの ごちそう
  vegsoup: [[.2, .1, .2, 0, .08, 0, 0xffffff], [.16, .02, .16, 0, .13, 0, 0xe8d7a0], [.06, .04, .06, -.03, .145, .02, 0xf4f1fa], [.04, .03, .05, .04, .145, -.02, 0xc98fd0], [.04, .02, .06, .02, .15, .04, 0x57b585]],
  gochiso: [[.3, .04, .24, 0, .04, 0, 0xc0844f], [.2, .08, .1, -.02, .1, -.04, 0x3f6f9c], [.16, .03, .08, -.02, .15, -.04, 0xcfe3f2], [.07, .07, .07, .08, .1, .07, 0xf4f1fa], [.07, .03, .07, .08, .145, .07, 0xc98fd0], [.05, .05, .05, -.08, .09, .08, 0xd23a5c], [.05, .05, .05, -.03, .09, .09, 0xa82a6e]],
};
