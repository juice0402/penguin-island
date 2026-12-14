// ペンギン島：雰囲気（あかりの光の輪・雪と海のキラキラ・ふわふわ光るつぶ・画面のあたたかい光）
// 強さは TUNE の halo・sparkles・motes・warm（調整パネル）。かずは下の N で決める
import { T, makeRnd } from '../engine/core.js';
import { ctx } from './state.js';
import { TUNE } from './data/tune.js';
import { C } from './data/colors.js';
import { nightK } from './life.js';

const N = { spark: 8, mote: 7 };   // 12/12 しょーくん「多すぎる・4分の1くらい」→ 雪の上の星は なし（海だけ）
const rnd = makeRnd(7);   // ゲームの乱数とは べつ（あそびの進み方を変えない）

// 絵はコードで：まるい光と、4つの とんがりの星
function tex(star) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(star ? .12 : .3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  if (star) {
    x.fillStyle = '#fff'; x.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 31; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
    x.fill();
  }
  return new T.CanvasTexture(c);
}
export const DOT = tex(false), STAR = tex(true);   // dust.js も 使う
const glowCol = new T.Color(C.glow);

function points(n, map, size) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new T.Points(geo, new T.PointsMaterial({ size, sizeAttenuation: false, map, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  p.frustumCulled = false; p.renderOrder = 5; ctx.scene.add(p); return p;
}

let sp, mo, spD = [], moD = [], forG = null, warmT = 0;
const moodEl = document.getElementById('mood');

// キラキラの場所：島のまわりの海だけ（雪の上は「何かある」と まちがえるので なし・12/12 しょーくん）
function placeSparks() {
  const G = ctx.G, gr = G.gr, r = rnd, pos = sp.geometry.attributes.position.array, land = [], sea = [];
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const c = G.grid[y][x];
    if (c === '.') land.push([x, y]);
    else if (c === '~' && [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [0, 2]].some(([a, b]) => (G.grid[y + b] || [])[x + a] && G.grid[y + b][x + a] !== '~')) sea.push([x, y]);
  }
  spD = [];
  for (let i = 0; i < N.spark; i++) {
    const onSea = sea.length > 0, L = onSea ? sea : land, [x, y] = L[Math.floor(r() * L.length)];
    pos.set([gr.wx(x) + (r() - .5) * .9, onSea ? -.48 : .03, gr.wz(y) + (r() - .5) * .9], i * 3);
    spD.push({ ph: r() * 40, sp: 1.2 + r() * 2.2, sea: onSea });
  }
  sp.geometry.attributes.position.needsUpdate = true;
}

function mote(i, anywhere) {
  const r = rnd, c = ctx.G.player.pos, pos = mo.geometry.attributes.position.array;
  pos.set([c.x + (r() - .5) * 12, anywhere ? .2 + r() * 3 : .1, c.z + (r() - .5) * 16], i * 3);
  moD[i] = { ph: r() * 9, up: .1 + r() * .12, sw: .3 + r() * .5 };
}

export function updMood(dt) {
  const G = ctx.G; if (!G) return;
  if (!sp) { sp = points(N.spark, STAR, 16); mo = points(N.mote, DOT, 9); }
  if (forG !== G) { forG = G; placeSparks(); for (let i = 0; i < N.mote; i++) mote(i, true); }
  const t = ctx.t, n = nightK();
  // 雪と海のキラキラ：ときどき ピカッ（昼はあたたかい白・夜は青い白）
  const sc = sp.geometry.attributes.color.array, k = TUNE.sparkles * (1 - n * .45);
  for (let i = 0; i < N.spark; i++) {
    const d = spD[i], b = Math.pow(Math.max(0, Math.sin(t * d.sp + d.ph)), 14) * k * (d.sea ? .8 : 1);
    sc[i * 3] = b * (1 - n * .3); sc[i * 3 + 1] = b * .96; sc[i * 3 + 2] = b * (.82 + n * .18);
  }
  sp.geometry.attributes.color.needsUpdate = true;
  // ふわふわ光るつぶ：ゆっくり のぼって、ゆれる
  const mp = mo.geometry.attributes.position.array, mc = mo.geometry.attributes.color.array, P = G.player.pos;
  for (let i = 0; i < N.mote; i++) {
    const d = moD[i], j = i * 3;
    mp[j] += Math.sin(t * .7 + d.ph) * d.sw * dt; mp[j + 1] += d.up * dt;
    if (mp[j + 1] > 3.4 || Math.abs(mp[j] - P.x) > 8 || Math.abs(mp[j + 2] - P.z) > 10) mote(i, mp[j + 1] <= 3.4);
    const a = Math.min(1, mp[j + 1] / .6, (3.4 - mp[j + 1]) / .8) * (.45 + .55 * Math.sin(t * 1.3 + d.ph) ** 2) * TUNE.motes * (1 - n * .35);
    mc[j] = a; mc[j + 1] = a * .84; mc[j + 2] = a * .58;
  }
  mo.geometry.attributes.position.needsUpdate = true; mo.geometry.attributes.color.needsUpdate = true;
  halos(n); panels(dt); zoomFx();
  // 画面のあたたかい光（夕方は少し強く・夜は弱く）。0.5秒ごと
  if ((warmT -= dt) <= 0 && moodEl) {
    warmT = .5; const h = G.clock, eve = h > 15.5 && h < 20 ? 1 - Math.abs(h - 17.75) / 2.25 : 0;
    moodEl.style.opacity = (TUNE.warm * (1 + eve * .4) * (1 - n * .7)).toFixed(2);
  }
}

// 引いたり よったりしたとき：キラキラは島と同じ大きさで（C.s＝1マスの画面の点の数）、ペンギンの言葉と工事の札も少し小さく（--fz・0.6〜1.15 に TUNE.fxScale を かける）
const fxEl = document.getElementById('fx');
let lastS = 0;
function zoomFx() {
  const C = ctx.camApi; if (!C || C.s * TUNE.fxScale === lastS) return; lastS = C.s * TUNE.fxScale;   // 調整パネルで 大きさを かえても 書きなおす
  sp.material.size = .3 * C.s; mo.material.size = .17 * C.s;
  const r = Math.max(.6, Math.min(1.15, C.s * TUNE.viewTiles / C.v.w)) * TUNE.fxScale; fxEl.style.setProperty('--fz', r.toFixed(3));
}

// 画面の板：とうめい度 TUNE.uiAlpha・字の色 TUNE.uiDark（1 黒・0 白）・ときどき1まいだけ キラッ（TUNE.glint＝回数。0 で なし）
const app = document.getElementById('app'), root = document.documentElement;
let glintT = 2.5, pa = -1, dk = -1, nite = null;
const toastEl = document.getElementById('toast'), hintEl = document.getElementById('hint');
let tOn = false, hintT = 8;
function shine(el) {
  if (el.classList.contains('glint')) return;
  el.style.setProperty('--gx', el.offsetWidth + 16 + 'px'); el.classList.add('glint'); setTimeout(() => el.classList.remove('glint'), 900);
}
// お知らせと ヒントの帯（12/14 しょーくん「たまーに キラッと 氷みたいに」）：お知らせは 出たとき TUNE.toastGlint の わりあいで・ヒントは だいたい TUNE.hintGlint 秒に1回
function bands(dt) {
  const on = toastEl.classList.contains('on');
  if (on && !tOn && rnd() < TUNE.toastGlint) setTimeout(() => toastEl.classList.contains('on') && shine(toastEl), 350);
  tOn = on;
  if (!TUNE.hintGlint || (hintT -= dt) > 0) return;
  hintT = TUNE.hintGlint * (.6 + rnd() * .8);
  if (hintEl.offsetParent && !hintEl.classList.contains('off')) shine(hintEl);
}
function panels(dt) {
  if (pa !== TUNE.uiAlpha) { pa = TUNE.uiAlpha; root.style.setProperty('--pa', pa); }
  if (dk !== TUNE.uiDark) { dk = TUNE.uiDark; app.classList.toggle('wtxt', dk < .5); }
  const nt = nightK() > .6; if (nt !== nite) { nite = nt; app.classList.toggle('nite', nt); }   // 夜は 板も少し くらく
  bands(dt);
  if (!TUNE.glint || (glintT -= dt) > 0) return;
  glintT = (2.5 + rnd() * 4) / TUNE.glint;
  const list = [...app.querySelectorAll('.glass,.sheet')].filter(e => e.offsetParent && !e.classList.contains('off') && !e.classList.contains('glint') && (e.id !== 'toast' || e.classList.contains('on')));
  const el = list[Math.floor(rnd() * list.length)]; if (el) shine(el);
}

// あかりの まわりの光の輪（昼もうっすら・夜は しっかり）。ぜんぶで 1つの InstancedMesh（描く回数 1）＝カメラに 向けた板・こさは 色で
const HMAX = 128, hq = new T.Quaternion(), hp = new T.Vector3(), hs = new T.Vector3(), hm = new T.Matrix4(), hc = new T.Color();
let hIM = null;
function haloMesh() {
  const im = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: DOT, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), HMAX);
  im.frustumCulled = false; im.renderOrder = 4; im.setColorAt(0, glowCol); im.count = 0; ctx.scene.add(im); return im;
}
const shown = o => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === ctx.scene) return true; } return false; };
function put(m, size, a) {
  if (a < .003 || hIM.count >= HMAX || !shown(m)) return;
  hp.set(m.position.x, m.position.y, m.position.z + .14); m.parent.localToWorld(hp);
  hm.compose(hp, hq, hs.set(size, size, 1)); const i = hIM.count++;
  hIM.setMatrixAt(i, hm); hIM.setColorAt(i, (m.userData.halo != null ? hc.setHex(m.userData.halo) : hc.copy(glowCol)).multiplyScalar(a));   // 色つきの ランタンは その色
}
function halos(n) {
  const G = ctx.G, L = (TUNE.dayGlow + (1 - TUNE.dayGlow) * n) * TUNE.halo;
  hIM ||= haloMesh(); hIM.count = 0; hq.copy(ctx.stage.cam.quaternion);
  for (const b of G.blds) {
    if (b.site) continue; const inn = G.helpers.some(h => h.inside === b);
    for (const m of b.m.userData.glows || []) {
      const door = m.userData.door;
      put(m, door ? 1.5 : m.userData.keep ? 1.2 : 1.1, door ? (inn ? L * .8 : L * .12) : m.userData.keep ? (.55 + .45 * n) * TUNE.halo : L * .75);
    }
  }
  const K = G.kitchen; if (K && K.glow) put(K.glow, 1.3, (K.on ? .75 : .12) * (.6 + .4 * n) * TUNE.halo);
  hIM.instanceMatrix.needsUpdate = true; hIM.instanceColor.needsUpdate = true;
}
