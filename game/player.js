// ペンギン島：リーダー（タップした所へ行って仕事をする）と、タップの行き先
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { D4 } from '../engine/grid.js';
import { actKind } from './world.js';
import { tileOf, faceTo, restack } from './penguins.js';
import { stepPath, goAdj, goNear, goTo, rectAdj, nearestIce, hitIce, catchFish, deliver } from './jobs.js';
import { siteFor, arriveCarry, workBuild } from './carry.js';
import { bAt, ready, center, stillNeed, pierFront } from './build.js';
import { tapBoat, boatHere } from './visits.js';
import { NEED } from './data/tools.js';
import { claimDish, eatDish, iname, stockFull } from './kitchen.js';
import { contestOn } from './contest.js';
import { goPlayAt, updPlay, arriveLife } from './life.js';
import { tapSeal } from './events.js';
import { putOnChute } from './logistics.js';
import { pickupAt } from './drift.js';
import { hint, openPanel, closePanel, panelOf, fullHint, closeCrew } from './hud.js';
import { hasTool, power, openCraft, closeCraft } from './craft.js';
import { whyIdle, workTick, workOf, autoInfo } from './works.js';
import { endPlay } from './yuge.js';
import { tapTraveler } from './traveler.js';
import { nod, emote } from './emote.js';
import { poke } from './acts.js';

const rest = P => { P.state = 'idle'; P.target = null; endPlay(P); };

// 止まったとき、となりの物を使う（場面の確かめ用）
export function autoAct(P) {
  const [x, y] = tileOf(P);
  for (const [dx, dy] of D4) {
    const k = actKind(x + dx, y + dy);
    if (k === 'ice' || k === 'fish' || k === 'kitchen') { P.target = { x: x + dx, y: y + dy, kind: k }; P.state = 'work'; P.t = 0; faceTo(P, x + dx, y + dy); if (k === 'kitchen') deliver(P); return; }
  }
}

export function updPlayer(dt) {
  const P = ctx.G.player; P.moving = false; if (P.pop > 0) P.pop -= dt;   // 建物を置かれて ぴょんした あと
  if (P.state === 'walk') { P.moving = true; pickupAt(P); if (stepPath(P, dt, TUNE.walk * (ctx.G.slow || 1))) arriveP(P); }
  else if (P.state === 'work') workP(P, dt);
  else if (P.state === 'play') updPlay(P, dt, rest);
  updSelect(P);
}

// 向かっている物・しごと中の物（なかまの札をひらいているときは、その子）を うすく光らせる
// 物が 立っている所は 物を 光らせずに、足もとの 地面を 少し大きめに 光らせる（12/14 しょーくん）
const TALL = { ice: 1, kitchen: 1, table: 1, bench: 1, site: 1, build: 1, net: 1, craft: 1 };
function updSelect(P) {
  const tg = P.target, gr = ctx.G.gr, h = panelOf();
  if (h && h.P.root.visible) { ctx.fx.select(h.pos.x, h.pos.z, 1); return; }
  if ((P.state === 'walk' || P.state === 'work') && tg && tg.x !== undefined && tg.kind !== 'walk') {
    const b = bAt(tg.x, tg.y);
    if (b && !b.def.road && !b.def.chute) { const c = center(b); ctx.fx.select(c.X, c.Z, 0); }
    else ctx.fx.select(gr.wx(tg.x), gr.wz(tg.y), 0, TALL[tg.kind] ? TUNE.selRim : .98, TALL[tg.kind] ? TUNE.selGlow : 1);
  } else ctx.fx.unselect();
}

function arriveP(P) {
  const tg = P.target, G = ctx.G;
  if (!tg || tg.kind === 'walk') { rest(P); return; }
  if (tg.kind === 'play') { if (!arriveLife(P)) rest(P); return; }
  // 工事は、材料がそろうまで 取りに行って 入れて、そろったら トントン
  const jb = P.job && P.job.b, again = e => { if (jb && jb.site && siteFor(e, jb)) return; rest(e); };
  if (arriveCarry(P, again)) { hint(); return; }
  if (tg.kind === 'drop') { deliver(P); rest(P); return; }
  if (tg.kind === 'trade') { faceTo(P, tg.x, tg.y); rest(P); if (boatHere()) openCraft('trade'); return; }   // 行商の舟（着いたとき もう 帰っていたら 開かない）
  if (tg.kind === 'bench') { const told = G.toldCook; G.toldCook = true; faceTo(P, tg.x, tg.y); deliver(P); G.toldCook = told; rest(P); openCraft(); return; }
  if (tg.kind === 'chute') {
    const c = G.chutes.get(G.gr.key(tg.x, tg.y)); faceTo(P, tg.x, tg.y);
    if (c && P.carry.length) { putOnChute(c, P.carry); P.carry = []; ctx.fx.float('すーっ', P.pos, 1.2, 'sfx'); restack(P); }
    rest(P); return;
  }
  if (tg.kind === 'ice' && !G.ice.has(G.gr.key(tg.x, tg.y))) { nextIce(P); return; }
  P.state = 'work'; P.t = 0; faceTo(P, tg.x, tg.y); if (tg.kind === 'kitchen') deliver(P);
}

