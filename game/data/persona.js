// なかまの 個性（12/15 しょーくん「色とか、表情とか たくさん バリエーション」）
// 見た目：体の色 BODY・おなか BELLY・くちばしと足 BEAK・ほっぺ CHEEK・目の形 EYES・まゆげ BROWS（models/penguin.js の peng が 使う）
//   なかまの 見た目 lk は 番号の ならび [体, 目, まゆげ, くちばし, ほっぺ, おなか]（セーブにも この形）。リーダーは 今のまま（lk なし）
// 性格 PERSONA：札の 名前・にあう 目と まゆげ・ひとりの しぐさの おもさ solo・交流の おもさ social・きまぐれ whim・セリフ talk・おしゃべり pair
//   セリフは data/talk.js と 同じ 種類。半分くらい こちらから えらぶ（game/talk.js）。ふやすときは 行に 足すだけ
// 見た目と 性格は 見た目と ふんいきだけ（仕事の 早さは みんな 同じ）

// 体の色：くろ・こん・はいいろ・ちゃいろ・あお・みずいろ・ピンク・ラベンダー・ミント・クリーム
export const BODY = [0x252a33, 0x2c3e66, 0x6b737e, 0x6e4a33, 0x4f8fd6, 0x8ccff0, 0xf2a0be, 0xb9a3e8, 0x82d4b4, 0xf0cf72];
export const BELLY = [0xfbfbf5, 0xfff1d6];                 // しろ・クリーム
export const BEAK = [0xff9a1f, 0xffc93c, 0xff7d5c];        // オレンジ・きいろ・さんご
export const CHEEK = [0xff9fb2, 0xff9a78, 0xff6f91];       // ピンク・オレンジ・ローズ
// 目：w はば・h たかさ・t かたむき（＋ つり・－ たれ）・two 光を 2つ。まんまる・たれ目・つり目・ねむそう・きらきら・つぶら
export const EYES = [
  { w: .06, h: .07, t: 0 }, { w: .064, h: .054, t: -.3 }, { w: .064, h: .054, t: .3 },
  { w: .07, h: .03, t: 0 }, { w: .074, h: .084, t: 0, two: 1 }, { w: .044, h: .048, t: 0 },
];
// まゆげ：なし・ふつう・ふと眉・こまり眉・つり眉・まろ眉（x 内がわへ・y 上へ ずらす）
export const BROWS = [
  null, { w: .07, h: .018, t: 0 }, { w: .08, h: .03, t: 0 }, { w: .07, h: .02, t: -.38 },
  { w: .07, h: .02, t: .38 }, { w: .034, h: .03, t: 0, x: -.02, y: .012 },
];
// 番号の ならび → 色と 形（まゆげの 色は 体が こい色なら しろ・うすい色なら こげ茶）
export function lookCols(lk) {
  const [b, e, w, k, c, y] = lk, body = BODY[b] ?? BODY[0], lum = ((body >> 16) * .3 + ((body >> 8) & 255) * .59 + (body & 255) * .11) / 255;
  return { body, eye: EYES[e] || EYES[0], brow: BROWS[w] || null, browC: lum < .45 ? 0xf4f6f8 : 0x3b302c, beak: BEAK[k] ?? BEAK[0], cheek: CHEEK[c] ?? CHEEK[0], belly: BELLY[y] ?? BELLY[0] };
}

// すきな あそび場（12/15）：b＝その 建物の 種類・p＝建物の ない あそび（life.js の goPlay の look・ball）
export const FAV_PLAY = {
  snowman: { name: 'ゆきだるま', b: ['snowman', 'snowman_hat', 'snowman_big'] }, slide: { name: 'すべり台', b: ['slide'] },
  campfire: { name: 'たき火の広場', b: ['campfire'] }, bench: { name: 'ベンチ', b: ['bench'] }, onsen: { name: 'おんせん', b: ['onsen'] },
  yagura: { name: 'やぐら', b: ['yagura'] }, observatory: { name: '星見台', b: ['observatory'] }, garden: { name: '雪像の庭', b: ['garden'] },
  bigslide: { name: '大すべり台', b: ['bigslide'] }, look: { name: '海を ながめる', p: 'look' }, ball: { name: '雪だま', p: 'ball', b: ['snowpile'] },
  swing: { name: 'ブランコ', b: ['swing'] }, seesaw: { name: 'シーソー', b: ['seesaw'] }, picnic: { name: 'ピクニック', b: ['picnic'] },   // 12/15 かざり その2
  pond: { name: 'こおりの 池', b: ['pond'] }, telescope: { name: 'ぼうえんきょう', b: ['telescope'] },
};

