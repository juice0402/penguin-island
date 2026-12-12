#!/usr/bin/env python3
"""音を assets/snd/ に入れて（ファイル名に中身の印）、名前の表 game/data/sounds.js を作る。
- 曲とジングル：tools/bgm/make_bgm.py が作った tools/out/snd/<名前>.mp3
- 効果音：koe-irai（公開）の sfx/ から PICKS の音を、モノラル・山 -3dB にそろえる（どれも CC0）
- 中身が同じなら 印も同じ。前の印のファイルは消す。もとがない音は いまの assets のまま
使い方：python3 tools/snd_pack.py [--koe <koe-irai のフォルダ>] [--listen]
  --listen：tools/out/listen/ に 聞く用の mp3 と listen.txt（どの音が どの場面か）を置く
"""
import glob, hashlib, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'tools', 'out', 'snd')
DEST = os.path.join(ROOT, 'assets', 'snd')
TABLE = os.path.join(ROOT, 'game', 'data', 'sounds.js')
sys.path.insert(0, os.path.join(ROOT, 'tools', 'bgm'))
from make_bgm import SONGS, loop_sec   # noqa: E402

# 効果音：名前 → koe-irai の sfx の id（集はどれも CC0）
PICKS = {
    'ice': 'kenney/interface/glass_002',                       # 氷を ほる（カツン）
    'rock': 'wyzowl/impacts/impact-light-hard',                # 岩を ほる
    'break': 'wyzowl/appear-and-vanish/appear-burst',          # 氷・岩が こわれる
    'fish': 'wyzowl/everyday-props/props-splash',              # 魚が 釣れる（ぽちゃ）
    'hammer': 'wyzowl/impacts/impact-light-firm',              # トントン（工事）
    'place': 'wyzowl/impacts/impact-heavy-soft',               # 建物を 置く・移す
    'remove': 'wyzowl/pops/pop-medium-out',                    # かたづける
    'done': 'wyzowl/notifications/notification-success-sparkle',   # できあがり
    'pickup': 'wyzowl/pops/pop-medium-in',                     # 漂流物を ひろう
    'dish': 'wyzowl/notifications/notification-success-warm',  # 料理が できる
    'eat': 'wyzowl/pops/pop-medium-bubble',                    # 食べる
    'toast': 'wyzowl/notifications/notification-message-in-soft',  # お知らせ
}
WHERE = {
    'day': 'BGM 朝〜昼（ループ）', 'night': 'BGM 夕方〜夜（ループ・オルゴール）',
    'friend': 'ジングル：なかまが来た（氷から 助けた）', 'lvup': 'ジングル：にぎわい Lv が 上がった',
    'ice': '氷を ほる（カツン）', 'rock': '岩を ほる', 'break': '氷・岩が こわれた', 'fish': '魚が 釣れた（ぽちゃ）',
    'hammer': 'トントン（工事）', 'place': '建物を 置く・移す', 'remove': '建物を かたづける', 'done': '建物が できあがった',
    'pickup': '漂流物を ひろう', 'dish': '料理が できた', 'eat': '食べる（おいしい！）', 'toast': 'お知らせ（上に 出る 文）',
}

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0: sys.exit(f"失敗：{' '.join(cmd[:3])}\n{r.stderr[-400:]}")
    return r

def koe_dir():
    a = sys.argv
    if '--koe' in a: return a[a.index('--koe') + 1]
    d = os.path.join(ROOT, 'tools', 'out', 'koe-irai')
    if not os.path.isdir(d): run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/juice0402/koe-irai', d])
    return d

def prep_sfx(koe):
    for name, sid in PICKS.items():
        src = os.path.join(koe, 'sfx', sid + '.mp3')
        if not os.path.exists(src): sys.exit(f'ない：{src}')
        vd = run(['ffmpeg', '-i', src, '-af', 'volumedetect', '-f', 'null', '-'])
        gain = round(-3 - float(re.search(r'max_volume: ([-0-9.]+)', vd.stderr).group(1)), 2)
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', '44100', '-af', f'volume={gain}dB',
             '-codec:a', 'libmp3lame', '-b:a', '96k', os.path.join(RAW, name + '.mp3')])

def pack():
    os.makedirs(DEST, exist_ok=True); rows = []
    for name in list(SONGS) + list(PICKS):
        src, old = os.path.join(RAW, name + '.mp3'), glob.glob(os.path.join(DEST, name + '.*.mp3'))
        if os.path.exists(src):
            mark = hashlib.sha1(open(src, 'rb').read()).hexdigest()[:8]
            dest = os.path.join(DEST, f'{name}.{mark}.mp3')
            for f in old:
                if f != dest: os.remove(f)
            if not os.path.exists(dest): shutil.copyfile(src, dest)
        elif old: dest = old[0]
        else: sys.exit(f'音がない：{name}（先に make_bgm.py）')
        loop = loop_sec(name) if name in SONGS else None
        rows.append(f"  {name}: {{ f: '{os.path.relpath(dest, ROOT)}'" + (f', loop: {loop:.4f}' if loop else '') + ' },')
    with open(TABLE, 'w') as f:
        f.write('// 自動で作る・手で直さない（python3 tools/snd_pack.py）。音の名前 → ファイル（index.html からの相対パス）・ループ1回の秒\n')
        f.write('export const SOUND_FILES = {\n' + '\n'.join(rows) + '\n};\n')
    total = sum(os.path.getsize(f) for f in glob.glob(os.path.join(DEST, '*.mp3')))
    print(f'{len(rows)}音・assets/snd/ {total // 1024}KB → game/data/sounds.js')

def listen():
    d = os.path.join(ROOT, 'tools', 'out', 'listen'); os.makedirs(d, exist_ok=True); lines = []
    for name in list(SONGS) + list(PICKS):
        f = glob.glob(os.path.join(DEST, name + '.*.mp3'))[0]; shutil.copyfile(f, os.path.join(d, name + '.mp3'))
        lines.append(f'{name}.mp3：{WHERE[name]}' + (f'（koe-irai {PICKS[name]}・CC0）' if name in PICKS else '（コードで作った曲）'))
    lines.append('（画面の ボタンの「ピッ」と、島を タップした「ポッ」は コードの音なので、ゲームの中で 聞いてね）')
    open(os.path.join(d, 'listen.txt'), 'w').write('\n'.join(lines) + '\n')
    print('聞く用 →', os.path.relpath(d, ROOT))

if __name__ == '__main__':
    os.makedirs(RAW, exist_ok=True)
    prep_sfx(koe_dir()); pack()
    if '--listen' in sys.argv: listen()
