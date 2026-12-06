# python3 tools/animjson.py  -> art/anim/<unit>.json for the three-quarter sheets <unit>_f.webp / <unit>_b.webp
# Sheets: 768x576 = 4x3 grid of 192x192 frames. Row 0 walk, row 1 attack (wind-up, aim, FIRE, recover), row 2 die.
# Per-frame anchors are measured from the alpha so the figure stays planted (the painted frames drift sideways).
# Hand-picked per unit: fire frame, which way the figure aims as painted (aim: 1 right, -1 left, 0 symmetric),
# bad frames swapped for a neighbour, on-field size (frame height in tiles), degreen (frames whose green glow is removed at load).
import json, os
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'art', 'anim')
FW = 192
UNITS = {
  #            size  f: fire aim  b: fire aim   fixes {view: {frame: replacement}}
  'ranger':   (3.3, (2, 1),  (2, -1), {}),
  'rifles':   (3.1, (2, 1),  (2, -1), {'b': {10: 11}}),  # rifles_b die 3rd frame sits up oddly
  'smith':    (3.7, (2, -1), (2, -1), {}),
  'bandits':  (2.9, (1, -1), (1, 1),  {}),
  'vaqueros': (3.8, (2, 1),  (2, 1),  {'b': {11: 10}}),
  'doc':      (3.2, (2, 1),  (3, 1),  {}),
  'dyna':     (3.1, (2, 1),  (2, 1),  {}),
  'sawbones': (3.2, (2, 1),  (2, 1),  {}),
  'sharp':    (3.2, (2, 1),  (2, 1),  {}),
  'cannon':   (3.6, (2, 0),  (2, 0),  {'f': {5: 4}}),
  'gatling':  (3.5, (1, 0),  (1, 0),  {}),
}
def bbox(a, i):
  c, r = i % 4, i // 4
  return a.crop((c * FW, r * FW, c * FW + FW, r * FW + FW))
def measure(img, i, lying):
  a = bbox(img.split()[3], i).point(lambda v: 255 if v > 40 else 0)
  b = a.getbbox()
  if not b: return None, None
  x0, y0, x1, y1 = b
  # torso band for standing frames (steady while legs swing), whole figure for lying frames
  ty0, ty1 = (y0, y1) if lying else (y0 + int((y1 - y0) * 0.3), y0 + int((y1 - y0) * 0.65))
  px = a.load(); sx = n = 0
  for y in range(ty0, ty1):
    for x in range(x0, x1):
      if px[x, y]: sx += x; n += 1
  return (sx / n if n else (x0 + x1) / 2), b
for u, (size, ff, fb, fix) in UNITS.items():
  out = {'view': '3q', 'frameWidth': FW, 'frameHeight': FW, 'cols': 4, 'size': size, 'walkFps': 8,
         'sheets': {'f': u + '_f.webp', 'b': u + '_b.webp'}}
  for v, (fire, aim) in (('f', ff), ('b', fb)):
    img = Image.open(os.path.join(D, u + '_' + v + '.webp')).convert('RGBA')
    m = [measure(img, i, i >= 8) for i in range(12)]
    rowBottom = [max(m[r * 4 + k][1][3] for k in range(4) if m[r * 4 + k][1]) for r in range(3)]
    anchor = []
    for i in range(12):
      cx, b = m[i]
      ay = rowBottom[i // 4] if i < 8 else b[3] - 4
      anchor.append([round(cx, 1), ay])
    frames = list(range(12))
    for k, rep in fix.get(v, {}).items(): frames[k] = rep
    x0, y0, x1, y1 = m[0][1]
    out[v] = {'walk': frames[0:4], 'attack': frames[4:8], 'fire': fire, 'die': frames[8:12], 'aim': aim, 'anchor': anchor,
              'height': rowBottom[0] - y0, 'card': [x0, y0, x1 - x0, y1 - y0]}
  if u == 'doc': out['degreen'] = {'b': [8, 9]}  # doc_b die frames carry a bright green alchemy glow
  json.dump(out, open(os.path.join(D, u + '.json'), 'w'), separators=(',', ':'))
  print(u, 'f h', out['f']['height'], 'b h', out['b']['height'])
