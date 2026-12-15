// ペンギン島：しぐさ・表情・交流の 場面（?scene=）。scenes.js の SCENES に まぜる（12/14）
// faces・faces2（表情を ならべる）・wear（きせかえ ぜんぶ）・wearui（きせかえの 札）・acts・acts2・acts3・acts4（しぐさを ならべて くりかえす）・friends・friends2（ふたりの 交流 4組）・huddle（みんなで おしくら まんじゅう）・objs（物に むけた しぐさ）
import { ctx } from './state.js';
import { stand, village, addFriend, put, still } from './scenes.js';
import { startObj } from './objact.js';
import { OBJ, ALIAS } from './data/objacts.js';
import { setExpr, FACE_KEYS } from './face.js';
import { startAct } from './acts.js';
import { startSocial } from './social.js';
import { setClock } from './life.js';
import { WEAR } from './data/wear.js';
import { putOn, openWear } from './wear.js';
import { nextKeep } from './persona.js';

// なかまを n 人に して、作業台の 前に 3人ずつ 1マス おきに ならべる（リーダーが 左上）
function lineUp(n, hour = 10) {
  village(hour); const G = ctx.G, B = G.bench;
  while (G.helpers.length < n - 1) addFriend();
  const all = [G.player, ...G.helpers.slice(0, n - 1)];
  all.forEach((e, i) => { stand(e, B.x - 1 + (i % 3), B.y + 2 + Math.floor(i / 3) * 2, 0); e.state = 'idle'; e.t = 999; e.carry = []; e.dish = null; e.target = null; e.pop = 0; });
  setTimeout(() => { ctx.camApi.follow({ x: G.gr.wx(B.x), y: 0, z: G.gr.wz(B.y + 4) }, 1); ctx.camApi.zoomBy(3.4); }, 200);
  return all;
}
const faces = keys => lineUp(keys.length).forEach((e, i) => setExpr(e, keys[i], 999));
const acts = keys => {
  const all = lineUp(keys.length), go = () => { if (!ctx.G) return; all.forEach((e, i) => startAct(e, keys[i], true)); };
  go(); setInterval(go, 1700);
};

function wearSet(n) {
  const all = lineUp(9), by = s => WEAR.filter(w => w.slot === s).slice(n * 9, n * 9 + 9);
  for (const w of WEAR) { ctx.G.unlock.add('w_' + w.id); for (const d of w.dye || []) ctx.G.unlock.add('w_' + w.id + '~' + d); }
  by('head').forEach((w, i) => putOn(all[i], 'head', w.id));
  by('neck').forEach((w, i) => putOn(all[(i + 3) % 9], 'neck', w.id));
  by('eye').forEach((w, i) => putOn(all[(i + 6) % 9], 'eye', w.id));
}
// なかまの 個性（12/15）：9人に 見た目を きめて ならべる（体の色 9つ・目 6つ・まゆげ 6つ・性格 6つ が ぜんぶ 出る）
const KOSEI = [['nonbiri', [1, 3, 3, 0, 0, 0]], ['genki', [6, 4, 2, 1, 2, 0]], ['kuishin', [3, 0, 5, 0, 1, 1]], ['shikkari', [2, 2, 4, 0, 0, 0]], ['hazukashi', [5, 5, 3, 2, 2, 0]],
  ['ochame', [7, 4, 5, 1, 0, 1]], ['genki', [4, 0, 1, 2, 1, 0]], ['nonbiri', [8, 1, 0, 0, 2, 0]], ['shikkari', [9, 2, 2, 0, 0, 0]]];
