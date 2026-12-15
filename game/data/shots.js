// ストアの スクショの 場面の 表（12/15・game/shots.js）。名前は ios-kobo の app.json の screenshots と 同じ
// scene：もとの 場面（scenes*.js）  frames：止めるまでの こま数（1こま 1/30秒）  across：横に 何マス（小さいほど 近い）
// at：まん中に する 建物の 種類（なければ リーダー）  focus：そこからの ずれ [x, z]（マス）  hour：時こく  toast：false で お知らせを 出さない  hide：かくす 物（CSS）  seed：見た目の ゆれ
export const SHOTS = {
  fest: { scene: 'fest', frames: 150, across: 8, at: 'campfire' },
  town: { scene: 'town', frames: 60, across: 9, at: 'market', toast: false },
  bath: { scene: 'bath', frames: 60, across: 7, at: 'onsen', toast: false },
  build: { scene: 'build', frames: 120, across: 9, toast: false },
  wear: { scene: 'wearui', frames: 120, toast: false, hide: ['#fx'] },
  matsuri: { scene: 'matsuri', frames: 150, across: 7, at: 'yagura', toast: false },
};
