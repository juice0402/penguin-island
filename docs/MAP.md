# 地図（penguin-island）

出口は index.html＋assets/（code-rules.md の D）。ビルドはなし（ES モジュールをそのまま読む）。向きは game → engine だけ。

## 出口と外の部品
- index.html：遊ぶ人が開くページ（場所と名前は変えない）。game/style.css・game/boot.js（よみこみの見はり）・game/main.js を読む
- assets/three.<中身の印>.js：three.js r187 の、使っている部品（T.〇〇）だけを縮めた1ファイル（約530KB）。tools/slim-three.mjs が作る・手で直さない・読まない。engine/core.js だけが import する・three.LICENSE
- assets/snd/<名前>.<中身の印>.mp3：BGM・ジングル・効果音（tools/snd_pack.py が作る・手で直さない）。一覧と出どころは docs/SOUNDS.md

## engine/（ほかのボクセルゲームでも使う。ゲームの直しでは読まない）
- core.js：レンダラー・光・海（createStage）・箱 bx・動かない箱の まとめ描き batch・色の材料 mat（MAT_INFO に登録）・タップ用の見えない箱 pickBox・乱数 makeRnd・ease/bounce
- voxbatch.js：毎こまの まとめ描き createVoxBatch → sync()（描く前に呼ぶ）。mat() の箱を材料の種類ごとの InstancedMesh で描く。箱そのものは見えない材料で残るので、動き・見える見えない・タップはそのまま。材料を毎こま変える箱には userData.live = true。（12/14 軽くする）まとめた 箱は layers を HIDE_LAYER（31）に＝描く カメラと 影が 見ない・行列は 前と ちがう 所だけ 書いて その はんいだけ GPU へ（addUpdateRange）・新しい 箱さがし（scene ぜんぶ）は どこかで add が あった こまと 30こまに 1回（T.Object3D.prototype.add を 見はる）・scene.matrixWorldAutoUpdate は false（sync で 1回だけ 計算）
- camera.js：正射影カメラ（タップの Raycaster は layers ぜんぶを 見る＝まとめ描きの 箱にも 当たる）。角度 setAngles・映す範囲 setBounds・1画面に全部 fit・ついていく follow・指でずらす pan（free になる）・2本指 zoomBy・画面→世界の向き screenToWorldDir・タップの当たり pick
- grid.js：マス目（key・wx/wz・tileAt・adj）と道さがし（bfs・distMap）
- fx.js：（12/15 浮かぶ 文字は かさならない＝新しい 文字が 上へ ずれる・下へは もどらない）かけら・湯気・ハート・雪しぶき・しぐさの 絵 emote（SVG・arc で 山なり）・擬音 float(…, 'sfx') は 体から ちょこんと 出て 少しだけ 山なり arcOut（12/14・ちぢんで 消える・セリフは 上へ）・浮かぶ文字（画面の 中に おさめる・出す所が 画面の外なら 出さない）・お知らせ（toast）・タップの光 mark・えらんだ物をうすく光らせる select/unselect（木や氷などは 物を光らせず 足もとの地面を 大きめに・TUNE.selRim/selGlow）。お知らせは 同じ文を かさねない・まつのは4つまで・出たとき onToast
- audio.js：音 createAudio（BGM のループ music＝クロスフェード・ジングル jingle＝曲を小さく・効果音 play〔同じ音は gap 秒あける・12まで〕・コードの短い音 tone・オンオフ setOn・大きさ setVol）。最初のタッチで resume・うしろに回すと止める・読めない音は鳴らさないだけ
- input.js：mode 'tap'（タップ・ドラッグ onDrag・2本指 onPinch・つかむ onGrab/onGrabMove/onGrabEnd）／'stick'（下をさわるとスティック・キーボード）・スワイプは入口だけ
- pace.js：こまの 早さ createPace（12/14）。描くのは 1秒に 60こま まで（90Hz・120Hz でも）・adapt のとき 重い 端末で ずっと おそい（42こま／秒 より 下が 3秒）なら pixel ratio を 1段 下げる（2 → 1.6 → 1.3）・20秒 速ければ 1段 もどす・もどして また おそい 段へは もどさない。main.js は ?scene= の ときは adapt しない（スクショを そろえる）・?dev=1 で window.__pace
- tunepanel.js：?dev=1（#dev・window.__DEV__ でも）のときの調整パネル・?scene=名前

