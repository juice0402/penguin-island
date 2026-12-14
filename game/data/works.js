// 工房の表。建物の表（buildings.js）の work に この名前を書くと、その建物が工房になる
// しょくにん係の なかまか、タップした リーダーが そばで 働くと動く。材料は ためた物から・できた物も ためた物へ
// in：1回で使う物  out：1回で できる物  time：1回の秒（1人で。2人なら 早い）  chip：けずる こなの色  sfx：たたく音（data/sfx.js）
// smoke：働いている間 えんとつから けむり（模型の userData.chimney）
// auto：だれも 働かなくても 時間で できる（sun：ひる〔TUNE.sunFrom〜sunTo〕だけ。しょくにん係は 行かない・進みは 模型の userData.salt か crop が のびる）
export const WORKS = {
  cutter: { in: { stone: 2 }, out: { brick: 1 }, time: 6, chip: 0xb0b8c2, sfx: 'rock' },
  salt: { in: {}, out: { salt: 1 }, time: 22, chip: 0xffffff, sfx: 'salt', auto: true, sun: true },
  dry: { in: { fish: 1, salt: 1 }, out: { himono: 1 }, time: 8, chip: 0xf0d2a4, sfx: 'hammer' },
  // 島を深くする D：製材台（もくざい2 → 板1）・燻製小屋（さかな1＋もくざい1 → 燻製1）
  saw: { in: { wood: 2 }, out: { plank: 1 }, time: 6, chip: 0xe3b07a, sfx: 'saw' },
  smoke: { in: { fish: 1, wood: 1 }, out: { smoked: 1 }, time: 10, chip: 0xb8c2cc, sfx: 'hammer', smoke: true },
  // 島を深くする E：温室（湯1 → やさい1・ベリー1。ひとりでに 育つ・夜も）
  green: { in: { yu: 1 }, out: { veg: 1, berry: 1 }, time: 20, chip: 0x57b585, sfx: 'plant', auto: true, smoke: true },
};
