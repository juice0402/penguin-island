// ペンギン島：作業台の きせかえ（作る）と そめる（12/15）。札の 形と ボタンは craft.js
// 作る：data/wear.js の cost の 行（lv と stage まで まつ・まだの物は 次の Lv・次の 段階の物まで ？？？ で 出す）。id は 'w:' + id
// そめる：手に入れた物を dye の 色に（DYES の 材料）。id は 'd:' + id + '~' + 色
// カードの 行：{ id, name, cost, desc, made, locked, lockTx, icon }
import { ctx } from './state.js';
import { WEAR, WEAR_OF, DYES } from './data/wear.js';
import { hasWear, giveWear, wearName } from './wear.js';
import { wearIcon } from './wearicon.js';

export const WMAKE = WEAR.filter(w => w.cost);
const lv = () => ctx.G.lv, st = () => ctx.G.stage || 1;
export const wReady = w => (!w.lv || lv() >= w.lv) && (!w.stage || st() >= w.stage);
const near = w => (!w.lv || lv() + 1 >= w.lv) && (!w.stage || st() + 1 >= w.stage);   // 次の Lv・段階の物まで 見せる（目標に なる）
const pay = c => Object.entries(c).every(([k, n]) => (ctx.G.kitchen.stock[k] || 0) >= n);
const rank = r => r.made ? 3 : r.locked ? 2 : pay(r.cost) ? 0 : 1;

export function wearRows() {
  return WMAKE.filter(w => wReady(w) || near(w)).map(w => ({
    id: 'w:' + w.id, name: w.name, cost: w.cost, desc: w.desc, made: hasWear(w.id), locked: !wReady(w), icon: wearIcon(w.id),
    lockTx: w.lv && lv() < w.lv ? 'Lv' + w.lv + 'で' : '島が 大きくなったら',
  })).sort((a, b) => rank(a) - rank(b));
}
// そめる：手に入れた物ごとに まだの 色（色は 材料を 手に入れたことが ある物から）
export function dyeRows() {
  const seen = k => ctx.G.unlock.has(k) || (ctx.G.kitchen.stock[k] || 0) > 0, out = [];
  for (const w of WEAR) if (hasWear(w.id)) for (const d of w.dye || []) {
    const key = w.id + '~' + d, D = DYES[d], open = Object.keys(D.cost).every(seen);
    out.push({ id: 'd:' + key, name: wearName(key), cost: D.cost, desc: D.name + 'に そめる', made: hasWear(key), locked: !open, lockTx: D.name + 'の 材料が まだ', icon: wearIcon(open ? key : w.id) });
  }
  return out.sort((a, b) => rank(a) - rank(b));
}
// まだ 作れない 物の うち いちばん 近い 物の 条件（「Lv3で」・「島が 大きくなったら」）。ぜんぶ 作れるなら ''
export function wearWait() {
  const ws = WMAKE.filter(w => !wReady(w)); if (!ws.length) return '';
  const lvs = ws.filter(w => w.lv && lv() < w.lv).map(w => w.lv);
  return lvs.length ? 'Lv' + Math.min(...lvs) + 'で' : '島が 大きくなったら';
}
export const wearCan = () => WMAKE.some(w => wReady(w) && !hasWear(w.id) && pay(w.cost));
// タブの ひし形：作れるように なって まだ 見ていない きせかえ（きせかえの タブから はなれると 消える・G.unlock の 'v_w_' + id）
export const wearFresh = () => WMAKE.some(w => wReady(w) && !hasWear(w.id) && !ctx.G.unlock.has('v_w_' + w.id));
export function seeWear() { for (const w of WMAKE) if (wReady(w) && !hasWear(w.id)) ctx.G.unlock.add('v_w_' + w.id); }

// 作る（w:id）・そめる（d:id~色）。できたら true
export function makeWear(id) {
  const G = ctx.G, dye = id.startsWith('d:'), key = id.slice(2), [wid, d] = key.split('~'), w = WEAR_OF[wid];
  if (!w || hasWear(key)) return false;
  const cost = dye ? DYES[d]?.cost : w.cost; if (!cost || !pay(cost) || (dye ? !hasWear(wid) : !w.cost || !wReady(w))) return false;
  for (const [k, n] of Object.entries(cost)) G.kitchen.stock[k] -= n;
  const first = !WEAR.some(q => hasWear(q.id)); giveWear(key);
  if (first) ctx.fx.toast('なかまの 札で 着られるよ');
  return wearName(key);
}
