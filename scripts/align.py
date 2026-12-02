"""whisper 词级时间戳 + difflib 对齐文稿 -> 每句字幕的起止时间。
用法：python align.py voice.wav narration.json timeline.json  (需要 faster-whisper)
"""
import difflib
import json
import re
import sys
import wave

from faster_whisper import WhisperModel

TAG = re.compile(r'<[a-z -]+>')
KEEP = re.compile(r'[0-9A-Za-z一-鿿]')


def norm_chars(s):
    return [c.lower() for c in s if KEEP.match(c)]


def main(wav, nar_path, out):
    nar = json.load(open(nar_path, encoding='utf8'))
    with wave.open(wav) as w:
        dur = w.getnframes() / w.getframerate()
    import os
    dev = os.environ.get('WHISPER_DEVICE', 'cpu')
    model = WhisperModel('large-v3', device=dev, compute_type='int8_float16' if dev == 'cuda' else 'int8', cpu_threads=16)
    prompt = '银企通，Codex，ERP，API，Key，U盾，Excel，网银，沙盒，天眼查，前置机，专线。'
    segs, _ = model.transcribe(wav, language='zh', word_timestamps=True, initial_prompt=prompt,
                               vad_filter=False, beam_size=5)
    hyp, ht = [], []  # whisper 字符及其时间
    for s in segs:
        for wd in s.words:
            cs = norm_chars(wd.word)
            if not cs:
                continue
            step = (wd.end - wd.start) / len(cs)
            for i, c in enumerate(cs):
                hyp.append(c)
                ht.append((wd.start + i * step, wd.start + (i + 1) * step))
    # 文稿字符
    ref, owner = [], []  # owner[i] = (scene_idx, line_idx)
    for si, sc in enumerate(nar['scenes']):
        for li, line in enumerate(sc['lines']):
            for c in norm_chars(TAG.sub(' ', line)):
                ref.append(c)
                owner.append((si, li))
    sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
    rt = [None] * len(ref)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            rt[a + k] = ht[b + k]
    matched = sum(1 for t in rt if t)
    print(f'aligned {matched}/{len(ref)} chars ({matched / max(1, len(ref)):.1%}), audio {dur:.2f}s')
    # 未匹配字符线性插值
    known = [i for i, t in enumerate(rt) if t]
    for i in range(len(ref)):
        if rt[i]:
            continue
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        if prev is None:
            rt[i] = (0.0, rt[nxt][0])
        elif nxt is None:
            rt[i] = (rt[prev][1], dur)
        else:
            f = (i - prev) / (nxt - prev)
            t = rt[prev][1] + f * (rt[nxt][0] - rt[prev][1])
            rt[i] = (t, t)
    lines = {}
    for i, o in enumerate(owner):
        s, e = rt[i]
        if o not in lines:
            lines[o] = [s, e]
        else:
            lines[o][1] = max(lines[o][1], e)
    scenes = []
    for si, sc in enumerate(nar['scenes']):
        ls = []
        for li, line in enumerate(sc['lines']):
            s, e = lines[(si, li)]
            ls.append({'text': re.sub(r'\s+', ' ', TAG.sub(' ', line)).strip(), 'start': round(s, 3), 'end': round(e, 3)})
        scenes.append({'id': sc['id'], 'lines': ls})
    # 场景边界：从本场景第一句开始前 0.15s，到下一场景开始
    for i, sc in enumerate(scenes):
        sc['start'] = 0.0 if i == 0 else round(max(0, sc['lines'][0]['start'] - 0.15), 3)
    for i, sc in enumerate(scenes):
        sc['end'] = scenes[i + 1]['start'] if i + 1 < len(scenes) else round(dur, 3)
    json.dump({'duration': round(dur, 3), 'scenes': scenes}, open(out, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    for sc in scenes:
        print(f"{sc['id']:8s} {sc['start']:7.2f}-{sc['end']:7.2f}")


if __name__ == '__main__':
    main(*sys.argv[1:4])