## game/（ペンギン島）
- main.js：つなぐ・1こまの動き tick（pace.js の step が -1 の こまは 動かさず 描かない）・画面合わせ layout・WebGL が消えたとき（消えている間は 描かない＝gl.isContextLost()・three.js が描きなおす。見えているのに3秒もどらなければ セーブして開き直す）・?dev=1 のとき window.__ctx と早送り window.__step(こま数)。こまの中の エラーでも 描くのは止めない（120こま続いたら 開き直す・1分の間に2回目なら セーブを よけて最初から）。こわれたセーブ（loadGame がエラー）は よけて 最初から
- boot.js：よみこみの見はり（ふつうの script・main.js より先）。ファイルが とれない・はじまる前のエラー・45秒たっても はじまらない → 「ひらきなおす」ボタン
- state.js：ctx（ctx.G がいまの島・ctx.mode が 'build' のとき建てるモード）
- world.js：島づくり buildWorld（歩けるのは 雪 . と 桟橋 P）・ほれる物の種類 FIELD（木・いし・貝・海そう。かたさは data/tools.js の HP）・（地図 rows を 広い海 MAP.size の まん中に置く：mapOrigin〔ox・oy〕・baseRows）・雪のマス landTile・氷と岩 mkIce/removeIce（夜明けに 生えなおすのは G.field の 段階の土地と 植えた木。本島の 氷と木は 5つめ 1 の しるしで 生えなおさない＝TUNE.homeRegrow 0・12/13）・歩けるか walk・そのマスでできること actKind・カメラの範囲 landBounds（影の範囲 shadowBox も 陸に合わせる）・夜明けに氷が生える regrowAll・ほれる物 mkIce（氷・いしの岩・雪の木〔give 'wood'・G.field に入れて 夜明けに生えなおす〕）・作業台 W（actKind 'bench'・G.bench）・島のかざり（氷の柱）mkDeco：通れない・上に建てると かたづく cutDeco（G.decoCut）・こおった なかまの 氷は たまに ガタッ（updWorld・b.gata／b.hop・TUNE.gataSec・見た目だけ Math.random）
- penguins.js：ペンギンを作る mkEnt/mkHelper（名前・おなか・おうち）・係 setRole・頭の荷物 restack・しぐさ animEnt（まばたき・手をふる・のび・もぐもぐ・トントン・まぜる・あじみ・おどる…・表情は face.js の updFace・e.act が あれば acts.js の actPose で 形を 上書き）
- face.js：表情（12/14）。その子の 目の 形 P.eyeT を かたむきに たす・まゆげ P.brows は 表情の かたむきに ついていき びっくりで 上へ（12/15）。FACES の表（joy・laugh・yum・bliss・shy・sing・wow・sleepy・focus・pout・sad・cry・dizzy・love・smug・yawn・cold・stare）・setExpr(e, 種類, 秒)・していることで きまる autoExpr・毎こま updFace（目の 大きさ・かたむき・^ ^・ハートの目・なみだ・ほっぺ・くちばしの ひらき）
- acts.js：しぐさ（12/14・表は data/acts.js）。startAct/stopAct・形 actPose（見た目だけ・state か 歩きが かわると やめる・keep は social.js が やめる）・できごと doEv・あいている子 free・なかまの soloAct（whim.js）・ついたときの quickAct（jobs.js）・きまぐれの あとの ひと息 linger（TUNE.whimLinger）・まんぷくで FULL・タップされた はんのう poke（player.js）・はくしゅ cheer（build.js の できあがり・kitchen.js の Lv）・updActs（リーダーが TUNE.leaderIdle 秒 ぼんやり → しぐさ・しゃべらない・そばの なかまが TUNE.copyChance で まね）
- social.js：なかま同士の 交流（12/14・表は data/social.js）。trySocial（whim.js・そばの あいた子か リーダー〔12秒に 1回まで〕・3人より 多ければ みんなで）→ 歩いて となりへ（target meet・jobs.js の arriveH → socialArrive）→ 流れ（steps）・おいかけっこ run（target chase）・リーダーに ついていく follow・ずてっ の あとの comfortNear。交流の 間は state 'idle'（t 99）・h.soc。おわると h.rested（つぎは しごと）。場面用 startSocial
- jobs.js：ほれる物ごとの 色と音 NODE・木を切ると plant.js の sapDrop・大漁の日の catchFish。つり係は 桟橋で ときどき 沖づり（ofish・大きな魚）・ほり係は たも網で 貝と海そうも・catchFish(e, tg, k)。なかまの考え think（くらし → 運ぶ → 係の仕事 → あそぶ）・しょくにん係は 動かせる工房へ（roleWork の craft）・updHelper・道 stepPath/goNear〔wide：まわりが うまっていたら 外に ならぶ（3マスまで）＝食べる・あそぶ・ふぶき〕/goAdj/goTo/rectAdj・ほる hitIce・釣る catchFish・入れる deliver/deliverTo・係えらび pickRole・手が いっぱい（ROLE の full）なら 係の仕事を しない・釣り大会の数 contestCatch・ダイヤモンドダストの朝は 氷が ほりやすい・きまぐれ（think の はじめ・手が あいたら TUNE.whimChance で whim.js へ・h.rested で つぎは 仕事・12/14）・updHelper で updWhim（こけている間は 止まる）
- carry.js：はこぶ仕事（頭に のせて 運ぶのは なかまだけ。リーダーは 工事に 着くと 上の欄＝ためた物から そのまま 入れる build.js の putStock・12/14／工事の材料 siteFor/siteWork・しかけ網・すべり台のはし・料理をテーブルへ serveWork）と着いたとき arriveCarry・トントン workBuild
- life.js：時こくと明るさ updClock/setClock（6時に events.js の newDay・はじめての なかまを 助けるまでは 朝の まま＝なかまが いないと 進まない・夜なら startHour へ・12/14）（SKY の表・光る物 glows は昼も TUNE.dayGlow だけ うっすら・夜は早い・おひる／ばんごはんで集まる）・おうち assignHomes/kickOut・食べる・ねる（イグルーの中／外）・ふぶきは集まる（lifeThink）・あそぶ goPlay/goPlayAt/updPlay（warm＝ふぶき・sky＝オーロラ・bath＝温泉〔yuge.js の updBath・TUNE.bathSec〕）。あそびを やめるのは yuge.js の endPlay（温泉の中なら ふちへ もどす）
- mood.js：雰囲気 updMood（毎こま）。あかりの光の輪（ぜんぶで 1つの InstancedMesh＝カメラに向けた板・こさは 色）・雪と海のキラキラ（Points・星）・ふわふわ光るつぶ（リーダーのまわり）・画面のあたたかい光 #mood（0.5秒ごとに opacity）。強さは TUNE の halo・sparkles・motes・warm。画面の板 panels：とうめい度 --pa（uiAlpha）・夜（.nite）・ときどき1まいに .glint（glint）・お知らせと ヒントの帯は bands（出たとき toastGlint の わりあい・ヒントは hintGlint 秒ごと・12/14）。乱数はゲームとべつ。まるい光 DOT と 星 STAR の絵は dust.js も使う
- talk.js：ペンギンの ひとこと（12/14）。助けられた あいさつ greet（jobs.js の rescue から・ぶるるっ → たすかった〜 →〔はじめは リーダーが うなずく・あとは そばの なかまが ようこそ！〕 → よろしく！・h.t で 立ちどまる）・手を ふったとき waveTalk（penguins.js）・ときどきの ひとりごとと 2人の おしゃべり updTalk（画面の中の なかまだけ・TUNE.talkGap 秒に だいたい1つ・していることで data/talk.js の 行を えらぶ・朝／昼／夜／ふぶきで 2人の 話が かわる・外で ねている 子の ねごと・ときどき 言葉の かわりに 絵 EMO_OF・乱数は ゲームと べつ）・しぐさと 交流から 言う speak/speakLater（リーダーは 言わない）
- wear.js：きせかえ（12/15 しょーくん・表は data/wear.js）。頭・首・目もと・見た目だけ。key は id か id~色（そめた物）。手に入れる giveWear（G.unlock の 'w_' + key・にぎわい+1）・できごとの 残り wearLeft（chest 宝箱・peddler 行商〔1回に 2つまで〕・contest 釣り大会・matsuri 雪まつり〔この 2つは 表の 上から 順に〕）・着る putOn（e.wear・セーブ）・セーブから applyWear・あつめた数 wearCount（分母 WEAR_N）。札 #wear は 絵つきの 棚（12/15 しょーくん「札を 絵つきの 棚に」・タブ 頭／首／目もと → 棚 #wShelf〔タップで すぐ 着る・まだの物は かげ〕→ 下に 名前と 文〔まだの物は 手に入れ方〕と 色 #wDyes〔そめた 色から えらぶ・まだの色は 点線〕）。なかまの札の「きせかえ」#pWear・なかまの 一覧の いちばん上の「リーダー」から。ひらくと その子に 近づいて 札に かくれない 高さで ついていく（follow・指で ずらすと やめる）・とじると 前の 見え方に もどる・なかまは 札に もどる・島を タップすると とじるだけ（hud.js の closePops）
- persona.js：なかまの 個性（12/15 しょーくん「色とか、表情とか たくさん バリエーション」・表は data/persona.js）。あたらしい なかまの 性格 pe と 見た目 lk を きめる newKeep（性格は 少ない物から・体の色は かさならない・目と まゆげは 6わり 性格に にあう形）・前の セーブの なかまは 名前と 読む じゅんばんから keepOfName・場面用の nextKeep・ひとりの しぐさの おもさ soloOf（acts.js）・おもさを 強める amp（表の 3 → 5 倍・social.js も）。セリフは talk.js の line（半分くらい 性格の 言葉・2人の おしゃべりも 3わり）・きまぐれは whim.js（のんびり屋は おひるね・げんきっ子と おちゃめは おどる が 多め）・札と 一覧は hud.js（名前の 下と よこに 性格）
- wearicon.js：きせかえの 小さな絵 wearIcon(key)（建物と 道具は modelicon.js・data/wear.js の 箱を ななめ上から 見た SVG に・うしろに うすい 色の ペンギン・1回 描いたら とっておく・WebGL は 使わない）
- modelicon.js：建てる物と 道具の 小さな絵 iconImg('b:' + 種類／'t:' + 道具の id)（12/15 しょーくん「建てる・作るにも 小さな絵」・模型の 箱を きせかえの 絵と 同じ 向き・光で・WebGL を 使わない 小さな 深さの 表・84px の png・1こまに 8ms まで 少しずつ〔カードには まず 空の img data-ic〕・1回 描いたら とっておく・51こで 約0.2秒）
- wearcraft.js：作業台の きせかえ（作る wearRows・次の Lv・段階の物まで ？？？）と そめる dyeRows（手に入れた物の 色ちがい・色の 材料を 手に入れたことが なければ ？？？）・作る／そめる makeWear（id は 'w:' + id／'d:' + id~色）・タブの ひし形 wearFresh/seeWear
- emote.js：しぐさ（12/14）。キャラクターから 出る 絵 emote(e, 種類)〔data/emotes.js・engine の fx.emote〕・リーダーの うなずき nod（e.nod・penguins.js で 頭を 2回）・うれしくて はねる hop（joy＋キラッ）。リーダーは しゃべらない（12/14 しょーくん）＝かたい→あせ・入れた→うなずく・ごちそうさま→うなずいて ハート・食べた→数と ハート・道具／Lv／宝箱→はねる
- whim.js：なかまの きまぐれ（12/14 しょーくん「ずっと お仕事じゃなくて 五分五分・コミカルで ほのぼの」）。わりあい whimP（なかまが 3人より 多いと TUNE.whimCrew ずつ ふえる・上限 whimMax・12/14（6）「なかまが 増えたら ゆったり」）。whim（交流 social.js・そばの 物に しぐさ objact.js・ひとりの しぐさ acts.js・あそぶ goPlay・ぶらぶら・おひるね h.nap〔Zz → はっ〕・その場で おどる h.dance）・updWhim（荷物なしで 歩くと たまに ずてっ h.trip・TUNE.tripChance → えへへ か なきべそ〔そばの なかまが なぐさめる〕）。しぐさは penguins.js の animEnt
- objact.js：物に むけた しぐさ（12/14（6）・表は data/objacts.js）。tryObj（whim.js・そばの 物〔建物・かざり・木・氷・いし・ベリー・岸・作業台〕を 種類ごとに えらぶ → 歩いて となりへ target 'obj' → jobs.js の arriveH → objArrive → 物を 見て 流れ）・リーダーは leaderObj（acts.js の updActs・となりの 物だけ・TUNE.leaderObj）・物の はんのう react（ぽよん b.pop・ゆれる b.shake・雪・頭に どさっ・水しぶき）・毎こま updObjs（main.js）・場面用 startObj。間は state 'idle'（t 99）・h.objA。見た目だけ
- kitchen.js：次の料理 nextRecipe（値＋いろいろ食べる。G.ate＝さいきん 食べた皿の形・taste）・食べると いろいろ +TUNE.varietyBonus・同じ物 TUNE.sameMax 回で -1。料理の条件 canCook（auto＝材料が そろえば・oven＝石のかまどの あと・はじめて作ると「新しい 料理！」）。調理台とテーブルは 建てる物（はじめは G.kitchen.built・G.table.built が false。G.kitchen.stock は いつも ためた物）。できたとき setupKitchen（なべなどを建物の模型に のせる）・setupTable。なべ（材料がとんで入る・まぜる・できた料理を台に）updKitchen・ためる addStock/stockFull/stockCapOf・いっぱいのときの置き場 addOver・テーブル serve/claimDish/eatDish・にぎわいと Lv addNigi
- logistics.js：みんなの まん中 hub（調理台が できるまでは作業台）・運びこむ所 dropPoints（作業台はいつも・調理台はできてから）/nearestDrop・氷のすべり台 updChutes（つながりの先 leads）・しかけ網 updNets
- build.js：建物（建てられないわけ lockText〔Lv・大工事の段階 big・段階 stage・need のアイテムか道具・after・max〕・工事中の見た目 siteLook〔ふつうは下から のびる・大工事は 運んだ材料で 土台→骨組み・できたら完成〕・大工事は 木・氷・岩の上にも置ける〔かたづく〕・できたら stageUp・リーダーが ためた物から 入れる putStock（12/14）・置けるか whyNot〔shore＝海の となり・on 'sea'＝岸の前の海〕・桟橋 pierRot（うしろが岸・前が海の向き）/pierFront（沖づりの的）/pierOn（できたら マスが P・マスと 前の海は G.reserved）・置く place・できあがり finish・かたづける removeB（返す材料は 上限まで・多い分は 調理台の そば）・移す moveB（あそんでいる子は おしまい）・しかけ網の 魚は ためた物へ netFish・工事 stillNeed/putIn/hammer・入口 doorOf・工事の札 updBuild）
- way.js：道を ふさがないか。建てるモードの wayNot（whyNot の あとに 見る・いま 行ける 建物・つり穴・作業台・ペンギンに 置いた あとも 行けるか〔「道が ふさがるよ」〕・置く物に 行けるか〔「ここには 行けないよ」〕・すべり台の 両はし slideEnds が 歩けるか）・ほれる物の かたまりにも ほれる所を のこす（つながった かたまりごとに どこか 1つ）・いま 行ける マス reachNow と 夜明けに 生えなおす所 regrowCuts（ふさぐなら つぎの 夜明けまで まつ）。数えるのは hub の となりから
- stage.js：灯台の 光の帯（夜に まわる）・島の段階（大工事が できると stageUp で すぐ上げて セーブ・次の土地を G.driftQ へ。F の 名所〔meisho〕は 段階を 上げず 小さな土地と 宝の流氷）・はたを ゆらす・お祝い G.fest（みんな おどる・花火・セーブしない）updStage・たき火の ゆらゆら
- lands.js：段階の 大きな土地（data/stages.js の LANDS）と F の 小さな土地（landOf が rndland.js も見る）。くっついた土地の 地面は ぜんぶ 1つの まとめ描き mergeLand（土地が ふえても 描く回数が ふえない）。決まった岸に くっつく場所 spot（海が ふさがっていたら 岸に そって ±4 ずらす）・文字 s 貝・k 海そう も G.field へ・流す spawnLand・くっつく dockLand（つり穴・岩と氷は G.field へ＝夜明けに生えなおす）。セーブは G.lands（{k,x,y}）→ 開いたら rebuildLands
- events.js：できごと（E の 旅のペンギン・釣り大会・ダイヤモンドダストは traveler.js・contest.js・dust.js を ここから呼ぶ）（夜明けの くじ newDay〔流れ星に おねがい した次の朝は 宝の流氷・市場が あると 行商の重さ TUNE.marketTrade 倍〕・startEv・いま evNow）。行商・流れ星・宝の流氷は visits.js。ふぶき：なかまは shelter（おんせん → たき火の広場 → おうち → 調理台 → 作業台）・リーダーは G.slow・次の朝 つもった雪。オーロラ：おきている子は 見上げる（play 'sky'）。アザラシ：岸に そった流氷・タップ tapSeal（1日1回 さかな）。空と海の色は sky() の あとに・画面の上は #wx
- works.js：工房（data/works.js の表で動く・働く間の動き busy〔製材台の 丸のこ userData.saw・燻製小屋の けむり userData.chimney〕・働く子の いる工房 handShops・ひとりでに できる工房〔塩田・auto＝ひるだけ（sun）・温室〔いつも・湯気〕・進みで 模型の userData.salt か crop が のびる〕updWorks と タップの ひとこと autoInfo）。できている工房 shops・動かせないわけ whyIdle（たりない・いっぱい）・1こま働く workTick（進みは 工房ごと b.wt・セーブしない。材料は ためた物から・できた物は ためた物へ・はじめての物は G.unlock に入れて 上の帯に）。しょくにん係の なかまと、タップした リーダーが働く
- craft.js：作業台（12/15〜 タブ 道具／きせかえ／そめる #cTabs〔はじめから 3つとも 出す＝あとで ズレない・まだの 間は 上の ひとこと「Lv2で 作れるよ」〔wearcraft.js の wearWait〕・中身は wearcraft.js・カードに 小さな絵〔道具は modelicon.js〕・カードと 札の 高さは どの タブも 同じ〕・きせかえは data/wear.js の cost の 行・lv と stage まで ？？？・まだ 見ていない 作れる きせかえが あると タブに ひし形〔きせかえの タブから はなれると 消える・'v_w_' + id〕・Lv で 新しい きせかえが ふえると 作るの 青い てん〔kitchen.js の levelUp〕で ひらくと きせかえの タブから）・行商の こうかん（openCraft('trade')＝同じ札・カードは visits.js の tradeCards・doTrade・ボタンは「こうかん」）。道具の stage（島の段階）も見る。道具の カードは 作れる物 → まだ ひみつ → できた物 の 順（12/15）。作業台（リーダーが着くと荷物を置いて札 #craft がひらく）openCraft/closeCraft・道具があるか hasTool・1回でへる かたさ power（data/tools.js の POWER）・作る craft・ひらいている間に 作れる／たりないが かわったら 書きなおす craftTick（hud.js の 0.5秒ごと）（ためた物から へる・G.unlock に 't_' + id）・ヒント用 nextTool/canCraft
- buildui.js：建てるモード（タブ #tTabs〔data/buildings.js の CATS・中身のない タブは出さない・まだ建てていない新しい物は ひし形・見た タブから はなれると〔タブを かえる・とじる〕消える＝G.unlock の 'v_' + 種類（12/15）・ひらくと 新しい物の タブから〕・カードに 小さな絵〔modelicon.js〕・カードを 上へ ひっぱって 島に 置く〔cardMove/cardUp・横は スクロール・札の上に もどすと やめる・タップだけは「島へ ひっぱってね」〕・うすい見本・見本の上の札 #bAsk「ここに 建てる？」〔回す・やめる・建てる・毎こま updBuildUi〕・見本は つかんで ひっぱる〔grabGhost・島の タップでは 動かない〕・移す・こわす）buildTap
- player.js：リーダー updPlayer（12/14〜 リーダーは 運ばない：ほった物・つった物・ひろった物は jobs.js の hitIce/catchFish と drift.js の pickupAt が すぐ ためた物へ・上の欄が いっぱいの物は ほらない〔氷づけの なかまは 助ける・釣り大会は つる〕）・タップの行き先 onTapWorld（桟橋→沖づり ofish〔沖づりの竿〕・行商の舟→こうかん・塩田→ようす・なかま→札・テーブル→食べる・工事→材料を運んでトントン・工房→そばで働く〔材料が なくなるまで〕・あそび場→あそぶ）
- drift.js：漂流 spawnDrift（形 shape も・くっつくのは まん中から 歩いて 行ける マスの となりだけ＝way.js の reachNow）/updDrift（灯台〔drift〕が あると 間が TUNE.lightDrift 倍）・氷のかたまり ice と 流木 log は くっつくと ほれる物に（なかまの ほり係も ほる・生えなおさない）・ひろう pickupAt（リーダーは ためた物へ すぐ・宝箱は visits.js の openChest）・はじめての なかま firstFriend（木のピッケル t_pick で FIRST を driftQ の 先頭へ・G.unlock の f1・場面では 来ない）・ついたら カメラを リーダーと なかまの まん中へ すーっと（look）
- hud.js：0.5秒ごとの 書きかえは 同じなら 書かない（tx・sw・12/14）。島を タップしたら もちものと くわしくを とじる closePops（main.js の onTap・ひらいていたら その タップは とじるだけ・12/14（6））。はじめの ヒント startTip（木 → ピッケル →「こおった なかまを ほろう」。なかまが いたら ヒントは出さない・できごとの知らせだけ・12/14）・上の表示（上の帯は いつも 1行：左に なかま #crewBtn・まん中に Lv の輪・島の段階の名前 #pStg と にぎわいの棒 #pFill・右に ⚙ #setBtn〔12/14 しょーくん〕。下は 作る・もちもの #bagBtn・建てる〔同じ 大きさの 角丸の 板〕。もちもの #bag は タップで 下の ボタンの 上に ひらく／とじる〔手に入れた物 ぜんぶ・テーブルの料理・1つの 上限〕・ボタンの てんは なし（12/15 しょーくん「基本 いつも ついちゃうから 消して」）。リーダーが 手に入れた物は 絵が もちもの〔ひらいていれば その物〕へ とぶ flyBar・ぽよん bump・いっぱい fullHint。Lv の輪を タップで くわしく #more＝にぎわいの棒・島の名前・なかま・おうち・作った料理〔日と時こくは 出さない〕。8秒で とじる。前の G.bar〔えらんで 出す〕は 使わない）・下の ボタン #dock（作る craftBtn＝その場で 作業台の札・もちもの・建てる。札が ひらいている間は CSS で かくす）・なかま crewBtn＝一覧 #crew〔openCrew/drawCrew・タップで その子へ カメラ＋札〕・0.5秒ごとに書きかえ（updPanel の中）・ヒント hint（ひとりぐらしの間と、なかまが来てから 札を ひらくか40秒まで・いっぱいの知らせ）・なかまの札 openPanel/drawPanel
- sound.js：音のつなぎ。できごとの音 sfx(名前, 場所, 大きさ)（画面の外は小さく）・jingle・時こくで BGM updSound（毎こま）・ボタンのピッ・オンオフ（localStorage の penguin-island-sound・セーブとはべつ）
- whale.js：D の できごと。クジラ whaleIn/whaleOut/updWhale（陸の 北の 2マス先を 西から東へ・TUNE.whaleSec 秒・しおふき・おきている子は play 'whale' で ながめる〔life.js・にぎわい TUNE.whaleNigi〕）・大漁の日（つり穴で 魚が はねる。つれる数は jobs.js の catchFish・しかけ網は logistics.js で TUNE.bigCatch 倍）・場面用 whaleAt/whaleShow
- yuge.js：E の おんせん。温泉に つかる updBath（ぴょんと入る → つかる〔slots 6つ〕→ 出る）・あそびを やめる endPlay（温泉・ベンチ・歩けない所〔すべり台の上・海〕なら もとの マスへ）・湯気 updYuge（おんせんの steamAt・湯の わき口）
- traveler.js：E の 旅のペンギン（8〜17時）。岸から ぴょんと 上がる（リーダーから 行ける岸）→ 建物を 見てまわる（おんせんは つかる）・タップ tapTraveler で あいさつ → 17時に おうちが 空いていて なかまが TUNE.travelCap より 少なければ すむ（mkHelper）・だめなら 海へ。セーブしない
- contest.js：E の 釣り大会（9〜15時）。なかまは その間だけ つり係（もとは h.cRole・セーブは もとの係）・つった数 contestCatch（大きな魚 2）・おわりに 優勝 → メダル（次の朝 contestDawn で はずす）・にぎわい TUNE.contestNigi・はじめての 優勝で トロフィー（r_trophy）。大会中は 魚が いっぱいでも つる
- dust.js：E の ダイヤモンドダスト（6〜9時半）。水色の 星の つぶ（Points 1つ・TUNE.dustN）・空が 少し 明るい。氷が TUNE.dustIce 倍 ほりやすい（jobs.js の hitIce）
- plant.js：苗木（木を切ると ときどき sapDrop・TUNE.sapChance・段階 TUNE.sapStage から）・植えた苗木は b.day から TUNE.sapDays 日の 夜明けに 雪の木 growSaplings（G.planted に入れて セーブ・開いたら plantedField で 夜明けに 生えなおす）・芽の 大きさ sproutSize
- visits.js：C の できごと。岸の 3マスの海 shoreSpot（アザラシも）・行商の舟 boatIn/boatOut/tapBoat と こうかん makeTrade（G.trade）/tradeCards/doTrade・宝箱 openChest/treasurePlan・流れ星 #star（DOM・transform で 流す・タップで G.evGot）・ためた物へ gain・まわる 舵
- settings.js：せっていの札（上のカードの ⚙）。音のオンオフ（BGM と効果音いっしょ）・下に音のクレジット（行は JS で .srow を足す）。「最初から」：⚙ → 最初から → たしかめ（何日め・なかま・建てた物が きえる）→ ゲージが いっぱいになるまで ながおし（TUNE.resetHold 秒）で resetGame。押しただけ・はなす・指がはずれると やめる。まわりを さわると とじる・建てるモードと なかまの札は とじる
- meisho.js：F の 名所と 終わりなし。氷の大すべり台 goBigSlide/updBigSlide（のぼる → 上を歩く → ながく すべる・4秒）〔音と しぶきは 前の こまの 位置 h.bsK から 境を こえたかで 出す〕・時計塔の はりと かね（6・12・18時）と 工房の 早さ clockK（works.js）・星見台の 望遠鏡と 流れ星の 出やすさ starK（events.js）・夜明けの fDawn（ゆきまつりの島から TUNE.rndLandDays 日ごとに 小さな土地・TUNE.rndLandMax まで）updMeisho
- matsuri.js：F の 雪まつり（16〜20時半）。なかまは やぐらで おどる（life.js の lifeThink から matsuriThink・1回ごとの にぎわいは なし）・たいこ・18時から 花火（stage.js の rocket）・おわりに TUNE.matsuriNigi
- rndland.js：F の 小さな土地。キー 'r:<種>' から いつも同じ 形・中身・色（氷・浜・森・岩・まぜ）。待ち列へ 入れるのは queueRnd だけ（くっついた・ながれている・まっている を 数えて TUNE.rndLandMax まで・名所が できたとき〔stage.js〕と 夜明け〔meisho.js の fDawn〕）。セーブは G.lands の k のまま。海が ふさがっていたら lands.js が ほかの岸を ためし、だめなら すてる
- sit.js：ベンチで ひとやすみ（あそび 'sit'・life.js の updPlay から）。前の マスから ぴょんと すわる（模型の userData.slots 2つ・高さ seatY）→ TUNE.sitSec 秒 → おりる。空いていなければ すぐ おわる。やめるときは yuge.js の endPlay が もとの マスへ
- scenes-f.js：場面（F）yagurabuild（やぐらの工事）・matsuri（雪まつりの夕方）・yukimatsuri（ゆきまつりの島・氷河のかけら）・meisho（名所4つ・全体）・bigslide・stars・clock・rndland（小さな土地8つ・全体）・gallerym（F の 模型）・z_<種類>（1つを 近くで）
- scenes-m.js：しぐさ・表情・交流の 場面 kosei・kosei2（12/15 なかまの 個性 9人・2は 表情つき＝まゆげが ついていく）・wear・wear2・wear3（きせかえを 9こずつ 9人に）・wearui（きせかえの 札）・faces・faces2（表情を 9つずつ）・acts・acts2・acts3・acts4（しぐさを くりかえす）・friends・friends2（ふたりの 交流 4組）・huddle（夜の おしくら まんじゅう）・objs（物に むけた しぐさ・6つの かざり）
- scenes-k.js：かざりの場面 galleryf（新しい かざり・昼）・galleryfn（夜・ランタンの色）・bench（ベンチに すわる）・buildf（建てるモードの かざりタブ）
- scenes-e.js：場面（E）onsenbuild（おんせんの工事）・yuge（ゆげの里・温泉の岩場・温室）・yugenight・bath（温泉に つかる）・yu（湯を くむ）・greenhouse・traveler・contest・dust・gallerye（E の 模型）。scenes.js の put・stand・still・town・landNow・village を使う
- scenes.js：場面（D）shops（製材台・燻製小屋）・market（市場の工事）・town（にぎわい町・森の土地・苗木）・forest（ベリーつみ）・plant・whale・bigcatch・galleryd（D の模型）。landNow は すぐ くっつける。場面（C）light（灯台の工事）・harbor（さかなの港）・beam（灯台の夜）・peddler・trade・star・treasure・pierbuild・gallery（C の模型の 見本）。場面 start・drift・friend・cook・rescue・village・evening・night・build・craft・work（石切り台と しょくにん係）・big（大工事の とちゅう）・fest（できた夜の お祝い）・rock（岩の土地）・storm・aurora・seals（?scene=・start と craft のほかは 道具ぜんぶ・調理台〔作業台の左〕とテーブル〔右〕あり・はじめのヒントは おわり）
- save.js：きせかえ（12/15）は なかまの h[].w と リーダーの pw（{ head, neck, eye }・手に入れていない物は 着ない）・氷の4つめ ORE（0 氷・1 いし・2 木・3 貝・4 海そう・5 ベリー・6 湯・7 あおい氷）・なかまの係は 釣り大会の間も もとの係（h.cRole）・建物の8つめ＝苗木を 植えた日・g.ate（いろいろ食べる）・g.planted（植えて 木に なった所）・桟橋の P は land に入れない（建物から つくりなおす）・行商の こうかん g.trade。セーブ（localStorage のキー penguin-island-save・形の版 v2＝広い海）。版1は fromV1 で マスを ずらして読む（MAP.oldPad・大きさが合わない版1は 使わない）。上の帯の えらび g.bar。いまの島をまとめる snapshot・入れる saveGame（TUNE.saveEvery 秒ごと・とじる／うしろに回すとき・大事なこと〔建てる・できた・こわす・移す・Lv・なかま・係〕のあとは ctx.saveSoon() でつぎのこま）・開いたら続きから loadGame・最初から resetGame。場面（?scene=）のときは読まない・書かない。運んでいる物・すべり台・しかけ網・なべの中は、ためた物とテーブルの料理にまとめる。とちゅうの流氷は driftQ の先頭へ。地図の大きさ（W・H）を また変えるときは、版を上げて ずらして読む直しを足す。工事中の建物は7つめに トントンの進み t。島の段階 g.stage・くっついた土地 g.lands・できごと g.ev（{id,day}）/evPrev/evLast/evGot（ないセーブは 段階1）。かたづけた かざりは g.decoCut。氷の4つめは 1 いし・2 木。g.craftV がない前のセーブは つりざおと木のピッケル（いしがあれば石のピッケルも）あり・木はそのまま。craftV 2 より前は 調理台とテーブルを もとの場所（作業台の左右）に できている物として置く。よける shelveSave（キー＋-bad・開き直すと「セーブが よめなかった」の知らせ）・止める stopSave。セーブできないときは 1回だけ知らせる。なかまの 性格と 見た目は h[].pe・h[].lk（12/15・ないときは persona.js の keepOfName）
- style.css：画面の見た目「氷」（12/12）・形は 丸み（12/14 しょーくんの イメージ画：板は 角丸 18px・帯と ボタンは まるい・下の 小さい ボタンは .rnd の 円）・色は 半とうめいの白い氷・黒い字・左上に切り口の光（.glass・.sheet）。色は #app の変数（--txt・--pT/--pB・--pa など）・#app.nite は夜の板。キラッは .glint（::after の細い光のすじ＋::before の星・transform だけ・--gx は板のはば）。お知らせ #toast と ヒントは 角丸 8px の 帯（12/14 しょーくん「B」・ボタンと 見分ける）。上の帯は いつも 1行（なかま・.pinfo・⚙ は #hud .rnd）。もちものの 札 #bag（.bitems／.bi）は 下の ボタンの 上・ひらいている 間は ヒントを かくす。もちものの 絵は 白い ふちどりの かげ。とぶ絵 .fly。だいじな知らせ（.warn）は氷にだいだいの線。backdrop-filter は使わない。下の ボタンは #dock（作る・もちもの・建てる・ぜんぶ 同じ 大きさの 角丸の 板 #dock .rnd〔80×56・文字と てんが 入る〕・新しい 建物は 青い てん .nb）。#mood は画面のあたたかい光。#wx は できごとの空（.storm 白い もやと雪の層・.aurora 上の光の帯。transform だけ）。カメラの下の余白は #dockSpace の高さ（main.js の layout）

