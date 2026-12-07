"""Render a newly composed 15-second festive cue using synthesised instruments.
No recordings, samples or existing Christmas-song melody are used.
Optional asset-authoring script; not needed to build or serve the website.
Usage: python3 scripts/make-festive-music.py /tmp/noble-festive.wav
"""
import math,sys,wave,array
rate=44100
duration=15
left=[0.0]*(rate*duration)
right=[0.0]*(rate*duration)
beat=5/6

def tone(midi,start,length,volume,pan=0,bell=True):
    freq=440*2**((midi-69)/12)
    start_i=int(start*rate)
    n=min(int(length*rate),len(left)-start_i)
    for j in range(n):
        t=j/rate
        attack=min(1,t/(.008 if bell else .12))
        release=min(1,(length-t)/(.2 if bell else .4))
        if bell:
            value=(math.sin(2*math.pi*freq*t)*math.exp(-t*2.3)+.28*math.sin(2*math.pi*freq*2*t)*math.exp(-t*3.5)+.1*math.sin(2*math.pi*freq*3*t)*math.exp(-t*5))
        else:
            value=(math.sin(2*math.pi*freq*t)+.18*math.sin(2*math.pi*freq*2*t))*math.exp(-t*.65)
        value*=attack*release*volume
        left[start_i+j]+=value*math.sqrt((1-pan)/2)
        right[start_i+j]+=value*math.sqrt((1+pan)/2)

# Six bars in three: a light, newly composed music-box melody in D major.
melody=[[(78,0,1),(81,1,.5),(85,1.5,.5),(83,2,1)],
        [(81,0,1.5),(78,1.5,.5),(76,2,1)],
        [(79,0,.5),(83,.5,.5),(86,1,1),(85,2,1)],
        [(81,0,1),(76,1,.5),(78,1.5,.5),(80,2,1)],
        [(83,0,.5),(85,.5,.5),(86,1,1),(81,2,.5),(78,2.5,.5)],
        [(76,0,.5),(73,.5,.5),(74,1,2)]]
chords=[(50,57,66),(47,54,62),(43,55,62),(45,57,64),(43,55,62),(50,57,66)]
for bar,notes in enumerate(melody):
    for pitch,offset,length in notes:
        tone(pitch,(bar*3+offset)*beat,min(1.6,length*beat+.45),.19,(-.22 if pitch%2 else .22))
    for index,pitch in enumerate(chords[bar]):
        tone(pitch,bar*3*beat+index*.04,2.4,.085,(index-1)*.35,False)
    for off,pitch in [(1,chords[bar][1]+12),(2,chords[bar][2]+12)]:
        tone(pitch,(bar*3+off)*beat,.7,.045,-.25,False)
# Quiet stereo echoes add space; all sound is generated here.
for channel in [left,right]:
    for delay,gain in [(int(.16*rate),.12),(int(.31*rate),.07)]:
        source=channel[:]
        for i in range(delay,len(channel)):
            channel[i]+=source[i-delay]*gain
peak=max(max(map(abs,left)),max(map(abs,right)))
frames=array.array('h')
for i,(l,r) in enumerate(zip(left,right)):
    fade=min(1,i/(rate*.08),(len(left)-1-i)/(rate*.6))
    for v in (l,r):frames.append(int(v/peak*.72*max(0,fade)*32767))
if sys.byteorder!='little':frames.byteswap()
with wave.open(sys.argv[1] if len(sys.argv)>1 else '/tmp/noble-festive.wav','wb') as out:
    out.setnchannels(2);out.setsampwidth(2);out.setframerate(rate);out.writeframes(frames.tobytes())
