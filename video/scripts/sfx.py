"""يولّد المؤثرات الصوتية والموسيقى الخلفية لفيديو موئل (صوت مُركّب، بلا ملفات خارجية)."""
import numpy as np, wave, os, sys

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def t(d): return np.arange(int(SR * d)) / SR

def save(name, x, stereo=None):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.stack([x, x], 1)
    peak = np.max(np.abs(x)) or 1
    x = x / peak * 0.89
    data = (x * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())

def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y

def lp_fast(x, fc, n=2):
    from scipy.signal import butter, lfilter
    b, a = butter(n, fc / (SR / 2)); return lfilter(b, a, x)

def bp(x, lo, hi, n=2):
    from scipy.signal import butter, lfilter
    b, a = butter(n, [lo / (SR / 2), hi / (SR / 2)], btype="band"); return lfilter(b, a, x)

def env(n, a, d):
    tt = np.arange(n) / SR
    return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / d)

def reverb(x, secs=1.6, mix=0.25):
    n = int(SR * secs); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 4 / secs)
    ir = lp_fast(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    from scipy.signal import fftconvolve
    wet = fftconvolve(x, ir)
    dry = np.concatenate([x, np.zeros(len(wet) - len(x))])
    return dry * (1 - mix) + wet * mix * 0.5

# خطوات: نقرة مطفية ناعمة (مادة الميم المطفية)
for k, f0 in enumerate([150, 165, 140]):
    n = int(SR * 0.16); tt = t(0.16)
    thump = np.sin(2 * np.pi * f0 * tt * (1 - 0.4 * tt / 0.16)) * env(n, 0.002, 0.035)
    tick = bp(rng.standard_normal(n), 1800, 5200) * env(n, 0.0005, 0.008) * 0.5
    save(f"step{k}", reverb(thump + tick, 0.5, 0.12))

def pop(f0=880):
    n = int(SR * 0.25); tt = t(0.25)
    x = np.sin(2 * np.pi * f0 * tt + 2 * np.sin(2 * np.pi * f0 * 2 * tt) * np.exp(-tt * 40)) * env(n, 0.001, 0.05)
    return reverb(x, 0.8, 0.25)
save("pop", pop(880))
save("tick", reverb(bp(rng.standard_normal(int(SR * .05)), 2500, 7000) * env(int(SR * .05), .0005, .006), .3, .1))

n = int(SR * 0.5); tt = t(0.5)
save("land", reverb(np.sin(2 * np.pi * 90 * tt * (1 - .5 * tt)) * env(n, .002, .08) + bp(rng.standard_normal(n), 300, 1500) * env(n, .001, .03) * .4, .9, .2))
save("crouch", reverb(bp(rng.standard_normal(int(SR*.3)), 400, 2000) * np.sin(np.linspace(0, np.pi, int(SR*.3))) * .4, .4, .1))
save("settle", reverb(np.sin(2*np.pi*70*t(.6))*env(int(SR*.6), .01, .15), 1.2, .2))

def sweep(d, lo, hi, curve=1.0):
    nn = int(SR * d); x = rng.standard_normal(nn); out = np.zeros(nn); seg = 1024
    for i in range(0, nn, seg):
        p = (i / nn) ** curve; c = lo + (hi - lo) * np.sin(np.pi * p)
        out[i:i+seg] = bp(x[i:i+seg], max(50, c * .6), min(SR/2-100, c * 1.4), 1)
    return out * np.sin(np.linspace(0, np.pi, nn)) ** 2
save("whoosh", reverb(sweep(1.1, 300, 2600), 1.2, .2))
save("whip", reverb(sweep(.5, 400, 5000), .8, .2))
save("slide", reverb(sweep(1.3, 150, 900) * .8 + np.sin(2*np.pi*55*t(1.3))*np.sin(np.linspace(0,np.pi,int(SR*1.3)))*.3, 1.0, .2))
save("rise", reverb(sweep(1.0, 200, 1400) * .7 + np.sin(2*np.pi*(80+60*t(1.0))*t(1.0))*np.sin(np.linspace(0,np.pi,SR))*.25, 1.2, .25))

# طيّ الورق: نقرات متتابعة تتسارع
nn = int(SR * 3.0); x = np.zeros(nn); tt0 = 0.0; gap = .26
while tt0 < 2.8:
    i = int(tt0 * SR); m = int(SR * .07)
    if i + m < nn: x[i:i+m] += bp(rng.standard_normal(m), 900, 6000) * env(m, .0005, .012) * (0.5 + rng.random() * .5)
    tt0 += gap; gap = max(.045, gap * .9)
x += sweep(3.0, 200, 1200) * .25
save("fold", reverb(x, 1.0, .2))

def bell(f0, d=2.5):
    nn = int(SR * d); tt = t(d)
    x = sum(a * np.sin(2*np.pi*f0*r*tt) * np.exp(-tt * k) for r, a, k in [(1, 1, 1.6), (2.01, .4, 3), (3.02, .2, 5), (4.1, .1, 7)])
    return x * np.minimum(1, tt / .003)
save("chime", reverb(bell(784) + bell(1175) * .6, 2.5, .35))
_s = sweep(1.2, 800, 3000)
save("send", reverb(bell(1047, 1.2) * .7 + _s * .3, 1.2, .25))
save("open", reverb(sweep(1.6, 200, 1800) * .6 + bell(523, 1.6) * .5, 1.5, .3))
save("link", reverb(bell(659, 1.6) * .6 + bell(988, 1.6) * .4, 1.6, .3))
nn = int(SR * 1.5); tt = t(1.5)
save("scan", reverb(np.sin(2*np.pi*(600 + 400*tt)*tt) * .15 * np.sin(np.linspace(0, np.pi, nn)) + bp(rng.standard_normal(nn), 3000, 8000) * .05, 1.0, .2))

# موسيقى خلفية: وسادة دافئة بطيئة + نبض خفيف (96 ثانية)
D = 96.5; N = int(SR * D); tt = np.arange(N) / SR
def note(m): return 440 * 2 ** ((m - 69) / 12)
chords = [[50, 57, 62, 65, 69], [46, 53, 58, 62, 65], [48, 55, 60, 64, 67], [45, 52, 57, 60, 64]]  # Dm9 Bb C Am
L = np.zeros(N); R = np.zeros(N); bar = 8.0
for ci in range(int(D / bar) + 1):
    ch = chords[ci % 4]; s0 = ci * bar
    a = int(max(0, (s0 - 1.5)) * SR); b = int(min(D, s0 + bar + 2.5) * SR)
    seg = tt[a:b] - s0
    shape = np.clip((seg + 1.5) / 3.0, 0, 1) * np.clip((bar + 2.5 - seg) / 3.0, 0, 1)
    for j, mnote in enumerate(ch):
        fr = note(mnote)
        for det, pan in [(-0.12, .7), (0.12, .3)]:
            ph = 2 * np.pi * fr * (1 + det / 100) * seg
            v = (np.sin(ph) + .25 * np.sin(2 * ph) + .1 * np.sin(3 * ph)) * shape * (.16 if j == 0 else .085)
            L[a:b] += v * pan; R[a:b] += v * (1 - pan)
# نبض ناعم كل نصف ثانية بعد الثانية 13
for k in range(int(13 / .5), int(D / .5)):
    s = int(k * .5 * SR); m = int(SR * .4)
    if s + m >= N: break
    ch = chords[int(k * .5 / bar) % 4]; fr = note(ch[(k % 3) + 2] + 12)
    v = np.sin(2 * np.pi * fr * tt[:m]) * np.exp(-tt[:m] * 9) * .05 * (1 if k % 2 == 0 else .6)
    L[s:s+m] += v * .6; R[s:s+m] += v * .4
fade = np.clip(tt / 3, 0, 1) * np.clip((D - tt) / 4, 0, 1)
L = lp_fast(L * fade, 4500); R = lp_fast(R * fade, 4500)
from scipy.signal import fftconvolve
irn = int(SR * 3); ir = rng.standard_normal(irn) * np.exp(-np.arange(irn) / SR * 1.6); ir = lp_fast(ir, 3000); ir /= np.sqrt(np.sum(ir**2))
L = L * .7 + fftconvolve(L, ir)[:N] * .2; R = R * .7 + fftconvolve(R, ir[::-1].copy())[:N] * .2
save("music", np.stack([L, R], 1))
print("done")
