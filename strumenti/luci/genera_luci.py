# genera_luci.py — finestre accese e lampioni di notte, per TUTTE le mappe (1 gen 2027).
# Qui sotto è segnato dove stanno i vetri nei disegni dei tileset (colonna, riga in
# caselle). Lo script ritaglia solo i vetri, li ricolora di giallo caldo e scrive:
#   sprites/ui/finestre_accese.png   i vetri accesi, una casella per pezzo
#   dati/luci.js                     quale casella di quale tileset usa quale pezzo
# Edificio nuovo nel tileset? Si aggiunge una riga e si rilancia:
#   python3 strumenti/luci/genera_luci.py
import json, os, re
from PIL import Image
QUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = lambda *a: os.path.normpath(os.path.join(QUI, *a))

# tipo: 'c' casa (a notte fonda quasi tutte si spengono) / 'p' pubblico (sempre acceso)
# vetro: 'blu' vetri azzurri, 'scuro' finestre blu notte, 'chiaro' vetri bianchi
def righe(x0, x1, rr, dy0, dy1): return [(x0, r + dy0, x1, r + dy1) for r in rr]
OUTSIDE = [
    ('c', 'blu',   [(2.6, 177.6, 4, 178.6)]),                                  # casa dal tetto verde a righe
    ('c', 'scuro', [(2.05, 169.25, 2.95, 169.7), (2.05, 173.25, 2.95, 173.7)]),  # soffitte
    ('c', 'blu',   [(1.05, 182, 1.95, 182.55), (2.6, 182, 3.45, 182.75)]),
    ('c', 'blu',   [(.5, 195, 1.95, 195.6), (3, 195, 4.45, 195.6)]),
    ('c', 'blu',   [(1, 200, 4, 200.6), (1.05, 201, 1.95, 201.5), (2.5, 201, 4, 201.6)]),
    ('c', 'blu',   [(4.5, 210, 5.95, 210.6), (6, 210, 7.45, 210.6)]),
    ('c', 'blu',   righe(1.6, 5.4, (217, 218), 0, .45)),
    ('c', 'blu',   [(5.1, 226, 5.9, 226.7), (6.2, 226, 6.9, 226.65)]),
    ('c', 'blu',   [(2.5, 230, 3.6, 230.6), (5.1, 231, 5.9, 231.5), (6.5, 230.7, 7.4, 231.5)]),
    ('c', 'blu',   [(4, 276, 5.5, 276.55)]),
    ('c', 'scuro', [(.75, 288, 1.25, 288.65), (3.75, 288, 4.25, 288.65), (4.75, 288, 5.25, 288.65)]),
    ('c', 'blu',   [(.5, 293.7, 4.5, 294.5), (.5, 294.7, 4.5, 295.45), (6.05, 295, 6.95, 295.45)]),
    ('c', 'chiaro', [(x, 302, x + .5, 302.3) for x in (1.25, 3.25, 5.25)]),
    ('c', 'chiaro', [(x, r, x + .36, r + .6) for x in (.78, 1.4, 2.02, 4.66, 5.28, 5.9) for r in (303.05, 304.05)]),
    ('p', 'blu',   [(1.65, 320.55, 2.35, 321), (4.65, 320.55, 5.35, 321)]),
    ('p', 'blu',   [(1.65, 324.55, 2.35, 325), (4.65, 324.55, 5.35, 325), (3, 325, 4, 325.7)]),
    ('p', 'blu',   [(.6, 329.2, 1.5, 329.75), (3.5, 329.2, 4.4, 329.75), (2.05, 330, 2.95, 330.9)]),   # Centro Pokémon
    ('p', 'blu',   [(2.05, 334, 2.95, 334.9), (5.05, 334, 5.95, 334.9)]),                              # Market
    ('p', 'blu',   [(1, 347.45, 2.45, 347.9), (4.6, 347.45, 6.05, 347.9), (3, 348, 4, 348.9)]),
    ('p', 'blu',   [(.4, 353, 2, 353.45), (4.9, 353, 6.5, 353.45), (.5, 353.7, 1, 354), (4.5, 353.7, 6.5, 354), (3, 354, 4, 354.85)]),  # Palestre
    ('p', 'blu',   [(1, 360.4, 2.5, 361)]),
    ('c', 'blu',   [(3, 373.5, 4, 374.2)]),
    ('p', 'blu',   [(2, 385, 3, 385.7)]),
    ('c', 'blu',   [(1.7, 394, 2.3, 394.9), (2.7, 394, 3.3, 394.9), (5.7, 394, 6.3, 394.9), (4, 396, 5, 396.8)]),
    ('p', 'blu',   [(1.4, 405.8, 3.6, 406.2), (3, 411, 4, 411.8)] + righe(.6, 2.9, range(408, 412), .1, .8) + righe(4.15, 5.35, range(408, 412), .1, .8)),
    ('c', 'chiaro', [(x, r, x + .8, r + .36) for x in (5.6, 6.6) for r in (416, 417)]),
    ('c', 'blu',   [(x, r, x + .75, r + .6) for x in (4.66, 6.12) for r in (422.68, 424.18)] + [(7.58, 422.68, 8, 423.28), (7.58, 424.18, 8, 424.78), (0, 426.6, .4, 427.15), (0, 428.05, .4, 428.65)]),
    ('p', 'scuro', [(x, r, x + .56, r + .55) for x in (1.72, 2.72, 3.72, 4.72) for r in (436.84, 437.84, 438.84, 439.82)]),
    ('p', 'scuro', [(5.8, 445.1, 7.2, 445.7)] + righe(6.25, 6.75, (446, 447, 448), .35, .7)),
    ('p', 'blu',   [(1.5, 460.35, 7.5, 461), (1.5, 461.3, 7.5, 462), (1.5, 462.35, 3.5, 463), (7, 462.35, 7.5, 463), (4.5, 463, 6.5, 463.7)]),
    ('p', 'blu',   [(1.6, 476.1, 5.45, 477), (1.6, 477, 2.4, 478), (4.6, 477, 5.45, 478)]),
]
PALLET = OUTSIDE + [('p', 'blu', [(1, 311, 1.5, 311.65), (5.5, 311, 6, 311.65)])]
VETRI = {
    'outside': ('sprites/PNG/Outside.png', 8, OUTSIDE),
    'Outside_pallet': ('sprites/PNG/Outside_pallet.png', 8, PALLET),
    'Emerald_Outside': ('sprites/PNG/Emerald_Outside.png', 8, [('c', 'blu', [(1.1, 3.9, 1.9, 4.4)])]),
    'church': ('sprites/PNG/church.png', 8, [('p', 'scuro', [(0, 3, 2.55, 9.84), (5.45, 3, 8, 9.84)])]),
    'treni': ('sprites/PNG/treni.png', 7, [('p', 'scuro', [(3, 1, 6, 1.6)])]),
}
# Lampioni (braccio a destra e a sinistra): casella della lampada e punto luce in pixel
LAMPIONI = {n: {128 * 8 + 1: (7, 16), 128 * 8 + 2: (24, 16)} for n in ('outside', 'Outside_pallet')}

