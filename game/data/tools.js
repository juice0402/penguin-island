// 作業台で作る道具（村のみんなで使える・こわれない）。上から順に作れる（need：先に作っておく道具）
// 材料は ためた物（上の帯の数）から へる。id は セーブの G.unlock に 't_' + id で入る（変えない）
export const TOOLS = [
  { id: 'rod', name: 'つりざお', cost: { wood: 2 }, desc: '魚が つれる' },
  { id: 'pick', name: '木のピッケル', cost: { wood: 3 }, desc: '氷が ほれる', need: 'rod' },
  { id: 'spick', name: '石のピッケル', cost: { wood: 2, stone: 2 }, desc: 'いしも はやく', need: 'pick' },
  { id: 'axe', name: 'おの', cost: { wood: 2, stone: 2 }, desc: '木が はやく', need: 'spick' },
];

// 1回たたくと へる かたさ（木 4・氷 3・いし 5）。0 は ほれない
// 木：くちばし 1・おの 2 ／ 氷：木のピッケル 1・石のピッケル 1.5 ／ いし：木のピッケル .34（かたい）・石のピッケル 1
export const POWER = {
  wood: has => has('axe') ? 2 : 1,
  ice: has => has('spick') ? 1.5 : has('pick') ? 1 : 0,
  stone: has => has('spick') ? 1 : has('pick') ? .34 : 0,
};
