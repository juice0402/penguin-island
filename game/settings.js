// ペンギン島：せっていの札（上の ⚙）。音の オンオフ（BGM と 効果音 いっしょ）と「最初から」・下に 音の クレジット
// まちがえて押さないように：⚙ → 最初から → たしかめ（なにが きえるか）→ ゲージが いっぱいになるまで ながおし
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { closePanel } from './hud.js';
import { closeBuild } from './buildui.js';
import { resetGame } from './save.js';
import { soundOn, setSound } from './sound.js';

const $ = id => document.getElementById(id);
let hold = null;   // ながおしの はじまり（ms）。押していないときは null

export function mountSettings() {
  mountSoundRow();
  $('setBtn').addEventListener('click', openSettings);
  $('sClose').addEventListener('click', closeSettings);
  $('sReset').addEventListener('click', () => ask(true));
  $('sNo').addEventListener('click', () => ask(false));
  $('setting').addEventListener('click', e => { if (e.target.id === 'setting') closeSettings(); });   // まわりを さわると とじる
  const b = $('sHold');
  b.addEventListener('pointerdown', e => {
    if (e.button > 0 || hold != null) return; e.preventDefault();
    hold = performance.now(); b.classList.add('on'); $('sTip').textContent = ''; requestAnimationFrame(step);
  });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => stop(true));
  b.addEventListener('click', e => { if (e.detail === 0) tip(); });   // キーボードなどの「押しただけ」は、ながおしを おしえるだけ
  b.addEventListener('contextmenu', e => e.preventDefault());
}

export function openSettings() {
  if (ctx.mode === 'build') closeBuild();
  closePanel(); ctx.fx.unselect(); ask(false); $('setting').hidden = false;
}
export function closeSettings() { stop(false); $('setting').hidden = true; }

// たしかめの画面を出す／もどす
function ask(on) {
  stop(false); $('sTip').textContent = '';
  $('sMain').hidden = $('sSound').hidden = $('sCredit').hidden = on; $('sAsk').hidden = !on;
  if (!on) return;
  const G = ctx.G, n = G.helpers.length, k = G.blds.length;
  $('sMsg').innerHTML = `<b>${G.day}日め</b>の 島が きえます` + (n || k ? `（なかま ${n}・建物 ${k}）` : '') + '<br>もとに もどせません';
}

function step() {
  if (hold == null) return;
  const p = Math.min(1, (performance.now() - hold) / (TUNE.resetHold * 1000));
  $('sHold').style.setProperty('--p', p);
  if (p < 1) { requestAnimationFrame(step); return; }
  hold = null; $('sTip').textContent = 'つくりなおし中…'; resetGame();
}
function stop(tell) {
  if (hold == null) return;
  const short = performance.now() - hold < TUNE.resetHold * 1000; hold = null;
  const b = $('sHold'); b.classList.remove('on'); b.style.setProperty('--p', 0);
  if (tell && short) tip();
}
function tip() { $('sTip').textContent = 'ぐーっと ながおし してね'; }

// 音の行（いまある .srow で 作る・CSS は 足さない）と クレジット
const CREDIT = '楽器の音：FluidR3_GM（Frank Wen・MIT）／効果音：Kenney・Wyzowl（CC0）';
function mountSoundRow() {
  const row = document.createElement('div'); row.className = 'srow'; row.id = 'sSound';
  row.innerHTML = '<div><b>音</b></div><button type="button" id="sSnd"></button>';
  const cr = document.createElement('div'); cr.className = 'srow'; cr.id = 'sCredit';
  cr.innerHTML = '<div><small></small></div>'; cr.querySelector('small').textContent = CREDIT;
  const sv = document.createElement('div'); sv.className = 'srow'; sv.id = 'sSave'; sv.hidden = true;   // セーブが できない 間だけ（save.js の badMark）
  sv.innerHTML = '<div><b>セーブ できていないよ</b></div>';
  $('sMain').before(sv, row); $('sAsk').after(cr);
  const b = $('sSnd'), show = () => { const o = soundOn(); b.textContent = o ? 'オン' : 'オフ'; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); };
  b.addEventListener('click', () => { setSound(!soundOn()); show(); });
  show();
}
