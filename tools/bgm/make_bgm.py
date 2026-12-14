#!/usr/bin/env python3
"""ぺたぺたアイランドの BGM とジングルを作る（コードで作る曲）。
楽譜（下の day・night・friend・lvup）→ MIDI → FluidSynth と FluidR3_GM（楽器の音・Frank Wen・MIT）で鳴らす。
- ループの曲：2回まわした2回目から1ループぶんを切り出す（はじめに1回目の余韻が入る＝くり返してもつながる）
- ジングル：頭から最後の音の余韻まで（おしりは小さくして消す）
- どれも 音量をそろえて モノラル・64kbps の mp3 → tools/out/snd/<名前>.mp3
使い方：python3 tools/bgm/make_bgm.py → python3 tools/snd_pack.py（印をつけて assets/snd/ へ）
準備：apt-get install -y fluidsynth fluid-soundfont-gm ／ pip install --break-system-packages midiutil
"""
import os, random, re, subprocess, sys, tempfile
from midiutil import MIDIFile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'tools', 'out', 'snd')
SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
KBPS = 64
# 曲：名前 → (テンポ, 1小節の拍, 小節, ループか, ジングルの余韻の秒)
SONGS = {'day': (100, 4, 16, True, 0), 'night': (84, 3, 16, True, 0),
         'friend': (132, 1, 6.5, False, 1.2), 'lvup': (150, 1, 5.5, False, 1.3)}   # ジングルは 拍 1・小節＝拍の数

def loop_sec(name):
    bpm, beats, bars, loop, _ = SONGS[name]
    return bars * beats * 60 / bpm if loop else None

N = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6,
     'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
def p(s):
    if s == 'r': return None
    return 12 * (int(s[-1]) + 1) + N[s[:-1]]
def chord(root, kind):
    iv = {'M': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10]}[kind]
    return [p(root) + i for i in iv]
def vel(v): return max(1, min(127, v + random.randint(-5, 5)))
def add_seq(m, ch, start, seq, v, oct=0, legato=.95):
    t = start
    for note, d in seq:
        n = p(note)
        if n is not None: m.addNote(ch, ch, n + 12 * oct, t, d * legato, vel(v))
        t += d
    return t
def midi(progs, bpm):
    m = MIDIFile(10, deinterleave=False)
    for t in range(10): m.addTempo(t, 0, bpm)
    for ch, prog in progs.items(): m.addProgramChange(ch, ch, 0, prog)
    return m

# ---- 1：朝〜昼（ト長調・100BPM・4拍子・16小節）マリンバ・チェレスタ・ピチカート・ベース・オルゴール・シェイカー ----
DAY_PROG = [[('G3', 'M', 4)], [('E3', 'm', 4)], [('C3', 'M', 4)], [('D3', 'M', 4)],
            [('G3', 'M', 4)], [('B2', 'm', 4)], [('C3', 'M', 2), ('D3', 'M', 2)], [('G3', 'M', 4)],
            [('C3', 'M', 4)], [('G3', 'M', 4)], [('A2', 'm', 4)], [('D3', 'M', 4)],
            [('E3', 'm', 4)], [('C3', 'M', 4)], [('A2', 'm', 2), ('D3', 'M', 2)], [('G3', 'M', 2), ('D3', '7', 2)]]
DAY_MEL = [[('D5', .5), ('B4', .5), ('G4', .5), ('B4', .5), ('D5', 1), ('E5', 1)],
           [('D5', .5), ('B4', .5), ('G4', 1), ('E4', 1.5), ('r', .5)],
           [('E5', .5), ('D5', .5), ('C5', .5), ('E5', .5), ('G5', 1), ('E5', 1)],
           [('D5', 1.5), ('C5', .5), ('A4', 1), ('r', 1)],
           [('D5', .5), ('B4', .5), ('G4', .5), ('B4', .5), ('D5', 1), ('G5', 1)],
           [('F#5', .5), ('E5', .5), ('D5', 1), ('B4', 1.5), ('r', .5)],
           [('C5', .5), ('E5', .5), ('G5', .5), ('E5', .5), ('F#5', .5), ('E5', .5), ('D5', .5), ('C5', .5)],
           [('B4', 1), ('G4', .5), ('A4', .5), ('G4', 1.5), ('r', .5)],
           [('E5', 1), ('G5', .5), ('E5', .5), ('C5', 1), ('E5', 1)],
           [('D5', 1.5), ('B4', .5), ('G4', 1), ('B4', 1)],
           [('C5', .5), ('B4', .5), ('A4', .5), ('C5', .5), ('E5', 1), ('A5', 1)],
           [('F#5', 1.5), ('E5', .5), ('D5', 1), ('r', 1)],
           [('G5', .5), ('F#5', .5), ('E5', .5), ('D5', .5), ('B4', 1), ('E5', 1)],
           [('E5', .5), ('D5', .5), ('C5', .5), ('D5', .5), ('E5', 1), ('G5', 1)],
           [('A5', 1), ('G5', .5), ('E5', .5), ('D5', 1), ('F#5', 1)],
           [('G5', 2), ('r', 1), ('A4', .5), ('C5', .5)]]