## game/data/（中身を足すのはここだけ）
- tune.js：数字の表 TUNE と調整パネルの行 TUNE_UI（なかまの おっとり：helperWalk 1.6・しぐさの テンポ helperTempo .8〔penguins.js の animEnt で なかまの 時計 e.clk を ゆっくり・しぐさの 長さは かわらない〕・12/15／きまぐれ：whimChance・whimCrew・whimMax・whimLinger・物 objR・leaderObj／しぐさ：リーダーの ぼんやり leaderIdle・まね copyChance／F：雪まつり matsuriNigi・星見台 starObs・時計塔 clockWork・小さな土地 rndLandDays/rndLandMax・ベンチ sitSec／E：温泉 bathSec・ダイヤモンドダスト dustIce/dustN・旅のペンギン travelCap・釣り大会 contestNigi／大工事 bigKeep・bigBuild・お祝い festSec・ふぶき stormWalk・オーロラ skyNigi・アザラシ sealFish・土地 landSec・灯台 lightDrift・沖づり oFishTime・塩田 sunFrom/sunTo・流れ星 starEvery/starSec・市場 marketTrade・苗木 sapChance/sapStage/sapDays・クジラ whaleSec/whaleNigi・大漁 bigCatch・いろいろ食べる varietyN/varietyBonus/sameMax）
- tools.js：作業台の道具 TOOLS（つりざお→木のピッケル→石のピッケル→おの→沖づりの竿〔桟橋の あと〕・たも網〔段階3〕・おけ〔段階5・湯を くむ〕・need／after／stage）・ほれる物の かたさ HP・道具が ないときの名前 NEED と かたさ POWER（木 4・氷 3・いし 5 を 1回でどれだけ へらすか。0 は ほれない）
- maps.js：島の地図（文字の意味は上に書いてある・まん中に作業台 W だけ。K・T を書けば はじめから ある）・海ぜんぶの大きさ size [64, 64]・版1の まわりの海 oldPad 5・startHelpers（0＝ひとりぐらしではじまる）・島のかざり deco（tree 雪の木・pillar 氷の柱）
- items.js：アイテム（さかな・こおり・いし・もくざい・石レンガ・貝・海そう・しお・干物・大きな魚・板・燻製・ベリー・苗木・湯・やさい・あおい氷 glacier。形 look・なべの色 mix・上の帯 bar・絵 icon）・係（つり・りょうり・ほり・はこび・しょくにん〔shop：工房が できてから〕）・名前・blankStock
- recipes.js：料理（ゆげの ごちそう〔大きな魚・やさい・ベリー・かまど〕・やさいスープ〔やさい・湯〕・大魚のステーキ〔かまど〕・燻製の盛り合わせ・ベリーのかき氷・干物定食・貝のスープ・海そうサラダ・やき魚・さしみ・上から順・auto・oven・なべの色 soup）と 皿の形 PLATE・DISHES
- buildings.js：建てる物（大きさ・材料・Lv・おうち・倉庫・あそび場・すべり台・道・工房 work・大工事 big・タブ cat…）と タブ CATS。大工事：たき火の広場 campfire（3×3・もくざい30・こおり20・さかな10・Lv4）・見はりの灯台 lighthouse（3×3・いし30・石レンガ12・もくざい20・段階2）。段階2から 塩田（shore）・干し台・桟橋（on 'sea'・pier）。めずらしい かざり（secret・need 'r_〇〇'）浮き玉・いかり・舵の かざり・星の石。段階3から 製材台 sawmill（2×1）・燻製小屋 smokehut・大工事 みなとの市場 market（3×3・板20・干物10・石レンガ20・Lv6・trade）。段階4から 苗木 sapling（need 'sapling'・plant）・大工事 ゆげの おんせん onsen（3×3・石レンガ30・板20・しお15・Lv7・play 'bath'・bath）。段階5から 温室 greenhouse（2×2・need 'yu'・work 'green'）。トロフィー trophy（secret・r_trophy＝釣り大会）。F：雪まつりの やぐら yagura（大工事・板30・燻製10・ベリー20・Lv8・島に ランタン lanterns 5つ〔type が lantern で はじまる物〕）・名所 meisho（big 6・1つずつ）氷の大すべり台 bigslide・星見台 observatory（stars）・雪像の庭 garden（あそび admire）・時計塔 clocktower（clock）。かざり：木の さく fence・色つきの ランタン lantern_r/b/g（段階5）・はた flag・石だたみ paving（road）・ベンチ bench（play 'sit'）・花だん flowerbed（after 'greenhouse'）・ゆきだるま snowman_hat/snowman_big・こおりの ぞう icestatue（あおい氷・段階6）
- stages.js：島の段階 STAGES（ひとりぐらし・こおりの村・さかなの港・にぎわい町・ゆげの里・ゆきまつりの島〔ここから 終わりなし〕・その段階で 流れてくる土地）と 大きな土地 LANDS（岩の土地 rock 東・貝の浜 beach 西・森の土地 forest 北〔t 雪の木・b ベリー〕・温泉の岩場 onsen 南〔h 湯の わき口〕・氷河のかけら glacier 東〔g あおい氷〕。くっつく岸 side・形 rows・色 col）
- events.js：できごと EVENTS（雪まつり〔段階6〕・ふぶき・オーロラ・アザラシ・流れ星〔段階2〕・宝の流氷〔段階2〕・行商〔段階3〕・クジラ〔段階3〕・大漁の日〔段階3〕・ダイヤモンドダスト〔段階4〕・旅のペンギン〔段階4〕・釣り大会〔段階5〕。段階・日・重さ・時こく from〜to・お知らせ）と くじ EVT（first・gap・chance）
- works.js：工房の表 WORKS（in・out・time・こなの色・音・auto・sun・smoke）。石切り台 cutter（いし2 → 石レンガ1）・塩田 salt（ひるに 22秒で しお1）・干し台 dry（さかな1＋しお1 → 干物1）・製材台 saw（もくざい2 → 板1）・燻製小屋 smoke（さかな1＋もくざい1 → 燻製1）・温室 green（湯1 → やさい1・ベリー1・auto・いつも・湯気）
- trade.js：行商の こうかん OFFERS（give・get）・1回の数 TRADE_N・めずらしい かざり RARE と その値 RARE_PRICE・宝箱の 中身 TREASURE
- drift.js：時間でくる材料の流氷 PLANS（本島が 生えなおさないので 氷と木は ここから・1まいに 5〜6こ）・Lv のごほうびの流氷 BY_LV（仲間は ここと はじめての なかま FIRST だけ・Lv2 は なかま なし・Lv5 は大きな新しい土地）・流氷の形 SHAPES・ひろうとどうなるか CARGO（node：くっつくと ほれる物）
- talk.js：ペンギンの ひとことの 表 TALK（あいさつ thaw/thanks/hello/welcome・wave・ひとりごと morning/night/idle/ice/fish/cook/craft/carry/build/play/storm/rest・ねごと sleep・2人 pair/pairDay/pairMorning/pairNight/pairStorm〔[言う, こたえる]〕）。ふやすときは 行に 足すだけ
- acts.js：しぐさの 表 ACTS（ひとり 65こ くらい〔12/14（6）行進・いないいないばあ・雪玉・ひこうき・スクワット・けんけんぱ・ばたんきゅ〜 など 25 足した〕・物に むける 形〔knock・warm・lookup・push・polish・hug・lick・leanon・toss・tend・rattle・dip・helm〕：のび・きょろきょろ・くしゃみ・けづくろい・おしり ふりふり・くるくる・ごろん・かんがえて ひらめく・つるっ・しゃっくり…／ふたり用：ハイタッチ・すりすり・じゃんけん・よしよし・こつん・わっ！・おしくら まんじゅう）。sec・x 表情・pose(t, e, dt)・at できごと・end。なかまの SOLO（おもさ）・寒いとき COLD・しごとの あと AFTER・ついたとき QUICK・まんぷく FULL・リーダー LEAD
- social.js：交流の 表 SOCIAL（12/14（6）雪がっせん・まねっこ・くすぐる・いないいないばあ・じまん・けんかと なかなおり・あくびが うつる・ぎゅー・なぞなぞ・たいそう・星を かぞえる〔夜〕・おはよう〔朝〕・おやすみ〔夜〕／みんなで 朝の たいそう・がっしょう・雪がっせん・行進ごっこ を 足した・morn 朝だけ・nite 夜だけ・act の ならびから 1つ・'same' で まね・ハイタッチ・おじぎ・すりすり・ないしょ話・じゃんけん・にらめっこ・せいくらべ・おすそわけ・こつん・わっ！・ダンス・海を ながめる・ほめる・うたう・おしゃべり・おいかけっこ・いっしょに おひるね・なぐさめる／みんなで：おしくら まんじゅう〔夜と朝〕・おどりの わ・えい えい おー）。w おもさ・lead リーダーも・sec・steps [秒, だれ, すること]
- objacts.js：物に むけた しぐさの 表 OBJ（建物の 種類・tree・ice・stone・berry・shore・bench ごとに いくつか：w・if(G)・away・sec・steps [秒, { act・x・w・s・e・f・hop・o 物の はんのう }]）・同じ 表に まとめる ALIAS（ゆきだるま3つ・ランタン4つ・あおい氷）。ふやすときは 行を 足すだけ
- wear.js：きせかえの 表 WEAR（12/15・形 63＝頭26・首19・目もと18＋色ちがい 63＝126。id・slot・name・desc・c〔その物の 色〕・dye〔そめられる 色〕・cost＋lv／stage〔作業台〕か from〔できごと〕・box〔箱。色の 0／1／2 は c の そのまま／こい／うすい〕・top〔高い ぼうしの 荷物の 高さ〕）・そめる 色と 材料 DYES（しろ こおり・くろ いし・ちゃいろ もくざい・あお さかな・あか ベリー・ピンク 貝・みどり 海そう・きいろ しお）・tone・SLOTS・FROM・WEAR_N。ふやすときは 行を 足すだけ
- emotes.js：しぐさの 絵 EMOTES（note ♪・spark キラッ・heart・sweat あせ・lines びっくり・ques ？・idea ひらめき・dots …・puff ぷんぷん・swirl くらくら・stars いてて・flower ほわ〜。コードの SVG と 動き o）・ひとりごと → 絵 EMO_OF
- persona.js：なかまの 個性の 表（12/15）。見た目 BODY（体の色 10）・BELLY（2）・BEAK（くちばしと足 3）・CHEEK（ほっぺ 3）・EYES（目 6：まんまる・たれ目・つり目・ねむそう・きらきら・つぶら）・BROWS（まゆげ 6：なし・ふつう・ふと眉・こまり眉・つり眉・まろ眉）と lookCols（lk＝[体, 目, まゆげ, くちばし, ほっぺ, おなか] → 色と 形・まゆげは 体が こいと しろ）。性格 PERSONA 6（のんびり屋・げんきっ子・くいしんぼう・しっかり者・はずかしがり屋・おちゃめ：にあう 目と まゆげ・solo と social の おもさ・whim・talk〔data/talk.js と 同じ 種類〕・pair）。personaOf(e)。ふやすときは 行に 足すだけ
- levels.js：にぎわいの Lv の線 LV
- colors.js：色（雪・海・木 pine・氷の柱 ice2/iceHi・あかりの光 glow）
- sfx.js：音のまぜかた（大きさ・間 gap・高さのゆれ・画面の外の far・コードの音 tone）
- sounds.js：音の名前 → ファイル・ループの秒（tools/snd_pack.py が作る・手で直さない）

