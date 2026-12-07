"""Regenerate the original Generations score. Requires NumPy and FFmpeg."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import wave
import numpy as np
rate=44100
step=5
length=8*step
count=rate*length
score=np.zeros(count)
rng=np.random.default_rng(450)
def hz(m): return 440 * 2**((m-69)/12)
def add(signal,when):
    np.add.at(score,(np.arange(len(signal))+int(when*rate))%count,signal)
def eased(x): return np.sin(np.pi/2*np.clip(x,0,1))**2
chords=[
    [50,57,60,64], [46,53,57,62], [48,55,60,64], [45,52,57,62],
    [50,57,62,65], [43,53,58,62], [46,53,57,64], [45,52,60,64],
]
melody=[[77,76],[72,74],[79,76],[72],[77,81],[77,74],[76,72],[69]]
for i,chord in enumerate(chords):
    t=np.arange(int(rate*6.65))/rate
    for j,m in enumerate(chord):
        f=hz(m);cycles=2*np.pi*f*t
        phase=rng.uniform(0,2*np.pi)
        env=eased(t/(.85+j*.10))*eased((6.65-t)/(1.45+j*.08))
        wobble=1+.13*np.sin(2*np.pi*(.14+.035*j)*t+phase)
        color=.50*np.sin(cycles+phase)+.21*np.sin(cycles*1.0016+phase*.5)+.16*np.sin(2*cycles+phase)+.06*np.sin(3*cycles+phase)
        add((.064 if j==0 else .043)*env*wobble*color,i*step+.08*j)
    for j,m in enumerate(melody[i]):
        t=np.arange(int(rate*3.8))/rate
        f=hz(m)
        env=eased(t/.09)*np.exp(-1.03*t)*eased((3.8-t)/.32)
        tone=.73*np.sin(2*np.pi*f*t)+.18*np.sin(4*np.pi*f*t)*np.exp(-2*t)+.07*np.sin(2*np.pi*f*3.006*t)*np.exp(-3*t)
        add(.067*env*tone, i*step+.9+j*2.0+(.2 if i%2 else 0))
# Subtle air after the plucks; circular offsets keep the loop boundary smooth.
for lag,amount in [(.071,.12),(.147,.084),(.239,.075),(.391,.05),(.611,.028)]:
    score=score+amount*np.roll(score,int(rate*lag))
score-=score.mean()
score*=.285/np.max(np.abs(score))
asset = Path(__file__).resolve().parents[1] / "audio/generations/quiet-thread.mp3"
asset.parent.mkdir(parents=True, exist_ok=True)
with TemporaryDirectory() as directory:
    wav = str(Path(directory) / "score.wav")
    with wave.open(wav, "wb") as f:
        f.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        f.writeframes(np.round(score*32760).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", wav,
        "-af", "loudnorm=I=-25:TP=-9:LRA=6", "-ar", "44100", "-ac", "1",
        "-codec:a", "libmp3lame", "-b:a", "64k", "-metadata",
        "title=The Golden Thread - Generations ambient score", str(asset)], check=True)
