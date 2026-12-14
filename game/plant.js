// ペンギン島：苗木と 植林（島を深くする D）
// 木を切ると ときどき 苗木（TUNE.sapChance・TUNE.sapStage の段階から）→ 建てるモードの「苗木」で 好きな所に 植える
// → TUNE.sapDays 日の 夜明けに 雪の木に なる（ほれる物・夜明けに 生えなおす）。植えて 木になった所は G.planted（セーブ）
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { addStock, updStock } from './kitchen.js';
import { mkIce } from './world.js';
import { removeB } from './build.js';
import { updHud, flyBar } from './hud.js';
import { sfx } from './sound.js';

// 木を切った（jobs.js の hitIce）：ときどき 苗木を ためた物へ
export function sapDrop(e) {
  const G = ctx.G; if ((G.stage || 1) < TUNE.sapStage || ctx.rnd() >= TUNE.sapChance) return;
  if (!addStock('sapling', 1)) return;
  ctx.fx.float('苗木+1', e.pos, 1.6);
  if (!G.unlock.has('sapling')) { G.unlock.add('sapling'); ctx.fx.toast('苗木 ゲット！ 植えられるよ'); document.getElementById('buildBtn')?.classList.add('new'); }
  updStock(); updHud();
  if (e === G.player) flyBar('sapling', e.pos);
}

// 苗木の 芽の 大きさ（植えた日から）
export function sproutSize(b) {
  const s = b.m.userData.sprout; if (!s) return;
  const age = Math.max(0, ctx.G.day - (b.day ?? ctx.G.day)); s.scale.setScalar(.7 + .3 * Math.min(1, age / TUNE.sapDays));
}

// 夜明け（life.js）：日が たった 苗木は 雪の木に
export function growSaplings() {
  const G = ctx.G; let n = 0;
  for (const b of G.blds.filter(q => q.def.plant && !q.site)) {
    if (G.day - (b.day ?? G.day) < TUNE.sapDays) { sproutSize(b); continue; }
    const { x, y } = b; removeB(b, true);
    G.field.push([x, y, false, 'wood']); (G.planted ||= []).push([x, y]);
    mkIce(x, y, false, true, 'wood'); ctx.fx.chips({ x: G.gr.wx(x), z: G.gr.wz(y) }, 0x63c04a, 8, 1.2); n++;
  }
  if (n) { ctx.fx.toast(n > 1 ? '苗木が 木に なった！ ×' + n : '苗木が 木に なった！'); sfx('plant'); ctx.saveSoon?.(); }
}

// セーブから：植えて 木に なった所も 夜明けに 生えなおす
export function plantedField() {
  const G = ctx.G; for (const [x, y] of G.planted || []) if (!G.field.some(f => f[0] === x && f[1] === y)) G.field.push([x, y, false, 'wood']);
}