## game/models/（模型。絵はコードだけ）
- penguin.js：ペンギン（peng(kind, lk)：なかまは lk で 体の色・おなか・くちばしと足・ほっぺ・目の形〔P.eyeT〕・まゆげ P.brows〔P.browT〕・12/15・持つ 道具の 形は 下の TOOLM・toolModel〔modelicon.js も 使う〕・頭・目・くちばしが動く・表情の 部品 P.eyeBox/smile/hearts/tears/cheeks/jaw は face.js が 動かす）・きせかえ P.wear（head・eye は 頭の中・neck は 体の中）と setWear（そめた色で 0／1／2 の 色を きめる・頭を 着ると 係の ぼうしを かくす・首を 着ると リーダーの 赤い マフラー P.scarf を かくす）・帽子と道具（つるはし・つりざお・沖づりの竿 orod・たも網 tamo・おけ oke・おたま・かなづち）
- items.js：持つ物と料理 item（形は data の表）・氷のブロック・いしの岩・ひび・貝の山 shellNode・海そうの山 kelpNode
- cargo.js：漂流の荷物（宝箱 treasure も）
- stalls.js：岩・つり穴・作業台 bench・調理台（屋根なし・ふたのない なべ・具 mixChunks）・テーブル
- buildings.js：建てる物（イグルー 2×2 の入口つき・倉庫・しかけ網・すべり台・ゆきだるま・かまど・石切り台・道）・工事のわく siteModel・置く前の見本 ghostModel
- decor.js：島のかざり decorModel（雪の木〔ほれる物にも使う〕・氷の柱）
- critters.js：アザラシ sealModel・アザラシの流氷 sealFloe・つもった雪 snowPile・行商の舟 boatModel（商人は userData.who）
- town.js：D の模型 TOWN（みなとの市場 market〔stages＝石だたみ・屋台・しまの屋根〕・製材台 sawmill〔丸のこ userData.saw〕・燻製小屋 smokehut〔userData.chimney〕・苗木 sapling〔userData.sprout〕）・ベリーの しげみ berryNode・クジラ whaleModel（body・tail・spout）
- meisho.js：F の模型 MEISHO（やぐら yagura〔たいこ userData.drum・ちょうちんは いしの岩の 光る石と 同じ材料〕・大すべり台 bigslide・星見台 observatory〔望遠鏡 userData.scope〕・雪像の庭 garden・時計塔 clocktower〔はり userData.hands〕）・あおい氷 glacierNode
- kazari.js：かざりの模型 KAZARI（ランタン〔色つき lantern_r/b/g も・光の輪の色は glowBox の userData.halo〕・ベンチ bench〔userData.slots・seatY〕・はた flag〔布 userData.flag〕・木の さく fence・石だたみ paving・ゆきだるま snowman_hat/snowman_big・こおりの ぞう icestatue・花だん flowerbed）
- onsen.js：E の模型 ONSEN（ゆげの おんせん onsen〔stages・つかる所 userData.slots・湯気 steamAt〕・温室 greenhouse〔芽 userData.crop・えんとつ chimney・ガラスは とうめいの材料 1つ〕・トロフィー trophy）・湯の わき口 yuNode・旅のペンギンの 荷物 travelerGear・優勝の メダル medal
- harbor.js：C の建物 HARBOR（灯台 lighthouse〔stages・光の帯 userData.beam〕・塩田 saltpan〔しお userData.salt〕・干し台・桟橋〔前が 沖〕・浮き玉・いかり・舵〔userData.spin〕・星の石）
- glow.js：夜に光る箱 glowBox（buildings.js・harbor.js）
- buildings.js の campfire：たき火の広場（userData.stages＝土台・骨組み・完成の3つ）

