# 地図（penguin-island）

出口は index.html＋assets/（code-rules.md の D）。ビルドはなし（ES モジュールをそのまま読む）。向きは game → engine だけ。

## 出口と外の部品
- index.html：遊ぶ人が開くページ（場所と名前は変えない）。game/style.css と game/main.js を読む
- assets/three.module.js・three.core.js：three.js r187（npm の three@0.187.0 の build から。手で直さない・読まない）・three.LICENSE

## engine/（ほかのボクセルゲームでも使う。ゲームの直しでは読まない）
- core.js：レンダラー・光・海（createStage）・箱 bx・まとめ描き batch・色の材料 mat・タップ用の見えない箱 pickBox・乱数 makeRnd・ease/bounce
- camera.js：正射影カメラ。角度 setAngles・映す範囲 setBounds・1画面に全部 fit・ついていく follow・指でずらす pan（free になる）・2本指 zoomBy・画面→世界の向き screenToWorldDir・タップの当たり pick
- grid.js：マス目（key・wx/wz・tileAt・adj）と道さがし（bfs・distMap）
- fx.js：かけら・湯気・ハート・雪しぶき・浮かぶ文字・お知らせ（toast）・タップの光 mark・えらんだ物をうすく光らせる select/unselect
- input.js：mode 'tap'（タップ・ドラッグ onDrag・2本指 onPinch）／'stick'（下をさわるとスティック・キーボード）・スワイプは入口だけ
- tunepanel.js：?dev=1（#dev・window.__DEV__ でも）のときの調整パネル・?scene=名前

## game/（ペンギン島）
- main.js：つなぐ・毎こま（frame）・画面合わせ（layout）
- state.js：ctx（ctx.G がいまの島）
- world.js：島づくり buildWorld・雪のマス landTile・氷 mkIce/removeIce・歩けるか walk・カメラの範囲 landBounds・氷が生える・Lv の建物が立つ（updWorld）
- penguins.js：ペンギンを作る mkEnt/mkHelper・係 setRole・頭の荷物 restack・見た目の動き animEnt
- jobs.js：なかまの仕事 think/updHelper・道 stepPath/goAdj/goTo・ほる hitIce・釣る catchFish・運ぶ deliver・助ける
- player.js：リーダー updPlayer・タップした所へ行って仕事 onTapWorld（なかまのタップは係の交代）・スティック stickMove・止まると使う autoAct
- kitchen.js：料理 updKitchen（recipes の表どおり）・テーブル serve/updTable・にぎわいと Lv addNigi
- drift.js：漂流 spawnDrift/updDrift・ひろう pickupAt
- hud.js：上の表示（items の表から作る）・下のヒント
- scenes.js：場面 start・drift・friend・cook・rescue（?scene=）
- style.css：画面の見た目

## game/data/（中身を足すのはここだけ）
- tune.js：数字の表 TUNE と調整パネルの行 TUNE_UI（tapControl：1＝タップ〔決まり〕・0＝スティック）
- maps.js：島の地図（文字の意味は上に書いてある）・startHelpers（0＝ひとりぐらしではじまる）
- items.js：アイテム（さかな・こおり・りゅうぼく）と係（つり・りょうり・ほり）
- recipes.js：料理（さしみ・やき魚）
- drift.js：時間でくる材料の流氷 PLANS・Lv のごほうびの流氷 BY_LV（仲間はここだけ）・流氷の形 SHAPES・ひろうとどうなるか CARGO
- decos.js：Lv の線 LV と、立つ建物 DECOS
- colors.js：色

## game/models/（模型。絵はコードだけ）
- penguin.js：ペンギン・帽子と道具
- items.js：持つ物・料理・氷のブロック・ひび
- decos.js：Lv の建物・漂流の荷物
- stalls.js：岩・つり穴・調理台（屋根は前だけ）・テーブル

## 確かめ
- tools/shot.py：場面をスマホの大きさで撮って1枚に（tools/out/shots.png・エラーも出す）。例 `python3 tools/shot.py drift --dev`

## そのほか
- lab/penguin-lab.html：引っ越す前の見本（1ファイル・CDN の three.js r158）。参考だけ
