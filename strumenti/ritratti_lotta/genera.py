"""Genera sprites/ritratti_lotta/: le figure degli allenatori viste in lotta.

Uso:  python3 -I strumenti/ritratti_lotta/genera.py <cartella pokefirered> <cartella pokeemerald>

Le classi comuni sono i disegni originali cosi' come sono; i personaggi unici
dei Castelli sono l'originale piu' somigliante, ricolorato (indice di
tavolozza -> nuovo colore) secondo il loro sprite sulla mappa.
"""
import os, sys
from PIL import Image

F, E = (os.path.join(p, 'graphics/trainers') for p in sys.argv[1:3])
QUI = os.path.dirname(os.path.abspath(__file__))
DEST = os.path.join(QUI, '..', '..', 'sprites', 'ritratti_lotta')
os.makedirs(DEST, exist_ok=True)

# Classi comuni (nome in uscita : disegno di Rosso Fuoco)
CLASSI = {
    'AROMALADY': 'aroma_lady', 'BEAUTY': 'beauty', 'BIKER': 'biker', 'BIRDKEEPER': 'bird_keeper',
    'BLACKBELT': 'black_belt', 'BUGCATCHER': 'bug_catcher', 'BURGLAR': 'burglar', 'CAMPER': 'camper',
    'CHANNELER': 'channeler', 'COOLTRAINER_F': 'cool_trainer_f', 'COOLTRAINER_M': 'cool_trainer_m',
    'CRUSHGIRL': 'crush_girl', 'CUEBALL': 'cue_ball', 'ENGINEER': 'engineer', 'FISHERMAN': 'fisherman',
    'GAMBLER': 'gamer', 'GENTLEMAN': 'gentleman', 'HIKER': 'hiker', 'JUGGLER': 'juggler', 'LADY': 'lady',
    'LASS': 'lass', 'PAINTER': 'painter', 'PICNICKER': 'picnicker', 'POKEMANIAC': 'pokemaniac',
    'POKEMONBREEDER': 'pokemon_breeder', 'POKEMONRANGER_F': 'pokemon_ranger_f',
    'POKEMONRANGER_M': 'pokemon_ranger_m', 'PROFESSOR': 'professor_oak', 'PSYCHIC_F': 'psychic_f',
    'PSYCHIC_M': 'psychic_m', 'ROCKER': 'rocker', 'RUINMANIAC': 'ruin_maniac', 'SAILOR': 'sailor',
    'SCIENTIST': 'scientist', 'SUPERNERD': 'super_nerd', 'SWIMMER_F': 'swimmer_f', 'SWIMMER_M': 'swimmer_m',
    'TAMER': 'tamer', 'TWINS': 'twins', 'YOUNGCOUPLE': 'young_couple', 'YOUNGSTER': 'youngster',
    'TUBER_F': 'tuber_f', 'TUBER_M': 'tuber_m', 'RIVAL': 'rival_late', 'CHAMPION': 'champion_rival',
    'ROCKETBOSS': 'leader_giovanni', 'Baso': 'elite_four_bruno',
    'GdF_uomo': 'rocket_grunt_m', 'Simone': 'red',
}

