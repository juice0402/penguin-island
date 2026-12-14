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
