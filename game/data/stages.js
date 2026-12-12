// 島の段階と、段階が上がると流れてくる大きな土地（名前と数は仮・遊んで決める）
// STAGES[n]：段階 n。name：くわしく（#more）に出す名前  land：この段階になったとき 流れてくる土地（下の LANDS）
// 段階は 大工事（buildings.js の big）の完成で 1つ上がる。big の数字＝その大工事で上がる前の段階
export const STAGES = [
  null,
  { name: 'ひとりぐらし' },
  { name: 'こおりの村', land: 'rock' },
  { name: 'さかなの港', land: 'beach' },
];

// 大きな土地。side：くっつく岸（e 東・w 西・n 北・s 南）  dy・dx：島のまん中からの ずれ（マス）
// rows：形（~ 海 / . 地面 / o いしの岩〔ほれる・夜明けに生えなおす〕 / R 大きな岩〔通れない〕 / F つり穴 / i 氷〔生えなおす〕 / s 貝 / k 海そう〔たも網・生えなおす〕）
// 海が ふさがっていたら（桟橋など）、岸に そって 少しずらす
// col：[下の色, 上の色, 上の色2]  toast：流れてくるとき  done：くっついたとき
export const LANDS = {
  rock: {
    side: 'e', dy: 0, toast: '大きな 土地が くる！', done: '岩の土地が くっついた！',
    col: [0x8c96a3, 0xd4dae2, 0xc5ccd6],
    rows: [
      '~.oo..~',
      '..oRo.o',
      '.o..o.o',
      '..o..Ro',
      '.i...o.',
      '.Fo..i~',
      '~.oo.o~',
      '~~.o.~~',
    ],
  },
  beach: {
    side: 'w', dy: 1, toast: '大きな 土地が くる！', done: '貝の浜が くっついた！',
    col: [0xc9b48d, 0xf0e2bf, 0xe8d6ae],
    rows: [
      '~~.s..~',
      '~.k..s.',
      '.s..k..',
      'k..F..s',
      '.s...k.',
      '..k.s..',
      '~s...k~',
      '~~.s.~~',
    ],
  },
};
