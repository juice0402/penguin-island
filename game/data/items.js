// アイテムの表（キッチンにためる物）。hidden：手に入るまで画面の上に出さない
export const ITEMS = {
  fish: { name: 'さかな', icon: '<svg viewBox="0 0 18 18"><path d="M2 9l3-3h6l3 3-3 3H5z" fill="#6aa6d6"/><path d="M14 9l3-3v6z" fill="#4c86b9"/><rect x="5" y="8" width="2" height="2" fill="#12324d"/></svg>' },
  ice: { name: 'こおり', icon: '<svg viewBox="0 0 18 18"><rect x="3" y="5" width="12" height="11" rx="1" fill="#9fdcf5"/><rect x="3" y="3" width="12" height="3" fill="#fff" stroke="#9fdcf5"/><rect x="5" y="7" width="2" height="6" fill="#fff" opacity=".8"/></svg>' },
  stone: { name: 'いし', hidden: true, icon: '<svg viewBox="0 0 18 18"><path d="M3 13l2-6 5-3 5 4-1 6z" fill="#8c99a8"/><rect x="9" y="7" width="2" height="2" fill="#ffd36b"/></svg>' },
  wood: { name: 'りゅうぼく', hidden: true, icon: '<svg viewBox="0 0 18 18"><rect x="2" y="6" width="14" height="6" rx="1" fill="#8d5a34"/><rect x="13" y="6" width="3" height="6" fill="#e3b07a"/></svg>' },
};

// 係の表。full：この数を頭に積んだらキッチンへ運ぶ
export const ROLES = ['fish', 'cook', 'ice', 'carry'];
export const ROLE = {
  fish: { name: 'つり係', full: 3 },
  cook: { name: 'りょうり係', full: 1 },
  ice: { name: 'ほり係', full: 2 },
  carry: { name: 'はこび係', full: 3 },
};

// 仲間の名前（来た順）
export const NAMES = ['モチ', 'ユキ', 'ハク', 'ルル', 'アラレ', 'ノリ', 'シズク', 'フブキ', 'ミゾレ', 'コハク', 'ポポ', 'サクラ'];
