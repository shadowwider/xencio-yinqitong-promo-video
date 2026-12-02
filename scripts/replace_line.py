"""把某一句旁白换成新录音（只换这一句，其余原声不动），时间轴自动顺延。

  python3 scripts/replace_line.py <TAG目录> <场景id> <句序号> <新录音.wav> "<新文案(不含标签)>" [基准voice.wav 基准timeline.json]

新录音会先去首尾静音、统一响度。切点选在前后两句之间最安静的 60ms 处（whisper 对齐的句尾常偏早，按 end 直接切会带进旧尾音）。
默认基准是 audio/<TAG>/voice.wav + timeline.json，结果写回同一位置。
"""
import json, math, os, subprocess, sys, wave, array

tag, sid, idx, newwav, text = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], sys.argv[5]
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'audio', tag)
base_v = sys.argv[6] if len(sys.argv) > 6 else os.path.join(D, 'voice.wav')
base_t = sys.argv[7] if len(sys.argv) > 7 else os.path.join(D, 'timeline.json')
clean = os.path.join(D, '_new_clean.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', newwav, '-af',
                'silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.08,areverse,'
                'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,'
                'loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000', '-ac', '1', '-c:a', 'pcm_s16le', clean], check=True)

tl = json.load(open(base_t, encoding='utf8'))
w = wave.open(base_v); sr = w.getframerate(); old = w.readframes(w.getnframes()); a = array.array('h', old)
n = int(0.06 * sr)
def quietest(t0, t1):
    best, t = None, t0
    while t <= t1 - 0.06:
        seg = a[int(t * sr):int(t * sr) + n]; r = math.sqrt(sum(v * v for v in seg) / len(seg))
        if best is None or r < best[0]: best = (r, t)
        t += 0.01
    return best[1] + 0.03
lines = [(si, li, l) for si, s in enumerate(tl['scenes']) for li, l in enumerate(s['lines'])]
k = next(i for i, (si, li, l) in enumerate(lines) if tl['scenes'][si]['id'] == sid and li == idx)
cur = lines[k][2]
prev_end = lines[k - 1][2]['end'] if k > 0 else 0.0
next_start = lines[k + 1][2]['start'] if k + 1 < len(lines) else tl['duration']
cut_a = quietest(prev_end, cur['start']) if cur['start'] - prev_end > 0.07 else cur['start']
cut_b = quietest(cur['end'], next_start) if next_start - cur['end'] > 0.07 else cur['end']
nw = wave.open(clean); new = nw.readframes(nw.getnframes())
pa = b'\x00\x00' * int(max(0.0, cur['start'] - cut_a) * sr)
pb = b'\x00\x00' * int(max(0.1, cut_b - cur['end']) * sr)
out = old[:int(cut_a * sr) * 2] + pa + new + pb + old[int(cut_b * sr) * 2:]
ns = cut_a + len(pa) / 2 / sr; ne = ns + len(new) / 2 / sr; delta = ne + len(pb) / 2 / sr - cut_b
for i, (si, li, l) in enumerate(lines):
    if i == k: l.update(text=text, start=round(ns, 3), end=round(ne, 3), src='fix')
    elif i > k: l['start'] = round(l['start'] + delta, 3); l['end'] = round(l['end'] + delta, 3)
sc = tl['scenes']
for i, s in enumerate(sc):
    if i > 0: s['start'] = round(max(0, s['lines'][0]['start'] - 0.15), 3)
dur = round(len(out) / 2 / sr, 3)
for i, s in enumerate(sc): s['end'] = sc[i + 1]['start'] if i + 1 < len(sc) else dur
tl['duration'] = dur
o = wave.open(os.path.join(D, 'voice.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(out); o.close()
json.dump(tl, open(os.path.join(D, 'timeline.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
os.remove(clean)
print(f'cut {cut_a:.2f}-{cut_b:.2f}  new {ns:.2f}-{ne:.2f}  delta {delta:+.2f}  total {dur:.2f}s')
