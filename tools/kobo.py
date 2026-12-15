#!/usr/bin/env python3
"""App Store（ios-kobo）まわりの 確かめと 絵（12/15）。

使い方:
  python3 tools/kobo.py shots [名前 ...] [--size 440x956]   ストアの スクショの 場面（ios-kobo の shots.py と 同じ 流れ）→ tools/out/store/
  python3 tools/kobo.py gc                                   Game Center の 呼び出しを ためす（実績・ランキング・送りなおし・Web では 何も しない）
  python3 tools/kobo.py art [名前 ...]                       アイコンと バッジを 描く（tools/kobo/art.html）→ docs/kobo/icon.png・docs/kobo/achievements/
いる物:  Python の playwright（chromium）と Pillow
"""
import asyncio, functools, http.server, json, pathlib, re, sys, threading
from PIL import Image
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'tools' / 'out'
KOBO = ROOT / 'docs' / 'kobo'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/'


def sheet(files, out, w=300):
    ims = [Image.open(f).convert('RGB') for f in files]
    ims = [i.resize((w, round(i.height * w / i.width))) for i in ims]
    s = Image.new('RGB', (len(ims) * (w + 10) - 10, max(i.height for i in ims)), 'white')
    for k, i in enumerate(ims):
        s.paste(i, (k * (w + 10), 0))
    s.save(out)
    return out


async def shots(names, size):
    src =(ROOT / 'game' / 'data' / 'shots.js').read_text(encoding='utf-8')
    allnames = re.findall(r'^\s+(\w+): \{ scene:', src, re.M)
    names = names or allnames
    srv, base = serve(); dest = OUT / 'store'; dest.mkdir(parents=True, exist_ok=True); files = []; errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for n in names:
            c = await b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=1, is_mobile=True, has_touch=True, locale='ja')
            await c.add_init_script("window.APP_LANGS=['ja'];window.APP_PLATFORM='ios';")
            pg = await c.new_page()
            pg.on('pageerror', lambda e, n=n: errs.append(f'{n}: {e}'))
            await pg.goto(base + 'index.html'); await pg.wait_for_timeout(400)
            await pg.evaluate(f"location.hash='shot={n}'")
            await pg.wait_for_timeout(3000)
            last, ok = None, False
            for _ in range(120):   # settle：時計が 止まるまで
                now = await pg.evaluate('performance.now()')
                if now == last:
                    ok = True; break
                last = now; await pg.wait_for_timeout(700)
            f = dest / f'{n}.png'; await pg.screenshot(path=str(f)); files.append(f)
            if not ok:
                errs.append(f'{n}: 時計が 止まらなかった')
            await c.close()
        await b.close()
    srv.shutdown()
    print(sheet(files, OUT / 'store.png'), ' '.join(names))
    print('\n'.join(errs) if errs else 'エラーなし')


GC_INIT = "window.__gc=[];window.APP_ACHIEVE=id=>__gc.push(['a',id]);window.APP_SCORE=n=>__gc.push(['s',n]);"


