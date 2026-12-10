// 建てられる物の表
// lv：建てられるようになる にぎわいの Lv  need：使えるようになっている物（アイテム）  w,h：マスの大きさ  cost：材料
// instant：材料をすぐ使って、その場で建つ（工事なし）  repeat：続けて置ける
// home：住める数  store：ためられる数がふえる  drop：材料を運びこめる  door：前に入口  play：あそび方
// boost：料理が早くなる  road：道  chute：すべり台  light：夜に光る  on：置ける場所（F＝つり穴）
export const BUILDINGS = {
  igloo: { name: 'イグルー', w: 2, h: 2, cost: { ice: 6 }, lv: 2, home: 2, door: true, desc: '仲間2人のおうち' },
  snowman: { name: 'ゆきだるま', w: 1, h: 1, cost: { ice: 2 }, lv: 2, instant: true, play: 'dance', desc: 'まわりで おどるよ' },
  warehouse: { name: '倉庫', w: 2, h: 2, cost: { wood: 3, ice: 2 }, lv: 3, store: 10, drop: true, door: true, desc: 'ためられる数 +10・運ぶ先になる' },
  lantern: { name: 'ランタン', w: 1, h: 1, cost: { wood: 1 }, lv: 3, instant: true, light: true, desc: '夜を てらす' },
  net: { name: 'しかけ網', w: 1, h: 1, cost: { wood: 2 }, lv: 4, on: 'F', desc: 'つり穴に置くと 魚がたまる' },
  chute: { name: '氷のすべり台', w: 1, h: 1, cost: { ice: 1 }, lv: 4, instant: true, chute: true, repeat: true, desc: 'のせた物が すべって運ばれる' },
  slide: { name: 'あそびの すべり台', w: 2, h: 1, cost: { ice: 3, wood: 1 }, lv: 4, play: 'slide', desc: '仲間が すべって あそぶ' },
  road: { name: '石の道', w: 1, h: 1, cost: { stone: 1 }, lv: 5, need: 'stone', instant: true, road: true, repeat: true, desc: '道の上は 早く歩ける' },
  oven: { name: '石のかまど', w: 1, h: 1, cost: { stone: 3, wood: 1 }, lv: 5, need: 'stone', boost: 1.6, desc: '料理が 早くなる' },
};