const kosei = () => { nextKeep.length = 0; for (const [pe, lk] of KOSEI) nextKeep.push({ pe, lk }); const all = lineUp(10); nextKeep.length = 0; return all; };
export const SCENES_M = {
  kosei() { kosei(); },
  // 個性 と 表情（まゆげが 表情に ついていく）
  kosei2() { kosei().slice(1).forEach((e, i) => setExpr(e, ['wow', 'sad', 'pout', 'joy', 'sleepy', 'cry', 'stare', 'smug', 'cold'][i], 999)); },
  faces() { faces(FACE_KEYS.slice(0, 9)); },
  faces2() { faces(FACE_KEYS.slice(9, 18)); },
  acts() { acts(['stretch', 'yawn', 'flap', 'wiggle', 'pose', 'roll', 'belly', 'think', 'cry']); },
  acts2() { acts(['sneeze', 'preen', 'balance', 'shy', 'pout', 'love', 'sing', 'clap', 'angel']); },
  acts3() { acts(['march', 'peekaboo', 'snowball', 'plane', 'squat', 'twirl', 'salute', 'flop', 'hopscotch']); },
  acts4() { acts(['count', 'airfish', 'tiptoe', 'scratch', 'sniff', 'wish', 'drum', 'oops', 'wings']); },
  // ふたりの 交流：ハイタッチ・すりすり・じゃんけん・ないしょ話
  friends() {
    const all = lineUp(9, 15), h = all.slice(1);
    for (const [k, a, b] of [['hi5', 0, 1], ['nuzzle', 2, 3], ['rps', 4, 5], ['whisper', 6, 7]]) { stand(h[b], ...h[a].stand.map((v, j) => v + (j ? 0 : 1))); startSocial(k, h[a], [h[b]]); }
  },
  friends2() {
    const all = lineUp(9, 15), h = all.slice(1);
    for (const [k, a, b] of [['snowfight', 0, 1], ['mimic', 2, 3], ['tickle', 4, 5], ['hug', 6, 7]]) { stand(h[b], ...h[a].stand.map((v, j) => v + (j ? 0 : 1))); startSocial(k, h[a], [h[b]]); }
  },
  // 物に むけた しぐさ（12/14（6））：6つの かざりの 前に 1人ずつ・4.6秒ごとに つぎの 流れ
  objs() {
    village(14); const G = ctx.G, B = G.bench; let n = 0;
    while (G.helpers.length < 6) addFriend();
    const bs = [['snowman', -3, 3], ['flag', 0, 3], ['flowerbed', 3, 3], ['icestatue', -3, 6], ['igloo', 0, 7], ['fence', 3, 6]].map(([t, dx, dy]) => still(put(t, B.x + dx, B.y + dy))).filter(Boolean);
    const go = () => {
      if (!ctx.G) return;
      bs.forEach((b, i) => {
        const h = G.helpers[i], k = ALIAS[b.type] || b.type; if (!h) return;
        Object.assign(h, { carry: [], dish: null, target: null, objA: null, soc: null }); stand(h, b.x, b.y + b.h, Math.PI);
        startObj(h, { k, x: b.x, y: b.y, w: b.w, h: b.h, ref: b }, n % OBJ[k].length);
      });
      n++;
    };
    go(); setInterval(go, 4600);
    setTimeout(() => { ctx.camApi.follow({ x: G.gr.wx(B.x), y: 0, z: G.gr.wz(B.y + 5) }, 1); ctx.camApi.zoomBy(3.4); }, 200);
  },
  // きせかえ（12/15）：ぜんぶ 手に入れて 9人に 着せる（wear・wear2・wear3 で 9こずつ）
  wear() { wearSet(0); }, wear2() { wearSet(1); }, wear3() { wearSet(2); },
  wearf() { const all = lineUp(9); WEAR.filter(w => w.from === 'friend').forEach((w, i) => { ctx.G.unlock.add('w_' + w.id); putOn(all[i], w.slot, w.id); }); },   // 新しい なかまが 着てくる 9こ（12/15）
  wearui() {
    const all = lineUp(3); for (const w of WEAR.slice(0, 12)) ctx.G.unlock.add('w_' + w.id);
    putOn(all[1], 'neck', 'muffler'); setTimeout(() => openWear(all[1]), 400);
  },
  huddle() {
    const all = lineUp(6, 19.5), h = all.slice(1); setClock(19.5);
    startSocial('huddle', h[0], h.slice(1));
  },
};
