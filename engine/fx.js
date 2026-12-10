// ボクセルエンジン：演出（かけら・湯気・ハート・雪しぶき・浮かぶ文字・お知らせ・タップの印）
import { T, bx } from './core.js';

export function createFx({ getWorld, rnd, fxEl, toastEl, camApi }) {
  const F = { parts: [], floats: [], marker: null };
  const W = () => getWorld();
  const part = (m, vx, vy, vz, life, g, spin) => F.parts.push({ m, vx, vy, vz, life, g, spin, base: m.scale.clone() });
  F.part = part;

  F.chips = (pos, c, n, sp) => {
    for (let i = 0; i < n; i++) {
      const m = bx(W(), .07 + rnd() * .06, .07, .07, pos.x + (rnd() - .5) * .4, .45 + rnd() * .3, pos.z + (rnd() - .5) * .4, c);
      part(m, (rnd() - .5) * sp * 2, 1.4 + rnd() * sp * 2, (rnd() - .5) * sp * 2 + .3, .55 + rnd() * .3, 9);
    }
  };
  F.steam = (x, y, z) => {
    const m = bx(W(), .12, .12, .12, x + (rnd() - .5) * .15, y, z, 0xffffff, { transparent: true, opacity: .8 });
    part(m, (rnd() - .5) * .2, .7, 0, 1.1, 0);
  };
  F.hearts = pos => {
    for (let i = 0; i < 5; i++) {
      const m = bx(W(), .1, .1, .1, pos.x + (rnd() - .5) * .4, .6, pos.z + (rnd() - .5) * .3, i % 2 ? 0xff9fb2 : 0xe84a3f);
      part(m, (rnd() - .5) * .4, .9 + rnd() * .5, 0, 1, -.6);
    }
  };
  F.spray = (pos, ang) => {
    const m = bx(W(), .09, .09, .09, pos.x - Math.sin(ang) * .35 + (rnd() - .5) * .2, .08, pos.z - Math.cos(ang) * .35 + (rnd() - .5) * .2, 0xffffff);
    part(m, (rnd() - .5) * 1.2, 1 + rnd(), (rnd() - .5) * 1.2, .4, 7);
  };

  // 浮かぶ文字（cls：big・warn）
  F.float = (text, pos, h, cls) => {
    const d = document.createElement('div');
    d.className = 'fl' + (cls ? ' ' + cls : ''); d.textContent = text; fxEl.appendChild(d);
    F.floats.push({ d, p: new T.Vector3(pos.x, h || 1, pos.z), life: cls === 'warn' ? 1.8 : 1.2 });
  };

  // タップした所に出る白い四角
  F.mark = (X, Z) => {
    if (F.marker) F.marker.m.parent?.remove(F.marker.m);
    F.marker = { m: bx(W(), .92, .02, .92, X, .03, Z, 0xffffff, { transparent: true, opacity: .6 }), life: .6 };
  };

  F.update = dt => {
    for (let i = F.parts.length - 1; i >= 0; i--) {
      const p = F.parts[i]; p.life -= dt;
      if (p.life <= 0) { p.m.parent?.remove(p.m); F.parts.splice(i, 1); continue; }
      p.vy -= p.g * dt; const m = p.m.position;
      m.x += p.vx * dt; m.y += p.vy * dt; m.z += p.vz * dt;
      if (p.spin) p.m.rotation.z += p.spin * dt;
      if (m.y < .04 && p.g > 0) { m.y = .04; p.vy *= -.3; p.vx *= .6; p.vz *= .6; }
      p.m.scale.copy(p.base).multiplyScalar(Math.max(.01, Math.min(1, p.life / .3)));
    }
    for (let i = F.floats.length - 1; i >= 0; i--) {
      const f = F.floats[i]; f.life -= dt;
      if (f.life <= 0) { f.d.remove(); F.floats.splice(i, 1); continue; }
      f.p.y += dt * .7; const [x, y] = camApi.project(f.p);
      f.d.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      f.d.style.opacity = Math.min(1, f.life / .35);
    }
    if (F.marker) {
      const mk = F.marker; mk.life -= dt;
      mk.m.scale.set(.92 + (.6 - mk.life) * .3, .02, .92 + (.6 - mk.life) * .3);
      if (mk.life <= 0) { mk.m.parent?.remove(mk.m); F.marker = null; }
    }
  };

  F.clear = () => { F.parts.length = 0; F.floats.forEach(f => f.d.remove()); F.floats.length = 0; F.marker = null; };

  // お知らせ（順番に1つずつ）
  const tq = []; let busy = false;
  const next = () => {
    if (!tq.length) { busy = false; return; }
    busy = true; toastEl.textContent = tq.shift(); toastEl.classList.add('on');
    setTimeout(() => { toastEl.classList.remove('on'); setTimeout(next, 300); }, 2300);
  };
  F.toast = s => { tq.push(s); if (!busy) next(); };
  F.toastClear = () => { tq.length = 0; };
  return F;
}
