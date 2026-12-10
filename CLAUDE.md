# penguin-island（ペンギン島・仮）

ペンギンが氷の島でくらすボクセルの街づくり・自動化ゲーム。あそび工房のボクセルエンジン（engine/）も、この中で育てる。担当のチャットは【voxel】・記号は voxel。夜の作業には回さず、チャットでその場で進める（12/10 しょーくん）。

## まず読む
- docs/MAP.md（地図）→ 検索 → その範囲だけ読む → Edit で変わる所だけ直す。大きいファイルを丸ごと読まない・書き直さない
- 企画と決まりは、プロジェクトの資料 claude/penguin-game-idea.md と claude/voxel-engine.md

## 作りの決まり（トークンの節約）
- 数字は game/data/tune.js の表だけ。調整はその行だけ直す。しょーくんは ?dev=1 の調整パネルから「ペンギン島の調整 {…}」を貼ってくる → その数字を表に写す
- 中身（アイテム・料理・漂流・建物・係）は game/data/ の表に1行足して増やす。ゲームの直しで engine/ を読まない
- 確かめは tools/shot.py（?scene=… の場面をスマホの大きさで1枚にならべる）。遊んで待たない
- 1ファイル400行まで。絵はコードだけ（箱を積む）。base64 を埋めこまない
- 出口は index.html＋assets/（three.js も assets/ に置く・CDN にしない）
- three.js は使う部品だけ縮めた assets/three.<印>.js。新しい T.〇〇 を使ったら `cd tools && npm i && node slim-three.mjs`
- 箱は bx()＋mat() で作る（自動で まとめ描きになる）。材料を毎こま変える箱だけ userData.live = true
- 公開のリポジトリなので、ほかのゲームの名前や「〇〇風」を、コード・コメント・issue・PR に書かない
- lab/penguin-lab.html は引っ越す前の見本（1ファイル・CDN の three.js）。参考だけ・直さない
