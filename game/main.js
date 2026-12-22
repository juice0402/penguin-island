// ペンギン島：はじまり（エンジンの部品をつないで、毎こま動かす）
import { shot, shotDt, shotCam, shotSetup, shotPose } from './shots.js';   // ストアの スクショ（webdriver の ときだけ・いちばん 先に）
import { createStage, makeRnd } from '../engine/core.js';
import { createVoxBatch } from '../engine/voxbatch.js';
import { createPace } from '../engine/pace.js';
import { createCamera } from '../engine/camera.js';
import { createFx } from '../engine/fx.js';
import { createInput } from '../engine/input.js';
import { mountTunePanel, sceneName, isDev } from '../engine/tunepanel.js';
import { ctx } from './state.js';
import { TUNE, TUNE_UI } from './data/tune.js';
import { ITEMS } from './data/items.js';
import { buildWorld, updWorld, landBounds } from './world.js';
import { updPlayer, onTapWorld } from './player.js';
import { updHelper } from './jobs.js';
import { updKitchen, updTable, addNigi, updStock } from './kitchen.js';
import { updDrift } from './drift.js';
import { updChutes, updNets } from './logistics.js';
import { updClock, setClock } from './life.js';
import { updBuild } from './build.js';
import { mountBuildUi, buildTap, grabGhost, grabMove, grabEnd, updBuildUi } from './buildui.js';
import { animEnt } from './penguins.js';
import { buildHud, updHud, hint, updPanel, closePops, placeToast } from './hud.js';
import { applyScene, addFriend } from './scenes.js';
import { loadGame, autoSave, initSave, resetGame, saveGame, snapshot, stopSave, shelveSave, skipSave, sceneFixed } from './save.js';
import { mountSettings } from './settings.js';
import { updSound, sfx, toastSound, mountSound } from './sound.js';
import { toastIcon } from './toasticon.js';
import { updMood } from './mood.js';
import { updTalk } from './talk.js';
import { updActs } from './acts.js';
import { updSocial } from './social.js';
import { updObjs } from './objact.js';
import { mountCraft } from './craft.js';
import { mountWear, updWear, wearOpen } from './wear.js';
import { updStage } from './stage.js';
import { updMeisho } from './meisho.js';
import { newRndKey } from './rndland.js';
import { updWorks } from './works.js';
import { updYuge } from './yuge.js';
import { STAGES } from './data/stages.js';
import { updEvents, startEv } from './events.js';
import { sites, siteLook } from './build.js';
import { initGC, updGC } from './gamecenter.js';
import { updSpread } from './spread.js';

