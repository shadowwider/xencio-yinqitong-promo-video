"""局部改配音：只给 narration.json 里「新增 / 改过」的句子重新配音，其余句子原样复用旧录音。

  GEMINI_TTS_KEY=... python3 scripts/splice.py --tts     # 给新句子配音（1 次 TTS 调用，所有新句子同一条 take）+ 对齐 + 拼接
  python3 scripts/splice.py                              # 不调 TTS，只用已有的 audio/new/ 重新拼接

基准（旧录音）：audio/base/voice.wav + audio/base/timeline.json（第一次运行时从 public/ 和 src/ 复制过来）。
输出：public/voice.wav + src/timeline.json（和 voice.py 的输出格式一样，画面会自动跟着新时间轴走）。
"""
import json
import os
import re
import shutil
import subprocess
import sys
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
TAG = re.compile(r'<[a-z -]+>')
clean = lambda t: re.sub(r'\s+', ' ', TAG.sub(' ', t)).strip()
SR = 48000


def run(cmd):
    print('+', ' '.join(cmd)[:200], flush=True)
    subprocess.run(cmd, check=True)


def read_pcm(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, path
        return w.readframes(w.getnframes())


def chunks(tl, nbytes):
    """每句一个连续音频块：从与上一句间隙的中点，到与下一句间隙的中点。"""
    lines = [l for s in tl['scenes'] for l in s['lines']]
    out = {}
    for i, l in enumerate(lines):
        a = 0.0 if i == 0 else (lines[i - 1]['end'] + l['start']) / 2
        b = tl['duration'] if i == len(lines) - 1 else (l['end'] + lines[i + 1]['start']) / 2
        out[l['text']] = (a, b, l['start'], l['end'])
    return out


def main():
    os.makedirs(P('audio', 'base'), exist_ok=True)
    os.makedirs(P('audio', 'new'), exist_ok=True)
    if not os.path.exists(P('audio', 'base', 'voice.wav')):
        shutil.copy(P('public', 'voice.wav'), P('audio', 'base', 'voice.wav'))
        shutil.copy(P('src', 'timeline.json'), P('audio', 'base', 'timeline.json'))
    base_tl = json.load(open(P('audio', 'base', 'timeline.json'), encoding='utf8'))
    nar = json.load(open(P('script', 'narration.json'), encoding='utf8'))
    base_c = chunks(base_tl, None)

    new_lines = [(sc['id'], ln, sc['style']) for sc in nar['scenes'] for ln in sc['lines'] if clean(ln) not in base_c]
    print('需要新配音的句子：')
    for sid, ln, _ in new_lines:
        print(f'  [{sid}] {clean(ln)}')

    if '--tts' in sys.argv and new_lines:
        voices = json.load(open(P('script', 'voices.json'), encoding='utf8'))
        voice = voices[os.environ.get('VOICE', 'YQT VO A')]['id']
        json.dump([[ln, st] for _, ln, st in new_lines], open(P('audio', 'new', 'parts.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        run([sys.executable, P('scripts', 'gemini_tts.py'), 'say', '--voice', voice, '--parts', P('audio', 'new', 'parts.json'), '--out', P('audio', 'new', 'take.wav')])
        af = ['silenceremove=start_periods=1:start_threshold=-45dB', 'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse',
              'adelay=300|300', 'loudnorm=I=-16:TP=-1.5:LRA=9', 'aresample=48000']
        run(['ffmpeg', '-y', '-loglevel', 'error', '-i', P('audio', 'new', 'take.wav'), '-af', ','.join(af), '-ac', '1', '-c:a', 'pcm_s16le', P('audio', 'new', 'voice.wav')])
        mini = {'scenes': [{'id': f'n{i}', 'style': st, 'lines': [ln]} for i, (_, ln, st) in enumerate(new_lines)]}
        json.dump(mini, open(P('audio', 'new', 'narration.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        wpy = os.environ.get('WHISPER_PY', sys.executable)
        run([wpy, P('scripts', 'align.py'), P('audio', 'new', 'voice.wav'), P('audio', 'new', 'narration.json'), P('audio', 'new', 'timeline.json')])

    srcs = {'base': (read_pcm(P('audio', 'base', 'voice.wav')), base_c)}
    if os.path.exists(P('audio', 'new', 'timeline.json')):
        new_tl = json.load(open(P('audio', 'new', 'timeline.json'), encoding='utf8'))
        srcs['new'] = (read_pcm(P('audio', 'new', 'voice.wav')), chunks(new_tl, None))

    pcm = bytearray()
    scenes = []
    for sc in nar['scenes']:
        ls = []
        for ln in sc['lines']:
            t = clean(ln)
            src = next((k for k in ('base', 'new') if k in srcs and t in srcs[k][1]), None)
            if src is None:
                sys.exit(f'没有这句的录音，先用 --tts 配音：{t}')
            data, c = srcs[src]
            a, b, s, e = c[t]
            off = len(pcm) / 2 / SR
            pcm += data[int(a * SR) * 2:int(b * SR) * 2]
            ls.append({'text': t, 'start': round(off + s - a, 3), 'end': round(off + e - a, 3), 'src': src})
        scenes.append({'id': sc['id'], 'lines': ls})
    dur = len(pcm) / 2 / SR
    for i, sc in enumerate(scenes):
        sc['start'] = 0.0 if i == 0 else round(max(0, sc['lines'][0]['start'] - 0.15), 3)
    for i, sc in enumerate(scenes):
        sc['end'] = scenes[i + 1]['start'] if i + 1 < len(scenes) else round(dur, 3)
    with wave.open(P('public', 'voice.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(pcm))
    json.dump({'duration': round(dur, 3), 'scenes': scenes}, open(P('src', 'timeline.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    for sc in scenes:
        print(f"{sc['id']:8s} {sc['start']:7.2f}-{sc['end']:7.2f}  " + ' | '.join(('★' if l['src'] == 'new' else '') + l['text'][:10] for l in sc['lines']))
    print(f'总时长 {dur:.2f}s')


if __name__ == '__main__':
    main()
