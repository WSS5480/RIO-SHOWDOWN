import sys, subprocess, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('/home/claude/vid/kokoro-v1.0.onnx', '/home/claude/vid/voices-v1.0.bin')
lines = {'start': "Draw!", 'tower': "Tower down!", 'lost': "We lost a tower!", 'ot': "Overtime! Next tower wins.", 'min': "One minute left. Double energy!", 'win': "You win, partner.", 'lose': "They got you this time.", 'tie': "It's a draw."}
for n, t in lines.items():
    a, sr = k.create(t, voice='af_bella', speed=1.0, lang='en-us')
    sf.write(f'/home/claude/warlords/snd/{n}.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'/home/claude/warlords/snd/{n}.wav', '-ac', '1', '-b:a', '40k', f'/home/claude/warlords/snd/{n}.mp3'], check=True)
