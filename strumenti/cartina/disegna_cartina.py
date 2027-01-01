"""Disegna la cartina dei Castelli: sprites/ui/cartina_castelli.png (240x200).
Legge posti e strade da dati/cartina.js. Uso: python3 strumenti/cartina/disegna_cartina.py"""
import json, math, os, random, subprocess
from PIL import Image, ImageDraw

RADICE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
JS = ("const fs=require('fs');const C=new Function(fs.readFileSync('dati/cartina.js','utf8')+';return CARTINA')();"
      "console.log(JSON.stringify(C))")
C = json.loads(subprocess.check_output(['node', '-e', JS], cwd=RADICE))
W, H, K = C['w'], C['h'], C['casella']
POSTI = {p['id']: p for p in C['posti']}
random.seed(7)
im = Image.new('RGB', (W, H), '#8fd06a')
px, d = im.load(), ImageDraw.Draw(im)
def esa(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def centro(x, y): return round(x * K + K / 2), round(y * K + K / 2)

# ── Terreno: prato, colline più scure verso i monti, asfalto di Roma ──
def quota(x, y):
    """Quanto è alto il terreno (0-1): i monti stanno fra Rocca di Papa e Monte Cavo."""
    q = 0
    for cx, cy, rx, ry, a in ((62, 30, 62, 42, 1.0), (134, 12, 62, 26, .85), (22, 74, 30, 22, .55), (140, 60, 40, 22, .45)):
        q = max(q, a * (1 - math.hypot((x - cx) / rx, (y - cy) / ry)))
    return q + .035 * math.sin(x / 5) + .035 * math.sin(y / 4 + x / 9)
VERDI = [esa(c) for c in ('#9ad873', '#86ca62', '#72b955', '#8fae58', '#a89a5c')]
for y in range(H):
    for x in range(W):
        q = quota(x, y)
        g = 0 if q < .1 else 1 if q < .27 else 2 if q < .45 else 3 if q < .66 else 4
        r, v, b = VERDI[g]
        if g < 4 and quota(x, y + 1) < (.1, .1, .27, .45)[g] and g:      # bordo in ombra di ogni gradino
            r, v, b = r - 26, v - 26, b - 20
        elif (x * 3 + y * 5) % 23 == 0 and (x + y) % 2: r, v, b = r + 14, v + 10, b + 12
        px[x, y] = (r, v, b)
# Roma in basso a sinistra: isolati di palazzi
for y in range(162, H):
    for x in range(0, 78):
        if x + (y - 162) * -.9 < 44 + 4 * math.sin(y / 3): px[x, y] = (200, 196, 180) if (x // 2 + y // 2) % 9 else (186, 181, 164)

OCCUPATE = set()            # caselle con strade, città, laghi: niente alberi lì
def segna(x, y, r=0):
    for a in range(-r, r + 1):
        for b in range(-r, r + 1): OCCUPATE.add((round(x) + a, round(y) + b))

# ── Laghi: cratere, riva, acqua a onde ──
def lago(cx, cy, rx, ry, storto):
    def dentro(x, y, e):
        a = math.atan2(y - cy, x - cx)
        k = 1 + storto * math.sin(2 * a + 1) + .03 * math.sin(5 * a)
        return math.hypot((x - cx) / (rx * k + e), (y - cy) / (ry * k + e)) < 1
    for y in range(H):
        for x in range(W):
            if dentro(x, y, 6): px[x, y] = esa('#6fae50') if (x + y) % 3 else esa('#5f9c46')
            if dentro(x, y, 3): px[x, y] = esa('#e6d79a') if y > cy else esa('#b79d62')
            if dentro(x, y, 1): px[x, y] = esa('#2f6fb8')
            if dentro(x, y, -1): px[x, y] = esa('#4a98dc')
            if dentro(x, y, -6): px[x, y] = esa('#3c84cc')
            if dentro(x, y, -2) and y % 5 == 0 and (x + y * 3) % 11 < 4: px[x, y] = esa('#9fd4f4')
    for y in range(H // K):
        for x in range(W // K):
            if dentro(*centro(x, y), 6): OCCUPATE.add((x, y))
lago(*centro(14.2, 15.7), 25, 20, .10)
lago(*centro(24, 14.6), 13, 11, .07)

# ── Strade ──
vie = [p for p in C['posti'] if p.get('strada')]
def traccia(p, largo, colore):
    punti = [centro(*c) for c in p['strada']]
    for (x0, y0), (x1, y1) in zip(punti, punti[1:]):
        d.rectangle([min(x0, x1) - largo, min(y0, y1) - largo, max(x0, x1) + largo - 1, max(y0, y1) + largo - 1], fill=colore)
for p in vie:
    for (x0, y0), (x1, y1) in zip(p['strada'], p['strada'][1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) or 1
        for i in range(n + 1): segna(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)
# Sentieri sottili verso i posti fuori dalle strade
SENTIERI = [[(3, 14), (3, 9)], [(8, 6), (8, 5), (5, 5), (5, 3)], [(8, 5), (9, 5), (9, 3)], [(13, 7), (10, 7)], [(13, 5), (16, 5)],
            [(25, 11), (25, 13)], [(21, 14), (23, 14)], [(24, 20), (24, 18)], [(28, 9), (28, 7)]]
for via in SENTIERI:
    for (x0, y0), (x1, y1) in zip(via, via[1:]):
        for i in range(max(abs(x1 - x0), abs(y1 - y0)) + 1):
            segna(x0 + ((x1 > x0) - (x1 < x0)) * i, y0 + ((y1 > y0) - (y1 < y0)) * i)
for largo, colore in ((2, '#8a7240'), (1, '#e4cd8c')):
    for via in SENTIERI: traccia({'strada': via}, largo, colore)
superficie = [p for p in vie if p['id'] != 'tunnel']
for p in superficie: traccia(p, 4, '#8a7240')
for p in superficie: traccia(p, 3, '#f0dca0')
for p in superficie: traccia(p, 1, '#fbeec4')
punti = [centro(*c) for c in POSTI['tunnel']['strada']]       # galleria: tratteggio sotto i monti
for (x0, y0), (x1, y1) in zip(punti, punti[1:]):
    n = max(abs(x1 - x0), abs(y1 - y0))
    for i in range(0, n + 1, 5):
        x, y = x0 + (x1 - x0) * i // n, y0 + (y1 - y0) * i // n
        d.rectangle([x - 1, y - 1, x + 1, y + 1], fill='#5a4a34')

# ── Timbri in pixel: una lettera per colore ──
COL = {'k': '#2c2430', 'v': '#2f7d3c', 'V': '#4fa84c', 'L': '#7ccc62', 't': '#6b4a2c', 'm': '#8c7355', 'M': '#b59a72', 'n': '#6a5440',
       'b': '#ffffff', 'g': '#c9d6e6', 'G': '#8b97a8', 'r': '#d84a3a', 'R': '#a32f28', 'w': '#f6edd6', 'W': '#d5c6a2', 'a': '#3f7fd0', 'A': '#2a5a9c',
       'o': '#f59a2a', 'y': '#ffd84a', 'u': '#8a4fa8', 'U': '#b377cc', 's': '#6e6a78', 'S': '#9c98a6', 'N': '#1a1620'}
def timbro(righe, x, y):
    righe = [r for r in righe.strip('\n').split('\n')]
    larga = max(map(len, righe)); x0, y0 = x - larga // 2, y - len(righe) // 2
    for j, r in enumerate(righe):
        for i, c in enumerate(r):
            if c in COL and 0 <= x0 + i < W and 0 <= y0 + j < H: px[x0 + i, y0 + j] = esa(COL[c])
ALBERO = """
..vv..
.vVLv.
vVLLVv
vVVLVv
.vVVv.
..tt..
"""
MONTE = """
.....kk.....
....kMMk....
....kMmk....
...kMMmnk...
..kMMmmnk...
..kMMmmnnk..
.kMMMmmnnk..
.kMMmmmnnnk.
kMMMmmmnnnnk
kkkkkkkkkkkk
"""
CIMA = """
.......kk.......
......kbbk......
.....kbbgk......
.....kbbggk.....
....kbbbggGk....
....kbbggGnk....
...kMbMgmnnk....
..kMMMMmmnnnk...
..kMMMmmmnnnk...
.kMMMmmmmnnnnk..
.kMMMmmmmnnnnnk.
kMMMMmmmmnnnnnnk
kkkkkkkkkkkkkkkk
"""
VULCANO = """
......o.y.......
.....y.o.y......
.....kooook.....
....krooyork....
....kmrormnk....
...kMMmrmmnnk...
...kMMmrmmnnk...
..kMMmmmrmnnnk..
.kMMMmmmrmnnnk..
.kMMmmmmmmnnnnk.
kMMMmmmmmmnnnnnk
kkkkkkkkkkkkkkkk
"""
CITTA = """
......kk........
.....krrk.kkkk..
....krrrRkrrrRk.
...krrrrrRkrrrRk
...kkwwwWkkkkkkk
..kkkwawWkwwawWk
.krrkkwwWkwwwwWk
krrrRkkkkkkkkkkk
kwwWkkrrrRkwakWk
kwaWkrrrrrRkwkWk
kwwWkkwwwWkkkkk.
kkkkkkwkaWk.....
.....kkkkkk.....
"""
LEGA = """
......ky........
......kyyy......
......k.........
.kkk.kuuk.kkk...
.kUkkUUuukkUk...
.kuuuuuuuuuuk...
.kwwwwwwwwwWk...
.kwaawkkwaawWk..
.kwwwwkkwwwwWk..
.kwwwkNNkwwwWk..
.kkkkkkkkkkkkk..
"""
CUPOLA = """
....kkkk....
..kkggGbkk..
.kgbgGkbGGk.
.kgggkbkGGk.
kgggkbkgGGGk
kkkkkkkkkkkk
.kwwWkkwwWk.
.kwwWkkwwWk.
.kkkkkkkkkk.
"""
ROVINE = """
.kkkkkkkkkkk.
.kwwwwwwwwWk.
..kkkkkkkkk..
..kwk.kwk....
..kwk.kwk.k..
..kwk.kwkkwk.
..kwk.kwkkwk.
.kkkkkkkkkkkk
.kwwwwwwwwwWk
.kkkkkkkkkkkk
"""
GROTTA = """
...kkkkkk...
..kMMMmmnk..
.kMMkkkkmnk.
.kMkNNNNknk.
kMmkNNNNknnk
kMmkNNNNknnk
kkkkkkkkkkkk
"""
TEMPIO = """
.....kk.....
...kkwwkk...
.kkwwwwwWkk.
kkkkkkkkkkkk
.kwkwkwkwWk.
.kwkwkwkwWk.
.kwkwkwkwWk.
kkkkkkkkkkkk
"""
NAVE = """
......kb......
......kbbb....
......kbbbb...
......kbbbbb..
......k.......
kkkkkkkkkkkkkk
.ktttttttttok.
..kttttttttk..
...kkkkkkkk...
"""
STAGNO = """
k.k.k.k.k.k.k.
MkMkMkMkMkMkMk
kMMMMMMMMMMMMk
MkLLLLLLLLLLkM
k.LaaaaLLvVLk.
M.LaggaaLVvLM.
kLLaaaaaLvLLk.
MkMkMkMkMkMkMk
kMMMMMMMMMMMMk
k.k.k.k.k.k.k.
"""
ARCHI = """
kkkkkkkkkkkkkkkkkkkkkkkkkkkk
kWwwwwwwwwwwwwwwwwwwwwwwwwWk
kkkkkkkkkkkkkkkkkkkkkkkkkkkk
.kwk...kwk...kwk...kwk...kwk
.kwk...kwk...kwk...kwk...kwk
.kwk...kwk...kwk...kwk...kwk
.kwk...kwk...kwk...kwk...kwk
"""
VITE = """
u.u.u
vUvuv
t.t.t
"""
PONTE = """
kkkkkkkkkkkkkk
kwwwwwwwwwwwWk
kkwkkkkwkkkkWk
.kwk..kwk..kWk
.kwk..kwk..kWk
"""
VIGNE = ((.6, 13), (.6, 14.4), (.8, 15.8), (5.4, 15.2), (5.6, 16.4), (5.2, 17.6), (10, 13.6), (10.6, 10.4))
for x, y in VIGNE: segna(x, y); segna(x + 1, y)
for p in C['posti']:
    if p['tipo'] in ('citta', 'speciale', 'grotta'): segna(p['x'], p['y'], 1)
    elif p['tipo'] in ('bosco',): segna(p['x'], p['y'])
# Montagne di contorno, poi i boschi dove resta posto (dall'alto in basso: chi sta sotto copre)
for x, y in ((1.6, 4.6), (2.6, 1.6), (7, 1.2), (11, 4.6), (6.4, 5), (14.6, 1), (15, 3), (8.6, .6), (22.6, 1.4), (24.6, 2.4), (16.8, 6.4), (18.6, 6)):
    timbro(MONTE, *centro(x, y)); segna(x, y)
alberi = []
for y in range(H // K):
    for x in range(W // K):
        if (x, y) in OCCUPATE or (x < 9 and y > 19): continue
        fitto = .95 if (x < 7 and 7 < y < 12) or (9 <= x <= 11 and 6 <= y <= 9) or (x > 21 and 16 < y < 19) else .62 if 5 < y < 12 or x > 25 else .30
        if random.random() < fitto: alberi.append(centro(x, y))
for cx, cy in alberi:
    for dx, dy in ((-2, -2), (3, -1), (0, 2)): timbro(ALBERO, cx + dx, cy + dy)
# Vigne intorno a Frascati, Marino e Genzano
for x, y in VIGNE:
    for k in range(2): timbro(VITE, centro(x, y)[0] + k * 6, centro(x, y)[1])

S = lambda id, t, dx=0, dy=0: timbro(t, centro(POSTI[id]['x'], POSTI[id]['y'])[0] + dx, centro(POSTI[id]['x'], POSTI[id]['y'])[1] + dy)
# Roma: qualche palazzo della periferia
PALAZZO = '''
kkkkkkk
kSSSSsk
kywywsk
kSSSSsk
kwywysk
kSSSSsk
kkkkkkk
'''
for x, y in ((.7, 20.9), (1.9, 21.4), (.7, 22.4), (1.8, 23), (.7, 23.9), (3, 24), (6.4, 23.8)): timbro(PALAZZO, *centro(x, y))
timbro(ARCHI, *centro(7.6, 22)); timbro(PONTE, *centro(28, 9.2))
S('vulcano', VULCANO); S('monte_cavo', CIMA); S('lega', LEGA); S('osservatorio', CUPOLA); S('tuscolo', ROVINE)
S('via_vittoria', GROTTA); S('tunnel', GROTTA); S('safari', STAGNO); S('bosco', ALBERO, -3, -2); S('bosco', ALBERO, 4, 0)
S('lago_albano', NAVE, 2); S('lago_nemi', TEMPIO, 0, 5)
for p in C['posti']:
    if p['tipo'] == 'citta': S(p['id'], CITTA)
im.save(os.path.join(RADICE, 'sprites/ui/cartina_castelli.png'), optimize=True)
print('cartina disegnata', im.size, len(C['posti']), 'posti')
