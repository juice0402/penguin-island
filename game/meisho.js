// ペンギン島：島を深くする F の 名所と 終わりなし（ゆきまつりの島から）
// 名所（data/buildings.js の meisho）：氷の大すべり台（あそび bigslide）・星見台（あそび stars・流れ星が ふえる）・雪像の庭（あそび admire）・時計塔（工房が 早い・かね）
// 小さな土地：名所が できるたび（stage.js）と、TUNE.rndLandDays 日ごとの 夜明け（fDawn）に rndland.js の 'r:<種>' を 流す
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { center } from './build.js';
import { goTo } from './jobs.js';
import { newRndKey, isRnd } from './rndland.js';
import { sfx } from './sound.js';

const built = k => ctx.G.blds.some(b => b.def[k] && !b.site);
let clk = 1, lastH = -1;
export const clockK = () => clk;   // 工房の 早さ（works.js）
export const starK = () => built('stars') ? TUNE.starObs : 1;   // 流れ星の 出やすさ（events.js）

// 夜明け（events.js の newDay）：ゆきまつりの島から TUNE.rndLandDays 日ごとに 小さな土地（海が うまるまで・TUNE.rndLandMax まで）
export function fDawn() {
  const G = ctx.G; if ((G.stage || 1) < 6 || G.day % TUNE.rndLandDays) return;
  const n = (G.lands || []).filter(l => isRnd(l.k)).length + G.driftQ.filter(q => isRnd(q.land)).length;
  if (n < TUNE.rndLandMax) G.driftQ.push({ land: newRndKey(), toast: '小さな 土地が くる！' });
}

// 氷の大すべり台：はしごの前（回した向きの うしろ）へ
export function goBigSlide(h, b) {
  const gr = ctx.G.gr, c = center(b), a = b.rot * Math.PI / 2, lx = -(b.def.w / 2 + .5);
  const [tx, ty] = gr.tileAt(c.X + lx * Math.cos(a), c.Z - lx * Math.sin(a));
  if (goTo(h, tx, ty, tx, ty, 'play')) { h.play = { type: 'bigslide', b }; return true; }
  return false;
}
// のぼる（〜1.4秒）→ 上を あるく（〜1.8）→ ながく すべる（〜3.1）→ ぴょん（4秒で 1まわり）
const yAt = q => .19 + 1.72 * Math.pow(1 - q, 1.7);
export function updBigSlide(h, p) {
  const b = p.b, c = center(b), a = b.rot * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), k = h.t % 4;
  let lx, y; h.climb = h.sliding = false;
  if (k < 1.4) { lx = -1.62; y = k / 1.4 * 1.95; h.climb = true; }
  else if (k < 1.8) { lx = -1.5 + (k - 1.4) / .4 * .9; y = 1.95; }
  else if (k < 3.1) { const q = (k - 1.8) / 1.3; lx = -.55 + q * 2.0; y = yAt(q); h.sliding = true; }
  else { const q = Math.min(1, (k - 3.1) / .4); lx = 1.45 + q * .55; y = Math.sin(q * Math.PI) * .25; }
  h.pos.x = c.X + lx * ca; h.pos.z = c.Z - lx * sa; h.pos.y = y; h.face = a + Math.PI / 2 * (k < 1.4 ? -1 : 1);
  if (k >= 1.8 && k - 1 / 60 < 1.8) sfx('whoosh', h.pos, .7);
  if (k >= 3.1 && k - 1 / 30 < 3.1) { ctx.fx.chips(h.pos, 0xffffff, 8, 1.1); ctx.fx.float('ひゃっほー！', h.pos, 1.3); }
}

// 毎こま：時計塔の はり・かね（6・12・18時）・星見台の 望遠鏡・工房の 早さ
export function updMeisho(dt) {
  const G = ctx.G; clk = 1;
  for (const b of G.blds) {
    if (b.site) continue; const u = b.m.userData;
    if (u.hands) {
      clk = TUNE.clockWork; const h = G.clock % 12;
      u.hands[0].rotation.z = -h / 12 * Math.PI * 2; u.hands[1].rotation.z = -(G.clock % 1) * Math.PI * 2;
    }
    if (u.scope) u.scope.rotation.y = Math.sin(ctx.t * .15 + b.x) * 1.2;
  }
  const hr = Math.floor(G.clock);
  if (hr !== lastH) { if (lastH >= 0 && [6, 12, 18].includes(hr) && clk > 1) { const t = G.blds.find(b => b.m.userData.hands && !b.site); if (t) { sfx('kane', t.m.position); ctx.fx.float('カーン', { x: t.m.position.x, z: t.m.position.z }, 2.6); } } lastH = hr; }
}
