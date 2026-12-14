// ペンギンの ひとこと（12/14 しょーくん「助かったーみたいな 挨拶から 生活が はじまる・自然と セリフが 生まれて」）
// 助けられた あいさつ greet・リーダーに 手を ふる waveTalk・ときどきの ひとりごとと 2人の おしゃべり updTalk
// 言葉は data/talk.js。体から ポロっと とび出す（fx.float）。ひとりごとは 画面の中の なかまだけ・だいたい TUNE.talkGap 秒に 1つ（0 で なし）
// 乱数は ゲームとは べつ（あそびの 進み方を 変えない）
import { makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { TALK } from './data/talk.js';
import { evNow } from './events.js';
import { emote, nod } from './emote.js';
import { EMO_OF } from './data/emotes.js';
import { personaOf } from './data/persona.js';

const rnd = makeRnd(11), seq = [];   // seq：じゅんばんに 言う（{ t 秒あと, e だれ, s 言葉, f その前に すること }）
let gap = 6;
const one = a => a[Math.floor(rnd() * a.length)];
// その子の 性格の 言葉（data/persona.js）を 半分くらい。ないときは みんなの 言葉（12/15 なかまの 個性）
const line = (e, k) => { const p = personaOf(e)?.talk[k]; return p && rnd() < .5 ? one(p) : one(TALK[k]); };
const dist = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
const look = (a, b) => { a.face = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); };
const later = (t, e, s, f) => seq.push({ t, e, s, f });
function say(e, s) { ctx.fx.float(s, e.pos, 1.4); e.talkCd = 10; }
// しぐさと 交流（acts.js・social.js）から 言う。リーダーは しゃべらない
export function speak(e, s) { if (e && s && e !== ctx.G.player && e.P.root.visible) say(e, s); }
export function speakLater(t, e, s) { if (e !== ctx.G.player) later(t, e, s); }
function onScreen(e) {
  const cam = ctx.camApi, v = cam.v; if (!v) return false;
  const [x, y] = cam.project(e.pos); return x > 24 && x < v.w - 24 && y > v.top + 30 && y < v.top + v.ah - 20;
}

// 助けられたとき：ぶるるっ → たすかった〜 →（はじめは リーダーが うなずく・あとは そばの なかまが ようこそ！）→ よろしく！。その間は 立ちどまる
// リーダーは しゃべらない（12/14 しょーくん）＝うなずいて、さいごに うれしくて はねる
export function greet(h) {
  const G = ctx.G, P = G.player;
  const host = G.helpers.length === 1 ? P : G.helpers.filter(o => o !== h && o.state !== 'sleep' && o.P.root.visible && dist(o, h) < 6).sort((a, b) => dist(a, h) - dist(b, h))[0] || P;
  h.t = 3.4; gap = Math.max(gap, 6);
  later(.5, h, '', () => { emote(h, 'lines'); ctx.fx.float(one(TALK.thaw), h.pos, 1.3, 'sfx'); });   // ぶるるっ（擬音は 山なり）
  later(1.3, h, line(h, 'thanks'), () => { look(h, host); emote(h, 'sweat'); });
  if (host === P) later(2.1, P, '', () => { look(P, h); nod(P); });
  else later(2.1, host, one(TALK.welcome), () => { look(host, h); host.joy = .8; });
  later(2.9, h, line(h, 'hello'), () => { h.joy = 1; ctx.fx.hearts(h.pos); if (host === P) { P.joy = 1; emote(P, 'note'); } });
}

// リーダーが 近くを 通って 手を ふったとき（penguins.js）：なかまは ひとこと、リーダーは うなずく
export function waveTalk(e) {
  if (e === ctx.G.player || e.talkCd > 0 || rnd() >= .5) return;
  say(e, line(e, 'wave')); if (!ctx.G.player.moving || rnd() < .5) nod(ctx.G.player);
}

// ひとやすみの はじめ（jobs.js の think）：ときどき「ふぅ」
export function restTalk(h) { if (!(h.talkCd > 0) && rnd() < .3 && h.P.root.visible && onScreen(h)) say(h, line(h, 'rest')); }

// していることで ひとりごとの 種類
function kindOf(h, G) {
  if (evNow() === 'storm' && h.state !== 'work') return 'storm';
  const tk = h.target?.kind;
  if (h.state === 'work') return tk === 'ice' ? 'ice' : tk === 'fish' || tk === 'ofish' ? 'fish' : tk === 'cook' || tk === 'kitchen' ? 'cook' : tk === 'build' ? 'build' : tk === 'craft' ? 'craft' : h.carry.length ? 'carry' : null;
  if (h.state === 'play') return 'play';
  if (h.carry.length) return 'carry';
  const c = G.clock; return c >= 5 && c < 9 ? 'morning' : c >= 20 || c < 5 ? 'night' : 'idle';
}

export function updTalk(dt) {
  const G = ctx.G; if (!G) return;
  for (let i = seq.length - 1; i >= 0; i--) { const q = seq[i]; if ((q.t -= dt) > 0) continue; seq.splice(i, 1); q.f?.(); if (q.s && q.e.P.root.visible) say(q.e, q.s); }
  for (const h of G.helpers) if (h.talkCd > 0) h.talkCd -= dt;
  if (!TUNE.talkGap || (gap -= dt) > 0) return;
  gap = TUNE.talkGap * (.7 + rnd() * .6);
  // ねごと（外で ねている 子・ときどき）
  const zz = G.helpers.filter(h => h.state === 'sleep' && h.P.root.visible && onScreen(h));
  if (zz.length && rnd() < .25) { ctx.fx.float(one(TALK.sleep), one(zz).pos, 1.1, 'zz'); return; }
  const can = G.helpers.filter(h => !(h.talkCd > 0) && !h.soc && h.state !== 'sleep' && h.state !== 'eat' && !(h.hunger > 1.2) && h.P.root.visible && onScreen(h));
  if (!can.length) return;
  const a = one(can), b = a.state === 'work' ? null : can.find(o => o !== a && o.state !== 'work' && dist(o, a) < 1.8);
  if (b && rnd() < .6) { const c = G.clock, pp = personaOf(a)?.pair, [x, y] = evNow() !== 'storm' && pp && rnd() < .3 ? one(pp) : one(evNow() === 'storm' ? TALK.pairStorm : c >= 5 && c < 9 ? TALK.pairMorning : c >= 19 ? TALK.pairNight : rnd() < .5 ? TALK.pairDay : TALK.pair); look(a, b); look(b, a); say(a, x); b.talkCd = 10; later(1, b, y, () => { if (rnd() < .3) { emote(a, 'note'); emote(b, 'note'); } }); return; }
  const k = kindOf(a, G); if (!k) return;
  if (EMO_OF[k] && rnd() < .35) { emote(a, EMO_OF[k]); a.talkCd = 10; } else say(a, line(a, k));   // ときどき 言葉の かわりに 絵
}
