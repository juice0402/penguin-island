// 音の まぜかた（手で直す表）。ファイルは sounds.js（自動で作る）・出どころは docs/SOUNDS.md・全体の大きさは tune.js の bgmVol・sfxVol
// vol：大きさ 0〜1・gap：同じ音を 次に 鳴らせるまでの 秒・pitch：毎回の 高さの ゆれ（.08＝±8%）・far：画面の外でも これだけは 残す
// tone：コードで 鳴らす音（f：高さ Hz → f2・d：長さ 秒・type：波の形）
export const SFX = {
  tap: { vol: .2, gap: .05, tone: { f: 1320, f2: 1760, d: .05, type: 'sine' } },          // 画面の ボタン（ピッ）
  tapWorld: { vol: .1, gap: .1, tone: { f: 700, f2: 520, d: .05, type: 'triangle' } },    // 島を タップ（ポッ）
  ice: { vol: .45, gap: .08, pitch: .08 },      // 氷を ほる（カツン）
  rock: { vol: .5, gap: .08, pitch: .08 },      // 岩を ほる
  break: { vol: .4, gap: .15, pitch: .05 },     // 氷・岩が こわれた
  fish: { vol: .5, gap: .3, pitch: .06 },       // 魚が 釣れた（ぽちゃ）
  hammer: { vol: .35, gap: .12, pitch: .1 },    // トントン（工事）
  place: { vol: .7, gap: .1 },                  // 建物を 置く・移す
  remove: { vol: .5, gap: .1 },                 // かたづける
  done: { vol: .5, gap: .5, far: .4 },          // できあがり
  pickup: { vol: .6, gap: .1, pitch: .05 },     // 漂流物を ひろう
  dish: { vol: .28, gap: 1.2, far: .3 },        // 料理が できた（12/15 しょーくん「いらないかも」→ kitchen.js で 鳴らさない・もどすなら sfx('dish') を 足す）
  eat: { vol: .45, gap: .2, pitch: .08 },       // 食べる
  toast: { vol: .3, gap: 1.5 },                 // お知らせ（ジングルの あと6秒は 鳴らさない）
  friend: { vol: .9 },                          // ジングル：なかまが来た
  lvup: { vol: .9 },                            // ジングル：Lv が上がった
  boom: { vol: .35, gap: .15, far: .5, pitch: .15, tone: { f: 260, f2: 70, d: .32, type: 'triangle' } },   // 花火（ドン）
  pop: { vol: .2, gap: .1, far: .5, pitch: .2, tone: { f: 1500, f2: 2400, d: .08, type: 'sine' } },        // 花火の ひらく音（パッ）
  seal: { vol: .3, gap: .25, pitch: .1, tone: { f: 430, f2: 300, d: .16, type: 'square' } },              // アザラシ（オウッ）
  salt: { vol: .12, gap: .3, pitch: .15, tone: { f: 2200, f2: 2900, d: .06, type: 'sine' } },             // しおが できた（チリッ）
  star: { vol: .16, gap: .5, far: 1, tone: { f: 1800, f2: 3400, d: .45, type: 'sine' } },                  // 流れ星（ひゅーん）
  wish: { vol: .25, gap: .5, far: 1, tone: { f: 880, f2: 1760, d: .3, type: 'triangle' } },                // おねがい した
  bell: { vol: .2, gap: 1, far: .5, tone: { f: 990, f2: 980, d: .5, type: 'sine' } },                      // 行商の 舟（カラン）
  chest: { vol: .3, gap: .3, tone: { f: 520, f2: 1560, d: .28, type: 'triangle' } },                       // 宝箱を あけた
  saw: { vol: .18, gap: .25, pitch: .12, tone: { f: 260, f2: 190, d: .14, type: 'sawtooth' } },                // 製材台（ギコ）
  berry: { vol: .22, gap: .1, pitch: .15, tone: { f: 760, f2: 1180, d: .07, type: 'sine' } },              // ベリーを つむ（ぷちっ）
  plant: { vol: .25, gap: .2, pitch: .08, tone: { f: 520, f2: 820, d: .14, type: 'triangle' } },            // 苗木を 植える・木に なった（ぽこっ）
  spout: { vol: .22, gap: 1, far: .7, tone: { f: 170, f2: 80, d: .7, type: 'triangle' } },                  // クジラの しおふき（ぶしゅー）
  // 島を深くする E
  yu: { vol: .25, gap: .12, pitch: .12, tone: { f: 340, f2: 620, d: .12, type: 'sine' } },                  // 湯を くむ（ちゃぷ）
  bath: { vol: .22, gap: .4, pitch: .1, tone: { f: 420, f2: 190, d: .22, type: 'sine' } },                   // 温泉に つかる（ちゃぽん）
  dust: { vol: .12, gap: .6, far: 1, pitch: .2, tone: { f: 2600, f2: 3900, d: .22, type: 'sine' } },        // ダイヤモンドダスト（きらん）
  whistle: { vol: .2, gap: 1, far: 1, tone: { f: 1900, f2: 1850, d: .4, type: 'square' } },                // 釣り大会の はじまり（ピーッ）
  // 島を深くする F
  kane: { vol: .22, gap: 2, far: .6, tone: { f: 523, f2: 520, d: 1.2, type: 'sine' } },                    // 時計塔の かね（カーン）
  taiko: { vol: .3, gap: .3, far: .4, pitch: .08, tone: { f: 150, f2: 60, d: .18, type: 'sine' } },         // 雪まつりの たいこ（ドン）
  whoosh: { vol: .12, gap: .8, far: .5, pitch: .15, tone: { f: 900, f2: 300, d: .5, type: 'triangle' } },    // 大すべり台（シューッ）
};
