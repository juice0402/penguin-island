// ボクセルエンジン：まとめ描き（毎こま）
// bx() で置いた箱（色ごとの材料 mat を使う箱）を、材料の種類ごとの InstancedMesh 1つで描く → 描く回数がへる
// 箱そのものは残す（見えない材料にするだけ）ので、位置・回す・大きさ・見える見えない・タップの当たりは今までどおり動く
// まとめない箱：userData.live を付けた箱（材料を毎こま変える物）・あとで材料を入れかえた箱・mat 以外の材料の箱
import { T, BOX, MAT_INFO } from './core.js';

const HIDE = new T.MeshBasicMaterial({ visible: false });
const ZERO = new T.Matrix4().makeScale(0, 0, 0);
const GONE = 90;   // はずされたまま これだけ こまが たったら、まとめから外す（材料をもとにもどす）

export function createVoxBatch(scene) {
  const pools = new Map(), list = [];
  let fresh = false;

  function pool(m) {
    const info = MAT_INFO.get(m.material), key = info.key + '|' + (m.castShadow ? 1 : 0);
    let p = pools.get(key);
    if (!p) {
      const mt = new T.MeshStandardMaterial(Object.assign({ color: 0xffffff, roughness: .85, metalness: 0 }, info.o || {}));
      p = { mt, cast: m.castShadow, im: null, cap: 0, n: 0, free: [] }; grow(p, 64); pools.set(key, p);
    }
    return p;
  }
  function grow(p, cap) {
    const im = new T.InstancedMesh(BOX, p.mt, cap), old = p.im;
    im.castShadow = p.cast; im.receiveShadow = true; im.frustumCulled = false;
    for (let i = 0; i < cap; i++) im.setMatrixAt(i, ZERO);
    im.setColorAt(0, new T.Color(1, 1, 1));
    if (old) { im.instanceMatrix.array.set(old.instanceMatrix.array); im.instanceColor.array.set(old.instanceColor.array); scene.remove(old); old.dispose(); }
    im.count = p.n; p.im = im; p.cap = cap; scene.add(im);
  }
  function stamp(m) {
    const p = pool(m); let i = p.free.pop();
    if (i === undefined) { if (p.n >= p.cap) grow(p, p.cap * 2); i = p.n++; p.im.count = p.n; }
    p.im.setColorAt(i, m.material.color);
    list.push({ m, p, i, orig: m.material, gone: 0 }); m.material = HIDE; m.userData.vb = true; fresh = true;
  }
  function drop(k) {
    const e = list[k]; e.p.im.setMatrixAt(e.i, ZERO); e.p.free.push(e.i);
    if (e.m.material === HIDE) e.m.material = e.orig;
    e.m.userData.vb = false; list[k] = list[list.length - 1]; list.pop();
  }

  // 毎こま、描く前に呼ぶ
  function sync() {
    scene.updateMatrixWorld();
    scene.traverse(o => {
      if (o.isMesh && !o.isInstancedMesh && !o.userData.vb && !o.userData.live && o.geometry === BOX && MAT_INFO.has(o.material)) stamp(o);
    });
    for (let k = list.length - 1; k >= 0; k--) {
      const e = list[k], m = e.m;
      if (m.material !== HIDE || m.userData.live) { drop(k); continue; }
      let on = true, att = false;
      for (let o = m; o; o = o.parent) { if (!o.visible) on = false; if (o === scene) att = true; }
      if (att) e.gone = 0; else if (++e.gone > GONE) { drop(k); continue; }
      e.p.im.setMatrixAt(e.i, att && on ? m.matrixWorld : ZERO);
    }
    for (const p of pools.values()) {
      p.im.instanceMatrix.needsUpdate = true;
      if (fresh && p.im.instanceColor) p.im.instanceColor.needsUpdate = true;
    }
    fresh = false;
  }
  return { sync, count: () => list.length, pools: () => pools.size };
}
