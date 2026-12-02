"""配音 + 时间轴：script/narration.json -> public/voice.wav + src/timeline.json

  GEMINI_TTS_KEY=... python3 scripts/voice.py            # 整稿重新配音（消耗 1 次 TTS 额度）并对齐
  python3 scripts/voice.py --align-only                  # 只重新对齐（改了标点/断句但没改字时用）

环境变量：
  GEMINI_TTS_KEY   Gemini key（必须是设计音色那个项目的 key）
  VOICE            script/voices.json 里的音色名，或 Gemini 内置音色 id（如 zh-cn-concierge-1），默认 "YQT VO A"
  TAG              输出到 audio/<TAG>/（voice.wav + timeline.json），不覆盖 public/ 和 src/；用 scripts/use_take.py <TAG> 选用
  TEMPO            后期变速（不变调），默认 1.0
  WHISPER_PY       带 faster-whisper 的 python，默认当前 python
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
TAG = re.compile(r'<[a-z -]+>')


def run(cmd, **kw):
    print('+', ' '.join(cmd)[:200], flush=True)
    subprocess.run(cmd, check=True, **kw)


def main():
    align_only = '--align-only' in sys.argv
    nar = json.load(open(P('script', 'narration.json'), encoding='utf8'))
    tag = os.environ.get('TAG')
    od = P('audio', tag) if tag else P('audio')
    os.makedirs(od, exist_ok=True)
    raw = os.path.join(od, 'take.wav')
    vout = os.path.join(od, 'voice.wav') if tag else P('public', 'voice.wav')
    tout = os.path.join(od, 'timeline.json') if tag else P('src', 'timeline.json')
    if not align_only:
        voices = json.load(open(P('script', 'voices.json'), encoding='utf8'))
        vn = os.environ.get('VOICE', 'YQT VO A')
        voice = voices[vn]['id'] if vn in voices else vn
        parts = [[''.join(s['lines']), s['style']] for s in nar['scenes']]
        json.dump(parts, open(os.path.join(od, 'parts.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        run([sys.executable, P('scripts', 'gemini_tts.py'), 'say', '--voice', voice,
             '--parts', os.path.join(od, 'parts.json'), '--out', raw])
    # 变速(可选) + 去首尾静音 + 响度统一到 -16 LUFS
    tempo = float(os.environ.get('TEMPO', '1.0'))
    af = []
    if abs(tempo - 1) > 1e-3:
        af.append(f'rubberband=tempo={tempo}:pitchq=quality')
    af += ['silenceremove=start_periods=1:start_threshold=-45dB',
           'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB', 'areverse',
           'adelay=300|300', 'loudnorm=I=-16:TP=-1.5:LRA=9', 'aresample=48000']
    run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', ','.join(af), '-ac', '1', '-c:a', 'pcm_s16le', vout])
    # whisper 只拿时间戳，文本以文稿为准
    wpy = os.environ.get('WHISPER_PY', sys.executable)
    run([wpy, P('scripts', 'align.py'), vout, P('script', 'narration.json'), tout])
    run([sys.executable, P('scripts', 'holds.py'), vout, tout])


if __name__ == '__main__':
    main()
