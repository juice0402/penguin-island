// 色を えらべる かざりの 色（12/15 しょーくん「色を えらべる」）
// buildings.js の paint：はじめの 色の 番号（「ここに 建てる？」の 色ボタンで 次の 色へ・b.col で セーブ）
export const PAINT = [
  { name: 'あか', c: 0xe0533d },
  { name: 'きいろ', c: 0xf2c14e },
  { name: 'みどり', c: 0x58b368 },
  { name: 'みずいろ', c: 0x56b6e3 },
  { name: 'あお', c: 0x3d6fb8 },
  { name: 'むらさき', c: 0x9b6ad6 },
  { name: 'ピンク', c: 0xf08ab0 },
  { name: 'しろ', c: 0xf2f4f7 },
];

// 色 c を 白に k だけ よせる（光る ガラス など）
export function tint(c, k) {
  const ch = s => Math.round(((c >> s) & 255) + (255 - ((c >> s) & 255)) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
