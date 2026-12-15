// ストアの スクショの 場面（12/15・App Store 用・表は data/shots.js）
// ios-kobo の shots.py が navigator.webdriver の ページで location.hash='shot=<名前>' に する
// → ?scene=<場面>&shot=<名前> で 開きなおす → 決まった こま数（1こま 1/30秒）だけ 動かして 止める
//   （止めたら performance.now も 止める＝shots.py の settle が 止まったと わかる）
// webdriver で ないときは 何も しない（Web と アプリで 遊ぶ人には 関係ない）
import { makeRnd } from '../engine/core.js';
import { SHOTS } from './data/shots.js';

const web = typeof navigator !== 'undefined' && navigator.webdriver === true;
const q = web ? new URLSearchParams(location.search).get('shot') : null;
export const shot = q && SHOTS[q] ? { name: q, ...SHOTS[q] } : null;

function go() {
  const m = /^#shot=([\w-]+)$/.exec(location.hash);
  if (!m || !SHOTS[m[1]] || (shot && shot.name === m[1])) return;
  location.replace(location.pathname + '?scene=' + SHOTS[m[1]].scene + '&shot=' + m[1] + location.hash);
}
if (web) { window.addEventListener('hashchange', go); go(); }
if (shot) Math.random = makeRnd(shot.seed || 7);   // 見た目だけの ゆれも 毎回 同じに

// 場面を 作った あと：時こく・お知らせ
export function shotSetup(o) {
  if (shot.hour != null) o.setClock(shot.hour);
  if (shot.toast === false) document.getElementById('toast').style.visibility = 'hidden';
  if (shot.hide) for (const s of shot.hide) for (const el of document.querySelectorAll(s)) el.style.visibility = 'hidden';
}

// こまごとの カメラ（画面合わせ layout の あとでも 同じ 見え方に）
// across：横に 何マス・at：まん中に する 建物の 種類（なければ リーダー）・focus：そこからの ずれ [x, z]
export function shotCam(camApi, G) {
  if (shot.across) camApi.zoomTiles(shot.across, 11.5);
  const b = shot.at && G.blds.find(b => b.type === shot.at), p = b ? b.m.getWorldPosition(b.m.position.clone()) : G.player.pos, f = shot.focus || [0, 0];
  camApi.follow({ x: p.x + f[0], y: p.y, z: p.z + f[1] }, 1);
}

// 1こまの 時間（-1：もう 動かさず 描かない）
let n = 0, done = false;
export function shotDt() {
  if (done) return -1;
  if (n++ < (shot.frames || 60)) return 1 / 30;
  const T0 = performance.now(); performance.now = () => T0; done = true;   // この こまで 最後に 描いて 止める
  return 0;
}
