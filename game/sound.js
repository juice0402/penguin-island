// ペンギン島：音（BGM・ジングル・効果音）。エンジンの createAudio に、ゲームの できごとを つなぐ
// オンオフは localStorage の penguin-island-sound（セーブとは べつ・'0' のとき 鳴らさない）
import { createAudio } from '../engine/audio.js';
import { SOUND_FILES } from './data/sounds.js';
import { SFX } from './data/sfx.js';
import { TUNE } from './data/tune.js';
import { ctx } from './state.js';

const KEY = 'penguin-island-sound';
let on = true;
try { on = localStorage.getItem(KEY) !== '0'; } catch (e) { /* なにもしない */ }
const A = createAudio({ files: SOUND_FILES, on });

export const soundOn = () => on;
export function setSound(v) {
  on = !!v; A.setOn(on);
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* なにもしない */ }
}

// 画面の外の音は 小さく（はなれるほど）
function near(pos) {
  const el = ctx.stage.renderer.domElement, w = el.clientWidth, h = el.clientHeight;
  const [x, y] = ctx.camApi.project({ x: pos.x, y: 0, z: pos.z });
  const out = Math.max(0, -x, x - w, -y, y - h);
  return Math.max(0, 1 - out / (Math.max(w, h) * .6));
}

// できごとの音。pos：鳴った所（画面の外は 小さく）・k：大きさの かけ算（なかまの音は 小さめ など）
export function sfx(name, pos, k = 1) {
  const s = SFX[name]; if (!s || !on) return;
  try {
    let v = s.vol * k; if (pos) v *= Math.max(s.far || 0, near(pos));
    if (v < .02) return;
    const r = s.pitch ? 1 + (Math.random() * 2 - 1) * s.pitch : 1;   // 毎回 すこし 高さを ずらす（続いても 耳に つかない）
    if (s.tone) A.tone(name, { ...s.tone, f: s.tone.f * r, f2: (s.tone.f2 || s.tone.f) * r }, v, s.gap);
    else A.play(name, { vol: v, rate: r, gap: s.gap });
  } catch (e) { /* 音で ゲームは 止めない */ }
}
export function jingle(name) { if (on) try { A.jingle(name, SFX[name]?.vol ?? 1); } catch (e) { /* なにもしない */ } }
export function toastSound() { if (A.sinceJingle() > 6) sfx('toast'); }

// 毎こま：時こくで 曲を えらぶ（夕方から 夜の曲・ゆっくり クロスフェード）・大きさ
let mv = -1, sv = -1;
export function updSound() {
  const h = ctx.G.clock;
  A.music(h >= TUNE.bgmEve || h < TUNE.bgmMorn ? 'night' : 'day', TUNE.bgmFade);
  if (mv !== TUNE.bgmVol || sv !== TUNE.sfxVol) { mv = TUNE.bgmVol; sv = TUNE.sfxVol; A.setVol(mv, sv); }
}

// 画面の ボタンを おしたとき（ピッ）
export function mountSound() {
  document.addEventListener('pointerdown', e => { if (e.target.closest?.('button')) sfx('tap'); }, true);
}
