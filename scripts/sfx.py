"""用代码合成背景音乐和音效 -> public/sfx/*.wav, public/bgm.wav
python scripts/sfx.py <总时长秒>   (需要 numpy；npm run sfx 用 $PYTHON，默认 python3)
"""
import os
import sys
import wave

import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(7)


def save(name, x, stereo=False):
    x = np.asarray(x, dtype=np.float64)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    if stereo and x.ndim == 1:
        x = np.stack([x, x], 1)
    path = os.path.join(ROOT, 'public', name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2 if x.ndim == 2 else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


def t(d):
    return np.arange(int(SR * d)) / SR


def lp(x, cutoff):
    """one-pole low-pass (applied twice)"""
    a = np.exp(-2 * np.pi * cutoff / SR)
    for _ in range(2):
        y = np.empty_like(x)
        acc = 0.0
        for i, v in enumerate(x):
            acc = (1 - a) * v + a * acc
            y[i] = acc
        x = y
    return x


def lp_fast(x, cutoff):
    # FFT brickwall-ish low-pass with soft knee, fast for long signals
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    g = 1 / (1 + (f / cutoff) ** 4)
    if X.ndim == 2:
        g = g[:, None]
    return np.fft.irfft(X * g, n=x.shape[0], axis=0)


def hp_fast(x, cutoff):
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    g = 1 / (1 + (cutoff / np.maximum(f, 1)) ** 4)
    if X.ndim == 2:
        g = g[:, None]
    return np.fft.irfft(X * g, n=x.shape[0], axis=0)


# ---------- SFX ----------
def click():
    tt = t(0.05)
    x = rng.normal(size=tt.size) * np.exp(-tt * 260)
    x = hp_fast(x, 1800) + 0.4 * np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 400)
    return x


def key():
    tt = t(0.06)
    x = rng.normal(size=tt.size) * np.exp(-tt * 180)
    return hp_fast(lp_fast(x, 6000), 900)


def typing(d=3.0, cps=14):
    out = np.zeros(int(SR * d))
    pos = 0.0
    while pos < d - 0.08:
        k = key() * rng.uniform(0.4, 1.0)
        i = int(pos * SR)
        out[i:i + k.size] += k[:out.size - i]
        pos += rng.uniform(0.5, 1.6) / cps
    return out


def whoosh(d=0.7):
    tt = t(d)
    n = rng.normal(size=tt.size)
    env = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2
    # sweep a band by mixing two low-passed versions over time
    lo, hi = lp_fast(n, 500), lp_fast(n, 4000)
    m = np.clip(tt / d, 0, 1)
    x = (lo * (1 - m) + hi * m) * env
    return np.stack([x * (1 - 0.4 * m), x * (0.6 + 0.4 * m)], 1)


def pop():
    tt = t(0.18)
    f = 520 + 900 * np.exp(-tt * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 28)


def ding():
    tt = t(1.4)
    x = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * dcy) for f, a, dcy in
            [(1318.5, 1, 3.2), (1975.5, .5, 4.5), (2637, .25, 6), (659.25, .3, 2.5)])
    return x * (1 - np.exp(-tt * 300))


def impact():
    tt = t(1.6)
    f = 38 + 90 * np.exp(-tt * 9)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6)
    n = lp_fast(rng.normal(size=tt.size), 2500) * np.exp(-tt * 9) * 0.5
    return np.tanh(1.6 * (sub + n))


def riser(d=1.6):
    tt = t(d)
    n = rng.normal(size=tt.size)
    m = (tt / d) ** 2
    x = lp_fast(n, 800) * (1 - m) + hp_fast(n, 2500) * m
    tone = np.sin(2 * np.pi * np.cumsum(300 + 900 * m) / SR) * 0.25
    return (x * 0.6 + tone) * m


def stamp():
    tt = t(0.35)
    th = lp_fast(rng.normal(size=tt.size), 1200) * np.exp(-tt * 30)
    body = np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 18)
    return th + body


def swish_short():
    return whoosh(0.35)