// 性格：food・play＝すきな物に えらびやすい（6わり・12/15）・wear＝きせかえの おまかせ（ch 着がえる 多さ・head／neck／eye その所に 着る 多さ・TUNE の かけ算）
export const PERSONA = [
  {
    id: 'nonbiri', name: 'のんびり屋', eyes: [3, 1], brows: [0, 3],
    food: ['vegsoup', 'shellsoup', 'teishoku'], play: ['onsen', 'bench', 'look', 'observatory', 'picnic'], wear: { ch: .6 },
    solo: { doze: 3, yawn: 3, gaze: 2, sky: 2, look: 2, flop: 2, hum: 2 }, social: { napbuddy: 3, sea: 2, stars: 2, talk: 2, yawn: 2 }, whim: { nap: .12 },
    talk: {
      idle: ['ふあ〜', 'のんびり いこ', 'ぽかぽか…', 'ねむ…', 'ゆっくりで いいよね'], morning: ['あと 5ふん…', 'まだ ねむい…'], night: ['もう ねよ…', 'ふあぁ'],
      ice: ['のんびり ほろ', 'ゆっくり…'], fish: ['のんびり まつ', 'ぼーっ…'], cook: ['ことこと…', 'ゆっくり にこもう'], carry: ['よっこら…', 'ゆっくり いこ'],
      build: ['トン…トン…', 'あわてない'], play: ['のんびり あそぼ', 'ふわ〜'], rest: ['ひとねむり…', 'ごろん'], wave: ['あ、リーダー…', 'やっほ〜…'],
      thanks: ['ふあ…たすかった〜'], hello: ['よろしく〜…'],
    },
    pair: [['ねむいね…', 'ね〜…'], ['ゆっくり しよ', 'さんせい〜']],
  },
  {
    id: 'genki', name: 'げんきっ子', eyes: [4, 0], brows: [2, 1],
    food: ['steak', 'yaki', 'gochiso'], play: ['slide', 'bigslide', 'ball', 'snowman', 'swing'], wear: { head: 1.4 },
    solo: { bounce: 3, march: 3, spin: 2, squat: 2, hopscotch: 2, twirl: 2, plane: 2, kick: 2, flap: 2 }, social: { chase: 3, dance: 2, snowfight: 2, exercise: 2, parade: 2, snowwar: 2, rps: 2 }, whim: { dance: .12 },
    talk: {
      idle: ['よーし！', 'げんき いっぱい！', 'はしりたい！', 'いくぞー！', 'わくわく！'], morning: ['おはよー！！', 'あさだー！'], night: ['まだ あそべる！', 'あしたも げんき！'],
      ice: ['とりゃー！', 'まかせて！'], fish: ['つるぞー！', 'はやく こい！'], cook: ['ぐつぐつー！', 'もりもり つくる！'], carry: ['ダッシュ！', 'かるい かるい！'],
      build: ['トントン トン！', 'もうすぐ！'], play: ['もう1回！！', 'ひゃっほー！'], rest: ['まだまだ！', 'ちょっとだけ…'], wave: ['リーダー！！', 'おーい！！'],
      thanks: ['たすかったー！！'], hello: ['よろしくー！！'],
    },
    pair: [['あそぼ！', 'いいよ！'], ['きょうそう しよ！', 'まけないよ！']],
  },
  {
    id: 'kuishin', name: 'くいしんぼう', eyes: [0, 5], brows: [5, 1],
    food: ['gochiso', 'steak', 'smokeset'], play: ['campfire', 'yagura', 'onsen', 'picnic'], wear: { neck: 1.3 },
    solo: { airfish: 3, sniff: 3, drum: 2, belly: 2, peck: 2 }, social: { share: 3, talk: 2, sing: 1 }, whim: {},
    talk: {
      idle: ['おなか すいた', 'さかな たべたい', 'おやつ…', 'いい におい？', 'もぐもぐ したい'], morning: ['あさごはん！', 'おなか ぺこぺこ'], night: ['よるの おやつ…', 'ゆめでも たべる'],
      ice: ['こおり あまい？', 'ほったら ごはん'], fish: ['おおきいの！', 'たべたい…'], cook: ['あじみ あじみ', 'つまみぐい…', 'いい におい〜'], carry: ['ごはん はこぶ？', 'おなか すく…'],
      build: ['できたら ごはん', 'トントン…ぐぅ'], play: ['おなか すいた〜', 'たのしい！'], rest: ['なにか たべよ', 'もぐもぐ…'], wave: ['ごはん まだ？', 'リーダー！'],
      thanks: ['ごはん ある？'], hello: ['なに たべる？'],
    },
    pair: [['ごはん なにかな', 'さかな！'], ['おなか すいた', 'ぼくも〜']],
  },
  {
    id: 'shikkari', name: 'しっかり者', eyes: [2, 0], brows: [1, 4],
    food: ['teishoku', 'salad', 'shellsoup'], play: ['garden', 'observatory', 'bench', 'telescope'], wear: { ch: .7, eye: 1.3 },
    solo: { salute: 3, count: 3, think: 2, preen: 2, stretch: 2, look: 2 }, social: { praise: 3, cheerup: 2, bow: 2, riddle: 2, taiso: 2, exercise: 1 }, whim: {},
    talk: {
      idle: ['よし', 'じゅんび OK', 'みまわり！', 'きちんと しよ', 'つぎは なに？'], morning: ['おはようございます', 'きょうの よてい！'], night: ['あしたの じゅんび', 'はやく ねよう'],
      ice: ['ていねいに', 'あと 2かい'], fish: ['しずかに まつ', 'よし、きた'], cook: ['しお すこし', 'ていねいに…'], carry: ['じゅんばんに', 'はこびます'],
      build: ['まっすぐ よし', 'しあげ！'], play: ['じゅんばんこ', 'たのしいね'], rest: ['きゅうけいも だいじ', 'すこし やすむ'], wave: ['おつかれさまです', 'リーダー！'],
      thanks: ['ありがとうございます'], hello: ['よろしくです！'],
    },
    pair: [['ちゃんと たべた？', 'うん！'], ['がんばってるね', 'えへへ']],
  },
  {
    id: 'hazukashi', name: 'はずかしがり屋', eyes: [5, 1], brows: [3, 0],
    food: ['kakigori', 'salad', 'sashimi'], play: ['look', 'garden', 'bench', 'pond'], wear: { head: .7, neck: .7, eye: .7 },
    solo: { shy: 3, peek: 3, hugself: 2, tiptoe: 2, wish: 2, bloom: 1 }, social: { whisper: 3, nuzzle: 2, bow: 2 }, whim: {},
    talk: {
      idle: ['…えへへ', '…ふぅ', 'あの…', 'どきどき', '…しずか'], morning: ['…おはよ', '…ねむい'], night: ['ほし…きれい', '…おやすみ'],
      ice: ['…えいっ', 'そーっと…'], fish: ['…きた？', 'しずかに…'], cook: ['…できた かな', '…あじみ'], carry: ['…はこぶね', '…とおります'],
      build: ['…トン', '…がんばる'], play: ['…たのしい', 'えへへ…'], rest: ['…ふぅ', 'ひとやすみ…'], wave: ['…あ、リーダー', '…やっほ'],
      thanks: ['…ありがと'], hello: ['…よろしく'],
    },
    pair: [['…あの', '…なあに？'], ['…いっしょに いい？', 'もちろん！']],
  },
  {
    id: 'ochame', name: 'おちゃめ', eyes: [4, 2], brows: [4, 5],
    food: ['kakigori', 'sashimi', 'smokeset'], play: ['snowman', 'slide', 'ball', 'bigslide', 'seesaw'], wear: { ch: 1.4, eye: 1.5 },
    solo: { peekaboo: 3, oops: 3, slip: 2, wiggle: 2, pose: 2, sneeze: 1, spin: 1 }, social: { surprise: 3, tickle: 3, mimic: 2, peekaboo: 2, bonk: 2, brag: 2, quarrel: 1 }, whim: { dance: .06 },
    talk: {
      idle: ['いたずら しよ', 'えへへっ', 'ばあ！', 'ないしょ だよ', 'ふふーん'], morning: ['おはよ〜ん', 'ねぐせ ばくはつ'], night: ['おばけだぞ〜', 'まだ ねないもん'],
      ice: ['ほりほり〜ん', 'カッチカチ'], fish: ['くつ つれた？', 'さかなさ〜ん'], cook: ['ひみつの あじ', 'ちょっと いれちゃお'], carry: ['おとどけ〜', 'ころばない よ〜'],
      build: ['トンテンカン♪', 'ひみつきち？'], play: ['にげろ〜', 'つかまらないよ！'], rest: ['ごろごろ〜', 'さぼり じゃないよ'], wave: ['リーダー みっけ！', 'ばあ！'],
      thanks: ['あぶなかった〜'], hello: ['よろしく〜ん'],
    },
    pair: [['ねえ ねえ', 'なになに？'], ['ばあ！', 'わっ！']],
  },
];
const BY = Object.fromEntries(PERSONA.map(p => [p.id, p]));
export const personaOf = e => (e && BY[e.pe]) || null;
