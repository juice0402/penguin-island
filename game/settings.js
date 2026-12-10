// ペンギン島：せっていの札（上の ⚙）。いまは「最初から」だけ
// まちがえて押さないように：⚙ → 最初から → たしかめ（なにが きえるか）→ ゲージが いっぱいになるまで ながおし
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { closePanel } from './hud.js';
import { closeBuild } from './buildui.js';
import { resetGame } from './save.js';

const $ = id => document.getElementById(id);
let hold = null;   // ながおしの はじまり（ms）。押していないときは null

export function mountSettings() {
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
  $('sMain').hidden = on; $('sAsk').hidden = !on;
  if (!on) return;
  const G = ctx.G, n = G.helpers.length, k = G.blds.length;
  $('sMsg').innerHTML = `<b>${G.day}日め</b>の 島が きえて、ひとりぐらしから やりなおします。` +
    (n || k ? `なかま ${n}人・建てた物 ${k}こ も きえます。` : '') + '<br>もとには もどせません。';
}

function step() {
  if (hold == null) return;
  const p = Math.min(1, (performance.now() - hold) / (TUNE.resetHold * 1000));
  $('sHold').style.setProperty('--p', p);
  if (p < 1) { requestAnimationFrame(step); return; }
  hold = null; $('sTip').textContent = 'あたらしい島を つくっています…'; resetGame();
}
function stop(tell) {
  if (hold == null) return;
  const short = performance.now() - hold < TUNE.resetHold * 1000; hold = null;
  const b = $('sHold'); b.classList.remove('on'); b.style.setProperty('--p', 0);
  if (tell && short) tip();
}
function tip() { $('sTip').textContent = 'ゲージが いっぱいになるまで ぐっと おしてね'; }
