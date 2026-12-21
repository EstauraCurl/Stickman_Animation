"""Synthesized music bed + SFX stems for 'The War Australia Lost to Birds' (82.27s)."""
import numpy as np, wave

SR = 48000
DUR = 2468 / 30
N = int(DUR * SR)
rng = np.random.default_rng(1932)

def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)

def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)

def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i:
        buf[i:j] += sig[: j - i] * gain

def save_wav(path, sig):
    pk = float(np.max(np.abs(sig)) + 1e-9)
    s = np.clip(sig / max(pk, 1.0) * 0.9, -1.0, 1.0)
    pcm = (s * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())

midi = lambda m: 440 * 2 ** ((m - 69) / 12)
noise = lambda d: rng.standard_normal(int(d * SR)).astype(np.float32)

# ---------------- music bed (quirky outback march) ----------------
music = np.zeros(N, np.float32)
BPM = 112
beat = 60 / BPM
# Bright cheeky march progression: C  G  Am  F
prog = [
    (48, [60, 64, 67]),
    (43, [59, 62, 67]),
    (45, [57, 60, 64]),
    (41, [57, 60, 65]),
]
def pluck(f, dur=0.32, bright=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((bright ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(5))
    return (s * env(n, 0.003, dur * 0.35)).astype(np.float32)

def brass(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        ph = 2 * np.pi * f * t + 0.002 * np.sin(2 * np.pi * 4.5 * t)
        s += sum(np.sin((k + 1) * ph) / (k + 1) ** 1.35 for k in range(7))
    a = np.minimum(1, t / 0.06) * np.minimum(1, (dur - t) / 0.14).clip(0)
    return lp_fast((s * a).astype(np.float32), 1700) / max(len(fs), 1)

def drum(kind):
    if kind == "kick":
        n = int(0.3 * SR); t = np.arange(n) / SR; f = 54 + 92 * np.exp(-t * 32)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)).astype(np.float32)
    n = int(0.14 * SR); t = np.arange(n) / SR
    s = noise(0.14) * np.exp(-t * 32) * 0.55 + np.sin(2 * np.pi * 210 * t) * np.exp(-t * 24) * 0.45
    return hp_fast(s.astype(np.float32), 320)

MUSIC_END = 2318 / 30  # Music cuts sharply right before "So Australia officially retreated."
bar = 0; tt = 0.0
while tt < MUSIC_END:
    root, ch = prog[bar % 4]
    place(music, brass([midi(m) for m in ch], beat * 4 * 0.96), tt, 0.09)
    for b in range(4):
        tb = tt + b * beat
        if tb >= MUSIC_END: break
        place(music, drum("kick" if b % 2 == 0 else "snare"), tb, 0.48 if b % 2 == 0 else 0.28)
        place(music, pluck(midi(root), 0.36, 0.42), tb, 0.36)
        place(music, pluck(midi(ch[(b + bar) % 3] + 12), 0.2, 0.62), tb + beat / 2, 0.14)
    if bar % 2 == 1:
        for k, m in enumerate([ch[0] + 12, ch[1] + 12, ch[2] + 12]):
            place(music, brass([midi(m)], beat * 0.4), tt + 2 * beat + k * beat * 0.5, 0.065)
    bar += 1; tt += beat * 4

# Sharp cutoff at MUSIC_END + subtle low drone underneath payoff
i0 = int((MUSIC_END - 0.06) * SR)
music[i0:] *= np.linspace(1, 0, N - i0) ** 10
dn = int((DUR - MUSIC_END) * SR); td = np.arange(dn) / SR
drone = (np.sin(2 * np.pi * 55 * td) + 0.45 * np.sin(2 * np.pi * 82.4 * td)) * np.minimum(1, td / 0.8)
drone = lp_fast(drone.astype(np.float32), 450)
place(music, drone, MUSIC_END, 0.08)

# ---------------- SFX stem ----------------
sfx = np.zeros(N, np.float32)
def thunk(f0=95, d=0.28):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.5 * np.exp(-t * 36))) * np.exp(-t * 14) + lp_fast(noise(d), 1000) * np.exp(-t * 28) * 0.45).astype(np.float32)

def whoosh(d=0.45, fc=1600):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), fc) * np.sin(np.pi * t / d) ** 2 * 0.55).astype(np.float32)