function workP(P, dt) {
  const tg = P.target, G = ctx.G;
  if (tg.kind === 'ice') {
    const b = G.ice.get(G.gr.key(tg.x, tg.y)); if (!b) { nextIce(P); return; }
    if (!b.p && stockFull(b.give)) { full(P); return; }   // 上の欄が いっぱい（12/14・氷づけの なかまは 助ける）
    P.t += dt; if (P.t >= TUNE.iceHit) { P.t = 0; if (hitIce(b, P)) nextIce(P); }
  } else if (tg.kind === 'fish' || tg.kind === 'ofish') {
    const big = tg.kind === 'ofish';
    if (stockFull(big ? 'bigfish' : 'fish') && !contestOn()) { full(P); return; }
    P.t += dt; if (P.t >= (big ? TUNE.oFishTime : TUNE.fishTime)) { P.t = 0; catchFish(P, tg, big ? 'bigfish' : 'fish'); }
  } else if (tg.kind === 'kitchen') { if (P.carry.length) deliver(P); }
  else if (tg.kind === 'table') {
    // テーブルの料理を、ひとつずつ食べる
    if (!P.eatD || !P.eatD.m.parent) { P.eatD = claimDish(P); P.t = 0; if (!P.eatD) { nod(P); emote(P, 'heart'); rest(P); return; } }   // ごちそうさま（リーダーは しゃべらない）
    P.t += dt; if (P.t >= TUNE.eatTime) { eatDish(P.eatD, P); P.eatD = null; }
  } else if (tg.kind === 'build') { if (workBuild(P, dt)) { rest(P); hint(); } }
  else if (tg.kind === 'craft') {
    // 工房：材料が なくなるか、いっぱいに なるまで 働く
    const b = bAt(tg.x, tg.y); if (workTick(P, b, dt)) { const w = b && b.def.work && whyIdle(b); if (w) ctx.fx.float(w, P.pos, 1.5, 'warn'); rest(P); }
  }
}

// ほり終わったら：TUNE.autoIceReach が 0 なら そこで休む（タップした氷だけ・12/12）。1 より上なら となり→近くの氷へ 続けてほる
function nextIce(P) {
  if (TUNE.autoIceReach <= 0) { rest(P); return; }
  const G = ctx.G, [x, y] = tileOf(P);
  for (const [dx, dy] of D4) {
    const b = G.ice.get(G.gr.key(x + dx, y + dy));
    if (b && b.grow >= 1) { P.target = { x: b.x, y: b.y, kind: 'ice' }; P.state = 'work'; P.t = 0; faceTo(P, b.x, b.y); return; }
  }
  const b = nearestIce(P);
  if (b && Math.abs(b.x - x) + Math.abs(b.y - y) <= TUNE.autoIceReach && goAdj(P, b.x, b.y, 'ice')) return;
  rest(P);
}

// 上の欄が いっぱい（12/14〜 リーダーは 運ばない）
function full(P) { rest(P); ctx.fx.float('いっぱい', P.pos, 1.5, 'warn'); fullHint(); }

