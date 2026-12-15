// ペンギン島：ベンチで ひとやすみ（あそび 'sit'・life.js の updPlay から）
// すわる所は 模型の userData.slots（[x, z, 向き]・ベンチ 2つ・ピクニック テーブル 4つ）・高さ userData.seatY。ぴょんと すわる（.5秒）→ ひとやすみ → ぴょんと おりる（.5秒）
// 空いていなければ すぐ おわる（p.full）。やめるときは yuge.js の endPlay が もとの マスへ もどす
import { T } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { allEnts } from './penguins.js';

const v = new T.Vector3(), SAY = ['ふぅ〜', 'のんびり〜', 'いい てんき'];
const slotAt = (b, i) => { const [lx, lz] = b.m.userData.slots[i]; return b.m.localToWorld(v.set(lx, 0, lz)); };

export function updSit(h, p) {
  const b = p.b, u = b.m.userData, D = TUNE.sitSec, t = h.t, x0 = p.x0 ?? h.pos.x, z0 = p.z0 ?? h.pos.z;
  if (!u.slots || !ctx.G.blds.includes(b)) { p.full = true; h.t = D; h.pos.x = x0; h.pos.z = z0; return; }
  if (p.slot == null) {
    const used = new Set(allEnts().filter(o => o !== h && o.play?.type === 'sit' && o.play.b === b).map(o => o.play.slot));
    const free = u.slots.map((_, i) => i).filter(i => !used.has(i));
    if (!free.length) { p.full = true; h.t = D; ctx.fx.float('いっぱい', h.pos, 1.3); return; }
    b.m.updateWorldMatrix(true, false);
    const d = i => { const w = slotAt(b, i); return Math.hypot(w.x - x0, w.z - z0); };
    p.slot = free.reduce((a, i) => (d(i) < d(a) ? i : a), free[0]);   // いちばん 近い 空いた所
  }
  const w = slotAt(b, p.slot), Y = u.seatY;
  const hop = (k, ax, az, bx2, bz, y0, y1) => { h.pos.x = ax + (bx2 - ax) * k; h.pos.z = az + (bz - az) * k; h.pos.y = y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * .3; };
  if (t < .5) { hop(t / .5, x0, z0, w.x, w.z, 0, Y); h.face = b.m.rotation.y + (u.slots[p.slot][2] || 0); return; }
  if (t < D - .5) {
    h.pos.set(w.x, Y, w.z); h.face = b.m.rotation.y + (u.slots[p.slot][2] || 0);
    if (!p.said && t > 2.2) { p.said = true; ctx.fx.float(SAY[Math.floor(ctx.rnd() * SAY.length)], h.pos, 1.2); }
    return;
  }
  hop(Math.min(1, (t - (D - .5)) / .5), w.x, w.z, x0, z0, Y, 0);
}
