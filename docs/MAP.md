# 地図（penguin-island）

## いま（12/10）
- lab/penguin-lab.html：見本の1ファイル版（約600行・three.js r158 を CDN から）。探すときは grep -n で
  - 数字の表：`const TUNE`・調整パネルの行 `TUNE_UI`・漂流でくる物 `DRIFT`・地図 `MAPS`
  - 模型：`function peng`・`function item`・`function deco`・`function cargoModel`
  - 世界づくり `buildWorld`・道さがし `bfs` `goAdj` `goTo`・係 `think` `updHelper`・リーダー `updPlayer`
  - 料理 `updKitchen`・漂流 `spawnDrift` `dock` `updDrift` `pickupAt`・カメラ `setCam` `layout` `slide` `calcBounds`
  - 画面の上の表示 `updHud`・調整パネル `tuneRows`

## これから（夜 #1 で作る形）
- index.html：出口（場所と名前は変えない）
- assets/：three.js（ES モジュール・版を固定）
- engine/：描く・カメラ・操作・道さがし・演出・調整パネル・場面の呼び出し（ゲームの直しでは読まない）
- game/：ペンギン島のしくみ。game/data/（tune・maps・items・recipes・drift・decos）・game/models/（模型）
- tools/shot.py：場面のスクショをスマホの大きさで1枚にならべる
