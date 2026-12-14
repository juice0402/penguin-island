// ペンギン島：建てる物・道具の 小さな絵（12/15 しょーくん「きせかえで 小さな絵が できるなら、建てる・作るにも」）
// 模型（three の 箱）を きせかえの 絵（wearicon.js）と 同じ 向き・同じ 光で 描く。WebGL は 使わず、小さな 深さの 表で 前後を きめる
// 1回 描いたら とっておく（png の data URL）。描くのは 1こまに 少しずつ（カードには まず 空の img・できたら src を 入れる）
// key：'b:' + 建物の 種類（data/buildings.js）・'t:' + 道具の id（data/tools.js）
import { buildingModel } from './models/buildings.js';
import { toolModel } from './models/penguin.js';
import { T } from '../engine/core.js';

const YAW = .42, EL = .42, cy = Math.cos(YAW), sy = Math.sin(YAW), ce = Math.cos(EL), se = Math.sin(EL);
const DIR = [sy * ce, se, cy * ce], R = [cy, 0, -sy], U = [-sy * se, ce, -cy * se];
const OUT = 84, SS = 2, N = OUT * SS;   // できあがり 84px（28px の 3倍）・2倍で 描いて 縮める（ふちが なめらか）
const FACE = [[1, 3, 7, 5], [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4], [4, 5, 7, 6], [0, 2, 3, 1]];
// 光は wearicon.js の LIT と 同じ（+x .82・-x .7・上 1.14・下 .6・前 1・うしろ .6）。ななめの 面は まぜる
const lit = n => n[0] * n[0] * (n[0] > 0 ? .82 : .7) + n[1] * n[1] * (n[1] > 0 ? 1.14 : .6) + n[2] * n[2] * (n[2] > 0 ? 1 : .6);
// 道具：data/tools.js の id → 持つ 道具の 形（models/penguin.js の TOOLM）と 絵の 向き（x・y・z の 回転）
const TOOL = { pick: ['ice', -1.571, -1.571, -.55], spick: ['spick', -1.571, -1.571, -.55], axe: ['axe', -1.571, -1.571, -.55],
  rod: ['fish', -1.571, 0, -.55], orod: ['orod', -1.571, 0, -.55], tamo: ['tamo', -1.571, 0, -.4], oke: ['oke', 0, 1.9, 0] };

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function model(key) {
  const [k, id] = key.split(':');
  if (k === 'b') return buildingModel(id);
  const t = TOOL[id]; if (!t) return null;
  const g = new T.Group(), m = toolModel(t[0]); m.rotation.set(t[1], t[2], t[3], 'ZYX'); g.add(m); return g;
}

// 箱の 見える 面を あつめる：{ q：画面の 4すみ [x, y, 近さ], rgb, a }
function faces(obj) {
  obj.updateMatrixWorld(true);
  const out = [];
  obj.traverseVisible(o => {
    if (!o.isMesh || o.geometry?.type !== 'BoxGeometry') return;
    const m = o.material; if (!m || m.visible === false) return;
    const a = m.transparent ? m.opacity : 1; if (a < .05) return;
    const e = o.matrixWorld.elements, P = [], c = [e[12], e[13], e[14]], col = m.color ? m.color.getHex() : 0xffffff;
    for (let i = 0; i < 8; i++) {
      const x = i & 1 ? .5 : -.5, y = i & 2 ? .5 : -.5, z = i & 4 ? .5 : -.5;
      P.push([e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]);
    }
    for (const f of FACE) {
      const p = f.map(i => P[i]), u = p[1].map((v, j) => v - p[0][j]), v = p[3].map((w, j) => w - p[0][j]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-9) continue;
      const fc = [0, 1, 2].map(j => (p[0][j] + p[1][j] + p[2][j] + p[3][j]) / 4);
      n = n.map(w => w / l); if (dot(n, fc.map((w, j) => w - c[j])) < 0) n = n.map(w => -w);
      if (dot(n, DIR) <= 1e-4) continue;
      const k = lit(n), ch = s => Math.min(255, Math.round(((col >> s) & 255) * k));
      out.push({ q: p.map(w => [dot(w, R), -dot(w, U), dot(w, DIR)]), rgb: [ch(16), ch(8), ch(0)], a });
    }
  });
  return out;
}