# Personaggi unici: (gioco, disegno, {indice: colore})
UNICI = {
    'Green':     (E, 'brendan', {9: 'f8e878', 14: 'fff8c8', 10: '404048', 11: '282830', 12: 'f06848', 5: 'e86850', 6: 'c84838', 7: '505868', 8: '303848'}),
    'Blue':      (E, 'may', {6: '184858', 7: '38a0b0', 8: '186878', 10: '40b8c8', 11: '208090', 12: 'f09048', 13: 'c86830'}),
    'Captain':   (E, 'elite_four_drake', {}),
    'Pres':      (E, 'elite_four_sidney', {}),
    'Dema':      (E, 'steven', {9: 'f8f8f8', 10: 'd8d8d8', 11: '909098', 5: '88b8e8', 6: '5888c8', 7: '406898', 8: '284870', 12: '58e070', 13: '28a848'}),
    'Marcuois':  (E, 'gentleman', {4: '402048', 5: 'c088c8', 6: 'a068b0', 7: '784088', 8: '402048', 12: 'f0f0f0', 13: '58a0a8'}),
    'Donnie':    (E, 'leader_norman', {5: '383840', 6: '40a848', 7: '287838', 8: '101818', 10: '106820', 12: '40b050', 13: '209038'}),
    'Igino':     (F, 'pokemon_ranger_m', {10: 'f8f8f8', 11: '485068', 12: '303850', 13: '181c30', 6: '90b8e0', 7: '5888c0', 8: '304878'}),
    'Matilde':   (F, 'lady', {5: '104098', 6: '40a0f8', 14: '58b0f8', 7: '40a8e8', 8: '2078c8', 10: '1868c8', 11: '505868', 12: '383c4c', 13: '202430'}),
    'Biretta':   (F, 'leaf', {14: 'e8e060', 9: 'b0a830', 3: '984038', 4: '702028', 5: 'f8e858', 6: 'd0b830', 7: '908018', 12: '686818', 13: '484810'}),
    'Giorgia':   (E, 'lady', {4: 'c89848', 5: '505058', 7: 'f8e080', 8: 'd8b050', 11: 'f0f0f8', 12: 'd0d0dc', 13: '9898a8'}),
    'Isa':       (F, 'elite_four_lorelei', {12: 'f088c0', 13: 'b84888', 7: '8090e0', 8: '5060b0', 5: 'a8b0e8', 10: '6070b8', 11: '404880', 6: '282c50'}),
    'Camilla':   (E, 'hex_maniac', {5: '9090d8', 6: '7070b8', 7: '505090', 8: '303060', 11: '985848', 12: '502828', 13: '784038'}),
    'Ginevra':   (F, 'rocket_grunt_f', {12: '484080', 13: '6058a0', 14: 'b0a8e0', 7: '8078c0', 8: '603028', 9: '804838', 10: '985848'}),
    'GdF_donna': (F, 'rocket_grunt_f', {8: '282830', 9: '404048', 10: '585860'}),
    'Fernando':  (F, 'sailor', {2: '686870', 3: '585860', 4: '404048', 5: '303038', 6: '282830', 7: 'c0c0c8', 8: '181820', 10: 'f0f0f0', 11: 'b0b0b8'}),
    'Michela':   (F, 'pokemon_ranger_f', {11: '586888', 12: '404c70', 13: '283050', 10: 'c0d0f0', 8: '304070', 7: '7088b8', 6: '98b0d8'}),
    'Lorenzo':   (E, 'steven', {9: 'e0f8f8', 10: '90d8e8', 11: '50a0b8', 5: 'e08848', 6: 'b86028', 7: '286068', 8: '183840'}),
    'CoTrAL_uomo':  (E, 'pokemon_breeder_m', {5: '40d0c0', 6: '187878', 7: '78e8d8', 10: '28a098', 11: '707888', 12: '383c50', 13: '505868'}),
    'CoTrAL_donna': (E, 'pokemon_breeder_f', {5: '78b8f0', 6: '285898', 7: 'a8d8f8', 10: '4888d0', 11: '986848', 12: '583028', 13: '785038'}),
    'Francesca': (F, 'cool_trainer_f', {8: '8888e8', 9: '6868c8', 10: '404098', 11: '586078', 12: '383c50', 13: '20243c'}),
    'Marcello':  (E, 'pokemon_ranger_m', {10: 'e0f080', 11: '90a850', 12: '587038', 13: '304020', 6: '7890a8', 7: '506880', 8: '283848'}),
}

# Ritocchi a singole zone: nome -> [(x0, y0, x1, y1, {indice: nuovo indice})]
# (via la "R" dalle divise, capelli neri a Donnie, visiera verde a Dema)
ZONE = {
    'GdF_uomo':  [(26, 23, 38, 33, {7: 13, 8: 13, 9: 13, 10: 13})],
    'GdF_donna': [(28, 25, 40, 31, {7: 13, 8: 13, 9: 13, 10: 13})],
    'Ginevra':   [(28, 25, 40, 31, {7: 13, 8: 13, 9: 13, 10: 13})],
    'Donnie':    [(16, 0, 42, 13, {6: 5, 7: 8})],
    'Dema':      [(28, 10, 39, 11, {i: 13 for i in range(1, 16)}), (28, 11, 39, 13, {i: 12 for i in range(1, 16)})],
}

def apri(gioco, nome):
    base = os.path.join(gioco, 'front_pics', nome)
    im = Image.open(next(p for p in (base + '_front_pic.png', base + '.png') if os.path.exists(p)))
    assert im.mode == 'P', nome
    return im.crop((0, 0, 64, 64))

def salva(im, nome, cambi=None):
    pal = im.getpalette()
    for i, c in (cambi or {}).items():
        pal[i * 3:i * 3 + 3] = [int(c[k:k + 2], 16) for k in (0, 2, 4)]
    im.putpalette(pal)
    for x0, y0, x1, y1, m in ZONE.get(nome, []):
        for y in range(y0, y1):
            for x in range(x0, x1):
                v = im.getpixel((x, y))
                if v in m: im.putpixel((x, y), m[v])
    im.save(os.path.join(DEST, nome + '.png'), transparency=0, optimize=True)

for nome, file in CLASSI.items():
    salva(apri(F, file), nome)
for nome, (gioco, file, cambi) in UNICI.items():
    salva(apri(gioco, file), nome, cambi)
# Il giocatore di schiena: 5 pose 64x64 in colonna (0 fermo, 1-4 lancio)
for nome, file in (('dorso_boy', 'red'), ('dorso_girl', 'leaf')):
    salva(Image.open(os.path.join(F, 'back_pics', file + '_back_pic.png')), nome)
# Scintille d'apertura della Ball: 8 disegni 8x8 in colonna
salva(Image.open(os.path.join(sys.argv[1], 'graphics/battle_anims/sprites/particles.png')), 'scintille',
      {1: 'f8a0c8', 2: 'ffffff'})
print(len(os.listdir(DEST)), 'file in', os.path.normpath(DEST))
