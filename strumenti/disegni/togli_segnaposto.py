# Toglie dai fogli di disegni le caselle segnaposto (bianche col bordo e la X rossa).
# Nessuna mappa le usa, ma i telefoni arrotondano la posizione dei disegni e a volte
# pescavano il bordo della casella ACCANTO: da lì le linee rosse su alberi e acqua.
# Ogni segnaposto diventa trasparente e ripete sul bordo il disegno vicino.
#   python3 strumenti/disegni/togli_segnaposto.py
import glob
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
T, B = 32, 3   # lato della casella, pixel di bordo ripetuti
rosso = lambda c: c[3] > 200 and c[0] > 200 and c[1] < 70 and c[2] < 70

for f in sorted(glob.glob('sprites/PNG/*.png') + glob.glob('sprites/PNG/*.PNG')):
    im = Image.open(f)
    if im.width % T or im.height < T: continue
    im = im.convert('RGBA'); px = im.load(); C, R = im.width // T, im.height // T
    seg = {(c, r) for c in range(C) for r in range(R) if rosso(px[c*T, r*T])
           and sum(rosso(px[c*T+a, r*T]) for a in range(T)) >= T-1
           and sum(rosso(px[c*T, r*T+a]) for a in range(T)) >= T-1}
    if not seg: continue
    for c, r in seg: im.paste((0, 0, 0, 0), (c*T, r*T, c*T+T, r*T+T))
    for c, r in seg:
        x, y = c*T, r*T
        for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            v = (c+dx, r+dy)
            if v in seg or not (0 <= v[0] < C and 0 <= v[1] < R): continue
            for a in range(T):
                for b in range(B):
                    if dx: px[x + (b if dx < 0 else T-1-b), y+a] = px[x-1 if dx < 0 else x+T, y+a]
                    else: px[x+a, y + (b if dy < 0 else T-1-b)] = px[x+a, y-1 if dy < 0 else y+T]
    im.save(f, optimize=True); print(f, len(seg), 'segnaposto tolti')
