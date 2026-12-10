#!/usr/bin/env python3
"""連打のためし：iPad Air の大きさで、画面とボタンをでたらめに さわりつづける（審査の人の連打と同じ）。
さわるのはページの中から（ボタンは click・島は PointerEvent・1こまに いくつも）。重い描画を待たないので、たくさん さわれる。
なかばで WebGL を一度消して戻す（ホームに戻って数分あとに もどったとき と同じ）。

使い方:  python3 tools/monkey.py [秒] [--size 820x1180] [--scene village]
         秒を書かないと 40。場面を書かないと village（--scene start で はじめから）
出力:    tools/out/monkey.png（さいごの画面）と、さわった回数・ページのエラー（なければ「エラーなし」）
いる物:  shot.py と同じ（Python の playwright（chromium）と Pillow）
"""
import asyncio, sys
from playwright.async_api import async_playwright
from shot import OUT, serve

# ページの中で ms ミリ秒 さわりつづける。かえすのは回数
MASH = r"""async ([ms, seed]) => {
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const st = document.getElementById('stage'), W = innerWidth, H = innerHeight, n = { tap: 0, btn: 0, drag: 0, pinch: 0, cancel: 0 };
  const wait = t => new Promise(r => setTimeout(r, t)); let id = 10;
  const pe = (type, pid, x, y) => st.dispatchEvent(new PointerEvent(type, { pointerId: pid, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: true }));
  const end = performance.now() + ms; let i = 0;
  while (performance.now() < end) {
    const x = 5 + rnd() * (W - 10), y = 5 + rnd() * (H - 10), r = rnd();
    if (r < .25) {   // 見えているボタンを どれか押す
      const bs = [...document.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled && b.id !== 'tuneBtn');
      if (bs.length) { bs[Math.floor(rnd() * bs.length)].click(); n.btn++; }
    } else if (r < .7) { for (let k = rnd() < .3 ? 2 : 1; k > 0; k--) { const p = ++id; pe('pointerdown', p, x, y); pe('pointerup', p, x, y); n.tap++; } }
    else if (r < .85) { const p = ++id, dx = rnd() * 60 - 30, dy = rnd() * 60 - 30; pe('pointerdown', p, x, y); for (let k = 1; k <= 6; k++) pe('pointermove', p, x + dx * k, y + dy * k); pe('pointerup', p, x + dx * 6, y + dy * 6); n.drag++; }
    else if (r < .95) { const a = ++id, b = ++id, d0 = 40 + rnd() * 80, d1 = 40 + rnd() * 160; pe('pointerdown', a, x - d0, y); pe('pointerdown', b, x + d0, y);
      for (let k = 1; k <= 6; k++) { const d = d0 + (d1 - d0) * k / 6; pe('pointermove', a, x - d, y); pe('pointermove', b, x + d, y); } pe('pointerup', a, x - d1, y); pe('pointerup', b, x + d1, y); n.pinch++; }
    else { const p = ++id; pe('pointerdown', p, x, y); pe('pointercancel', p, x, y); n.cancel++; }   // とちゅうで切れた指
    if (++i % 4 === 0) await wait(16);   // ときどき1こま まわす
  }
  return n;
}"""
LOSE = """() => { const c = document.querySelector('#stage canvas');
  const x = (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context');
  x.loseContext(); setTimeout(() => x.restoreContext(), 1500); }"""


async def main(secs, size, scene):
    srv = serve(); port = srv.server_address[1]; OUT.mkdir(parents=True, exist_ok=True)
    errs, tot = [], {}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': size[0], 'height': size[1]}, has_touch=True)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{port}/index.html?scene={scene}'); await pg.wait_for_timeout(2500)
        for half in (1, 2):
            n = await pg.evaluate(MASH, [secs * 500, 7 * half])
            for k, v in n.items():
                tot[k] = tot.get(k, 0) + v
            if half == 1:
                await pg.evaluate(LOSE)
        await pg.wait_for_timeout(3000)
        alive = await pg.evaluate('() => new Promise(r => requestAnimationFrame(() => r(true)))')
        await pg.screenshot(path=str(OUT / 'monkey.png')); await b.close()
    srv.shutdown()
    print('tools/out/monkey.png', f'{size[0]}x{size[1]}', scene, ' '.join(f'{k}{v}' for k, v in tot.items()), '動いている' if alive else '止まった')
    print('\n'.join(errs[:10]) if errs else 'エラーなし')


if __name__ == '__main__':
    a = sys.argv[1:]; size = (820, 1180); scene = 'village'
    if '--size' in a:
        i = a.index('--size'); size = tuple(int(v) for v in a[i + 1].split('x')); del a[i:i + 2]
    if '--scene' in a:
        i = a.index('--scene'); scene = a[i + 1]; del a[i:i + 2]
    asyncio.run(main(int(a[0]) if a else 40, size, scene))
