# Disegna il Marchese (moro, barba, fisicato, maglietta bianca) partendo dal
# corpo di trainer_LEADER_Brock. Uso: python3 strumenti/disegni/sprite_marchese.py
from PIL import Image
CART = 'sprites/npc e trainer/'
a = Image.open(CART + 'Trainer/trainer_LEADER_Brock.png').convert('RGBA').resize((64, 96), 0)
K = {(165,132,33):'H',(82,82,33):'h',(0,0,0):'#',(247,189,148):'s',(222,148,115):'t',(255,214,181):'S',
     (33,66,16):'g',(82,33,66):'p',(123,66,66):'r',(58,140,0):'G'}
CAPELLI = {'H':(74,54,50),'h':(46,32,34),'p':(24,16,20)}
PELLE = {'s':(236,176,132),'t':(208,136,98),'S':(246,202,162),'r':(118,62,54)}
MAGLIA = {'H':(255,255,255),'h':(226,232,244),'g':(168,178,204),'G':(226,232,244),'p':(130,140,170)}
JEANS = {'h':(66,96,164),'G':(44,62,116),'g':(44,62,116),'H':(92,126,196),'p':(44,62,116)}
BARBA, BARBA2 = (84,58,50), (58,40,38)
q = a.copy()
for d in range(4):
    for c in range(4):
        def leggi(x, y):
            p = a.getpixel((c*16+x, d*24+y)); return K[p[:3]] if p[3] else '.'
        def metti(x, y, col): q.putpixel((c*16+x, d*24+y), (*col, 255))
        # nei passi il corpo può stare un pixel più su o più giù: si parte dalla cima dei capelli
        su = min(y for y in range(24) for x in range(16) if leggi(x, y) != '.') - 3
        for y in range(24):
            r = y - su
            for x in range(16):
                k = leggi(x, y)
                if k in '.#' and not (k == '#' and 15 <= r <= 18 and d in (0, 3)): continue
                if r <= 14:
                    col = {**CAPELLI, **PELLE}.get(k)
                    if d == 0 and k in 'stSr' and ((r == 12 and x in (4, 11)) or (r == 13 and x in (4, 5, 6, 9, 10, 11)) or r == 14):
                        col = BARBA2 if r == 14 or x in (4, 11) else BARBA
                    if d in (1, 2) and k in 'stSr':
                        m = x if d == 1 else 15 - x      # 0 = davanti al viso
                        if (r == 13 and m >= 5) or r == 14 or (r == 12 and m >= 7): col = BARBA2 if r == 14 else BARBA
                    if k in 'gG': col = MAGLIA[k]
                elif r <= 18:
                    col = {**PELLE, **MAGLIA}.get(k)
                    if k == '#':
                        if r == 15 and 6 <= x <= 9 and d == 0: col = PELLE['t']      # scollo
                        elif r == 15 and 5 < x < 10: col = MAGLIA['g']
                        elif r in (16, 17, 18) and x == 7 and d == 0: col = MAGLIA['g']   # pettorali
                        else: continue
                else:
                    col = {**PELLE, **JEANS}.get(k)
                if col: metti(x, y, col)
# Occhi aperti e gambe che si muovono (il foglio di partenza è fermo)
N = (0, 0, 0, 255); V = (0, 0, 0, 0); J = (*JEANS['h'], 255); SK = (*PELLE['s'], 255)
for d in range(4):
    for c in range(4):
        P = lambda x, y, col: q.putpixel((c*16+x, d*24+y), col)
        for x, lato in ((6, 5), (9, 10)) if d == 0 else ((5, 6),) if d == 1 else ((10, 9),) if d == 2 else ():
            P(x, 11, N); P(x, 12, N); P(lato, 12, SK); P(lato, 11, SK)
        if c % 2 == 0: continue
        if d in (0, 3):                       # un piede alzato alla volta
            g = range(3, 8) if c == 1 else range(8, 13)
            for x in g: P(x, 22, V)
            for x in g: P(x, 21, N if (4 <= x <= 5 or 10 <= x <= 11) else V)
        else:                                 # di profilo: gambe aperte
            for x in range(4, 12): P(x, 21, V); P(x, 22, V)
            for x in (4, 5, 10, 11): P(x, 22, N)
            for x, k in ((4, N), (5, J), (6, J), (7, N), (8, N), (9, J), (10, J), (11, N)): P(x, 21, k)
q.resize((128, 192), 0).save(CART + 'Unici/Marchese.png')
