// 作業台で作る道具（村のみんなで使える・こわれない）。上から順に作れる（need：先に作っておく道具・after：先に できている建物）
// はじめの流れ：木をつつく → 木のピッケル → 氷 → 調理台（建てる）→ つりざお → テーブル（建てる）→ 料理（12/12 しょーくん）
// 材料は ためた物（上の帯の数）から へる。id は セーブの G.unlock に 't_' + id で入る（変えない）
// stage：島の段階が ここまで 上がってから
export const TOOLS = [
  { id: 'pick', name: '木のピッケル', cost: { wood: 3 }, desc: '氷が ほれる' },
  { id: 'rod', name: 'つりざお', cost: { wood: 2 }, desc: '魚が つれる', need: 'pick', after: 'kitchen' },
  { id: 'spick', name: '石のピッケル', cost: { wood: 2, stone: 2 }, desc: 'いしも はやく', need: 'rod' },
  { id: 'axe', name: 'おの', cost: { wood: 2, stone: 2 }, desc: '木が はやく', need: 'spick' },
  { id: 'orod', name: '沖づりの竿', cost: { wood: 3, brick: 1 }, desc: '桟橋で 大きな魚', need: 'rod', after: 'pier' },
  { id: 'tamo', name: 'たも網', cost: { wood: 2, ice: 2 }, desc: '貝と 海そうが とれる', need: 'rod', stage: 3 },
  { id: 'oke', name: 'おけ', cost: { plank: 2, wood: 1 }, desc: '湯が くめる', need: 'pick', stage: 5 },
];

// 1回たたくと へる かたさ（木 4・氷 3・いし 5）。0 は ほれない
// 木：くちばし 1・おの 2 ／ 氷：木のピッケル 1・石のピッケル 1.5 ／ いし：木のピッケル .34（かたい）・石のピッケル 1
// 貝・海そう（かたさ 2）：たも網 1 ／ ベリー（かたさ 2）：くちばしで 1 ／ 湯の わき口（かたさ 2）：おけ 1
// HP：ほれる物の かたさ  NEED：0 のとき「〇〇が いるよ」の道具
export const HP = { ice: 3, stone: 5, wood: 4, shell: 2, kelp: 2, berry: 2, yu: 2, glacier: 5 };
export const NEED = { ice: 'ピッケル', stone: 'ピッケル', shell: 'たも網', kelp: 'たも網', yu: 'おけ', glacier: 'ピッケル' };
export const POWER = {
  shell: has => has('tamo') ? 1 : 0,
  kelp: has => has('tamo') ? 1 : 0,
  berry: () => 1,
  yu: has => has('oke') ? 1 : 0,
  wood: has => has('axe') ? 2 : 1,
  ice: has => has('spick') ? 1.5 : has('pick') ? 1 : 0,
  stone: has => has('spick') ? 1 : has('pick') ? .34 : 0,
  glacier: has => has('spick') ? 1 : has('pick') ? .4 : 0,   // F：あおい氷（かたい）
};
