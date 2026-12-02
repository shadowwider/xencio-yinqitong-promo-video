"""营销短版拼接：narration.json 里能在基准录音中找到的句子原样复用，其余句子新配音（带上下文读，再切出来）。

  GEMINI_TTS_KEY=... python3 scripts/promo_splice.py --tts   # 给新句子配音（1 次 TTS）+ 对齐 + 拼接
  python3 scripts/promo_splice.py                           # 不调 TTS：列出新句子 / 用已有的 audio/promo/new 重新拼接

基准：audio/promo/base/voice.wav + timeline.json（主线终版女声 zh-cn-techagent-1 的整稿录音）。
新配音：audio/promo/new/。输出：public/voice.wav + src/timeline.json。
环境变量：VOICE（默认 zh-cn-techagent-1）、TEMPO（拼好后整体变速不变调，默认 1.0）、WHISPER_PY。
上下文：同一场景里紧跟在新句子后面的旧句子会一起送去配音和对齐（让音色接得上），但拼接时仍用基准里的原录音。
切点：每句的起止都切在与相邻句之间最安静的 60ms 处（whisper 的句尾常偏早）。
"""
import array
import json
import math
import os
import re
import subprocess
import sys
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
TAG = re.compile(r'<[a-z -]+>')
clean = lambda t: re.sub(r'\s+', ' ', TAG.sub(' ', t)).strip()
SR = 48000
BASE, NEW = P('audio', 'promo', 'base'), P('audio', 'promo', 'new')


def run(cmd):
    print('+', ' '.join(cmd)[:200], flush=True)
    subprocess.run(cmd, check=True)


def load(d):
    tl = json.load(open(os.path.join(d, 'timeline.json'), encoding='utf8'))
    with wave.open(os.path.join(d, 'voice.wav')) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2
        pcm = w.readframes(w.getnframes())
    a = array.array('h', pcm)
    n = int(0.06 * SR)

    def quietest(t0, t1):
        if t1 - t0 < 0.07:
            return (t0 + t1) / 2
        best, t = None, t0
        while t <= t1 - 0.06:
            seg = a[int(t * SR):int(t * SR) + n]
            r = math.sqrt(sum(v * v for v in seg) / max(1, len(seg)))
            if best is None or r < best[0]:
                best = (r, t)
            t += 0.01
        return best[1] + 0.03

    lines = [l for s in tl['scenes'] for l in s['lines']]
    cuts = {}
    for i, l in enumerate(lines):
        a0 = 0.0 if i == 0 else quietest(lines[i - 1]['end'], l['start'])
        b0 = tl['duration'] if i == len(lines) - 1 else quietest(l['end'], lines[i + 1]['start'])
        cuts[clean(l['text'])] = (a0, b0, l['start'], l['end'])
    return pcm, cuts


