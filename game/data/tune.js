// 数字の表（調整はここの行だけ直す）
// しょーくんが ?dev=1 の調整パネルから貼る「ペンギン島の調整 {…}」は、ここに写す
export const TUNE = {
  tapControl: 1,      // 操作（1＝タップした所へ行く・ドラッグで見わたす／0＝スティック）
  camYaw: 0,          // カメラの横の角度（度）
  camEl: 40,          // カメラの高さの角度（度）
  viewTiles: 8.4,     // カメラの広さ（横に何マス）
  walk: 2.5,          // リーダーの歩く速さ
  helperWalk: 2,      // なかまの歩く速さ
  slideOn: 0,         // おなかすべり（0＝なし・1＝あり）
  slide: 7, slideHold: .3, slideFric: 2.2, helperSlide: 4.6, helperSlideMin: 4,
  iceHit: .42,        // リーダーが氷を1回たたく間（秒）
  helperIceHit: .6,   // なかまが氷を1回たたく間（秒）
  fishTime: 1.6,      // リーダーが魚を1ぴき釣る時間（秒）
  helperFishTime: 2.4,
  cookTime: 3,        // 料理1皿の時間（秒）
  dishLife: 2.6,      // 料理がテーブルにある時間（秒）
  autoIceReach: 4,    // タップでほったあと、自分で次の氷へ行くきょり（マス）
  pcap: 4,            // リーダーが頭に積める数
  helperCap: 3,       // なかまが頭に積める数
  regrow: 4,          // 氷がまた生える間（秒）
  frozenChance: .3,   // 生えた氷に仲間が入っている見こみ
  driftFirst: 10,     // はじめの漂流までの秒
  driftEvery: 90,     // 漂流がくる間（秒）
  driftSpeed: 1.3, driftDist: 9,
};

// 調整パネルに出す行：[名前, ラベル, 最小, 最大, きざみ]
export const TUNE_UI = [
  ['tapControl', '操作（1＝タップ・0＝スティック）', 0, 1, 1],
  ['camYaw', 'カメラの横の角度（度）', -35, 35, 1],
  ['camEl', 'カメラの高さの角度（度）', 30, 80, 1],
  ['viewTiles', 'カメラの広さ（横のマス）', 6, 14, .2],
  ['walk', '歩く速さ', 1.5, 6, .1],
  ['helperWalk', 'なかまの歩く速さ', 1, 5, .1],
  ['cookTime', '料理の時間（秒）', 1, 8, .1],
  ['driftEvery', '漂流がくる間かく（秒）', 8, 120, 1],
];
