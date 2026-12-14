// アイテムの表（ためた物）。ここに1行足すと、上の帯・くわしく・建てる材料・工房・料理で使える
// name：名前  icon：画面の絵（SVG）  hidden：手に入るまで画面に出さない（G.unlock に id が入ると出る）
// look：頭に積む・とぶ・置く ときの形 [横, 高さ, 奥, x, y, z, 色] の箱  mix：なべの具の色  bar：はじめから上の帯に出す
import { C } from './colors.js';

export const ITEMS = {
  fish: {
    name: 'さかな', bar: true, mix: [0xff8a6a, 0xffffff],
    icon: '<svg viewBox="0 0 18 18"><path d="M2 9l3-3h6l3 3-3 3H5z" fill="#6aa6d6"/><path d="M14 9l3-3v6z" fill="#4c86b9"/><rect x="5" y="8" width="2" height="2" fill="#12324d"/></svg>',
    look: [[.26, .11, .12, 0, .055, 0, C.fish], [.18, .035, .121, .01, .02, 0, 0xd7ecfa], [.07, .12, .1, -.16, .06, 0, C.fish2], [.025, .025, .125, .08, .075, 0, C.black]],
  },
  ice: {
    name: 'こおり', bar: true, mix: [0xe6fbff, 0x9fe3f7],
    icon: '<svg viewBox="0 0 18 18"><rect x="3" y="5" width="12" height="11" rx="1" fill="#9fdcf5"/><rect x="3" y="3" width="12" height="3" fill="#fff" stroke="#9fdcf5"/><rect x="5" y="7" width="2" height="6" fill="#fff" opacity=".8"/></svg>',
    look: [[.2, .17, .2, 0, .085, 0, C.ice], [.2, .03, .2, 0, .18, 0, 0xffffff]],
  },
  stone: {
    name: 'いし', hidden: true, bar: true, mix: [0x8c99a8, 0xb0b8c2],
    icon: '<svg viewBox="0 0 18 18"><path d="M3 13l2-6 5-3 5 4-1 6z" fill="#8c99a8"/><rect x="9" y="7" width="2" height="2" fill="#ffd36b"/></svg>',
    look: [[.2, .14, .18, 0, .07, 0, C.rock], [.06, .06, .06, .04, .15, .02, 0xffd36b]],
  },
  wood: {
    name: 'もくざい', hidden: true, bar: true, mix: [0xb86a32, 0xffb04a],
    icon: '<svg viewBox="0 0 18 18"><rect x="2" y="6" width="14" height="6" rx="1" fill="#8d5a34"/><rect x="13" y="6" width="3" height="6" fill="#e3b07a"/></svg>',
    look: [[.34, .12, .12, 0, .06, 0, C.wood2], [.02, .1, .1, .17, .06, 0, C.woodL], [.02, .1, .1, -.17, .06, 0, C.woodL]],
  },
  // 石レンガ（石切り台で いし2 → 1）
  brick: {
    name: '石レンガ', hidden: true, mix: [0xb7c1cc, 0x8c99a8],
    icon: '<svg viewBox="0 0 18 18"><rect x="2" y="5" width="14" height="9" fill="#a9b4c0"/><rect x="2" y="5" width="14" height="2" fill="#dfe6ec"/><rect x="2" y="9.5" width="14" height="1" fill="#748190"/><rect x="8.5" y="7" width="1" height="2.5" fill="#748190"/><rect x="5" y="10.5" width="1" height="3.5" fill="#748190"/><rect x="12" y="10.5" width="1" height="3.5" fill="#748190"/></svg>',
    look: [[.26, .12, .16, 0, .06, 0, 0xa9b4c0], [.26, .02, .16, 0, .13, 0, 0xdfe6ec], [.005, .12, .161, .04, .06, 0, 0x748190]],
  },
  // 島を深くする C：貝の浜（たも網）・塩田・干し台・桟橋の沖づり
  shell: {
    name: '貝', hidden: true, mix: [0xffd9c7, 0xf5a88f],
    icon: '<svg viewBox="0 0 18 18"><path d="M3 13c0-5 3-9 6-9s6 4 6 9z" fill="#f7b9a3"/><path d="M9 4.5v8M6.3 6l1.4 6.5M11.7 6l-1.4 6.5" stroke="#e08a72"/><rect x="7" y="13" width="4" height="2" fill="#e08a72"/></svg>',
    look: [[.22, .05, .17, 0, .025, 0, 0xf7b9a3], [.17, .04, .13, 0, .07, -.01, 0xffd9c7], [.02, .03, .14, -.04, .1, -.01, 0xe08a72], [.02, .03, .14, .04, .1, -.01, 0xe08a72], [.07, .04, .04, 0, .04, .1, 0xe08a72]],
  },
  kelp: {
    name: '海そう', hidden: true, mix: [0x3f9a6b, 0x2c7a55],
    icon: '<svg viewBox="0 0 18 18"><path d="M5 16c-1-4 2-6 0-11M9 16c1-4-2-7 1-12M13 16c-1-3 2-5 0-9" stroke="#3f9a6b" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
    look: [[.26, .05, .15, 0, .025, 0, 0x2c7a55], [.2, .05, .1, .02, .07, 0, 0x3f9a6b], [.09, .04, .08, -.07, .11, .01, 0x57b585]],
  },
  salt: {
    name: 'しお', hidden: true, mix: [0xffffff, 0xe9eef3],
    icon: '<svg viewBox="0 0 18 18"><rect x="3" y="10" width="12" height="5" fill="#c9a77a"/><path d="M4 10l5-6 5 6z" fill="#fff" stroke="#b7c6d4"/><rect x="7" y="8" width="2" height="1.5" fill="#dfe8f0"/></svg>',
    look: [[.24, .08, .18, 0, .04, 0, 0xc9a77a], [.2, .06, .14, 0, .11, 0, 0xffffff], [.1, .05, .08, 0, .16, 0, 0xf3f7fb]],
  },
  himono: {
    name: '干物', hidden: true, mix: [0xd9a35f, 0xb07a3c],
    icon: '<svg viewBox="0 0 18 18"><path d="M2 9l3-4h7l3 4-3 4H5z" fill="#c98a4b"/><path d="M14 9l3-3v6z" fill="#a86a35"/><path d="M5 9h8" stroke="#f0d2a4"/><rect x="4" y="7" width="2" height="2" fill="#4a3020"/></svg>',
    look: [[.27, .04, .15, 0, .02, 0, 0xc98a4b], [.2, .01, .03, .01, .045, 0, 0xf0d2a4], [.07, .04, .12, -.16, .02, 0, 0xa86a35], [.025, .02, .025, .09, .05, .04, 0x4a3020]],
  },
  bigfish: {
    name: '大きな魚', hidden: true, mix: [0x7fa9c9, 0xffffff],
    icon: '<svg viewBox="0 0 18 18"><path d="M1 9l3-4h8l3 4-3 4H4z" fill="#3f6f9c"/><path d="M4 10h8" stroke="#cfe3f2" stroke-width="2"/><path d="M14 9l3-4v8z" fill="#2c5682"/><rect x="3" y="7" width="2" height="2" fill="#0e2236"/></svg>',
    look: [[.4, .16, .17, 0, .08, 0, 0x3f6f9c], [.3, .05, .171, .02, .04, 0, 0xcfe3f2], [.09, .16, .12, -.24, .09, 0, 0x2c5682], [.06, .06, .02, .05, .17, 0, 0x2c5682], [.03, .03, .175, .13, .11, 0, C.black]],
  },
  // 島を深くする D：製材台（板）・燻製小屋（燻製）・森の土地（ベリー・苗木）
  plank: {
    name: '板', hidden: true, mix: [0xe3b07a, 0xc0844f],
    icon: '<svg viewBox="0 0 18 18"><rect x="2" y="4" width="14" height="4" fill="#e3b07a"/><rect x="2" y="9" width="14" height="4" fill="#c0844f"/><path d="M4 6h4M9 11h5" stroke="#8d5a34"/><rect x="2" y="13" width="14" height="1.5" fill="#8d5a34"/></svg>',
    look: [[.34, .04, .14, 0, .02, 0, C.woodL], [.34, .04, .14, .01, .06, 0, C.wood], [.34, .04, .14, -.01, .1, 0, C.woodL]],
  },
  smoked: {
    name: '燻製', hidden: true, mix: [0x8a4a22, 0xc9773d],
    icon: '<svg viewBox="0 0 18 18"><path d="M7 5c-1.5-1.2 1.5-2 0-3.5M11 5c-1.5-1.2 1.5-2 0-3.5" stroke="#b8c2cc" fill="none"/><path d="M2 11l3-3h7l3 3-3 3H5z" fill="#8a4a22"/><path d="M14 11l3-3v6z" fill="#6b3518"/><path d="M5 10h7" stroke="#c9773d"/><rect x="4" y="9.5" width="1.5" height="1.5" fill="#2a160a"/></svg>',
    look: [[.26, .1, .12, 0, .05, 0, 0x8a4a22], [.18, .03, .121, .01, .02, 0, 0xb86a32], [.07, .11, .1, -.16, .055, 0, 0xa86a35], [.025, .025, .125, .08, .07, 0, C.black]],
  },
  berry: {
    name: 'ベリー', hidden: true, mix: [0xd23a5c, 0x8f2a7a],
    icon: '<svg viewBox="0 0 18 18"><path d="M9 7l2-4 3 1z" fill="#3f9a6b"/><circle cx="6.5" cy="11" r="3" fill="#d23a5c"/><circle cx="11.5" cy="10.5" r="3" fill="#a82a6e"/><circle cx="9" cy="14" r="2.6" fill="#e2506e"/><rect x="5" y="9.5" width="1.3" height="1.3" fill="#fff"/></svg>',
    look: [[.09, .09, .09, -.05, .045, 0, 0xd23a5c], [.09, .09, .09, .05, .045, .02, 0xa82a6e], [.08, .08, .08, 0, .045, -.06, 0xa82a6e], [.08, .08, .08, 0, .12, 0, 0xd23a5c], [.05, .02, .05, 0, .17, 0, 0x3f9a6b]],
  },
  sapling: {
    name: '苗木', hidden: true, mix: [0x3b7d5b, 0x8d5a34],
    icon: '<svg viewBox="0 0 18 18"><rect x="4" y="12" width="10" height="4" fill="#8d5a34"/><rect x="4" y="12" width="10" height="1.5" fill="#fff"/><rect x="8.3" y="7" width="1.4" height="5" fill="#6b4226"/><path d="M9 2l4 5H5z" fill="#3b7d5b"/><path d="M9 5l3.5 4h-7z" fill="#2c6a50"/></svg>',
    look: [[.16, .08, .16, 0, .04, 0, C.wood2], [.04, .14, .04, 0, .15, 0, C.wood2], [.18, .08, .18, 0, .2, 0, C.pine], [.1, .08, .1, 0, .27, 0, C.pine2]],
  },
  // 島を深くする E：温泉の岩場の 湯（おけで くむ）・温室の やさい
  yu: {
    name: '湯', hidden: true, mix: [0x9fe3f7, 0xffffff],
    icon: '<svg viewBox="0 0 18 18"><path d="M6.5 5c-1.4-1.2 1.4-2 0-3.5M10.5 5c-1.4-1.2 1.4-2 0-3.5" stroke="#b8c2cc" fill="none"/><path d="M3 8h12l-1.5 8h-9z" fill="#c0844f"/><rect x="3" y="8" width="12" height="2" fill="#9fe3f7"/><path d="M4.5 12.5h9" stroke="#8d5a34"/></svg>',
    look: [[.2, .14, .2, 0, .07, 0, C.woodL], [.16, .015, .16, 0, .143, 0, 0x9fe3f7], [.21, .02, .21, 0, .03, 0, C.wood2], [.21, .02, .21, 0, .11, 0, C.wood2]],
  },
  veg: {
    name: 'やさい', hidden: true, mix: [0xf4f1fa, 0x57b585],
    icon: '<svg viewBox="0 0 18 18"><path d="M9 7L6 2M9 7l3-5M9 7V1.5" stroke="#3f9a6b" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="11.5" r="4.5" fill="#f4f1fa"/><path d="M5.2 10.5a4.2 4.2 0 0 1 7.6 0z" fill="#c98fd0"/><path d="M9 16v1.5" stroke="#b9aecb"/></svg>',
    look: [[.16, .14, .16, 0, .07, 0, 0xf4f1fa], [.17, .05, .17, 0, .12, 0, 0xc98fd0], [.05, .12, .05, -.03, .21, 0, 0x3f9a6b], [.05, .1, .05, .04, .2, .02, 0x57b585]],
  },
  // 島を深くする F：氷河のかけらの あおい氷（ピッケルで ほる・かたい）
  glacier: {
    name: 'あおい氷', hidden: true, mix: [0x4f8fd0, 0xbfe6ff],
    icon: '<svg viewBox="0 0 18 18"><path d="M3 7l6-4 6 4v6l-6 3-6-3z" fill="#4f8fd0"/><path d="M3 7l6-4 6 4-6 3z" fill="#9fd4ff"/><path d="M9 10v6" stroke="#2f6aa8"/><path d="M5 6.5l3-2" stroke="#fff"/></svg>',
    look: [[.2, .15, .2, 0, .075, 0, 0x4f8fd0], [.16, .05, .16, -.01, .17, 0, 0x9fd4ff], [.04, .1, .02, -.06, .08, .1, 0xdff3ff]],
  },
};

// 係の表。full：この数を頭に積んだらキッチンへ運ぶ。shop：工房が できてから えらべる
export const ROLES = ['fish', 'cook', 'ice', 'carry', 'craft'];
export const ROLE = {
  fish: { name: 'つり係', full: 3 },
  cook: { name: 'りょうり係', full: 1 },
  ice: { name: 'ほり係', full: 2 },
  carry: { name: 'はこび係', full: 3 },
  craft: { name: 'しょくにん係', full: 1, shop: true },
};

// 仲間の名前（来た順）
export const NAMES = ['モチ', 'ユキ', 'ハク', 'ルル', 'アラレ', 'ノリ', 'シズク', 'フブキ', 'ミゾレ', 'コハク', 'ポポ', 'サクラ'];

// ためた物を ぜんぶ 0 で
export const blankStock = () => Object.fromEntries(Object.keys(ITEMS).map(k => [k, 0]));
