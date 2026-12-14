// ペンギンの しぐさの 表（12/14 しょーくん「ペンギンの 仕草・一生 見ていても 飽きない」）。game/acts.js が 動かす
// sec：長さ  x：[表情, 秒]（game/face.js）  pose(t, e, dt)：その こまの 形（penguins.js の animEnt の 数を 上書き）
//   ax/az：右の つばさ（ax まえ・az よこに 上げる）  alx/al：左の つばさ  lx：体の まえかがみ  py：体の 高さ  hx/hy/hz：頭（うなずき・よこむき・かしげ）  sy：体の たての のび
// at：[秒, { e 絵（data/emotes.js）・s 擬音・x 表情・f 'snow'（雪しぶき）か 'hearts'・hop うれしくて はねる }]
// end(e)：おわったら もとに もどす（足など）。ふやすときは 1行 足して、SOLO か QUICK・LEAD に 名前を 入れる
const S = Math.sin, A = Math.abs, M = Math.max, feet0 = e => { e.P.fl.position.z = e.P.fr.position.z = .05; };

export const ACTS = {
  // ── ひとりの しぐさ ──
  stretch: { sec: 1.8, x: ['sleepy', 1.4], pose: t => t < 1.2 ? { az: 2.8, al: -2.8, sy: 1.1, hx: -.35 } : { hx: -.1 }, at: [[.2, { s: 'ん〜っ' }]] },   // のび
  look: { sec: 2.4, pose: t => ({ hy: t < 2 ? S(t * 6) * .95 : 0, hx: -.05 }), at: [[1.9, { e: 'ques' }]] },                                      // きょろきょろ
  tilt: { sec: 1.6, pose: () => ({ hz: .5, hx: -.08 }), at: [[.3, { e: 'ques' }]] },                                                          // くびを かしげる
  yawn: { sec: 2.2, x: ['yawn', 1.6], pose: () => ({ hx: -.45, az: .9, al: -.9, sy: 1.05 }), at: [[.3, { s: 'ふあ〜' }]] },                     // あくび
  sneeze: { sec: 1.7, pose: t => t < .95 ? { hx: -.3 - t * .25, lx: -.1, sy: 1.04 } : { hx: .5, lx: .3, py: t < 1.15 ? .08 : 0 },
    at: [[.2, { x: ['wow', .8] }], [.95, { s: 'くしゅん！', x: ['dizzy', .6], f: 'snow' }]] },                                                  // くしゃみ
  preen: { sec: 2.6, x: ['focus', 2.4], pose: t => ({ hy: .95, hx: .55 + M(0, S(t * 15)) * .18, az: .75, hz: .15 }) },                         // けづくろい
  flap: { sec: 1.5, x: ['joy', 1.5], pose: t => ({ az: 1.2 + S(t * 26) * .9, al: -(1.2 + S(t * 26) * .9), py: A(S(t * 9)) * .12 }), at: [[.1, { s: 'ぱたぱた' }]] },
  wiggle: { sec: 2.2, x: ['joy', 2], pose: (t, e) => { e.P.piv.rotation.z = S(t * 15) * .2; return { lx: .28, hx: -.2, az: .4, al: -.4 }; }, at: [[.4, { e: 'note' }]] },   // おしり ふりふり
  spin: { sec: 2.6, pose: (t, e, dt) => { if (t < 1.3) { e.face += dt * 13; return { az: 1.3, al: -1.3 }; } return { hz: S(t * 6) * .3, lx: S(t * 5) * .08 }; },
    at: [[1.3, { x: ['dizzy', 1.3], e: 'swirl', s: 'ふらふら〜' }]] },                                                                          // くるくる → めが まわる
  bounce: { sec: 1.8, x: ['joy', 1.8], pose: t => ({ py: A(S(t * 9)) * .3, az: 2.2, al: -2.2 }), at: [[.2, { e: 'note' }]] },                   // ぴょんぴょん
  kick: { sec: 1.3, pose: (t, e) => { const k = t > .3 && t < .7; e.P.fr.position.z = k ? .23 : .05; e.P.fr.position.y = k ? .08 : 0; return { lx: -.1, az: .5, al: -.5, hx: .25 }; },
    at: [[.45, { f: 'snow', s: 'えいっ' }]], end: feet0 },                                                                                       // 雪を けとばす
  sigh: { sec: 2, x: ['sad', 1.8], pose: () => ({ sy: .93, hx: .35, az: .1, al: -.1 }), at: [[.3, { s: 'ふぅ…' }]] },                             // ためいき
  hum: { sec: 3.4, x: ['sing', 3.2], pose: t => ({ hz: S(t * 4) * .2, hy: S(t * 2) * .25, py: M(0, S(t * 8)) * .03 }), at: [[.2, { e: 'note' }], [1.4, { e: 'note' }], [2.6, { e: 'note' }]] },   // はなうた
  sky: { sec: 2.8, pose: t => ({ hx: -.75, az: .3, al: -.3, hy: S(t * .8) * .2 }), at: [[1.2, { e: 'spark' }]] },                                // 空を 見上げる
  stomp: { sec: 2, x: ['cold', 2], pose: (t, e) => { e.P.fl.position.y = M(0, S(t * 14)) * .09; e.P.fr.position.y = M(0, -S(t * 14)) * .09; e.P.piv.rotation.z = S(t * 14) * .06; return { az: .9, al: -.9, hx: .1 }; },
    at: [[.2, { s: 'さむさむ' }]] },                                                                                                               // 足ぶみ
  rub: { sec: 2.2, x: ['sad', 2], pose: t => ({ ax: -.7 + S(t * 7) * .18, alx: -.7 - S(t * 7) * .18, az: .15, al: -.15, hx: .4 }), at: [[.3, { s: 'ぐ〜' }]] },   // おなかを さする
  shake: { sec: 1.2, pose: (t, e) => { e.P.piv.rotation.z = S(t * 48) * .14; return { hz: S(t * 40) * .25, az: .5, al: -.5 }; }, at: [[.1, { f: 'snow', s: 'ぶるるっ' }]] },   // 雪を はらう
  pose: { sec: 1.8, x: ['smug', 1.8], pose: () => ({ az: 2.7, ax: -.3, al: -.35, alx: .4, hx: -.25, sy: 1.05 }), at: [[.25, { e: 'spark', s: 'キラーン' }]] },   // きめポーズ
  pump: { sec: 1.4, x: ['joy', 1.4], pose: t => ({ az: 2.9, py: t < .5 ? A(S(t * 6.3)) * .25 : 0, hz: -.12 }), at: [[.1, { e: 'spark', s: 'よしっ' }]] },       // ガッツポーズ
  wipe: { sec: 1.6, pose: t => ({ ax: -2.4, az: .5 + S(t * 5) * .4, hx: -.15 }), at: [[.9, { e: 'sweat', s: 'ふぃ〜' }]] },                    // あせを ぬぐう
  doze: { sec: 3.4, x: ['sleepy', 2.6], pose: t => t < 2.6 ? { hx: .1 + t / 2.6 * .55, sy: .97 } : { hx: -.2, py: t < 2.8 ? .06 : 0 },
    at: [[.8, { s: 'うと…' }], [2.6, { s: 'はっ', x: ['wow', .8], e: 'lines' }]] },                                                             // こっくり
  balance: { sec: 2.4, pose: (t, e) => { e.P.fl.position.y = t < 2 ? .14 : 0; e.P.piv.rotation.z = S(t * 5) * .18 + (t < 2 ? .06 : 0); return { az: 1.5, al: -1.5 }; },
    at: [[1.6, { s: 'おっとっと', x: ['wow', 1] }]] },                                                                                             // かた足で
  roll: { sec: 3, x: ['joy', 3], pose: (t, e) => { e.P.fl.position.y = M(0, S(t * 12)) * .1; e.P.fr.position.y = M(0, -S(t * 12)) * .1; return { lx: -1.35, py: .18, az: .9 + S(t * 6) * .3, al: -.9 - S(t * 6) * .3, hx: .3 }; },
    at: [[.1, { s: 'ごろ〜ん' }]] },                                                                                                               // あおむけで ごろん
  belly: { sec: 2.6, x: ['joy', 2.6], pose: t => ({ lx: 1.4, py: .2, az: .4 + A(S(t * 10)) * .5, al: -(.4 + A(S(t * 10)) * .5), hx: -.6 }), at: [[.2, { s: 'ぺたっ' }]] },   // うつぶせで ぱたぱた
  think: { sec: 3, x: ['focus', 2.2], pose: t => t < 2.2 ? { ax: -1.1, alx: -1.1, az: .55, al: -.55, hz: .25, hx: -.1 } : { az: 2.6, py: A(S((t - 2.2) * 8)) * .2 },
    at: [[.3, { e: 'dots' }], [2.2, { e: 'idea', x: ['joy', .8] }]] },                                                                          // かんがえて ひらめく
  peek: { sec: 2, x: ['stare', 1.6], pose: () => ({ hx: .7, lx: .2 }), at: [[1.3, { e: 'ques' }]] },                                            // 足もとを じーっ
  clap: { sec: 1.6, x: ['joy', 1.6], pose: t => ({ az: .55 + M(0, S(t * 15)) * .5, al: -(.55 + M(0, S(t * 15)) * .5), ax: -.9, alx: -.9, hx: -.1 }), at: [[.1, { s: 'パチパチ' }]] },   // はくしゅ
  bow: { sec: 1.4, pose: t => t > .2 && t < 1 ? { lx: .55, hx: .2 } : {} },                                                                    // おじぎ
  wave2: { sec: 1.6, x: ['joy', 1.6], pose: t => ({ az: 2.5 + S(t * 16) * .4, hz: .12, py: A(S(t * 5)) * .05 }) },                              // おーい
  shy: { sec: 2.2, x: ['shy', 2.2], pose: (t, e) => { e.P.fl.position.y = M(0, S(t * 6)) * .04; return { hy: -.35, hx: .3, ax: -.5, alx: -.5, az: .1, al: -.1 }; }, at: [[.4, { e: 'heart' }]] },   // もじもじ
  pout: { sec: 2, x: ['pout', 2], pose: (t, e, dt) => { if (t < .2) e.face += dt * 10; return { ax: -1.1, alx: -1.1, az: .55, al: -.55, hx: -.2 }; }, at: [[.25, { e: 'puff', s: 'ぷいっ' }]] },   // ぷいっ
  cry: { sec: 2.4, x: ['cry', 2.4], pose: t => ({ ax: -2.3, alx: -2.3, az: .4, al: -.4, hx: .3, sy: 1 + S(t * 14) * .02 }), at: [[.2, { s: 'えーん' }]] },   // えーん
  laugh: { sec: 1.8, x: ['laugh', 1.8], pose: t => ({ hx: -.35, py: A(S(t * 16)) * .04, ax: -.6, alx: -.6, az: .2, al: -.2 }), at: [[.1, { s: 'あはは' }]] },   // わらう
  jump: { sec: 1, x: ['wow', 1], pose: t => ({ py: t < .35 ? S(t / .35 * Math.PI) * .35 : 0, az: 2, al: -2 }), at: [[0, { e: 'lines' }]] },      // びくっ
  step: { sec: 2.6, x: ['joy', 2.6], pose: (t, e) => { e.P.piv.rotation.z = S(t * 7) * .15; return { py: A(S(t * 7)) * .1, az: 1 + S(t * 7) * .6, al: -1 + S(t * 7) * .6, hy: S(t * 3.5) * .3 }; },
    at: [[.2, { e: 'note' }], [1.5, { e: 'note' }]] },                                                                                            // ステップ
  slip: { sec: 2.4, pose: t => t < .9 ? { lx: -1.25, py: .12, az: 1.8, al: -1.8, hx: .2 } : { hx: -.1 },
    at: [[0, { s: 'つるっ', x: ['wow', .6] }], [.5, { x: ['dizzy', 1.2], e: 'stars' }], [1.6, { s: 'いてて', e: 'sweat' }]] },                  // つるっと すべる
  angel: { sec: 3, x: ['bliss', 3], pose: t => ({ lx: -1.4, py: .18, az: 1.2 + S(t * 5), al: -(1.2 + S(t * 5)), hx: .2 }), at: [[1.5, { f: 'snow' }]] },   // 雪の上で つばさ ぱたぱた
  peck: { sec: 1.6, pose: t => ({ lx: .35 + M(0, S(t * 12)) * .3, hx: .35 + M(0, S(t * 12)) * .35, az: .5, al: -.5 }), at: [[.6, { f: 'snow' }]] },   // 雪を つつく
  turn: { sec: 1.6, pose: (t, e, dt) => { if (t < .25) e.face += dt * 12; return { hx: -.05 }; }, at: [[.3, { e: 'ques' }]] },                 // ふりかえる
  hiccup: { sec: 2.6, pose: t => (t % .85) < .12 ? { py: .12, hx: -.2 } : {}, at: [[.05, { s: 'ひっく' }], [.9, { s: 'ひっく' }], [1.75, { s: 'ひっく' }]] },   // しゃっくり
  sing: { sec: 3.2, x: ['sing', 3.2], pose: t => ({ hx: -.3, hz: S(t * 3) * .2, az: .8 + S(t * 3) * .3, al: -.8 + S(t * 3) * .3 }),
    at: [[.2, { e: 'note' }], [1, { e: 'note' }], [1.8, { e: 'note' }], [2.6, { e: 'note' }]] },                                                  // うたう
  love: { sec: 2.4, x: ['love', 2.4], pose: () => ({ hz: .3, hx: -.15, ax: -1, alx: -1, az: .3, al: -.3 }), at: [[.3, { e: 'heart' }], [1.2, { e: 'heart' }]] },   // うっとり
  cheer: { sec: 1.4, x: ['joy', 1.4], pose: t => ({ az: 2.8, al: -2.8, py: A(S(t * 7)) * .2 }), at: [[.1, { s: 'わーい' }]] },                  // ばんざい
  bloom: { sec: 2.6, x: ['bliss', 2.6], pose: t => ({ hz: S(t * 2) * .25, az: .6, al: -.6, sy: 1 + S(t * 4) * .02 }), at: [[.3, { e: 'flower' }], [1.5, { e: 'flower' }]] },   // ほわ〜ん
  // ── 12/14（6）ふやした ひとりの しぐさ（しょーくん「交流とか しぐさは もっと あっても いい」）──
  march: { sec: 2.8, x: ['joy', 2.8], pose: (t, e) => { const k = S(t * 8); e.P.fl.position.y = M(0, k) * .12; e.P.fr.position.y = M(0, -k) * .12; return { ax: k * .9, alx: -k * .9, az: .15, al: -.15, hx: -.15, sy: 1.04 }; },
    at: [[.1, { s: 'いっちに' }], [1.5, { s: 'いっちに' }]] },                                                                                     // 行進
  peekaboo: { sec: 2.4, pose: t => t < 1.4 ? { ax: -2.3, alx: -2.3, az: .35, al: -.35, hx: .2 } : { az: 2.2, al: -2.2, py: t < 1.7 ? .1 : 0, hx: -.2 },
    at: [[.2, { s: 'いない いない…' }], [1.4, { s: 'ばあ！', x: ['laugh', 1] }]] },                                                              // いない いない ばあ
  count: { sec: 3.2, x: ['focus', 2.6], pose: t => ({ ax: -1, alx: -1, az: .3, al: -.3, hz: S(t * 2) * .2, hx: (t % .8) < .15 ? .15 : 0 }),
    at: [[.1, { s: 'いち' }], [.9, { s: 'に' }], [1.7, { s: 'さん…' }], [2.6, { e: 'ques', x: ['dizzy', .8] }]] },                              // かぞえて わからなくなる
  airfish: { sec: 3.2, pose: t => t < 2.2 ? { ax: -1.1 + S(t * 3) * .1, hx: .18, hy: S(t * .8) * .15 } : { ax: -2.6, py: t < 2.5 ? .15 : 0, lx: -.15 },
    at: [[.3, { s: 'つれるかな〜' }], [2.2, { s: 'くいっ', e: 'lines', x: ['wow', .6] }], [2.6, { e: 'dots', x: ['pout', .8] }]] },             // エアつり（なにも つれない）
  snowball: { sec: 2.6, pose: t => t < 1.2 ? { lx: .55, hx: .3, ax: -1 + S(t * 14) * .3, alx: -1 - S(t * 14) * .3 } : t < 1.6 ? { ax: 2.4, az: .3, lx: -.1, hx: -.2 } : { ax: -2.2, az: .3, lx: .2, hx: -.1 },
    at: [[.2, { s: 'ころころ' }], [1.6, { s: 'えいっ', f: 'snow' }], [2.1, { e: 'spark', x: ['smug', .6] }]] },                                 // 雪玉を なげる
  pon: { sec: 2.2, x: ['bliss', 2.2], pose: t => ({ ax: -.6 + M(0, S(t * 10)) * .25, alx: -.6 + M(0, -S(t * 10)) * .25, az: .25, al: -.25, sy: 1.04, lx: -.12 }), at: [[.1, { s: 'ぽんぽこ' }], [1.2, { e: 'note' }]] },   // おなか ぽんぽこ（まんぷく）
  tiptoe: { sec: 2.6, x: ['stare', 2.2], pose: (t, e) => { e.P.fl.position.y = e.P.fr.position.y = .06; return { sy: 1.1, az: 1.6, al: -1.6, hy: S(t * 2.4) * .7, lx: -.05 }; }, at: [[.2, { s: 'そ〜っ' }]] },   // つまさきで そ〜っ
  plane: { sec: 2.8, x: ['joy', 2.8], pose: (t, e) => { e.P.piv.rotation.z = S(t * 3) * .3; return { az: 1.55, al: -1.55, lx: .45, hx: -.4 }; }, at: [[.2, { s: 'ぶーん' }], [1.6, { s: 'ぶーん' }]] },   // ひこうき
  shiver: { sec: 2, x: ['cold', 2], pose: (t, e) => { e.P.piv.rotation.z = S(t * 55) * .07; return { ax: -.8, alx: -.8, az: .45, al: -.45, sy: .94, hx: .2 }; }, at: [[.1, { s: 'ぶるぶる' }]] },   // ぶるぶる
  blow: { sec: 2.4, x: ['cold', 2.2], pose: t => ({ ax: -2, alx: -2, az: .3, al: -.3, hx: .25, sy: 1 + M(0, S(t * 4)) * .03 }), at: [[.3, { s: 'はぁ〜' }], [1.4, { s: 'はぁ〜' }]] },   // つばさに 息
  scratch: { sec: 1.8, x: ['shy', 1.6], pose: t => ({ ax: -2.6, az: 1 + S(t * 18) * .2, hz: -.2, hx: -.05 }), at: [[.2, { s: 'ぽりぽり' }]] },   // あたまを かく
  sniff: { sec: 2.4, pose: t => ({ hx: -.35 + S(t * 14) * .06, hy: S(t * 1.6) * .6, lx: .1 }), at: [[.1, { s: 'くんくん' }], [1.8, { e: 'ques' }]] },   // くんくん
  wish: { sec: 2.8, x: ['bliss', 2.8], pose: () => ({ ax: -1.6, alx: -1.6, az: .45, al: -.45, hx: .25 }), at: [[.3, { s: 'むむむ…' }], [2.2, { e: 'spark' }]] },   // おいのり
  squat: { sec: 3, x: ['focus', 3], pose: t => { const k = M(0, S(t * 4.2)); return { sy: 1 - k * .14, py: -k * .06, ax: -1.4 * k, alx: -1.4 * k, lx: k * .15 }; },
    at: [[.1, { s: 'いち' }], [1.6, { s: 'に〜' }], [2.7, { e: 'sweat' }]] },                                                                // スクワット
  twirl: { sec: 2.6, x: ['bliss', 2.6], pose: (t, e, dt) => { e.face += dt * 4; e.P.fl.position.y = .12; return { az: 2.4, al: -1.2, hx: -.2, sy: 1.06 }; }, at: [[.3, { e: 'flower' }]] },   // バレエで くるり
  drum: { sec: 2.4, x: ['laugh', 2.4], pose: t => ({ ax: -.5 + M(0, S(t * 16)) * .35, alx: -.5 + M(0, -S(t * 16)) * .35, az: .3, al: -.3, lx: -.1, hx: -.1 }), at: [[.1, { s: 'ぽこぽこ' }], [1.3, { e: 'note' }]] },   // おなか だいこ
  salute: { sec: 1.6, x: ['smug', 1.6], pose: () => ({ ax: -2.5, az: 1.1, sy: 1.07, hx: -.1 }), at: [[.15, { s: 'ビシッ' }]] },              // けいれい
  oops: { sec: 2, pose: t => ({ ax: -2.6, az: .8, hx: t < .5 ? .2 : -.2, lx: .05 }), at: [[.2, { s: 'あちゃ〜', x: ['sad', 1.2] }], [1.2, { e: 'sweat', x: ['shy', .8] }]] },   // あちゃ〜（ぺちっ）
  hugself: { sec: 2.6, x: ['bliss', 2.6], pose: t => ({ ax: -.9, alx: -.9, az: -.15, al: .15, hz: S(t * 2.5) * .2, sy: .97 }), at: [[.3, { s: 'ぬくぬく' }], [1.5, { e: 'heart' }]] },   // じぶんを ぎゅー
  flop: { sec: 3.2, pose: t => t < .3 ? { sy: 1.05 } : t < 2.4 ? { lx: 1.4, py: .18, az: 1.5, al: -1.5, hx: -.2 } : { sy: 1.05, hx: -.15 },
    at: [[.3, { s: 'ばたん', f: 'snow' }], [1.1, { s: 'きゅ〜', x: ['dizzy', 1.2] }], [2.4, { e: 'spark', x: ['joy', .8] }]] },                 // ばたんきゅ〜 → ふっかつ
  wings: { sec: 2.4, x: ['stare', 1.8], pose: t => t < 1.2 ? { az: 1.6, hy: -.6, hx: .2 } : { al: -1.6, hy: .6, hx: .2 }, at: [[.2, { e: 'ques' }], [1.9, { e: 'idea', x: ['joy', .6] }]] },   // つばさを しげしげ
  hopscotch: { sec: 2.6, x: ['joy', 2.6], pose: (t, e) => { e.P.fl.position.y = (t / .65 | 0) % 4 < 2 ? .1 : 0; return { py: A(S(t / .65 * Math.PI)) * .2, az: 1.2, al: -1.2 }; },
    at: [[0, { s: 'けん' }], [.65, { s: 'けん' }], [1.3, { s: 'ぱっ！' }], [1.95, { e: 'note' }]] },                                         // けんけんぱ
  rock: { sec: 3.2, x: ['sing', 3.2], pose: (t, e) => { e.P.piv.rotation.z = S(t * 3.6) * .14; return { hz: S(t * 3.6) * .25, az: .6, al: -.6 }; }, at: [[.4, { e: 'note' }], [2, { e: 'note' }]] },   // ゆらゆら リズム
  gaze: { sec: 4.4, x: ['bliss', 3.6], pose: t => ({ hx: -.2, hy: S(t * .45) * .5, sy: .98, az: .15, al: -.15 }), at: [[2.2, { s: 'ほ〜っ' }]] },   // ぼーっと する（ゆったり）
  // ── 物に むけた しぐさ（game/objact.js・data/objacts.js）──
  knock: { sec: 1.4, pose: t => ({ ax: -1.6 + M(0, S(t * 14)) * .5, az: .2, lx: .1 }) },                                                     // コンコン
  warm: { sec: 3, x: ['bliss', 3], pose: t => ({ ax: -1.3, alx: -1.3, az: .3 + S(t * 3) * .06, al: -.3, lx: .1, hx: .05 }) },                // 手を かざす
  lookup: { sec: 2.4, pose: t => ({ hx: -.85, lx: -.12, az: .3, al: -.3, hy: S(t * .6) * .15 }) },                                          // 見上げる
  push: { sec: 1.8, pose: (t, e) => { e.P.piv.rotation.z = S(t * 20) * .04; return { ax: -1.5, alx: -1.5, az: .2, al: -.2, lx: .3 + S(t * 8) * .05 }; } },   // ぐいっと おす
  polish: { sec: 2, pose: t => ({ ax: -1.3 + S(t * 12) * .25, az: .3 + S(t * 12) * .25, lx: .12, hx: .2 }) },                               // みがく
  hug: { sec: 2.4, pose: () => ({ ax: -1.3, alx: -1.3, az: -.1, al: .1, lx: .2, hz: .3 }) },                                                 // ぎゅっ
  lick: { sec: 1.2, pose: t => ({ lx: .3, hx: .35 + (t > .3 && t < .6 ? .2 : 0) }) },                                                        // ぺろっ
  leanon: { sec: 3.4, x: ['bliss', 3], pose: () => ({ lx: -.18, hz: -.25, az: .5, al: -.2, sy: .97 }) },                                     // もたれる
  toss: { sec: 1.4, pose: t => t < .5 ? { ax: 2.2, lx: -.1, hx: -.2 } : { ax: -2.2, lx: .2, hx: -.2 } },                                     // ぽいっと なげる
  tend: { sec: 2.4, pose: t => ({ ax: -1.6, alx: -1.6, az: .2, al: -.2, lx: .35, hx: .4, hz: S(t * 3) * .15 }) },                            // そっと のぞきこむ・水やり
  rattle: { sec: 1.8, pose: (t, e) => { e.P.piv.rotation.z = S(t * 30) * .08; return { ax: -1.5, alx: -1.5, az: .2, al: -.2, lx: .2 + S(t * 30) * .06 }; } },   // ゆさゆさ
  dip: { sec: 1.6, pose: (t, e) => { const k = t > .3 && t < 1; e.P.fr.position.z = k ? .2 : .05; e.P.fr.position.y = k ? .06 : 0; return { lx: -.1, az: 1, al: -1 }; }, end: feet0 },   // 足を ちょんと
  helm: { sec: 2.4, pose: t => ({ ax: -1.5 + S(t * 4) * .5, alx: -1.5 - S(t * 4) * .5, az: .3, al: -.3, lx: .1 }) },                         // 舵を まわす
  // ── ふたりの しぐさ（game/social.js）──
  hi5: { sec: 1.3, pose: t => t < .55 ? { az: 2.4, al: -2.4, lx: -.05 } : { az: 2.7, al: -2.7, lx: .12, py: t < .8 ? .08 : 0 } },              // ハイタッチ
  lean: { sec: 3, pose: () => ({ lx: .22, hz: .32, hx: .1, az: .35, al: -.35 }) },                                                             // すりすり
  whisper: { sec: 1.4, pose: () => ({ lx: .3, hy: .3, ax: -2, az: .35 }) },                                                                     // ないしょ話
  rps: { sec: 1.6, pose: t => t < 1.15 ? { ax: -1.4 + S(t * 12.6) * .55, az: .2 } : { ax: -1.55, az: .25, lx: .1 } },                         // じゃんけん
  pat: { sec: 1.8, pose: t => ({ ax: -2.2, az: .45 + S(t * 10) * .18, lx: .18 }) },                                                           // よしよし
  bonk: { sec: 1.2, pose: t => t < .35 ? { lx: .45, hx: .2 } : { lx: -.08, hz: S(t * 9) * .2 } },                                             // こつん
  tall: { sec: 1.6, pose: () => ({ sy: 1.14, hx: -.2, az: .2, al: -.2, py: .04 }) },                                                          // せのび
  give: { sec: 1.6, pose: () => ({ ax: -1.4, az: .2, lx: .15 }) },                                                                            // どうぞ
  boo: { sec: 1.2, pose: () => ({ az: 2.7, al: -2.7, ax: -.4, alx: -.4, lx: .25 }) },                                                         // わっ！
  huddle: { sec: 5, x: ['bliss', 5], pose: (t, e) => { e.P.piv.rotation.z = S(t * 3) * .12; return { az: .5, al: -.5, lx: .12, sy: .97 + A(S(t * 3)) * .03 }; } },   // おしくら まんじゅう
};