// 三角を 1つ ぬる（近い 物だけ・すける 物は まぜて 深さを 書かない）
function tri(zb, px, A, B, C, rgb, a) {
  const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(area) < 1e-9) return;
  const s = area > 0 ? 1 : -1, ar = Math.abs(area);
  const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(N - 1, Math.ceil(Math.max(A[0], B[0], C[0])));
  const y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(N - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
  for (let y = y0; y <= y1; y++) {
    const Y = y + .5;
    for (let x = x0; x <= x1; x++) {
      const X = x + .5;
      const w0 = s * ((B[0] - X) * (C[1] - Y) - (B[1] - Y) * (C[0] - X)); if (w0 < 0) continue;
      const w1 = s * ((C[0] - X) * (A[1] - Y) - (C[1] - Y) * (A[0] - X)); if (w1 < 0) continue;
      const w2 = s * ((A[0] - X) * (B[1] - Y) - (A[1] - Y) * (B[0] - X)); if (w2 < 0) continue;
      const z = (w0 * A[2] + w1 * B[2] + w2 * C[2]) / ar, i = y * N + x;
      if (z <= zb[i]) continue;
      const j = i * 4;
      if (a >= 1) { zb[i] = z; px[j] = rgb[0]; px[j + 1] = rgb[1]; px[j + 2] = rgb[2]; px[j + 3] = 255; }
      else { for (let q = 0; q < 3; q++) px[j + q] = px[j + 3] ? px[j + q] * (1 - a) + rgb[q] * a : rgb[q]; px[j + 3] = Math.min(255, px[j + 3] + 255 * a * (1 - px[j + 3] / 255)); }
    }
  }
}

function draw(key) {
  const obj = model(key); if (!obj) return '';
  const fs = faces(obj); if (!fs.length) return '';
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const f of fs) for (const p of f.q) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const sc = N / (Math.max(x1 - x0, y1 - y0) * 1.06), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const zb = new Float32Array(N * N).fill(-Infinity), img = new ImageData(N, N), px = img.data;
  const scr = p => [(p[0] - mx) * sc + N / 2, (p[1] - my) * sc + N / 2, p[2]];
  const solid = fs.filter(f => f.a >= 1), glass = fs.filter(f => f.a < 1).sort((a, b) => a.q[0][2] - b.q[0][2]);
  for (const f of [...solid, ...glass]) { const q = f.q.map(scr); tri(zb, px, q[0], q[1], q[2], f.rgb, f.a); tri(zb, px, q[0], q[2], q[3], f.rgb, f.a); }
  const big = document.createElement('canvas'); big.width = big.height = N; big.getContext('2d').putImageData(img, 0, 0);
  const cv = document.createElement('canvas'); cv.width = cv.height = OUT;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, OUT, OUT);
  return cv.toDataURL('image/png');
}

const cache = new Map(), wait = new Set();
let busy = false;
// カードに 入れる img。まだ 描いていなければ 空の img を 返して、あとで 描く
export function iconImg(key) {
  const u = cache.get(key);
  if (u !== undefined) return u ? `<img src="${u}" alt="">` : '';
  wait.add(key); if (!busy) { busy = true; requestAnimationFrame(pump); }
  return `<img data-ic="${key}" alt="">`;
}
function pump() {
  const t0 = performance.now();
  for (const key of wait) {
    wait.delete(key);
    let u = ''; try { u = draw(key); } catch (e) { u = ''; }
    cache.set(key, u);
    for (const im of document.querySelectorAll(`img[data-ic="${key}"]`)) { if (u) { im.src = u; im.removeAttribute('data-ic'); } else im.remove(); }
    if (performance.now() - t0 > 8) break;
  }
  if (wait.size) requestAnimationFrame(pump); else busy = false;
}