// タップ：なかまなら札をひらく。ほかは、そこへ行って仕事をする
export function onTapWorld(cx, cy) {
  const G = ctx.G, gr = G.gr, P = G.player, fx = ctx.fx;
  const pk = ctx.camApi.pick(ctx.stage.renderer.domElement, G.pick, cx, cy);
  if (!pk) return;
  if (pk.kind === 'helper') { closeCraft(); openPanel(pk.h); fx.mark(pk.h.pos.x, pk.h.pos.z); poke(pk.h); return; }   // なかまの はんのう（acts.js）
  if (pk.kind === 'seal') { tapSeal(); return; }   // できごとの アザラシ
  if (pk.kind === 'boat') { closePanel(); closeCraft(); tapBoat(); return; }   // 行商の舟
  if (pk.kind === 'traveler') { tapTraveler(); return; }   // 旅のペンギン
  closePanel(); closeCraft(); closeCrew();
  const [x, y] = pk.kind === 'ground' ? gr.tileAt(pk.x, pk.z) : [pk.x, pk.y];
  const k = actKind(x, y); if (!k) return;
  fx.mark(gr.wx(x), gr.wz(y)); hint();
  endPlay(P); if (P.eatD?.claim === P) P.eatD.claim = null; P.eatD = null;
  if (k === 'walk' || (k === 'chute' && !P.carry.length)) {
    const [sx, sy] = tileOf(P), p = gr.bfs(sx, sy, new Set([gr.key(x, y)]));
    if (p) { P.path = p; P.target = { kind: 'walk', x, y }; P.stand = [x, y]; P.state = 'walk'; }
    else fx.toast('行けないよ');
    return;
  }
  // 道具が まだないとき（つり穴はつりざお・氷はピッケル）
  const iceB = k === 'ice' && G.ice.get(gr.key(x, y));
  if ((k === 'fish' && !hasTool('rod')) || (iceB && !power(iceB.give))) {
    const t = k === 'fish' ? 'つりざお' : NEED[iceB.give] || 'ピッケル';
    fx.float(t + 'が いるよ', P.pos, 1.5, 'warn'); hint('「作る」で ' + t + 'を 作ろう'); return;
  }
  // 上の欄が いっぱいなら 行かない（釣り大会の間は つる）
  const fk = iceB ? (iceB.p ? null : iceB.give) : k === 'fish' ? 'fish' : null;
  if (fk && stockFull(fk) && !(fk === 'fish' && contestOn())) { fx.float('いっぱい', P.pos, 1.5, 'warn'); fullHint(); return; }
  const b = bAt(x, y);
  if (k === 'site') {
    if (siteFor(P, b)) return;
    if (ready(b)) { fx.toast('行けないよ'); return; }
    fx.float(Object.entries(stillNeed(b)).map(([k, n]) => iname(k) + n).join(' ') + ' たりない', P.pos, 1.5, 'warn'); hint(); return;
  }
  if (k === 'bld') {
    // 桟橋：沖づり（桟橋の上に立って 前の海へ）
    if (b.def.pier && !b.site) {
      if (!hasTool('orod')) { fx.float('沖づりの竿が いるよ', P.pos, 1.5, 'warn'); hint('「作る」で 沖づりの竿を 作ろう'); return; }
      if (stockFull('bigfish') && !contestOn()) { fx.float('いっぱい', P.pos, 1.5, 'warn'); fullHint(); return; }
      const [fx2, fy2] = pierFront(b); if (goTo(P, b.x, b.y, fx2, fy2, 'ofish')) return;
      fx.toast('だれか いるよ'); return;
    }
    // ひとりでに できる工房（塩田）は ようすだけ
    if (b.def.work && !b.site && workOf(b).auto) { const c = center(b); fx.float(autoInfo(b), { x: c.X, z: c.Z }, 1.4, whyIdle(b) ? 'warn' : undefined); return; }
    if (b.def.work && !b.site) {
      const w = whyIdle(b); if (w) { fx.float(w, P.pos, 1.5, 'warn'); return; }
      if (goNear(P, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'craft')) return;
    }
    if (b.def.home && !b.site) homeInfo(b);   // おうちは だれの おうちか（12/15 しょーくん「タップしたら 出る」）
    if (b.def.play && !P.carry.length && goPlayAt(P, b)) return;
    if (b.def.drop && P.carry.length && goNear(P, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'drop')) return;
    if (goNear(P, rectAdj(b.x, b.y, b.w, b.h), b.x, b.y, 'walk')) return;
    fx.toast('行けないよ'); return;
  }
  if (goAdj(P, x, y, k)) return;
  // かこまれた氷をタップしたら、いちばん近い「ほれる氷」へ
  if (k === 'ice') {
    let best = null, bd = 1e9;
    for (const q of G.ice.values()) { if (!gr.adj(q.x, q.y).length) continue; const d = Math.abs(q.x - x) + Math.abs(q.y - y); if (d < bd) { bd = d; best = q; } }
    if (best && goAdj(P, best.x, best.y, 'ice')) return;
  }
  fx.toast('行けないよ');
}

// おうちの 上に「〇〇の おうち」（12/15 しょーくん：いつも 出さずに タップしたときだけ）
function homeInfo(b) {
  const n = ctx.G.helpers.filter(h => h.home === b).map(h => h.name), c = center(b);
  ctx.fx.float(n.length ? n.join('と ') + 'の おうち' : 'あいてるよ', { x: c.X, z: c.Z }, 1.7);
}