## 確かめ
- tools/shot.py：場面をスマホの大きさで撮って1枚に（tools/out/shots.png・エラーも出す）。例 `python3 tools/shot.py village night build`。iPad は `--size 820x1180`（たて）・`--size 1180x820`（よこ）。撮る前に 押す `--click '#bagBtn'`
- tools/perf.py：重さをはかる（起動の秒・描く回数・三角・1こまの計算・出口の大きさ）。例 `python3 tools/perf.py village night`
- tools/bgm/make_bgm.py：BGM とジングルを コードで作る（楽譜 → FluidSynth・FluidR3_GM → tools/out/snd/）→ tools/snd_pack.py：印をつけて assets/snd/ と sounds.js（`--listen` で tools/out/listen/ に聞く用）。docs/SOUNDS.md
- tools/slim-three.mjs：three.js を縮める（`cd tools && npm i && node slim-three.mjs`）。新しい T.〇〇 を使ったら走らせる
- tools/savecheck.py：場面をセーブ → 開き直して、中身のちがいとスクショ2枚（tools/out/save.png）。例 `python3 tools/savecheck.py night`。セーブの形を変えたら必ず
- tools/monkey.py：連打のためし（iPad Air の大きさで ボタン・タップ・ドラッグ・ピンチ・切れた指を でたらめに。なかばで WebGL を消して戻す）。例 `python3 tools/monkey.py 40`・`--size 1180x820 --scene start`
- ?dev=1 のとき：window.__saveNow()（場面でもセーブ）・window.__snap()（セーブの中身）・調整パネルの「最初から」

