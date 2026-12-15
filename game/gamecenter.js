// Game Center（12/15・App Store の アプリだけ）：実績と ランキング。表は data/gamecenter.js
// アプリの 包み（ios-kobo）が window.APP_ACHIEVE(id)・APP_SCORE(n) を 置く。Web（工房）と 場面（?scene=）では 何も しない
// 送るのは：開いたとき・app-gamecenter（あとから サインインした とき）＝ぜんぶ／2秒ごと＝新しく とれた 実績／
// にぎわいが ふえたら 1分に 1回まで・うしろに 回すとき
import { ctx } from './state.js';
import { sceneFixed } from './save.js';
import { wearCount } from './wear.js';
import { GC_ACH, GC_BOARD } from './data/gamecenter.js';

const sent = new Set();
let best = -1, told = -1, t = 0, since = 1e9;
const fn = k => typeof window[k] === 'function' ? window[k] : null;

function call(f, v) { try { f(v); } catch (e) { console.error(e); } }

// all：とれている 物を ぜんぶ 送りなおす
function check(all, flush) {
  const G = ctx.G; if (!G || sceneFixed) return;
  const ach = fn('APP_ACHIEVE'), score = fn('APP_SCORE');
  if (ach) {
    const X = { stage: G.stage || 1, crew: G.helpers.length, wear: wearCount() };
    for (const a of GC_ACH) if ((all || !sent.has(a.id)) && a.ok(G, X)) { sent.add(a.id); call(ach, a.id); }
  }
  if (score) {
    best = Math.max(best, GC_BOARD.score(G));
    if (all || (best > told && (flush || since >= 60))) { told = best; since = 0; call(score, best); }
  }
}

export function initGC() {
  if (sceneFixed) return;
  check(true);
  window.addEventListener('app-gamecenter', () => check(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) check(false, true); });
}

export function updGC(dt) {
  since += dt;
  if ((t += dt) < 2) return;
  t = 0; check(false);
}
