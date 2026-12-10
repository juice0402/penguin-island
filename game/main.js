// ペンギン島：はじまり（エンジンの部品をつないで、毎こま動かす）
import { createStage, makeRnd } from '../engine/core.js';
import { createCamera } from '../engine/camera.js';
import { createFx } from '../engine/fx.js';
import { createInput } from '../engine/input.js';
import { mountTunePanel, sceneName } from '../engine/tunepanel.js';
import { ctx } from './state.js';
import { TUNE, TUNE_UI } from './data/tune.js';
import { buildWorld, updWorld, landBounds } from './world.js';
import { updPlayer, onTapWorld } from './player.js';
import { updHelper } from './jobs.js';
import { updKitchen, updTable } from './kitchen.js';
import { updDrift } from './drift.js';
import { animEnt } from './penguins.js';
import { buildHud, updHud, hint } from './hud.js';
import { applyScene } from './scenes.js';

const $ = id => document.getElementById(id);
const stageEl = $('stage');
const stage = createStage(stageEl);
const camApi = createCamera(stage.cam);
Object.assign(ctx, { stage, scene: stage.scene, camApi, rnd: makeRnd(13) });
ctx.fx = createFx({ getWorld: () => ctx.G.world, rnd: ctx.rnd, fxEl: $('fx'), toastEl: $('toast'), camApi });
ctx.input = createInput({
  stage: stageEl, stickEl: $('stick'), knob: $('knob'), ghost: $('ghost'), onTap: onTapWorld,
  onDrag: (dx, dy) => camApi.pan(dx, dy), onPinch: r => camApi.zoomBy(r),
});
mountTunePanel({ btn: $('tuneBtn'), tune: TUNE, rows: TUNE_UI, label: 'ペンギン島の調整', toast: s => ctx.fx.toast(s), onChange: () => { applyControl(); layout(); } });

// 操作の形（タップかスティック）を表に合わせる
function applyControl() { ctx.input.setMode(TUNE.tapControl ? 'tap' : 'stick'); camApi.free = false; if (ctx.G) hint(); }

// 画面の大きさ・カメラの角度・映す範囲を合わせる
function layout() {
  if (!ctx.G) return;
  const w = stageEl.clientWidth, h = stageEl.clientHeight; stage.renderer.setSize(w, h, false);
  const top = $('hud').getBoundingClientRect().bottom + 6, bot = h - $('hint').getBoundingClientRect().top + 6;
  $('toast').style.top = (top + 4) + 'px';
  camApi.setAngles(TUNE.camYaw, TUNE.camEl); camApi.setView(w, h, top, bot); landBounds();
  camApi.zoomTiles(TUNE.viewTiles, 11.5); camApi.follow(ctx.G.player.pos, 1);
  ctx.input.placeGhost(Math.max(84, Math.min(130, w * .24)), h - bot - 84);
}

let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; ctx.t += dt;
  const G = ctx.G;
  if (G) {
    updPlayer(dt); for (const h of G.helpers) updHelper(h, dt);
    updKitchen(dt); updTable(dt); updDrift(dt); updWorld(dt);
    animEnt(G.player, dt); for (const h of G.helpers) animEnt(h, dt);
    if (!camApi.free) camApi.follow(G.player.pos, Math.min(1, dt * 5));
    ctx.fx.update(dt);
  }
  stage.renderer.render(stage.scene, stage.cam);
}

applyControl(); buildHud(); buildWorld(); updHud(); hint(); layout();
new ResizeObserver(layout).observe(stageEl);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
$('loading').hidden = true;
applyScene(sceneName);
requestAnimationFrame(frame);