## 軽さの記録（tools/perf.py・村／夜／はじめ）
- 12/10 前：出口 2,255KB・描く回数 590／451／191
- 12/10 あと：出口 705KB（three.js 2.1MB → 530KB）・描く回数 22／21／11（箱を材料ごとにまとめ描き）・見た目は同じ
- 12/11 音：出口 722KB → 739KB（js）・ほかに音 690KB（最初のタッチのあとに読む）

- 12/14 しぐさ・表情・交流：出口 1076KB・描く回数 村25（前と 同じ・新しい 箱は まとめ描きに 入る）・計算 0.4〜0.5ms/こま
- 12/14（6）物に むけた しぐさ・しぐさ／交流を ふやした：出口 1115KB・描く回数 村25・夜25・名所4つ57（前と 同じ）・計算 0.4〜0.9ms/こま
- 12/15 きせかえ 63＋色ちがい：出口 1166KB・描く回数 村25（前と 同じ）
- 12/15 きせかえ・おっとり：出口 1140KB・描く回数 村25（前と 同じ・きせかえの 箱も まとめ描き）・きせかえ ぜんぶ 21・計算 0.3〜0.7ms/こま
- 12/14（7）軽くする：1こまの CPU（動き＋sync＋render・この PC）村 2.37 → 1.36ms・名所4つ 3.99 → 1.93ms・小さな土地8つ 4.87 → 2.55ms（render の 中の 行列の 計算を なくし、まとめた 箱を 描く カメラから 外した）。動かない 物の 行列は GPU に 送らない。描くのは 60こま まで・重い 端末は 画の こまかさを 下げる。描く回数・見た目は 前と 同じ・出口 1119KB

