// なかまの きまぐれ（12/14 しょーくん「テキパキ・でも ずっと お仕事じゃなくて 気まぐれ・五分五分・コミカルで ほのぼの」）
// 手が あいたら TUNE.whimChance で きまぐれ（jobs.js の think）：あそぶ・ぶらぶら・おひるね・その場で おどる。つぎは 仕事へ
// 歩いていると たまに ずてっと こける（TUNE.tripChance）。しぐさは penguins.js の animEnt（e.nap・e.dance・e.trip）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { goPlay } from './life.js';
import { emote } from './emote.js';
import { restTalk } from './talk.js';
import { soloAct, startAct } from './acts.js';
import { trySocial, comfortNear } from './social.js';
import { tryObj } from './objact.js';
import { setExpr } from './face.js';
import { personaOf } from './data/persona.js';

// 12/14 しぐさ（acts.js）と なかま同士の 交流（social.js）を ふやした（しょーくん「一生 見ていても 飽きない」）
// 12/14（6）物に むけた しぐさ（objact.js）を 足した・なかまが ふえると ゆったり（whimP）
// 性格の きまぐれ（data/persona.js の whim・12/15）：のんびり屋は おひるね・げんきっ子と おちゃめは おどる を すこし 多めに
export function whim(h, wander) {
  const r = ctx.rnd(), pw = personaOf(h)?.whim; restTalk(h);
  if (pw?.nap && ctx.rnd() < pw.nap) { nap(h); return; }
  if (pw?.dance && ctx.rnd() < pw.dance) { dance(h); return; }
  if (r < .24 && trySocial(h)) return;                                                              // なかまと 交流
  if (r < .46 && tryObj(h)) return;                                                                 // そばの 物に しぐさ
  if (r < .62) soloAct(h);                                                                            // ひとりの しぐさ
  else if (r < .72) { if (!goPlay(h)) wander(h); }
  else if (r < .78) wander(h);
  else if (r < .9) nap(h);   // おひるね
  else dance(h);              // その場で おどる
}
function nap(h) { h.state = 'idle'; h.t = h.nap = TUNE.napSec * (.7 + ctx.rnd() * .6); h.zzT = .8; }
function dance(h) { h.state = 'idle'; h.t = h.dance = 4 + ctx.rnd() * 3; emote(h, 'note'); }
// きまぐれの わりあい：なかまが 3人より 多いと 少しずつ ふえる（12/14（6）しょーくん「なかまが 増えたら 自動化が 進むから ゆったり」）
export const whimP = () => Math.max(TUNE.whimChance, Math.min(TUNE.whimMax, TUNE.whimChance + Math.max(0, ctx.G.helpers.length - 3) * TUNE.whimCrew));

// 毎こま（jobs.js の updHelper）。こけて 動けない間は true
export function updWhim(h, dt) {
  if (h.trip > 0) {   // こけた あと：えへへ か、なきべそ（そばの なかまが なぐさめに くる ことも）
    h.trip -= dt; if (h.trip > 0) return true;
    const r = ctx.rnd(); emote(h, 'sweat');
    if (r < .35) { h.path = []; h.state = 'idle'; h.t = 99; if (!comfortNear(h)) { h.t = 2.6; startAct(h, 'cry'); } }
    else setExpr(h, r < .7 ? 'shy' : 'dizzy', 1.2);
    return true;
  }
  if (h.nap > 0) {
    h.nap -= dt;
    if (h.state !== 'idle' || h.nap <= 0) { h.nap = 0; ctx.fx.float('はっ', h.pos, 1.2, 'sfx'); emote(h, 'lines'); }   // 目が さめる
    else if ((h.zzT -= dt) <= 0) { h.zzT = 1.8; ctx.fx.float('Zz', h.pos, 1.1, 'zz'); }
  }
  if (h.dance > 0) { h.dance -= dt; if (h.state !== 'idle') h.dance = 0; else if (ctx.rnd() < dt * .5) emote(h, 'note'); }
  if (h.state === 'walk' && !h.carry.length && TUNE.tripChance && ctx.rnd() < TUNE.tripChance * dt) {   // ずてっ（荷物が ないときだけ）
    h.trip = .9; ctx.fx.float('ずてっ', h.pos, .9, 'sfx');
  }
  return false;
}
