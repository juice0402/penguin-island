// 行商の舟の こうかん（できごと peddler）と、宝の流氷の 中身（できごと treasure・流れ星の おねがい）
// 1回の 舟で：OFFERS から TUNE.tradeN - 1 こ（give の物を 手に入れたことが ある物だけ）＋ まだない めずらしい かざり1つ。どれも 1回ずつ
// give：わたす物  get：もらう物（アイテム）
export const OFFERS = [
  { give: { fish: 6 }, get: { brick: 2 } },
  { give: { ice: 8 }, get: { salt: 3 } },
  { give: { wood: 6 }, get: { bigfish: 1 } },
  { give: { stone: 6 }, get: { wood: 5 } },
  { give: { brick: 3 }, get: { shell: 3, kelp: 2 } },
  { give: { himono: 2 }, get: { brick: 3 } },
  { give: { shell: 4 }, get: { salt: 3 } },
  { give: { kelp: 4 }, get: { fish: 5 } },
  { give: { plank: 3 }, get: { brick: 3 } },
  { give: { smoked: 2 }, get: { himono: 3 } },
  { give: { berry: 4 }, get: { plank: 2 } },
  { give: { veg: 3 }, get: { brick: 3 } },
  { give: { yu: 3 }, get: { salt: 4 } },
];
export const TRADE_N = 3;

// めずらしい かざり（buildings.js の secret。手に入ると G.unlock に need の 'r_〇〇'）。トロフィーは 釣り大会だけ（contest.js）
export const RARE = ['float', 'anchor', 'wheel', 'starstone'];
// 行商で めずらしい かざりと こうかんする物
export const RARE_PRICE = { fish: 8, salt: 3 };
// 行商で きせかえ（data/wear.js の from 'peddler'）と こうかんする物（12/15）
export const WEAR_PRICE = { fish: 6, salt: 2 };

// 宝箱：まだない めずらしい かざり1つ（ぜんぶ あれば なし）＋ 下から1つ
export const TREASURE = [{ brick: 3 }, { salt: 3 }, { wood: 6 }, { bigfish: 2 }, { shell: 3, kelp: 3 }, { plank: 4 }, { berry: 4 }];