## そのほか
- App Store（ios-kobo の app.json）：game.extra は engine・game・assets・"origin": "scheme"（file:// ではモジュールが止まる）・zoom none・safeArea ignore・たて。iPad は横にもなる（1180×820・1024×768 も見る）
- lab/penguin-lab.html：引っ越す前の見本（1ファイル・CDN の three.js r158）。参考だけ
- 12/12 広い地図（64×64）と工房：出口 796KB・描く回数 31／31／11（村／夜／はじめ）・計算 0.1〜0.2ms/こま
- 12/12 島を深くする B：出口 832KB・描く回数 31／31／11（村／夜／はじめ）・ふぶき39・岩の土地24・計算 0.2〜0.4ms/こま
- 12/12 島を深くする C：出口 878KB・描く回数 31／31（村／夜）・港40・灯台の夜45・計算 0.2〜0.4ms/こま
- 12/12 島を深くする D：出口 909KB・描く回数 31／31（村／夜）・港40・市場の工事58・クジラ59・にぎわい町67（森・市場・工房ぜんぶ・けむりの つぶも）・計算 0.1〜0.4ms/こま
- 12/12 光の輪を 1つに まとめた（Sprite 1こ 1回 → ぜんぶで 1回）：にぎわい町 67→46・市場の工事 58→41・クジラ 59→41・村 31→25。three.js 540→532KB（Sprite を 使わなくなった）
- 12/12 島を深くする E：出口 936KB・描く回数 村25・にぎわい町46・ゆげの里42・ゆげの里の夜46・温泉39・ダイヤモンドダスト26・計算 0.3〜0.5ms/こま
- 12/12 島を深くする F：出口 983KB・描く回数 村25・ゆきまつりの島40・名所4つ〔全体〕57・小さな土地8つ〔全体〕54（くっついた土地の 地面を 1つの まとめ描きに）・計算 0.2〜0.3ms/こま
- 12/13 デバッグ（道・すべり台・かさなり）：出口 991KB・描く回数 村25・ゆきまつりの島40・計算 0.2〜0.4ms/こま・wayNot 1回 0.1〜0.2ms
- 12/13 本島は 生えなおさない：出口 993KB・描く回数 村25・ゆきまつりの島40・名所4つ57（場面は 前と 同じ）
- 描く回数が ふえるのは：夜に光る箱 glowBox（1こ 1回）・材料の追加 o が ちがう箱（とうめい など・影を落とすかで 2回）・Points・ふつうの Mesh。色は ふえない（まとめ描きは 色を 1こずつ 持つ）
- 12/11 雰囲気：出口 760KB（three.js に Points・Sprite など +9KB）・描く回数 31／30（光の輪・キラキラ・つぶ）・計算 0.1〜0.2ms/こま