# Case senza finestre sulla facciata: lucina sopra la porta (punto luce in pixel)
PORTE = {n: {190 * 8 + 2: (16, 3), 210 * 8 + 1: (16, 3)} for n in ('outside', 'Outside_pallet')}

def e_vetro(p, modo):
    r, g, b, a = p
    if a < 200: return False
    lum = .3 * r + .59 * g + .11 * b
    if modo == 'blu': return b > r + 38 and b >= g - 12 and lum > 92
    if modo == 'scuro': return b > r + 12 and b > g + 8 and lum < 105
    return lum > 150 and b >= r - 14
def acceso(p, modo):
    r, g, b, a = p
    t = .7 if modo == 'scuro' else max(0, min(1, ((.3 * r + .59 * g + .11 * b) - 90) / 130))
    A, B = (240, 158, 58), (255, 238, 168)
    return tuple(round(A[i] + (B[i] - A[i]) * t) for i in range(3)) + (255,)

def main():
    pezzi, indice, dati = [], {}, {}
    def metti(im):
        k = im.tobytes()
        if k not in indice: indice[k] = len(pezzi); pezzi.append(im)
        return indice[k]
    for nome, (file, col, spec) in VETRI.items():
        img = Image.open(P(file)).convert('RGBA'); px = img.load(); tile = {}; legami = {}
        for tipo, modo, rett in spec:
            for x0, y0, x1, y1 in rett:
                # finestra a cavallo di più caselle: 1 = continua a sinistra, 2 = continua sopra
                for ty in range(int(y0), -(-round(y1 * 32) // 32)):
                    for tx in range(int(x0), -(-round(x1 * 32) // 32)):
                        k = ty * col + tx
                        legami[k] = legami.get(k, 0) | (tx > int(x0)) | (2 * (ty > int(y0)))
                for y in range(round(y0 * 32), min(img.height, round(y1 * 32))):
                    for x in range(round(x0 * 32), min(col * 32, round(x1 * 32))):
                        if e_vetro(px[x, y], modo):
                            t = tile.setdefault((y // 32) * col + x // 32, [tipo, Image.new('RGBA', (32, 32))])
                            t[1].putpixel((x % 32, y % 32), acceso(px[x, y], modo))
        for i, (lx, ly) in LAMPIONI.get(nome, {}).items():     # il globo del lampione
            o = Image.new('RGBA', (32, 32))
            for y in range(32):
                for x in range(32):
                    d = ((x + .5 - lx) ** 2 + (y + .5 - ly) ** 2) ** .5
                    p = px[i % col * 32 + x, i // col * 32 + y]
                    if d < 8 and p[3] > 200 and max(p[:3]) > 110: o.putpixel((x, y), (255, 246, 205, 255) if d < 5.5 else (255, 214, 130, 255))
            tile[i] = ['l', o]
        d = {}
        for i, (tipo, im) in sorted(tile.items()):
            bb = im.getbbox()
            if not bb or sum(1 for v in im.getchannel('A').tobytes() if v) < 6: continue
            lamp = LAMPIONI.get(nome, {}).get(i)
            cx, cy = lamp or (round((bb[0] + bb[2]) / 2), round((bb[1] + bb[3]) / 2))
            d[i] = [metti(im), tipo, cx, cy, 0 if lamp else legami.get(i, 0)]
        for i, (cx, cy) in PORTE.get(nome, {}).items(): d[i] = [-1, 'e', cx, cy, 0]
        dati[nome] = d
    C = 16; foglio = Image.new('RGBA', (C * 32, -(-len(pezzi) // C) * 32))
    for k, im in enumerate(pezzi): foglio.paste(im, (k % C * 32, k // C * 32))
    foglio.save(P('sprites/ui/finestre_accese.png'), optimize=True)
    js = ',\n'.join("  '%s': { %s }" % (n, ', '.join('%d: %s' % (i, json.dumps(v)) for i, v in d.items())) for n, d in dati.items())
    open(P('dati/luci.js'), 'w').write(
        "/* dati/luci.js — GENERATO da strumenti/luci/genera_luci.py: non modificare a mano.\n"
        "   Finestre e lampioni che si accendono di notte. Per ogni tileset:\n"
        "   casella: [pezzo di sprites/ui/finestre_accese.png, tipo, x, y del punto luce, legame con la casella a sinistra (1) e sopra (2)]\n"
        "   tipo: 'c' casa, 'p' edificio pubblico (sempre acceso), 'l' lampione, 'e' luce sulla porta (senza pezzo: -1) */\n"
        "const LUCI_TILE = {\n" + js + "\n};\n")
    print(len(pezzi), 'pezzi', {n: len(d) for n, d in dati.items()})
if __name__ == '__main__': main()