def day():
    m = midi({0: 12, 1: 8, 2: 45, 3: 32, 4: 10}, 100)
    for L in range(2):
        for b in range(16):
            t = L * 64 + b * 4
            add_seq(m, 0, t, DAY_MEL[b], 84)
            if b >= 8: add_seq(m, 1, t, DAY_MEL[b], 46)          # うしろ半分は チェレスタを かさねる
            for root, kind, beats in DAY_PROG[b]:
                c = chord(root, kind)
                for k in range(0, beats, 2):
                    m.addNote(3, 3, c[0] - 12, t + k, .9, vel(76))                    # ベース 1・3拍
                    for n in c[:3]: m.addNote(2, 2, n, t + k + 1, .35, vel(46))      # ピチカート 2・4拍
                if b >= 8:
                    for k in range(0, beats, 2): m.addNote(4, 4, c[1] + 24, t + k, 1.8, vel(40))   # オルゴールの 長い音
                t += beats
            t = L * 64 + b * 4
            for i in range(8): m.addNote(9, 9, 82, t + i * .5, .2, vel(30 if i % 2 else 22))   # シェイカー
            for s in (1, 3): m.addNote(9, 9, 77, t + s, .2, vel(28))                          # 木の音
    return m

# ---- 2：夕方〜夜（ヘ長調・84BPM・3拍子・16小節）オルゴール・ハープ・ストリングス・ビブラフォン ----
NIGHT_PROG = [('F3', 'M'), ('D3', 'm'), ('Bb2', 'M'), ('C3', 'M'), ('F3', 'M'), ('A2', 'm'), ('Bb2', 'M'), ('C3', '7'),
              ('D3', 'm'), ('A2', 'm'), ('Bb2', 'M'), ('F3', 'M'), ('G2', 'm'), ('C3', 'M'), ('F3', 'M'), ('C3', '7')]
NIGHT_MEL = [[('A5', 1.5), ('G5', .5), ('F5', 1)], [('D5', 1), ('F5', 1), ('A5', 1)],
             [('G5', 1.5), ('F5', .5), ('D5', 1)], [('E5', 2), ('C5', 1)],
             [('A5', 1.5), ('Bb5', .5), ('A5', 1)], [('G5', 1), ('E5', 1), ('C5', 1)],
             [('D5', 1), ('F5', 1), ('Bb5', 1)], [('Bb5', 2), ('G5', 1)],
             [('F5', 1.5), ('E5', .5), ('D5', 1)], [('E5', 1), ('C5', 1), ('A4', 1)],
             [('D5', 1.5), ('F5', .5), ('Bb5', 1)], [('A5', 2), ('r', 1)],
             [('Bb5', 1.5), ('A5', .5), ('G5', 1)], [('E5', 1), ('G5', 1), ('C6', 1)],
             [('A5', 1.5), ('G5', .5), ('F5', 1)], [('E5', 1), ('G5', 1), ('Bb5', 1)]]

def night():
    m = midi({0: 10, 1: 46, 2: 49, 3: 11}, 84)
    for L in range(2):
        for b in range(16):
            t = L * 48 + b * 3
            add_seq(m, 0, t, NIGHT_MEL[b], 72)
            if b >= 8: add_seq(m, 3, t, NIGHT_MEL[b], 34, oct=-1)   # うしろ半分は ビブラフォンを 下に
            c = chord(*NIGHT_PROG[b])
            m.addNote(1, 1, c[0] - 12, t, 2.8, vel(50))               # ハープの 低い音
            arp = [c[0], c[2], c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12]
            for i, n in enumerate(arp): m.addNote(1, 1, n, t + i * .5, .9, vel(42 - i * 2))
            for n in c[:3]: m.addNote(2, 2, n, t, 2.9, vel(26))       # ストリングスを うすく
    return m

