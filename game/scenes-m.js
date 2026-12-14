// ペンギン島：しぐさ・表情・交流の 場面（?scene=）。scenes.js の SCENES に まぜる（12/14）
// faces・faces2（表情を ならべる）・acts・acts2（しぐさを ならべて くりかえす）・friends（ふたりの 交流 4組）・huddle（みんなで おしくら まんじゅう）
import { ctx } from './state.js';
import { stand, village, addFriend } from './scenes.js';
import { setExpr, FACE_KEYS } from './face.js';
import { startAct } from './acts.js';
import { startSocial } from './social.js';
import { setClock } from './life.js';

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

export const SCENES_M = {
  faces() { faces(FACE_KEYS.slice(0, 9)); },
  faces2() { faces(FACE_KEYS.slice(9, 18)); },
  acts() { acts(['stretch', 'yawn', 'flap', 'wiggle', 'pose', 'roll', 'belly', 'think', 'cry']); },
  acts2() { acts(['sneeze', 'preen', 'balance', 'shy', 'pout', 'love', 'sing', 'clap', 'angel']); },
  // ふたりの 交流：ハイタッチ・すりすり・じゃんけん・ないしょ話
  friends() {
    const all = lineUp(9, 15), h = all.slice(1);
    for (const [k, a, b] of [['hi5', 0, 1], ['nuzzle', 2, 3], ['rps', 4, 5], ['whisper', 6, 7]]) { stand(h[b], ...h[a].stand.map((v, j) => v + (j ? 0 : 1))); startSocial(k, h[a], [h[b]]); }
  },
  huddle() {
    const all = lineUp(6, 19.5), h = all.slice(1); setClock(19.5);
    startSocial('huddle', h[0], h.slice(1));
  },
};
