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