async def gc():
    want = [a['id'] for a in json.loads((KOBO / 'gamecenter.json').read_text(encoding='utf-8'))['achievements']]
    srv, base = serve(); bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        # 1. Web（APP_ なし）：エラーなし
        pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(base + 'index.html?dev=1'); await pg.wait_for_timeout(5000)
        await pg.evaluate('__step(80)')
        if errs:
            bad.append('Web でエラー: ' + errs[0])
        await pg.close()
        # 2. アプリ：はじめは 何も とれていない → 進めると とれる → app-gamecenter で ぜんぶ 送りなおす
        c = await b.new_context(); await c.add_init_script(GC_INIT); pg = await c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(base + 'index.html?dev=1'); await pg.wait_for_timeout(5000)
        first = await pg.evaluate('__gc.splice(0)')
        if any(k == 'a' for k, _ in first):
            bad.append(f'はじめから 実績: {first}')
        if ['s', 0] not in first:
            bad.append(f'はじめの ランキング なし: {first}')
        js = """(async () => {
          const G = __ctx.G, { addFriend } = await import('./game/scenes.js'); const { RECIPES } = await import('./game/data/recipes.js');
          const { WEAR } = await import('./game/data/wear.js'); const { BUILDINGS } = await import('./game/data/buildings.js');
          for (let i = 0; i < 10; i++) addFriend();
          G.lv = 11; G.nigi = 130; G.stage = 6; G.unlock.add('r_trophy');
          for (const r of RECIPES) G.unlock.add(r.id);
          for (const w of WEAR) { G.unlock.add('w_' + w.id); for (const d of w.dye || []) G.unlock.add('w_' + w.id + '~' + d); }
          for (const t in BUILDINGS) if (BUILDINGS[t].meisho) G.unlock.add('b_' + t);
          __step(60); return __gc.splice(0);
        })()"""
        got = await pg.evaluate(js)
        ids = [v for k, v in got if k == 'a']
        if sorted(ids) != sorted(want):
            bad.append(f'とれた 実績が ちがう: {sorted(set(want) - set(ids))} / {sorted(set(ids) - set(want))}')
        if len(ids) != len(set(ids)):
            bad.append('同じ 実績を 2回')
        await pg.evaluate('__step(80)')
        again = await pg.evaluate('__gc.splice(0)')
        if again:
            bad.append(f'変わらないのに また 送った: {again}')
        await pg.evaluate("window.dispatchEvent(new Event('app-gamecenter'))")
        re_ = await pg.evaluate('__gc.splice(0)')
        if sorted(v for k, v in re_ if k == 'a') != sorted(want) or not any(k == 's' and v >= 130 for k, v in re_):
            bad.append(f'送りなおしが たりない: {re_}')
        if errs:
            bad.append('アプリで エラー: ' + errs[0])
        # 3. 場面（?scene=）では 送らない
        pg2 = await c.new_page(); await pg2.goto(base + 'index.html?scene=matsuri&dev=1'); await pg2.wait_for_timeout(5000)
        await pg2.evaluate('__step(80)')
        if await pg2.evaluate('__gc.length'):
            bad.append('場面で 送った')
        await b.close()
    srv.shutdown()
    print(f'実績 {len(want)}こ・ランキング・送りなおし・Web・場面：' + ('OK' if not bad else 'NG'))
    print('\n'.join(bad))
    return not bad


async def art(names):
    srv, base = serve(); errs = []
    plan = json.loads((KOBO / 'gamecenter.json').read_text(encoding='utf-8'))
    ids = ['icon'] + [a['id'] for a in plan['achievements']]
    names = names or ids
    files = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for n in names:
            pg = await b.new_page(viewport={'width': 512, 'height': 512}, device_scale_factor=2)
            pg.on('pageerror', lambda e, n=n: errs.append(f'{n}: {e}'))
            pg.on('console', lambda m, n=n: errs.append(f'{n}: {m.text}') if m.type == 'error' else None)
            await pg.goto(base + f'tools/kobo/art.html?id={n}')
            await pg.wait_for_function('window.__ready === true', timeout=60000)
            f = (KOBO / 'icon.png') if n == 'icon' else (KOBO / 'achievements' / f'{n}.png')
            f.parent.mkdir(parents=True, exist_ok=True)
            await pg.screenshot(path=str(f))
            Image.open(f).convert('RGB').save(f)   # 透明なし・RGB
            files.append(f); await pg.close()
        await b.close()
    srv.shutdown()
    print(sheet(files, OUT / 'art.png', 200), len(files), '枚')
    print('\n'.join(errs) if errs else 'エラーなし')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    size = (440, 956)
    if '--size' in a:
        i = a.index('--size'); size = tuple(int(v) for v in a[i + 1].split('x')); del a[i:i + 2]
    cmd, rest = a[0], a[1:]
    if cmd == 'shots':
        asyncio.run(shots(rest, size))
    elif cmd == 'gc':
        sys.exit(0 if asyncio.run(gc()) else 1)
    elif cmd == 'art':
        asyncio.run(art(rest))
    else:
        sys.exit(__doc__)