// なかまが ひとりで する しぐさ（whim.js）。[名前, おもさ]
export const SOLO = [['stretch', 2], ['look', 2], ['tilt', 1], ['yawn', 1], ['sneeze', 1], ['preen', 2], ['flap', 1], ['wiggle', 1], ['spin', 1], ['bounce', 1], ['kick', 1],
  ['hum', 2], ['sky', 1], ['pose', 1], ['balance', 1], ['roll', 1], ['belly', 1], ['think', 1], ['peek', 1], ['shy', 1], ['hiccup', 1], ['sing', 1], ['love', 1], ['step', 1],
  ['slip', 1], ['angel', 1], ['peck', 1], ['bloom', 1], ['doze', 1],
  ['march', 1], ['peekaboo', 1], ['count', 1], ['airfish', 1], ['snowball', 1], ['tiptoe', 1], ['plane', 1], ['scratch', 1], ['sniff', 1], ['wish', 1],
  ['squat', 1], ['twirl', 1], ['drum', 1], ['salute', 1], ['oops', 1], ['hugself', 1], ['flop', 1], ['wings', 1], ['hopscotch', 1], ['rock', 1], ['gaze', 2]];
export const COLD = ['stomp', 'shake', 'sneeze', 'shiver', 'blow', 'hugself'];     // 夜・朝・ふぶき
export const AFTER = ['wipe', 'pump', 'stretch', 'flop', 'squat'];                 // しごとの あと
export const FULL = ['pon', 'drum', 'rock'];                                       // おなか いっぱい
export const QUICK = ['look', 'tilt', 'stretch', 'peck', 'turn', 'sky', 'kick', 'shake', 'flap', 'wiggle', 'bounce', 'sniff', 'scratch', 'salute', 'wings'];   // 歩いて ついた とき
// リーダーが ぼんやり 立っている とき（しゃべらない・acts.js）
export const LEAD = ['look', 'stretch', 'yawn', 'preen', 'hum', 'tilt', 'sky', 'flap', 'wiggle', 'kick', 'peck', 'balance', 'think', 'spin', 'pose', 'bloom', 'turn', 'sneeze',
  'march', 'plane', 'scratch', 'sniff', 'salute', 'hopscotch', 'rock', 'wings', 'twirl', 'snowball', 'airfish', 'gaze', 'tiptoe'];