def gun_pop():
    n = int(0.11 * SR); t = np.arange(n) / SR
    return (hp_fast(lp_fast(noise(0.11), 2400), 180) * np.exp(-t * 38) * 0.9 + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 42) * 0.6).astype(np.float32)

def crash(d=1.1):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for _ in range(10):
        i = int(rng.uniform(0, d * 0.55) * SR)
        g = thunk(rng.uniform(70, 170), 0.3) * rng.uniform(0.35, 0.85)
        s[i:i + len(g)] += g[: n - i]
    s += lp_fast(noise(d), 2200) * np.exp(-t * 3.5) * 0.25
    return s

def boing(f0=220, d=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.sin(2 * np.pi * 12 * t) * np.exp(-t * 5))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 0.55).astype(np.float32)

def clunk_hiss():
    n = int(0.65 * SR); t = np.arange(n) / SR
    c = thunk(130, 0.22) * 0.9
    h = hp_fast(lp_fast(noise(0.55), 5500), 1800) * np.exp(-np.arange(int(0.55 * SR)) / SR * 5.5) * 0.45
    out = np.zeros(n, np.float32)
    out[:len(c)] += c
    out[int(0.1 * SR):int(0.1 * SR) + len(h)] += h
    return out

def ting():
    n = int(0.9 * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(1976, 5), (2960, 7)]) * 0.35).astype(np.float32)

def sting():
    n = int(1.8 * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 44 * t) * np.exp(-t * 1.6) * 1.1
    hit = lp_fast(noise(1.8), 900) * np.exp(-t * 6.5) * 0.75
    stab = brass([midi(48), midi(51), midi(55)], 1.2)
    s = low + hit; s[:len(stab)] += stab * 1.9 * np.exp(-np.arange(len(stab)) / SR * 2.2)
    return s.astype(np.float32)

def crunch():
    n = int(0.28 * SR); t = np.arange(n) / SR
    return (hp_fast(lp_fast(noise(0.28), 4200), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * t)) * np.exp(-t * 11) * 0.75).astype(np.float32)

def wind(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 700) * (0.4 + 0.3 * np.sin(2 * np.pi * 0.4 * t)) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5)).astype(np.float32)

F = lambda f: f / 30

# Place SFX cues matched to story.js
place(sfx, whoosh(0.55), F(105), 0.55)            # hook pull-back
place(sfx, thunk(75, 0.32), F(175), 0.5)          # "and lost"
place(sfx, wind(5.5), F(205), 0.25)               # dusty farm
place(sfx, crash(1.1), F(510), 0.85)              # fence topples!
place(sfx, thunk(90, 0.3), F(715), 0.65)          # minister stamp
place(sfx, ting(), F(955), 0.5)                   # "over before lunch"
place(sfx, wind(4.5), F(1040), 0.22)              # ambush stillness
# Rapid Lewis gun bursts
for k in range(7):
    place(sfx, gun_pop(), F(1230 + k * 4), 0.75)
place(sfx, boing(240, 0.35), F(1272), 0.6)        # "Twelve birds fell"
place(sfx, clunk_hiss(), F(1331), 0.85)           # machine gun jams!
place(sfx, thunk(110, 0.28), F(1405), 0.6)        # truck reveal
place(sfx, boing(170, 0.3), F(1535), 0.65)        # "Bad idea"
# Bumpy chase thuds & emu zip whooshes
for k in range(6):
    place(sfx, thunk(85, 0.18), F(1580 + k * 26), 0.35)
    place(sfx, whoosh(0.28, 2600), F(1595 + k * 24), 0.45)
place(sfx, whoosh(0.5, 2200), F(1749), 0.6)       # flash to blueprint stage
place(sfx, whoosh(0.35, 3000), F(1888), 0.7)      # ninja emu leap!
for k in range(4):
    place(sfx, whoosh(0.26, 2800), F(1978 + k * 10), 0.5)  # radial scatter
place(sfx, wind(5.5), F(2135), 0.3)               # dusty retreat
place(sfx, sting(), F(2320), 0.9)                 # "So Australia officially retreated."
place(sfx, crunch(), F(2418), 0.7)                # "And the emus kept the wheat."

save_wav("music.wav", music)
save_wav("sfx.wav", sfx)
print("wrote music.wav & sfx.wav", f"({DUR:.2f}s)")
