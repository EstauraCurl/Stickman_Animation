#!/usr/bin/env python3
"""Mix voice.mp3 + music.wav + sfx.wav into mix_raw.wav.

Locks music to exactly 50% of voice gated RMS (-6.0 dB), and SFX to 50%
of voice gated RMS with peaks capped at 0.7x voice peak.
Usage: python3 mix.py voice.mp3 music.wav sfx.wav [out.wav]
"""
import subprocess, sys, wave
import numpy as np

SR = 48000

def load_mono(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True
    ).stdout
    return np.frombuffer(raw, np.float32).copy()

def gated_rms(x, frame_ms=50, rel_thresh_db=-20.0):
    win = max(1, int(SR * frame_ms / 1000))
    n_frames = len(x) // win
    if n_frames == 0:
        return float(np.sqrt(np.mean(x ** 2) + 1e-12))
    frames = x[: n_frames * win].reshape(n_frames, win)
    e = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    peak_e = float(np.max(e))
    thresh = max(1e-4, peak_e * (10 ** (rel_thresh_db / 20.0)))
    active = e[e >= thresh]
    if len(active) == 0:
        return float(np.sqrt(np.mean(x ** 2) + 1e-12))
    return float(np.sqrt(np.mean(active ** 2)))

def db(ratio):
    return 20.0 * np.log10(max(ratio, 1e-12))

def main():
    voice_p, music_p, sfx_p = sys.argv[1], sys.argv[2], sys.argv[3]
    out_p = sys.argv[4] if len(sys.argv) > 4 else "mix_raw.wav"

    voice = load_mono(voice_p)
    N = len(voice)

    def fit(x):
        out = np.zeros(N, np.float32)
        out[: min(N, len(x))] = x[:N]
        return out

    music = fit(load_mono(music_p))
    sfx = fit(load_mono(sfx_p))

    v_rms = gated_rms(voice)
    v_peak = float(np.max(np.abs(voice)) + 1e-12)

    m_rms = gated_rms(music)
    target_m = v_rms * 0.5  # exactly -6.0 dB
    if m_rms > 1e-7:
        music *= target_m / m_rms

    s_rms = gated_rms(sfx)
    target_s = v_rms * 0.5
    if s_rms > 1e-7:
        sfx *= target_s / s_rms
    # Cap SFX peaks at 0.7x voice peak so no hit pokes out over narration
    s_cap = v_peak * 0.7
    s_peak_before = float(np.max(np.abs(sfx)) + 1e-12)
    if s_peak_before > s_cap:
        sfx = np.clip(sfx, -s_cap, s_cap)

    m_meas = gated_rms(music)
    s_meas = gated_rms(sfx)
    print(f"voice: gated RMS = {v_rms:.4f} ({db(v_rms):.1f} dBFS), peak = {v_peak:.4f}")
    print(f"music: gated RMS = {m_meas:.4f} ({db(m_meas / v_rms):+.2f} dB vs voice)")
    print(f"sfx:   gated RMS = {s_meas:.4f} ({db(s_meas / v_rms):+.2f} dB vs voice), peak = {np.max(np.abs(sfx)):.4f} (cap {s_cap:.4f})")

    mix = voice + music + sfx
    fade = min(N, int(0.04 * SR))
    if fade > 0:
        mix[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)

    # Single linear gain to leave safe headroom before finish.sh loudnorm+limiter
    pk = float(np.max(np.abs(mix)) + 1e-12)
    if pk > 0.95:
        mix *= 0.95 / pk

    pcm = (np.clip(mix, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(out_p, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"wrote {out_p} ({N / SR:.2f}s)")

if __name__ == "__main__":
    main()
