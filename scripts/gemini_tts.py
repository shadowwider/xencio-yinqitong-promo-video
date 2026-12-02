"""Gemini 3.8 Flash TTS from the command line (REST, only needs `requests`).

  python gemini_tts.py design --name "Brand VO" --gender female --lang zh-CN --desc "..." [--preview p.wav] [--save voices.json]
  python gemini_tts.py say --voice voice_xxx --text "这里是 <short pause> 何者。" --style "a proud, powerful reveal" --out a.wav
  python gemini_tts.py say --voice kore --model gemini-3.8-flash-lite-tts --parts parts.json --out take.wav
  python gemini_tts.py voices            # list the designed voices this key can use (GET, costs no TTS quota)

parts.json = [["scene 1 text", "style 1"], ["scene 2 text", "style 2"], ...]; all parts are read as ONE continuous take.
Key: $GEMINI_TTS_KEY, else $GEMINI_API_KEY. Proxy: $HTTPS_PROXY (requests picks it up).
"""
import argparse
import base64
import io
import json
import os
import sys
import time
import wave

import requests

BASE = 'https://generativelanguage.googleapis.com/v1beta'
MODEL = 'gemini-3.8-flash-tts'


def headers():
    key = os.environ.get('GEMINI_TTS_KEY') or os.environ.get('GEMINI_API_KEY')
    if not key:
        sys.exit('set GEMINI_TTS_KEY (the key of the project that owns the designed voices)')
    return {'x-goog-api-key': key, 'Content-Type': 'application/json'}


def call(method, path, body=None, tries=4):
    for k in range(tries):
        r = requests.request(method, f'{BASE}/{path}', headers=headers(), json=body, timeout=900)
        if r.status_code == 200:
            return r.json()
        # 5xx (voice design sometimes 500s once) is worth a retry; a 429 here is the daily cap, retrying only wastes time.
        if r.status_code >= 500 and k < tries - 1:
            time.sleep(4 * 2 ** k)
            continue
        sys.exit(f'{path} -> {r.status_code}: {r.text[:800]}')


def design(a):
    res = call('POST', 'voices', {'store': True, 'voice': {
        'model': MODEL, 'type': 'prompted', 'display_name': a.name, 'gender': a.gender,
        'language_code': a.lang, 'prompted': {'input': a.desc}}})
    if a.preview and res.get('sample_audio', {}).get('data'):
        with open(a.preview, 'wb') as f:
            f.write(base64.b64decode(res['sample_audio']['data']))
    if a.save:
        book = json.load(open(a.save, encoding='utf8')) if os.path.exists(a.save) else {}
        book[a.name] = {'id': res['id'], 'language_code': a.lang, 'gender': a.gender, 'description': a.desc}
        with open(a.save, 'w', encoding='utf8') as f:
            json.dump(book, f, ensure_ascii=False, indent=1)
    print(res['id'])


def pcm(data):
    if data[:4] != b'RIFF':
        return data
    with wave.open(io.BytesIO(data)) as w:
        return w.readframes(w.getnframes())


def say(a):
    parts = json.load(open(a.parts, encoding='utf8')) if a.parts else [[a.text, a.style]]
    content = []
    for text, style in parts:
        c = {'type': 'text', 'text': text}
        if style:
            c['annotations'] = [{'type': 'speech_metadata', 'style': style}]
        content.append(c)
    res = call('POST', 'interactions', {
        'model': a.model,
        'input': [{'type': 'user_input', 'content': content}],
        'response_format': {'type': 'audio', 'mime_type': 'audio/wav', 'sample_rate': 24000},
        'generation_config': {'speech_config': [{'voice': a.voice}]},
    })
    audio = [c for st in res.get('steps', []) if st.get('type') == 'model_output'
             for c in st.get('content', []) if c.get('type') == 'audio']
    if not audio:
        sys.exit(f'no audio in response: {json.dumps(res)[:800]}')
    with wave.open(a.out, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(24000)
        w.writeframes(b''.join(pcm(base64.b64decode(c['data'])) for c in audio))
    with wave.open(a.out) as w:
        print(f'{a.out}  {w.getnframes() / w.getframerate():.1f}s')


def voices(a):
    found, token = [], None
    while True:
        page = call('GET', 'voices' + (f'?pageToken={token}' if token else ''))
        found += page.get('voices', [])
        token = page.get('nextPageToken')
        if not token:
            break
    for v in found:
        print(json.dumps(v, ensure_ascii=False)[:300])


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    d = sub.add_parser('design')
    d.add_argument('--name', required=True)
    d.add_argument('--gender', required=True, choices=['male', 'female'])
    d.add_argument('--lang', required=True, help='e.g. zh-CN, en-US')
    d.add_argument('--desc', required=True, help='1-2 sentences of permanent vocal traits')
    d.add_argument('--preview', help='write the preview sample returned by the design call')
    d.add_argument('--save', help='voices.json to record the new id in')
    s = sub.add_parser('say')
    s.add_argument('--voice', required=True, help='designed voice id, or a prebuilt name such as kore')
    s.add_argument('--model', default=MODEL, help='gemini-3.8-flash-tts (default) or gemini-3.8-flash-lite-tts (prebuilt voices only)')
    s.add_argument('--text')
    s.add_argument('--style')
    s.add_argument('--parts', help='JSON [[text, style], ...] read as one take')
    s.add_argument('--out', required=True)
    sub.add_parser('voices')
    a = ap.parse_args()
    {'design': design, 'say': say, 'voices': voices}[a.cmd](a)


if __name__ == '__main__':
    main()
