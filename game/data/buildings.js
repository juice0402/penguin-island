// 建てられる物の表
// lv：建てられるようになる にぎわいの Lv  need：使えるようになっている物（アイテム）  w,h：マスの大きさ  cost：材料
// instant：材料をすぐ使って、その場で建つ（工事なし）  repeat：続けて置ける
// home：住める数  store：ためられる数がふえる  drop：材料を運びこめる  door：前に入口  play：あそび方
// boost：料理が早くなる  road：道  chute：すべり台  light：夜に光る  on：置ける場所（F＝つり穴）
// need は アイテムか道具（t_〇〇）  after：先に できている建物  max：建てられる数  fixed：移す・こわすが できない  norot：回さない
// kitchen・table：調理台とテーブル（できたら kitchen.js の setupKitchen・setupTable）  work：工房（data/works.js の名前）
// cat：建てるモードの タブ（下の CATS）
// big：大工事（その段階で建てる・できると 島の段階が上がる。運ぶのは はこび係と リーダー・ためた物は TUNE.bigKeep だけ のこす）。fire：ふぶきの日の 集まる所
// stage：島の段階が ここまで 上がってから  shore：海に となりあう所だけ  on 'sea'：岸の すぐ前の 海に置く（桟橋）  pier：桟橋（沖づり）
// trade：できると 行商が 来やすい（TUNE.marketTrade 倍）  plant：苗木（TUNE.sapDays 日で 木になる・plant.js）
// F：lanterns 島に ランタン（type が lantern で はじまる物）が この数 いる・meisho 名所（1つずつ・段階は 上がらない）・stars 流れ星が TUNE.starObs 倍・clock 工房が TUNE.clockWork 倍
// bath：あそび方 'bath'（温泉に つかる・yuge.js）・ふぶきの日に いちばんに 集まる
// beam：夜に まわる光（灯台）  drift：できると 漂流の間が TUNE.lightDrift 倍  secret：手に入るまで 出さない（need の 'r_〇〇'＝宝の流氷・行商）
export const BUILDINGS = {
  kitchen: { name: '調理台', w: 1, h: 1, cost: { wood: 2, ice: 3 }, lv: 1, need: 't_pick', max: 1, fixed: true, norot: true, kitchen: true, cat: 'life', desc: '料理が できる' },
  table: { name: 'テーブル', w: 1, h: 1, cost: { wood: 3 }, lv: 1, need: 't_rod', after: 'kitchen', max: 1, fixed: true, norot: true, table: true, cat: 'life', desc: 'みんなで 食べる' },
  igloo: { name: 'イグルー', w: 2, h: 2, cost: { ice: 6 }, lv: 2, home: 2, door: true, cat: 'life', desc: '2人の おうち' },
  snowman: { name: 'ゆきだるま', w: 1, h: 1, cost: { ice: 2 }, lv: 2, instant: true, play: 'dance', cat: 'deco', desc: 'みんなが おどる' },
  warehouse: { name: '倉庫', w: 2, h: 2, cost: { wood: 3, ice: 2 }, lv: 3, store: 10, drop: true, door: true, cat: 'life', desc: 'ためられる数 +10' },
  lantern: { name: 'ランタン', w: 1, h: 1, cost: { wood: 1 }, lv: 3, instant: true, light: true, cat: 'deco', desc: '夜を てらす' },
  net: { name: 'しかけ網', w: 1, h: 1, cost: { wood: 2 }, lv: 4, on: 'F', cat: 'work', desc: '魚が たまる' },
  chute: { name: '氷のすべり台', w: 1, h: 1, cost: { ice: 1 }, lv: 4, instant: true, chute: true, repeat: true, cat: 'work', desc: '物を すべらせて 運ぶ' },
  slide: { name: 'あそびの すべり台', w: 2, h: 1, cost: { ice: 3, wood: 1 }, lv: 4, play: 'slide', cat: 'deco', desc: 'すべって あそぶ' },
  road: { name: '石の道', w: 1, h: 1, cost: { stone: 1 }, lv: 5, need: 'stone', instant: true, road: true, repeat: true, cat: 'deco', desc: '早く 歩ける' },
  oven: { name: '石のかまど', w: 1, h: 1, cost: { stone: 3, wood: 1 }, lv: 5, need: 'stone', boost: 1.6, cat: 'work', desc: '料理が 早くなる' },
  cutter: { name: '石切り台', w: 1, h: 1, cost: { stone: 3, wood: 2 }, lv: 5, need: 'stone', work: 'cutter', cat: 'work', desc: 'いしを レンガに' },
  // こおりの村（段階2）から
  saltpan: { name: '塩田', w: 2, h: 1, cost: { stone: 4, wood: 2 }, lv: 5, stage: 2, shore: true, work: 'salt', cat: 'work', desc: 'ひるに しおが できる' },
  dryrack: { name: '干し台', w: 2, h: 1, cost: { wood: 4 }, lv: 5, stage: 2, need: 'salt', work: 'dry', cat: 'work', desc: 'さかなを 干物に' },
  pier: { name: '桟橋', w: 1, h: 1, cost: { wood: 4, stone: 2 }, lv: 5, stage: 2, on: 'sea', pier: true, norot: true, max: 3, cat: 'work', desc: '沖で 大きな魚' },
  // さかなの港（段階3）から：製材台・燻製小屋
  sawmill: { name: '製材台', w: 2, h: 1, cost: { wood: 4, stone: 2 }, lv: 5, stage: 3, work: 'saw', cat: 'work', desc: 'もくざいを 板に' },
  smokehut: { name: '燻製小屋', w: 1, h: 1, cost: { wood: 4, brick: 2 }, lv: 5, stage: 3, work: 'smoke', cat: 'work', desc: 'さかなを 燻製に' },
  // にぎわい町（段階4）から：苗木（木を切ると ときどき 手に入る）
  sapling: { name: '苗木', w: 1, h: 1, cost: { sapling: 1 }, lv: 1, stage: 4, need: 'sapling', instant: true, repeat: true, plant: true, cat: 'deco', desc: '2日で 木に' },
  // ゆげの里（段階5）から：温室（湯で やさいと ベリーが 育つ）
  greenhouse: { name: '温室', w: 2, h: 2, cost: { plank: 6, brick: 4, ice: 4 }, lv: 5, stage: 5, need: 'yu', work: 'green', cat: 'work', desc: '湯で やさいが 育つ' },
  // めずらしい かざり（宝の流氷・行商で 手に入る）
  float: { name: '浮き玉', w: 1, h: 1, cost: { wood: 1 }, lv: 1, need: 'r_float', secret: true, instant: true, light: true, cat: 'deco', desc: '夜に ほんのり' },
  anchor: { name: 'いかり', w: 1, h: 1, cost: { stone: 1 }, lv: 1, need: 'r_anchor', secret: true, instant: true, cat: 'deco', desc: '港の しるし' },
  wheel: { name: '舵の かざり', w: 1, h: 1, cost: { wood: 1 }, lv: 1, need: 'r_wheel', secret: true, instant: true, cat: 'deco', desc: 'くるくる まわる' },
  starstone: { name: '星の石', w: 1, h: 1, cost: { stone: 1 }, lv: 1, need: 'r_star', secret: true, instant: true, light: true, cat: 'deco', desc: '夜に キラッ' },
  trophy: { name: 'トロフィー', w: 1, h: 1, cost: { stone: 1 }, lv: 1, need: 'r_trophy', secret: true, instant: true, cat: 'deco', desc: '釣り大会の しるし' },
  // かざり（模型は models/kazari.js）。play 'sit'：ベンチに すわって ひとやすみ（sit.js・TUNE.sitSec）。色つきの ランタンは type を 'lantern' で はじめる（数えるとき）
  fence: { name: '木の さく', w: 1, h: 1, cost: { wood: 1 }, lv: 4, instant: true, repeat: true, cat: 'deco', desc: 'ならべて かこう' },
  lantern_r: { name: 'あかい ランタン', w: 1, h: 1, cost: { plank: 1 }, lv: 3, stage: 5, instant: true, light: true, cat: 'deco', desc: '夜を あかく てらす' },
  lantern_b: { name: 'あおい ランタン', w: 1, h: 1, cost: { plank: 1 }, lv: 3, stage: 5, instant: true, light: true, cat: 'deco', desc: '夜を あおく てらす' },
  lantern_g: { name: 'みどりの ランタン', w: 1, h: 1, cost: { plank: 1 }, lv: 3, stage: 5, instant: true, light: true, cat: 'deco', desc: '夜を みどりに' },
  flag: { name: 'はた', w: 1, h: 1, cost: { plank: 1, wood: 1 }, lv: 5, stage: 2, instant: true, cat: 'deco', desc: 'かぜに はためく' },
  paving: { name: '石だたみ', w: 1, h: 1, cost: { brick: 1 }, lv: 5, stage: 2, instant: true, repeat: true, road: true, cat: 'deco', desc: '早く 歩ける 道' },
  bench: { name: 'ベンチ', w: 2, h: 1, cost: { plank: 2 }, lv: 5, stage: 3, play: 'sit', cat: 'deco', desc: 'すわって ひとやすみ' },
  flowerbed: { name: '花だん', w: 1, h: 1, cost: { veg: 1, stone: 1 }, lv: 5, stage: 5, after: 'greenhouse', instant: true, repeat: true, cat: 'deco', desc: 'いろんな 花が さく' },
  snowman_hat: { name: 'ぼうしの ゆきだるま', w: 1, h: 1, cost: { ice: 3 }, lv: 6, stage: 6, instant: true, play: 'dance', cat: 'deco', desc: 'おしゃれに おどる' },
  snowman_big: { name: '大きな ゆきだるま', w: 1, h: 1, cost: { ice: 5 }, lv: 6, stage: 6, instant: true, play: 'dance', cat: 'deco', desc: 'みんなで おどる' },
  icestatue: { name: 'こおりの ぞう', w: 1, h: 1, cost: { glacier: 2, ice: 2 }, lv: 6, stage: 6, instant: true, cat: 'deco', desc: 'キラキラ ペンギン' },
  // かざり その2（12/15・模型は models/kazari2.js・あそびは play2.js）。paint：色を えらべる（はじめの 色の 番号・data/paint.js）
  snowpile: { name: '雪玉の 山', w: 1, h: 1, cost: { ice: 2 }, lv: 2, instant: true, play: 'ball', cat: 'deco', desc: '雪玉を なげあう' },
  shrub: { name: '雪の しげみ', w: 1, h: 1, cost: { wood: 1 }, lv: 3, instant: true, repeat: true, cat: 'deco', desc: 'ならべて 植えこみ' },
  sign: { name: '木の かんばん', w: 1, h: 1, cost: { wood: 2 }, lv: 3, instant: true, cat: 'deco', desc: 'みちしるべ' },
  swing: { name: 'ブランコ', w: 2, h: 1, cost: { wood: 4, stone: 2 }, lv: 5, stage: 2, play: 'swing', paint: 0, cat: 'deco', desc: 'ゆらゆら こぐ' },
  streetlamp: { name: '街灯', w: 1, h: 1, cost: { brick: 1, wood: 1 }, lv: 5, stage: 2, instant: true, light: true, paint: 1, cat: 'deco', desc: '夜の みちを てらす' },
  cairn: { name: '石づみ', w: 1, h: 1, cost: { stone: 3 }, lv: 5, stage: 2, instant: true, cat: 'deco', desc: 'そ〜っと つんだ' },
  seesaw: { name: 'シーソー', w: 2, h: 1, cost: { plank: 3, stone: 1 }, lv: 5, stage: 3, play: 'seesaw', paint: 4, cat: 'deco', desc: '2人で ぎっこんばったん' },
  picnic: { name: 'ピクニック テーブル', w: 2, h: 1, cost: { plank: 4 }, lv: 5, stage: 3, play: 'sit', paint: 0, cat: 'deco', desc: 'みんなで ひとやすみ' },
  pond: { name: 'こおりの 池', w: 2, h: 2, cost: { ice: 8, stone: 2 }, lv: 6, stage: 4, play: 'skate', cat: 'deco', desc: 'つるつる すべる' },
  parasol: { name: 'パラソル', w: 1, h: 1, cost: { plank: 2, berry: 2 }, lv: 6, stage: 4, instant: true, paint: 6, cat: 'deco', desc: 'ひかげで のんびり' },
  telescope: { name: 'ぼうえんきょう', w: 1, h: 1, cost: { brick: 2, plank: 2 }, lv: 6, stage: 5, instant: true, play: 'peek', cat: 'deco', desc: 'とおくを のぞく' },
  post: { name: 'ポスト', w: 1, h: 1, cost: { plank: 1, brick: 1 }, lv: 6, stage: 5, instant: true, paint: 0, cat: 'deco', desc: 'おてがみ まだかな' },
  // 大工事（3×3・何日もかけて運ぶ）
  campfire: { name: 'たき火の広場', w: 3, h: 3, cost: { wood: 30, ice: 20, fish: 10 }, lv: 4, big: 1, max: 1, play: 'dance', fire: true, cat: 'big', desc: '島が 大きくなる' },
  lighthouse: { name: '見はりの灯台', w: 3, h: 3, cost: { stone: 30, brick: 12, wood: 20 }, lv: 5, big: 2, max: 1, light: true, beam: true, drift: true, cat: 'big', desc: '漂流が ふえる' },
  market: { name: 'みなとの市場', w: 3, h: 3, cost: { plank: 20, himono: 10, brick: 20 }, lv: 6, big: 3, max: 1, trade: true, cat: 'big', desc: '行商が 来やすくなる' },
  onsen: { name: 'ゆげの おんせん', w: 3, h: 3, cost: { brick: 30, plank: 20, salt: 15 }, lv: 7, big: 4, max: 1, play: 'bath', bath: true, cat: 'big', desc: '温泉で あそぶ' },
  // 島を深くする F：雪まつりの やぐら（島に ランタンが lanterns こ いる・できると ゆきまつりの島 と 雪まつり）
  yagura: { name: '雪まつりの やぐら', w: 3, h: 3, cost: { plank: 30, smoked: 10, berry: 20 }, lv: 8, big: 5, max: 1, lanterns: 5, play: 'dance', light: true, cat: 'big', desc: 'お祭りが できる' },
  // 名所（ゆきまつりの島から・1つずつ。できると 小さな土地と 宝の流氷。段階は 上がらない＝終わりなし）
  clocktower: { name: '時計塔', w: 3, h: 3, cost: { brick: 40, plank: 25, glacier: 5 }, lv: 8, big: 6, meisho: true, max: 1, clock: true, light: true, cat: 'big', desc: '工房が 早くなる' },
  observatory: { name: '星見台', w: 3, h: 3, cost: { brick: 30, plank: 20, glacier: 10 }, lv: 8, big: 6, meisho: true, max: 1, play: 'stars', stars: true, cat: 'big', desc: '流れ星が ふえる' },
  garden: { name: '雪像の庭', w: 3, h: 3, cost: { ice: 40, stone: 20, glacier: 15 }, lv: 8, big: 6, meisho: true, max: 1, play: 'admire', cat: 'big', desc: 'みんなが 見にくる' },
  bigslide: { name: '氷の大すべり台', w: 3, h: 3, cost: { glacier: 20, ice: 30, plank: 10 }, lv: 8, big: 6, meisho: true, max: 1, play: 'bigslide', cat: 'big', desc: 'ながーく すべる' },
};

// 建てるモードの タブ（中身が1つもない タブは 出さない）
export const CATS = [['life', 'くらし'], ['work', '工房'], ['deco', 'かざり'], ['big', '大工事']];