# ---------- BGM ----------
def bgm(total):
    bpm = 104
    beat = 60 / bpm
    n = int(SR * total)
    L = np.zeros(n)
    R = np.zeros(n)
    # chord progression (Fmaj9 - Am7 - Dm9 - Bbmaj7)  frequencies of A4=440 scale
    def hz(m):
        return 440 * 2 ** ((m - 69) / 12)
    prog = [[53, 60, 64, 67, 69], [57, 60, 64, 67, 71], [50, 57, 60, 64, 65], [46, 57, 62, 65, 69]]
    bar = 4 * beat
    tt_bar = t(bar)
    # pad
    for bi in range(int(total / bar) + 1):
        ch = prog[bi % 4]
        s = int(bi * bar * SR)
        env = np.minimum(1, tt_bar / 0.6) * np.minimum(1, (bar - tt_bar) / 0.5 + 0.0)
        env = np.clip(env, 0, 1)
        for j, m in enumerate(ch[1:]):
            for det, side in ((-0.08, 0), (0.08, 1)):
                w = np.sin(2 * np.pi * hz(m + det) * tt_bar + j) * env * 0.05
                seg = slice(s, min(n, s + tt_bar.size))
                (L if side == 0 else R)[seg] += w[:seg.stop - seg.start]
        # bass on 1 and 2.5
        for off in (0, 1.5 * beat, 2 * beat, 3.5 * beat):
            bs = int((bi * bar + off) * SR)
            bt = t(beat * 0.9)
            b = np.sin(2 * np.pi * hz(ch[0] - 12) * bt) * np.exp(-bt * 3) * 0.32
            b += np.sin(2 * np.pi * hz(ch[0]) * bt) * np.exp(-bt * 6) * 0.06
            e = min(n, bs + bt.size)
            if bs < n:
                L[bs:e] += b[:e - bs]
                R[bs:e] += b[:e - bs]
        # pluck arpeggio 8ths
        for k in range(8):
            ps = int((bi * bar + k * beat / 2) * SR)
            if ps >= n:
                break
            m = ch[1:][[0, 2, 1, 3, 2, 1, 3, 2][k]] + 12
            pt = t(beat * 0.9)
            p = (np.sign(np.sin(2 * np.pi * hz(m) * pt)) * 0.3 + np.sin(2 * np.pi * hz(m) * pt)) * np.exp(-pt * 9) * 0.045
            e = min(n, ps + pt.size)
            pan = 0.3 + 0.4 * ((k % 2))
            L[ps:e] += p[:e - ps] * (1 - pan)
            R[ps:e] += p[:e - ps] * pan
    # drums
    kt = t(0.35)
    kick = np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-kt * 30)) / SR) * np.exp(-kt * 9) * 0.55
    ht = t(0.06)
    hat = hp_fast(rng.normal(size=ht.size), 7000) * np.exp(-ht * 70) * 0.06
    clap_t = t(0.2)
    clap = lp_fast(hp_fast(rng.normal(size=clap_t.size), 1200), 6000) * np.exp(-clap_t * 22) * 0.12
    nb = int(total / beat) + 1
    for b in range(nb):
        s = int(b * beat * SR)
        def add(x, at, l=1, r=1):
            e = min(n, at + x.size)
            if at < n:
                L[at:e] += x[:e - at] * l
                R[at:e] += x[:e - at] * r
        add(kick, s)
        if b % 2 == 1:
            add(clap, s)
        add(hat, s + int(beat / 2 * SR), 0.7, 1)
        add(hat * 0.5, s + int(beat * 3 / 4 * SR), 1, 0.7)
    x = np.stack([L, R], 1)
    x = lp_fast(x, 9000)
    # intro fade / outro fade
    fade_in = np.minimum(1, np.arange(n) / (SR * 1.5))
    fade_out = np.clip((total - np.arange(n) / SR) / 3.0, 0, 1)
    x *= (fade_in * fade_out)[:, None]
    return np.tanh(x * 1.2)


def main():
    total = float(sys.argv[1]) if len(sys.argv) > 1 else 120
    save('sfx/click.wav', click())
    save('sfx/typing.wav', typing(4.0))
    save('sfx/whoosh.wav', whoosh())
    save('sfx/swish.wav', swish_short())
    save('sfx/pop.wav', pop())
    save('sfx/ding.wav', ding())
    save('sfx/impact.wav', impact())
    save('sfx/riser.wav', riser())
    save('sfx/stamp.wav', stamp())
    save('bgm.wav', bgm(total + 2))
    print('sfx + bgm written')


if __name__ == '__main__':
    main()
