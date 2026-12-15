// 物に むけた しぐさの 表（12/14（6）しょーくん「特定の オブジェクトに 対する 動作も 増やしたら いい」）。game/objact.js が 動かす
// キーは 建物の 種類（data/buildings.js）か 木 tree・氷 ice・いし stone・ベリー berry・岸 shore・作業台 bench。ALIAS で 同じ 表に まとめる
// w：おもさ  if(G)：できる とき  away：物に せを むける  sec：長さ  steps：[秒, すること]
// すること：act しぐさ（data/acts.js）・x [表情, 秒]・w 言葉（1つ えらぶ・リーダーは 言わない）・s 擬音・e 絵・f 'hearts' か 'snow'・hop はねる・look 物を 見る
//   o：物の はんのう（'pop' ぽよん・'shake' ゆれる・'snow' 雪が まう・'drop' 頭に 雪が どさっ・'splash' 水しぶき）
// 見た目だけ（材料・にぎわいは かわらない）。ふやすときは 行を 足すだけ
const night = G => G.clock >= 17.5 || G.clock < 6.5, day = G => !night(G);

export const ALIAS = { snowman_hat: 'snowman', snowman_big: 'snowman', lantern_r: 'lantern', lantern_b: 'lantern', lantern_g: 'lantern', glacier: 'ice' };

