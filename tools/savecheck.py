#!/usr/bin/env python3
"""セーブの確かめ：場面を開いて少し動かす → セーブ → 開き直す（同じブラウザ）→ 中身とスクショをくらべる。

使い方:  python3 tools/savecheck.py [場面] [--steps こま数]   （場面を書かないと village・こま数 300）
出力:    tools/out/save.png（左：セーブした時・右：開き直した時）と、ちがう所（なければ「同じ」）とエラー
"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from shot import serve, OUT
from PIL import Image

# くらべる中身（位置や時こくの こまかい所は くらべない）
SUM = '''() => { const s = window.__snap(); return {
  lv: s.g.lv, nigi: s.g.nigi, day: s.g.day, hour: Math.floor(s.g.clock), unlock: s.g.unlock.sort(), driftQ: s.g.driftQ.length,
  land: s.land.length, ice: s.ice.length, cargo: s.cargo.length, blds: s.blds.map(b => [...b.slice(0, 5), b[8] || 0].join(',')).sort(),
  stock: s.stock, over: s.over.length, dishes: s.dishes.length,
  helpers: s.h.map(h => [h.n, h.r, h.a, h.home].join(',')), carry: s.p[3] }; }'''


async def main(scene, steps):
    srv = serve(); port = srv.server_address[1]; OUT.mkdir(parents=True, exist_ok=True); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        c = await b.new_context(viewport={'width': 390, 'height': 844})
        out = []
        for i, q in enumerate([f'?scene={scene}&dev=1', '?dev=1']):
            pg = await c.new_page()
            pg.on('pageerror', lambda e, i=i: errs.append(f'{i}: {e}'))
            pg.on('console', lambda m, i=i: errs.append(f'{i}: {m.text}') if m.type == 'error' else None)
            await pg.goto(f'http://127.0.0.1:{port}/index.html{q}')
            if i == 0: await pg.wait_for_timeout(2500)
            if i == 0:
                await pg.evaluate(f'window.__step({steps})'); await pg.evaluate('window.__saveNow()')
                s = await pg.evaluate(SUM)
            else:   # 開いてすぐ（動き出す前）の中身
                await pg.wait_for_function('window.__snap'); s = await pg.evaluate(SUM)
                toast = await pg.evaluate("document.getElementById('toast').textContent")
            out.append(s)
            await pg.wait_for_timeout(500); f = OUT / f'save{i}.png'; await pg.screenshot(path=str(f))
            await pg.close()
        await b.close()
    srv.shutdown()
    ims = [Image.open(OUT / f'save{i}.png') for i in range(2)]
    im = Image.new('RGB', (ims[0].width * 2 + 10, ims[0].height), 'white'); im.paste(ims[0], (0, 0)); im.paste(ims[1], (ims[0].width + 10, 0)); im.save(OUT / 'save.png')
    a, z = out; diff = [f'{k}: {json.dumps(a[k], ensure_ascii=False)} → {json.dumps(z[k], ensure_ascii=False)}' for k in a if a[k] != z[k]]
    print('tools/out/save.png', scene)
    print('\n'.join(diff) if diff else '同じ')
    print('お知らせ：' + toast)
    print(f"lv{a['lv']} なかま{len(a['helpers'])} 建物{len(a['blds'])} 氷{a['ice']} 土地+{a['land']} 料理{a['dishes']}")
    print('\n'.join(errs[:10]) if errs else 'エラーなし')


if __name__ == '__main__':
    a = sys.argv[1:]; steps = 300
    if '--steps' in a:
        i = a.index('--steps'); steps = int(a[i + 1]); del a[i:i + 2]
    asyncio.run(main(a[0] if a else 'village', steps))
