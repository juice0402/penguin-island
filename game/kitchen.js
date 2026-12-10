// ペンギン島：料理（調理台・テーブル）と、にぎわい・Lv
import { ease } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { RECIPES } from './data/recipes.js';
import { LV, DECOS, DNAME } from './data/decos.js';
import { BY_LV } from './data/drift.js';
import { item } from './models/items.js';
import { updHud } from './hud.js';

const SPOTS = [[-.24, -.14], [.24, -.14], [-.24, .16], [.24, .16]];
const canCook = (K, r) => ctx.G.unlock.has(r.id) && Object.entries(r.need).every(([k, n]) => (K.stock[k] || 0) >= n);

export function updKitchen(dt) {
  const G = ctx.G, K = G.kitchen, P = G.player, gr = G.gr;
  let cooks = G.helpers.filter(h => h.state === 'work' && h.target && h.target.kind === 'cook').length;
  if (P.state === 'work' && P.target && P.target.kind === 'kitchen') cooks++;
  const r = RECIPES.find(q => canCook(K, q));
  K.on = cooks > 0 && !!r;
  if (K.on) {
    K.t += dt * (cooks > 1 ? 1.5 : 1); K.steam -= dt;
    if (K.steam <= 0) { K.steam = .2; ctx.fx.steam(gr.wx(K.x) - .18, .88, gr.wz(K.y) - .12); }
    if (K.t >= TUNE.cookTime) {
      K.t = 0; for (const [k, n] of Object.entries(r.need)) K.stock[k] -= n;
      G.made++; serve(r.dish, r.value); updStock(); updHud();
    }
  } else if (!cooks && r) {
    K.nag -= dt;
    if (K.nag <= 0) { K.nag = 6; ctx.fx.float('りょうりする人が いないよ', { x: gr.wx(K.x), z: gr.wz(K.y) }, 1.7, 'warn'); }
  }
  K.lid.position.y = .78 + (K.on ? Math.abs(Math.sin(ctx.t * 14)) * .04 : 0);
  K.glow.material.emissiveIntensity = K.on ? 1.3 + Math.sin(ctx.t * 20) * .3 : .15;
}

// 調理台の上に、ためた物を少し見せる
export function updStock() {
  const K = ctx.G.kitchen, s = K.stock; K.sv.clear();
  for (let i = 0; i < Math.min(3, s.fish || 0); i++) { const f = item('fish'); f.position.set(.16, .53 + i * .11, -.16 + (i % 2) * .04); f.rotation.y = (i % 2) * .4; K.sv.add(f); }
  for (let i = 0; i < Math.min(3, s.ice || 0); i++) { const c = item('ice'); c.position.set(.38, .53 + i * .19, -.2); K.sv.add(c); }
  for (let i = 0; i < Math.min(2, s.wood || 0); i++) { const w = item('wood'); w.position.set(-.18, .53 + i * .12, .18); K.sv.add(w); }
}

// テーブルに料理を出す（いっぱいなら、すぐにぎわいに）
export function serve(kind, val) {
  const G = ctx.G, T2 = G.table; if (T2.dishes.length >= 4) { addNigi(val); return; }
  const used = new Set(T2.dishes.map(d => d.i)); let i = 0; while (used.has(i)) i++;
  const m = item(kind); m.position.set(G.gr.wx(T2.x) + SPOTS[i][0], .445, G.gr.wz(T2.y) + SPOTS[i][1]); m.scale.setScalar(.01);
  G.world.add(m); T2.dishes.push({ m, i, age: 0, val });
}

export function updTable(dt) {
  const G = ctx.G, T2 = G.table;
  for (let i = T2.dishes.length - 1; i >= 0; i--) {
    const d = T2.dishes[i]; d.age += dt; d.m.scale.setScalar(Math.max(.01, ease(Math.min(1, d.age * 3))));
    if (d.age > TUNE.dishLife) {
      G.world.remove(d.m); T2.dishes.splice(i, 1); ctx.fx.hearts(d.m.position);
      ctx.fx.float('+' + d.val + ' にぎわい', d.m.position, 1); addNigi(d.val);
    }
  }
}

export function addNigi(n) {
  const G = ctx.G; G.nigi += n;
  while (G.lv < LV.length - 1 && G.nigi >= LV[G.lv + 1]) { G.lv++; levelUp(); }
  updHud();
}

function levelUp() {
  const G = ctx.G, i = G.lv - 2;
  if (BY_LV[G.lv]) G.driftQ.push(BY_LV[G.lv]);
  if (i < G.slots.length) {
    const type = DECOS[i % DECOS.length]; G.buildQ.push({ slot: G.slots[i], type });
    ctx.fx.toast('にぎわい Lv' + G.lv + '！ ' + DNAME[type] + 'が たったよ');
  } else ctx.fx.toast('にぎわい Lv' + G.lv + '！');
}
