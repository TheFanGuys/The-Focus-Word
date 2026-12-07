#!/usr/bin/env python3
"""Synthesize the original Generations chapel score. Requires NumPy, SciPy and FFmpeg."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import wave
import numpy as np
from scipy.signal import butter, sosfiltfilt

# Original wordless choir and organ setting. Each entry is bass, tenor, alto, soprano.
voices = [
    (50, 57, 65, 69), (46, 62, 65, 69), (45, 60, 65, 67), (48, 55, 65, 67),
    (50, 57, 64, 65), (43, 58, 62, 69), (46, 58, 65, 69), (48, 55, 64, 67),
    (41, 60, 65, 69), (52, 60, 67, 72), (50, 57, 65, 74), (46, 62, 65, 72),
    (45, 60, 65, 69), (43, 58, 62, 67), (48, 55, 65, 70), (41, 60, 65, 69),
]
tones = ([(0, 69), (2.7, 67), (5, 65), (8, 67), (10, 69), (14.8, 67), (17.4, 65),
          (20, 64), (24.6, 65), (28.3, 67), (32, 69), (36.6, 72), (40.6, 74),
          (44.6, 72), (49, 69), (53, 67), (56, 65), (59.4, 64), (63, 65)])
sr, bar = 32000, 4
n = sr * bar * len(voices)
rng = np.random.default_rng(193)
mix = np.zeros((2, n), dtype=np.float64)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12.0)
def rise(x):
    return np.sin(np.clip(x, 0, 1) * np.pi * .5) ** 2

def put(signal, at, pan):
    i = (np.arange(signal.size) + round(at * sr)) % n
    pan = np.clip(pan, -.95, .95)
    mix[0, i] += signal * np.sqrt((1-pan)/2)
    mix[1, i] += signal * np.sqrt((1+pan)/2)

def resonances(f, harmonics, vowels):
    f = f*harmonics
    response = np.full_like(f, .040)
    for center, width, power in vowels:
        response += power*np.exp(-.5*((f-center)/width)**2)
    response *= harmonics ** -.71
    return response / (np.linalg.norm(response) + 1e-7)

def singer(m, at, duration, pan, amplitude, color):
    f = hz(m)
    t = np.arange(round(sr*duration)) / sr
    cents = rng.uniform(-7.0, 7.0) + rng.uniform(5, 12)*np.sin(
        2*np.pi*rng.uniform(4.6, 5.7)*t+rng.uniform(0, 6.28))
    cents += 3.5*np.sin(2*np.pi*rng.uniform(.35, .57)*t+rng.uniform(0, 6.28))
    phase = 2*np.pi*np.cumsum(f*np.exp2(cents/1200))/sr
    harmonics = np.arange(1, min(19, int(2800/f)) + 1, dtype=float)
    a = resonances(f, harmonics, ((425, 155, 1.1), (900, 160, .52), (2350, 310, .24)))
    b = resonances(f, harmonics, ((665, 160, 1.10), (1120, 210, .67), (2450, 340, .36)))
    opening = (.15+.62*color)*rise(t/(duration*.55)) + .06
    sig = np.zeros(t.shape)
    for h,left,right in zip(harmonics,a,b):
        offset = rng.uniform(-.38,.38)
        sig += (left+(right-left)*opening)*np.sin(h*phase + offset)
    env = rise(t/rng.uniform(.60,.92))*rise((duration-t)/1.38)
    breath = .004*rng.standard_normal(len(t))
    put(amplitude*env*(sig+breath), at, pan)

for bar_index, notes in enumerate(voices):
    # Keep original hymn-like breathing. A fuller choir comes in for the last half.
    strength = [0.56,.59,.61,.59,.65,.69,.71,.68,.77,.85,.91,.87,.81,.78,.83,.69][bar_index]
    for j,m in enumerate(notes):
        for layer in range(3):
            singer(m, bar_index*bar+.08*j+rng.uniform(.015,.12), bar+1.44,
                [-.33,-.55,.40,.28][j]+(.19*(layer-1)),
                .0134*strength*(1 if layer==0 else .62), min(1,.22+.037*bar_index))
    # Soft organ principal and flute stops, sonically behind the choir.
    t = np.arange(round(sr*(bar+1.35))) / sr
    env = rise(t/.75)*rise((bar+1.35-t)/1.25)
    for j,m in enumerate(notes[:3]):
        y = 2*np.pi*hz(m-(12 if j==0 else 0))*t
        osc = .76*np.sin(y)+.15*np.sin(y*2)+.052*np.sin(y*3)+.025*np.sin(y*4)
        put((.019 if j==0 else .013)*env*osc*strength,bar_index*bar,[-.18,0,.16][j])
for i,(at,m) in enumerate(tones):
    singer(m,at+.14,2.55 if i>=8 else 2.15,.04,.017 if i>=8 else .011,.58)
# A small, diffuse chapel tail with separate stereo reflections. Circular rendering
# carries the room tail through the loop seam; no abrupt drums or reset click.
dry=mix.copy()
for c in range(2):
    for delay,gain in [(.027,.16),(.049,.13),(.082,.095),(.127,.082),(.183,.061)]:
        mix[c] += np.roll(dry[1-c],round((delay+.008*c)*sr))*gain
    tail=np.zeros(n)
    t=np.arange(round(sr*3.7))/sr
    noise=rng.normal(0,1,len(t))
    noise=sosfiltfilt(butter(2,[200,3600],btype='bandpass',fs=sr,output='sos'),noise)
    noise*=np.exp(-t/0.86)*rise(t/.035)
    tail[round(.063*sr):round(.063*sr)+len(t)]=noise/(np.linalg.norm(noise)+1e-10)*.35
    mix[c] += np.fft.irfft(np.fft.rfft(dry[c]*.6+dry[1-c]*.4)*np.fft.rfft(tail),n=n)
mix=sosfiltfilt(butter(2,55,btype='highpass',fs=sr,output='sos'),mix,axis=-1)
mix*=.46/max(1e-6,np.abs(mix).max())
asset=Path(__file__).resolve().parents[1]/"audio/generations/chapel-thread.mp3"
asset.parent.mkdir(parents=True,exist_ok=True)
with TemporaryDirectory() as folder:
    wav=str(Path(folder)/"score.wav")
    with wave.open(wav,"wb") as handle:
        handle.setparams((2,2,sr,0,"NONE","not compressed"))
        handle.writeframes(np.round(mix.T*32760).astype("<i2").tobytes())
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",wav,
        "-af","loudnorm=I=-24:TP=-8:LRA=8","-ar","44100","-ac","2",
        "-codec:a","libmp3lame","-b:a","80k","-metadata","title=Eden to Bethlehem - Chapel score",str(asset)],check=True)
