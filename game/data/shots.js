// ストアの スクショの 場面の 表（12/15・game/shots.js）。名前は ios-kobo の app.json の screenshots と 同じ
// scene：もとの 場面（scenes*.js）  frames：止めるまでの こま数（1こま 1/30秒）  across：横に 何マス（小さいほど 近い）
// at：まん中に する 建物の 種類（なければ リーダー）  focus：そこからの ずれ [x, z]（マス）  hour：時こく  toast：false で お知らせを 出さない  hide：かくす 物（CSS）  seed：見た目の ゆれ
// pose：ならびの 決め打ち（12/22・重なって 見えない ように）＝[だれ, x, y, 向き]…  だれ：'p' リーダー・0〜 なかまの 番号（村は モチ・ユキ・ハク・ルル・アラレ）
//   x y：at の 建物（なければ 作業台）の まん中からの マス  向き：0 手前・-1.57 左・1.57 右（なければ そのまま）。同じ 列は 前後 2マス・となりの 列は 1マス あける
export const SHOTS = {
  fest: { scene: 'fest', frames: 150, across: 8, at: 'campfire', pose: [['p', 2, 1], [0, 1, 2], [1, 0, 7], [2, 3, 7], [3, 3, 3], [4, 2, 5]] },
  town: { scene: 'town', frames: 60, across: 9, at: 'market', toast: false, pose: [[0, 0, -9], [1, -2, -10], [2, -2, -7], [3, 2, -10, -1.57], [4, 1, -12]] },
  bath: { scene: 'bath', frames: 60, across: 7, at: 'onsen', toast: false },
  build: { scene: 'build', frames: 120, across: 9, toast: false, pose: [['p', -1, 2], [0, -3, -1], [1, -3, 2], [2, -3, -3], [3, 0, 2], [4, 0, 4]] },
  wear: { scene: 'wearui', frames: 120, toast: false, hide: ['#fx'], pose: [['p', -1, 2, 0], [0, 0, 2, 0], [1, -3, 2, 0], [2, -3, 0, .5], [3, 0, -2, 0], [4, 1, 0, -1.57]] },
  matsuri: { scene: 'matsuri', frames: 150, across: 7, at: 'yagura', toast: false, pose: [['p', -1, 3], [0, 2, 0], [1, 2, 2], [2, 2, 4], [3, -2, 1], [4, 3, -1]] },
};