def main():
    os.makedirs(NEW, exist_ok=True)
    nar = json.load(open(P('script', 'narration.json'), encoding='utf8'))
    base_pcm, base_c = load(BASE)

    # 新句子按场景分组，每组后面带一句旧句子当上下文
    parts, mini = [], []
    for sc in nar['scenes']:
        ls = [clean(x) for x in sc['lines']]
        i = 0
        while i < len(ls):
            if ls[i] in base_c:
                i += 1
                continue
            j = i
            while j < len(ls) and ls[j] not in base_c:
                j += 1
            grp = ls[i:j] + (ls[j:j + 1] if j < len(ls) else [])
            parts.append([''.join(grp), sc['style']])
            mini.append({'id': f'n{len(mini)}', 'style': sc['style'], 'lines': grp})
            i = j
    print('送去配音的段落（★=新句，其余是上下文）：')
    for m in mini:
        print('  ' + ' | '.join(('★' if l not in base_c else '') + l for l in m['lines']))

    if '--tts' in sys.argv and parts:
        vn = os.environ.get('VOICE', 'zh-cn-techagent-1')
        voices = json.load(open(P('script', 'voices.json'), encoding='utf8'))
        voice = voices[vn]['id'] if vn in voices else vn
        json.dump(parts, open(os.path.join(NEW, 'parts.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        run([sys.executable, P('scripts', 'gemini_tts.py'), 'say', '--voice', voice,
             '--parts', os.path.join(NEW, 'parts.json'), '--out', os.path.join(NEW, 'take.wav')])
        af = ['silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse',
              'adelay=300|300', 'loudnorm=I=-16:TP=-1.5:LRA=9', 'aresample=48000']
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(NEW, 'take.wav'), '-af', ','.join(af), '-ac', '1', '-c:a', 'pcm_s16le', os.path.join(NEW, 'voice.wav')])
        json.dump({'scenes': mini}, open(os.path.join(NEW, 'narration.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        wpy = os.environ.get('WHISPER_PY', sys.executable)
        run([wpy, P('scripts', 'align.py'), os.path.join(NEW, 'voice.wav'), os.path.join(NEW, 'narration.json'), os.path.join(NEW, 'timeline.json')])
    elif '--tts' not in sys.argv and not os.path.exists(os.path.join(NEW, 'timeline.json')):
        sys.exit('（dry run）还没有新配音，加 --tts 生成')

    srcs = {'base': (base_pcm, base_c)}
    if os.path.exists(os.path.join(NEW, 'timeline.json')):
        srcs['new'] = load(NEW)

    fade = int(0.008 * SR)
    pcm = array.array('h')
    scenes = []
    for sc in nar['scenes']:
        ls = []
        for ln in sc['lines']:
            t = clean(ln)
            src = next((k for k in ('base', 'new') if t in srcs[k][1]), None)  # 旧句优先用原录音
            if src is None:
                sys.exit(f'没有这句的录音，先用 --tts 配音：{t}')
            data, c = srcs[src]
            a0, b0, s, e = c[t]
            chunk = array.array('h', data[int(a0 * SR) * 2:int(b0 * SR) * 2])
            for k in range(min(fade, len(chunk) // 2)):  # 两端 8ms 淡入淡出，防爆音
                g = k / fade
                chunk[k] = int(chunk[k] * g)
                chunk[-1 - k] = int(chunk[-1 - k] * g)
            off = len(pcm) / SR
            pcm.extend(chunk)
            ls.append({'text': t, 'start': off + s - a0, 'end': off + e - a0, 'src': src})
        scenes.append({'id': sc['id'], 'lines': ls})

    tempo = float(os.environ.get('TEMPO', '1.0'))
    raw = os.path.join(NEW, 'spliced.wav')
    with wave.open(raw, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    if abs(tempo - 1) > 1e-3:
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', f'rubberband=tempo={tempo}:pitchq=quality', '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', P('public', 'voice.wav')])
    else:
        os.replace(raw, P('public', 'voice.wav'))
    with wave.open(P('public', 'voice.wav')) as w:
        dur = w.getnframes() / w.getframerate()
    for sc in scenes:
        for l in sc['lines']:
            l['start'] = round(l['start'] / tempo, 3)
            l['end'] = round(l['end'] / tempo, 3)
    for i, sc in enumerate(scenes):
        sc['start'] = 0.0 if i == 0 else round(max(0, sc['lines'][0]['start'] - 0.15), 3)
    for i, sc in enumerate(scenes):
        sc['end'] = scenes[i + 1]['start'] if i + 1 < len(scenes) else round(dur, 3)
    json.dump({'duration': round(dur, 3), 'scenes': scenes}, open(P('src', 'timeline.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    for sc in scenes:
        print(f"{sc['id']:7s} {sc['start']:6.2f}-{sc['end']:6.2f}  " + ' | '.join(('★' if l['src'] == 'new' else '') + l['text'][:10] for l in sc['lines']))
    print(f'总时长 {dur:.2f}s（TEMPO={tempo}）')


if __name__ == '__main__':
    main()