# ---- 3：なかまが来た（ト長調・132BPM）----
def friend():
    m = midi({0: 10, 1: 12, 2: 8, 3: 45, 4: 32}, 132)
    mel = [('D5', .5), ('G5', .5), ('B5', 1), ('C6', .5), ('B5', .5), ('A5', .5), ('F#5', .5), ('G5', 2.5)]
    add_seq(m, 0, 0, mel, 80); add_seq(m, 1, 0, mel, 70, oct=-1)
    for n in ('B5', 'D6'): m.addNote(2, 2, p(n), 4, 2.5, vel(56))
    for t, (root, kind, d) in zip((0, 2, 3, 4), [('G3', 'M', 2), ('C3', 'M', 1), ('D3', 'M', 1), ('G3', 'M', 2.5)]):
        c = chord(root, kind)
        for n in c: m.addNote(3, 3, n, t, .4, vel(52))
        m.addNote(4, 4, c[0] - 12, t, d * .9, vel(72))
    m.addNote(9, 9, 81, 4, 2, vel(36))                               # トライアングル
    return m

# ---- 4：Lv が上がった（ハ長調・150BPM）----
def lvup():
    m = midi({0: 13, 1: 12, 2: 9, 3: 45, 4: 32}, 150)
    mel = [('C5', .25), ('E5', .25), ('G5', .25), ('C6', .25), ('A5', .5), ('C6', .5), ('B5', .5), ('D6', .5), ('E6', 2.5)]
    add_seq(m, 0, 0, mel, 78); add_seq(m, 1, 0, mel, 66, oct=-1)
    for n in ('G5', 'C6', 'E6'): m.addNote(2, 2, p(n), 3, 2.5, vel(50))
    for t, (root, kind, d) in zip((0, 1, 2, 3), [('C3', 'M', 1), ('F3', 'M', 1), ('G3', 'M', 1), ('C3', 'M', 2.5)]):
        c = chord(root, kind)
        for n in c: m.addNote(3, 3, n, t, .4, vel(54))
        m.addNote(4, 4, c[0] - 12, t, d * .9, vel(74))
    m.addNote(9, 9, 81, 3, 2, vel(40))
    return m

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0: sys.exit(f"失敗：{' '.join(cmd[:2])}\n{r.stderr[-400:]}")
    return r

def render(name, m, tmp):
    bpm, beats, bars, loop, tail = SONGS[name]
    mid, wav, cut = (os.path.join(tmp, name + e) for e in ('.mid', '.wav', '_cut.wav'))
    with open(mid, 'wb') as f: m.writeFile(f)
    run(['fluidsynth', '-ni', '-q', '-g', '0.6', '-r', '44100', '-F', wav, SF, mid])
    if loop:   # 2回目のループを モノラルで切り出す
        L = loop_sec(name); ss, dur, fade = L, L, f'afade=t=in:d=0.003,afade=t=out:st={L - 0.003}:d=0.003'
    else:      # ジングル：頭から 余韻まで・おしりを 小さくして消す
        dur = bars * beats * 60 / bpm + tail; ss = 0; fade = f'afade=t=out:st={dur - 0.5:.3f}:d=0.5'
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ss', str(ss), '-t', str(dur), '-ac', '1', '-ar', '44100', cut])
    vd = run(['ffmpeg', '-i', cut, '-af', 'volumedetect', '-f', 'null', '-'])
    gain = round(-1.5 - float(re.search(r'max_volume: ([-0-9.]+)', vd.stderr).group(1)), 2)   # 山を -1.5dB に（一定に上げる＝つなぎ目は ずれない）
    out = os.path.join(OUT, name + '.mp3')
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', cut, '-af', f'volume={gain}dB,{fade}', '-codec:a', 'libmp3lame', '-b:a', f'{KBPS}k', out])
    print(f'{name}: {dur:.1f}秒・{os.path.getsize(out) // 1024}KB')

if __name__ == '__main__':
    if not os.path.exists(SF): sys.exit('楽器の音がない：apt-get install -y fluidsynth fluid-soundfont-gm')
    os.makedirs(OUT, exist_ok=True)
    random.seed(11)   # 音の強さの ゆらぎを 同じにして 作りなおせるように（この順で作る）
    tmp = tempfile.mkdtemp(prefix='bgm-')
    for name, fn in (('day', day), ('night', night), ('friend', friend), ('lvup', lvup)): render(name, fn(), tmp)
