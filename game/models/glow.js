// 模型：夜に光る箱（1つずつ別の材料にして、明るさを変えられるように）。g.userData.glows に入れる（life.js が夜に光らせる）
import { T, BOX } from '../../engine/core.js';

const glowMat = (color, emissive) => new T.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0, roughness: .8 });
export function glowBox(g, w, h, d, x, y, z, color, emissive) {
  const m = new T.Mesh(BOX, glowMat(color, emissive)); m.scale.set(w, h, d); m.position.set(x, y, z); g.add(m);
  (g.userData.glows ||= []).push(m); return m;
}