const $ = id => document.getElementById(id);
const stageEl = $('stage');
const stage = createStage(stageEl, { sky: 0xdde2ff, ground: 0x8a8fd4 });   // 空の光は うすいラベンダー（雪のかげが 青むらさきに）
const camApi = createCamera(stage.cam), vox = createVoxBatch(stage.scene);   // vox：箱を材料ごとに まとめて描く
Object.assign(ctx, { stage, scene: stage.scene, camApi, rnd: makeRnd(13), mode: null });
ctx.fx = createFx({ getWorld: () => ctx.G.world, rnd: ctx.rnd, fxEl: $('fx'), toastEl: $('toast'), camApi, onToast: s => { toastSound(s); toastIcon($('toast'), s); } });
ctx.input = createInput({
  stage: stageEl, stickEl: $('stick'), knob: $('knob'), ghost: $('ghost'),
  onTap: (x, y) => { sfx('tapWorld'); if (ctx.mode !== 'build' && closePops()) return; return ctx.mode === 'build' ? buildTap(x, y) : onTapWorld(x, y); },   // もちものが ひらいていたら とじるだけ
  onDrag: (dx, dy) => camApi.pan(dx, dy), onPinch: r => camApi.zoomBy(r),
  onGrab: (x, y) => ctx.mode === 'build' && grabGhost(x, y), onGrabMove: grabMove, onGrabEnd: grabEnd,   // 建てる見本を ひっぱる
});
// 確かめ用のボタン（?dev=1 の調整パネルの下）
const more = () => { const s = ctx.G.kitchen.stock; for (const k in ITEMS) { s[k] = (s[k] || 0) + 10; ctx.G.unlock.add(k); } updStock(); updHud(); };
const bigFill = () => { for (const b of sites()) if (b.def.big) { b.have = { ...b.def.cost }; siteLook(b); } };   // 大工事の材料を ぜんぶ入れる
const ev = (id, h) => () => { startEv(id); setClock(h); };
const stagePlus = () => { const G = ctx.G; if (STAGES[(G.stage || 1) + 1]) { G.stage = (G.stage || 1) + 1; const l = STAGES[G.stage].land; if (l) G.driftQ.push({ land: l, toast: '大きな 土地が くる！' }); updHud(); ctx.fx.toast(STAGES[G.stage].name); } };   // 大工事なしで 段階を上げる（確かめ用）
mountTunePanel({
  btn: $('tuneBtn'), tune: TUNE, rows: TUNE_UI, label: 'ペンギン島の調整', toast: s => ctx.fx.toast(s), onChange: layout,
  actions: [['にぎわい+5', () => addNigi(5)], ['なかま+1', addFriend], ['材料+10', more], ['あさ', () => setClock(6.2)], ['ゆうがた', () => setClock(17.5)], ['よる', () => setClock(21.1)], ['大工事の材料', bigFill], ['ふぶき', ev('storm', 9.9)], ['オーロラ', ev('aurora', 19.3)], ['アザラシ', ev('seals', 8)], ['流れ星', ev('star', 20.2)], ['宝の流氷', ev('treasure', 7.9)], ['行商', ev('peddler', 7.9)], ['クジラ', ev('whale', 8.9)], ['大漁', ev('bigcatch', 6.1)], ['ダイヤモンドダスト', ev('dust', 6.1)], ['旅のペンギン', ev('traveler', 7.9)], ['釣り大会', ev('contest', 8.9)], ['雪まつり', ev('matsuri', 15.9)], ['小さな土地', () => ctx.G.driftQ.push({ land: newRndKey(), toast: '小さな 土地が くる！' })], ['段階+1', stagePlus], ['最初から', resetGame]],
});

// 画面の大きさ・カメラの角度・映す範囲を合わせる
function layout() {
  if (!ctx.G) return;
  const w = stageEl.clientWidth, h = stageEl.clientHeight; stage.renderer.setSize(w, h, false);
  const top = $('hud').getBoundingClientRect().bottom + 6, bot = h - $('dockSpace').getBoundingClientRect().top + 6;   // 下は 建てる の高さぶん あける
  placeToast(top + 4);   // くわしくが 開いていれば その下（回したときも）
  camApi.setAngles(TUNE.camYaw, TUNE.camEl); camApi.setView(w, h, top, bot); landBounds();
  camApi.zoomTiles(TUNE.viewTiles, 11.5); camApi.follow(ctx.G.player.pos, 1);
}

