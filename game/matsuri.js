// ペンギン島：島を深くする F の 雪まつり（できごと matsuri・16〜20時半・ゆきまつりの島から）
// なかまは やぐらの まわりで おどる（life.js の lifeThink から matsuriThink。1回ごとの にぎわいは なし）・やぐらの たいこ・18時から 花火
// おわりに にぎわい +TUNE.matsuriNigi。セーブしない（とちゅうで 開いたら 続きから）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { goPlayAt } from './life.js';
import { rocket } from './stage.js';
import { center } from './build.js';
import { addNigi } from './kitchen.js';
import { sfx } from './sound.js';
import { endPlay } from './yuge.js';
import { giveWear, wearLeft } from './wear.js';

let M = null;
const yagura = () => ctx.G.blds.find(b => b.type === 'yagura' && !b.site);

export function matsuriStart(resume) {
  M = { fw: 1.5, dr: 0 }; if (resume) return;
  for (const h of ctx.G.helpers) if (['play', 'idle'].includes(h.state) && !h.inside) { endPlay(h); h.state = 'idle'; h.t = ctx.rnd() * .8; }   // あそびを やめて やぐらへ
  const y = yagura(); if (y) sfx('taiko', y.m.position);
}
export function matsuriEnd(resume) {
  if (!M) return; M = null; const y = yagura(); if (!y) return;
  const d = y.m.userData.drum; if (d) d.scale.y = 1;
  if (resume) return;
  const wl = wearLeft('matsuri', true); if (wl) giveWear(wl);   // まつりの きせかえ（表の 上から 順に・12/15）
  const c = center(y); addNigi(TUNE.matsuriNigi); ctx.fx.float('たのしかった！ +' + TUNE.matsuriNigi, { x: c.X, z: c.Z }, 2.4, 'big'); ctx.fx.hearts({ x: c.X, y: 1.5, z: c.Z });
}
export function matsuriReset() { M = null; }

// なかまの考え（くらし）：まつりの間は やぐらで おどる
export function matsuriThink(h) {
  if (!M || h.hunger >= 1) return false; const y = yagura(); if (!y || !goPlayAt(h, y)) return false;
  h.play.full = true; return true;
}

// 毎こま：たいこ（ドン）・18時から 花火
export function updMatsuri(dt) {
  if (!M) return; const y = yagura(); if (!y) return; const d = y.m.userData.drum;
  const k0 = M.dr % .6; M.dr += dt; const k = M.dr % .6;
  if (d) d.scale.y = k < .1 ? 1 - (.1 - k) * 1.5 : 1;
  if (k < k0) sfx('taiko', y.m.position, .5);
  if (ctx.G.clock >= 18 && (M.fw -= dt) <= 0) { const c = center(y); M.fw = 1.1 + ctx.rnd() * 1.2; rocket(c.X, c.Z); }
}