export const OBJ = {
  // ── かざり ──
  snowman: [
    { w: 2, sec: 3, steps: [[0, { act: 'pat', w: ['いいこ いいこ', 'きょうも まっしろ'] }], [.5, { o: 'pop' }], [1.9, { e: 'heart', x: ['joy', 1] }]] },                            // なでなで
    { w: 2, sec: 4.2, steps: [[0, { w: ['まねっこ', 'ゆきだるまの まね'] }], [.5, { act: 'tall', x: ['stare', 2] }], [2.2, { e: 'dots' }], [2.7, { act: 'laugh', w: ['にてる？', 'うごけない〜'] }]] },   // まねっこ
    { w: 1, sec: 3.6, steps: [[0, { act: 'hug' }], [.6, { s: 'ぎゅっ', o: 'pop' }], [1.4, { s: 'つめたっ！', act: 'jump', x: ['wow', .8] }], [2.4, { act: 'shake' }]] },            // だきつく → つめたい
  ],
  lantern: [
    { w: 3, if: night, sec: 4, steps: [[0, { act: 'warm', w: ['あったか〜い', 'ぬくぬく'] }], [1.8, { e: 'heart' }], [3, { x: ['bliss', 1] }]] },                                  // 手を かざす
    { w: 2, if: day, sec: 3.4, steps: [[0, { act: 'tend', x: ['stare', 1.6] }], [1.8, { act: 'tilt', w: ['まだ つかない', 'よるに なったら'] }]] },                                 // ひるは のぞく
  ],
  flag: [
    { w: 2, sec: 2.8, steps: [[0, { act: 'lookup' }], [.9, { act: 'salute' }]] },                                                                                                 // けいれい
    { w: 1, sec: 3.2, steps: [[0, { act: 'lookup', w: ['はたが ぱたぱた', 'かぜ ふいてる'] }], [1.3, { act: 'flap' }]] },                                                       // はたの まね
  ],
  fence: [
    { w: 2, away: 1, sec: 4.2, steps: [[0, { act: 'leanon', s: 'ふぅ' }], [2.4, { e: 'note' }]] },                                                                                 // もたれる
    { w: 1, sec: 2.8, steps: [[0, { act: 'tiptoe' }], [1.6, { w: ['むこうが みえる！'], e: 'spark' }]] },                                                                         // せのびして のぞく
  ],
  flowerbed: [
    { w: 2, sec: 3.4, steps: [[0, { act: 'sniff' }], [1.4, { act: 'bloom', w: ['いい におい', 'きれい〜'] }]] },                                                                  // くんくん
    { w: 1, sec: 3, steps: [[0, { act: 'tend', w: ['おおきく なあれ', 'げんき？'] }], [1.8, { e: 'flower' }]] },                                                                   // はなしかける
  ],
  icestatue: [
    { w: 2, sec: 3.6, steps: [[0, { act: 'lookup', x: ['love', 2] }], [.6, { w: ['かっこいい…', 'ぴかぴか'] }], [2, { e: 'spark' }]] },                                           // 見とれる
    { w: 1, sec: 3.2, steps: [[0, { act: 'pose', w: ['おなじ ポーズ！'] }], [2, { act: 'laugh' }]] },                                                                              // おなじ ポーズ
  ],
  // ── かざり その2（12/15） ──
  snowpile: [
    { w: 2, sec: 3.4, steps: [[0, { act: 'snowball', w: ['ゆきだま つくろ', 'まんまる'] }], [2.2, { e: 'spark' }]] },                                                          // 雪玉を まるめる
    { w: 1, sec: 3.2, steps: [[0, { act: 'push', o: 'snow' }], [1.2, { s: 'どさっ', o: 'drop', x: ['dizzy', 1] }], [2.2, { act: 'shake' }]] },                                // くずれて 頭に どさっ
  ],
  shrub: [
    { w: 2, sec: 3, steps: [[0, { act: 'sniff' }], [1.2, { s: 'ばさっ', o: 'snow' }], [1.8, { act: 'shake', x: ['wow', .8] }]] },                                             // ゆきが ばさっ
    { w: 1, sec: 3.2, steps: [[0, { act: 'peek', w: ['かくれんぼ', 'みえてない…よね'] }], [2, { e: 'ques' }]] },                                                              // かくれる
  ],
  sign: [
    { w: 2, sec: 3.2, steps: [[0, { act: 'tilt', x: ['stare', 1.4] }], [.6, { w: ['なんて かいてある？', 'よめない…'] }], [2, { e: 'ques' }]] },                               // よめない
    { w: 1, sec: 2.8, steps: [[0, { act: 'knock', s: 'コンコン' }], [1.4, { act: 'pump', w: ['りっぱ！'] }]] },
  ],
  swing: [
    { w: 1, sec: 3, steps: [[0, { act: 'push', o: 'shake', s: 'ゆら〜' }], [1.6, { e: 'note' }]] },                                                                           // ゆらしてみる
  ],
  streetlamp: [
    { w: 2, if: night, sec: 3.6, steps: [[0, { act: 'lookup', x: ['bliss', 1.4] }], [.8, { w: ['あかるい〜', 'まぶしい'] }], [2.2, { e: 'spark' }]] },                         // 見あげる
    { w: 1, away: 1, sec: 3.6, steps: [[0, { act: 'leanon', s: 'ふぅ' }], [2.2, { e: 'note' }]] },                                                                            // もたれる
  ],
  cairn: [
    { w: 2, sec: 3.6, steps: [[0, { act: 'tiptoe', w: ['もう1こ のせたい', 'そ〜っと'] }], [1.8, { o: 'shake', x: ['wow', 1] }], [2.6, { act: 'sigh', w: ['セーフ…'] }]] },   // ぐらっ
    { w: 1, sec: 2.8, steps: [[0, { act: 'wish', w: ['いいこと ありますように'] }], [1.8, { e: 'spark' }]] },                                                                  // おねがい
  ],
  seesaw: [
    { w: 1, sec: 3, steps: [[0, { act: 'push', o: 'shake' }], [1, { s: 'ぎっこん' }], [1.8, { act: 'laugh' }]] },
  ],
  picnic: [
    { w: 2, sec: 3.4, steps: [[0, { act: 'sniff', w: ['おべんとう？', 'いい におい'] }], [1.6, { x: ['yum', 1.4] }], [2.4, { e: 'heart' }]] },                                // くんくん
    { w: 1, sec: 3, steps: [[0, { act: 'polish', w: ['ぴかぴかに'] }], [2, { e: 'spark' }]] },                                                                                 // ふきふき
  ],
  pond: [
    { w: 2, sec: 3.4, steps: [[0, { act: 'dip', w: ['つめたっ', 'すべる？'] }], [1.4, { act: 'slip', x: ['dizzy', 1] }], [2.4, { act: 'laugh' }]] },                          // つるっ
    { w: 1, sec: 3, steps: [[0, { act: 'look', w: ['かお うつってる', 'ぴかぴか'] }], [1.8, { e: 'spark' }]] },
  ],
  parasol: [
    { w: 2, sec: 3.8, steps: [[0, { act: 'lookup', w: ['ひかげ〜', 'すずしい'] }], [1.6, { act: 'stretch' }], [2.8, { e: 'note' }]] },                                        // ひかげで のび
    { w: 1, sec: 3, steps: [[0, { act: 'twirl', w: ['くるくる'] }], [1.8, { o: 'shake' }]] },
  ],
  telescope: [
    { w: 1, sec: 3, steps: [[0, { act: 'polish', w: ['レンズ ふきふき'] }], [2, { e: 'spark' }]] },
  ],
  post: [
    { w: 2, sec: 3.6, steps: [[0, { act: 'peek', x: ['stare', 1.4] }], [.6, { w: ['おてがみ きてる？', 'からっぽ…'] }], [2.2, { e: 'dots' }]] },                              // のぞく
    { w: 1, sec: 3.2, steps: [[0, { act: 'knock', s: 'コンコン' }], [1.4, { act: 'tilt', w: ['だれも いない'] }], [2.4, { act: 'laugh' }]] },                               // ノック
  ],
  bench: [
    { w: 1, sec: 3.2, steps: [[0, { act: 'knock', s: 'トントン' }], [1.6, { act: 'pump', w: ['しょくにん！', 'なに つくろう'] }]] },                                             // 作業台を トントン
    { w: 1, sec: 3.4, steps: [[0, { act: 'think', w: ['なに つくろうかな'] }]] },                                                                                                // かんがえて ひらめく
    { w: 1, sec: 2.8, steps: [[0, { act: 'polish', s: 'ふきふき' }], [1.8, { e: 'spark' }]] },                                                                                   // ふく
  ],
  trophy: [ { w: 2, sec: 3.4, steps: [[0, { act: 'polish', s: 'きゅっきゅっ' }], [2, { e: 'spark', act: 'pose' }]] } ],                                                          // みがく
  starstone: [ { w: 2, sec: 3.6, steps: [[0, { act: 'wish' }], [2.8, { e: 'spark', o: 'pop' }]] } ],                                                                                // ねがいごと
  wheel: [ { w: 2, sec: 3.4, steps: [[0, { act: 'helm', w: ['おもかじ いっぱ〜い', 'しゅっこう！'] }], [.4, { o: 'pop' }], [2.4, { act: 'salute' }]] } ],                      // 舵を まわす
  float: [ { w: 1, sec: 2.8, steps: [[0, { act: 'peck' }], [.6, { o: 'pop', s: 'ぽよん' }], [1.5, { e: 'ques', act: 'tilt' }]] } ],                                                 // つつく
  anchor: [ { w: 1, sec: 3.4, steps: [[0, { act: 'push', s: 'うんしょ' }], [1.9, { act: 'wipe', w: ['おもい〜', 'びくとも しない'] }]] } ],                                      // おしてみる
  // ── くらし ──
  igloo: [
    { w: 2, sec: 3.6, steps: [[0, { act: 'knock', s: 'コンコン' }], [1.4, { act: 'tilt', e: 'dots' }], [2.4, { act: 'turn', w: ['るすかな？', 'だれも いない'] }]] },             // ノック
    { w: 1, sec: 3, steps: [[0, { act: 'push', s: 'ぐいぐい' }], [.6, { o: 'pop' }], [1.8, { act: 'pump', w: ['がんじょう！', 'いい おうち'] }]] },                                 // かべを おす
  ],
  kitchen: [
    { w: 2, if: G => G.kitchen.cooking, sec: 3.6, steps: [[0, { act: 'sniff' }], [1.2, { x: ['yum', 1.6], w: ['いい におい…', 'じゅるり'] }], [2.4, { e: 'heart' }]] },         // なべを くんくん
    { w: 1, if: G => G.kitchen.cooking, sec: 3.2, steps: [[0, { act: 'tend' }], [.9, { s: 'あちっ', act: 'jump', x: ['wow', .8] }], [2, { act: 'scratch' }]] },                 // のぞいて あちっ
  ],
  table: [ { w: 2, if: G => G.table.dishes.length, sec: 3.8, steps: [[0, { act: 'tend', x: ['yum', 1.6], w: ['おいしそう…'] }], [1.9, { act: 'shake', w: ['がまん がまん', 'まだ まだ'] }]] } ],   // つまみぐいを がまん
  warehouse: [ { w: 2, sec: 3.8, steps: [[0, { act: 'count' }], [3.2, { w: ['いっぱい！', 'あとで かぞえよ'] }]] } ],                                                            // かぞえる
  oven: [ { w: 2, sec: 3.4, steps: [[0, { act: 'warm' }], [.8, { w: ['ぽかぽか', 'あったか〜'] }], [2, { e: 'heart' }]] } ],                                                       // あたたまる
  net: [ { w: 1, sec: 3.2, steps: [[0, { act: 'tend', w: ['かかってるかな', 'さかな いる？'] }], [1.9, { act: 'tilt', e: 'ques' }]] } ],                                           // のぞく
  // ── 工房 ──
  saltpan: [ { w: 2, sec: 3.2, steps: [[0, { act: 'lick' }], [.6, { s: 'しょっぱ！', act: 'pout' }], [2.2, { e: 'puff' }]] } ],                                                    // ぺろっ → しょっぱ
  dryrack: [ { w: 2, sec: 3.2, steps: [[0, { act: 'sniff' }], [1.3, { x: ['yum', 1.4], w: ['いい におい', 'まだ かな'] }]] } ],                                                    // くんくん
  smokehut: [ { w: 2, sec: 3, steps: [[0, { act: 'sniff' }], [1, { s: 'けほっ', act: 'oops' }]] } ],                                                                                // けむい
  sawmill: [ { w: 1, sec: 2.8, steps: [[0, { act: 'tend' }], [.8, { act: 'sneeze' }]] } ],                                                                                         // 木くずで くしゃみ
  cutter: [ { w: 1, sec: 3, steps: [[0, { act: 'knock', s: 'カンカン' }], [1.4, { act: 'oops', w: ['かたい〜'] }]] } ],                                                            // たたいてみる
  greenhouse: [ { w: 2, sec: 3.4, steps: [[0, { act: 'tend', w: ['そだってる！', 'ぬくぬく だね'] }], [1.6, { e: 'flower' }]] } ],                                                // のぞく
  sapling: [ { w: 2, sec: 3.2, steps: [[0, { act: 'tend', w: ['おおきく なあれ', 'のびてね'] }], [1.8, { e: 'flower' }]] } ],                                                    // はなしかける
  // ── 大工事・名所 ──
  campfire: [ { w: 3, sec: 4.2, steps: [[0, { act: 'warm', w: ['ぱちぱち…', 'あったか〜'] }], [2.2, { x: ['bliss', 1.6], e: 'heart' }]] } ],                                      // 手を かざす
  lighthouse: [ { w: 2, sec: 3.8, steps: [[0, { act: 'lookup', w: ['たか〜い'] }], [1.8, { x: ['dizzy', 1.2], e: 'swirl', s: 'くらくら' }], [2.6, { act: 'shake' }]] } ],          // 見上げて くらくら
  market: [ { w: 1, sec: 3.2, steps: [[0, { act: 'look', w: ['なに かおうかな', 'にぎやか〜'] }], [2.5, { e: 'ques' }]] } ],                                                       // きょろきょろ
  onsen: [ { w: 2, sec: 3.4, steps: [[0, { act: 'dip' }], [.5, { s: 'あちち', x: ['wow', .8] }], [1.6, { act: 'hugself' }]] } ],                                                  // ゆに 足を ちょんと
  yagura: [ { w: 2, sec: 3, steps: [[0, { act: 'drum', w: ['どん どん'] }], [1.6, { e: 'note' }]] } ],                                                                           // たいこの まね
  clocktower: [ { w: 2, sec: 3.4, steps: [[0, { act: 'lookup' }], [.8, { act: 'tilt', w: ['いま なんじ？', 'はりが うごいた'] }]] } ],                                            // 見上げる
  observatory: [ { w: 2, sec: 3.6, steps: [[0, { act: 'tend', w: ['ほし みえるかな'] }], [1.6, { e: 'spark', x: ['wow', 1] }]] } ],                                                // のぞく
  garden: [ { w: 2, sec: 3.4, steps: [[0, { act: 'lookup', x: ['love', 2] }], [1, { w: ['すごい〜', 'ぼくも つくりたい'] }]] } ],                                                  // 見とれる
  // ── 島の 物 ──
  tree: [
    { w: 3, sec: 4.2, steps: [[0, { act: 'rattle', s: 'ゆさゆさ' }], [.3, { o: 'shake' }], [1.1, { o: 'drop', s: 'どさっ', x: ['wow', 1], e: 'lines' }], [1.9, { act: 'shake' }], [3.1, { act: 'laugh' }]] },   // ゆすったら 雪が どさっ
    { w: 2, away: 1, sec: 4.2, steps: [[0, { act: 'leanon' }], [1.4, { s: 'ふぅ' }], [2.8, { e: 'note' }]] },                                                                      // もたれる
  ],
  ice: [
    { w: 2, sec: 3.6, steps: [[0, { act: 'tend', x: ['stare', 1.4] }], [1.2, { w: ['…だれ？', 'うつってる'] }], [2.2, { act: 'wiggle' }]] },                                       // うつった じぶん
    { w: 2, sec: 3.2, steps: [[0, { act: 'lick' }], [.5, { s: 'つめたっ！', act: 'jump', x: ['wow', .8] }], [1.6, { act: 'shake' }]] },                                           // ぺろっ → つめたい
  ],
  stone: [ { w: 1, sec: 3.4, steps: [[0, { act: 'push', s: 'うんしょ' }], [1.9, { act: 'oops', w: ['びくとも しない'] }]] } ],                                                    // おしてみる
  berry: [ { w: 2, sec: 3.4, steps: [[0, { act: 'peck', w: ['ひとつだけ…'] }], [1, { s: 'すっぱ！', x: ['pout', 1.2], o: 'shake' }], [2.2, { act: 'shy' }]] } ],                    // つまみぐい
  shore: [
    { w: 2, sec: 3.4, steps: [[0, { act: 'toss', s: 'えいっ' }], [1.1, { o: 'splash', s: 'ぽちゃん' }], [1.6, { act: 'pump' }]] },                                                // 雪玉を 海へ
    { w: 2, sec: 3.4, steps: [[0, { act: 'dip' }], [.5, { s: 'ひゃっ', x: ['wow', .8], e: 'lines' }], [1.7, { act: 'shiver' }]] },                                              // 足を ちょんと
    { w: 2, sec: 4.8, steps: [[0, { act: 'gaze', w: ['うみ ひろいね', 'なみの おと…', 'あっちに なにが あるのかな'] }]] },                                                       // 海を ながめる
  ],
};