// こまの 早さ：60こま まで・重い 端末では 画の こまかさを 下げる（場面の 確かめでは 下げない＝スクショを そろえる）
const pace = createPace(stage.renderer, { adapt: !sceneName });
// こまの中で エラーが出ても 描くのは止めない。120こま続いたら 開き直す（1分の間に2回目なら セーブを よけて 最初から）
let errN = 0;
const gl = stage.renderer.getContext();
function crashed() {
  stopSave(); let n = 0;
  try { n = +sessionStorage.getItem('pi-crash') || 0; sessionStorage.setItem('pi-crash', n + 1); } catch (e) { /* なにもしない */ }
  if (n >= 1) {
    if (sceneFixed) { errN = -1e9; console.error('場面が うごかない'); return; }   // 場面（?scene=）は 本当の セーブに さわらない・開き直さない（12/15 Codex #7 の 2）
    if (!shelveSave()) skipSave();   // よけられなければ この回は セーブを 読まない（開き直しを くりかえさない）
  }
  location.reload();
}
setTimeout(() => { try { sessionStorage.removeItem('pi-crash'); } catch (e) { /* なにもしない */ } }, 60000);
function frame(now) {
  requestAnimationFrame(frame);
  const dt = shot ? shotDt() : pace.step(now); if (dt < 0) return;   // 1秒に 60こま まで（12/14）・ストアの スクショは 決まった こまで 止める
  if (shot && ctx.G) shotPose(ctx.G);   // ストアの スクショ：ならびを 決め打ち（12/22）
  try { tick(dt); errN = 0; } catch (e) { if (!errN) console.error(e); if (++errN > 120) crashed(); }
  if (shot && ctx.G) shotCam(camApi, ctx.G);
  if (lostSec >= 0 || gl.isContextLost()) return;   // WebGL が 消えている間は 描かない（消えた すぐあとは 知らせが まだで、three.js が シェーダーを 作ろうとして エラーに なる）
  vox.sync(); stage.renderer.render(stage.scene, stage.cam);
}
// 1こま分の うごき
function tick(dt) {
  const G = ctx.G; ctx.t += dt;
  if (G) {
    updClock(dt); updEvents(dt);   // できごとは 空の色の あと
    updPlayer(dt); for (const h of G.helpers) updHelper(h, dt);
    updKitchen(dt); updTable(dt); updDrift(dt); updChutes(dt); updNets(dt); updWorld(dt); updTalk(dt); updActs(dt); updSocial(dt); updObjs(dt); updBuild(dt); updStage(dt); updMeisho(dt); updWorks(dt); updYuge(dt);
    updSpread(dt);   // なかま どうしが 重ならない（12/22）
    animEnt(G.player, dt); for (const h of G.helpers) animEnt(h, dt);
    if (ctx.mode !== 'build' && G.player.moving && !wearOpen()) camApi.keep(G.player.pos, .2, .18, Math.min(1, dt * 6));   // 歩いていて はしに来たときだけ ずらす
    updWear(dt);   // きせかえの 札の 子に ついていく（12/15）
    ctx.fx.update(dt); updMood(dt); updPanel(dt); updBuildUi(); autoSave(dt); updSound(); updGC(dt);
  }
}

ctx.input.setMode('tap');
buildHud(); mountBuildUi(); mountCraft(); mountWear(); mountSettings(); mountSound(); buildWorld(); updHud(); hint(); layout();
new ResizeObserver(layout).observe(stageEl);
new ResizeObserver(layout).observe($('hud'));   // 上の帯の 行が ふえたとき（12/14）
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
$('loading').hidden = true;
let loaded = false, again = false;   // こわれたセーブは よけて（キー＋-bad）開き直す → 最初から
try { loaded = loadGame(); } catch (e) { console.error(e); stopSave(); if (!shelveSave()) skipSave(); again = true; location.reload(); }
if (!loaded) applyScene(sceneName);
// よけた ことは 開き直した あとの ページで 1回だけ 知らせる（12/15 Codex #7 の 5）
try { if (!again && sessionStorage.getItem('pi-shelved')) { sessionStorage.removeItem('pi-shelved'); ctx.fx.toast('セーブが よめず 新しい島に'); } } catch (e) { /* なにもしない */ }   // セーブがあれば つづきから（場面のときは読まない）
initSave(); hint(); camApi.follow(ctx.G.player.pos, 1);
if (shot) shotSetup({ setClock }); else initGC();   // Game Center（アプリの 中だけ・12/15）
// WebGL が消えたとき（ホームに戻って しばらくあと など）：three.js が描きなおす。見えているのに3秒もどらなければ、セーブして開き直す
let lostSec = -1;
stage.renderer.domElement.addEventListener('webglcontextlost', () => { lostSec = 0; });
stage.renderer.domElement.addEventListener('webglcontextrestored', () => { lostSec = -1; layout(); });
setInterval(() => { if (lostSec >= 0 && !document.hidden && ++lostSec >= 3) { saveGame(); location.reload(); } }, 1000);
if (isDev) { window.__ctx = ctx; window.__step = (n, dt = .05) => { for (let i = 0; i < n; i++) tick(dt); }; window.__saveNow = () => saveGame(true); window.__vox = vox; window.__snap = snapshot; window.__pace = pace; }   // 確かめ用（?dev=1 のときだけ）
requestAnimationFrame(frame);
