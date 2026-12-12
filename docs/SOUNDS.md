# 音の一覧（penguin-island）

音は assets/snd/<名前>.<中身の印>.mp3（最初の タッチの あとに 読む・読めなくても ゲームは 止まらない）。名前 → ファイルの表は game/data/sounds.js（自動）、大きさ・間は game/data/sfx.js、全体の大きさと曲の切りかえの時こくは game/data/tune.js（bgmVol・sfxVol・bgmFade・bgmEve・bgmMorn）。

## 作り方
1. 曲：tools/bgm/make_bgm.py に楽譜を書く → `python3 tools/bgm/make_bgm.py`（tools/out/snd/ に mp3）
   - MIDI → FluidSynth と FluidR3_GM → ループの曲は 2回まわした2回目を切り出す（くり返しても つながる）・モノラル 64kbps
   - 準備：`apt-get install -y fluidsynth fluid-soundfont-gm` ／ `pip install --break-system-packages midiutil`
2. 効果音：tools/snd_pack.py の PICKS（名前 → koe-irai の sfx の id）を 直す
3. `python3 tools/snd_pack.py --listen`：印をつけて assets/snd/ へ・sounds.js を作る・tools/out/listen/ に 聞く用（koe-irai は tools/out/koe-irai に 取ってくる。`--koe <フォルダ>` でも）
- Claude は 耳で聞けない。しょーくんが 聞いて 直す

## 曲とジングル（C・コードで作った曲）
| 名前 | どこで鳴る | 中身 | 出どころ・ライセンス |
| --- | --- | --- | --- |
| day | BGM 朝〜昼（5:30〜17:30・ループ 38.4秒） | ト長調・100BPM・マリンバ・チェレスタ・ピチカート・ベース・オルゴール・シェイカー | C・コードで作った曲（make_bgm.py）・楽器の音 FluidR3_GM（MIT） |
| night | BGM 夕方〜夜（17:30〜5:30・ループ 34.3秒） | ヘ長調・84BPM・3拍子・オルゴール・ハープ・ストリングス・ビブラフォン | 同上 |
| friend | ジングル：なかまが来た（氷から 助けた） | ト長調・オルゴールとマリンバ | 同上 |
| lvup | ジングル：にぎわい Lv が 上がった | ハ長調・シロフォンとマリンバ・グロッケン | 同上 |

## 効果音（koe-irai の sfx・どれも CC0）
| 名前 | どこで鳴る | 出どころ |
| --- | --- | --- |
| ice | 氷を ほる（カツン） | koe-irai・sfx:kenney/interface/glass_002（Kenney Interface Sounds・CC0） |
| rock | 岩を ほる | koe-irai・sfx:wyzowl/impacts/impact-light-hard（Wyzowl SFX Kit・CC0） |
| break | 氷・岩が こわれた | koe-irai・sfx:wyzowl/appear-and-vanish/appear-burst（Wyzowl・CC0） |
| fish | 魚が 釣れた（ぽちゃ） | koe-irai・sfx:wyzowl/everyday-props/props-splash（Wyzowl・CC0） |
| hammer | トントン（工事・なかまも） | koe-irai・sfx:wyzowl/impacts/impact-light-firm（Wyzowl・CC0） |
| place | 建物を 置く・移す | koe-irai・sfx:wyzowl/impacts/impact-heavy-soft（Wyzowl・CC0） |
| remove | 建物を かたづける | koe-irai・sfx:wyzowl/pops/pop-medium-out（Wyzowl・CC0） |
| done | 建物が できあがった | koe-irai・sfx:wyzowl/notifications/notification-success-sparkle（Wyzowl・CC0） |
| pickup | 漂流物を ひろう | koe-irai・sfx:wyzowl/pops/pop-medium-in（Wyzowl・CC0） |
| dish | 料理が できた | koe-irai・sfx:wyzowl/notifications/notification-success-warm（Wyzowl・CC0） |
| eat | 食べる | koe-irai・sfx:wyzowl/pops/pop-medium-bubble（Wyzowl・CC0） |
| toast | お知らせ（ジングルの あと6秒は 鳴らさない） | koe-irai・sfx:wyzowl/notifications/notification-message-in-soft（Wyzowl・CC0） |
| tap | 画面の ボタン（ピッ） | C・コードの音（engine/audio.js の tone） |
| tapWorld | 島を タップ（ポッ・ごく小さく） | C・コードの音 |
| saw・berry・plant・spout | 製材台（ギコ）・ベリーを つむ（ぷちっ）・苗木（ぽこっ）・クジラの しおふき（ぶしゅー）（D） | C・コードの音 |
| yu・bath・dust・whistle | 湯を くむ（ちゃぷ）・温泉に つかる（ちゃぽん）・ダイヤモンドダスト（きらん）・釣り大会の はじまり（ピーッ）（E） | C・コードの音 |

- 足音は 入れていない（回数が 多すぎる）。なかまの音は 0.6 倍・画面の外は はなれるほど 小さく・同じ音は sfx.js の gap 秒 あける・一度に 12 まで
- CC BY の音は 使っていない（Oculus は なし）

## クレジット（せっていの札の下）
```
楽器の音：FluidR3_GM（Frank Wen・MIT ライセンス）／効果音：Kenney・Wyzowl（CC0）
```
