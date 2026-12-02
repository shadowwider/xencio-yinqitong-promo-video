"""对齐后的节奏修整（原地改写 voice.wav + timeline.json）：

1. 句内长停顿压缩：一句话中间超过 MAX_GAP 秒的静音，压到 KEEP 秒（比如“能不能 …… 直接把”这种拖沓）。
2. 画面停留：narration.json 的 _holds 里列出的句子，在其后的句间静音中再插入指定秒数的静音。

  python3 scripts/holds.py public/voice.wav src/timeline.json
"""
import array
import json
import os
import re
import sys
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAX_GAP, KEEP, WIN = 0.55, 0.28, 0.01
THRESH = 10 ** (-38 / 20) * 32768  # -38 dBFS


def main(vpath, tpath):
    nar = json.load(open(os.path.join(ROOT, 'script', 'narration.json'), encoding='utf8'))
    holds = {k: v for k, v in nar.get('_holds', {}).items() if not k.startswith('_')}
    tag = re.compile(r'<[a-z -]+>')
    keep = {re.sub(r'\s+', ' ', tag.sub(' ', ln)).strip() for sc in nar['scenes'] for ln in sc['lines'] if tag.search(ln)}  # 有意的停顿不压
    tl = json.load(open(tpath, encoding='utf8'))
    with wave.open(vpath) as w:
        sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
        assert ch == 1 and sw == 2
        pcm = array.array('h', w.readframes(w.getnframes()))
    n = int(sr * WIN)
    loud = [max(abs(x) for x in pcm[i:i + n]) > THRESH for i in range(0, len(pcm) - n, n)]

    edits = []  # (time, delta_seconds)  delta<0 = 删除, >0 = 插入
    lines = [l for s in tl['scenes'] for l in s['lines']]
    for i, l in enumerate(lines):
        a, b = int((l['start'] + 0.15) / WIN), int((l['end'] - 0.15) / WIN)
        k = a
        while k < b and l['text'] not in keep:
            if not loud[k]:
                j = k
                while j < b and not loud[j]:
                    j += 1
                if (j - k) * WIN > MAX_GAP:
                    cut = (j - k) * WIN - KEEP
                    edits.append((k * WIN + KEEP / 2, -cut))
                    print(f'句内停顿 {(j - k) * WIN:.2f}s -> {KEEP}s：{l["text"]}')
                k = j
            else:
                k += 1
        if l['text'] in holds and i + 1 < len(lines):
            edits.append(((l['end'] + lines[i + 1]['start']) / 2, holds[l['text']]))
            print(f'停留 +{holds[l["text"]]}s：{l["text"]}')

    edits.sort()
    out = array.array('h')
    pos = 0
    for t, d in edits:
        s = int(t * sr)
        out.extend(pcm[pos:s])
        if d > 0:
            out.extend(array.array('h', bytes(int(d * sr) * 2)))
            pos = s
        else:
            pos = s + int(-d * sr)
    out.extend(pcm[pos:])

    def shift(t):
        return round(t + sum((d if d > 0 else max(d, -(t - et)) if t > et else 0) for et, d in edits if t > et), 3)

    for sc in tl['scenes']:
        for l in sc['lines']:
            l['start'], l['end'] = shift(l['start']), shift(l['end'])
    sc = tl['scenes']
    for i, s in enumerate(sc):
        s['start'] = 0.0 if i == 0 else round(max(0, s['lines'][0]['start'] - 0.15), 3)
    tl['duration'] = round(len(out) / sr, 3)
    for i, s in enumerate(sc):
        s['end'] = sc[i + 1]['start'] if i + 1 < len(sc) else tl['duration']
    with wave.open(vpath, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(out.tobytes())
    json.dump(tl, open(tpath, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f'总时长 {tl["duration"]:.2f}s')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
