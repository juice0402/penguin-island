// ペンギン島：お知らせの帯に 小さな絵（12/15 しょーくんの イメージ画の 残り）。engine の fx.js が 文を 入れた あと（onToast）に 頭へ 絵を 足す
// できた → ✓・ごはん → ゆげの でる おちゃわん。文は そのまま（同じ文を かさねない しらべは textContent なので かわらない）
const CHECK = '<svg viewBox="0 0 18 18"><circle cx="9" cy="9" r="8" fill="#2f8ee0"/><path d="M5 9.4l2.7 2.7L13 6.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MEAL = '<svg viewBox="0 0 18 18"><path d="M6.6 1.6c-.9.9.9 1.9 0 2.9M9.4 1.2c-.9.9.9 1.9 0 2.9M12.2 1.6c-.9.9.9 1.9 0 2.9" fill="none" stroke="#8fb3d2" stroke-width="1.1" stroke-linecap="round"/><ellipse cx="9" cy="8.6" rx="5.8" ry="2.6" fill="#fff" stroke="#cfdbe6" stroke-width=".6"/><path d="M2.4 9h13.2a6.6 6.6 0 0 1-13.2 0z" fill="#3d8ee0"/><path d="M3.4 11.2h11.2" stroke="#7fc0f5" stroke-width="1"/><rect x="6.2" y="15" width="5.6" height="1.8" rx=".6" fill="#2a6fb8"/></svg>';
const ICONS = [[/できた！$/, CHECK], [/ごはん！$/, MEAL]];

export function toastIcon(el, s) {
  const ic = ICONS.find(([re]) => re.test(s))?.[1]; if (!ic) return;
  el.insertAdjacentHTML('afterbegin', ic); el.firstChild.classList.add('tic');
}
