/* ============================================================
   map.js — RISCRITTO: loader mappe Tiled (.tmj)

   Sostituisce il vecchio renderer procedurale con un sistema
   che carica mappe esportate da Tiled in formato .tmj (JSON).

   Layer tile:  ground → deco_sotto → edifici → PLAYER → sopra_testa
   Layer obj:   collisioni (rettangoli bloccanti), eventi (NPC, porte, ecc.)

   Tileset: Outside.png (32×32), Interior general.png (16×16),
            Poke Centre interior.png, Gyms interior.png (32×32)
   Player:  sprites/player-red.png (128×192, frame 32×48, 4dir×4frame)
   ============================================================ */

const GameMap = (function () {

  /* ══════════════════════════════════════════════════════════
     REGISTRO MAPPE + TILESET
     ══════════════════════════════════════════════════════════ */

  const MAPPE = {
    'borgata_tuscolana': {
      file: 'sprites/maps_tiled/pokemon-castelli-Borgata_Tuscolana.tmj',
      latC: 41.8420, lonC: 12.6150,
      // Ricalibrato sull'oggetto "spawn del player" aggiunto in Tiled dopo
      // l'allargamento della mappa (pixel 750,271 → casella 23,8).
      spawn: { tx: 23, ty: 8 },
    },
    'percorso_tuscolana': {
      file: 'sprites/maps_tiled/pokemon-castelli-Percorso 1.tmj',
      latC: 41.8580, lonC: 12.6150,
      spawn: { tx: 14, ty: 48 },
    },
    'percorso_1b': {
      file: 'sprites/maps_tiled/pokemon-castelli-Percorso 1b.tmj',
      latC: 41.8700, lonC: 12.6150,
      spawn: { tx: 14, ty: 48 },
    },
    'lab_professore': {
      file: 'sprites/maps_tiled/pokemon-castelli-laboratorio professore.tmj',
      interno: true,
      latFissa: 41.8425, lonFissa: 12.6165,
    },
    'pokecenter': {
      // Mappa dedicata (prima riusava il template generico Pokemon_center.tmj,
      // ora sostituita dall'export proprio di Borgata Tuscolana).
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_Borgata_tuscolana.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8418, lonFissa: 12.6145,
    },
    // Casa del giocatore e casa del/della rivale a Borgata Tuscolana (sess.
    // 2 ott 2026): collegate da Luca ma mai registrate qui.
    'casamia_1f': {
      file: 'sprites/maps_tiled/casamia_1f.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8420, lonFissa: 12.6150,
    },
    'casamia_2f': {
      file: 'sprites/maps_tiled/casamia_2f.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8420, lonFissa: 12.6150,
    },
    'casarivale_1f': {
      file: 'sprites/maps_tiled/casarivale_1f.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8420, lonFissa: 12.6150,
    },
    'casarivale_2f': {
      file: 'sprites/maps_tiled/casarivale_2f.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8420, lonFissa: 12.6150,
    },
    // ── 34 case generate da pret/pokeemerald (sess. 2 ott 2026): spawn/warp
    // placeholder nell'angolo alto-sinistra delle mappe citta, da riposizionare. ──
    'frascati_centro_casapiccola_1': {
      file: 'sprites/maps_tiled/frascati_centro_casapiccola_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.677,
    },
    'frascati_centro_casapiccola_2': {
      file: 'sprites/maps_tiled/frascati_centro_casapiccola_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.677,
    },
    'frascati_centro_casa2_1': {
      file: 'sprites/maps_tiled/frascati_centro_casa2_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.677,
    },
    'frascati_centro_casa2_2': {
      file: 'sprites/maps_tiled/frascati_centro_casa2_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.677,
    },
    'frascati_centro_casa3_1': {
      file: 'sprites/maps_tiled/frascati_centro_casa3_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.677,
    },
    'frascati_centro_casa4_1': {
      file: 'sprites/maps_tiled/frascati_centro_casa4_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.677,
    },
    'frascati_centro_casa4_2': {
      file: 'sprites/maps_tiled/frascati_centro_casa4_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.677,
    },
    'percorso_2_casapiccola_1': {
      file: 'sprites/maps_tiled/percorso_2_casapiccola_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.695,
    },
    'percorso_2_casapiccola_2': {
      file: 'sprites/maps_tiled/percorso_2_casapiccola_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.809, lonFissa: 12.695,
    },
    'grottaferrata_casa3_1': {
      file: 'sprites/maps_tiled/grottaferrata_casa3_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    'grottaferrata_casa3_2': {
      file: 'sprites/maps_tiled/grottaferrata_casa3_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    'grottaferrata_casa4_1': {
      file: 'sprites/maps_tiled/grottaferrata_casa4_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    'grottaferrata_casa4_2': {
      file: 'sprites/maps_tiled/grottaferrata_casa4_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    // Casa del maestro di scherma, accanto al parcheggione (MT Fendifoglia)
    'grottaferrata_casa_scherma': {
      file: 'sprites/maps_tiled/grottaferrata_casa_scherma.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    'percorso_11_casa4_1': {
      file: 'sprites/maps_tiled/percorso_11_casa4_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.772, lonFissa: 12.688,
    },
    'marino_casapiccola_1': {
      file: 'sprites/maps_tiled/marino_casapiccola_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casapiccola_2': {
      file: 'sprites/maps_tiled/marino_casapiccola_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casa2_1': {
      file: 'sprites/maps_tiled/marino_casa2_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casa2_2': {
      file: 'sprites/maps_tiled/marino_casa2_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casa2_3': {
      file: 'sprites/maps_tiled/marino_casa2_3.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casa3_1': {
      file: 'sprites/maps_tiled/marino_casa3_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casa3_2': {
      file: 'sprites/maps_tiled/marino_casa3_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casa3_3': {
      file: 'sprites/maps_tiled/marino_casa3_3.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casa4_1': {
      file: 'sprites/maps_tiled/marino_casa4_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'marino_casa4_2': {
      file: 'sprites/maps_tiled/marino_casa4_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.656,
    },
    'castel_gandolfo_casa2_1': {
      file: 'sprites/maps_tiled/castel_gandolfo_casa2_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7476, lonFissa: 12.65,
    },
    'castel_gandolfo_casa2_2': {
      file: 'sprites/maps_tiled/castel_gandolfo_casa2_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7476, lonFissa: 12.65,
    },
    'castel_gandolfo_casa2_3': {
      file: 'sprites/maps_tiled/castel_gandolfo_casa2_3.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7476, lonFissa: 12.65,
    },
    'castel_gandolfo_casa4_1': {
      file: 'sprites/maps_tiled/castel_gandolfo_casa4_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7476, lonFissa: 12.65,
    },
    'percorso_5_casa4_1': {
      file: 'sprites/maps_tiled/percorso_5_casa4_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.74, lonFissa: 12.635,
    },
    'ariccia_casapiccola_1': {
      file: 'sprites/maps_tiled/ariccia_casapiccola_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casapiccola_2': {
      file: 'sprites/maps_tiled/ariccia_casapiccola_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casapiccola_3': {
      file: 'sprites/maps_tiled/ariccia_casapiccola_3.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casa3_1': {
      file: 'sprites/maps_tiled/ariccia_casa3_1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casa3_2': {
      file: 'sprites/maps_tiled/ariccia_casa3_2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    // ── 6 case generiche nuove per Ariccia (5 ott 2026, richiesta esplicita
    // di Luca: 2 istanze ciascuna dei template casa1/casa5/casa6, mai usati
    // altrove prima d'ora) — stesso schema delle ariccia_casa3_* sopra. ──
    'ariccia_casa1_1': {
      file: 'sprites/maps_tiled/ariccia_casa1_1.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casa1_2': {
      file: 'sprites/maps_tiled/ariccia_casa1_2.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casa5_1': {
      file: 'sprites/maps_tiled/ariccia_casa5_1.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casa5_2': {
      file: 'sprites/maps_tiled/ariccia_casa5_2.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casa6_1': {
      file: 'sprites/maps_tiled/ariccia_casa6_1.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'ariccia_casa6_2': {
      file: 'sprites/maps_tiled/ariccia_casa6_2.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    // ── Frascati (nuove mappe a warp) ──
    'frascati_sud': {
      file: 'sprites/maps_tiled/frascati_sud.tmj',
      latC: 41.8030, lonC: 12.6770,
    },
    'frascati_centro': {
      file: 'sprites/maps_tiled/frascati_centro.tmj',
      latC: 41.8090, lonC: 12.6770,
      // Rete di sicurezza (sess. 19 set 2026): coordinate LOCALI dello spawn
      // "da_palestra_frascati" — se mai lo spawn Tiled non venisse trovato
      // a runtime, questo fallback tiene comunque l'atterraggio dentro
      // Frascati Centro, mai su un'altra mappa del cluster.
      spawn: { tx: 30, ty: 11 },
    },
    'frascati_est': {
      file: 'sprites/maps_tiled/frascati_est.tmj',
      latC: 41.8090, lonC: 12.6850,
    },
    // Villa Aldobrandini (Frascati), interno 1F — mappa disegnata da Luca,
    // collegata via warp a frascati_centro.tmj ma mai registrata qui (sess.
    // 4 nov 2026, stesso dimenticatoio di casamia_1f/2f sopra). Il warp di
    // frascati_centro punta a destinazione "villa aldobrandini" (minuscolo,
    // con spazio): risolviMappa normalizza lettere/numeri, quindi questa
    // chiave già combacia senza bisogno di toccare quel file.
    'villa_aldobrandini': {
      file: 'sprites/maps_tiled/Villa_Aldobrandini_1f.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8090, lonFissa: 12.6770,
    },
    // Villa Aldobrandini, piano 2 — stessa impalcatura del 1F (sess. 4 nov
    // 2026), collegata al 1F dalla coppia warp/spawn "verso piano 2"/"da
    // piano 1" cablata sotto, pattern identico a casamia_1f/2f.
    'villa_aldobrandini_2f': {
      file: 'sprites/maps_tiled/Villa_Aldobrandini_2f.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8090, lonFissa: 12.6770,
    },
    // Piani 3-6 (31 dic 2026): lava, ghiaccio, sogno, giardino di Mew.
    // Le regole della torre stanno in js/villa.js.
    'villa_aldobrandini_3f': {
      file: 'sprites/maps_tiled/Villa_Aldobrandini_3f.tmj',
      interno: true,
      latFissa: 41.8090, lonFissa: 12.6770,
    },
    'villa_aldobrandini_4f': {
      file: 'sprites/maps_tiled/Villa_Aldobrandini_4f.tmj',
      interno: true,
      latFissa: 41.8090, lonFissa: 12.6770,
    },
    'villa_aldobrandini_5f': {
      file: 'sprites/maps_tiled/Villa_Aldobrandini_5f.tmj',
      interno: true,
      latFissa: 41.8090, lonFissa: 12.6770,
    },
    'villa_aldobrandini_6f': {
      file: 'sprites/maps_tiled/Villa_Aldobrandini_6f.tmj',
      interno: true,
      latFissa: 41.8090, lonFissa: 12.6770,
    },
    'frascati_ovest': {
      file: 'sprites/maps_tiled/frascati_ovest.tmj',
      latC: 41.8090, lonC: 12.6690,
    },
    // ── Villa Torlonia (interno, Frascati Est) — sess. 13 ott 2026, richiesta
    // esplicita di Luca: dungeon post-1ª palestra, solo Pokémon di tipo Fuoco
    // (allenamento "contro Donnie"), accessibile tramite gate NPC con Medaglia
    // Vigna (richiede(=medaglia:frascati), vedi dati/npc.js). 2 piani, i warp
    // tra piani e verso frascati_est sono già disegnati nel .tmj da Luca.
    'villa_torlonia_p0': {
      file: 'sprites/maps_tiled/villa_torlonia_p0.tmj',
      interno: true, latFissa: 41.8090, lonFissa: 12.6850,
    },
    'villa_torlonia_p1': {
      file: 'sprites/maps_tiled/villa_torlonia_p1.tmj',
      interno: true, latFissa: 41.8090, lonFissa: 12.6850,
    },
    'frascati_nord': {
      file: 'sprites/maps_tiled/frascati_nord.tmj',
      latC: 41.8150, lonC: 12.6770,
    },
    // ── Percorso 2 — castagneti collinari (Frascati Est → Grottaferrata) ──
    'percorso_2': {
      file: 'sprites/maps_tiled/percorso_2.tmj',
      latC: 41.8090, lonC: 12.6950,
    },
    // ── Percorso 3 — campagna verso il lago (Grottaferrata → Marino) ──
    'percorso_3': {
      file: 'sprites/maps_tiled/percorso_3.tmj',
      latC: 41.7800, lonC: 12.6620,
    },
    // ── Marino (3ª città — Palestra Acqua, Capopalestra Matilde) ──
    'marino': {
      file: 'sprites/maps_tiled/marino.tmj',
      latC: 41.7725, lonC: 12.6560,
    },
    // ── 11 case Marino + 2 Percorso 5 (sess. 5 ott 2026), repliche dei
    // template casa1-8/casapiccola già esistenti, NPC a tema Matilde/Marino. ──
    'marino_casa1_1':      { file: 'sprites/maps_tiled/marino_casa1_1.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa2_4':      { file: 'sprites/maps_tiled/marino_casa2_4.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa3_4':      { file: 'sprites/maps_tiled/marino_casa3_4.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa4_3':      { file: 'sprites/maps_tiled/marino_casa4_3.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa5_1':      { file: 'sprites/maps_tiled/marino_casa5_1.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa6_1':      { file: 'sprites/maps_tiled/marino_casa6_1.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa7_1':      { file: 'sprites/maps_tiled/marino_casa7_1.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa8_1':      { file: 'sprites/maps_tiled/marino_casa8_1.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casapiccola_3':{ file: 'sprites/maps_tiled/marino_casapiccola_3.tmj',interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa2_5':      { file: 'sprites/maps_tiled/marino_casa2_5.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'marino_casa5_2':      { file: 'sprites/maps_tiled/marino_casa5_2.tmj',      interno: true, bloccaVuoti: true, latFissa: 41.7725, lonFissa: 12.6560 },
    'percorso_5_casa2_1':  { file: 'sprites/maps_tiled/percorso_5_casa2_1.tmj',  interno: true, bloccaVuoti: true, latFissa: 41.7400, lonFissa: 12.6350 },
    'percorso_5_casa7_1':  { file: 'sprites/maps_tiled/percorso_5_casa7_1.tmj',  interno: true, bloccaVuoti: true, latFissa: 41.7400, lonFissa: 12.6350 },
    // ── Rifugio GdF di Marino (dungeon multi-piano, dietro la porta a password
    // nella piazza) — sessione 10 agosto. ──
    'gdf_marino_1f': {
      file: 'sprites/maps_tiled/gdf_marino_1f.tmj',
      interno: true,
      latFissa: 41.7725, lonFissa: 12.6560,
    },
    'gdf_marino_2f_a': {
      file: 'sprites/maps_tiled/gdf_marino_2f_a.tmj',
      interno: true,
      latFissa: 41.7725, lonFissa: 12.6560,
    },
    'gdf_marino_2f_b': {
      file: 'sprites/maps_tiled/gdf_marino_2f_b.tmj',
      interno: true,
      latFissa: 41.7725, lonFissa: 12.6560,
    },
    'gdf_marino_2f_c': {
      file: 'sprites/maps_tiled/gdf_marino_2f_c.tmj',
      interno: true,
      latFissa: 41.7725, lonFissa: 12.6560,
    },
    // ── Percorso 4 — salita verso Monte Porzio e Castel Gandolfo ──
    'percorso_4': {
      file: 'sprites/maps_tiled/Percorso_4.tmj',
      latC: 41.7600, lonC: 12.6580,
    },
    // ── Lago di Albano — spiaggia (accessibile da Percorso 4 e Castel Gandolfo) ──
    'lago_albano': {
      file: 'sprites/maps_tiled/Lago di Albano.tmj',
      latC: 41.7420, lonC: 12.6580,
    },
    // Specchio d'acqua sotto la superficie del Lago di Albano (Castelli_lakes.world:
    // posizionata esattamente sopra 'lago_albano', bordo condiviso a nord).
    'interno_lago': {
      file: 'sprites/maps_tiled/Lago di Albano interno.tmj',
      latC: 41.7440, lonC: 12.6580,
    },
    // Sacca d'acqua profonda sotto il Lago di Albano, raggiungibile solo con
    // MN Sub (da interno_lago o dal rifugio GdF di Marino) — non fa parte del
    // cluster di superficie, è un "interno" a sé come i piani del rifugio GdF.
    // Unica mappa con lo sprite/animazione "sub" (26 ott 2026, richiesta
    // esplicita di Luca): l'Antro Kyogre qui sotto NON lo usa più, è un
    // dungeon a piedi normale una volta dentro.
    'lago_albano_profondo': {
      file: 'sprites/maps_tiled/Lago di Albano profondo.tmj',
      interno: true, sub: true,
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    // ── Antro Kyogre (10 ott 2026): ex SeafloorCavern di pokeemerald,
    // estratta con strumenti/estrai_mappe_pret.py. Ingresso raggiungibile
    // dal punto di immersione in lago_albano_profondo (warp
    // 'verso_antro_kyogre'). Le 9 stanze replicano ESATTAMENTE il grafo di
    // buche/corridoi del gioco originale (spesso asimmetrico: una stanza
    // "cade" in un'altra senza che il ritorno sia lo stesso percorso),
    // ricostruito dai dest_warp_id grezzi di pokeemerald, non solo dal nome
    // mappa di destinazione. NPC/allenatori/incontri ancora tutti da fare
    // (gli "npc_*" nelle mappe sono solo segnaposto con nota_origine).
    'antro_kyogre_entrance': {
      file: 'sprites/maps_tiled/antro_kyogre_entrance.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_1': {
      file: 'sprites/maps_tiled/antro_kyogre_1.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_2': {
      file: 'sprites/maps_tiled/antro_kyogre_2.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_3': {
      file: 'sprites/maps_tiled/antro_kyogre_3.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_4': {
      file: 'sprites/maps_tiled/antro_kyogre_4.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_5': {
      file: 'sprites/maps_tiled/antro_kyogre_5.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_6': {
      file: 'sprites/maps_tiled/antro_kyogre_6.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_7': {
      file: 'sprites/maps_tiled/antro_kyogre_7.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_8': {
      file: 'sprites/maps_tiled/antro_kyogre_8.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    'antro_kyogre_9': {
      file: 'sprites/maps_tiled/antro_kyogre_9.tmj',
      interno: true, tema: 'cave',
      latFissa: 41.7440, lonFissa: 12.6580,
    },
    // ── Base di lancio + Grotta Perduta di Deoxys (22 ott 2026, post-Lega,
    // richiesta esplicita di Luca): ex "BattleDomePreBattleRoom"/"CaptainsOffice"
    // (pokeemerald) per la base, "FiveIsland_LostCave" (pokefirered) per il
    // labirinto di 14 stanze + entrata. Grafo interno ricostruito con la
    // stessa tecnica dell'Antro di Kyogre (dest_warp_id grezzi, non solo il
    // nome mappa — i loop che riportano a Room1 sono VERI, fanno parte del
    // labirinto originale). Raggiungibile da 'grottaferrata' (ex warp
    // "grotta_meteora", mai davvero esistita) solo con la Lega battuta; la
    // Grotta Perduta si apre da 'via_dei_laghi' solo dopo aver anche parlato
    // col Capitano (flag 'missione_meteorite_presa') — vedi 'deoxys_capitano_ufficio'
    // in dati/cutscene.js per tutta la storia a stadi.
    'deoxys_baselancio_entrata': { file: 'sprites/maps_tiled/deoxys_baselancio_entrata.tmj', interno: true, tema: 'cave' },
    'deoxys_baselancio_ufficio': { file: 'sprites/maps_tiled/deoxys_baselancio_ufficio.tmj', interno: true, tema: 'cave' },
    'deoxys_birthisland_exterior': { file: 'sprites/maps_tiled/deoxys_birthisland_exterior.tmj', interno: true },
    'deoxys_lostcave_entrance': { file: 'sprites/maps_tiled/deoxys_lostcave_entrance.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room1': { file: 'sprites/maps_tiled/deoxys_lostcave_room1.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room2': { file: 'sprites/maps_tiled/deoxys_lostcave_room2.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room3': { file: 'sprites/maps_tiled/deoxys_lostcave_room3.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room4': { file: 'sprites/maps_tiled/deoxys_lostcave_room4.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room5': { file: 'sprites/maps_tiled/deoxys_lostcave_room5.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room6': { file: 'sprites/maps_tiled/deoxys_lostcave_room6.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room7': { file: 'sprites/maps_tiled/deoxys_lostcave_room7.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room8': { file: 'sprites/maps_tiled/deoxys_lostcave_room8.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room9': { file: 'sprites/maps_tiled/deoxys_lostcave_room9.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room10': { file: 'sprites/maps_tiled/deoxys_lostcave_room10.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room11': { file: 'sprites/maps_tiled/deoxys_lostcave_room11.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room12': { file: 'sprites/maps_tiled/deoxys_lostcave_room12.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room13': { file: 'sprites/maps_tiled/deoxys_lostcave_room13.tmj', interno: true, tema: 'cave' },
    'deoxys_lostcave_room14': { file: 'sprites/maps_tiled/deoxys_lostcave_room14.tmj', interno: true, tema: 'cave' },
    // ── Lugia (24 ott 2026, post-Lega, richiesta esplicita di Luca): dopo la
    // Lega, la madre a Borgata Tuscolana ti manda in "scampagnata" dalla
    // stazione di Ariccia (ex BattleFrontier_BattlePikeLobby, pokeemerald,
    // piazzata su Percorso 9 anche se non è Ariccia vera) fino a Lugia Ruin
    // Valley (pokefirered) e Icefall Cave (pokefirered). Grafo interno
    // ricostruito con gli stessi dest_warp_id grezzi usati per Deoxys.
    'lugia_battlepikelobby_stazione_ariccia': { file: 'sprites/maps_tiled/lugia_battlepikelobby_stazione_ariccia.tmj', interno: true },
    'lugia_ruinvalley': { file: 'sprites/maps_tiled/lugia_ruinvalley.tmj' },
    'lugia_icefallcave_entrance': { file: 'sprites/maps_tiled/lugia_icefallcave_entrance.tmj', interno: true, tema: 'icecave', incontriCostanti: true, incontriId: 'incontri lugia icefall cave' },
    'lugia_icefallcave_1f': { file: 'sprites/maps_tiled/lugia_icefallcave_1f.tmj', interno: true, tema: 'icecave', incontriCostanti: true, incontriId: 'incontri lugia icefall cave' },
    'lugia_icefallcave_b1f': { file: 'sprites/maps_tiled/lugia_icefallcave_b1f.tmj', interno: true, tema: 'icecave', incontriCostanti: true, incontriId: 'incontri lugia icefall cave' },
    'lugia_icefallcave_back': { file: 'sprites/maps_tiled/lugia_icefallcave_back.tmj', interno: true, tema: 'icecave', incontriCostanti: true, incontriId: 'incontri lugia icefall cave' },
    // ── Jirachi (24 ott 2026, post-Lega, richiesta esplicita di Luca): ex
    // CaveOfOrigin_1F/B1F + DesertUnderpass (pokeemerald), raggiungibile da
    // Osservatorio dietro un gate "Grunt_Cotral" che richiede Mewtwo già
    // catturato (fix: condizione del gate era "Cattura_Mewtwo", stringa che
    // non corrisponde a nessun flag reale — corretta in 'leggendario:150').
    // Nessun incontro selvatico richiesto da Luca su queste mappe.
    'jirachi_caveoforigin_1f': { file: 'sprites/maps_tiled/jirachi_caveoforigin_1f.tmj', interno: true, tema: 'cave' },
    'jirachi_caveoforigin_b1f': { file: 'sprites/maps_tiled/jirachi_caveoforigin_b1f.tmj', interno: true, tema: 'cave' },
    'jirachi_desertunderpass': { file: 'sprites/maps_tiled/jirachi_desertunderpass.tmj', interno: true, tema: 'cave' },
    // ── Rayquaza (24 ott 2026, post-Lega, richiesta esplicita di Luca): ex
    // Mt_Ember_SummitPath_2F (pokefirered) + ArtisanCave_B1F (pokeemerald),
    // raggiungibile dalla fontana di San Rocco a Frascati Ovest (cutscene
    // 'rayquaza_fontana_sanrocco', dati/cutscene.js). L'ultima uscita
    // dell'Artisan Cave (verso la stanza di Rayquaza) non ha un gate NPC:
    // il warp stesso ha "condizione":"squadra:382+squadra:383" (Kyogre E
    // Groudon davvero in squadra, non solo catturati) e semplicemente non
    // scatta se non è soddisfatta — stesso meccanismo "condizione" già
    // usato su ogni altro warp del gioco, solo con la nuova primitiva
    // "squadra:<idSpecie>" (verificaCondizione, poco più sopra in questo file).
    'rayquaza_mtember_summitpath_2f': { file: 'sprites/maps_tiled/rayquaza_mtember_summitpath_2f.tmj', interno: true, tema: 'cave' },
    'rayquaza_artisancave_b1f': { file: 'sprites/maps_tiled/rayquaza_artisancave_b1f.tmj', interno: true, tema: 'cave' },
    // Stanza finale: SOLO Rayquaza, mappa fatta a mano da Luca (non estratta
    // da pret) — spawn/warp di arrivo piazzati da me in un punto qualsiasi
    // comodo, Luca li risposterà lui stesso dove preferisce.
    'rayquaza': { file: 'sprites/maps_tiled/Rayquaza.tmj', interno: true },
    // Variante "underwater": scartata (decisione di Luca, 19 ott 2026) —
    // l'Antro di Kyogre parte direttamente da 'antro_kyogre_entrance'.
    // Casa sul lago (sess. 2 ott 2026): interno collegato alla spiaggia del
    // Lago di Albano, registrata da Luca ma mai aggiunta qui — il warp
    // risultava "Zona non ancora disponibile".
    'casa_sul_lago': {
      file: 'sprites/maps_tiled/casa_sul_lago.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7420, lonFissa: 12.6580,
    },
    // ── Castel Gandolfo (4ª città area lago, vista Villa Pontificia) ──
    'castel_gandolfo': {
      file: 'sprites/maps_tiled/castel_gandolfo.tmj',
      latC: 41.7476, lonC: 12.6500,
    },
    // Villa del Papa (2 gen 2027): niente Pokémon selvatici, è una casa.
    'villa_papa_1f': { file: 'sprites/maps_tiled/villa_papa_1f.tmj', interno: true, latFissa: 41.7476, lonFissa: 12.6500 },
    'villa_papa_2f': { file: 'sprites/maps_tiled/villa_papa_2f.tmj', interno: true, latFissa: 41.7476, lonFissa: 12.6500 },
    // ── Via dei Laghi — collega Castel Gandolfo a Lago di Nemi/Osservatorio/Albano ──
    'via_dei_laghi': {
      file: 'sprites/maps_tiled/via_dei_laghi.tmj',
      latC: 41.7300, lonC: 12.6900,
    },
    // Ristorante dei Laghi (ex "Motel Cove Lily", estratto da pret/pokeemerald,
    // rinominato 6 ott 2026): collegato a Via dei Laghi, angolo in alto a
    // sinistra — posizione segnaposto, Luca lo sposta a mano dove preferisce.
    'ristorante_laghi_1f': {
      file: 'sprites/maps_tiled/ristorante_laghi_1f.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7300, lonFissa: 12.6900,
    },
    'ristorante_laghi_2f': {
      file: 'sprites/maps_tiled/ristorante_laghi_2f.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7300, lonFissa: 12.6900,
    },
    // ── Tunnel Roccioso (dungeon 4 piani, Via dei Laghi → Monte Porzio, tra
    // 3ª e 4ª palestra) — sessione 6 agosto. L'uscita a Monte Porzio la cabla
    // Luca quando è pronta (warp NON aggiunto qui su richiesta esplicita).
    // Le scale tra i piani non sono ancora numerate/piazzate da Luca: quando
    // lo saranno, aggiungo i warp corrispondenti (vedi ROADMAP).
    'tunnel_roccioso_1f': {
      file: 'sprites/maps_tiled/Tunnel_roccioso_1f.tmj',
      tema: 'cave',
      incontriCostanti: true, incontriId: 'incontri tunnel roccioso 1f',
      latC: 41.7350, lonC: 12.7000,
    },
    'tunnel_roccioso_2f': {
      file: 'sprites/maps_tiled/Tunnel_roccioso_2f.tmj',
      tema: 'cave',
      incontriCostanti: true, incontriId: 'incontri tunnel roccioso 2f',
      latC: 41.7350, lonC: 12.7000,
    },
    'tunnel_roccioso_3f': {
      file: 'sprites/maps_tiled/Tunnel_roccioso_3f.tmj',
      tema: 'cave',
      incontriCostanti: true, incontriId: 'incontri tunnel roccioso 3f',
      latC: 41.7350, lonC: 12.7000,
    },
    'tunnel_roccioso_4f': {
      file: 'sprites/maps_tiled/Tunnel_roccioso_4f.tmj',
      tema: 'cave',
      incontriCostanti: true, incontriId: 'incontri tunnel roccioso 4f',
      latC: 41.7350, lonC: 12.7000,
    },
    // ── NEMI, paese sul lago (mappa a parte, sess. 6 dic 2026): si entra dalla strada a nord di Lago di Nemi ──
    'nemi_paese': {
      file: 'sprites/maps_tiled/nemi_paese.tmj',
      latC: 41.7200, lonC: 12.7180,
    },
    'pokecenter_nemi': {
      file: 'sprites/maps_tiled/pokecenter_nemi.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'mart_nemi': {
      file: 'sprites/maps_tiled/mart_nemi.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_palazzo_ruspoli': {
      file: 'sprites/maps_tiled/nemi_palazzo_ruspoli.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_casa_fragolaia': {
      file: 'sprites/maps_tiled/nemi_casa_fragolaia.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_casa1': {
      file: 'sprites/maps_tiled/nemi_casa1.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_casa2': {
      file: 'sprites/maps_tiled/nemi_casa2.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_casa3': {
      file: 'sprites/maps_tiled/nemi_casa3.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_casa4': {
      file: 'sprites/maps_tiled/nemi_casa4.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_trattoria': {
      file: 'sprites/maps_tiled/nemi_trattoria.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_bar_bosco': {
      file: 'sprites/maps_tiled/nemi_bar_bosco.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    'nemi_tempio_diana': {
      file: 'sprites/maps_tiled/nemi_tempio_diana.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7200, lonFissa: 12.7180,
    },
    // ── Lago di Nemi ──
    'lago_nemi': {
      file: 'sprites/maps_tiled/Lago di Nemi.tmj',
      latC: 41.7160, lonC: 12.7020,
    },
    // ── Museo delle Navi di Nemi (2 piani) — sessione 12 agosto: le mappe
    // esistevano già (solo .tmx, convertite qui in .tmj) ma non erano collegate
    // al mondo. Ingresso da un varco su Lago di Nemi (vicino al cartello "Museo
    // delle Navi" e ai grunt GdF che lo presidiano), scale interne 1f↔2f. ──
    'museo_navi_1f': {
      file: 'sprites/maps_tiled/Museo_navi_1f.tmj',
      interno: true,
      latFissa: 41.7160, lonFissa: 12.7020,
    },
    'museo_navi_2f': {
      file: 'sprites/maps_tiled/Museo_navi_2f.tmj',
      interno: true,
      latFissa: 41.7160, lonFissa: 12.7020,
    },
    // ── Percorso 7 — collega Lago di Nemi (Castelli_lakes.world) ad Albano Laziale
    // (Castelli_lasthree.world): cluster diverso da Lago di Nemi, quindi il passaggio
    // resta un warp con fade (non camminata continua) finché i due .world non vengono uniti. ──
    'percorso_7': {
      file: 'sprites/maps_tiled/percorso_7.tmj',
      latC: 41.7230, lonC: 12.6800,
    },
    // ── Percorso 7b — biforcazione di Percorso 7 verso la Spiaggia di Albano (Lago di
    // Albano), gated a medaglie sufficienti (narrativa sessione 41). Warp da percorso_7,
    // non camminata continua (nessun .world in comune). ──
    'percorso_7b': {
      file: 'sprites/maps_tiled/Percorso_7b.tmj',
      latC: 41.7250, lonC: 12.6830,
    },
    // ── Percorso 5 — salita montana verso Rocca di Papa ──
    'percorso_5': {
      file: 'sprites/maps_tiled/Percorso_5.tmj',
      latC: 41.7400, lonC: 12.6350,
    },
    // ── Monte Porzio Catone (4ª città — Palestra Elettro, Capopalestra Biretta) ──
    'monteporzio': {
      file: 'sprites/maps_tiled/monteporzio.tmj',
      latC: 41.8180, lonC: 12.7170,
    },
    // ── Bosco del Signor Tuscolo (19 ott 2026, richiesta Luca): dungeon
    // facoltativo collegato a Monte Porzio — avvistamento rarissimo di
    // Dratini, 10 allenatori Elettro/Terra, pioggia perenne (vedi
    // _contestoMeteo/aggiornaMeteo). Spawn/warp verso monteporzio: li
    // posiziona Luca direttamente in Tiled. ──
    'bosco_signor_tuscolo': {
      file: 'sprites/maps_tiled/bosco_signor_tuscolo.tmj',
      latC: 41.8175, lonC: 12.7140,
    },
    // ── Centro Pokémon e Market dedicati di Monte Porzio Catone ──
    'pokecenter_monteporzio': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_monteporzio.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8180, lonFissa: 12.7170,
    },
    'mart_monteporzio': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_monteporzio.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8180, lonFissa: 12.7170,
    },
    // ── Osservatorio INAF (Monte Porzio) — prima comparsa Team CoTrAL, evento Zapdos ──
    'osservatorio': {
      file: 'sprites/maps_tiled/Osservatorio.tmj',
      latC: 41.8195, lonC: 12.7185,
    },
    // ── Osservatorio interno, 3 piani (sess. 15 set 2026): rifugio segreto
    // CoTrAL sotto copertura di "ricerca sul clima" — vedi
    // _checkOsservatorioTrigger/dati/cutscene.js per l'arco narrativo
    // completo (rivelazione dopo l'8ª palestra). Il warp e lo spawn di
    // ritorno su Osservatorio.tmj esistevano già (Luca li aveva piazzati:
    // destinazione 'osservatorio_interno', spawn_id 'entrata_principale').
    'osservatorio_interno': {
      file: 'sprites/maps_tiled/Osservatorio_1f.tmj',
      interno: true,
      latFissa: 41.8195, lonFissa: 12.7185,
    },
    'osservatorio_interno_2f': {
      file: 'sprites/maps_tiled/Osservatorio_2f.tmj',
      interno: true,
      latFissa: 41.8195, lonFissa: 12.7185,
    },
    'osservatorio_interno_3f': {
      file: 'sprites/maps_tiled/Osservatorio_3f.tmj',
      interno: true,
      latFissa: 41.8195, lonFissa: 12.7185,
    },
    // Interno palestra di Monte Porzio (chiave = destinazione della porta in monteporzio.tmj)
    'palestra_monteporzio_interno': {
      file: 'sprites/maps_tiled/pokemon-castelli-palestra_monteporzio.tmj',
      interno: true,
      latFissa: 41.8164, lonFissa: 12.7153,
    },
    // ── Percorso Montano RIMOSSO (6 ott 2026, richiesta di Luca: "per ora
    // non ci serve") — mappa .tmj/.tmx eliminata, contenuto incontri
    // spostato su 'incontri montecavo'. Se un giorno serve di nuovo, va
    // ricreata da capo (non c'è più nulla da ripristinare qui). ──
    // ── Rocca di Papa (5ª città — Palestra Lotta, Capopalestra Baso, cap 40) ──
    'rocca_di_papa': {
      file: 'sprites/maps_tiled/rocca_di_papa.tmj',
      latC: 41.7608, lonC: 12.7096,
    },
    // ── 3 case di Rocca di Papa (sess. 14 ott 2026, richiesta esplicita di
    // Luca): 2 cloni di casa2 + 1 di casadoppia_luxury, NPC che parlano del
    // leggendario di ghiaccio che veglia sulla Rocca (Articuno, Monte Cavo/
    // dungeon innevato), di Baso e Gianluca, e di tipi loschi che scavano la
    // montagna (presagio Team GdF/CoTrAL). Entrate piazzate in alto a
    // sinistra sulla mappa esterna — Luca le sposta dove preferisce. ──
    'rocca_di_papa_casa2_1': {
      file: 'sprites/maps_tiled/rocca_di_papa_casa2_1.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    'rocca_di_papa_casa2_2': {
      file: 'sprites/maps_tiled/rocca_di_papa_casa2_2.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    'rocca_di_papa_casadoppia_luxury_1': {
      file: 'sprites/maps_tiled/rocca_di_papa_casadoppia_luxury_1.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    // ── Interno palestra Rocca di Papa (Baso) — chiave = destinazione esatta
    // scritta sulla porta in rocca_di_papa.tmj (palestra_rocco_door). ──
    'interno_palestra_rocco': {
      file: 'sprites/maps_tiled/pokemon-castelli-palestra_rocca_di_papa.tmj',
      interno: true,
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    // ── Monte Cavo — raggiungibile SOLO via Gianluca (funivia, dialogo dopo
    // la liberazione), mai un warp calpestabile diretto da Rocca di Papa. La
    // discesa invece è un warp normale. Articuno + miniboss, tema nevoso
    // (tileset Snow Tiles + Caves.tsj). Sessione 8 agosto (seconda parte). ──
    'monte_cavo': {
      file: 'sprites/maps_tiled/monte_cavo.tmj',
      tema: 'icecave',
      latC: 41.7545, lonC: 12.7010,
    },
    // ── Grotta del Vulcano (dungeon Team GdF, sess. 7 set 2026): sotto Rocca
    // di Papa, dietro il gate 'gdf_gate_grotta_vulcano' (flag gdf_sconfitto).
    // Il warp da rocca_di_papa.tmj punta già a questa chiave ('grotta_vulcano').
    // 2f/3f non esistono ancora come file: i warp interni restano "a vuoto"
    // (toast "zona non ancora disponibile") finché non vengono creati e
    // registrati qui, stesso schema di nascondiglio_cotral. ──
    'grotta_vulcano': {
      file: 'sprites/maps_tiled/Grotta_vulcano_1f.tmj',
      interno: true,
      tema: 'cave',
      incontriCostanti: true, incontriId: 'incontri grotta vulcano',
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    // 2f/3f (sess. 8 set 2026): stessa tabella incontri/tema del piano
    // terra, nessuna coordinata propria (sono piani dello stesso dungeon).
    'grotta_vulcano_2f': {
      file: 'sprites/maps_tiled/Grotta_vulcano_2f.tmj',
      interno: true,
      tema: 'cave',
      incontriCostanti: true, incontriId: 'incontri grotta vulcano',
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    'grotta_vulcano_3f': {
      file: 'sprites/maps_tiled/Grotta_vulcano_3f.tmj',
      interno: true,
      tema: 'cave',
      incontriCostanti: true, incontriId: 'incontri grotta vulcano',
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    // ── Lega Pokémon di Colonna (F12, in costruzione — sessione 11 agosto):
    // nessun warp reale la collega ancora al mondo. Coordinate placeholder
    // (stesse di 'LEGA' in docs/COORDINATE-NUOVI-LUOGHI.md). Raggiungibile solo
    // per test da console: GameMap.vaiAMappa('lega_pokemon'). ──
    'lega_pokemon': {
      file: 'sprites/maps_tiled/Lega_pokemon.tmj',
      latC: 41.8337, lonC: 12.7532,
      // 25 ott 2026 (richiesta esplicita di Luca, sostituisce la decisione del
      // 5 set): questa è l'area ESTERNA di avvicinamento alla Lega, non
      // l'interno — il Volo deve funzionare qui. Rimane bloccato DENTRO
      // (Lega_pokemon_1f..5f, registrate sotto, tutte interno:true).
      biciConsentita: true,   // 19 ott 2026, richiesta Luca: qui la bici si può usare
    },
    // ── Entrata Lega Pokémon (ex IndigoPlateau_PokemonCenter_1F di FireRed,
    // 5 ott 2026): Centro Pokémon + Market combinati, con NPC che parlano dei
    // Superquattro. Warp verso 'lega_pokemon' placeholder, Luca lo riposiziona. ──
    'lega_pokemon_entrata': {
      file: 'sprites/maps_tiled/lega_pokemon_entrata.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8337, lonFissa: 12.7532,
    },
    // ── "Casa doppia di lusso" (ex SaffronCity_PokemonTrainerFanClub di
    // FireRed, 5 ott 2026): Luca decide ancora in quale città piazzarla —
    // per ora raggiungibile solo per test da console (GameMap.vaiAMappa). ──
    'casadoppia_luxury': {
      file: 'sprites/maps_tiled/casadoppia_luxury.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.79, lonFissa: 12.69,
    },
    // ── Case 5-8 (ex ThreeIsland_House2/3/4/5 di FireRed, 5 ott 2026): come
    // casadoppia_luxury, Luca decide ancora dove piazzarle. ──
    'casa5': { file: 'sprites/maps_tiled/casa5.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    'casa6': { file: 'sprites/maps_tiled/casa6.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    'casa7': { file: 'sprites/maps_tiled/casa7.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    'casa8': { file: 'sprites/maps_tiled/casa8.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    // ── Percorso Monte Porzio 1-3 (ex Route21_North/South/Route23 di
    // FireRed, 5 ott 2026): coordinate placeholder vicine a Monte Porzio,
    // Luca le posiziona/collega lui. Niente warp funzionanti ancora — le
    // uscite originali puntavano a mappe che qui non esistono (Victory
    // Road/Route22), lasciate come nota per quando servirà. ──
    'percorso_montepo_1': { file: 'sprites/maps_tiled/percorso_montepo_1.tmj', latC: 41.8180, lonC: 12.7170 },
    'percorso_montepo_2': { file: 'sprites/maps_tiled/percorso_montepo_2.tmj', latC: 41.8180, lonC: 12.7170 },
    'percorso_montepo_3': { file: 'sprites/maps_tiled/percorso_montepo_3.tmj', latC: 41.8180, lonC: 12.7170 },
    // ── Grande Magazzino (ex CeladonCity_DepartmentStore di FireRed, 5 ott
    // 2026): 6 piani (1F-5F+Roof) collegati con scale dirette piano-piano
    // (l'ascensore originale era un meccanismo a menu non replicabile, si usa
    // solo la scala). Trainer su 3F e Roof, venditori 2F-5F. Luca decide
    // ancora in quale città piazzare l'ingresso. ──
    'celadon_dept_1f':   { file: 'sprites/maps_tiled/celadon_dept_1f.tmj',   interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    'celadon_dept_2f':   { file: 'sprites/maps_tiled/celadon_dept_2f.tmj',   interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    'celadon_dept_3f':   { file: 'sprites/maps_tiled/celadon_dept_3f.tmj',   interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    'celadon_dept_4f':   { file: 'sprites/maps_tiled/celadon_dept_4f.tmj',   interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    'celadon_dept_5f':   { file: 'sprites/maps_tiled/celadon_dept_5f.tmj',   interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    'celadon_dept_roof': { file: 'sprites/maps_tiled/celadon_dept_roof.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7196, lonFissa: 12.6752 },
    // ── Condominio (ex CeladonCity_Condominiums di FireRed, 5 ott 2026): 5
    // piani (1F-3F+Roof+RoofRoom) collegati con scale dirette, solo NPC
    // random (nessun trainer/venditore). Luca decide ancora la città. ──
    'celadon_condominio_1f':       { file: 'sprites/maps_tiled/celadon_condominio_1f.tmj',       interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'celadon_condominio_2f':       { file: 'sprites/maps_tiled/celadon_condominio_2f.tmj',       interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'celadon_condominio_3f':       { file: 'sprites/maps_tiled/celadon_condominio_3f.tmj',       interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'celadon_condominio_roof':     { file: 'sprites/maps_tiled/celadon_condominio_roof.tmj',     interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'celadon_condominio_roofroom': { file: 'sprites/maps_tiled/celadon_condominio_roofroom.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    // ── Case popolate in Genzano e Albano (ex ThreeIsland/SaffronCity di
    // FireRed, sess. 5 ott 2026, batch_case2.py): tileset condiviso coi
    // template casa5/6/7/8/casadoppia_luxury, già registrati. ──
    'genzano_casa7_1': { file: 'sprites/maps_tiled/genzano_casa7_1.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7057, lonFissa: 12.6864 },
    'genzano_casa8_1': { file: 'sprites/maps_tiled/genzano_casa8_1.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7057, lonFissa: 12.6864 },
    'albano_casadoppia_luxury_1': { file: 'sprites/maps_tiled/albano_casadoppia_luxury_1.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casadoppia_luxury_2': { file: 'sprites/maps_tiled/albano_casadoppia_luxury_2.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa7_1': { file: 'sprites/maps_tiled/albano_casa7_1.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa7_2': { file: 'sprites/maps_tiled/albano_casa7_2.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa7_3': { file: 'sprites/maps_tiled/albano_casa7_3.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa5_1': { file: 'sprites/maps_tiled/albano_casa5_1.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa5_2': { file: 'sprites/maps_tiled/albano_casa5_2.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa5_3': { file: 'sprites/maps_tiled/albano_casa5_3.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa6_1': { file: 'sprites/maps_tiled/albano_casa6_1.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa6_2': { file: 'sprites/maps_tiled/albano_casa6_2.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_casa6_3': { file: 'sprites/maps_tiled/albano_casa6_3.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    // ── Scuola di Albano (ex ViridianCity_School di FireRed, 5 ott 2026):
    // Ricorda Mosse + Elimina Mosse, vedi dati/npc.js. ──
    'albano_scuola': { file: 'sprites/maps_tiled/albano_scuola.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    // ── Condominio di Albano (ri-clonato da celadon_condominio_* il 6 ott
    // 2026 con le modifiche più recenti di Luca — sostituisce la vecchia
    // coppia A/B: il "B" è stato eliminato, non serviva più). ──
    'albano_condominio_a_1f':       { file: 'sprites/maps_tiled/albano_condominio_a_1f.tmj',       interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_condominio_a_2f':       { file: 'sprites/maps_tiled/albano_condominio_a_2f.tmj',       interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_condominio_a_3f':       { file: 'sprites/maps_tiled/albano_condominio_a_3f.tmj',       interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_condominio_a_roof':     { file: 'sprites/maps_tiled/albano_condominio_a_roof.tmj',     interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    'albano_condominio_a_roofroom': { file: 'sprites/maps_tiled/albano_condominio_a_roofroom.tmj', interno: true, bloccaVuoti: true, latFissa: 41.7295, lonFissa: 12.6588 },
    // ── Centro Allevamento di Nemi (ex Route117_PokemonDayCare di Smeraldo,
    // 5 ott 2026): solo la mappa+NPC, la meccanica di allevamento/uova NON è
    // ancora implementata (fuori scope di questa sessione) — vedi dialogo
    // placeholder della Nonna. Warp verso 'lago_nemi' da collegare. ──
    'nemi_daycare': {
      file: 'sprites/maps_tiled/nemi_daycare.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7160, lonFissa: 12.7020,
    },
    // ── Colonna (città finale, post-Lega — sess. 14 set 2026): Luca ha
    // disegnato Colonna.tmj/Colonna_2.tmj e un Colonna.world che le mette in
    // fila verticale CONTIGUA con Lega_pokemon.tmj (hall in cima, poi
    // Colonna_2, poi Colonna) — stesso schema "cluster" di Frascati/
    // Monte Porzio: si cammina dall'uscita della Lega dentro la città senza
    // fade. 'lega_pokemon' resta 'interno:true' (niente Volo lì dentro): la
    // sua appartenenza al cluster non lo cambia, il controllo è per singola
    // sotto-mappa (mappaInfo si aggiorna quando si passa da un riquadro
    // all'altro del cluster). colonna_2 = la città vera e propria (piazza,
    // Centro Pokémon, Market, statua CoTrAL); colonna = i dintorni verso sud
    // (già con 2 gate npc e uno stub warp verso il Bunkerino, piazzati da
    // Luca in Tiled).
    'colonna_2': {
      file: 'sprites/maps_tiled/Colonna_2.tmj',
      latC: 41.8144, lonC: 12.7607,
    },
    'colonna': {
      file: 'sprites/maps_tiled/Colonna.tmj',
      latC: 41.8110, lonC: 12.7607,
    },
    // -- Bunkerino di Colonna (F12b, sess. 5 ott 2026): .tmx esistevano da
    // tempo ma mai convertiti/registrati, ricollegati oggi al sistema Tiled
    // vero (prima la logica usava solo lat/lon, oggi inutilizzato). --
    'bunkerino_0f': {
      file: 'sprites/maps_tiled/bunkerino_0f.tmj',
      interno: true, latFissa: 41.8110, lonFissa: 12.7607,
    },
    'bunkerino_1f': {
      file: 'sprites/maps_tiled/bunkerino_1f.tmj',
      interno: true, latFissa: 41.8110, lonFissa: 12.7607,
    },
    // -- 2F/3F del Bunkerino (richiesta esplicita di Luca, 12 ott 2026):
    // tarati e collegati appena ora, stesso trattamento di 0F/1F. --
    'bunkerino_2f': {
      file: 'sprites/maps_tiled/bunkerino_2f.tmj',
      interno: true, latFissa: 41.8110, lonFissa: 12.7607,
    },
    'bunkerino_3f': {
      file: 'sprites/maps_tiled/bunkerino_3f.tmj',
      interno: true, latFissa: 41.8110, lonFissa: 12.7607,
    },
    // -- Treno per Monte Cavo/Lugia (sess. 5 ott 2026): "viaggio a lungo
    // raggio" richiesto da Luca, mai esistito prima (Monte Cavo era
    // irraggiungibile, nessun warp puntava lì) — vagone minimale creato a
    // mano (nessuna mappa pret adatta trovata), Rocca di Papa <-> Monte Cavo. --
    'treno_lugia': {
      file: 'sprites/maps_tiled/treno_lugia.tmj',
      interno: true, latFissa: 41.7530, lonFissa: 12.7120,
    },
    // Centro Pokémon e Market dedicati di Colonna: il Market è un file a sé
    // (non il generico 'mart_interno') perché vende merce END-GAME unica,
    // diversa da quella base — vedi 'mk-colonna'/'mk-colonna-erborista' in
    // POKE_MARKET (js/data.js).
    'pokecenter_colonna': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_frascati.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8144, lonFissa: 12.7607,
    },
    'mart_colonna': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_colonna.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8144, lonFissa: 12.7607,
    },
    // ── 5 case di Colonna (19 ott 2026, richiesta esplicita di Luca): 2 cloni
    // di casa2 + 3 di casadoppia_luxury, NPC che parlano della Lega/Colonna/
    // "Città dei Campioni" — alcuni regalano oggetti one-shot (ricariche
    // totali/MT) e danno indizi velati sui tipi del Superquattro. Porte e
    // spawn sono SOLO oggetti punto in colonna_2.tmj (eventi): nessuna
    // grafica/collisione disegnata da Claude — Luca le posiziona a mano
    // dove preferisce (vedi door_colonna_casa2_1/2, door_colonna_casadoppia_
    // luxury_1/2/3 e gli spawn_da_colonna_casa2_*/spawn_da_colonna_
    // casadoppia_luxury_* corrispondenti). ──
    'colonna_casa2_1': {
      file: 'sprites/maps_tiled/colonna_casa2_1.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.8144, lonFissa: 12.7607,
    },
    'colonna_casa2_2': {
      file: 'sprites/maps_tiled/colonna_casa2_2.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.8144, lonFissa: 12.7607,
    },
    'colonna_casadoppia_luxury_1': {
      file: 'sprites/maps_tiled/colonna_casadoppia_luxury_1.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.8144, lonFissa: 12.7607,
    },
    'colonna_casadoppia_luxury_2': {
      file: 'sprites/maps_tiled/colonna_casadoppia_luxury_2.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.8144, lonFissa: 12.7607,
    },
    'colonna_casadoppia_luxury_3': {
      file: 'sprites/maps_tiled/colonna_casadoppia_luxury_3.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.8144, lonFissa: 12.7607,
    },
    // 1f/2f/3f/5f registrate qui (sess. 5 set 2026): i file .tmj esistevano
    // già ma non erano ancora agganciate a MAPPE — solo 4f lo era. Ognuna
    // ospita un membro del Superquattro (1f-4f) o il Campione (5f), vedi
    // 'sq_captain'/'sq_pres'/'sq_dema'/'sq_marcuois'/'campione_remo' in
    // dati/trainer.js. Stessa lat/lon della hall (sono piani dello stesso
    // edificio, non luoghi separati sulla mappa reale).
    'lega_pokemon_1f': {
      file: 'sprites/maps_tiled/Lega_pokemon_1f.tmj',
      latC: 41.8337, lonC: 12.7532,
      interno: true,
    },
    'lega_pokemon_2f': {
      file: 'sprites/maps_tiled/Lega_pokemon_2f.tmj',
      latC: 41.8337, lonC: 12.7532,
      interno: true,
    },
    'lega_pokemon_3f': {
      file: 'sprites/maps_tiled/Lega_pokemon_3f.tmj',
      latC: 41.8337, lonC: 12.7532,
      interno: true,
    },
    'lega_pokemon_4f': {
      file: 'sprites/maps_tiled/Lega_pokemon_4f.tmj',
      latC: 41.8337, lonC: 12.7532,
      interno: true,
    },
    'lega_pokemon_5f': {
      file: 'sprites/maps_tiled/Lega_pokemon_5f.tmj',
      latC: 41.8337, lonC: 12.7532,
      interno: true,
    },
    // ── Via Vittoria (dungeon finale, 5 piani + area segreta di Moltres) —
    // disegnata da Luca (12 agosto), ricablata da Luca il 13 agosto: i warp
    // interni tra i piani puntano ora a destinazioni/spawn diversi da prima
    // (i .tmj sono stati editati direttamente in Tiled da Luca — gli spawn
    // NON vanno toccati da codice). Popolata il 13 agosto con 12 allenatori
    // + 2 dot rivale (dati/trainer.js, 'via_vittoria_1'..'12',
    // 'rivale_via_vittoria', 'rivale2_via_vittoria' — quest'ultimo con
    // identità ancora da decidere, vedi TODO.md D13) e 5 zone erba_alta
    // (una per piano 1f-5f, l'intero piano — la stanza 'secret' di Moltres
    // resta senza incontri selvatici). Tileset già tutti registrati
    // (Caves/Emerald_Outside/outside/Waterfall*/Sea). Nessun warp reale la
    // collega ancora al mondo esterno (il "mega percorso" post-Genzano è
    // stato fatto il 13 agosto ma non ancora collegato fisicamente qui) —
    // raggiungibile solo da console finché quel collegamento non esiste:
    // GameMap.vaiAMappa('via_vittoria_1f'). ──
    'via_vittoria_1f': {
      file: 'sprites/maps_tiled/via vittoria_1f.tmj',
      interno: true,
      latFissa: 41.7300, lonFissa: 12.7100,
    },
    'via_vittoria_2f': {
      file: 'sprites/maps_tiled/via vittoria_2f.tmj',
      interno: true,
      latFissa: 41.7300, lonFissa: 12.7100,
    },
    'via_vittoria_3f': {
      file: 'sprites/maps_tiled/via vittoria_3f.tmj',
      interno: true,
      latFissa: 41.7300, lonFissa: 12.7100,
    },
    'via_vittoria_4f': {
      file: 'sprites/maps_tiled/via vittoria_4f.tmj',
      interno: true,
      latFissa: 41.7300, lonFissa: 12.7100,
    },
    'via_vittoria_5f': {
      file: 'sprites/maps_tiled/via vittoria_5f.tmj',
      interno: true,
      latFissa: 41.7300, lonFissa: 12.7100,
    },
    'via_vittoria_secret': {
      file: 'sprites/maps_tiled/via vittoria_secret.tmj',
      interno: true,
      latFissa: 41.7300, lonFissa: 12.7100,
    },
    // ── Centro Pokémon e Market dedicati di Rocca di Papa ──
    'pokecenter_rocca_di_papa': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_rocca_di_papa.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    'mart_rocca_di_papa': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_rocca_di_papa.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7608, lonFissa: 12.7096,
    },
    // ── Albano Laziale (6ª città — Palestra Roccia, Capopalestra Giorgia, cap 46) ──
    // Mappa generata proceduralmente: PC/Market dedicati, palestra interna popolata,
    // collegamento reale al Lago di Albano, warp verso Percorso 6/7 (mappe non ancora
    // create — restano collegamenti futuri con toast "zona non disponibile").
    'albano': {
      file: 'sprites/maps_tiled/albano.tmj',
      latC: 41.7295, lonC: 12.6588,
    },
    // ── Negozio di Bici di Albano (sess. 5 ott 2026): mappa già estratta da
    // pret in passato ma mai registrata né collegata — ora cablata davvero. ──
    'negozio_di_bici': {
      file: 'sprites/maps_tiled/negozio_di_bici.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7295, lonFissa: 12.6588,
    },
    // ── Percorso 8 — Albano → Ariccia (world Castelli_lasthree, stesso cluster
    // di 'albano': bordo adiacente, camminata continua senza dissolvenza). ──
    'percorso_8': {
      file: 'sprites/maps_tiled/Percorso_8.tmj',
      latC: 41.7250, lonC: 12.6680,
    },
    // ── Zona Safari VERA (sess. 5 ott 2026): la vecchia "Zona Safari.tmj"
    // disegnata a mano (1 sola mappa) è stata tolta da Luca dal world
    // Castelli_lasthree — sostituita dalle 11 mappe estratte da pret/
    // pokefirered (stessa topologia del gioco vero, vedi strumenti/
    // README_estrai_mappe.md), collegate tra loro con warp VERI. L'ingresso
    // (fuchsiacity_safarizone_entrance/_office) si aggancia ad Albano invece
    // che a Fuchsia City (che non esiste qui) — vedi i warp aggiunti dentro
    // Albano stesso, angolo alto-sinistra, Luca li riposiziona a mano. ──
    'fuchsiacity_safarizone_entrance': {
      file: 'sprites/maps_tiled/fuchsiacity_safarizone_entrance.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'fuchsiacity_safarizone_office': {
      file: 'sprites/maps_tiled/fuchsiacity_safarizone_office.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_center': {
      file: 'sprites/maps_tiled/safarizone_center.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_center_resthouse': {
      file: 'sprites/maps_tiled/safarizone_center_resthouse.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_east': {
      file: 'sprites/maps_tiled/safarizone_east.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_east_resthouse': {
      file: 'sprites/maps_tiled/safarizone_east_resthouse.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_north': {
      file: 'sprites/maps_tiled/safarizone_north.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_north_resthouse': {
      file: 'sprites/maps_tiled/safarizone_north_resthouse.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_secrethouse': {
      file: 'sprites/maps_tiled/safarizone_secrethouse.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_west': {
      file: 'sprites/maps_tiled/safarizone_west.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    'safarizone_west_resthouse': {
      file: 'sprites/maps_tiled/safarizone_west_resthouse.tmj',
      interno: true, latFissa: 41.7295, lonFissa: 12.6588,
    },
    // ── Grotta di Ho-Oh (Ariccia) — sess. 5 set 2026: mappa disegnata da
    // Luca (grotta_ohoh.tmx, convertita qui in .tmj con strumenti/
    // tmx_a_tmj.py, non esisteva ancora), un cunicolo verticale (25×105
    // tile) verso Ho-Oh in cima. Si entra solo con la Piuma (vinta dalla
    // Sfida dei Porchettari, stato.flags.piuma_porchettari — vedi
    // TODO.md), niente più il vecchio evento "alba della Sagra sul Ponte"
    // (js/app.js riga ~4860): quello usava ancora lat/lon del motore
    // Leaflet pre-F14, ormai morto, e non è stato portato qui di proposito
    // (testo atmosferico già scritto e ancora buono, se Luca lo rivuole).
    'grotta_ohoh': {
      file: 'sprites/maps_tiled/grotta_ohoh.tmj',
      tema: 'cave',
      latC: 41.7195, lonC: 12.6660,
    },
    // ── Percorso 9 — sale verso Ariccia (world Castelli_lasthree). ──
    'percorso_9': {
      file: 'sprites/maps_tiled/Percorso_9.tmj',
      latC: 41.7180, lonC: 12.6720,
    },
    // ── 3 edifici estratti da pret, collegati a Percorso 9 (sess. 5 ott
    // 2026): angolo in alto a sinistra della mappa per ora, Luca li
    // riposiziona lui a mano in Tiled. ──
    'lavaridgetown_herbshop': {
      file: 'sprites/maps_tiled/lavaridgetown_herbshop.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7180, lonFissa: 12.6720,
    },
    'powerplant': {
      file: 'sprites/maps_tiled/powerplant.tmj',
      interno: true, bloccaVuoti: true, tema: 'cave',
      latFissa: 41.7180, lonFissa: 12.6720,
      incontriCostanti: true, incontriId: 'incontri power plant',
    },
    'saffroncity_dojo': {
      file: 'sprites/maps_tiled/saffroncity_dojo.tmj',
      interno: true, bloccaVuoti: true,
      latFissa: 41.7180, lonFissa: 12.6720,
    },
    // ── Ariccia (7ª città — Palestra Buio, Capopalestra Isa, cap 52) ──
    'ariccia': {
      file: 'sprites/maps_tiled/Ariccia.tmj',
      latC: 41.7196, lonC: 12.6752,
    },
    // ── Interno palestra Ariccia (Isa) — popolato con gregari/leader
    // (sessione 11 agosto), ma la porta in Ariccia.tmj NON esiste ancora:
    // l'edificio esterno non è ancora disegnato in città. Raggiungibile solo
    // da console finché Luca non piazza l'edificio e la porta. ──
    'palestra_ariccia_interno': {
      file: 'sprites/maps_tiled/pokemon-castelli-palestra_ariccia.tmj',
      interno: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    // ── Percorso 10 — Ariccia → Genzano (world Castelli_lasthree, cluster continuo). ──
    'percorso_10_casa_severo': {
      file: 'sprites/maps_tiled/percorso_10_casa_severo.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7130, lonFissa: 12.6810,
    },
    'percorso_10': {
      file: 'sprites/maps_tiled/Percorso_10.tmj',
      latC: 41.7130, lonC: 12.6810,
    },
    // ── Genzano di Roma (8ª e ultima città — Palestra Fuoco, Capopalestra
    // Camilla, cap 58). ──
    'genzano': {
      file: 'sprites/maps_tiled/Genzano.tmj',
      latC: 41.7057, lonC: 12.6864,
    },
    // ── Interno palestra Genzano (Camilla) — chiave = destinazione esatta
    // scritta sulla porta in Genzano.tmj (palestra_door). ──
    'palestra_genzano_interno': {
      file: 'sprites/maps_tiled/pokemon-castelli-palestra_genzano.tmj',
      interno: true,
      latFissa: 41.7057, lonFissa: 12.6864,
    },
    // ── Laboratorio Rianimazione Fossili di Genzano (estratto da FireRed,
    // CinnabarIsland_PokemonLab) — entrata fa da pivot, le altre 3 stanze si
    // raggiungono solo passando da li'. Warp/spawn gia' collegati tra loro,
    // solo il lato Genzano e' un placeholder da posizionare (5 ott 2026). ──
    'genzano_laboratorio_entrata': {
      file: 'sprites/maps_tiled/genzano_laboratorio_entrata.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7057, lonFissa: 12.6864,
    },
    'genzano_laboratorio_lounge': {
      file: 'sprites/maps_tiled/genzano_laboratorio_lounge.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7057, lonFissa: 12.6864,
    },
    'genzano_laboratorio_ricerca': {
      file: 'sprites/maps_tiled/genzano_laboratorio_ricerca.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7057, lonFissa: 12.6864,
    },
    'genzano_laboratorio_esperimenti': {
      file: 'sprites/maps_tiled/genzano_laboratorio_esperimenti.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7057, lonFissa: 12.6864,
    },
    // ── Percorso 12 — confina con Genzano nel world Castelli_lasthree (si
    // cammina in continuo, bordo ovest di Genzano), ed è collegata a Via dei
    // Laghi (world Castelli_lakes, diverso: warp con dissolvenza) tramite un
    // varco chiuso da un NPC "lavori in corso" lato Via dei Laghi. Sessione
    // 8 agosto (seconda parte). ──
    'percorso_12': {
      file: 'sprites/maps_tiled/Percorso_12.tmj',
      latC: 41.7250, lonC: 12.6780,
    },
    // ── Centro Pokémon e Market dedicati di Genzano (clonati dal template di
    // Ariccia, sessione 8 agosto). ──
    'pokecenter_genzano': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_genzano.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7057, lonFissa: 12.6864,
    },
    'mart_genzano': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_genzano.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7057, lonFissa: 12.6864,
    },
    // ── Centro Pokémon e Market dedicati di Ariccia (sessione 6 agosto) ──
    'pokecenter_ariccia': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_ariccia.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'mart_ariccia': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_ariccia.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7196, lonFissa: 12.6752,
    },
    'pokecenter_albano': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_albano.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7295, lonFissa: 12.6588,
    },
    'mart_albano': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_albano.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7295, lonFissa: 12.6588,
    },
    // ── Interno palestra Albano (Giorgia) — chiave = destinazione esatta
    // scritta sulla porta in albano.tmj (palestra_door). ──
    'palestra_albano_interno': {
      file: 'sprites/maps_tiled/pokemon-castelli-palestra_albano.tmj',
      interno: true,
      latFissa: 41.7295, lonFissa: 12.6588,
    },
    // Alias per i warp porta di Marino (destinazione "interno_pokecenter" / "interno_market")
    // NOTA: tenuti per compatibilità con mappe più vecchie; Marino e Castel Gandolfo
    // ora hanno mappe dedicate (vedi 'pokecenter_marino'/'mart_marino' ecc. sotto).
    'interno_pokecenter': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_frascati.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.6560,
    },
    'interno_market': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke market.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7725, lonFissa: 12.6560,
    },
    // ── Centro Pokémon e Market dedicati di Marino (non più il file di Frascati) ──
    'pokecenter_marino': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_marino.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7700, lonFissa: 12.6653,
    },
    'mart_marino': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_marino.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7700, lonFissa: 12.6653,
    },
    // ── Centro Pokémon e Market dedicati di Castel Gandolfo ──
    'pokecenter_castel_gandolfo': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_castel_gandolfo.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7476, lonFissa: 12.6500,
    },
    'mart_castel_gandolfo': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_castel_gandolfo.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7476, lonFissa: 12.6500,
    },
    'tuscolo_ingresso': {
      file: 'sprites/maps_tiled/tuscolo_ingresso.tmj',
      latC: 41.8230, lonC: 12.7050,
    },
    // Cuore dei Boschi del Tuscolo (dentro la zona "boschi-tuscolo")
    'tuscolo_interno': {
      file: 'sprites/maps_tiled/tuscolo_interno_1.tmj',
      latC: 41.7960, lonC: 12.7330,
    },
    // Versante est del Tuscolo (8 dic 2026): prato di montagna a sud-est, si scende dall'interno
    'tuscolo_versante': {
      file: 'sprites/maps_tiled/tuscolo_versante.tmj',
      latC: 41.7930, lonC: 12.7400,
    },
    // Rovine di Tuscolo (antico insediamento romano)
    'tuscolo_rovine': {
      file: 'sprites/maps_tiled/tuscolo_rovine.tmj',
      latC: 41.7910, lonC: 12.7375,
    },
    // Tuscolo profondo (camere del Trio Regi, post-Lega)
    'tuscolo_profondo': {
      file: 'sprites/maps_tiled/tuscolo_profondo_1.tmj',
      latC: 41.7895, lonC: 12.7395,
      tema: 'cave',
    },
    // Boschetto segreto (post-Lega: Il Solitario + Celebi)
    'boschetto_segreto': {
      file: 'sprites/maps_tiled/boschetto_segreto.tmj',
      latC: 41.7945, lonC: 12.7300,
    },
    // Antri del Trio Regi (camere sigillate, post-Lega + ≥3 Pokémon di un tipo)
    'antro_regice': {
      file: 'sprites/maps_tiled/Anto_regice.tmj',
      latC: 41.7890, lonC: 12.7385,
      tema: 'icecave',
    },
    'antro_regirock': {
      file: 'sprites/maps_tiled/Anto_regirock.tmj',
      latC: 41.7890, lonC: 12.7400,
      tema: 'cave',
    },
    'antro_registeel': {
      file: 'sprites/maps_tiled/Anto_registeel.tmj',
      latC: 41.7890, lonC: 12.7415,
      tema: 'cave',
    },
    'palestra_frascati': {
      file: 'sprites/maps_tiled/pokemon-castelli-palestra_Frascati.tmj',
      interno: true,
      latFissa: 41.8036, lonFissa: 12.6796,
    },
    'pokemon_market_frascati': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke market.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8066, lonFissa: 12.6826,
    },
    'pokecenter_frascati': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_frascati.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.8090, lonFissa: 12.6772,
    },
    // ── Grottaferrata (2ª città — Abbazia di San Nilo, palestra Psico) ──
    'grottaferrata': {
      file: 'sprites/maps_tiled/grottaferrata.tmj',
      latC: 41.7858, lonC: 12.6668,
    },
    'palestra_grottaferrata_interno': {
      file: 'sprites/maps_tiled/pokemon-castelli-palestra_Grottaferrata.tmj',
      interno: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    // ── Interno dell'Abbazia di San Nilo (sess. 8 set 2026): 3° e ultimo
    // luogotenente GdF (Ginevra), sblocca la porta solo a Medaglia Fraschetta
    // (Ariccia, 7ª) ottenuta — vedi warp su grottaferrata.tmj e
    // docs/STORIA_COMPLETA.md, arco GdF. Mappa disegnata da Luca. ──
    'abbazia_interno': {
      file: 'sprites/maps_tiled/Interno_San_Nilo.tmj',
      interno: true,
      latFissa: 41.7858, lonFissa: 12.6668,
      bloccaVuoti: true,   // grandi margini fuori dalla navata senza tile né collisione a mano
    },
    // ── Centro Pokémon e Market dedicati di Grottaferrata (prima riusava i
    // file di Frascati) — sessione 8 agosto. ──
    'pokecenter_grottaferrata': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_grottaferrata.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    'mart_grottaferrata': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke_market_grottaferrata.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    // ── Percorso 11 — biforcazione Grottaferrata → Rocca di Papa (world
    // FrascatiGrotta), verso Monte Cavo/nascondiglio CoTrAL. ──
    'percorso_11': {
      file: 'sprites/maps_tiled/Percorso_11.tmj',
      latC: 41.7720, lonC: 12.6880,
    },
    // ── Collegamento CoTrAL — diramazione di Percorso 11 verso il nascondiglio
    // ai piedi di Monte Cavo. ──
    'collegamento_cotral': {
      file: 'sprites/maps_tiled/collegamento_Cotral.tmj',
      latC: 41.7695, lonC: 12.6920,
    },
    // ── Rifugio CoTrAL di Rocca di Papa (sess. 8 set 2026): la mappa che il
    // warp qui sopra aspettava da tempo, disegnata da Luca. Per ora SOLO
    // collegata (spawn/warp) — dentro ci andrà Baso + una cutscene grossa,
    // rimandata a una sessione dedicata (richiesta esplicita di Luca: "per
    // ora limitiamoci a collegarlo"). ──
    'nascondiglio_cotral': {
      file: 'sprites/maps_tiled/Rifugio_cotral_rocca.tmj',
      interno: true,
      latFissa: 41.7695, lonFissa: 12.6920,
      bloccaVuoti: true,   // buchi irregolari nel pavimento della grotta, mai coperti a mano uno per uno
    },
    // ── Marino (3ª città — Fontana dei Quattro Mori, palestra Acqua) ──
    // Chiave = destinazione esatta scritta sulla porta in marino.tmj (palestra_moro_door).
    'interno_palestra_moro': {
      file: 'sprites/maps_tiled/pokemon-castelli-palestra_marino.tmj',
      interno: true,
      latFissa: 41.7686, lonFissa: 12.6624,
    },
    // Interni GENERICI riusabili da ogni città (ritorno via mappaStack).
    // Grottaferrata riusa le STESSE mappe di Frascati (Centro Pokémon e Market).
    'pokecenter_interno': {
      file: 'sprites/maps_tiled/pokemon-castelli-Pokemon_center_frascati.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
    'mart_interno': {
      file: 'sprites/maps_tiled/pokemon-castelli-poke market.tmj',
      interno: true,
      bloccaVuoti: true,
      latFissa: 41.7858, lonFissa: 12.6668,
    },
  };

  // Mappa-città → nome comune (per segnare la città come "visitata" → MN Volo).
  const MAPPA_COMUNE = {
    'borgata_tuscolana': 'Borgata Tuscolana',
    'frascati_centro': 'Frascati', 'frascati_sud': 'Frascati', 'frascati_est': 'Frascati',
    'frascati_ovest': 'Frascati', 'frascati_nord': 'Frascati',
    'grottaferrata': 'Grottaferrata',
    'marino': 'Marino',
    'castel_gandolfo': 'Castel Gandolfo',
    'monteporzio': 'Monte Porzio Catone',
    'albano': 'Albano Laziale',
    'rocca_di_papa': 'Rocca di Papa',
    'genzano': 'Genzano di Roma',
  };

  // I tileset "outdoor" (256px di larghezza ma altissimi) superano il limite di
  // texture WebGL (~8192px): vengono caricati a "fette" da SPLIT_ROW righe ciascuna
  // (250×32 = 8000px) e ricomposti su più layer. Il numero di fette dipende
  // dall'altezza reale dell'immagine (Outside.png → 3, Emerald_Outside.png → 3).
  const SPLIT_ROW   = 250;
  const SPLIT_TILES = SPLIT_ROW * 8;   // tile per fetta (8 colonne)

  const TILESET_META = {
    'outside':               { keyBase: 'ts-outside', src: 'sprites/PNG/Outside.png',
                               split: true, splitTiles: SPLIT_TILES, tw: 32, th: 32, cols: 8 },
    'Emerald_Outside':       { keyBase: 'ts-emerald', src: 'sprites/PNG/Emerald_Outside.png',
                               split: true, splitTiles: SPLIT_TILES, tw: 32, th: 32, cols: 8 },
    // Tileset nuovi (Marino, Percorso 4, Lago, Castel Gandolfo, Percorso 5)
    'Outside_pallet':        { keyBase: 'ts-opallet', src: 'sprites/PNG/Outside_pallet.png',
                               split: true, splitTiles: SPLIT_TILES, tw: 32, th: 32, cols: 8 },
    // Usato da via_dei_laghi.tmj (mai registrato finora: il layer che lo usava
    // spariva senza errori visibili, solo un warning "Tileset sconosciuto" in console).
    'tileset-outside':       { keyBase: 'ts-tsoutside', src: 'sprites/PNG/tileset-outside.png',
                               split: true, splitTiles: SPLIT_TILES, tw: 32, th: 32, cols: 8 },
    'Sea':                   { key: 'ts-sea',         tw: 32, th: 32, cols: 24 },
    // Statue (24 ott 2026): usato dalla stanza finale di Rayquaza (Rayquaza.tmj,
    // fatta a mano da Luca, non estratta da pret) — 561×587px, niente split.
    'statues':               { key: 'ts-statues',     tw: 32, th: 32, cols: 17 },
    // Tunnel Roccioso (sessione 6 agosto): 256×6368px, sotto il limite WebGL
    // (~8192px), niente split necessario a differenza di outside/Emerald_Outside.
    'Caves':                 { key: 'ts-caves',       tw: 32, th: 32, cols: 8  },
    // Monte Cavo (sessione 8 agosto, seconda parte): 256×288px, niente split.
    'snow tiles':            { key: 'ts-snow',        tw: 32, th: 32, cols: 8  },
    'pokemon_emerald_exterior_32': { key: 'ts-emerald32', tw: 32, th: 32, cols: 88 },
    'Waterfall crest':       { key: 'ts-wfall-crest', tw: 32, th: 32, cols: 4  },
    'Waterfall':             { key: 'ts-wfall',       tw: 32, th: 32, cols: 4  },
    'Waterfall bottom':      { key: 'ts-wfall-bot',   tw: 32, th: 32, cols: 4  },
    // Tileset caverna "Pokemon Mansion" (usato da Percorso 2, sess. 14 ott
    // 2026): mai registrato, causava "Tileset sconosciuto" in console ogni
    // volta che si carica il cluster di Frascati/Percorso 2 (segnalato da
    // Luca). 1521 tile, 39 colonne, immagine 1248×1248 (39×32 esatto).
    'Game Boy Advance - Pokemon FireRed _ LeafGreen - Maps (Caves, Forests, Oceans, Etc.) - Pokemon Mansion':
                             { key: 'ts-pkmn-mansion', tw: 32, th: 32, cols: 39 },
    'Poke Centre interior':  { key: 'ts-pc-int',     tw: 32, th: 32, cols: 8  },
    'Interior general':      { key: 'ts-int-gen',    tw: 16, th: 16, cols: 16 },
    'Gyms interior':         { key: 'ts-gyms-int',   tw: 32, th: 32, cols: 8  },
    // Pezzi disegnati apposta per gli enigmi delle palestre (botti, leve, raggi...)
    'palestre_enigmi':       { key: 'ts-pal-enigmi', tw: 32, th: 32, cols: 16 },
    // Vecchio deposito di pullman (Rifugio CoTrAL, 1 gen 2027): disegnato apposta
    'deposito_cotral':       { key: 'ts-deposito-cotral', tw: 32, th: 32, cols: 16 },
    // Murales del Tuscolo, reperti romani, Villa del Papa, nave restaurata (strumenti/reperti/genera.py)
    'murales_tuscolo':       { key: 'ts-murales-tuscolo', tw: 32, th: 32, cols: 22 },
    'botteghe':              { key: 'ts-botteghe', tw: 32, th: 32, cols: 16 },
    'botteghe_interni':      { key: 'ts-botteghe-interni', tw: 32, th: 32, cols: 11 },
    'botteghe_interni_2':    { key: 'ts-botteghe-interni-2', tw: 32, th: 32, cols: 11 },
    'reperti_romani':        { key: 'ts-reperti-romani', tw: 32, th: 32, cols: 16 },
    'villa_papa':            { key: 'ts-villa-papa', tw: 32, th: 32, cols: 8  },
    'nave_scena':            { key: 'ts-nave-scena', tw: 32, th: 32, cols: 9  },
    'palestre_enigmi2':      { key: 'ts-pal-enigmi2', tw: 32, th: 32, cols: 16 },
    'Mart interior':         { key: 'ts-mart-int',   tw: 32, th: 32, cols: 8  },
    'professor Castagno':    { key: 'ts-prof-cast',  tw: 16, th: 16, cols: 8  },
    // Fontana decorativa (Marino, sessione 10 agosto).
    'fontana':                { key: 'ts-fontana',    tw: 32, th: 32, cols: 6  },
    // Marino, piazza della Sagra dell'Uva (1 gen 2027): fontana del vino animata
    // (8 fotogrammi da 6x5 caselle, uno sotto l'altro) e banchi, botti, filari.
    'fontana_vino':           { key: 'ts-fontana-vino', tw: 32, th: 32, cols: 6 },
    // Ariccia, Sagra della Porchetta (1 gen 2027): girarrosti, arco e luminarie animati
    'sagra_ariccia':          { key: 'ts-sagra-ariccia', tw: 32, th: 32, cols: 16 },
    'girarrosto':             { key: 'ts-girarrosto', tw: 32, th: 32, cols: 5 },
    'arco_sagra':             { key: 'ts-arco-sagra', tw: 32, th: 32, cols: 9 },
    'luminarie':              { key: 'ts-luminarie', tw: 32, th: 32, cols: 6 },
    'sagra_marino':           { key: 'ts-sagra-marino', tw: 32, th: 32, cols: 8 },
    // Tileset "veicoli" (Rocca di Papa, sess. 14 ott 2026): embedded
    // direttamente nel .tmj (niente file .tsj a sé), image veicoli.webp,
    // 240 tile, 15 colonne — mancava qui, quindi la texture non veniva mai
    // precaricata e il gioco non trovava il tileset (segnalato da Luca).
    'veicoli':                { key: 'ts-veicoli',    tw: 32, th: 32, cols: 15 },
    // Tileset arredi 32×32 del laboratorio (v2, sessione 10 agosto): il file si
    // chiama "Interior general.tsj" in Tiled ma qui è stato rinominato in
    // "Interior_general_32" per non collidere col nome dell'altro tileset
    // "Interior general" (16×16, ../Tiled/Interior general.tsx) — nomeTs()
    // deriva la chiave dal nome file ignorando l'estensione, quindi due
    // tileset diversi con LO STESSO nome file (solo .tsx vs .tsj) si
    // sovrascriverebbero a vicenda nel registro.
    'Interior_general_32':   { key: 'ts-int-gen-32', tw: 32, th: 32, cols: 8  },
    // Palestra di Albano Laziale (Roccia, Capopalestra Giorgia) — sessione 10 agosto.
    'palestra_roccia':       { key: 'ts-palestra-roccia', tw: 32, th: 32, cols: 29 },
    // Nuovi tileset interni palestre (Ariccia/Genzano), aggiunti da Luca in Tiled
    // — sessione 11 agosto: 1024×1024px, niente split necessario.
    'palestre':               { key: 'ts-palestre',  tw: 32, th: 32, cols: 32 },
    'palestre2':               { key: 'ts-palestre2', tw: 32, th: 32, cols: 32 },
    'palestre3':               { key: 'ts-palestre3', tw: 32, th: 32, cols: 32 },
    // Tileset di Ariccia.tmj mai registrati (sessione 12 agosto): mancavano dal
    // registro, quindi quelle zone della mappa risultavano nere/vuote in game —
    // stesso identico problema già visto per 'palestre'/'palestre2'/'palestre3'.
    'party':                  { key: 'ts-party',     tw: 32, th: 32, cols: 8  },
    'party2':                 { key: 'ts-party2',    tw: 32, th: 32, cols: 8  },
    'party3':                 { key: 'ts-party3',    tw: 32, th: 32, cols: 6  },
    'porchetta':              { key: 'ts-porchetta', tw: 32, th: 32, cols: 37 },
    // Museo delle Navi di Nemi (sessione 12 agosto): due piani, tileset mai
    // registrati (mappe esistevano solo come .tmx, non ancora cablate nel motore).
    'Mansion interior':       { key: 'ts-mansion-int', tw: 32, th: 32, cols: 8 },
    'Museum interior':        { key: 'ts-museum-int',  tw: 32, th: 32, cols: 8 },
    // Piani della Lega di Colonna (sessione 11 agosto): mappa in costruzione,
    // ancora nessun warp reale la collega — vedi 'lega_pokemon'/'lega_pokemon_4f'
    // in MAPPE, per ora raggiungibili solo per test da console (GameMap.vaiAMappa).
    'lega':                    { key: 'ts-lega', tw: 32, th: 32, cols: 32 },
    'interni_lega_2':          { key: 'ts-lega-int2',      tw: 32, th: 32, cols: 37 },
    'interno lega acc':        { key: 'ts-lega-int-acc',   tw: 32, th: 32, cols: 32 },
    'interno lega psico':      { key: 'ts-lega-int-psico', tw: 32, th: 32, cols: 32 },
    'lega_acc_psico':          { key: 'ts-lega-acc-psico', tw: 32, th: 32, cols: 32 },
    'rifugi nemici 3':         { key: 'ts-rifugi-nemici3', tw: 32, th: 32, cols: 32 },
    'RIFUGIO':                 { key: 'ts-rifugio',        tw: 32, th: 32, cols: 32 },
    // Rifugio CoTrAL di Rocca di Papa (nascondiglio_cotral, sess. 8 set
    // 2026) — 2 tileset nuovi, mai registrati.
    'rifugi_nemici2':          { key: 'ts-rifugi-nemici2', tw: 32, th: 32, cols: 32 },
    'rifugio_rocket':          { key: 'ts-rifugio-rocket', tw: 32, th: 32, cols: 32 },
    // Rifugio GdF di Marino (gdf_marino_1f/2f_a/2f_b/2f_c) — sessione 10 agosto.
    'Dungeon wall':          { key: 'ts-dungeon-wall', tw: 32, th: 32, cols: 4  },
    'Dungeon floor':         { key: 'ts-dungeon-floor', tw: 32, th: 32, cols: 4  },
    'Factory interior':      { key: 'ts-factory-int',  tw: 32, th: 32, cols: 8  },
    'Game Boy Advance - Pokemon FireRed _ LeafGreen - Maps (Towns, Buildings, Etc.) - Rocket Hideout': {
      key: 'ts-rocket-hideout', tw: 32, th: 32, cols: 54 },
    // Chiesa (usato da grottaferrata.tmj e Percorso_11.tmj) — mai registrato:
    // stesso identico problema già visto per 'palestre'/'party'/ecc., quella
    // zona della mappa risultava nera/vuota in game (console: "Tileset
    // sconosciuto: chiesa"). Segnalato da Luca su Grottaferrata, 3 settembre 2026.
    'chiesa':                  { key: 'ts-chiesa', tw: 32, th: 32, cols: 11 },
    // Interno dell'Abbazia di San Nilo (Interno_San_Nilo.tmj, sess. 8 set
    // 2026) — mai registrato: stesso identico problema di 'chiesa'/
    // 'palestre'/ecc. sopra, la navata/altare risultava nera in game.
    'church1':                 { key: 'ts-church1', tw: 32, th: 32, cols: 24 },
    // Edificio esterno della chiesa/Abbazia su grottaferrata.tmj — tileset
    // DIVERSO da 'chiesa' (11 colonne) e da 'church1' (24 colonne, interno):
    // questo è 'church.tsj' (256×320px, 8 colonne), anche lui mai registrato,
    // causa dell'edificio esterno reso nero/vuoto segnalato da Luca.
    'church':                  { key: 'ts-church',  tw: 32, th: 32, cols: 8  },
    // Fiori animati (sostituzione id 956 di outside.tsx + colori di Genzano) —
    // mai registrati: stesso problema già visto per 'chiesa'/'palestre'/ecc.
    'fiori_rossi_animati_v2':  { key: 'ts-fiori-rossi-v2',  tw: 32, th: 32, cols: 8 },
    // Versione precedente (senza "_v2") rimasta nel tileset di Percorso_5.tmj
    // insieme alla v2 — segnalata da Luca come "Tileset sconosciuto" in
    // console (12 ott 2026): l'immagine esiste davvero (Tile_nuovi/
    // Fiori_rossi_animati.png), semplicemente non era mai stata registrata.
    'Fiori_rossi_animati':     { key: 'ts-fiori-rossi-old',  tw: 32, th: 32, cols: 8 },
    'fiori_bianchi_animati':   { key: 'ts-fiori-bianchi',   tw: 32, th: 32, cols: 8 },
    'fiori_blu_animati':       { key: 'ts-fiori-blu',       tw: 32, th: 32, cols: 8 },
    'fiori_gialli_animati':    { key: 'ts-fiori-gialli',    tw: 32, th: 32, cols: 8 },
    'fiori_rosa_animati':      { key: 'ts-fiori-rosa',      tw: 32, th: 32, cols: 8 },
    'fiori_viola_animati':     { key: 'ts-fiori-viola',     tw: 32, th: 32, cols: 8 },
    // Onde animate sulla spiaggia (Lago di Albano/Lago di Albano interno/Lago
    // di Nemi) — 18 colonne × 4 righe, vedi _registraSpiaggiaAnimata.
    'spiaggia_animata_onde':   { key: 'ts-spiaggia-onde',   tw: 32, th: 32, cols: 18 },
    // Grotta del Vulcano (sess. 7 set 2026): lava autotile 3×3 (16 fotogrammi,
    // stesso schema delle onde) + le 3 cascate di lava (stesso schema delle
    // cascate d'acqua, vedi CASCATA_TILESETS).
    'lava_animata_v2':         { key: 'ts-lava-v2',         tw: 32, th: 32, cols: 48 },
    'Waterfalllava':           { key: 'ts-wfall-lava',      tw: 32, th: 32, cols: 4  },
    'Waterfall bottomLava':    { key: 'ts-wfall-bot-lava',  tw: 32, th: 32, cols: 4  },
    'Waterfall crestLava':     { key: 'ts-wfall-crest-lava', tw: 32, th: 32, cols: 4  },
  };

  // Numero di fette effettivamente caricate per ogni tileset diviso (nome → N).
  const splitParts = {};

  // Cache-busting per le immagini tileset (segnalato da Luca, 4 ott 2026:
  // su mobile le mappe/tileset corretti sembravano "non funzionare mai" —
  // Phaser carica queste immagini senza nessuna protezione dalla cache del
  // browser. Aggiunta una query string ?v=... a ogni URL: cambiandola si
  // forza il ricaricamento di TUTTI i tileset al prossimo commit, anche se
  // il telefono ne aveva già una versione vecchia salvata. Da alzare a
  // mano quando serve essere sicuri che un test veda i file freschi.
  const CACHE_BUST = 'v=20261006';

  const TILESET_IMMAGINI = {
    // Questi 5 puntavano dentro "Essentials FRLG/" (cartella SOLO locale,
    // esclusa da git — vedi .gitignore): funzionavano su localhost ma
    // erano invisibili (sfondo nero) sul sito pubblico. Esistevano già
    // copie tracciate da git in sprites/, bastava puntare lì (bug trovato
    // da Luca: "Pokemon Center Borgata Tuscolana ha sfondo nero").
    'ts-pc-int':      'sprites/PNG/Poke Centre interior.png',
    'ts-int-gen':     'sprites/PNG/Interior general.png',
    'ts-gyms-int':    'sprites/PNG/Gyms interior.png',
    'ts-pal-enigmi':  'sprites/PNG/palestre_enigmi.png',
    'ts-pal-enigmi2': 'sprites/PNG/palestre_enigmi2.png',
    'ts-deposito-cotral': 'sprites/PNG/deposito_cotral.png',
    'ts-murales-tuscolo': 'sprites/PNG/murales_tuscolo.png',
    'ts-botteghe': 'sprites/PNG/botteghe.png?v=2',
    'ts-botteghe-interni': 'sprites/PNG/botteghe_interni.png',
    'ts-botteghe-interni-2': 'sprites/PNG/botteghe_interni_2.png',
    'ts-reperti-romani': 'sprites/PNG/reperti_romani.png',
    'ts-villa-papa':  'sprites/PNG/villa_papa.png',
    'ts-nave-scena':  'sprites/PNG/nave_scena.png',
    'ts-mart-int':    'sprites/PNG/Mart interior.png',
    'ts-prof-cast':   'sprites/PNG/NPC_ProfOak.png',
    // Tileset nuovi
    'ts-sea':         'sprites/PNG/Sea.png',
    'ts-statues':     'sprites/PNG/statues.png',
    'ts-caves':       'sprites/PNG/Caves.png',
    'ts-snow':        'sprites/PNG/snow tiles.png',
    'ts-emerald32':   'sprites/PNG/pokemon_emerald_exterior_32x32.png',
    'ts-wfall-crest': 'sprites/PNG/Waterfall crest.png',
    'ts-wfall':       'sprites/PNG/Waterfall.png',
    'ts-wfall-bot':   'sprites/PNG/Waterfall bottom.png',
    'ts-pkmn-mansion': 'sprites/PNG/Game Boy Advance - Pokemon FireRed _ LeafGreen - Maps (Caves, Forests, Oceans, Etc.) - Pokemon Mansion.png',
    'ts-fontana':     'sprites/PNG/fontana.webp',
    'ts-fontana-vino': 'sprites/PNG/fontana_vino.png',
    'ts-sagra-marino': 'sprites/PNG/sagra_marino.png',
    'ts-sagra-ariccia': 'sprites/PNG/sagra_ariccia.png',
    'ts-girarrosto':  'sprites/PNG/girarrosto.png',
    'ts-arco-sagra':  'sprites/PNG/arco_sagra.png',
    'ts-luminarie':   'sprites/PNG/luminarie.png',
    'ts-veicoli':     'sprites/PNG/veicoli.webp',
    'ts-int-gen-32':  'sprites/PNG/Interior general.png',
    'ts-palestra-roccia': 'palestra_roccia.webp',
    'ts-palestre':   'sprites/PNG/palestre.png',
    'ts-palestre2':  'sprites/PNG/palestre2.jpeg',
    'ts-palestre3':  'sprites/PNG/palestre3.png',
    'ts-lega':       'sprites/PNG/lega.png',
    'ts-lega-int2':      'sprites/PNG/interni_lega_2.png',
    'ts-lega-int-acc':   'sprites/PNG/interno lega acc.png',
    'ts-lega-int-psico': 'sprites/PNG/interno lega psico.png',
    'ts-lega-acc-psico': 'sprites/PNG/lega_acc_psico.png',
    'ts-rifugi-nemici3': 'sprites/PNG/rifugi nemici 3.jpeg',
    'ts-rifugio':        'sprites/PNG/RIFUGIO.png',
    'ts-rifugi-nemici2': 'sprites/PNG/rifugi_nemici2.png',
    'ts-rifugio-rocket': 'sprites/PNG/rifugio_rocket.png',
    'ts-sub':        'sprites/PNG/sub.png',
    'ts-underwater': 'sprites/PNG/Underwater.png',
    'ts-dungeon-wall':  'sprites/PNG/Dungeon wall.png',
    'ts-dungeon-floor': 'sprites/PNG/Dungeon floor.png',
    'ts-factory-int':   'sprites/PNG/Factory interior.PNG',
    'ts-rocket-hideout': 'sprites/PNG/Game Boy Advance - Pokemon FireRed _ LeafGreen - Maps (Towns, Buildings, Etc.) - Rocket Hideout.png',
    'ts-chiesa':     'sprites/PNG/chiesa.png',
    'ts-church1':    'sprites/PNG/church1.png',
    'ts-church':     'sprites/PNG/church.png',
    'ts-party':      'sprites/PNG/party.png',
    'ts-party2':     'sprites/PNG/party2.png',
    'ts-party3':     'sprites/PNG/party3.png',
    'ts-porchetta':  'sprites/PNG/porchetta.png',
    'ts-mansion-int': 'sprites/PNG/Mansion interior.png',
    'ts-museum-int':  'sprites/PNG/Museum interior.png',
    'ts-fiori-rossi-v2': 'sprites/PNG/fiori_rossi_animati_v2.png',
    'ts-fiori-rossi-old': 'sprites/PNG/Fiori_rossi_animati.png',
    'ts-fiori-bianchi':  'sprites/PNG/fiori_bianchi_animati.png',
    'ts-fiori-blu':      'sprites/PNG/fiori_blu_animati.png',
    'ts-fiori-gialli':   'sprites/PNG/fiori_gialli_animati.png',
    'ts-fiori-rosa':     'sprites/PNG/fiori_rosa_animati.png',
    'ts-fiori-viola':    'sprites/PNG/fiori_viola_animati.png',
    'ts-spiaggia-onde':  'sprites/PNG/spiaggia_animata_onde.png',
    'ts-lava-v2':        'sprites/PNG/lava_animata_v2.png',
    'ts-wfall-lava':      'sprites/PNG/Waterfalllava.png',
    'ts-wfall-bot-lava':  'sprites/PNG/Waterfall bottomLava.png',
    'ts-wfall-crest-lava': 'sprites/PNG/Waterfall crestLava.png',
    // Tileset "embedded" delle mappe convertite da pret/pokeemerald (sess. 1
    // ott 2026: PROVA_lavaridge_house/mart/pokecenter, casa2/3/4, casarivale,
    // casamia, casa_sul_lago, negozio_di_bici) — tutti generati dallo stesso
    // script, 32×32, 16 colonne. Ogni nuova conversione futura con questa
    // stessa tecnica va aggiunta qui allo stesso modo (nome = "<basename>_tileset").
    'ts-lavaridge-house':    'sprites/PROVA_lavaridge_house_tileset.png',
    'ts-lavaridge-mart':     'sprites/PROVA_lavaridge_mart_tileset.png',
    'ts-pokecenter-1f':      'sprites/PROVA_pokecenter_1f_tileset.png',
    'ts-casa2':              'sprites/casa2_tileset.png',
    'ts-casa3':              'sprites/casa3_tileset.png',
    'ts-casa4':              'sprites/casa4_tileset.png',
    'ts-casa-sul-lago':      'sprites/casa_sul_lago_tileset.png',
    'ts-casamia-1f':         'sprites/casamia_1f_tileset.png',
    'ts-casamia-2f':         'sprites/casamia_2f_tileset.png',
    'ts-casarivale-1f':      'sprites/casarivale_1f_tileset.png',
    'ts-casarivale-2f':      'sprites/casarivale_2f_tileset.png',
    'ts-negozio-bici':       'sprites/negozio_di_bici_tileset.png',
    'ts-sz-entrance':  'sprites/fuchsiacity_safarizone_entrance_tileset.png',
    'ts-sz-office':    'sprites/fuchsiacity_safarizone_office_tileset.png',
    'ts-sz-center':    'sprites/safarizone_center_tileset.png',
    'ts-sz-center-rh': 'sprites/safarizone_center_resthouse_tileset.png',
    'ts-sz-east':      'sprites/safarizone_east_tileset.png',
    'ts-sz-east-rh':   'sprites/safarizone_east_resthouse_tileset.png',
    'ts-sz-north':     'sprites/safarizone_north_tileset.png',
    'ts-sz-north-rh':  'sprites/safarizone_north_resthouse_tileset.png',
    'ts-sz-secret':    'sprites/safarizone_secrethouse_tileset.png',
    'ts-sz-west':      'sprites/safarizone_west_tileset.png',
    'ts-sz-west-rh':   'sprites/safarizone_west_resthouse_tileset.png',
    // ── Edifici estratti da pret per Percorso 9 (sess. 5 ott 2026) ──
    'ts-herbshop':           'sprites/lavaridgetown_herbshop_tileset.png',
    'ts-powerplant':         'sprites/powerplant_tileset.png',
    'ts-dojo':               'sprites/saffroncity_dojo_tileset.png',
    'ts-lab-entrata':        'sprites/genzano_laboratorio_entrata_tileset.png',
    'ts-lab-lounge':         'sprites/genzano_laboratorio_lounge_tileset.png',
    // ── Antro Kyogre (ex SeafloorCavern, 10 ott 2026) ──
    'ts-antrokyogre-ent':    'sprites/PNG/antro_kyogre_entrance_tileset.png',
    'ts-antrokyogre-1':      'sprites/PNG/antro_kyogre_1_tileset.png',
    'ts-antrokyogre-2':      'sprites/PNG/antro_kyogre_2_tileset.png',
    'ts-antrokyogre-3':      'sprites/PNG/antro_kyogre_3_tileset.png',
    'ts-antrokyogre-4':      'sprites/PNG/antro_kyogre_4_tileset.png',
    'ts-antrokyogre-5':      'sprites/PNG/antro_kyogre_5_tileset.png',
    'ts-antrokyogre-6':      'sprites/PNG/antro_kyogre_6_tileset.png',
    'ts-antrokyogre-7':      'sprites/PNG/antro_kyogre_7_tileset.png',
    'ts-antrokyogre-8':      'sprites/PNG/antro_kyogre_8_tileset.png',
    'ts-antrokyogre-9':      'sprites/PNG/antro_kyogre_9_tileset.png',
    'ts-antrokyogre-uw':     'sprites/PNG/antro_kyogre_underwater_tileset.png',
    // ── Base di lancio + Grotta Perduta di Deoxys (22 ott 2026) ──
    'ts-dlc-entrance': 'sprites/PNG/deoxys_lostcave_entrance_tileset.png',
    'ts-dlc-room1': 'sprites/PNG/deoxys_lostcave_room1_tileset.png',
    'ts-dlc-room2': 'sprites/PNG/deoxys_lostcave_room2_tileset.png',
    'ts-dlc-room3': 'sprites/PNG/deoxys_lostcave_room3_tileset.png',
    'ts-dlc-room4': 'sprites/PNG/deoxys_lostcave_room4_tileset.png',
    'ts-dlc-room5': 'sprites/PNG/deoxys_lostcave_room5_tileset.png',
    'ts-dlc-room6': 'sprites/PNG/deoxys_lostcave_room6_tileset.png',
    'ts-dlc-room7': 'sprites/PNG/deoxys_lostcave_room7_tileset.png',
    'ts-dlc-room8': 'sprites/PNG/deoxys_lostcave_room8_tileset.png',
    'ts-dlc-room9': 'sprites/PNG/deoxys_lostcave_room9_tileset.png',
    'ts-dlc-room10': 'sprites/PNG/deoxys_lostcave_room10_tileset.png',
    'ts-dlc-room11': 'sprites/PNG/deoxys_lostcave_room11_tileset.png',
    'ts-dlc-room12': 'sprites/PNG/deoxys_lostcave_room12_tileset.png',
    'ts-dlc-room13': 'sprites/PNG/deoxys_lostcave_room13_tileset.png',
    'ts-dlc-room14': 'sprites/PNG/deoxys_lostcave_room14_tileset.png',
    'ts-lugia-stazione': 'sprites/PNG/lugia_battlepikelobby_stazione_ariccia_tileset.png',
    'ts-lugia-ruinvalley': 'sprites/PNG/lugia_ruinvalley_tileset.png',
    'ts-lugia-ice-entrance': 'sprites/PNG/lugia_icefallcave_entrance_tileset.png',
    'ts-lugia-ice-1f': 'sprites/PNG/lugia_icefallcave_1f_tileset.png',
    'ts-lugia-ice-b1f': 'sprites/PNG/lugia_icefallcave_b1f_tileset.png',
    'ts-lugia-ice-back': 'sprites/PNG/lugia_icefallcave_back_tileset.png',
    'ts-jirachi-cave1f': 'sprites/PNG/jirachi_caveoforigin_1f_tileset.png',
    'ts-jirachi-caveb1f': 'sprites/PNG/jirachi_caveoforigin_b1f_tileset.png',
    'ts-jirachi-desert': 'sprites/PNG/jirachi_desertunderpass_tileset.png',
    'ts-rayq-summitpath': 'sprites/PNG/rayquaza_mtember_summitpath_2f_tileset.png',
    'ts-rayq-artisanb1f': 'sprites/PNG/rayquaza_artisancave_b1f_tileset.png',
    'ts-dbl-entrata': 'sprites/PNG/deoxys_baselancio_entrata_tileset.png',
    'ts-dbl-ufficio': 'sprites/PNG/deoxys_baselancio_ufficio_tileset.png',
    'ts-dbi-exterior': 'sprites/PNG/deoxys_birthisland_exterior_tileset.png',
    'ts-lab-ricerca':        'sprites/genzano_laboratorio_ricerca_tileset.png',
    'ts-lab-esperimenti':    'sprites/genzano_laboratorio_esperimenti_tileset.png',
    'ts-lega-entrata':       'sprites/lega_pokemon_entrata_tileset.png',
    'ts-casadoppia-lux':     'sprites/casadoppia_luxury_tileset.png',
    'ts-casa1':              'sprites/casa1_tileset.png',
    'ts-casa5':              'sprites/casa5_tileset.png',
    'ts-casa6':              'sprites/casa6_tileset.png',
    'ts-casa7':              'sprites/casa7_tileset.png',
    'ts-casa8':              'sprites/casa8_tileset.png',
    'ts-pmontepo1':          'sprites/percorso_montepo_1_tileset.png',
    'ts-pmontepo2':          'sprites/percorso_montepo_2_tileset.png',
    'ts-pmontepo3':          'sprites/percorso_montepo_3_tileset.png',
    'ts-lilycove-motel-1f':  'sprites/ristorante_laghi_1f_tileset.png',
    'ts-lilycove-motel-2f':  'sprites/ristorante_laghi_2f_tileset.png',
    'ts-dept-1f':            'sprites/celadon_dept_1f_tileset.png',
    'ts-dept-2f':            'sprites/celadon_dept_2f_tileset.png',
    'ts-dept-3f':            'sprites/celadon_dept_3f_tileset.png',
    'ts-dept-4f':            'sprites/celadon_dept_4f_tileset.png',
    'ts-dept-5f':            'sprites/celadon_dept_5f_tileset.png',
    'ts-dept-roof':          'sprites/celadon_dept_roof_tileset.png',
    'ts-cond-1f':            'sprites/celadon_condominio_1f_tileset.png',
    'ts-cond-2f':            'sprites/celadon_condominio_2f_tileset.png',
    'ts-cond-3f':            'sprites/celadon_condominio_3f_tileset.png',
    'ts-cond-roof':          'sprites/celadon_condominio_roof_tileset.png',
    'ts-cond-roofroom':      'sprites/celadon_condominio_roofroom_tileset.png',
    'ts-nemi-daycare':       'sprites/nemi_daycare_tileset.png',
    // Tileset orfani trovati col censimento del 6 ott 2026: usati davvero
    // da almeno una mappa (120 e 696 tile rispettivamente) ma mai registrati
    // qui — risultato: tile invisibili/mancanti a schermo.
    'ts-soccer-field':       'sprites/PNG/pokemon_soccer_field.png',
    'ts-stazione-treno':     'sprites/PNG/Stazione_treno.png',
    // "treni" (24 ott 2026): usato da Percorso_9.tmj (decorazioni del treno
    // della stazione di Ariccia/Lugia) — mai registrato finora, la mappa
    // mostrava quella parte tutta nera (warning "Tileset sconosciuto" in
    // console, stesso bug già visto per via_dei_laghi/tileset-outside).
    'ts-treni':              'sprites/PNG/treni.png',
    'ts-albano-scuola':      'sprites/PNG/albano_scuola_tileset.png',
  };
  Object.assign(TILESET_META, {
    'sub':        { key: 'ts-sub',        tw: 32, th: 32, cols: 4  },
    'Underwater': { key: 'ts-underwater', tw: 32, th: 32, cols: 8  },
    'PROVA_lavaridge_house_tileset': { key: 'ts-lavaridge-house', tw: 32, th: 32, cols: 16 },
    'PROVA_lavaridge_mart_tileset':  { key: 'ts-lavaridge-mart',  tw: 32, th: 32, cols: 16 },
    'PROVA_pokecenter_1f_tileset':   { key: 'ts-pokecenter-1f',   tw: 32, th: 32, cols: 16 },
    'casa2_tileset':                 { key: 'ts-casa2',           tw: 32, th: 32, cols: 16 },
    'casa3_tileset':                 { key: 'ts-casa3',           tw: 32, th: 32, cols: 16 },
    'casa4_tileset':                 { key: 'ts-casa4',           tw: 32, th: 32, cols: 16 },
    'casa_sul_lago_tileset':         { key: 'ts-casa-sul-lago',   tw: 32, th: 32, cols: 16 },
    'casamia_1f_tileset':            { key: 'ts-casamia-1f',      tw: 32, th: 32, cols: 16 },
    'casamia_2f_tileset':            { key: 'ts-casamia-2f',      tw: 32, th: 32, cols: 16 },
    'casarivale_1f_tileset':         { key: 'ts-casarivale-1f',   tw: 32, th: 32, cols: 16 },
    'casarivale_2f_tileset':         { key: 'ts-casarivale-2f',   tw: 32, th: 32, cols: 16 },
    'negozio_di_bici_tileset':       { key: 'ts-negozio-bici',    tw: 32, th: 32, cols: 16 },
    'fuchsiacity_safarizone_entrance_tileset': { key: 'ts-sz-entrance',  tw: 32, th: 32, cols: 16 },
    'fuchsiacity_safarizone_office_tileset':   { key: 'ts-sz-office',    tw: 32, th: 32, cols: 16 },
    'safarizone_center_tileset':               { key: 'ts-sz-center',    tw: 32, th: 32, cols: 16 },
    'safarizone_center_resthouse_tileset':     { key: 'ts-sz-center-rh', tw: 32, th: 32, cols: 16 },
    'safarizone_east_tileset':                 { key: 'ts-sz-east',      tw: 32, th: 32, cols: 16 },
    'safarizone_east_resthouse_tileset':       { key: 'ts-sz-east-rh',   tw: 32, th: 32, cols: 16 },
    'safarizone_north_tileset':                { key: 'ts-sz-north',     tw: 32, th: 32, cols: 16 },
    'safarizone_north_resthouse_tileset':      { key: 'ts-sz-north-rh',  tw: 32, th: 32, cols: 16 },
    'safarizone_secrethouse_tileset':          { key: 'ts-sz-secret',    tw: 32, th: 32, cols: 16 },
    'safarizone_west_tileset':                 { key: 'ts-sz-west',      tw: 32, th: 32, cols: 16 },
    'safarizone_west_resthouse_tileset':       { key: 'ts-sz-west-rh',   tw: 32, th: 32, cols: 16 },
    'lavaridgetown_herbshop_tileset': { key: 'ts-herbshop',       tw: 32, th: 32, cols: 16 },
    'powerplant_tileset':             { key: 'ts-powerplant',     tw: 32, th: 32, cols: 16 },
    'saffroncity_dojo_tileset':       { key: 'ts-dojo',           tw: 32, th: 32, cols: 16 },
    // Antro Kyogre (ex SeafloorCavern di pokeemerald, 10 ott 2026): 10 mappe
    // (ingresso + 9 stanze) + la variante "underwater" esterna, estratte con
    // strumenti/estrai_mappe_pret.py (sopra_nome='edifici').
    'antro_kyogre_entrance_tileset':  { key: 'ts-antrokyogre-ent', tw: 32, th: 32, cols: 16 },
    'antro_kyogre_1_tileset':         { key: 'ts-antrokyogre-1',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_2_tileset':         { key: 'ts-antrokyogre-2',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_3_tileset':         { key: 'ts-antrokyogre-3',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_4_tileset':         { key: 'ts-antrokyogre-4',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_5_tileset':         { key: 'ts-antrokyogre-5',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_6_tileset':         { key: 'ts-antrokyogre-6',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_7_tileset':         { key: 'ts-antrokyogre-7',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_8_tileset':         { key: 'ts-antrokyogre-8',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_9_tileset':         { key: 'ts-antrokyogre-9',   tw: 32, th: 32, cols: 16 },
    'antro_kyogre_underwater_tileset':{ key: 'ts-antrokyogre-uw',  tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_entrance_tileset': { key: 'ts-dlc-entrance', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room1_tileset': { key: 'ts-dlc-room1', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room2_tileset': { key: 'ts-dlc-room2', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room3_tileset': { key: 'ts-dlc-room3', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room4_tileset': { key: 'ts-dlc-room4', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room5_tileset': { key: 'ts-dlc-room5', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room6_tileset': { key: 'ts-dlc-room6', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room7_tileset': { key: 'ts-dlc-room7', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room8_tileset': { key: 'ts-dlc-room8', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room9_tileset': { key: 'ts-dlc-room9', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room10_tileset': { key: 'ts-dlc-room10', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room11_tileset': { key: 'ts-dlc-room11', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room12_tileset': { key: 'ts-dlc-room12', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room13_tileset': { key: 'ts-dlc-room13', tw: 32, th: 32, cols: 16 },
    'deoxys_lostcave_room14_tileset': { key: 'ts-dlc-room14', tw: 32, th: 32, cols: 16 },
    'lugia_battlepikelobby_stazione_ariccia_tileset': { key: 'ts-lugia-stazione', tw: 32, th: 32, cols: 16 },
    'lugia_ruinvalley_tileset': { key: 'ts-lugia-ruinvalley', tw: 32, th: 32, cols: 16 },
    'lugia_icefallcave_entrance_tileset': { key: 'ts-lugia-ice-entrance', tw: 32, th: 32, cols: 16 },
    'lugia_icefallcave_1f_tileset': { key: 'ts-lugia-ice-1f', tw: 32, th: 32, cols: 16 },
    'lugia_icefallcave_b1f_tileset': { key: 'ts-lugia-ice-b1f', tw: 32, th: 32, cols: 16 },
    'lugia_icefallcave_back_tileset': { key: 'ts-lugia-ice-back', tw: 32, th: 32, cols: 16 },
    'jirachi_caveoforigin_1f_tileset': { key: 'ts-jirachi-cave1f', tw: 32, th: 32, cols: 16 },
    'jirachi_caveoforigin_b1f_tileset': { key: 'ts-jirachi-caveb1f', tw: 32, th: 32, cols: 16 },
    'jirachi_desertunderpass_tileset': { key: 'ts-jirachi-desert', tw: 32, th: 32, cols: 16 },
    'rayquaza_mtember_summitpath_2f_tileset': { key: 'ts-rayq-summitpath', tw: 32, th: 32, cols: 16 },
    'rayquaza_artisancave_b1f_tileset': { key: 'ts-rayq-artisanb1f', tw: 32, th: 32, cols: 16 },
    'deoxys_baselancio_entrata_tileset': { key: 'ts-dbl-entrata', tw: 32, th: 32, cols: 16 },
    'deoxys_baselancio_ufficio_tileset': { key: 'ts-dbl-ufficio', tw: 32, th: 32, cols: 16 },
    'deoxys_birthisland_exterior_tileset': { key: 'ts-dbi-exterior', tw: 32, th: 32, cols: 16 },
    // Laboratorio Rianimazione Fossili di Genzano (da FireRed, 5 ott 2026).
    'genzano_laboratorio_entrata_tileset':     { key: 'ts-lab-entrata',     tw: 32, th: 32, cols: 16 },
    'genzano_laboratorio_lounge_tileset':      { key: 'ts-lab-lounge',      tw: 32, th: 32, cols: 16 },
    'genzano_laboratorio_ricerca_tileset':     { key: 'ts-lab-ricerca',     tw: 32, th: 32, cols: 16 },
    'genzano_laboratorio_esperimenti_tileset': { key: 'ts-lab-esperimenti', tw: 32, th: 32, cols: 16 },
    'lega_pokemon_entrata_tileset':   { key: 'ts-lega-entrata',   tw: 32, th: 32, cols: 16 },
    'casadoppia_luxury_tileset':      { key: 'ts-casadoppia-lux', tw: 32, th: 32, cols: 16 },
    'casa1_tileset':                  { key: 'ts-casa1', tw: 32, th: 32, cols: 16 },
    'casa5_tileset':                  { key: 'ts-casa5', tw: 32, th: 32, cols: 16 },
    'casa6_tileset':                  { key: 'ts-casa6', tw: 32, th: 32, cols: 16 },
    'casa7_tileset':                  { key: 'ts-casa7', tw: 32, th: 32, cols: 16 },
    'casa8_tileset':                  { key: 'ts-casa8', tw: 32, th: 32, cols: 16 },
    'percorso_montepo_1_tileset':     { key: 'ts-pmontepo1', tw: 32, th: 32, cols: 16 },
    'percorso_montepo_2_tileset':     { key: 'ts-pmontepo2', tw: 32, th: 32, cols: 16 },
    'percorso_montepo_3_tileset':     { key: 'ts-pmontepo3', tw: 32, th: 32, cols: 16 },
    'ristorante_laghi_1f_tileset':      { key: 'ts-lilycove-motel-1f', tw: 32, th: 32, cols: 16 },
    'ristorante_laghi_2f_tileset':      { key: 'ts-lilycove-motel-2f', tw: 32, th: 32, cols: 16 },
    'celadon_dept_1f_tileset':        { key: 'ts-dept-1f',   tw: 32, th: 32, cols: 16 },
    'celadon_dept_2f_tileset':        { key: 'ts-dept-2f',   tw: 32, th: 32, cols: 16 },
    'celadon_dept_3f_tileset':        { key: 'ts-dept-3f',   tw: 32, th: 32, cols: 16 },
    'celadon_dept_4f_tileset':        { key: 'ts-dept-4f',   tw: 32, th: 32, cols: 16 },
    'celadon_dept_5f_tileset':        { key: 'ts-dept-5f',   tw: 32, th: 32, cols: 16 },
    'celadon_dept_roof_tileset':      { key: 'ts-dept-roof', tw: 32, th: 32, cols: 16 },
    'celadon_condominio_1f_tileset':       { key: 'ts-cond-1f',   tw: 32, th: 32, cols: 16 },
    'celadon_condominio_2f_tileset':       { key: 'ts-cond-2f',   tw: 32, th: 32, cols: 16 },
    'celadon_condominio_3f_tileset':       { key: 'ts-cond-3f',   tw: 32, th: 32, cols: 16 },
    'celadon_condominio_roof_tileset':     { key: 'ts-cond-roof', tw: 32, th: 32, cols: 16 },
    'celadon_condominio_roofroom_tileset': { key: 'ts-cond-roofroom', tw: 32, th: 32, cols: 16 },
    'nemi_daycare_tileset':            { key: 'ts-nemi-daycare', tw: 32, th: 32, cols: 16 },
    'pokemon_soccer_field':            { key: 'ts-soccer-field',   tw: 32, th: 32, cols: 15 },
    'Stazione_treno':                  { key: 'ts-stazione-treno', tw: 32, th: 32, cols: 49 },
    'treni':                           { key: 'ts-treni', tw: 32, th: 32, cols: 7 },
    'albano_scuola_tileset':           { key: 'ts-albano-scuola', tw: 32, th: 32, cols: 16 },
  });

  /* ══════════════════════════════════════════════════════════
     CONVERSIONE COORDINATE (compatibilità lat/lon)
     ══════════════════════════════════════════════════════════ */

  const M_PER_TILE    = 10;
  const RAGGIO_TERRA  = 111320;
  const COS_LAT       = Math.cos(41.84 * Math.PI / 180);

  function tileToLatLon(tx, ty, info) {
    if (!info || !info.latC) return { lat: 41.8420, lon: 12.6150 };
    const cx = Math.floor((info.mapW || 30) / 2);
    const cy = Math.floor((info.mapH || 20) / 2);
    return {
      lat: info.latC - (ty - cy) * M_PER_TILE / RAGGIO_TERRA,
      lon: info.lonC + (tx - cx) * M_PER_TILE / (RAGGIO_TERRA * COS_LAT),
    };
  }

  function distanzaMetri(a, b) {
    const dLat = (b.lat - a.lat) * RAGGIO_TERRA;
    const dLon = (b.lon - a.lon) * RAGGIO_TERRA * COS_LAT;
    return Math.sqrt(dLat * dLat + dLon * dLon);
  }

  /* ══════════════════════════════════════════════════════════
     PARSING TMJ
     ══════════════════════════════════════════════════════════ */

  function nomeTs(source) {
    const name = source.replace(/\\/g, '/').split('/').pop().replace(/\.tsx$|\.tsj$/i, '');
    return name;
  }

  function parseTilesets(tmj) {
    const result = [];
    for (let i = 0; i < tmj.tilesets.length; i++) {
      const ts = tmj.tilesets[i];
      // Tileset "embedded" (immagine diretta nel .tmj, niente "source" verso un
      // .tsx esterno — es. le mappe convertite da pret/pokeemerald): il nome
      // viene dal campo "name" del tileset stesso, non dal file .tsx che non
      // esiste. Serve comunque una entry in TILESET_META/TILESET_IMMAGINI
      // (stessa convenzione di tutti gli altri tileset) perché le immagini
      // si caricano tutte insieme nel preload() della scena, non al volo.
      const name = ts.source ? nomeTs(ts.source) : ts.name;
      const meta = TILESET_META[name];
      if (!meta) { console.warn('[TMJ] Tileset sconosciuto:', name); continue; }
      const nextGid = (i + 1 < tmj.tilesets.length) ? tmj.tilesets[i + 1].firstgid : Infinity;
      result.push({ ...meta, name, firstgid: ts.firstgid, nextGid });
    }
    return result;
  }

  // Normalizza i "tipi" degli ostacoli MN usati in Tiled (nomi "parlanti"
  // <terreno>_<mn>) verso i tipi interni del motore (trigger_<mn>). Così in
  // editor scrivi cose leggibili e il motore le gestisce tutte allo stesso modo.
  const ALIAS_TIPO = {
    'albero_taglio':        'trigger_taglio',
    'albero':               'trigger_taglio',
    'acqua_surf':           'trigger_surf',
    'acqua_sub':            'trigger_sub',
    'punto_immersione':     'trigger_sub',
    'immersione':           'trigger_sub',
    'roccia_spaccaroccia':  'trigger_spaccaroccia',
    'roccia_forza':         'trigger_forza',
    // Varianti "parlanti" usate in editor (sasso/masso) + la Cascata (MN Cascata)
    'sasso_spaccaroccia':   'trigger_spaccaroccia',
    'masso_spaccaroccia':   'trigger_spaccaroccia',
    'sasso_forza':          'trigger_forza',
    'masso_forza':          'trigger_forza',
    'cascata':              'trigger_cascata',
    'cascata_cascata':      'trigger_cascata',
    'acqua_cascata':        'trigger_cascata',
    // Sabbia dell'Osservatorio (20 ott 2026, richiesta esplicita di Luca):
    // zona dedicata alla tempesta di sabbia perenne, ma è ANCHE zona
    // incontri — stesso meccanismo di erba_alta, solo nome diverso per
    // distinguerla visivamente in Tiled dalla zona erba normale (giorno/
    // notte) della stessa mappa.
    'sabbia':               'erba_alta',
  };
  // Tollerante agli spazi/maiuscole: "acqua surf" → "acqua_surf" → trigger_surf.
  // (Non altera il valore restituito per i tipi non aliasati, es. "pokemon leggendario".)
  //
  // PROBLEMA 1 (segnalato da Luca, sessione 31 agosto): un rettangolo su "Lago
  // di Albano interno.tmj" aveva type "acqua surf e sub" — nessuna voce di
  // ALIAS_TIPO combacia con quella stringa esatta, quindi normTipo la
  // restituiva INVARIATA invece di "trigger_surf": quella casella non finiva
  // mai nell'insieme acquaSurf, quindi lì sopra (in Surf) non scattava MAI un
  // incontro, mentre nel resto del lago (rettangoli "acqua surf" puliti)
  // funzionava normalmente — da qui il "a volte non scattano". Il vero punto
  // di immersione (Sub) su quella mappa è un oggetto separato e dedicato
  // ("punto_immersione_lago_albano", con destinazione/spawn_id propri): quel
  // rettangolo "surf e sub" è acqua profonda che deve solo essere surfabile,
  // la parte "sub" del nome era vestigiale. Fallback generico (non solo
  // quella stringa esatta): qualunque tipo "parlante" che contenga la parola
  // "surf" e non abbia un alias esatto diventa comunque trigger_surf, così
  // future varianti scritte a mano in Tiled ("acqua surf e sub", "sub e
  // surf", spazi in più...) non ricreano lo stesso buco silenzioso.
  function normTipo(tipo) {
    if (typeof tipo !== 'string') return tipo;
    const key = tipo.trim().toLowerCase().replace(/\s+/g, '_');
    if (ALIAS_TIPO[key]) return ALIAS_TIPO[key];
    if (ALIAS_TIPO[tipo]) return ALIAS_TIPO[tipo];
    if (/(^|_)surf(_|$)/.test(key)) return 'trigger_surf';
    return tipo;
  }

  // Solo questi trigger_* sono OSTACOLI MN (solidi, superabili con la MN giusta).
  // Gli altri trigger_* (storia, rivale, leggendario) NON sono ostacoli MN.
  const MN_TRIGGER = ['taglio', 'surf', 'sub', 'forza', 'spaccaroccia', 'cascata'];
  function isMnTrigger(tipo) {
    return typeof tipo === 'string' && tipo.indexOf('trigger_') === 0 &&
           MN_TRIGGER.includes(tipo.slice(8));
  }

  /* ══════════════════════════════════════════════════════════
     CONDIZIONI sui warp/NPC ("richiede"/"condizione" in Tiled)
     Supporta: flag di gioco (es. "post_lega", "il_solitario_sconfitto"),
     la Lega completata, e requisiti di squadra in linguaggio naturale
     ("legaCompletata e tre pokemon lotta in squadra").
     ══════════════════════════════════════════════════════════ */

  // Parole-tipo italiane → nomi PokéAPI (inglese), come salvati in p.tipi
  const TIPO_IT_EN = {
    normale: 'normal', lotta: 'fighting', volante: 'flying', veleno: 'poison',
    terra: 'ground', roccia: 'rock', coleottero: 'bug', spettro: 'ghost',
    acciaio: 'steel', fuoco: 'fire', acqua: 'water', erba: 'grass',
    elettro: 'electric', psico: 'psychic', ghiaccio: 'ice', drago: 'dragon',
    buio: 'dark', folletto: 'fairy', normal:'normal', fighting:'fighting',
  };
  const NUM_IT = { un: 1, uno: 1, una: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6 };

  // Quanti Pokémon di un certo tipo (inglese) hai in squadra
  function contaTipoSquadra(tipoEn) {
    if (typeof stato === 'undefined' || !stato.squadra) return 0;
    return stato.squadra.filter(p => p.tipi && p.tipi.includes(tipoEn)).length;
  }

  // Verifica una condizione. Ritorna { ok, messaggio }.
  function verificaCondizione(cond) {
    if (!cond || cond === true) return { ok: true };
    // Composizione con "+": AND tra più token, ciascuno eventualmente
    // negato con "!" davanti (es. "legaCompletata+!maso_montepo3_sconfitto").
    // Evita di dover creare un flag derivato tenuto a mano sincronizzato con
    // due condizioni indipendenti (bug già capitato una volta: un flag
    // "_attivo" mai impostato testando a mano da console — vedi Grunt
    // gate di Percorso Monte Po 3).
    if (String(cond).includes('+')) {
      const parti = String(cond).split('+').map(p => p.trim()).filter(Boolean);
      for (const parte of parti) {
        const negata = parte.startsWith('!');
        const token = negata ? parte.slice(1) : parte;
        const esito = verificaCondizione(token);
        const okParte = negata ? !esito.ok : esito.ok;
        if (!okParte) return { ok: false, messaggio: (!negata && esito.messaggio) || '🔒 Non puoi ancora passare di qui.' };
      }
      return { ok: true };
    }
    // Negazione singola (senza "+"), es. "!maso_montepo3_sconfitto": utile
    // per un NPC "premio" che deve mostrarsi finché un flag NON è vero,
    // senza ricorrere a "gate" (che in Modalità Test viene sempre bypassato
    // e farebbe sparire l'NPC anche quando non dovrebbe — bug già capitato
    // con i Grunt vicino a Maso).
    if (String(cond).trim().startsWith('!')) {
      const esito = verificaCondizione(String(cond).trim().slice(1));
      return esito.ok ? { ok: false, messaggio: '🔒 Non puoi ancora passare di qui.' } : { ok: true };
    }
    // "segreto:<paese>": gli incontri che esistono solo di notte (js/segreti.js).
    const seg = String(cond).match(/^segreto:(\w+)$/);
    if (seg) return { ok: typeof Segreti !== 'undefined' && Segreti.presente(seg[1]) };
    const s = String(cond).toLowerCase();
    const flags = (typeof stato !== 'undefined' && stato.flags) ? stato.flags : {};

    // Requisito Lega (token "lega"/"post_lega"/"legacompletata")
    const vuoleLega = /lega/.test(s);
    if (vuoleLega && !flags.legaCompletata) {
      return { ok: false, messaggio: '🔒 Devi prima completare la Lega di Colonna.' };
    }

    // Requisito medaglie: "medaglie >= N" / "medaglie>=N" / "medaglie N"
    const mm = s.match(/medaglie\s*>?=?\s*(\d+)/);
    if (mm) {
      const richieste = parseInt(mm[1], 10);
      const possedute = (typeof stato !== 'undefined' && Array.isArray(stato.medaglie)) ? stato.medaglie.length : 0;
      if (possedute < richieste) {
        return { ok: false, messaggio: '🔒 Sei ancora troppo debole per andare di là. Torna più avanti.' };
      }
      return { ok: true };
    }

    // Requisito "medaglia:<id>" — UNA medaglia precisa (es. "medaglia:frascati"),
    // diverso da "medaglie>=N" che conta solo il totale. Pensato per gate/NPC
    // che dipendono da una palestra specifica, non dal numero totale di
    // medaglie (sess. 13 ott 2026, Villa Torlonia a Frascati Est).
    const medSingola = s.match(/^medaglia:([a-z0-9_\-]+)$/);
    if (medSingola) {
      const idMed = medSingola[1];
      const ha = typeof stato !== 'undefined' && Array.isArray(stato.medaglie) && stato.medaglie.includes(idMed);
      return ha ? { ok: true } : { ok: false, messaggio: '🔒 Sei ancora troppo debole per andare di là. Torna più avanti.' };
    }

    // Requisito "leggendario:<idSpecie>" — un leggendario preciso già
    // catturato (es. "leggendario:382" per Kyogre), 19 ott 2026: i gate
    // post-Lega di Colonna 2 dipendono dal Pokédex, non da un flag a mano.
    const legSingolo = s.match(/^leggendario:(\d+)$/);
    if (legSingolo) {
      const idLeg = parseInt(legSingolo[1], 10);
      const ha = typeof legCatturato === 'function' && legCatturato(idLeg);
      return ha ? { ok: true } : { ok: false, messaggio: '🔒 Non puoi ancora passare di qui.' };
    }

    // Requisito "squadra:<idSpecie>" — un Pokémon di quella specie DAVVERO
    // IN SQUADRA in questo momento (non solo catturato/in Box come
    // "leggendario:<id>" sopra), 24 ott 2026: Rayquaza all'Artisan Cave
    // richiede Kyogre E Groudon davvero in squadra, non solo posseduti.
    const squadraSingola = s.match(/^squadra:(\d+)$/);
    if (squadraSingola) {
      const idSpecie = parseInt(squadraSingola[1], 10);
      const ha = typeof stato !== 'undefined' && Array.isArray(stato.squadra) &&
                 stato.squadra.some(p => p.id === idSpecie);
      return ha ? { ok: true } : { ok: false, messaggio: '🔒 Ti serve un Pokémon preciso in squadra per andare avanti.' };
    }

    // Requisito "allenatore:<id>" — un trainer preciso già battuto (es.
    // "allenatore:sq_captain"), 19 ott 2026: le scale della Lega di Colonna
    // si aprono SOLO dopo aver battuto il Superquattro/Campione di quel
    // piano, stesso principio di "medaglia:<id>" sopra.
    const allSingolo = s.match(/^allenatore:([a-z0-9_\-]+)$/);
    if (allSingolo) {
      const idAll = allSingolo[1];
      const ha = typeof stato !== 'undefined' && Array.isArray(stato.allenatoriBattuti) &&
                 stato.allenatoriBattuti.includes(idAll);
      return ha ? { ok: true } : { ok: false, messaggio: '🔒 Devi prima battere l\'allenatore di questa sala.' };
    }

    // Requisito "N pokemon <tipo> in squadra"
    const m = s.match(/(\d+|un|uno|una|due|tre|quattro|cinque|sei)\s+pok[eé]?mon\s+([a-zàèéìòù]+)/);
    if (m) {
      const n = /^\d+$/.test(m[1]) ? parseInt(m[1], 10) : (NUM_IT[m[1]] || 0);
      const tipoEn = TIPO_IT_EN[m[2]];
      if (tipoEn && n > 0 && contaTipoSquadra(tipoEn) < n) {
        const have = contaTipoSquadra(tipoEn);
        const tipoIt = m[2].charAt(0).toUpperCase() + m[2].slice(1);
        return { ok: false, messaggio: `🔒 Servono ${n} Pokémon di tipo ${tipoIt} in squadra (ne hai ${have}).` };
      }
    }

    // Requisito "giorni_passati:<flagGiorno>:<N>" — es. Mewtwo che "si
    // ricarica" nel Bunkerino dopo la lotta finale (richiesta esplicita di
    // Luca, 12 ott 2026): <flagGiorno> è un flag NUMERICO (non booleano,
    // vedi passo cutscene 'salva_giorno') scritto col giorno di gioco in
    // cui è successo qualcosa; vero da quando sono passati almeno N giorni.
    const gp = s.match(/giorni_passati:([a-z0-9_]+):(\d+)/);
    if (gp) {
      const flagGiorno = gp[1], soglia = parseInt(gp[2], 10);
      const giornoSalvato = flags[flagGiorno];
      const giornoAttuale = (typeof stato !== 'undefined' && stato.tempo) ? stato.tempo.giorno : 0;
      const ok = typeof giornoSalvato === 'number' && (giornoAttuale - giornoSalvato) >= soglia;
      return ok ? { ok: true } : { ok: false, messaggio: '🔒 Non è ancora passato abbastanza tempo.' };
    }

    // Token-flag semplice (una sola parola senza "lega"/tipo): controlla stato.flags.
    // Nota: "s" è già minuscolo, ma i flag possono essere camelCase (es.
    // "documentoVillaOttenuto") — si prova prima la stringa originale (case esatto),
    // poi quella minuscola per compatibilità con i flag già tutti snake_case.
    if (!vuoleLega && !m && /^[a-z0-9_]+$/.test(s)) {
      const valore = (flags[cond] !== undefined) ? flags[cond] : flags[s];
      return valore ? { ok: true } : { ok: false, messaggio: '🔒 Non puoi ancora passare di qui.' };
    }

    return { ok: true };
  }

  // Restituisce la griglia di COLLISIONE VERA (1 = solido, sempre — anche uno
  // scoglio in mezzo al lago va aggirato, MAI attraversato, in Surf o a piedi).
  // trigger_surf NON è mai una collisione: è acqua, e la sua "permesso di
  // ingresso" è gestita a parte da acquaSurf/surfAttivo (vedi _sposta). Quindi
  // qui i rettangoli trigger_surf vengono sempre esclusi, non finiscono mai
  // in questa griglia — collGrid resta immutabile dopo il caricamento, il
  // movimento/Surf non lo scrive mai.
  function buildCollGrid(tmj) {
    const tw = tmj.tilewidth, th = tmj.tileheight;
    const w = tmj.width, h = tmj.height;
    const grid = Array.from({ length: h }, () => new Uint8Array(w));

    const segnaRett = (obj, val) => {
      const x0 = Math.max(0, Math.floor(obj.x / tw));
      const y0 = Math.max(0, Math.floor(obj.y / th));
      const x1 = Math.min(w - 1, Math.floor((obj.x + obj.width - 1) / tw));
      const y1 = Math.min(h - 1, Math.floor((obj.y + obj.height - 1) / th));
      for (let r = y0; r <= y1; r++)
        for (let c = x0; c <= x1; c++)
          grid[r][c] = val;
    };
    const leggiTipo = (obj) => {
      const props = {};
      if (obj.properties) obj.properties.forEach(p => { props[p.name] = p.value; });
      // Fallback sul NOME (19 ott 2026): i rettangoli "Acqua_surf" dell'Antro
      // di Kyogre non hanno né proprietà "type" né il campo nativo Tiled
      // "type/class" — solo un nome parlante. Letto solo se gli altri due
      // mancano, non cambia nulla per gli oggetti già tipizzati correttamente.
      return normTipo(props.type || obj.type || obj.name || '');
    };

    // Sasso del tileset Caves (tile locale 1213, tunnel roccioso, sessione 6
    // agosto) + tile 983/965 (Monte Cavo, sessione 8 agosto: rocce che
    // spuntano dal ghiaccio) + tile 173/174/175/181/182/183 (Via Vittoria,
    // 1 settembre 2026: sempre collisione su ogni piano, richiesta di Luca):
    // riconosciuti dal TILE grafico, non serve disegnare un rettangolo a
    // mano — ogni mappa che usa Caves.tsj li eredita in automatico (quindi
    // anche via_vittoria_1f..5f/secret, che usano tutte Caves.tsj). Stesso
    // principio di _buildErbaAltaTiles per l'erba.
    for (const t of (tmj.tilesets || [])) {
      const src = String(t.source || '').toLowerCase().replace(/\\/g, '/');
      if (!src.endsWith('caves.tsj')) continue;
      const TILE_LOCALI_SEMPRE_SOLIDI = [1213, 983, 965, 173, 175, 181, 182, 183];
      const gidSolidi = TILE_LOCALI_SEMPRE_SOLIDI.map(id => t.firstgid + id);
      for (const layer of tmj.layers) {
        if (layer.type !== 'tilelayer' || !layer.data) continue;
        for (let ty = 0; ty < h; ty++) {
          for (let tx = 0; tx < w; tx++) {
            if (gidSolidi.includes(layer.data[ty * w + tx])) grid[ty][tx] = 1;
          }
        }
      }
    }

    // Poké Ball a terra (tile locale 948, tileset outside.tsx/outside_pallet.tsx
    // — vedi TILE_ID_POKEBALL più sotto): è un oggetto raccoglibile VERO, deve
    // essere "materiale" finché non viene raccolto (non ci si cammina sopra),
    // segnalato da Luca sess. 1 ott 2026. _nascondiTilePokeball toglie questo
    // blocco quando l'oggetto viene effettivamente raccolto.
    for (const t of (tmj.tilesets || [])) {
      const src = String(t.source || '').toLowerCase().replace(/\\/g, '/');
      if (!src.endsWith('outside.tsx') && !src.endsWith('outside_pallet.tsx')) continue;
      const gidBall = t.firstgid + 948;
      for (const layer of tmj.layers) {
        if (layer.type !== 'tilelayer' || !layer.data) continue;
        for (let ty = 0; ty < h; ty++) {
          for (let tx = 0; tx < w; tx++) {
            if (layer.data[ty * w + tx] === gidBall) grid[ty][tx] = 1;
          }
        }
      }
    }

    // Casella senza NESSUN tile su NESSUNO dei layer tile = automaticamente
    // solida, SEMPRE, per tutte le mappe (regola universale richiesta
    // esplicitamente da Luca, 1 ott 2026: "se non c'è tile = collisione,
    // stop" — sostituisce il vecchio flag opt-in bloccaVuoti).
    // Controllava SOLO "ground" fino al 3 ott 2026: su Percorso 2 (e
    // probabilmente altre mappe) il pavimento in alcuni punti è disegnato su
    // "deco_sotto"/"edifici" mentre "ground" lì resta vuoto — risultato: muri
    // invisibili, niente da vedere in Tiled ma bloccati in gioco (segnalato
    // da Luca). Ora una cella è solida solo se TUTTI i layer tile sono vuoti
    // lì, non solo "ground".
    // ATTENZIONE: questo rende solide le grandi aree vuote già note in
    // mappe esistenti che prima erano calpestabili senza un tile sotto
    // (es. la palestra di Monte Porzio, ~449/784 caselle vuote) — Luca è
    // stato avvisato esplicitamente, non è una svista silenziosa.
    {
      const tileLayers = tmj.layers.filter(l => l.type === 'tilelayer' && l.data);
      if (tileLayers.length > 0) {
        for (let ty = 0; ty < h; ty++) {
          for (let tx = 0; tx < w; tx++) {
            const idx = ty * w + tx;
            const vuotaOvunque = tileLayers.every(l => !l.data[idx]);
            if (vuotaOvunque) grid[ty][tx] = 1;
          }
        }
      }
    }

    const collLayer = tmj.layers.find(l => l.name === 'collisioni' && l.type === 'objectgroup');
    if (collLayer) {
      for (const obj of collLayer.objects) {
        if (obj.width <= 0 || obj.height <= 0) continue;
        if (leggiTipo(obj) === 'trigger_surf') continue;   // acqua, non ostacolo
        segnaRett(obj, 1);
      }
    }
    // Le porte/uscite devono essere calpestabili anche se dentro una zona di collisione
    const evLayer = tmj.layers.find(l => l.name === 'eventi' && l.type === 'objectgroup');
    if (evLayer) {
      for (const obj of evLayer.objects) {
        const tipo = leggiTipo(obj);
        const calpestabile = (tipo === 'porta' || tipo === 'uscita' || tipo === 'entrata' || tipo === 'warp');
        // Gli ostacoli MN (trigger_taglio, trigger_forza, trigger_spaccaroccia, …)
        // bloccano il passaggio finché non possiedi la MN giusta (sbloccati a
        // runtime). trigger_surf ESCLUSO: l'acqua non è mai una collisione,
        // il permesso di ingresso è gestito da acquaSurf/surfAttivo in _sposta.
        const ostacoloMn = isMnTrigger(tipo) && tipo !== 'trigger_surf';
        // I cartelli RETTANGOLARI (mappe nuove) sono solidi: li leggi standoci
        // davanti, come nei giochi classici. I cartelli "punto" (mappe vecchie)
        // restano calpestabili per non bloccare i percorsi già funzionanti.
        const cartelloRett = (tipo === 'cartello' || tipo === 'cartel') && obj.width > 0 && obj.height > 0;
        // Decorazioni e fontane (deco / warp_speciale): solide, non ci si cammina sopra.
        const decoSolida = (tipo === 'deco' || tipo === 'warp_speciale') && obj.width > 0 && obj.height > 0;
        // Cancello a pulsante (puzzle masso/MN Forza): solido finché TUTTI i
        // pulsanti collegati ("attivato_da"/"collega", lista separata da
        // virgole — es. "p1,p2,p3" per un cancello che serve più massi
        // contemporaneamente) non sono mai stati premuti almeno una volta
        // (stato.flags.pulsante_<id>, permanente una volta attivato). Un solo
        // id senza virgole si comporta come prima (un pulsante = un cancello).
        let cancelloBloccato = false;
        if (tipo === 'cancello_pulsante') {
          const props = {};
          if (obj.properties) obj.properties.forEach(p => { props[p.name] = p.value; });
          const idsPuls = String(props.attivato_da || props.collega || '')
            .split(',').map(s => s.trim()).filter(Boolean);
          const attivo = idsPuls.length > 0 && typeof stato !== 'undefined' && stato.flags &&
            idsPuls.every(id => stato.flags['pulsante_' + id]);
          cancelloBloccato = !attivo;
        }
        // Cancello a medaglie (scorciatoie non lineari, es. Grottaferrata→
        // Percorso 11 verso Rocca di Papa): solido finché non hai TUTTE le
        // medaglie elencate in "richiede" (lista separata da virgole, id
        // PALESTRE — es. "marino,monte-porzio"). Serve a non far incontrare
        // allenatori tarati per il cap di arrivo (qui cap 34) a chi ci passa
        // appena dopo la 1ª palestra sfruttando un percorso alternativo
        // (segnalato da Luca, 1 ott 2026).
        let cancelloMedaglia = false;
        if (tipo === 'cancello_medaglia') {
          const props = {};
          if (obj.properties) obj.properties.forEach(p => { props[p.name] = p.value; });
          const idsMed = String(props.richiede || '')
            .split(',').map(s => s.trim()).filter(Boolean);
          const haTutte = idsMed.length > 0 && typeof stato !== 'undefined' && stato.medaglie &&
            idsMed.every(id => stato.medaglie.includes(id));
          cancelloMedaglia = !haTutte;
        }
        // Cancello a FLAG generico (sess. 6 ott 2026, richiesta esplicita di
        // Luca — Grunt gate di Percorso Monte Po 3): un muro vero, largo
        // quanto il rettangolo disegnato, solido finché la condizione
        // ("condizione"/"richiede", stessa sintassi di verificaCondizione —
        // es. "legaCompletata") non è vera. A differenza di cancello_medaglia
        // (solo liste di medaglie) questo accetta qualsiasi flag/token che
        // verificaCondizione sa già leggere, quindi è riutilizzabile ovunque
        // serva un "muro" condizionato invece di un NPC-gate a 1 casella.
        let cancelloCondizione = false;
        if (tipo === 'cancello_condizione') {
          const props = {};
          if (obj.properties) obj.properties.forEach(p => { props[p.name] = p.value; });
          const cond = props.condizione || props.richiede || '';
          cancelloCondizione = !!cond && !verificaCondizione(cond).ok;
        }
        if (calpestabile || ostacoloMn || cartelloRett || decoSolida || cancelloBloccato || cancelloMedaglia || cancelloCondizione) {
          const val = (ostacoloMn || cartelloRett || decoSolida || cancelloBloccato || cancelloMedaglia || cancelloCondizione) ? 1 : 0;
          if (obj.width > 0 && obj.height > 0) {
            segnaRett(obj, val);
          } else {
            // Non richiediamo obj.point (vedi _controllaEventiCalpestabili):
            // un oggetto 0×0 non marcato "Point" in Tiled va comunque trattato
            // come singola casella, altrimenti una porta/warp del genere
            // potrebbe restare "murata" da un rettangolo di collisione che la
            // ricopre, senza mai essere liberata.
            const tx = Math.floor(obj.x / tw);
            const ty = Math.floor(obj.y / th);
            if (ty >= 0 && ty < h && tx >= 0 && tx < w) grid[ty][tx] = val;
          }
        }
      }
    }
    return grid;
  }

  // Layer "luci" (objectgroup): punti luce (finestre/lampioni), type:"luce" +
  // proprietà colore (es. "#ffd27f"). Si accendono solo di notte (vedi
  // _aggiornaVisibilitaLuci). Nessun rapporto col layer tile "sopra_testa".
  function parseLuci(tmj) {
    const risultato = [];
    const layer = tmj.layers.find(l => l.name === 'luci' && l.type === 'objectgroup');
    if (!layer) return risultato;
    for (const obj of layer.objects || []) {
      const props = {};
      if (obj.properties) obj.properties.forEach(p => { props[p.name] = p.value; });
      if ((props.type || obj.type || '') !== 'luce') continue;
      risultato.push({
        x: obj.x + (obj.width || 0) / 2,
        y: obj.y + (obj.height || 0) / 2,
        colore: props.colore || '#ffd27f',
        raggio: Number(props.raggio) || 44,
      });
    }
    return risultato;
  }

  // Finestre e lampioni riconosciuti dai disegni (dati/luci.js, generato da
  // strumenti/luci/genera_luci.py): valgono per ogni mappa, anche futura, senza
  // mettere oggetti a mano. Aggiunge a luciTile le luci di una mappa.
  // Le caselle della stessa finestra formano un gruppo: si accendono insieme.
  function raccogliLuciTile(tmj, offX, offY) {
    if (typeof LUCI_TILE === 'undefined') return;
    const T = tmj.tilewidth, W = tmj.width;
    const dati = parseTilesets(tmj).filter(ts => LUCI_TILE[ts.name]).map(ts => ({ ...ts, luci: LUCI_TILE[ts.name] }));
    if (!dati.length || T !== 32) return;
    const visti = new Set();
    for (const l of tmj.layers) {
      if (l.type !== 'tilelayer' || !Array.isArray(l.data) || /enigma/i.test(l.name)) continue;
      const gruppi = new Map();
      for (let i = 0; i < l.data.length; i++) {
        const gid = l.data[i] & 0x1fffffff;
        if (!gid) continue;
        const ts = dati.find(t => gid >= t.firstgid && gid < t.nextGid), luce = ts && ts.luci[gid - ts.firstgid];
        if (!luce) continue;
        const c = i % W, r = Math.floor(i / W), [pezzo, tipo, lx, ly, legame] = luce;
        if (visti.has(i + tipo)) continue;          // stesso disegno messo su due livelli
        visti.add(i + tipo);
        let g = ((legame & 1) && gruppi.get(i - 1)) || ((legame & 2) && gruppi.get(i - W));
        if (!g) {
          // numero fisso per finestra (0-1): decide a che ora si spegne
          const n = Math.sin((c + offX) * 12.9898 + (r + offY) * 78.233) * 43758.5453;
          g = { tipo, caso: n - Math.floor(n), celle: [] };
          luciTile.push(g);
        }
        gruppi.set(i, g);
        g.celle.push({ tx: c + offX, ty: r + offY, pezzo, x: (c + offX) * T + lx, y: (r + offY) * T + ly });
      }
    }
  }

  function parseEventi(tmj) {
    const tw = tmj.tilewidth, th = tmj.tileheight;
    const eventi = [];

    const aggiungi = (obj) => {
      const props = {};
      if (obj.properties) obj.properties.forEach(p => { props[p.name] = p.value; });
      // Fallback sul NOME (19 ott 2026, vedi leggiTipo sopra): copre i
      // rettangoli "Acqua_surf" senza proprietà/type nativo nell'Antro di Kyogre.
      let tipo = normTipo(props.type || obj.type || obj.name || '');
      let idEv = props.id || obj.name || '';
      // Il rivale piazzato come "trigger_rivale" è in realtà un TRAINER visibile
      // con linea visiva: lo normalizziamo così usa tutto il sistema trainer
      // (sprite + vista + "!"). L'id sceglie quale rivale (default: rivale_tuscolo).
      if (tipo === 'trigger_rivale') { tipo = 'trainer'; idEv = props.id || 'rivale_tuscolo'; }
      // Un "trigger_leggendario" (con pokemon_id + condizione) è un leggendario su
      // mappa: lo normalizziamo così riusa creazione/sprite/solidità/lotta.
      if (tipo === 'trigger_leggendario') tipo = 'leggendario';
      const ev = {
        id:     idEv,
        nome:   obj.name || '',
        tipo,
        x:      obj.x,
        y:      obj.y,
        w:      obj.width  || 0,
        h:      obj.height || 0,
        point:  !!obj.point,
        props,
        tx:     Math.floor(obj.x / tw),
        ty:     Math.floor(obj.y / th),
      };
      if (ev.w > 0 && ev.h > 0) {
        ev.tx0 = Math.floor(ev.x / tw);
        ev.ty0 = Math.floor(ev.y / th);
        ev.tx1 = Math.floor((ev.x + ev.w - 1) / tw);
        ev.ty1 = Math.floor((ev.y + ev.h - 1) / th);
      }
      eventi.push(ev);
    };

    const evLayer = tmj.layers.find(l => l.name === 'eventi' && l.type === 'objectgroup');
    if (evLayer) for (const obj of evLayer.objects) aggiungi(obj);

    // Gli ostacoli MN (trigger_taglio/surf/…) a volte vengono messi nel layer
    // "collisioni" invece che in "eventi": raccogliamoli lo stesso così funzionano.
    const collLayer = tmj.layers.find(l => l.name === 'collisioni' && l.type === 'objectgroup');
    if (collLayer) for (const obj of collLayer.objects) {
      const props = {};
      if (obj.properties) obj.properties.forEach(p => { props[p.name] = p.value; });
      const tp = normTipo(props.type || obj.type || obj.name || '');
      if (isMnTrigger(tp)) aggiungi(obj);
    }

    return eventi;
  }

  // Insieme "tx,ty" di tutte le caselle coperte da ostacoli trigger_surf sulla
  // mappa: definisce l'intero "specchio d'acqua" da Surf, a prescindere da
  // quante caselle separate siano state disegnate per seguire il contorno.
  // SOLO i rettangoli trigger_surf: un ostacolo (masso/albero) nel layer
  // "collisioni" resta sempre un ostacolo, anche se è in mezzo al lago — il
  // giocatore in Surf lo aggira, non ci passa sopra. Questa funzione serve
  // solo a far continuare Surf senza dover ripremere [A] su ogni casella
  // d'acqua adiacente, non a "sciogliere" collisioni.
  function _buildSurfTiles(tmj, eventi) {
    const set = new Set();
    for (const ev of eventi) {
      if (ev.tipo !== 'trigger_surf') continue;
      if (ev.w > 0 && ev.h > 0) {
        for (let r = ev.ty0; r <= ev.ty1; r++)
          for (let c = ev.tx0; c <= ev.tx1; c++) set.add(c + ',' + r);
      } else {
        set.add(ev.tx + ',' + ev.ty);
      }
    }
    for (const rc of _buildSeaAutoSurfTiles(tmj)) set.add(rc);
    return set;
  }

  // Specchi d'acqua "per grafica" nell'Antro di Kyogre (richiesta Luca, 18
  // ott 2026: "ogni tile preso da tileset sea diventa una zona surf"). Ogni
  // mappa antro_kyogre_N ha il proprio tileset INCORPORATO (ritagliato dalla
  // mappa pret originale, niente file condiviso "Sea.tsj" da riconoscere per
  // nome): gli id locali dei tile acqua sono stati individuati analizzando
  // pixel per pixel ciascun tileset (dominante blu) — stessa idea di
  // _buildErbaAltaTiles/_buildIceTiles, riconosciuto dal tile grafico senza
  // dover disegnare un rettangolo trigger_surf a mano su ogni cella.
  // antro_kyogre_1/2/3/4/8 e il resto del gioco non hanno acqua in questi
  // tileset: nessun impatto altrove.
  const TILE_ACQUA_PER_TILESET = {
    antro_kyogre_5_tileset:        [24, 26, 28, 32, 34, 36, 44, 62, 64],
    antro_kyogre_6_tileset:        [22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 66, 68, 70, 72, 74, 78],
    antro_kyogre_7_tileset:        [20, 26, 28, 30, 34, 36, 38, 40, 42, 44, 46, 48, 50, 58, 76],
    antro_kyogre_9_tileset:        [60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 88],
    antro_kyogre_entrance_tileset: [42, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 76, 78, 86, 88, 90],
  };
  function _buildSeaAutoSurfTiles(tmj) {
    const set = new Set();
    const w = tmj.width, h = tmj.height;
    for (const t of (tmj.tilesets || [])) {
      const idsAcqua = TILE_ACQUA_PER_TILESET[t.name];
      if (!idsAcqua) continue;
      const gidAcqua = idsAcqua.map(id => t.firstgid + id);
      for (const layer of tmj.layers) {
        if (layer.type !== 'tilelayer' || !layer.data) continue;
        for (let ty = 0; ty < h; ty++) {
          for (let tx = 0; tx < w; tx++) {
            if (gidAcqua.includes(layer.data[ty * w + tx])) set.add(tx + ',' + ty);
          }
        }
      }
    }
    return set;
  }

  // Tile ID locale (nel tileset) della Poké Ball disegnata a terra sopra un
  // oggetto raccoglibile: sparisce quando l'oggetto viene raccolto (vedi
  // _nascondiTilePokeball). Non è mai un tile di terreno legittimo.
  const TILE_ID_POKEBALL = 948;
  // Altri tile "a terra, raccoglibile come una Poké Ball" oltre al solito
  // 948 (sess. 14 ott 2026, richiesta esplicita di Luca — Pietra Zaffiro
  // del Rifugio di Marino): tile locale 68 del tileset Caves. Controllato
  // SOLO alla cella esatta dell'oggetto 'oggetto' corrispondente (mai in
  // giro per la mappa), quindi non rischia di confondersi con un 68
  // qualunque di un altro tileset usato altrove per tutt'altro.
  const TILE_ID_POKEBALL_EXTRA = [948, 68];

  // Insieme "tx,ty" di tutte le caselle il cui tile GROUND/DECO è "erba alta"
  // per GRAFICA (non per rettangolo disegnato a mano): verificato che, in
  // tutte le mappe che già hanno zone erba_alta funzionanti, il tile usato è
  // sempre l'id locale 6 dei tileset "outside.tsx"/"Outside_pallet.tsx" (7ª
  // colonna dello spritesheet, il cespuglio scuro). INCREMENTA il sistema a
  // rettangoli esistente, non lo sostituisce: _getTileType usa prima le zone
  // disegnate a mano (che possono avere probabilità/id specifici), e ricade
  // su questo solo per le caselle non coperte da nessun rettangolo.
  // Tileset INCORPORATI (estratti da pret, niente outside.tsx condiviso)
  // che hanno comunque un tile "erba vera" riconoscibile per grafica — stesso
  // principio di TILE_ACQUA_PER_TILESET qui sotto. Lugia Ruin Valley (24 ott
  // 2026, richiesta esplicita di Luca): tile locale 20 del suo tileset.
  const TILE_ERBA_PER_TILESET = {
    lugia_ruinvalley_tileset: [20],
  };
  function _buildErbaAltaTiles(tmj) {
    const set = new Set();
    const gidErba = [];
    for (const t of (tmj.tilesets || [])) {
      const src = String(t.source || '').toLowerCase().replace(/\\/g, '/');
      if (src.endsWith('outside.tsx') || src.endsWith('outside_pallet.tsx')) {
        gidErba.push(t.firstgid + 6);
      }
      // Tileset "outside" INCORPORATO nella mappa (senza file .tsx esterno):
      // stessa disposizione di outside.tsx, erba alta = tile locale 6. Capita
      // solo su Percorso 9 (30 ott 2026, segnalato da Luca: "gli incontri
      // sono rari"): lì l'erba è nel tileset incorporato, quindi nessuna
      // casella risultava erba alta e gli incontri scattavano solo nel
      // piccolo rettangolo disegnato a mano (circa 3x6 caselle).
      else if (!t.source && /^outside(_pallet)?$/i.test(String(t.name || ''))) {
        gidErba.push(t.firstgid + 6);
      }
      const extra = TILE_ERBA_PER_TILESET[t.name];
      if (extra) for (const localId of extra) gidErba.push(t.firstgid + localId);
    }
    if (gidErba.length === 0) return set;
    const w = tmj.width, h = tmj.height;
    for (const layer of tmj.layers) {
      if (layer.type !== 'tilelayer' || !layer.data) continue;
      for (let ty = 0; ty < h; ty++) {
        for (let tx = 0; tx < w; tx++) {
          const gid = layer.data[ty * w + tx];
          if (gid && gidErba.includes(gid)) set.add(tx + ',' + ty);
        }
      }
    }
    return set;
  }

  // Set "tx,ty" delle caselle di GHIACCIO scivoloso (Caves.tsj, tile locale
  // 944, Monte Cavo — sessione 8 agosto). Stesso principio di
  // _buildErbaAltaTiles: riconosciuto dal tile grafico, nessun rettangolo a
  // mano necessario. Usato in _sposta per far scivolare il giocatore.
  // Lugia Icefall Cave B1F (24 ott 2026, richiesta esplicita di Luca): tile
  // locale 22 del suo tileset incorporato, stessa dinamica di scivolata del
  // ghiaccio di Monte Cavo — stesso principio di TILE_ERBA_PER_TILESET sopra.
  const TILE_GHIACCIO_PER_TILESET = {
    lugia_icefallcave_b1f_tileset: [22],
  };
  function _buildIceTiles(tmj) {
    const set = new Set();
    const gidGhiaccio = [];
    for (const t of (tmj.tilesets || [])) {
      const src = String(t.source || '').toLowerCase().replace(/\\/g, '/');
      if (src.endsWith('caves.tsj')) gidGhiaccio.push(t.firstgid + 944);
      const extra = TILE_GHIACCIO_PER_TILESET[t.name];
      if (extra) for (const localId of extra) gidGhiaccio.push(t.firstgid + localId);
    }
    if (gidGhiaccio.length === 0) return set;
    const w = tmj.width, h = tmj.height;
    for (const layer of tmj.layers) {
      if (layer.type !== 'tilelayer' || !layer.data) continue;
      for (let ty = 0; ty < h; ty++) {
        for (let tx = 0; tx < w; tx++) {
          const gid = layer.data[ty * w + tx];
          if (gid && gidGhiaccio.includes(gid)) set.add(tx + ',' + ty);
        }
      }
    }
    return set;
  }

  // Set "tx,ty" delle caselle con un "bordo nord" (Caves.tsj, tile locale
  // 482 — Grotta del Vulcano, sess. 7 set 2026): stesso principio di
  // _buildIceTiles, riconosciuto dal tile grafico. Usato in _sposta per
  // bloccare l'attraversamento del lato nord della casella (in entrambe le
  // direzioni), pur restando calpestabile per il resto.
  function _buildMuroNordTiles(tmj) {
    const set = new Set();
    const gidMuroNord = [];
    for (const t of (tmj.tilesets || [])) {
      const src = String(t.source || '').toLowerCase().replace(/\\/g, '/');
      if (src.endsWith('caves.tsj')) gidMuroNord.push(t.firstgid + 482);
    }
    if (gidMuroNord.length === 0) return set;
    const w = tmj.width, h = tmj.height;
    for (const layer of tmj.layers) {
      if (layer.type !== 'tilelayer' || !layer.data) continue;
      for (let ty = 0; ty < h; ty++) {
        for (let tx = 0; tx < w; tx++) {
          const gid = layer.data[ty * w + tx];
          if (gid && gidMuroNord.includes(gid)) set.add(tx + ',' + ty);
        }
      }
    }
    return set;
  }

  // Direzione cardinale → vettore (dx,dy), in italiano com'è scritto nel
  // nome degli oggetti "collisione speciale" piazzati a mano da Luca.
  const DIR_IT_VETTORE = { nord: { dx: 0, dy: -1 }, sud: { dx: 0, dy: 1 }, est: { dx: 1, dy: 0 }, ovest: { dx: -1, dy: 0 } };

  // Costruisce l'elenco delle zone "collisione_direzionale" (Antro Kyogre):
  // legge il TESTO del nome dell'oggetto, es. "collisione speciale, si passa
  // da nord verso sud ma da sud verso nord è una collisione!" — l'ULTIMA
  // coppia "da X verso Y" (quella dopo il "ma...") è la direzione BLOCCATA:
  // il vettore di movimento del giocatore corrispondente a "verso Y" non può
  // attraversare il rettangolo. Riusabile da qualunque mappa futura con lo
  // stesso tipo di oggetto, non solo Antro Kyogre.
  function _buildCollisioniDirezionali(eventi) {
    const zone = [];
    for (const ev of eventi) {
      if (ev.tipo !== 'collisione_direzionale') continue;
      if (!(ev.w > 0 && ev.h > 0)) continue;
      const coppie = [...String(ev.nome).matchAll(/da\s+(nord|sud|est|ovest)\s+verso\s+(nord|sud|est|ovest)/gi)];
      if (coppie.length === 0) continue;
      const ultima = coppie[coppie.length - 1];
      const dirBloccata = DIR_IT_VETTORE[ultima[2].toLowerCase()];
      if (!dirBloccata) continue;
      zone.push({ tx0: ev.tx0, ty0: ev.ty0, tx1: ev.tx1, ty1: ev.ty1, dx: dirBloccata.dx, dy: dirBloccata.dy });
    }
    return zone;
  }

  // L'"id" di incontro condiviso da tutte le zone erba_alta disegnate a mano
  // su questa mappa (verificato: ogni mappa ne usa uno solo, es. tutti i
  // rettangoli di percorso_2 hanno id "incontri percorso 2"). Usato per dare
  // un id anche alle caselle erba-per-grafica non coperte da un rettangolo.
  // Se la mappa non ha ALCUNA zona erba_alta disegnata, resta null: niente
  // incontro automatico "indovinato" — va aggiunta almeno una zona con id.
  function _erbaAltaIdMappa(eventi) {
    for (const ev of eventi) {
      if (ev.tipo === 'erba_alta') return ev.id || (ev.props && ev.props.id) || null;
    }
    return null;
  }

  /* ══════════════════════════════════════════════════════════
     RISOLUZIONE DESTINAZIONI (nome mappa → chiave registro MAPPE)
     Le mappe usano stringhe libere e disordinate per "destinazione"
     (es. "pokemon-castelli- Percorso 1b", "Percorso 1", "Frascati").
     Normalizziamo e cerchiamo la corrispondenza migliore.
     ══════════════════════════════════════════════════════════ */

  function normTxt(s) {
    return String(s || '').toLowerCase()
      .replace(/pokemon[-\s]*castelli/g, '')   // toglie il prefisso del nome file
      .replace(/[^a-z0-9]/g, '');               // tiene solo lettere/numeri
  }

  // Normalizza dialogo_prima/dialogo_dopo per mostraDialogo: quasi tutti gli
  // allenatori hanno una sola battuta (stringa), ma alcuni (es. Superquattro,
  // 22 ott 2026, richiesta esplicita di Luca "dialoghi più ampi ed epici")
  // ne hanno 2-3 in sequenza — in quel caso il dato è già un array di
  // stringhe, da passare a mostraDialogo TALE E QUALE (non va richiuso in un
  // array che lo conterrebbe come unico elemento, altrimenti risulterebbe
  // "[object Object]" sullo schermo).
  function righeDialogo(v, fallback) {
    // {nome} sostituito col nome del giocatore (25 ott 2026, richiesta
    // esplicita di Luca per il Campione) — stessa sintassi già usata in
    // dati/cutscene.js, qui estesa anche ai dialoghi_prima/dopo statici dei
    // trainer "normali" (non cutscene), così resta riusabile da chiunque.
    const sostNome = (s) => String(s).replace(/\{nome\}/g,
      (typeof stato !== 'undefined' && stato.nomeGiocatore) || 'Allenatore');
    if (Array.isArray(v) && v.length) return v.map(sostNome);
    if (typeof v === 'string' && v) return [sostNome(v)];
    return fallback ? [fallback] : [];
  }

  // Nome "umano" della mappa ricavato dal nome file (per i confronti)
  function nomeMappaDaFile(file) {
    const base = String(file || '').replace(/\\/g, '/').split('/').pop()
      .replace(/\.tmj$/i, '');
    return normTxt(base);
  }

  // Trasforma una chiave/parola tipo "borgata_tuscolana" in "Borgata Tuscolana"
  // (usata per il popup nome-mappa quando non c'è un nome già pronto).
  function _prettifyChiave(s) {
    return String(s || '').replace(/_/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase())
      // "1f"/"2f a" (piani dei dungeon) → "1F"/"2F A": la lettera del piano
      // non è su un confine di parola per \b\w (segue subito una cifra).
      .replace(/(\d)([a-z])\b/g, (_, d, l) => d + l.toUpperCase());
  }

  // Nome da mostrare nel popup in alto a sinistra al cambio mappa (Fase
  // estetica, sessione 8 agosto): usa il nome "città" già noto (MAPPA_COMUNE)
  // quando c'è, altrimenti ripulisce la chiave del registro MAPPE — mai il
  // nome del file grezzo (es. "pokemon-castelli-Borgata_Tuscolana.tmj" → solo
  // "Borgata Tuscolana").
  function nomeVisualizzatoMappa(chiave) {
    if (MAPPA_COMUNE[chiave]) return MAPPA_COMUNE[chiave];
    if (chiave.startsWith('pokecenter')) {
      // La chiave del Centro Pokémon di Borgata Tuscolana è il generico
      // 'pokecenter' (senza suffisso città) — senza questo caso speciale
      // mostrava solo "Centro Pokémon" senza nome (bug segnalato da Luca,
      // 9 ott 2026, insieme al Centro di Frascati che si chiamava Colonna).
      const resto = chiave === 'pokecenter' ? 'Borgata Tuscolana' : chiave.replace(/^pokecenter_?/, '');
      return 'Centro Pokémon' + (resto ? ' ' + _prettifyChiave(resto) : '');
    }
    if (chiave.startsWith('mart_')) {
      const resto = chiave.replace(/^mart_/, '');
      return 'Mercato ' + _prettifyChiave(resto);
    }
    if (chiave.startsWith('palestra_')) {
      const resto = chiave.replace(/^palestra_/, '').replace(/_interno$/, '');
      return 'Palestra ' + _prettifyChiave(resto);
    }
    return _prettifyChiave(chiave);
  }

  // Se più chiavi di MAPPE riusano lo stesso file (interni condivisi fra
  // città: Market/Pokémon Center di Colonna/Grottaferrata/Marino/Castel
  // Gandolfo spesso riusano il file di Frascati) e quindi "pareggiano" nel
  // nome ricavato dal file, questa funzione scioglie il pareggio guardando
  // quale candidato ha il nome-città (ricavato dalla CHIAVE, non dal file)
  // presente nel testo originale del warp. Bug trovato 9 ott 2026: il
  // Pokémon Center di Frascati si "chiamava" Colonna perché pokecenter_colonna
  // (dichiarata PRIMA nel registro) e pokecenter_frascati puntano allo stesso
  // file — Object.entries tornava sempre la prima, sempre Colonna.
  function _scegliTraCandidatiMappa(lista, nd) {
    if (lista.length <= 1) return lista[0] || null;
    const conCittaGiusta = lista.find(chiave => {
      const citta = chiave.replace(/^(pokecenter|mart|palestra|interno_palestra)_?/, '').replace(/_interno$/, '');
      return citta && nd.includes(normTxt(citta));
    });
    return conCittaGiusta || lista[0];
  }

  // Restituisce la chiave del registro MAPPE che corrisponde a "dest"
  function risolviMappa(dest) {
    if (!dest) return null;
    const nd = normTxt(dest);
    // 1) corrispondenza esatta con la chiave
    if (MAPPE[dest]) return dest;
    for (const chiave of Object.keys(MAPPE)) {
      if (normTxt(chiave) === nd) return chiave;
    }
    // 2) corrispondenza esatta col nome ricavato dal file (possono essere
    // PIÙ chiavi, se riusano lo stesso file — vedi _scegliTraCandidatiMappa)
    const esatti = [];
    for (const [chiave, def] of Object.entries(MAPPE)) {
      if (nomeMappaDaFile(def.file) === nd) esatti.push(chiave);
    }
    if (esatti.length) return _scegliTraCandidatiMappa(esatti, nd);
    // 3) corrispondenza per inclusione (più permissiva, ultima spiaggia)
    const perInclusione = [];
    for (const [chiave, def] of Object.entries(MAPPE)) {
      const nf = nomeMappaDaFile(def.file);
      if (nf && nd && (nf.includes(nd) || nd.includes(nf))) perInclusione.push(chiave);
    }
    if (perInclusione.length) return _scegliTraCandidatiMappa(perInclusione, nd);
    return null;
  }

  // ── File delle mappe (31 dic 2026) ──
  // Le ultime mappe lette restano in memoria: rientrare in un posto non le
  // riscarica. Online si usa la normale memoria del browser (GitHub Pages: al
  // massimo 10 minuti, poi il browser controlla da sé se il file è cambiato);
  // in locale mai, così Luca vede subito quello che salva in Tiled.
  const IN_LOCALE = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);
  const MAPPE_IN_MEMORIA = 40;
  const mappeLette = new Map();   // file → Promise del .tmj, la meno usata per prima
  function leggiMappa(chiave) {
    const file = MAPPE[chiave].file;
    let p = mappeLette.get(file);
    if (!p) {
      // 'no-cache': chiede sempre al sito se la mappa è cambiata (se non lo è, non la riscarica).
      p = fetch(file, { cache: IN_LOCALE ? 'no-store' : 'no-cache' }).then(r => {
        if (!r.ok) throw new Error(file + ': ' + r.status);
        return r.json();
      }).then(tmj => registraTilesetIgnoti(tmj, file));
      p.catch(() => mappeLette.delete(file));
    }
    mappeLette.delete(file); mappeLette.set(file, p);
    if (mappeLette.size > MAPPE_IN_MEMORIA) mappeLette.delete(mappeLette.keys().next().value);
    return p;
  }
  // RETE DI SICUREZZA (1 gen 2027, la fontana di Marino "spariva"): se una mappa usa
  // un tileset che questo programma non conosce (gioco rimasto aperto durante un
  // aggiornamento, o tileset non registrato qui), lo si carica lo stesso dal suo
  // .tsj. Si vede fermo: per le animazioni serve comunque registrarlo.
  async function registraTilesetIgnoti(tmj, file) {
    const gid = new Set();
    for (const l of tmj.layers) if (Array.isArray(l.data)) for (const v of l.data) gid.add(v & 0x1fffffff);
    await Promise.all(tmj.tilesets.map(async (ts, i) => {
      const nome = ts.source ? nomeTs(ts.source) : ts.name;
      if (TILESET_META[nome] || (ts.source && !/\.tsj$/i.test(ts.source))) return;
      const fine = i + 1 < tmj.tilesets.length ? tmj.tilesets[i + 1].firstgid : Infinity;
      if (![...gid].some(g => g >= ts.firstgid && g < fine)) return;   // elencato ma mai usato
      try {
        const base = new URL(ts.source || file, ts.source ? new URL(file, document.baseURI) : document.baseURI);
        const d = ts.source ? await fetch(base).then(r => r.json()) : ts;
        if (TILESET_META[nome] || !d.image) return;
        TILESET_META[nome] = { keyBase: 'ts-auto-' + nome, src: new URL(d.image, base).href, split: true,
                               splitTiles: SPLIT_ROW * d.columns, tw: d.tilewidth, th: d.tileheight, cols: d.columns };
        console.warn('[TMJ] Tileset non registrato, caricato al volo:', nome);
      } catch (e) { /* resta l'avviso "Tileset sconosciuto" */ }
    }));
    return tmj;
  }
  // Una mappa che fa parte di un cluster porta con sé tutte le sue compagne.
  function mappeDaCaricare(chiave) {
    const c = trovaCluster(chiave);
    return c ? Object.keys(CLUSTERS[c].mappe) : [chiave];
  }

  // Restituisce il nome del cluster (CLUSTERS[...]) a cui appartiene una chiave
  // del registro MAPPE, o null se la mappa è "singola" (non fa parte di nessun
  // file .world convertito da strumenti/genera_clusters.py in js/clusters.js).
  function trovaCluster(chiaveMappa) {
    if (typeof CLUSTERS === 'undefined') return null;
    for (const nomeCluster of Object.keys(CLUSTERS)) {
      if (CLUSTERS[nomeCluster].mappe[chiaveMappa]) return nomeCluster;
    }
    return null;
  }

  /* ══════════════════════════════════════════════════════════
     WORLD TILED (.world) — LEGACY, transizione a fade sui bordi.
     Superato dal sistema CLUSTERS (js/clusters.js, vedi trovaCluster
     sopra): i .world elencati qui vengono ora caricati come mappe
     continue senza fade da _caricaCluster. Questo fallback resta
     attivo SOLO per eventuali .world futuri non ancora convertiti in
     cluster (WORLD_FILES vuoto = nessuno, oggi); _gestisciUscitaBordo
     lo salta comunque quando clusterAttivo è impostato.
     ══════════════════════════════════════════════════════════ */

  const worldRectsPromises = {};

  function caricaWorldRects(worldFile) {
    if (!worldRectsPromises[worldFile]) {
      worldRectsPromises[worldFile] = fetch(worldFile)
        .then(r => r.json())
        .then(data => {
          const rects = {};
          for (const m of (data.maps || [])) {
            const base = String(m.fileName || '').replace(/\\/g, '/').split('/').pop()
              .replace(/\.(tmx|tmj)$/i, '');
            rects[normTxt(base)] = { x: m.x, y: m.y, width: m.width, height: m.height, fileName: m.fileName };
          }
          return rects;
        })
        .catch(err => { console.error('[Map] Errore caricamento world', worldFile, err); return {}; });
    }
    return worldRectsPromises[worldFile];
  }

  // Elenco dei file .world gestiti col fallback LEGACY (fade ai bordi).
  // Tutti i .world esistenti sono ora cluster (js/clusters.js): resta vuoto
  // finché non se ne aggiungono di nuovi non ancora convertiti.
  const WORLD_FILES = [];

  /* ══════════════════════════════════════════════════════════
     STATO INTERNO
     ══════════════════════════════════════════════════════════ */

  let phaserGame    = null;
  let scena         = null;
  let playerSprite  = null;
  let mountSurfSprite = null;  // PROBLEMA 4b: "base_surf" sotto il personaggio mentre surfa
  let playerTrack   = null;
  let posTile       = { tx: 0, ty: 0 };
  let posLatLon     = { lat: 41.8420, lon: 12.6150 };
  let spawnGuard    = null;   // casella di spawn: i warp lì non scattano finché non ti sposti
  let onPassoCb     = null;
  let bloccato      = false;
  let velocita      = 1;   // ⏩ booster: NON tocca più il movimento (solo dialoghi/battaglie, lette altrove da stato.velocita), tenuta solo per compatibilità di impostaVelocita()
  let facciata      = 'down';

  // Durata FISSA di un passo (ms): stessa costante usata dal gate tastiera, dal
  // tween di movimento e dal ripetitore del D-pad touch, così i tre restano
  // sempre sincronizzati (prima divergevano leggermente col booster ⏩, causando
  // scatti). Il booster velocità non deve influenzare il movimento sulla mappa.
  // Valori IDENTICI a Essentials FRLG reale (Game_Character.rb#move_speed=,
  // letto da strumenti/scripts_estratti/0044_Game_Character.rb):
  //   move_speed 3 (camminata) → move_time 0.25s  → 250ms
  //   move_speed 4 (corsa)     → move_time 0.125s → 125ms (esattamente la metà)
  //   move_speed 5 (bici)      → move_time 0.1s   → 100ms
  // Una sessione precedente li aveva scalati a sensazione (125/75/50, con
  // rapporti diversi dall'originale) perché "la corsa sembrava uguale alla
  // camminata" — richiesta esplicita di Luca (sess. 5 set): fedeltà 1:1 con
  // Essentials prima di tutto, niente più tarature a orecchio.
  const DURATA_PASSO_MS       = 250;  // camminata normale
  const DURATA_PASSO_CORSA_MS = 125;  // tasto Corsa (Shift) tenuto premuto
  const DURATA_PASSO_BICI_MS  = 100;  // Bicicletta indossata

  // Genere → texture per ogni "modalità" del personaggio.
  const SPRITE_PLAYER = {
    boy:  { normale: 'player-red',      run: 'player-red-run',  bike: 'player-red-bike',  surf: 'player-red-surf',  fish: 'player-red-fish',  sub: 'player-red-sub' },
    girl: { normale: 'player-girl-red', run: 'player-girl-run', bike: 'player-girl-bike', surf: 'player-girl-surf', fish: 'player-girl-fish', sub: 'player-girl-sub' },
  };

  let genereGiocatore = 'boy';  // impostato da stato.genere al primo caricamento
  let corsaAttiva      = false; // tasto Corsa tenuto premuto
  let corsaTouchAttiva = false; // pulsante [B] a schermo tenuto premuto (solo mobile)
  let biciAttiva       = false; // Bicicletta indossata (si toglie da sola in Surf)
  let subAttivo        = false; // 19 ott 2026: dentro una mappa "sott'acqua" (Antro di Kyogre)
  let pescaInCorso     = false; // lenza in acqua (vedi _pesca)

  // Follower — il primo Pokémon della squadra cammina dietro al giocatore,
  // fuori dal Box (sess. 8 set 2026, richiesta esplicita di Luca — un
  // tentativo precedente era stato tolto perché "non funziona", causa mai
  // isolata: questa è una riscrittura da zero, non un ripristino del
  // vecchio codice). Sempre visibile TRANNE in Bicicletta e mentre si
  // Surfa (troppo veloce/incoerente da seguire a piedi). Sprite: pacchetto
  // "Generation 8 Pack" (Luca, sess. 8 set 2026) in sprites/follower/,
  // fogli 4×4 di dimensione VARIABILE secondo la specie (256×256 per la
  // maggior parte, 512×512 per i Pokémon enormi come Wailord/Groudon) —
  // per questo _caricaTexFollower calcola la dimensione del frame dalla
  // texture reale invece di usare una costante fissa come per gli NPC.
  let followerSprite  = null;
  let followerPos      = { tx: 0, ty: 0, dir: 'sud' };
  let followerSpecieId = null;   // id squadra[0] già caricato, per non ricaricare la texture ad ogni passo
  // Override "alleato" (Osservatorio CoTrAL, sess. 15 set 2026): quando
  // valorizzato, il follower mostra QUESTO sprite trainer (es. Camilla) al
  // posto del Pokémon in testa alla squadra — "Camilla ti segue al posto
  // del pokemon", richiesta esplicita di Luca. null = comportamento normale.
  let followerAlleatoTexKey = null;

  // Girati-prima-di-camminare (Game_Player#update_command_new, Essentials
  // reale): la prima pressione di una direzione DIVERSA da quella tenuta
  // prima gira solo il personaggio sul posto, senza muoverlo; il passo vero
  // scatta solo se la direzione resta premuta per ALMENO 75ms, oppure se il
  // personaggio sta già camminando (in quel caso si può cambiare direzione
  // "al volo" mentre si cammina, senza il ritardo). Prima il nostro motore
  // muoveva subito a ogni pressione, un dettaglio che nei giochi Pokémon
  // veri si sente moltissimo (richiesta esplicita di Luca, sess. 5 set).
  let ultimaDirezionePremuta = null;
  let ultimaDirezioneDall    = 0;
  const SOGLIA_GIRA_PRIMA_MS = 75;
  // Vero per tutta la durata del tween di un passo: finché è true, update() NON
  // deve forzare l'anim "idle" anche se in quel frame nessun tasto risulta premuto
  // (rilascio del tasto a metà passo) — altrimenti l'animazione "cammina" viene
  // interrotta e riavviata da zero ad ogni casella, con l'effetto a scatti
  // segnalato dall'utente (sess. 10 agosto: "sembra che rimetta le braccia a
  // posto ogni casella"). Così il ciclo del passo prosegue naturale finché il
  // passo fisico non è davvero concluso.
  let giocatoreInMovimento = false;

  // Dopo un warp/cambio mappa il giocatore deve FERMARSI e ripremere una
  // direzione per ripartire, anche se tiene premuto lo stesso tasto con cui
  // è entrato nel warp — altrimenti "eredita" il movimento e continua a
  // camminare da solo sulla mappa nuova (richiesta esplicita di Luca,
  // sess. 17 set 2026). Impostato a true da caricaMappa() a ogni cambio
  // mappa reale; l'update() blocca il movimento finché non vede TUTTI i
  // tasti direzionali rilasciati almeno una volta.
  let attesaRilascioDirezione = false;

  let mappaCorrente    = null;
  let mappaInfo        = null;
  let mappaStack       = [];

  // ── Cluster (mappe continue, .world) ──
  // Quando la mappa corrente appartiene a un CLUSTERS[...], si carica l'intero
  // cluster come una "mappa virtuale" unica: mapW/mapH diventano il bounding box
  // del cluster, collGrid/eventiMappa sono la fusione di tutte le mappe membro
  // (shiftate sull'origine del cluster). Così tutto il codice di movimento,
  // collisioni, camera e spawn funziona invariato, sia in modalità cluster che
  // in modalità mappa singola (clusterAttivo = null).
  let clusterAttivo    = null;   // nome cluster attivo, o null
  let clusterOriginX   = 0;      // origine (tile, coord. .world) sottratta a tutte le mappe membro
  let clusterOriginY   = 0;
  let clusterBoxes     = {};     // chiave mappa → { offsetX, offsetY, w, h } GIÀ shiftate sull'origine

  let collGrid         = null;   // collisione VERA, immutabile dopo il caricamento (mai scritta da Surf)
  let eventiMappa      = [];
  const TINTA_NOTTE    = 0x4458a0;   // blu con cui la notte moltiplica i colori
  let luciTile         = [];    // finestre e lampioni riconosciuti dai tileset (raccogliLuciTile)
  let luciMappa        = [];    // oggetti type:luce del layer "luci" (finestre/lampioni), coord. pixel
  let acquaSurf        = null;   // Set "tx,ty": celle dei rettangoli trigger_surf, + (18 ott 2026) i tile "acqua" rilevati per grafica nell'Antro di Kyogre (vedi _buildSeaAutoSurfTiles)
  let surfAttivo       = false;  // stato del player: sta surfando sì/no (non è una proprietà delle celle)
  // PROBLEMA 4a (salvataggio Surf): flag "una tantum", letto e consumato solo
  // dal PRIMO caricamento mappa dopo l'avvio (ripresa da salvataggio) — mai
  // dai warp/porte normali, che devono sempre far ripartire "a terra" come
  // prima. Impostato in create() da stato.mappaSalvata.surfando.
  let stavaSurfando    = false;
  let erbaAltaAuto     = null;   // Set "tx,ty": caselle erba alta riconosciute dal TILE (non da rettangolo)
  // Set delle chiavi-mappa (membro del cluster, o mappaCorrente se singola)
  // che hanno DAVVERO almeno un tile d'erba vera di outside.tsx/outside_pallet.tsx
  // da qualche parte sulla mappa (non basta includere il tileset: molte mappe
  // outdoor lo includono solo per decorazioni, es. Via Vittoria/Monte Cavo/
  // Percorso Monte Po, senza un solo cespuglio vero — bug corretto 24 ott
  // 2026, prima si guardava solo "usa il tileset outside", non "ha tile
  // d'erba vera"). Su una mappa SENZA nessun tile d'erba vera i rettangoli
  // 'erba_alta' restano "pieni" (ogni casella calpestabile del rettangolo è
  // zona incontri) — esattamente come già succede su Zona Safari/interni,
  // che non includono affatto outside.tsx. Vedi _getTileType sotto.
  let mappeConErbaRilevabile = null;
  let erbaAltaIdPerMappa = {};   // chiave mappa membro → id incontri da usare per le sue caselle erbaAltaAuto
  let ghiaccioTiles    = null;   // Set "tx,ty": caselle di ghiaccio scivoloso (Caves.tsj, tile locale 944)
  let scivolandoGhiaccio = false; // true mentre è in corso uno scivolamento automatico: blocca l'input manuale
  // Set "tx,ty": caselle con un "bordo nord" (Caves.tsj, tile locale 482 —
  // Grotta del Vulcano, sess. 7 set 2026): calpestabili normalmente, ma non
  // si può attraversare il LATO NORD della casella in nessuna delle due
  // direzioni (né salendo da sud, né scendendo da nord). Vedi
  // _buildMuroNordTiles/_sposta.
  let muroNordTiles    = null;
  // Zone "collisione_direzionale" (Antro Kyogre, 14 ott 2026): rettangoli
  // Tiled con nome parlante "collisione speciale, si passa da X verso Y ma
  // da Y verso X è una collisione!" — un dislivello/corrente a senso unico,
  // come i dirupi di Essentials. Si cammina liberamente nella direzione
  // libera; muoversi nella direzione opposta DENTRO quel rettangolo è
  // bloccato come un muro. Vedi _buildCollisioniDirezionali/_sposta.
  let collisioniDirezionali = [];
  let mapW = 0, mapH = 0, tileSize = 32;
  let layerObjects     = [];
  let sfondoObjects    = [];   // bosco e fondo nero sotto le mappe: NON sono layer di tile, mai metterli in layerObjects
  let tilePokeballNascosti = {};   // 'tx,ty' -> {layer, index}: serve a rimetterli (oggetti a comparsa)
  // Animazione acqua (tileset "Sea", autotile a 8 fotogrammi): ogni cella
  // registrata viene fatta scorrere tra i fotogrammi disegnati nel PNG,
  // bordi/angoli inclusi (vedi _animaAcqua). Formula fotogramma → id locale:
  // dato un tile piazzato con riga R e posizione-nel-blocco P (0/1/2),
  // il gid del fotogramma F è: R*24 + F*3 + P (24 colonne, blocchi da 3).
  let acquaAnimTiles   = [];
  let acquaFrame       = 0;
  // Disegni grandi animati a più caselle (oggi la fontana del vino): nome del
  // tileset → caselle di un fotogramma e quanti fotogrammi. Girano più svelti
  // dell'acqua (vedi _animaGrandi).
  const GRANDI_ANIMATI = {
    'fontana_vino': { caselle: 30, fotogrammi: 8 },
    'girarrosto':   { caselle: 20, fotogrammi: 8 },
    'arco_sagra':   { caselle: 54, fotogrammi: 8 },
    'luminarie':    { caselle: 18, fotogrammi: 8 },
  };
  let grandiAnimTiles  = [];
  let grandiFrame      = 0;
  // Tileset delle cascate (Percorso 5): 4 fotogrammi in fila, nessuna variante
  // di forma (vedi _registraCascataAnimata).
  const CASCATA_TILESETS = ['Waterfall', 'Waterfall crest', 'Waterfall bottom', 'Waterfalllava', 'Waterfall bottomLava', 'Waterfall crestLava'];
  // Tileset dei fiori animati: come le cascate, 8 fotogrammi in fila senza
  // varianti di forma (vedi _registraFioriAnimati). fiori_rossi_animati_v2
  // sostituisce il vecchio fiore statico (id 956 di outside.tsx); gli altri
  // colori sono usati a Genzano.
  const FIORI_TILESETS = ['fiori_rossi_animati_v2', 'Fiori_rossi_animati', 'fiori_bianchi_animati', 'fiori_blu_animati', 'fiori_gialli_animati', 'fiori_rosa_animati', 'fiori_viola_animati'];

  // Cutscene che partono da sole al primo caricamento di una mappa (vedi
  // _controllaCutsceneSpawn), SENZA passare da un oggetto Tiled — utile per
  // test rapidi o per mappe che Luca sta ancora modificando in Tiled, dove un
  // oggetto aggiunto fuori da Tiled verrebbe cancellato al prossimo export.
  // Quando una scena è definitiva, meglio comunque un vero trigger_cutscene
  // piazzato in Tiled (vedi docs/GUIDA-CUTSCENE.md) — questa tabella resta
  // per i casi rapidi/di prova. Chiave = chiave mappa in MAPPE.
  const CUTSCENE_SPAWN = {
    // Chi ha già iniziato l'avventura non va mandato dal Professore.
    'borgata_tuscolana': () => (stato.squadra && stato.squadra.length ? 'benvenuto_marchese_ritorno' : 'benvenuto_marchese'),
  };
  let npcSprites       = [];
  const scenaAperta = new Set();   // id delle cutscene in corso (vedi _giocaCutscene)
  let npcStato         = [];   // stato dinamico di NPC e trainer (movimento, direzione)
  let massiSprites     = [];
  let massiStato        = [];   // stato dinamico dei massi spingibili (MN Forza): {id, tx, ty, sprite}
  let frameCount       = 0;    // contatore frame per i timer di movimento NPC
  let trainerBattuti   = new Set();
  let trainerSpotting  = false;   // un trainer ti ha visto e ti sta raggiungendo
  let transizioneAttiva = false;
  let eventoVicino     = null;

  // Incontri selvatici: 15% per casella d'erba alta, con una "tregua" di alcuni
  // passi dopo ogni incontro per evitare scontri uno-dietro-l'altro.
  const PROB_INCONTRO = 15;     // probabilità % per passo su erba alta/acqua
  const PASSI_TREGUA  = 4;      // passi senza incontri dopo uno scontro
  let cooldownIncontro = 0;

  let spaceWasDown     = false;
  let btnInteragisci   = null;

  // Sess. 13 ott 2026: Luca ha riordinato la cartella piatta "per claude" in
  // sottocartelle per categoria (Civili/Donne, Civili/Uomini, Civili/Bambini,
  // Trainer, "Gdf & Cotral", Unici) — nessun file duplicato tra sottocartelle
  // (verificato). Usate come fallback (vedi NPC_SPRITE_INDEX sotto).
  // Sess. 14 ott 2026 (bug segnalato da Luca: "da ieri tutto più lento a
  // caricare"): il fix di ieri provava le 6 cartelle una alla volta IN
  // SEQUENZA, aspettando un errore di rete completo prima di provare la
  // prossima — nel caso comune (un solo file) significava 1-6 richieste
  // fallite e attese PRIMA di trovare quella giusta, per OGNI sprite NPC
  // caricato per la prima volta. Indice precalcolato (nome file → cartella
  // esatta, dalla struttura reale su disco) per andare dritti al file giusto
  // al primo tentativo. ELENCO COMPLETO (31 dic 2026): un nome che non è qui
  // vuol dire "file che non esiste" e non si cerca nemmeno — provarlo in tutte
  // le cartelle costava 12 richieste a vuoto per ogni NPC (fino a 20 secondi
  // d'attesa a Rocca di Papa col telefono). Aggiungendo un file di sprite va
  // aggiunta anche la sua riga qui.
  const NPC_SPRITE_INDEX = {
    'Fra_Potatore': 'Unici/', 'Spaccatore': 'Unici/', 'Policarpo': 'Unici/', 'Severo': 'Unici/',
    'Cordone_rosso': 'Gdf & Cotral/', 'Prete_anziano': 'Unici/', 'Prete_giovane': 'Unici/',
    'Capitano': 'Unici/', 'Capopalestra_Ariccia': 'Unici/', 'Capopalestra_Marino_Matilde': 'Unici/',
    'Marchese': 'Unici/', 'Dema_superquattro': 'Unici/', 'Donna': 'Civili/Donne/', 'Er_biretta_Capopalestra': 'Unici/',
    'Er_pres_superquattro': 'Unici/', 'Erborista_colonna': 'Unici/', 'GdF_grunt_donna': 'Gdf & Cotral/',
    'GdF_grunt_uomo': 'Gdf & Cotral/', 'Gianluca Funivia': 'Unici/', 'Giorgia_capopalestra': 'Unici/',
    'Grunt_Cotral_donna': 'Gdf & Cotral/', 'Grunt_Cotral_uomo': 'Gdf & Cotral/', 'Igino_Grottaferrata': 'Unici/',
    'Lorenzo': 'Gdf & Cotral/', 'Luogotenente_Cotral_Osservatorio': 'Gdf & Cotral/',
    'Luogotenente_Cotral_rifugio_Rocca_di_papa': 'Gdf & Cotral/', 'Luogotenente_GdF_1': 'Gdf & Cotral/',
    'Luogotenente_GdF_2': 'Gdf & Cotral/', 'Luogotenente_GdF_3': 'Gdf & Cotral/', 'Mamma_Baso': 'Civili/Donne/',
    'Marcus_superquattro': 'Unici/', 'Marinaio_spiaggia': 'Civili/Uomini/', 'NPC': 'Civili/Donne/',
    'NPC 01': 'Trainer/', 'NPC 02': 'Civili/Bambini/', 'NPC 03': 'Civili/Uomini/', 'NPC 04': 'Civili/Donne/',
    'NPC 05': 'Civili/Uomini/', 'NPC 06': 'Civili/Uomini/', 'NPC 07': 'Civili/Uomini/',
    'NPC 08': 'Civili/Donne/', 'NPC 09': 'Civili/Uomini/', 'NPC 10': 'Civili/Uomini/', 'NPC 11': 'Civili/Donne/',
    'NPC 12': 'Civili/Uomini/', 'NPC 13': 'Civili/Uomini/', 'NPC 14': 'Civili/Donne/',
    'NPC 15': 'Civili/Uomini/', 'NPC 16': 'Civili/Donne/', 'NPC 17': 'Civili/Uomini/',
    'NPC 18': 'Civili/Uomini/', 'NPC 19': 'Civili/Uomini/', 'NPC 20_guards': 'Civili/Uomini/',
    'NPC 21': 'Civili/Uomini/', 'NPC 22': 'Civili/Donne/', 'NPC 24': 'Civili/Uomini/',
    'NPC 25': 'Civili/Uomini/', 'NPC 26': 'Civili/Donne/', 'NPC 27': 'Civili/Uomini/', 'NPC 28': 'Civili/Donne/',
    'NPC 29': 'Civili/Uomini/', 'NPC 30': 'Civili/Donne/', 'NPC_RAGAZZA': 'Civili/Donne/',
    'NPC_in città': 'Civili/Donne/', 'Nuotatore_spiaggia_fuori_acqua': 'Trainer/',
    'Nuovo_professor_oak': 'Unici/', 'Primapalestra_capopalestra': 'Unici/', 'RIVALE_1': 'Unici/',
    'Rivale_2': 'Unici/', 'Scenziato': 'Civili/Uomini/', 'Scenziato_donna': 'Unici/', 'Simone': 'Unici/',
    'alta montagna montecavo': 'Trainer/', 'donna': 'Trainer/', 'npc joy': 'Unici/',
    'nuotatore_dentro_acqua(solo testa)': 'Trainer/', 'trainer_AROMALADY': 'Trainer/',
    'trainer_BEAUTY': 'Trainer/', 'trainer_BIKER': 'Trainer/', 'trainer_BIRDKEEPER': 'Trainer/',
    'trainer_BLACKBELT': 'Trainer/', 'trainer_BUGCATCHER': 'Trainer/', 'trainer_BURGLAR': 'Trainer/',
    'trainer_CAMPER': 'Trainer/', 'trainer_CHAMPION': 'Unici/', 'trainer_CHANNELER': 'Trainer/',
    'trainer_COOLTRAINER_F': 'Trainer/', 'trainer_COOLTRAINER_M': 'Trainer/', 'trainer_CRUSHGIRL': 'Trainer/',
    'trainer_CUEBALL': 'Trainer/', 'trainer_ELITEFOUR_Agatha': 'Trainer/', 'trainer_ELITEFOUR_Bruno': 'Unici/',
    'trainer_ELITEFOUR_Lance': 'Trainer/', 'trainer_ELITEFOUR_Lorelei': 'Trainer/',
    'trainer_ENGINEER': 'Trainer/', 'trainer_F': 'Trainer/', 'trainer_FISHERMAN': 'Trainer/',
    'trainer_GAMBLER': 'Trainer/', 'trainer_GENTLEMAN': 'Trainer/', 'trainer_HIKER': 'Trainer/',
    'trainer_JUGGLER': 'Trainer/', 'trainer_LADY': 'Trainer/', 'trainer_LASS': 'Trainer/',
    'trainer_LEADER_Blaine': 'Trainer/', 'trainer_LEADER_Brock': 'Trainer/', 'trainer_LEADER_Camilla': 'Unici/',
    'trainer_LEADER_Erika': 'Trainer/', 'trainer_LEADER_Giovanni': 'Trainer/', 'trainer_LEADER_Koga': 'Trainer/',
    'trainer_LEADER_Misty': 'Trainer/', 'trainer_LEADER_Sabrina': 'Trainer/', 'trainer_LEADER_Surge': 'Trainer/',
    'trainer_M': 'Trainer/', 'trainer_PAINTER': 'Trainer/', 'trainer_PICNICKER': 'Trainer/',
    'trainer_POKEMANIAC': 'Trainer/', 'trainer_POKEMONBREEDER': 'Trainer/',
    'trainer_POKEMONRANGER_F': 'Trainer/', 'trainer_POKEMONRANGER_M': 'Trainer/',
    'trainer_POKEMONTRAINER_Brendan': 'Trainer/', 'trainer_POKEMONTRAINER_Leaf': 'Trainer/',
    'trainer_POKEMONTRAINER_Red': 'Trainer/', 'trainer_PROFESSOR': 'Trainer/', 'trainer_PSYCHIC_F': 'Trainer/',
    'trainer_PSYCHIC_M': 'Trainer/', 'trainer_RIVAL': 'Unici/', 'trainer_ROCKER': 'Trainer/',
    'trainer_ROCKETBOSS': 'Trainer/', 'trainer_RUINMANIAC': 'Trainer/', 'trainer_SAILOR': 'Trainer/',
    'trainer_SCIENTIST': 'Trainer/', 'trainer_SUPERNERD': 'Trainer/', 'trainer_SWIMMER2_F': 'Trainer/',
    'trainer_SWIMMER2_M': 'Trainer/', 'trainer_SWIMMER_F': 'Trainer/', 'trainer_SWIMMER_M': 'Trainer/',
    'trainer_TAMER': 'Trainer/', 'trainer_TUBER2_F': 'Trainer/', 'trainer_TUBER2_M': 'Trainer/',
    'trainer_TUBER_F': 'Trainer/', 'trainer_TUBER_M': 'Trainer/', 'trainer_TWINS': 'Trainer/',
    'trainer_YOUNGCOUPLE': 'Trainer/', 'trainer_YOUNGCOUPLE_2': 'Trainer/', 'trainer_YOUNGSTER': 'Trainer/',
    'trainer_rivale_2': 'Trainer/', 'uomo_città': 'Civili/Uomini/',
  };

  // Alias per nomi sprite usati nelle mappe ma senza file dedicato: li mappiamo
  // su sprite già esistenti (sostituibili quando ci sarà l'arte definitiva).
  const ALIAS_SPRITE = {
    // Rivali piazzati in giro per il mondo (sess. 28 set 2026): Luca usa lo
    // sprite generico per genere sull'oggetto Tiled, il motore lo traduce
    // sullo sprite vero — Green (uomo) è ancora Brendan, Blue (donna) è May.
    'RIVALE_UOMO': 'RIVALE_1',
    'RIVALE_DONNA': 'Rivale_2',
    'ARQUEOLOGA': 'trainer_RUINMANIAC',   // archeologo delle rovine
    'NPC_31': 'NPC 22', 'NPC_32': 'NPC 24', 'NPC_33': 'NPC 25',
    'NPC_34': 'NPC 26', 'NPC_35': 'NPC 27', 'NPC_36': 'NPC 28', 'NPC_37': 'NPC 29',
    'CAMPIONE_SOLITARIO': 'Simone',            // Il Solitario (boschetto segreto)
    'NPC_GUARDIA': 'NPC 16',                    // guardiano del boschetto
    // ⭐ TUTTO il Team GdF (grunt, admin, capi) usa questo sprite (riservato: il
    // pool casuale di fallback NON lo usa mai). Era "NPC 20", cambiato in "NPC 01"
    // (sess. 8 set 2026, richiesta di Luca): NPC 20 non ha un vero ciclo di
    // cammino nel foglio sprite, dava l'effetto "fluttua" su ogni mappa del
    // gioco dove compare un GdF, non solo alla Grotta del Vulcano.
    'GDF_GRUNT_SPRITE': 'NPC 01',
    // ⭐ TUTTO il Team CoTrAL (grunt, luogotenente, capi) usa "NPC 24" (riservato,
    // stesso trattamento del GdF: tolto dal pool casuale, vedi POOL_NPC_RANDOM).
    // NON "NPC 22": è già la faccia di Adriano il Porchettaro (Ariccia), sarebbe
    // strano che un grunt CoTrAL avesse la stessa faccia del porchettaro amico.
    'COTRAL_GRUNT_SPRITE': 'NPC 24',
    'NPC_MONACO': 'NPC 16',                       // monaco dell'Abbazia
    'NPC_50': 'NPC 19', 'NPC_51': 'NPC 24', 'NPC_52': 'NPC 25',
    'NPC_53': 'NPC 26', 'NPC_54': 'NPC 27',
  };

  // Il rivale "di sempre" (rivale_via_vittoria) e il Campione finale
  // (campione_remo) hanno nei dati uno sprite FISSO (sempre Green/Brendan),
  // ma devono invece mostrare chi hai DAVVERO scelto al laboratorio — vedi
  // stato.rivale (richiesta esplicita di Luca, 12 ott 2026: "il campione
  // della lega è il rivale che ho scelto all'inizio"). Applicato in
  // _creaSpritesNPC qui sotto, SOLO per i trainer con sprite fisso
  // rivale/campioneLega: i rivali piazzati in giro per il mondo con sprite
  // Tiled "RIVALE_UOMO"/"RIVALE_DONNA" restano invece sempre entrambi
  // visibili com'è oggi, non li tocca.
  // Bug corretto 25 ott 2026 (segnalato da Luca): Blue puntava allo sprite
  // GENERICO 'trainer_rivale_2' (cartella Trainer/) invece del suo sprite
  // unico 'Rivale_2' (cartella Unici/, stessa cartella di RIVALE_1/Green) —
  // regola SPRITE di CLAUDE.md, mai un trainer_* generico quando esiste lo
  // sprite vero del personaggio.
  const SPRITE_RIVALE_SCELTO = {
    Green: 'RIVALE_1',
    Blue: 'Rivale_2',
  };

  // +30% su tutti gli sprite overworld di Pokémon — leggendari e compagni
  // dei Capipalestra/Superquattro/Campione (22 ott 2026, richiesta esplicita
  // di Luca). Il Follower del giocatore NON è toccato da questa costante
  // (dimensione sua propria, non richiesta di cambiare).
  const BOOST_TAGLIA_OVERWORLD = 1.3;

  // Risolve quale rivale rappresenta DAVVERO un trainer con identità di
  // rivale (22 ott 2026, bug Via Vittoria 5F: rivaleDaSprite(ev.props.sprite)
  // funziona solo per gli sprite Tiled generici "RIVALE_UOMO"/"RIVALE_DONNA"
  // — rivale_via_vittoria/rivale2_via_vittoria usano invece sprite FISSI
  // ("trainer_POKEMONTRAINER_Brendan"/"trainer_rivale_2"), quindi cadevano
  // SEMPRE sul fallback stato.rivale per ENTRAMBI: il secondo rivale
  // risultava la STESSA persona/squadra/starter del primo).
  // dati.campioneLega → sempre il rivale scelto (stato.rivale), fisso.
  // dati.rivaleAltro  → l'ALTRO rivale (quello NON scelto al laboratorio).
  // dati.rivale       → il rivale scelto (stato.rivale), come sempre.
  function risolviRivaleGiusto(dati, ev) {
    if (!dati) return null;
    if (dati.campioneLega) return (typeof stato !== 'undefined' && stato.rivale) || null;
    if (dati.rivaleAltro) return (typeof altroRivale === 'function') ? altroRivale() : null;
    if (dati.rivale) {
      if (typeof rivaleDaSprite === 'function' && ev && ev.props) {
        const viaSprite = rivaleDaSprite(ev.props.sprite);
        if (viaSprite) return viaSprite;
      }
      return (typeof stato !== 'undefined' && stato.rivale) || null;
    }
    return null;
  }

  // Aspetto di un allenatore da mostrare in lotta (js/ingresso-lotta.js): lo
  // stesso personaggio che si vede sulla mappa, rivali compresi.
  function aspettoLotta(dati, ev, rivale) {
    dati = dati || {};
    const r = rivale || risolviRivaleGiusto(dati, ev);
    return {
      sprite: (r && SPRITE_RIVALE_SCELTO[r.nome]) || dati.sprite || (ev && ev.props && ev.props.sprite) || '',
      classe: dati.classe || '',
    };
  }

  // I 2 rivali di Via Vittoria 5F (Green/rivale_via_vittoria sempre fisso,
  // Blue/rivale2_via_vittoria sempre "l'altro"): una volta vista la cutscene
  // ('via_vittoria_due_rivali_facile/difficile', flag qui sotto), NESSUNO
  // dei due deve più poter avviare una lotta — quello sfidato è già battuto
  // (flagVittoria/allenatoriBattuti lo gestisce già), quello che saluta e
  // sparisce (nascondi_npc, solo per la sessione corrente) va bloccato anche
  // dopo un ricaricamento della mappa, dove il suo sprite tornerebbe visibile.
  const RIVALI_DUO_VIA_VITTORIA = new Set(['rivale_via_vittoria', 'rivale2_via_vittoria']);
  function _duoRivaliViaVittoriaFinita() {
    return !!(typeof stato !== 'undefined' && stato.flags && stato.flags.via_vittoria_rivale_finale_vista);
  }
  // Quale dei due oggetti Tiled "saluta e sparisce" (nascondi_npc nella
  // cutscene) dipende dalla difficoltà, non è sempre lo stesso: FACILE
  // (via_vittoria_due_rivali_facile) sfida rivale2_via_vittoria e nasconde
  // rivale_via_vittoria; DIFFICILE fa l'opposto (vedi dati/cutscene.js).
  function _rivaleViaVittoriaSalutaESparisce() {
    return (typeof stato !== 'undefined' && stato.difficolta === 'difficile')
      ? 'rivale2_via_vittoria' : 'rivale_via_vittoria';
  }

  // Indovinelli del Bunkerino 1F (richiesta esplicita di Luca, 12 ott 2026):
  // stesso meccanismo della statua-interruttore dell'Osservatorio (porta a
  // scomparsa, vedi _nascondiTileOstacolo/_portaScomparsaApertaEv), ma
  // sbloccata rispondendo a una domanda a 4 risposte invece che con una
  // chiave. "celle" sono le coordinate TILE (non pixel) dei tile da far
  // sparire, trovate scandendo i layer del .tmj per i gid che Luca aveva
  // indicato (locali 184-192 su Interior_general_32 per il primo, 264-268
  // e 288-292 su Gyms interior per il secondo — porte già disegnate sulla
  // mappa, qui si trovano e si rimuovono una volta risolto).
  const INDOVINELLI_BUNKERINO = {
    Indovinello_1: {
      domanda: 'Quale di questi starter NON è della regione di Kanto (1ª generazione)?',
      opzioni: ['Bulbasaur', 'Charmander', 'Totodile', 'Squirtle'],
      corretta: 2,   // Totodile è di Johto (2ª generazione)
      flag: 'bunkerino_indovinello_1_risolto',
      layer: 'edifici',
      celle: [[54, 31], [55, 31], [56, 31], [54, 32], [55, 32], [56, 32]],
    },
    Indovinello_2: {
      domanda: 'Quale leggendario è stato creato dall\'uomo tramite clonazione?',
      opzioni: ['Mew', 'Lugia', 'Mewtwo', 'Celebi'],
      corretta: 2,   // Mewtwo
      flag: 'bunkerino_indovinello_2_risolto',
      layer: 'deco_sotto',
      celle: (() => {
        const c = [];
        for (let tx = 28; tx <= 37; tx++) { c.push([tx, 43]); c.push([tx, 44]); }
        return c;
      })(),
    },
  };

  // Tile LOCALI (sul tileset "outside"/"tileset-outside") degli ostacoli MN
  // dipinti a mano su deco_sotto/edifici/sopra_testa — MAI su "ground" (il
  // terreno sotto non va MAI toccato) e MAI su un layer diverso da quello
  // dove il tile è DAVVERO dipinto (regole esplicite di Luca, 13 ott 2026,
  // dopo un bug grave: una prima versione cancellava tile a caso su TUTTE
  // le mappe del cluster). Vedi _rimuoviTileOstacoloMN in GameScene.
  const TILE_OSTACOLO_MN = { forza: [945], spaccaroccia: [944], taglio: [947] };

  // Sprite riservati a GdF e CoTrAL (mai usati dal fallback casuale).
  const SPRITE_GDF = 'NPC 20';
  const SPRITE_COTRAL = 'NPC 24';
  // Pool di sprite "filler" ESISTENTI per il fallback casuale (escluso NPC 20/24).
  const POOL_NPC_RANDOM = [
    'NPC 01','NPC 02','NPC 03','NPC 04','NPC 05','NPC 06','NPC 07','NPC 08','NPC 09',
    'NPC 10','NPC 11','NPC 12','NPC 13','NPC 14','NPC 15','NPC 16','NPC 17','NPC 18',
    'NPC 19','NPC 21','NPC 22','NPC 25','NPC 26','NPC 27','NPC 28',
  ];
  // Uno sprite è "da personaggio della storia" (NON va randomizzato se manca il file):
  // leader, rivale, professore, campioni, boss, leggendari, GdF, CoTrAL.
  function isSpriteStoria(nome) {
    return /leader|champion|campione|rival|brendan|professore|castagno|boss|solitario|gdf|cotral|prof_/i.test(String(nome || ''));
  }
  // Scelta DETERMINISTICA di uno sprite filler in base all'id (stabile tra ricariche).
  function spriteRandomPerId(id) {
    let h = 0; const s = String(id || 'npc');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return POOL_NPC_RANDOM[h % POOL_NPC_RANDOM.length];
  }

  // Leggendari piazzati sulle mappe (type "pokemon leggendario"): nome specie → ID
  // e ID → nome. Lo sprite mostrato è quello PokéAPI (front), così non servono
  // sprite overworld dedicati.
  const LEG_NOME_ID = {
    snorlax: 143,
    articuno: 144, zapdos: 145, moltres: 146, mewtwo: 150, mew: 151,
    raikou: 243, entei: 244, suicune: 245, lugia: 249, 'ho-oh': 250, hooh: 250, celebi: 251,
    regirock: 377, regice: 378, registeel: 379, latias: 380, latios: 381,
    kyogre: 382, groudon: 383, rayquaza: 384, jirachi: 385, deoxys: 386,
  };
  const LEG_ID_NOME = {
    143: 'Snorlax',
    144: 'Articuno', 145: 'Zapdos', 146: 'Moltres', 150: 'Mewtwo', 151: 'Mew',
    243: 'Raikou', 244: 'Entei', 245: 'Suicune', 249: 'Lugia', 250: 'Ho-Oh', 251: 'Celebi',
    377: 'Regirock', 378: 'Regice', 379: 'Registeel', 380: 'Latias', 381: 'Latios',
    382: 'Kyogre', 383: 'Groudon', 384: 'Rayquaza', 385: 'Jirachi', 386: 'Deoxys',
  };
  function legIdDaEv(ev) {
    if (ev.props.pokemon_id) return parseInt(ev.props.pokemon_id, 10) || null;
    const nome = String(ev.props.sprite || ev.props.pokemon || ev.props.specie || '')
      .toLowerCase().trim();
    return LEG_NOME_ID[nome] || null;
  }

  /* ══════════════════════════════════════════════════════════
     SCENA PHASER
     ══════════════════════════════════════════════════════════ */

  class GameScene extends Phaser.Scene {
    constructor() { super({ key: 'GameScene' }); }

    preload() {
      for (const [key, path] of Object.entries(TILESET_IMMAGINI)) {
        this.load.image(key, path + (path.includes('?') ? '&' : '?') + CACHE_BUST);
      }
      // Sprite del giocatore: base (player-red/player-girl-red) + varianti per
      // Corsa (tasto dedicato), Bicicletta e Surf (32×48, stessa griglia) e
      // Pesca (96×80, frame più grandi per contenere la canna). Vedi
      // SPRITE_PLAYER più sotto per la mappa genere → texture.
      const FRAME_NORMALE = { frameWidth: 32, frameHeight: 48 };
      const FRAME_BICI     = { frameWidth: 48, frameHeight: 48 };
      const FRAME_PESCA    = { frameWidth: 96, frameHeight: 80 };
      // Sub/Immersione (19 ott 2026): sprite vero estratto da pret/pokeemerald
      // (object_events/pics/people/brendan|may/underwater.png) — SOLO 4 frame
      // su una riga, 32×32 (non 4 direzioni come gli altri): nei giochi
      // originali l'immersione non ha un vero ciclo direzionale, è un'unica
      // animazione di nuoto. Vedi il loop di animazioni poco sotto.
      const FRAME_SUB      = { frameWidth: 32, frameHeight: 32 };
      for (const genere of Object.keys(SPRITE_PLAYER)) {
        const s = SPRITE_PLAYER[genere];
        this.load.spritesheet(s.normale, `sprites/${s.normale}.png`, FRAME_NORMALE);
        this.load.spritesheet(s.run,     `sprites/${s.run}.png`,     FRAME_NORMALE);
        this.load.spritesheet(s.bike,    `sprites/${s.bike}.png`,    FRAME_BICI);
        this.load.spritesheet(s.surf,    `sprites/${s.surf}.png`,    FRAME_NORMALE);
        this.load.spritesheet(s.fish,    `sprites/${s.fish}.png`,    FRAME_PESCA);
        this.load.spritesheet(s.sub,     `sprites/${s.sub}.png`,     FRAME_SUB);
      }
      // Masso spingibile (puzzle MN Forza): un solo frame statico, si sposta
      // di casella in casella quando il giocatore ci cammina contro con la MN.
      this.load.spritesheet('finestre-accese', 'sprites/ui/finestre_accese.png?v=3', { frameWidth: 32, frameHeight: 32 });
      this.load.image('bordo-bosco', 'sprites/ui/bordo_bosco.png');   // alberi fuori dai confini delle mappe
      this.load.spritesheet('fumetti-mn', 'sprites/ui/fumetti_mn.png?v=2', { frameWidth: 40, frameHeight: 48 });   // MN pronta: taglio, spaccaroccia, surf, volo, cascata
      this.load.image('piccone', 'sprites/ui/piccone.png');
      this.load.image('enigma-colonna', 'sprites/Oggetti/enigma_colonna.png');   // palestra di Albano
      this.load.spritesheet('obj-masso', 'sprites/Oggetti/Object boulder.png',
        { frameWidth: 32, frameHeight: 32 });
      // PROBLEMA 4b: "cavalcatura" sotto il personaggio durante il Surf
      // (Graphics/Characters/base_surf di Essentials — stessa griglia 4x4 del
      // personaggio: colonna = fotogramma, riga = direzione down/left/right/up
      // nello stesso ordine di SPRITE_PLAYER). Vedi _aggiornaMountSurf().
      this.load.spritesheet('base-surf', 'sprites/PNG/base_surf.png', { frameWidth: 64, frameHeight: 64 });
    }

    // Carica un tileset "diviso" (Outside.png, Emerald_Outside.png) a fette da
    // SPLIT_ROW righe e crea una texture canvas per ciascuna fetta
    // (keyBase-0, keyBase-1, …). Registra il numero di fette in splitParts.
    async _caricaTilesetSplit(name) {
      const attese = this._tilesetInArrivo || (this._tilesetInArrivo = {});
      if (!attese[name]) attese[name] = this._tagliaTileset(name).catch(e => { delete attese[name]; throw e; });
      return attese[name];
    }

    async _tagliaTileset(name) {
      const meta = TILESET_META[name];
      if (!meta || !meta.split) return;
      if (splitParts[name]) return;   // già caricato

      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise((ok, ko) => {
        img.onload = ok;
        img.onerror = ko;
        img.src = meta.src;
      });

      const w = img.width;
      const sliceH = SPLIT_ROW * meta.th;                 // altezza fetta in px
      const parts  = Math.ceil(img.height / sliceH);      // n. fette necessarie

      for (let i = 0; i < parts; i++) {
        const key = meta.keyBase + '-' + i;
        if (!this.textures.exists(key)) {
          const y = i * sliceH;
          const h = Math.min(sliceH, img.height - y);
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, y, w, h, 0, 0, w, h);
          const tex = this.textures.addCanvas(key, cv);
          // Le texture create con addCanvas NON ereditano sempre il filtro
          // NEAREST globale (antialias:false nel config del gioco) — a
          // differenza delle immagini caricate con this.load.image(). Senza
          // questo, alcuni tile di questi tileset "a fette" (Outside.png,
          // Emerald_Outside.png) uscivano sfocati/"sgranati" (segnalato da
          // Luca su un albero a Grottaferrata) mentre i tileset non divisi
          // (Caves, Sea, ecc., caricati normalmente) restavano nitidi.
          if (tex && tex.setFilter) tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
        }
      }
      splitParts[name] = parts;
    }

    create() {
      scena = this;
      // Scorciatoia di debug per la console (es. scenaMappa.caricaMappa('museo_navi_2f',10,10))
      window.scenaMappa = this;

      // Pulizia difensiva (segnalato da Luca, 2 ott 2026: il follower
      // "sdoppiato" fino a 13 copie identiche lasciate indietro sull'erba).
      // followerSprite è una variabile di modulo che prima non veniva MAI
      // resettata né distrutta da nessuna parte: se questa create() gira di
      // nuovo (scena ricreata) con un riferimento vecchio ancora valorizzato,
      // "if (!followerSprite)" in _posizionaFollower lo considerava "già
      // esistente" e non ne creava uno nuovo per la scena corrente, mentre
      // lo sprite della scena precedente poteva restare visibile. Si
      // riparte sempre da zero qui.
      if (followerSprite) { try { followerSprite.destroy(); } catch (_) {} }
      followerSprite = null;
      followerSpecieId = null;

      // Il ciclo di camminata (4 frame) deve completarsi nel tempo di DUE
      // passi, non uno: come nell'originale Essentials (Game_Character.rb,
      // pattern_update_speed — "two frames are shown per movement across one
      // tile"), i piedi cambiano posa a metà del ritmo del movimento, non a
      // ogni casella. Un frame-rate per modalità, ognuno sincronizzato alla
      // propria durata di passo (normale/corsa/bici), altrimenti quando si
      // corre o si va in bici i piedi restavano al ritmo della camminata.
      const FRAME_RATE_CAMMINATA = 4 * 1000 / (DURATA_PASSO_MS * 2);
      const FRAME_RATE_CORSA     = 4 * 1000 / (DURATA_PASSO_CORSA_MS * 2);
      const FRAME_RATE_BICI      = 4 * 1000 / (DURATA_PASSO_BICI_MS * 2);

      const mkAnim = (key, frameArr, frameRate = 8) => {
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers('player-red', { frames: frameArr }),
          frameRate, repeat: -1,
        });
      };
      mkAnim('idle-down',  [1]);
      mkAnim('walk-down',  [0, 1, 2, 3], FRAME_RATE_CAMMINATA);
      mkAnim('idle-left',  [5]);
      mkAnim('walk-left',  [4, 5, 6, 7], FRAME_RATE_CAMMINATA);
      mkAnim('idle-right', [9]);
      mkAnim('walk-right', [8, 9, 10, 11], FRAME_RATE_CAMMINATA);
      mkAnim('idle-up',    [13]);
      mkAnim('walk-up',    [12, 13, 14, 15], FRAME_RATE_CAMMINATA);

      // Animazioni del giocatore per GENERE e MODALITÀ (normale/corsa/bici/surf):
      // stessa griglia 4×4 di 'player-red' (down,left,right,up), solo texture
      // diversa. La Pesca ha solo una posa ferma per direzione (niente ciclo
      // di cammino) e — verificato guardando lo sprite — l'ordine delle righe
      // è up,left,right,down anziché down,left,right,up.
      const GRUPPI_DIREZIONE = [
        ['down',  [0, 1, 2, 3]],
        ['left',  [4, 5, 6, 7]],
        ['right', [8, 9, 10, 11]],
        ['up',    [12, 13, 14, 15]],
      ];
      const GRUPPI_DIREZIONE_PESCA = [
        ['up',    [0, 1, 2, 3]],
        ['left',  [4, 5, 6, 7]],
        ['right', [8, 9, 10, 11]],
        ['down',  [12, 13, 14, 15]],
      ];
      // Frame-rate per modalità (il Surf non ha una durata di passo dedicata:
      // si muove alla stessa velocità della camminata normale, come in Essentials).
      const FRAME_RATE_PER_VARIANTE = {
        normale: FRAME_RATE_CAMMINATA, run: FRAME_RATE_CORSA,
        bike: FRAME_RATE_BICI, surf: FRAME_RATE_CAMMINATA,
      };
      for (const genere of Object.keys(SPRITE_PLAYER)) {
        const s = SPRITE_PLAYER[genere];
        for (const variante of ['normale', 'run', 'bike', 'surf']) {
          const tex = s[variante];
          for (const [dir, frames] of GRUPPI_DIREZIONE) {
            this.anims.create({
              key: `${genere}-${variante}-idle-${dir}`,
              frames: this.anims.generateFrameNumbers(tex, { frames: [frames[1]] }),
              frameRate: 8, repeat: -1,
            });
            this.anims.create({
              key: `${genere}-${variante}-walk-${dir}`,
              frames: this.anims.generateFrameNumbers(tex, { frames }),
              frameRate: FRAME_RATE_PER_VARIANTE[variante], repeat: -1,
            });
          }
        }
        // Pesca: solo posa ferma per direzione, nessun ciclo di cammino
        for (const [dir, frames] of GRUPPI_DIREZIONE_PESCA) {
          this.anims.create({
            key: `${genere}-fish-idle-${dir}`,
            frames: this.anims.generateFrameNumbers(s.fish, { frames: [frames[1]] }),
            frameRate: 1, repeat: -1,
          });
        }
        // Sub (corretto 26 ott 2026, segnalato da Luca: "ruoti come una
        // trottola a ogni step"): i 4 frame del foglio NON sono un ciclo di
        // nuoto, sono 4 POSE DIREZIONALI fisse (verificato visivamente,
        // ordine down/up/left/right) — una per direzione, come un normale
        // foglio a 4 direzioni ma con un solo frame a testa invece di 4.
        // Usarli tutti in sequenza come "ciclo di cammino" (comportamento
        // precedente) faceva vedere il personaggio girare su se stesso
        // (down→up→left→right→down...) a ogni passo, qualunque fosse la
        // direzione vera. Ora idle E walk mostrano semplicemente la posa
        // ferma della direzione giusta, come nei giochi originali (sott'acqua
        // non c'è un vero ciclo di bracciate, il personaggio si limita a
        // voltarsi).
        const FRAME_SUB_DIR = { down: 0, up: 1, left: 2, right: 3 };
        for (const dir of Object.keys(FRAME_SUB_DIR)) {
          const frameIdx = FRAME_SUB_DIR[dir];
          this.anims.create({
            key: `${genere}-sub-idle-${dir}`,
            frames: this.anims.generateFrameNumbers(s.sub, { frames: [frameIdx] }),
            frameRate: 1, repeat: -1,
          });
          this.anims.create({
            key: `${genere}-sub-walk-${dir}`,
            frames: this.anims.generateFrameNumbers(s.sub, { frames: [frameIdx] }),
            frameRate: 1, repeat: -1,
          });
        }
      }

      this.cursors  = this.input.keyboard.createCursorKeys();
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      // Corsa: SHIFT tenuto premuto (equivalente del tasto B del Game Boy).
      // Bicicletta: tasto B, si indossa/toglie solo se posseduta (zaino oggetti chiave).
      // Canna da pesca: tasto P (vedi _pesca).
      this.shiftKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
      this.biciKey  = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B);
      this.pescaKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
      this.input.keyboard.addCapture([
        Phaser.Input.Keyboard.KeyCodes.SPACE,
        Phaser.Input.Keyboard.KeyCodes.UP,
        Phaser.Input.Keyboard.KeyCodes.DOWN,
        Phaser.Input.Keyboard.KeyCodes.LEFT,
        Phaser.Input.Keyboard.KeyCodes.RIGHT,
      ]);
      this.moveCD = 0;

      // Genere scelto dal giocatore a inizio partita (schermata iniziale in
      // app.js): determina quale set di sprite usare. Default 'boy' se manca
      // (salvataggi vecchi, o se la schermata non è ancora stata mostrata).
      genereGiocatore = (typeof stato !== 'undefined' && stato.genere === 'girl') ? 'girl' : 'boy';

      // Zoom libero con la rotella: SOLO in MODALITA_TEST (comodo per lo
      // sviluppo). Per i giocatori veri l'inquadratura è fissa (calcolata da
      // _zoomIdeale, sotto) — non regolabile, come nei giochi originali.
      this.input.on('wheel', (_p, _g, _dx, dy) => {
        if (typeof MODALITA_TEST === 'undefined' || !MODALITA_TEST) return;
        const z = this.cameras.main.zoom;
        this.cameras.main.setZoom(Phaser.Math.Clamp(z - dy * 0.003, 1, 6));
      });

      // Ricalcola l'inquadratura quando la finestra cambia dimensione
      // (Scale.RESIZE ridimensiona il canvas da solo, ma lo zoom fisso in
      // "quante caselle si vedono" va ricalcolato sulla nuova dimensione).
      this.scale.on('resize', () => {
        if (!this.cameras || !this.cameras.main) return;
        this.cameras.main.setZoom(this._zoomIdeale());
        this._copriSchermo(this._veloRect);
        this._copriSchermo(this._veloMeteoRect);
        // la pioggia va ricalcolata sulle nuove misure
        if (this._veloMeteoRect) { this._particelleMeteoTipo = null; this._aggiornaVeloMeteo(); }
      });

      this._collegaDpad();

      // [A] a schermo: passa SEMPRE da premiA() (app.js), che decide da solo
      // il da farsi secondo il contesto (dialogo/scelta/battaglia/menu
      // nativo/interazione col mondo) — vedi commit precedenti. Prima
      // chiamava direttamente _interagisci() qui, bypassando del tutto
      // premiA(): bug reale per cui [A] non confermava mai nulla fuori dal
      // "parla con questo NPC" (funzionava solo [B], mai ricollegato allo
      // stesso modo).
      btnInteragisci = document.getElementById('btn-interagisci');
      if (btnInteragisci) {
        btnInteragisci.addEventListener('click', () => {
          if (typeof premiA === 'function') premiA();
        });
      }

      // [B] a schermo (solo mobile): tenuto premuto durante l'esplorazione
      // libera = corsa (equivalente dello Shift su PC); un tap mentre un
      // dialogo/scelta/battaglia è aperto = "indietro" (equivalente del
      // tasto fisico B, vedi premiB in app.js).
      const btnB = document.getElementById('btn-b');
      if (btnB) {
        let bPremuto = false;
        // Con un menu o una scelta aperti [B] è SEMPRE "indietro", mai corsa:
        // "bloccato" da solo non basta, perché chiudendo il dialogo del
        // commesso o del PC il movimento si sblocca mentre il menu si apre
        // (B non funzionava più lì, segnalato da Luca il 31 dic 2026).
        const libero = () => !bloccato && !menuNativoAperto &&
          !(typeof sceltaAttiva !== 'undefined' && sceltaAttiva) &&
          !(typeof stato !== 'undefined' && stato.incontroAttivo) &&
          !(typeof dialogoInCorso !== 'undefined' && dialogoInCorso);
        // preventDefault+stopPropagation (bug reale trovato 10 ott 2026,
        // segnalato da Luca: "le frecce cliccano sugli oggetti sotto"): il
        // gioco usa windowEvents:true in Phaser (serve per il trascinamento
        // nella schermata Squadra), quindi QUALUNQUE pointerdown/up non
        // fermato qui risale fino a window — dove Phaser lo intercetta di
        // nuovo e lo trasforma in un click sul proprio oggetto di gioco
        // sotto quel punto dello schermo (una riga del Market, una cella
        // del Box…), del tutto indipendente da "this.input.enabled" sulla
        // scena (quello blocca solo la reazione della scena ai PROPRI
        // eventi, non impedisce a window di riceverne una copia). Risultato
        // visibile: toccare la freccetta "clicca" anche l'oggetto che si
        // trova in quel punto dello schermo nel menu aperto sopra.
        btnB.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          bPremuto = true;
          corsaTouchAttiva = libero();
        });
        // Su touch, alzando il dito arrivano DUE eventi (pointerup e subito dopo
        // pointerleave): senza questo controllo ogni tocco di [B] valeva doppio
        // e nei menu si tornava indietro di due schermate.
        const rilasciaB = (e) => {
          if (e) { e.preventDefault(); e.stopPropagation(); }
          if (!bPremuto) return;
          bPremuto = false;
          if (corsaTouchAttiva) { corsaTouchAttiva = false; return; }
          if (typeof premiB === 'function') premiB();
        };
        btnB.addEventListener('pointerup', rilasciaB);
        btnB.addEventListener('pointerleave', rilasciaB);
      }

      // Animazione acqua (tileset "Sea"): avanza il fotogramma ogni 450ms,
      // stesso ritmo delle rive Pokémon Essentials. Il timer resta vivo per
      // tutta la scena; le celle da animare cambiano a ogni cambio mappa
      // (vedi _registraAcquaAnimata/_pulisciLayers).
      this.time.addEvent({ delay: 450, loop: true, callback: () => this._animaAcqua() });
      this.time.addEvent({ delay: 130, loop: true, callback: () => this._animaGrandi() });

      // I tileset divisi (Outside/Emerald) vengono caricati al volo da caricaMappa
      // quando una mappa li usa: qui avviamo la prima mappa, OPPURE riprendiamo
      // dall'ultima casella salvata (stato.mappaSalvata, scritto da
      // salvaPartitaOra() via posizioneAttualeSalvabile). Partita nuova =
      // niente salvataggio = si parte comunque da Borgata Tuscolana.
      //
      // Se l'ultima posizione era dentro un interno, ripristiniamo PRIMA lo
      // stack di ritorno (stato.mappaStackSalvata): senza, l'uscita da quella
      // mappa non saprebbe più dove riportarti (bug corretto su segnalazione
      // di Luca — prima si restava bloccati dentro per sempre).
      if (typeof stato !== 'undefined' && Array.isArray(stato.mappaStackSalvata)) {
        ripristinaStack(stato.mappaStackSalvata);
      }
      const ripresa = (typeof stato !== 'undefined') ? stato.mappaSalvata : null;
      if (ripresa && ripresa.chiave && MAPPE[ripresa.chiave]) {
        // Riprendi lo stato Surf salvato (PROBLEMA 4a): prima si riapriva
        // sempre "a terra" anche se il salvataggio era stato fatto in acqua.
        stavaSurfando = !!ripresa.surfando;
        this.caricaMappa(ripresa.chiave, ripresa.tx, ripresa.ty);
      } else {
        this.caricaMappa('borgata_tuscolana');
      }
    }

    /* ────────── CARICAMENTO MAPPA ────────── */

    // Punto d'ingresso unico: smista tra mappa singola e cluster (mappe .world
    // continue, vedi js/clusters.js). Tutto il resto del motore (movimento,
    // collisioni, camera, spawn, NPC…) lavora su mapW/mapH/collGrid/eventiMappa
    // senza sapere se sono di una mappa sola o di un cluster fuso insieme.
    async caricaMappa(chiave, arrivoX, arrivoY, spawnId, sourceKey) {
      const def = MAPPE[chiave];
      if (!def) { console.error('[Map] Mappa sconosciuta:', chiave); return; }

      // Bosco del Signor Tuscolo (20 ott 2026, richiesta esplicita di Luca —
      // NON è un bug, è voluto): è una "sfida a sequenza unica" — se si esce
      // dal bosco per QUALUNQUE motivo (uscita volontaria, svenimento e
      // teletrasporto al Centro Pokémon...) prima di aver parlato col Signor
      // Tuscolo, TUTTI gli allenatori già battuti tornano sfidabili. Si
      // azzera qui, non alla battaglia, così vale per ogni via d'uscita.
      if (mappaCorrente === 'bosco_signor_tuscolo' && chiave !== 'bosco_signor_tuscolo' &&
          typeof BOSCO_TUSCOLO_TRAINER_IDS !== 'undefined' && typeof stato !== 'undefined') {
        if (Array.isArray(stato.allenatoriBattuti)) {
          stato.allenatoriBattuti = stato.allenatoriBattuti.filter(id => !BOSCO_TUSCOLO_TRAINER_IDS.includes(id));
        }
        for (const id of BOSCO_TUSCOLO_TRAINER_IDS) trainerBattuti.delete(id);
        if (typeof salvaPartita === 'function') salvaPartita();
      }

      // Lega di Colonna (richiesta esplicita di Luca, 25 ott 2026): ogni
      // volta che si IMBOCCA la sfida (si entra in lega_pokemon_1f, unico
      // punto d'ingresso, sempre dalla hall 'lega_pokemon') si risfidano da
      // capo TUTTI e 4 i membri del Superquattro + il Campione, sia che la
      // volta precedente si sia vinto sia che si sia perso — niente di
      // "già battuto" resta tra un tentativo e l'altro.
      if (chiave === 'lega_pokemon_1f') {
        const LEGA_TRAINER_IDS = ['sq_captain', 'sq_pres', 'sq_dema', 'sq_marcuois', 'campione_remo'];
        if (Array.isArray(stato.allenatoriBattuti)) {
          stato.allenatoriBattuti = stato.allenatoriBattuti.filter(id => !LEGA_TRAINER_IDS.includes(id));
        }
        for (const id of LEGA_TRAINER_IDS) trainerBattuti.delete(id);
        if (typeof salvaPartita === 'function') salvaPartita();
      }

      // Villa Aldobrandini: uscire o perdere = si ricomincia (js/villa.js)
      if (typeof Villa !== 'undefined') {
        const tornano = Villa.cambioMappa(mappaCorrente, chiave);
        if (tornano) {
          for (const id of tornano) trainerBattuti.delete(id);
          if (typeof salvaPartita === 'function' && !Villa.dentro(chiave)) salvaPartita();
          if (!Villa.dentro(chiave) && typeof mostraToast === 'function') mostraToast('🏛️ Hai lasciato la Villa: la prossima volta ricominci dal 1° piano.', 4000);
        }
      }

      bloccato = true;
      if (typeof Suoni !== 'undefined' && mappaCorrente) Suoni.fai(def.interno && !(mappaInfo && mappaInfo.interno) ? 'se_door' : 'se_exit', { volume: 0.7 });
      // La mappa vecchia resta a schermo finché la nuova non è pronta (di solito
      // lo è già, vedi _preparaVicine). Se la rete è lenta si va avanti comunque.
      Caricamento.mostra(350);
      const giro = ++this._giroMappa || (this._giroMappa = 1);
      await Promise.race([this._anticipa(chiave), new Promise(ok => setTimeout(ok, 1500))]);
      if (giro !== this._giroMappa) return;   // nel frattempo è partito un altro cambio mappa
      this._pulisciLayers();

      try {
        const nomeCluster = trovaCluster(chiave);
        if (nomeCluster) {
          clusterAttivo = null;   // azzerato finché il caricamento non è completo
          await this._caricaCluster(nomeCluster, chiave, arrivoX, arrivoY, spawnId, sourceKey);
        } else {
          clusterAttivo = null; clusterOriginX = 0; clusterOriginY = 0; clusterBoxes = {};
          await this._caricaMappaSingola(chiave, def, arrivoX, arrivoY, spawnId, sourceKey);
        }
        // Niente banner entrando in una CASA (richiesta di Luca, 9 ott
        // 2026): è ridondante, l'hai appena vista fuori. Centro Pokémon/
        // Market/Palestra (altri interni) continuano a mostrarlo col nome
        // della loro città — non sono "case".
        const eCasa = !!(def.interno && /casa/.test(chiave));
        if (!eCasa && typeof mostraNomeMappa === 'function') mostraNomeMappa(nomeVisualizzatoMappa(chiave));
        if (typeof Musica !== 'undefined') Musica.suonaPerMappa(chiave);
        // Limite squadra in modalità difficile all'ingresso/uscita delle
        // palestre (item 10) — vedi _applicaLimiteSquadraPalestra, app.js.
        if (typeof _applicaLimiteSquadraPalestra === 'function') _applicaLimiteSquadraPalestra(chiave);
      } catch (err) {
        console.error('[Map] Errore caricamento mappa:', chiave, err);
      }
      if (giro === this._giroMappa) Caricamento.nascondi();

      // Da qui in poi il movimento resta sospeso finché il giocatore non
      // rilascia TUTTI i tasti direzionali almeno una volta (vedi update()):
      // tenere premuta la direzione con cui si è entrati nel warp non deve
      // far ripartire subito il cammino sulla mappa nuova.
      attesaRilascioDirezione = true;
      ultimaDirezionePremuta = null;

      if (scenaInCorso) sbloccoInAttesa = true; else bloccato = false;
      this._preparaVicine();
    }

    // Scarica tutto quello che serve a una mappa (file, tileset grandi, figure)
    // senza disegnare niente.
    async _anticipa(chiave) {
      await Promise.all(mappeDaCaricare(chiave).map(async k => {
        try {
          const tmj = await leggiMappa(k);
          const figure = parseEventi(tmj).filter(ev => ev.tipo === 'npc' || ev.tipo === 'trainer');
          await Promise.all([
            ...parseTilesets(tmj).filter(ts => ts.split).map(ts => this._caricaTilesetSplit(ts.name)),
            ...figure.map(ev => this._texDiNpc(ev.tipo, ev.id, ev)),
          ]);
        } catch (e) { /* ci riprova (e lo segnala) il caricamento vero */ }
      }));
    }

    // Mentre si gioca prepara le mappe raggiungibili da qui, dalla porta più
    // vicina alla più lontana, una alla volta: quando ci si entra è già tutto
    // sul telefono. Si ferma appena si cambia mappa.
    async _preparaVicine() {
      const giro = this._giroMappa, qui = new Set(mappeDaCaricare(mappaCorrente)), mete = new Map();
      const distanza = ev => Math.abs(ev.tx - posTile.tx) + Math.abs(ev.ty - posTile.ty);
      for (const ev of eventiMappa) {
        if (!['warp', 'uscita', 'porta'].includes(ev.tipo) || !ev.props.destinazione) continue;
        const porta = typeof DATI_PORTE !== 'undefined' && DATI_PORTE[ev.props.destinazione];
        const k = (porta && porta.mappa) || risolviMappa(ev.props.destinazione);
        if (!k || !MAPPE[k] || qui.has(k)) continue;
        mete.set(k, Math.min(mete.has(k) ? mete.get(k) : Infinity, distanza(ev)));
      }
      const ritorno = mappaStack[mappaStack.length - 1];
      if (ritorno && !qui.has(ritorno.mappa)) mete.set(ritorno.mappa, 0);
      const inOrdine = [...mete.keys()].sort((a, b) => mete.get(a) - mete.get(b)).slice(0, 24);
      await new Promise(ok => setTimeout(ok, 300));
      for (const k of inOrdine) {
        if (giro !== this._giroMappa) return;
        await this._anticipa(k);
        await new Promise(ok => setTimeout(ok, 60));   // lascia respirare il gioco
      }
    }

    // Carica UNA mappa (comportamento originale, invariato): mapW/mapH/collGrid/
    // eventiMappa descrivono solo quella mappa, in coordinate locali.
    async _caricaMappaSingola(chiave, def, arrivoX, arrivoY, spawnId, sourceKey) {
      const tmj  = await leggiMappa(chiave);

      mapW      = tmj.width;
      mapH      = tmj.height;
      tileSize  = tmj.tilewidth;
      mappaCorrente = chiave;
      mappaInfo = { ...def, mapW, mapH };
      if (typeof aggiornaBottoneVolo === 'function') aggiornaBottoneVolo(); // il tasto Volo dipende dal luogo
      if (mappaInfo.interno && !mappaInfo.biciConsentita) biciAttiva = false;   // niente bici in edifici/interni (punto 9) - eccezione Lega Pokémon
      // Sub (19 ott 2026): bug segnalato da Luca — camminava "normale" con
      // il follower perché il punto d'immersione porta PRIMA su
      // 'lago_albano_profondo' (non un nome "antro_kyogre_*"), che il
      // controllo per nome non copriva. Ora è un flag esplicito sulla
      // mappa (def.sub), vero per quella E per tutte le stanze dell'Antro.
      subAttivo = !!def.sub;
      this._aggiornaVisibilitaFollower();   // niente follower mentre sei sott'acqua

      // Segna la città come "visitata" (sblocca la destinazione per la MN Volo)
      const comune = MAPPA_COMUNE[chiave];
      if (comune && typeof stato !== 'undefined' && Array.isArray(stato.cittaVisitate) &&
          !stato.cittaVisitate.includes(comune)) {
        stato.cittaVisitate.push(comune);
      }

      const tilesets = parseTilesets(tmj);
      tmj.__bloccaVuoti = !!def.bloccaVuoti;
      collGrid      = buildCollGrid(tmj);
      eventiMappa   = parseEventi(tmj);
      luciMappa     = parseLuci(tmj);
      luciTile = []; raccogliLuciTile(tmj, 0, 0);
      acquaSurf     = _buildSurfTiles(tmj, eventiMappa);
      erbaAltaAuto  = _buildErbaAltaTiles(tmj);
      mappeConErbaRilevabile = erbaAltaAuto.size > 0 ? new Set([chiave]) : new Set();
      erbaAltaIdPerMappa = { [chiave]: _erbaAltaIdMappa(eventiMappa) };
      ghiaccioTiles = _buildIceTiles(tmj);
      muroNordTiles = _buildMuroNordTiles(tmj);
      collisioniDirezionali = _buildCollisioniDirezionali(eventiMappa);
      // Di norma si riparte sempre "a terra" — l'eccezione è la ripresa da
      // salvataggio fatto in Surf (PROBLEMA 4a): stavaSurfando è un flag
      // "una tantum", consumato subito così i prossimi warp/porte tornano al
      // comportamento normale.
      surfAttivo    = stavaSurfando;
      stavaSurfando = false;

      // Carica a fette i tileset "alti" usati da questa mappa (Outside/Emerald)
      for (const ts of tilesets) {
        if (ts.split) await this._caricaTilesetSplit(ts.name);
      }

      const LAYER_NAMES  = ['ground', 'deco_sotto', 'deco_sott', 'edifici', 'sopra_testa'];
      const LAYER_DEPTHS = { ground: 0, deco_sotto: 1, deco_sott: 1, edifici: 2, sopra_testa: 50 };

      for (const tileLayer of tmj.layers.filter(l => l.type === 'tilelayer')) {
        const lName = tileLayer.name.toLowerCase().replace(/\s+/g, '_');
        let matchName = LAYER_NAMES.find(n => lName.includes(n));
        if (!matchName && lName.includes('livello')) matchName = 'ground';
        const depth = matchName ? (LAYER_DEPTHS[matchName] ?? 1) : 1;

        const primaN = layerObjects.length;
        for (const ts of tilesets) {
          this._renderTileLayer(tileLayer.data, ts, depth, mapW, mapH, 0, 0);
        }
        // Livelli degli enigmi delle palestre: "enigma_<gruppo>_<0|1>"
        const enigma = lName.match(/^enigma_(.+)_([01])$/);
        if (enigma) for (const o of layerObjects.slice(primaN)) { o.enigma = enigma[1]; o.quando = +enigma[2]; }
      }

      this._ripristinaOggettiRaccolti();
      this._applicaPorteScomparse();
      this._applicaIndovinelliBunkerino();
      this._applicaCollisioniOggettiTerra();
      this._villaCarica();

      // ── Scelta del punto di spawn (Fix 3) ──
      // Priorità: spawn che combacia (per spawn_id o per mappa di provenienza)
      //         > arrivo_x/arrivo_y espliciti > primo spawn presente
      //         > spawn di default del registro > centro mappa.
      let sx, sy;
      const spawnMatch = this._trovaSpawn(spawnId, sourceKey, false);
      if (spawnMatch) {
        sx = spawnMatch.tx; sy = spawnMatch.ty;
      } else if (arrivoX !== undefined && arrivoY !== undefined) {
        sx = arrivoX; sy = arrivoY;
      } else if (def.spawn) {
        // Caricamento iniziale (senza warp): punto di partenza della mappa
        sx = def.spawn.tx; sy = def.spawn.ty;
      } else {
        const spawnQualsiasi = this._trovaSpawn(null, null, true);
        if (spawnQualsiasi) { sx = spawnQualsiasi.tx; sy = spawnQualsiasi.ty; }
        else { sx = Math.floor(mapW / 2); sy = Math.floor(mapH / 2); }
      }

      // Sicurezza: se per qualunque motivo lo spawn finisse fuori mappa, riportalo
      // dentro (così il giocatore non resta invisibile/bloccato fuori dai bordi).
      if (sx < 0 || sx >= mapW || sy < 0 || sy >= mapH) {
        sx = Math.floor(mapW / 2); sy = Math.floor(mapH / 2);
      }
      // I warp sulla casella di spawn non scattano finché non ti sposti
      // (evita il loop "entro e vengo subito rispedito indietro").
      [sx, sy] = this._enigmaCarica(sx, sy, !!spawnMatch || arrivoX === undefined);
      spawnGuard = { tx: sx, ty: sy };

      const zoom = this._zoomIdeale();
      this.cameras.main.setZoom(zoom);

      // Per mappe piccole: centra la mappa senza clamp ai bordi
      const camW = this.cameras.main.width / zoom;
      const camH = this.cameras.main.height / zoom;
      const mapPxW = mapW * tileSize;
      const mapPxH = mapH * tileSize;
      if (mapPxW < camW || mapPxH < camH) {
        this.cameras.main.setBounds(undefined, undefined, undefined, undefined);
      } else {
        this.cameras.main.setBounds(0, 0, mapPxW, mapPxH);
      }

      this._posizionaPlayer(sx, sy);
      this._creaNpcStato();
      await this._creaSpritesNPC();
      this._creaLeggendari();
      this._creaCompagniPokemon();
      this._creaMassi();
      this._creaSpritesMassi();
      this._creaLuci();
      this._riapriCancelliPulsante();

      this._aggiornaLatLon();
      this._aggiornaEventoVicino();
      this._aggiornaVeloTempo();
      this._aggiornaVeloMeteo();
      this._controllaCutsceneSpawn();
    }

    // Carica un intero CLUSTER (js/clusters.js) come una "mappa virtuale" unica:
    // fonde tutte le mappe membro in mapW/mapH/collGrid/eventiMappa (shiftate
    // sull'origine del cluster), poi le renderizza ciascuna al proprio offset.
    // "chiaveEntrata" è la mappa membro su cui il giocatore sta effettivamente
    // comparendo (quella passata al warp/porta che ha portato qui).
    async _caricaCluster(nomeCluster, chiaveEntrata, arrivoX, arrivoY, spawnId, sourceKey) {
      const cluster = CLUSTERS[nomeCluster];
      const chiavi  = Object.keys(cluster.mappe);

      // Bounding box del cluster in tile (coordinate reali del .world), per
      // calcolare l'origine da sottrarre a tutti gli offset (li porta vicino
      // allo zero, come per una mappa singola che parte da 0,0).
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const k of chiavi) {
        const b = cluster.mappe[k];
        minX = Math.min(minX, b.offsetX); minY = Math.min(minY, b.offsetY);
        maxX = Math.max(maxX, b.offsetX + b.w); maxY = Math.max(maxY, b.offsetY + b.h);
      }

      if (chiavi.length > 8 || (maxX - minX) * (maxY - minY) > 60000) {
        console.warn(`[Cluster] '${nomeCluster}' è grande (${chiavi.length} mappe, ` +
          `${maxX - minX}×${maxY - minY} tile): lo carico comunque, ma valutare in ` +
          `futuro una gestione dinamica (non tutte le mappe caricate insieme).`);
      }

      // Fetch di tutti i .tmj del cluster in parallelo.
      const tmjPerChiave = {};
      await Promise.all(chiavi.map(async k => {
        tmjPerChiave[k] = await leggiMappa(k);
      }));

      clusterOriginX = minX;
      clusterOriginY = minY;
      clusterBoxes   = {};
      mappaCorrente  = chiaveEntrata;
      // Fix 27 ott 2026 (segnalato da Luca: "la grafica sub rimane finché
      // non ricarico il browser"): _caricaMappaSingola() azzera subAttivo
      // in base a def.sub, ma questo ramo "cluster" (usato per TUTTE le
      // mappe fuse in un .world, es. interno_lago) non lo toccava mai —
      // tornando da lago_albano_profondo (sub:true) a una mappa del
      // cluster, subAttivo restava true per sempre (nessun cluster ha mai
      // sub:true, quindi qui è sempre false).
      subAttivo = false;
      this._aggiornaVisibilitaFollower();

      mapW     = maxX - minX;
      mapH     = maxY - minY;
      tileSize = 32;   // tutti i cluster attuali usano tileset outdoor 32×32

      // REGOLA DEL VUOTO: tutto bloccato di default, poi "ritagliamo" le celle
      // davvero coperte da una mappa membro con la SUA collisione locale.
      collGrid = Array.from({ length: mapH }, () => new Uint8Array(mapW).fill(1));
      eventiMappa = [];
      luciMappa = [];
      luciTile = [];
      const surfSetGlobale = new Set();
      const erbaSetGlobale = new Set();
      const ghiaccioSetGlobale = new Set();
      const mappeRilevabiliSet = new Set();
      erbaAltaIdPerMappa = {};
      const tuttiTilesets  = new Set();
      const infoPerChiave  = {};

      for (const k of chiavi) {
        const tmj = tmjPerChiave[k];
        const box = cluster.mappe[k];
        const offX = box.offsetX - minX;
        const offY = box.offsetY - minY;

        const tilesets = parseTilesets(tmj);
        for (const ts of tilesets) tuttiTilesets.add(ts.name);

        tmj.__bloccaVuoti = !!(MAPPE[k] && MAPPE[k].bloccaVuoti);
        const collLocale   = buildCollGrid(tmj);
        const eventiLocali = parseEventi(tmj);
        const luciLocali   = parseLuci(tmj);
        raccogliLuciTile(tmj, offX, offY);
        for (const luce of luciLocali) {
          luciMappa.push({
            x: luce.x + offX * tmj.tilewidth,
            y: luce.y + offY * tmj.tileheight,
            colore: luce.colore,
            raggio: luce.raggio,
          });
        }
        const surfLocali   = _buildSurfTiles(tmj, eventiLocali);
        const erbaLocale   = _buildErbaAltaTiles(tmj);
        const ghiaccioLocale = _buildIceTiles(tmj);
        erbaAltaIdPerMappa[k] = _erbaAltaIdMappa(eventiLocali);
        if (erbaLocale.size > 0) mappeRilevabiliSet.add(k);

        for (let r = 0; r < tmj.height; r++) {
          const rigaGlob = collGrid[offY + r];
          if (!rigaGlob) continue;
          for (let c = 0; c < tmj.width; c++) {
            if (offX + c >= 0 && offX + c < mapW) rigaGlob[offX + c] = collLocale[r][c];
          }
        }

        for (const ev of eventiLocali) {
          const evG = { ...ev, _mappaChiave: k };
          evG.tx += offX; evG.ty += offY;
          evG.x  += offX * tmj.tilewidth; evG.y += offY * tmj.tileheight;
          if (ev.tx0 !== undefined) {
            evG.tx0 += offX; evG.tx1 += offX;
            evG.ty0 += offY; evG.ty1 += offY;
          }
          eventiMappa.push(evG);
        }

        for (const s of surfLocali) {
          const [lx, ly] = s.split(',').map(Number);
          surfSetGlobale.add((lx + offX) + ',' + (ly + offY));
        }
        for (const s of erbaLocale) {
          const [lx, ly] = s.split(',').map(Number);
          erbaSetGlobale.add((lx + offX) + ',' + (ly + offY));
        }
        for (const s of ghiaccioLocale) {
          const [lx, ly] = s.split(',').map(Number);
          ghiaccioSetGlobale.add((lx + offX) + ',' + (ly + offY));
        }

        clusterBoxes[k]  = { offsetX: offX, offsetY: offY, w: tmj.width, h: tmj.height };
        infoPerChiave[k] = { tmj, tilesets, offX, offY };
        // NOTA: "città visitata" (MN Volo) si marca SOLO per la mappa in cui il
        // giocatore compare davvero (sotto, dopo lo spawn) o quando ci cammina
        // fisicamente sopra (vedi _sposta): caricare il cluster non deve marcare
        // come visitate città che il giocatore non ha ancora raggiunto, solo
        // perché condividono il file .world con quella di ingresso.
      }

      acquaSurf    = surfSetGlobale;
      erbaAltaAuto = erbaSetGlobale;
      mappeConErbaRilevabile = mappeRilevabiliSet;
      ghiaccioTiles = ghiaccioSetGlobale;
      muroNordTiles = new Set();   // feature solo interni (Grotta del Vulcano), mai nei cluster outdoor
      collisioniDirezionali = [];  // idem: feature solo interni (Antro Kyogre), mai nei cluster outdoor
      // Vedi _caricaMappaSingola: stessa logica, stavaSurfando "una tantum"
      // per la ripresa da salvataggio in Surf (PROBLEMA 4a).
      surfAttivo   = stavaSurfando;
      stavaSurfando = false;

      for (const name of tuttiTilesets) {
        const meta = TILESET_META[name];
        if (meta && meta.split) await this._caricaTilesetSplit(name);
      }

      const LAYER_NAMES  = ['ground', 'deco_sotto', 'deco_sott', 'edifici', 'sopra_testa'];
      const LAYER_DEPTHS = { ground: 0, deco_sotto: 1, deco_sott: 1, edifici: 2, sopra_testa: 50 };

      // Fuori dai confini si vede bosco, mai nero (come i "bordi" dei giochi
      // originali). Solo disegno: in quelle caselle non si cammina. Sotto a ogni
      // mappa resta un fondo nero, per i disegni che hanno buchi voluti (grotte).
      const bosco = this.add.tileSprite(0, 0, mapW * tileSize, mapH * tileSize, 'bordo-bosco').setOrigin(0).setDepth(-20);
      sfondoObjects.push(bosco);
      for (const k of chiavi) {
        const b = clusterBoxes[k];
        const fondo = this.add.rectangle(b.offsetX * tileSize, b.offsetY * tileSize, b.w * tileSize, b.h * tileSize, 0x000000).setOrigin(0).setDepth(-19);
        sfondoObjects.push(fondo);
      }

      // Depth PER TIPO di layer (non per mappa): così gli alberi/edifici di una
      // mappa non finiscono mai sopra il player quando è nella mappa accanto.
      for (const k of chiavi) {
        const { tmj, tilesets, offX, offY } = infoPerChiave[k];
        const offPxX = offX * tileSize;
        const offPxY = offY * tileSize;

        for (const tileLayer of tmj.layers.filter(l => l.type === 'tilelayer')) {
          const lName = tileLayer.name.toLowerCase().replace(/\s+/g, '_');
          let matchName = LAYER_NAMES.find(n => lName.includes(n));
          if (!matchName && lName.includes('livello')) matchName = 'ground';
          const depth = matchName ? (LAYER_DEPTHS[matchName] ?? 1) : 1;

          for (const ts of tilesets) {
            this._renderTileLayer(tileLayer.data, ts, depth, tmj.width, tmj.height, offPxX, offPxY);
          }
        }
      }

      this._ripristinaOggettiRaccolti();
      this._applicaPorteScomparse();
      this._applicaIndovinelliBunkerino();
      this._applicaCollisioniOggettiTerra();

      clusterAttivo = nomeCluster;   // da qui in poi il cluster è "attivo" a tutti gli effetti

      // Segna come "visitata" SOLO la città della mappa di ingresso (il player ci
      // compare davvero); le altre mappe del cluster si marcano quando ci si
      // cammina sopra fisicamente (vedi _sposta → _mappaSottoGiocatore).
      const comuneEntrata = MAPPA_COMUNE[chiaveEntrata];
      if (comuneEntrata && typeof stato !== 'undefined' && Array.isArray(stato.cittaVisitate) &&
          !stato.cittaVisitate.includes(comuneEntrata)) {
        stato.cittaVisitate.push(comuneEntrata);
      }

      // ── Punto di spawn (stessa priorità della mappa singola, ma ristretta
      // prima alla mappa membro di ingresso, per non pescare lo spawn "default"
      // di un'altra mappa dello stesso cluster). ──
      const boxEntrata = clusterBoxes[chiaveEntrata];
      let sx, sy;
      const spawnMatch = this._trovaSpawn(spawnId, sourceKey, false, chiaveEntrata);
      if (spawnMatch) {
        sx = spawnMatch.tx; sy = spawnMatch.ty;
      } else if (arrivoX !== undefined && arrivoY !== undefined) {
        sx = boxEntrata.offsetX + arrivoX; sy = boxEntrata.offsetY + arrivoY;
      } else if (MAPPE[chiaveEntrata].spawn) {
        sx = boxEntrata.offsetX + MAPPE[chiaveEntrata].spawn.tx;
        sy = boxEntrata.offsetY + MAPPE[chiaveEntrata].spawn.ty;
      } else {
        const spawnQualsiasi = this._trovaSpawn(null, null, true, chiaveEntrata);
        if (spawnQualsiasi) { sx = spawnQualsiasi.tx; sy = spawnQualsiasi.ty; }
        else { sx = boxEntrata.offsetX + Math.floor(boxEntrata.w / 2); sy = boxEntrata.offsetY + Math.floor(boxEntrata.h / 2); }
      }
      if (sx < 0 || sx >= mapW || sy < 0 || sy >= mapH) {
        sx = boxEntrata.offsetX + Math.floor(boxEntrata.w / 2);
        sy = boxEntrata.offsetY + Math.floor(boxEntrata.h / 2);
      }
      spawnGuard = { tx: sx, ty: sy };

      mappaInfo = { ...MAPPE[chiaveEntrata], mapW: boxEntrata.w, mapH: boxEntrata.h };
      if (typeof aggiornaBottoneVolo === 'function') aggiornaBottoneVolo(); // il tasto Volo dipende dal luogo
      if (mappaInfo.interno && !mappaInfo.biciConsentita) biciAttiva = false;   // niente bici in edifici/interni (punto 9) - eccezione Lega Pokémon

      // Camera sul bounding box dell'INTERO cluster (Parte 4): nessun ricalcolo
      // quando il player attraversa una cucitura interna.
      this.cameras.main.setZoom(this._zoomIdeale());
      this.cameras.main.setBounds(0, 0, mapW * tileSize, mapH * tileSize);

      this._posizionaPlayer(sx, sy);
      this._creaNpcStato();
      await this._creaSpritesNPC();
      this._creaLeggendari();
      this._creaCompagniPokemon();
      this._creaMassi();
      this._creaSpritesMassi();
      this._creaLuci();
      this._riapriCancelliPulsante();

      this._aggiornaLatLon();
      this._aggiornaEventoVicino();
      this._aggiornaVeloTempo();
      this._aggiornaVeloMeteo();
      this._controllaCutsceneSpawn();

      this._diagnosticaWarpInerti(nomeCluster);
    }

    // Renderizza UN layer-tile di UNA mappa (gestisce sia tileset normali che
    // "divisi" in fette) alla posizione (offPxX, offPxY) nello spazio di gioco.
    // Con offPxX=offPxY=0 e wLocal/hLocal = mapW/mapH è il comportamento di
    // sempre per una mappa singola.
    _renderTileLayer(data1d, ts, depth, wLocal, hLocal, offPxX, offPxY) {
      if (ts.split) {
        this._renderSplitLayer(data1d, ts, depth, wLocal, hLocal, offPxX, offPxY);
        return;
      }
      if (!data1d.some(gid => gid >= ts.firstgid && gid < ts.nextGid)) return;
      const data2d = [];
      let hasTiles = false;
      for (let r = 0; r < hLocal; r++) {
        const row = [];
        for (let c = 0; c < wLocal; c++) {
          const gid = data1d[r * wLocal + c];
          if (gid >= ts.firstgid && gid < ts.nextGid) {
            row.push(gid - ts.firstgid);
            hasTiles = true;
          } else {
            row.push(-1);
          }
        }
        data2d.push(row);
      }
      if (!hasTiles) return;

      const map = this.make.tilemap({ data: data2d, tileWidth: ts.tw, tileHeight: ts.th });
      const tileset = map.addTilesetImage('ts', ts.key, ts.tw, ts.th, 0, 0);
      const layer = map.createLayer(0, tileset);
      if (layer) {
        if (ts.tw !== tileSize) layer.setScale(tileSize / ts.tw);
        if (offPxX || offPxY) layer.setPosition(offPxX, offPxY);
        layer.setDepth(depth);
        layerObjects.push({ layer, lo: 0, depth, offPxX, offPxY });
        if (ts.name === 'Sea') this._registraAcquaAnimata(layer, data2d);
        else if (CASCATA_TILESETS.includes(ts.name)) this._registraCascataAnimata(layer, data2d);
        else if (FIORI_TILESETS.includes(ts.name)) this._registraFioriAnimati(layer, data2d);
        else if (GRANDI_ANIMATI[ts.name]) this._registraGrandi(layer, data2d, GRANDI_ANIMATI[ts.name]);
        else if (ts.name === 'spiaggia_animata_onde') this._registraSpiaggiaAnimata(layer, data2d);
        else if (ts.name === 'lava_animata_v2') this._registraLavaAnimata(layer, data2d);
      }
    }

    // Registra le celle di un layer "Sea" per l'animazione (vedi acquaAnimTiles
    // in cima al file): per ogni tile piazzato calcola riga/posizione-nel-blocco
    // nel PNG del tileset, così _animaAcqua può far scorrere i fotogrammi. La
    // posizione mondo (wx,wy) è salvata una volta sola: serve a _animaAcqua per
    // capire quali celle sono a schermo, senza doverla ricalcolare ad ogni tick.
    _registraAcquaAnimata(layer, data2d) {
      for (let ty = 0; ty < data2d.length; ty++) {
        const row = data2d[ty];
        for (let tx = 0; tx < row.length; tx++) {
          const local = row[tx];
          if (local < 0) continue;
          const r   = Math.floor(local / 24);
          const pos = local % 24 % 3;
          if (r === 0 && pos === 1) continue;   // pezzo identico in tutti i fotogrammi: non serve riscriverlo
          const wx = layer.tileToWorldX(tx);
          const wy = layer.tileToWorldY(ty);
          acquaAnimTiles.push({ layer, tx, ty, r, pos, wx, wy, tipo: 'sea' });
        }
      }
    }

    // Registra le celle di un layer "Waterfall"/"Waterfall crest"/"Waterfall
    // bottom" (Percorso 5): tileset molto più semplice di Sea, solo 4 fotogrammi
    // in fila (nessuna variante di forma/bordo, sempre la stessa colonna
    // d'acqua) — basta far scorrere l'indice locale 0→1→2→3→0.
    _registraCascataAnimata(layer, data2d) {
      for (let ty = 0; ty < data2d.length; ty++) {
        const row = data2d[ty];
        for (let tx = 0; tx < row.length; tx++) {
          const local = row[tx];
          if (local < 0) continue;
          const wx = layer.tileToWorldX(tx);
          const wy = layer.tileToWorldY(ty);
          acquaAnimTiles.push({ layer, tx, ty, wx, wy, tipo: 'wf' });
        }
      }
    }

    // Registra le celle di un layer "spiaggia_animata_onde" (Lago di Albano/
    // Lago di Albano interno/Lago di Nemi): stesso principio autotile di
    // "Sea" (riga = forma del bordo, blocco di 3 colonne = un fotogramma),
    // ma qui ogni forma occupa un BLOCCO 3×3 (9 tile) invece di una singola
    // riga, e i fotogrammi sono 6 invece di 8 (18 colonne ÷ 3, non 24 ÷ 3).
    // La riga 0 del tileset è la legenda/anteprima di Tiled: non viene mai
    // piazzata su una mappa, quindi non serve escluderla esplicitamente.
    _registraSpiaggiaAnimata(layer, data2d) {
      for (let ty = 0; ty < data2d.length; ty++) {
        const row = data2d[ty];
        for (let tx = 0; tx < row.length; tx++) {
          const local = row[tx];
          if (local < 0) continue;
          const r   = Math.floor(local / 18);
          const pos = local % 18 % 3;
          const wx = layer.tileToWorldX(tx);
          const wy = layer.tileToWorldY(ty);
          acquaAnimTiles.push({ layer, tx, ty, r, pos, wx, wy, tipo: 'spiaggia' });
        }
      }
    }

    // Registra le celle di un layer "lava_animata_v2" (Grotta del Vulcano):
    // stesso principio di spiaggia_animata_onde, ma 48 colonne ÷ 3 = 16
    // fotogrammi invece di 6 (tileset più grande, bolle di lava più varie).
    _registraLavaAnimata(layer, data2d) {
      for (let ty = 0; ty < data2d.length; ty++) {
        const row = data2d[ty];
        for (let tx = 0; tx < row.length; tx++) {
          const local = row[tx];
          if (local < 0) continue;
          const r   = Math.floor(local / 48);
          const pos = local % 48 % 3;
          const wx = layer.tileToWorldX(tx);
          const wy = layer.tileToWorldY(ty);
          acquaAnimTiles.push({ layer, tx, ty, r, pos, wx, wy, tipo: 'lava' });
        }
      }
    }

    // Registra le celle di un layer "fiori_*_animati" (vedi FIORI_TILESETS):
    // stesso schema delle cascate, 8 fotogrammi in fila, indice locale
    // 0→1→…→7→0 in sync con acquaFrame (che già cicla su 8 valori).
    _registraFioriAnimati(layer, data2d) {
      for (let ty = 0; ty < data2d.length; ty++) {
        const row = data2d[ty];
        for (let tx = 0; tx < row.length; tx++) {
          const local = row[tx];
          if (local < 0) continue;
          const wx = layer.tileToWorldX(tx);
          const wy = layer.tileToWorldY(ty);
          acquaAnimTiles.push({ layer, tx, ty, wx, wy, tipo: 'fiori' });
        }
      }
    }

    // Timer chiamato periodicamente (vedi create()): fa avanzare il fotogramma
    // globale dell'acqua e riscrive le celle registrate VISIBILI in camera (più
    // un margine). Su cluster grandi (es. Castelli_lakes, più laghi uniti) le
    // celle acqua totali possono essere migliaia: riscriverle TUTTE ad ogni tick,
    // comprese quelle fuori schermo, blocca il thread principale abbastanza da
    // sembrare che il gioco si sia impallato — da qui il filtro sulla vista.
    _registraGrandi(layer, data2d, def) {
      data2d.forEach((riga, ty) => riga.forEach((local, tx) => {
        if (local >= 0) grandiAnimTiles.push({ layer, tx, ty, def, base: local % def.caselle, wx: layer.tileToWorldX(tx), wy: layer.tileToWorldY(ty) });
      }));
    }

    _animaGrandi() {
      if (!grandiAnimTiles.length) return;
      grandiFrame = (grandiFrame + 1) % 840;
      const v = this.cameras.main.worldView, m = 64;
      for (const c of grandiAnimTiles) {
        if (c.wx < v.x - m || c.wx > v.right + m || c.wy < v.y - m || c.wy > v.bottom + m) continue;
        c.layer.putTileAt(c.base + (grandiFrame % c.def.fotogrammi) * c.def.caselle, c.tx, c.ty);
      }
    }

    _animaAcqua() {
      if (!acquaAnimTiles.length) return;
      // Contatore comune a 48 (mcm di 4/6/8/16, i vari cicli usati sotto): ogni
      // tipo applica il proprio modulo, così più tileset con un numero diverso
      // di fotogrammi restano tutti sincronizzati sullo stesso timer.
      acquaFrame = (acquaFrame + 1) % 48;
      const cam = this.cameras.main;
      const margine = 64;   // px, un paio di tile oltre il bordo schermo
      const vx0 = cam.worldView.x - margine, vx1 = cam.worldView.right + margine;
      const vy0 = cam.worldView.y - margine, vy1 = cam.worldView.bottom + margine;
      // Alcune celle (bordi/incroci acqua-cascata, es. Percorso 5) puntano a un
      // indice che Phaser non riesce a risolvere e lancia un'eccezione: presa
      // dentro update() dello scene loop, un errore non gestito qui blocca
      // l'INTERO gioco (rendering, movimento, tutto), non solo l'animazione —
      // da qui il try/catch: la cella "rotta" si salta invece di impallare
      // tutta la partita (segnalato dall'utente su Percorso 5, sessione 10 agosto).
      let scartate = null;
      for (const c of acquaAnimTiles) {
        if (c.wx < vx0 || c.wx > vx1 || c.wy < vy0 || c.wy > vy1) continue;
        const nuovoLocal = (c.tipo === 'wf') ? (acquaFrame % 4)
          : (c.tipo === 'fiori') ? (acquaFrame % 8)
          : (c.tipo === 'spiaggia') ? (c.r * 18 + (acquaFrame % 6) * 3 + c.pos)
          : (c.tipo === 'lava') ? (c.r * 48 + (acquaFrame % 16) * 3 + c.pos)
          : (c.r * 24 + (acquaFrame % 8) * 3 + c.pos);
        try {
          c.layer.putTileAt(nuovoLocal, c.tx, c.ty);
        } catch (e) {
          console.warn('[Acqua] Cella non animabile, la escludo:', c.tx, c.ty, e.message);
          (scartate || (scartate = [])).push(c);
        }
      }
      if (scartate) acquaAnimTiles = acquaAnimTiles.filter(c => !scartate.includes(c));
    }

    // Diagnostica (solo console, F12): elenca i warp/uscita resi inerti da un
    // cluster (Parte 6) che risultano ancora bloccanti — da sistemare in Tiled.
    _diagnosticaWarpInerti(nomeCluster) {
      const problemi = [];
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'uscita' && ev.tipo !== 'warp') continue;
        const destChiave = risolviMappa(ev.props && ev.props.destinazione);
        if (!destChiave || trovaCluster(destChiave) !== nomeCluster) continue;   // non è una cucitura

        const box = clusterBoxes[ev._mappaChiave];
        const celle = (ev.tx0 !== undefined)
          ? (() => { const arr = []; for (let ty = ev.ty0; ty <= ev.ty1; ty++) for (let tx = ev.tx0; tx <= ev.tx1; tx++) arr.push({ tx, ty }); return arr; })()
          : [{ tx: ev.tx, ty: ev.ty }];

        for (const c of celle) {
          if (collGrid[c.ty] && collGrid[c.ty][c.tx] === 1) {
            const localTx = box ? c.tx - box.offsetX : c.tx;
            const localTy = box ? c.ty - box.offsetY : c.ty;
            problemi.push(`${ev._mappaChiave} (${localTx}, ${localTy})`);
          }
        }
      }
      if (problemi.length) {
        console.warn(`[Cluster] '${nomeCluster}': warp resi inerti ma ancora bloccanti ` +
          `(da sistemare in Tiled — terreno non calpestabile sulla vecchia casella warp):`, problemi);
      }
    }

    /* ────────── SPAWN / DIREZIONI ────────── */

    // Normalizza una direzione (italiano/inglese) in nord|sud|est|ovest
    _normDir(d) {
      const m = {
        sud: 'sud', down: 'sud', s: 'sud',
        nord: 'nord', up: 'nord', n: 'nord',
        est: 'est', right: 'est', e: 'est',
        ovest: 'ovest', left: 'ovest', o: 'ovest', w: 'ovest',
      };
      return m[String(d || '').toLowerCase()] || 'sud';
    }

    // Direzione → animazione del player-sheet (up/down/left/right)
    _faceAnim(dir) {
      return { nord: 'up', sud: 'down', est: 'right', ovest: 'left' }[dir] || 'down';
    }

    // Frame base nello spritesheet NPC (32×48, righe: sud/ovest/est/nord)
    _npcFrameBase(dir) {
      return { sud: 0, ovest: 4, est: 8, nord: 12 }[dir] ?? 0;
    }

    // Crea (una sola volta per texture, cache su this._npcAnimCache) le 4
    // animazioni di cammino sud/ovest/est/nord per una texture NPC, con la
    // STESSA griglia 32×48 a 4 colonne × 4 righe del player-sheet. Le anim
    // sono chiavate col texKey così non si mischiano mai fra sprite diversi
    // (a differenza delle anim del player, che sono legate a 'player-red').
    _assicuraAnimNpc(texKey) {
      if (!this._npcAnimCache) this._npcAnimCache = {};
      if (this._npcAnimCache[texKey]) return;
      this._npcAnimCache[texKey] = true;
      // Ciclo di cammino completo (4 frame) nel tempo di DUE passi NPC (170ms
      // ciascuno), come per il player: stesso "peso" visivo del passo.
      const FRAME_RATE_CAMMINATA_NPC = 4 * 1000 / (170 * 2);
      const GRUPPI = [
        ['sud', [0, 1, 2, 3]], ['ovest', [4, 5, 6, 7]],
        ['est', [8, 9, 10, 11]], ['nord', [12, 13, 14, 15]],
      ];
      for (const [dir, frames] of GRUPPI) {
        const key = `npc-${texKey}-walk-${dir}`;
        if (!this.anims.exists(key)) {
          this.anims.create({
            key,
            frames: this.anims.generateFrameNumbers(texKey, { frames }),
            frameRate: FRAME_RATE_CAMMINATA_NPC, repeat: -1,
          });
        }
      }
    }

    // Imposta il frame/animazione giusta SULLA TEXTURE DELL'NPC. In cammino
    // fa girare il vero ciclo a 4 frame (come il player), non un singolo
    // frame statico alternato (che dava l'effetto "vola" invece di camminare).
    _setNpcFrame(spr, dir, camminando) {
      if (!spr) return;
      const base = this._npcFrameBase(dir);
      if (camminando) {
        const texKey = spr.texture && spr.texture.key;
        if (texKey) {
          this._assicuraAnimNpc(texKey);
          const key = `npc-${texKey}-walk-${dir}`;
          if (!spr.anims || !spr.anims.isPlaying || !spr.anims.currentAnim || spr.anims.currentAnim.key !== key) {
            try { spr.play(key); } catch (_) { try { spr.setFrame(base); } catch (_) {} }
          }
          return;
        }
      }
      if (spr.anims && spr.anims.isPlaying) spr.anims.stop();
      try { spr.setFrame(base + 1); } catch (_) {}
    }

    // Direzione → delta tile
    _dirDelta(dir) {
      return ({
        nord: { dx: 0, dy: -1 }, sud: { dx: 0, dy: 1 },
        est: { dx: 1, dy: 0 }, ovest: { dx: -1, dy: 0 },
      })[dir] || { dx: 0, dy: 0 };
    }

    // Da una stringa di pattuglia ("NS", "EO", ecc.) a un ciclo di direzioni
    _dirCiclo(raw) {
      const s = String(raw || '').toLowerCase();
      if (s === 'ns' || s === 'sn') return ['nord', 'sud'];
      if (s === 'eo' || s === 'oe' || s === 'ew' || s === 'we') return ['est', 'ovest'];
      // "random"/"tutte" (19 ott 2026, richiesta Luca per i grunt GdF
      // dell'Antro di Kyogre): trainer FERMI che guardano a turno in tutte
      // e 4 le direzioni, invece delle sole 2 di una pattuglia N-S/E-O —
      // vedi _aggiornaNPC, che per questi sceglie la prossima direzione a
      // caso invece di ciclarle in ordine fisso.
      if (s === 'random' || s === 'tutte') return ['nord', 'sud', 'est', 'ovest'];
      return null;
    }

    // Cerca lo spawn giusto fra gli oggetti spawn della mappa corrente.
    // Gestisce sia "spawn" che il refuso "spwan". In modalità cluster,
    // "soloMappa" restringe la ricerca alla mappa membro di ingresso (per non
    // pescare uno spawn "default" di un'ALTRA mappa dello stesso cluster);
    // se non trova nulla lì, ripiega sulla ricerca nell'intero cluster.
    _trovaSpawn(spawnId, sourceKey, permettiPrimo, soloMappa) {
      const centro = (ev) => ({
        tx: (ev.tx0 !== undefined) ? Math.floor((ev.tx0 + ev.tx1) / 2) : ev.tx,
        ty: (ev.ty0 !== undefined) ? Math.floor((ev.ty0 + ev.ty1) / 2) : ev.ty,
      });

      // Ignora gli spawn FUORI dai limiti della mappa: capita di lasciare in Tiled
      // oggetti orfani (es. dopo aver ridimensionato la mappa) e atterrarci sopra
      // significherebbe spawnare il giocatore fuori schermo, invisibile e bloccato.
      let spawns = eventiMappa
        .filter(e => e.tipo === 'spawn' || e.tipo === 'spwan')
        .filter(e => {
          const c = centro(e);
          return c.tx >= 0 && c.tx < mapW && c.ty >= 0 && c.ty < mapH;
        });
      // Se è richiesta una mappa precisa (soloMappa), la restrizione vale
      // SEMPRE, anche a lista vuota — MAI ripiegare silenziosamente su uno
      // spawn di un'ALTRA mappa del cluster (bug reale trovato sess. 19 set
      // 2026: un singolo spawn "invisibile" a runtime su frascati_centro
      // faceva atterrare il giocatore sul primo spawn di TUTTO il cluster,
      // cioè quello di Percorso 3 — che non c'entrava niente). Con la lista
      // vuota si passa null al chiamante, che ha il suo fallback più
      // localizzato (centro della mappa giusta), mai una mappa a caso.
      if (soloMappa) {
        spawns = spawns.filter(s => s._mappaChiave === soloMappa);
      }
      if (spawns.length === 0) return null;

      // 1) spawn_id esplicito (match esatto)
      if (spawnId) {
        const ns = normTxt(spawnId);
        const m = spawns.find(s => normTxt(s.id) === ns);
        if (m) return centro(m);
        // 1b) match tollerante: uno contiene l'altro (gestisce nomi non allineati
        //     tipo spawn_id "da_frascati_sud" ↔ spawn "Da Frascati")
        if (ns.length > 3) {
          const f = spawns.find(s => {
            const si = normTxt(s.id);
            return si.length > 3 && (si.includes(ns) || ns.includes(si));
          });
          if (f) return centro(f);
        }
      }
      // 2) spawn il cui id cita la mappa di provenienza
      if (sourceKey) {
        const tokens = [normTxt(sourceKey)];
        if (MAPPE[sourceKey]) tokens.push(nomeMappaDaFile(MAPPE[sourceKey].file));
        const m = spawns.find(s => {
          const ns = normTxt(s.id);
          return tokens.some(t => t && t.length > 3 && (ns.includes(t) || t.includes(ns)));
        });
        if (m) return centro(m);
      }
      // 3) spawn di default
      const def = spawns.find(s => normTxt(s.id) === 'default');
      if (def) return centro(def);
      // 4) primo spawn (solo se richiesto)
      if (permettiPrimo) return centro(spawns[0]);
      return null;
    }

    /* ────────── STATO NPC / TRAINER (Fix 4) ────────── */

    _creaNpcStato() {
      // Auto-sincronizza osservatorio_confronto_attivo da camilla_invito_vista
      // PRIMA di decidere chi è visibile: serve per i salvataggi già esistenti
      // prima che questo flag esistesse (avevano solo camilla_invito_vista=true,
      // mai passato di qui) — va fatto qui, non solo nel trigger, altrimenti
      // Camilla/i grunt restano invisibili fino al prossimo _rigeneraNpc()
      // anche dopo che il flag si è auto-sincronizzato altrove (bug, sess. 17
      // set 2026, scoperto correggendo la visibilità gate→premio).
      if (typeof stato !== 'undefined' && stato.flags &&
          stato.flags.camilla_invito_vista && !stato.flags.osservatorio_confronto_vista) {
        stato.flags.osservatorio_confronto_attivo = true;
      }
      // Stesso self-heal per il boss finale del 2F (sess. 18 set 2026): il
      // boss + le sue comparse (ricercatori/grunt) sono visibili da quando
      // il CoTrAL è scoperto fino a quando non lo batti — niente gate,
      // condizione unica gestita a mano per evitare lo stesso bug di prima.
      if (typeof stato !== 'undefined' && stato.flags &&
          stato.flags.osservatorio_cotral_scoperto && !stato.flags.osservatorio_boss_finale_sconfitto &&
          stato.flags.osservatorio_boss_area_attiva === undefined) {
        stato.flags.osservatorio_boss_area_attiva = true;
      }
      npcStato = [];
      for (const ev of eventiMappa) {
        const isLeg = (ev.tipo === 'pokemon leggendario' || ev.tipo === 'leggendario');
        const isLegAmbientale = (ev.tipo === 'leggendario_ambientale');
        if (ev.tipo !== 'npc' && ev.tipo !== 'trainer' && !isLeg && !isLegAmbientale) continue;

        // Leggendario "ambientale" (es. Latios/Latias nel Tunnel Roccioso 4F,
        // sessione 6 agosto): solido come un NPC normale, ma NON interagibile
        // via [A] (non passa da _eventoInCasella) — serve solo come scenografia
        // finché una scena dedicata (es. avviaLatiosLatiasScena) non lo rimuove
        // per sempre. Una volta "scappati" (flag), non ricompare più qui: da
        // quel momento diventano roaming (vedi _checkRoamingLatiosLatias).
        if (isLegAmbientale) {
          // Condizione opzionale (es. "zapdos_montepo3_visibile", sess. Maso/
          // Zapdos): permette di far apparire/sparire l'ambientale a comando
          // dalla cutscene, oltre ai due casi fissi (Latios/Latias, cani) già
          // gestiti sotto.
          const condAmb = ev.props.condizione || ev.props.richiede;
          if (condAmb && !verificaCondizione(condAmb).ok) continue;
          const legId = legIdDaEv(ev);
          if (!legId) continue;
          if ((legId === 380 || legId === 381) && typeof stato !== 'undefined' && stato.flags && stato.flags.latiosLatiasRoaming) continue;
          if ((legId === 243 || legId === 244 || legId === 245) && typeof stato !== 'undefined' && stato.flags && stato.flags.caniLeggendariRoaming) continue;
          npcStato.push({
            ev, tipo: 'leggendario_ambientale', id: ev.id || '',
            legId, tx: ev.tx, ty: ev.ty, homeTx: ev.tx, homeTy: ev.ty,
            dir: 'sud', movimento: 'fisso', sprite: null,
          });
          continue;
        }

        // Leggendario sulla mappa (es. i Regi negli antri): solido + interagibile.
        // Sparisce se già catturato o scomparso. Lo sprite è quello PokéAPI.
        if (isLeg) {
          const cond = ev.props.condizione || ev.props.richiede;
          if (cond && !verificaCondizione(cond).ok) continue;
          const legId = legIdDaEv(ev);
          if (!legId) continue;
          if ((typeof legCatturato === 'function' && legCatturato(legId)) ||
              (typeof legScomparso === 'function' && legScomparso(legId))) continue;
          // "addormentato" (es. Snorlax): blocca il passaggio ma NON si può
          // sfidare finché non lo svegli con l'oggetto giusto (default: flauto).
          const addormentato = ev.props.addormentato === true || ev.props.addormentato === 'true';
          npcStato.push({
            ev, tipo: 'leggendario', id: ev.id || '',
            legId, livello: parseInt(ev.props.livello || '50', 10) || 50,
            tx: ev.tx, ty: ev.ty, homeTx: ev.tx, homeTy: ev.ty,
            dir: this._normDir(ev.props.direzione), movimento: 'fisso',
            patuglia: false, dirCiclo: ['sud'], cicloIdx: 0, raggio: 0,
            timer: 0, sprite: null, inMovimento: false,
            addormentato, svegliaCon: ev.props.sveglia_con || 'flauto',
          });
          continue;
        }

        // NPC/trainer condizionati:
        //  - "gate": è un BLOCCO → compare SOLO finché la condizione NON è soddisfatta
        //    (es. guardiano che sparisce quando hai finito la Lega).
        //  - altrimenti è un personaggio "premio" → compare SOLO quando la condizione È vera
        //    (es. Il Solitario post-Lega, l'NPC che appare dopo la sua sconfitta).
        const cond = ev.props.condizione || ev.props.richiede;
        if (cond) {
          const isGate = (ev.props.gate === true || ev.props.gate === 'true');
          // MODALITA_TEST: i gate (blocchi) non fermano mai il giocatore, per
          // poter testare le mappe senza dover soddisfare le condizioni reali
          // (es. medaglie). I "premio" (compaiono solo se la condizione è
          // vera) restano invariati: non è quello che serve testare qui.
          // ECCEZIONE (noTestBypass:true): gate che fanno parte di una scena/
          // cerchio narrativo (es. Rocca di Papa "Baso è via") — se sparissero
          // sempre in test non si potrebbe testare la scena stessa che li usa.
          const niega = (ev.props.noTestBypass === true || ev.props.noTestBypass === 'true');
          const bypassTest = isGate && !niega && typeof MODALITA_TEST !== 'undefined' && MODALITA_TEST;
          const ok = bypassTest ? true : verificaCondizione(cond).ok;
          if (isGate ? ok : !ok) continue;   // gate sparisce se ok; premio appare solo se ok
        }
        // Il campione SPECIALE, una volta sconfitto, sparisce (resta l'NPC post-battaglia)
        if (ev.tipo === 'trainer' && (ev.props.speciale === true || ev.props.speciale === 'true')) {
          const battuto = trainerBattuti.has(ev.id) ||
            (stato.allenatoriBattuti && stato.allenatoriBattuti.includes(ev.id));
          if (battuto) continue;
        }

        const dirCiclo = this._dirCiclo(ev.props.direzione);
        const patuglia = ev.props.pattuglia === true || ev.props.pattuglia === 'true' ||
                         ev.props.patuglia === true || ev.props.patuglia === 'true';
        const direzioneCasuale = String(ev.props.direzione || '').toLowerCase() === 'random' ||
                                  String(ev.props.direzione || '').toLowerCase() === 'tutte';
        let dir = this._normDir(ev.props.direzione);
        if (patuglia && dirCiclo) dir = dirCiclo[Math.floor(Math.random() * dirCiclo.length)];

        npcStato.push({
          ev,
          tipo: ev.tipo,
          id: ev.id || '',
          tx: ev.tx, ty: ev.ty,
          homeTx: ev.tx, homeTy: ev.ty,
          dir,
          movimento: this._movimentoNpc(ev),
          patuglia: !!(patuglia && dirCiclo),
          dirCiclo: dirCiclo || ['nord', 'sud'],
          direzioneCasuale,
          cicloIdx: 0,
          raggio: parseInt(ev.props.raggio || (ev.props.movimento ? '3' : '2'), 10),
          timer: Math.floor(Math.random() * 75),   // sfasa i timer per non muoverli all'unisono
          sprite: null,
          inMovimento: false,
        });
      }
      // Assuntina (gdf_gate_nemi) si scansa una volta per sempre dopo la
      // cutscene 'gdf_gate_nemi_passa' (18 ott 2026): niente campo generico
      // per "NPC spostato in modo permanente" nel motore, caso singolo
      // gestito qui a mano come gli altri self-heal sopra.
      if (typeof stato !== 'undefined' && stato.flags && stato.flags.nemi_museo_aperto) {
        const stAssuntina = npcStato.find(s => s.id === 'gdf_gate_nemi');
        if (stAssuntina) {
          stAssuntina.tx += 1; stAssuntina.homeTx += 1;
          stAssuntina.dir = 'ovest';
        }
      }
    }

    /* ══════════════════════════════════════════════════════════
       MASSI SPINGIBILI (puzzle MN Forza — sess. 37)
       Oggetto Tiled type:"masso" (id univoco). Solido finché non lo spingi
       camminandoci contro CON la MN Forza: si sposta di una casella nella
       direzione in cui lo spingi, se la casella oltre è libera. La posizione
       spostata NON è persistita: lasciando la stanza (warp) e rientrando, il
       puzzle si resetta e i massi tornano alla posizione originale di Tiled
       (sess. 6 agosto, richiesta esplicita — i pulsanti/cancelli collegati
       restano invece permanenti, vedi _controllaPulsante).
       ══════════════════════════════════════════════════════════ */

    _creaMassi() {
      massiStato = [];
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'masso') continue;
        // Chiave con prefisso mappa (solo per i log/debug ora: la posizione
        // NON è più persistita, vedi sotto). L'id Tiled grezzo non basterebbe
        // comunque, perché non è univoco fra mappe diverse.
        const id = `masso_${ev._mappaChiave || mappaCorrente}_${ev.id != null ? ev.id : ev.tx + '_' + ev.ty}`;
        // Il puzzle si resetta ogni volta che si lascia la stanza (uscendo con
        // un warp e rientrando, o cambiando piano): i massi tornano SEMPRE
        // alla posizione originale di Tiled, non c'è persistenza in stato.
        massiStato.push({ id, chiave: id, tx: ev.tx, ty: ev.ty, sprite: null, stanza: ev.props.stanza || null });

        // Il level designer ha dipinto a mano il masso anche come tile nel
        // layer "edifici" (GID fisso) alla stessa cella dell'oggetto Tiled,
        // in aggiunta allo sprite dinamico 'obj-masso' creato sopra da
        // _creaSpritesMassi(). Va rimosso SEMPRE, anche se il masso non è mai
        // stato spinto in questa sessione: altrimenti resta un "fantasma"
        // dipinto sulla cella originale ogni volta che la mappa si ricarica
        // (entrando/uscendo dalla stanza), indipendentemente da dove si trova
        // davvero il masso adesso.
        this._rimuoviTileOstacoloMN(ev.tx, ev.ty, ev._mappaChiave, 'forza');
      }
      this._campiPosaMassi();
      if (massiStato.length > 0) {
        console.log('[Masso] ricreati (posizione originale):', massiStato.map(m => `${m.id}@${m.tx},${m.ty}`));
      }
    }

    // Rimuove il GID dipinto a mano nel layer "edifici" (depth 2) alla cella
    // (tx,ty) DICHIARATA in Tiled per l'oggetto masso — coordinate globali,
    // convertite in locali-al-layer se la mappa fa parte di un cluster.
    // Rimuove il tile-ostacolo (vedi TILE_OSTACOLO_MN) alla cella (tx,ty)
    // della mappa "mappaChiave": cerca SOLO tra i layer non-ground di QUELLA
    // STESSA mappa (mai altre mappe dello stesso cluster — bug grave trovato
    // in sessione: senza questo filtro per offset si cancellavano tile a
    // caso su TUTTE le mappe del cluster, "buchi neri" sparsi ovunque), e
    // SOLO dal layer dove il tile combacia esattamente con quello atteso —
    // mai da un altro layer solo perché un tile qualunque c'è.
    _rimuoviTileOstacoloMN(tx, ty, mappaChiave, chiaveOstacolo) {
      const attesi = TILE_OSTACOLO_MN[chiaveOstacolo];
      if (!attesi) return;
      let lx = tx, ly = ty, offPxX = 0, offPxY = 0;
      if (clusterAttivo && mappaChiave && clusterBoxes[mappaChiave]) {
        const box = clusterBoxes[mappaChiave];
        lx = tx - box.offsetX; ly = ty - box.offsetY;
        offPxX = box.offsetX * tileSize; offPxY = box.offsetY * tileSize;
      }
      for (const o of layerObjects) {
        if (!o.depth) continue;   // depth 0/undefined = "ground": mai toccarlo
        if ((o.offPxX || 0) !== offPxX || (o.offPxY || 0) !== offPxY) continue;   // solo questa mappa
        if (!o.layer || typeof o.layer.getTileAt !== 'function') continue;
        const tile = o.layer.getTileAt(lx, ly);
        if (tile && attesi.includes(tile.index)) {
          o.layer.removeTileAt(lx, ly);
          return;   // trovato sul layer giusto: fatto, non tocca gli altri
        }
      }
    }

    _creaSpritesMassi() {
      for (const m of massiStato) {
        const px = m.tx * tileSize + tileSize / 2;
        const py = (m.ty + 1) * tileSize;
        const spr = this.add.sprite(px, py, 'obj-masso', 0).setOrigin(0.5, 1).setDepth(15);
        if (tileSize < 32) spr.setScale(tileSize / 32);
        m.sprite = spr;
        massiSprites.push(spr);
      }
    }

    // Punti luce del layer "luci" (finestre/lampioni): due cerchi per punto
    // (bagliore largo e tenue + nucleo piccolo e pieno), colorati dalla
    // proprietà "colore" dell'oggetto Tiled. Nascosti finché non è notte
    // (vedi _aggiornaVisibilitaLuci, richiamata da _aggiornaVeloTempo).
    _creaLuci() {
      if (this._luciSprites) {
        for (const s of this._luciSprites) s.destroy();
      }
      this._luciSprites = [];
      if (!this.textures.exists('alone-luce')) {
        const tela = this.textures.createCanvas('alone-luce', 128, 128), c = tela.getContext();
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(0, 0, 128, 128); tela.refresh();
      }
      // Lampione: cono che si allarga dal vetro fino a terra, con la pozza di luce in fondo.
      if (!this.textures.exists('cono-lampione')) {
        const L = 144, H = 112, tela = this.textures.createCanvas('cono-lampione', L, H), c = tela.getContext();
        const d = c.createImageData(L, H);
        for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
          const dx = x + 0.5 - L / 2, largo = 8 + y * 0.56;
          const cono = Math.max(0, 1 - (dx / largo) ** 2) ** 1.4 * (0.95 - 0.6 * Math.min(1, y / 70)) * Math.min(1, Math.max(0, (92 - y) / 30));
          const pozza = Math.max(0, 1 - (dx / 68) ** 2 - ((y - 76) / 34) ** 2) ** 1.3 * 0.6;
          const i = (y * L + x) * 4;
          d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
          d.data[i + 3] = 255 * (1 - (1 - cono) * (1 - pozza));
        }
        c.putImageData(d, 0, 0); tela.refresh();
      }
      for (const luce of luciMappa) {
        let colore = 0xffd27f;
        try { colore = Phaser.Display.Color.HexStringToColor(luce.colore).color; } catch (e) {}
        // Alone morbido che "schiarisce" quello che ha sotto: sta SOPRA la
        // tinta della notte, così illumina davvero.
        const bagliore = this.add.image(luce.x, luce.y, 'alone-luce').setDepth(10000.5)
          .setTint(colore).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55).setScale((luce.raggio || 44) / 64);
        const nucleo = this.add.image(luce.x, luce.y, 'alone-luce').setDepth(10000.5)
          .setTint(colore).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.6).setScale((luce.raggio || 44) / 220);
        this._luciSprites.push(bagliore, nucleo);
      }
      this._creaLuciTile();
      this._aggiornaVisibilitaLuci();
    }

    // Finestre e lampioni (vedi raccogliLuciTile). I vetri accesi stanno SOPRA la
    // tinta della notte, tutti in un solo Blitter (veloce anche con centinaia);
    // ogni finestra ha poi un alone leggero, i lampioni un cono di luce verso terra.
    _creaLuciTile() {
      if (this._vetriAccesi) this._vetriAccesi.destroy();
      for (const s of this._sagome || []) s.destroy();
      this._sagome = [];
      this._celleAccese = new Set();
      this._vetriAccesi = this.add.blitter(0, 0, 'finestre-accese').setDepth(10000.3).setVisible(false);
      const alone = (g, x, y, raggioX, raggioY, alpha, colore) => {
        const a = this.add.image(x, y, 'alone-luce').setDepth(10000.5).setTint(colore).setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(alpha).setScale(raggioX / 64, raggioY / 64).setVisible(false);
        g.aloni.push(a); this._luciTileSprites.push(a);
      };
      for (const s of this._luciTileSprites || []) s.destroy();
      this._luciTileSprites = [];
      for (const g of luciTile) {
        g.aloni = [];
        g.vetri = g.celle.filter(c => c.pezzo >= 0).map(c => this._vetriAccesi.create(c.tx * 32, c.ty * 32, c.pezzo));
        const xs = g.celle.map(c => c.x), ys = g.celle.map(c => c.y);
        const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2;
        const mezza = (Math.max(...xs) - Math.min(...xs)) / 2, alta = (Math.max(...ys) - Math.min(...ys)) / 2;
        if (g.tipo === 'l') {
          // La luce parte dal vetro e va SOLO verso il basso: niente sopra la testa.
          const a = this.add.image(x, y - 2, 'cono-lampione').setOrigin(0.5, 0).setDepth(10000.5)
            .setTint(0xffbe62).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.72).setVisible(false);
          g.aloni.push(a); this._luciTileSprites.push(a);
        } else {
          alone(g, x, y + 4, mezza + 34, alta + 32, g.tipo === 'p' ? 0.34 : 0.26, 0xffc890);
        }
      }
    }

    // Chi è acceso adesso: lampioni ed edifici pubblici tutta la notte, le case si
    // spengono una alla volta man mano che la gente va a dormire.
    _aggiornaLuciTile(notte, minuti) {
      if (!this._vetriAccesi) return;
      const sveglie = minuti >= 1200 ? (minuti < 1380 ? 0.9 : 0.55) : minuti < 60 ? 0.35 : 0.15;
      const chiave = notte ? sveglie : 0;
      if (this._vetriAccesi._chiave === chiave) return;
      this._vetriAccesi._chiave = chiave;
      this._vetriAccesi.setVisible(notte);
      this._celleAccese = new Set();
      for (const g of luciTile) {
        const si = notte && (g.tipo !== 'c' || g.caso < sveglie);
        for (const v of g.vetri) v.visible = si;
        for (const a of g.aloni) a.setVisible(si);
        if (si) for (const c of g.celle) if (c.pezzo >= 0) this._celleAccese.add(c.tx + ',' + c.ty);
      }
    }

    // I vetri accesi sono disegnati sopra a tutto: chi ci passa DAVANTI va
    // ridisegnato sopra di loro, con la stessa tinta della notte.
    _aggiornaSagome() {
      if (!this._sagome) return;
      let n = 0;
      if (this._celleAccese && this._celleAccese.size && this._vetriAccesi.visible) {
        const v = this.cameras.main.worldView;
        for (const s of [playerSprite, followerSprite, ...npcSprites]) {
          if (!s || !s.active || !s.visible || !s.frame || !s.getBounds || s.sopraIlBuio) continue;
          if (s.x < v.x - 64 || s.x > v.right + 64 || s.y < v.y - 64 || s.y > v.bottom + 96) continue;
          const b = s.getBounds();
          let tocca = false;
          for (let ty = Math.floor(b.y / 32); ty <= Math.floor((b.bottom - 1) / 32) && !tocca; ty++)
            for (let tx = Math.floor(b.x / 32); tx <= Math.floor((b.right - 1) / 32); tx++)
              if (this._celleAccese.has(tx + ',' + ty)) { tocca = true; break; }
          if (!tocca) continue;
          const o = this._sagome[n] || (this._sagome[n] = this.add.image(0, 0, s.texture.key).setTint(TINTA_NOTTE));
          o.setTexture(s.texture.key, s.frame.name).setOrigin(s.originX, s.originY).setPosition(s.x, s.y)
            .setScale(s.scaleX, s.scaleY).setFlip(s.flipX, s.flipY).setAngle(s.angle).setAlpha(s.alpha)
            .setDepth(10000.4 + s.depth / 1000).setVisible(true);
          n++;
        }
      }
      for (; n < this._sagome.length; n++) this._sagome[n].setVisible(false);
    }

    // Le luci sono visibili SOLO di notte (fascia 'notte'), e mai negli interni
    // (dentro le case/palestre/Centri la luce è già "accesa" di suo, non serve
    // il layer luci — che oggi comunque esiste solo su mappe esterne).
    _aggiornaVisibilitaLuci() {
      const d = MAPPE[mappaCorrente], ora = (typeof stato !== 'undefined' && stato.tempo) ? stato.tempo.minuti : 480;
      const fuori = d && !d.interno && d.tema !== 'cave' && d.tema !== 'icecave';
      this._aggiornaLuciTile(!!fuori && this._fasciaVisiva(ora) === 'notte', ora);
      if (!this._luciSprites || this._luciSprites.length === 0) return;
      const def = MAPPE[mappaCorrente];
      if (!def || def.interno) {
        for (const s of this._luciSprites) s.setVisible(false);
        return;
      }
      const minuti = (typeof stato !== 'undefined' && stato.tempo) ? stato.tempo.minuti : 480;
      const visibili = this._fasciaVisiva(minuti) === 'notte';
      for (const s of this._luciSprites) s.setVisible(visibili);
    }

    // Una casella è libera per un masso? (bordi, collisione vera, altri massi,
    // NPC/trainer, giocatore) — NON considera l'acqua surfabile: i massi non
    // galleggiano, un masso non può mai finire in acqua.
    _liberoPerMasso(tx, ty) {
      if (tx < 0 || ty < 0 || tx >= mapW || ty >= mapH) return false;
      if (collGrid && collGrid[ty] && collGrid[ty][tx] === 1) return false;
      if (acquaSurf && acquaSurf.has(tx + ',' + ty)) return false;
      if (tx === posTile.tx && ty === posTile.ty) return false;
      for (const o of npcStato) if (!o.nascosto && o.tx === tx && o.ty === ty) return false;
      for (const m of massiStato) if (m.tx === tx && m.ty === ty) return false;
      return true;
    }

    // Il giocatore prova a camminare CONTRO un masso in (tx,ty), spostandosi in
    // direzione (dx,dy). Ritorna true se il masso si è spostato (quindi il
    // giocatore può avanzare in questo stesso passo), false se è rimasto fermo
    // (masso bloccato, o niente MN Forza: il giocatore NON avanza).
    _provaSpingiMasso(masso, dx, dy) {
      const haOggetto = (typeof stato !== 'undefined' && stato.mn && stato.mn.forza);
      // OGGETTO e PERMESSO separati (CLAUDE.md, tabella MN): l'oggetto lo dai
      // già a Rocca di Papa (cutscene "Baso è via"), ma il PERMESSO d'uso
      // resta legato alla Medaglia Stella di Monte Porzio — prima questo
      // controllo mancava, quindi Forza si poteva usare subito, senza aver
      // battuto quella palestra (segnalato da Luca).
      const haPermesso = (typeof stato !== 'undefined' && stato.medaglie &&
        stato.medaglie.includes('monte-porzio'));
      if (!haOggetto || !haPermesso) {
        if (typeof mostraToast === 'function') {
          mostraToast(haOggetto
            ? '🔒 Devi prima battere la Palestra di Monte Porzio per usare Forza.'
            : '🔒 Serve la MN Forza per spingere questo masso.', 2200);
        }
        return false;
      }
      const ntx = masso.tx + dx, nty = masso.ty + dy;
      if (!this._liberoPerMasso(ntx, nty)) return false;
      // Palestra di Rocca di Papa: il masso non esce dalla sua stanza, e a stanza risolta non si muove più
      const stanzaMasso = masso.stanza && (this._campi || []).find(c => c.id === masso.stanza);
      if (stanzaMasso && (Enigmi.risolto(mappaCorrente, stanzaMasso.id) || !this._campoDentro(stanzaMasso, ntx, nty))) return false;

      if (typeof mostraToast === 'function') {
        mostraToast(`${this._nomeGiocatore()} usa Forza!`, 1800);
      }
      masso.tx = ntx; masso.ty = nty;
      if (masso.sprite) {
        const px = ntx * tileSize + tileSize / 2;
        const py = (nty + 1) * tileSize;
        this.tweens.add({ targets: masso.sprite, x: px, y: py, duration: DURATA_PASSO_MS, ease: 'Linear' });
      }
      // Nessuna persistenza in stato: la posizione vive solo in massiStato
      // (in memoria), quindi lasciando la stanza (warp) e rientrando il
      // masso torna alla posizione originale di Tiled (vedi _creaMassi).
      console.log('[Masso]', masso.chiave, '->', ntx, nty);
      this._controllaPulsante(ntx, nty);
      if (stanzaMasso) this._campiMassoMosso(stanzaMasso);
      return true;
    }

    // Un masso è appena arrivato su (tx,ty): se lì c'è un pulsante a pressione,
    // attivalo (permanente) e — se TUTTI i pulsanti collegati a un cancello
    // (property "collega"/"attivato_da" del cancello, lista separata da
    // virgole per i cancelli a più pulsanti) sono ormai attivi — libera la
    // collisione E fa sparire il tile disegnato a mano sopra quel cancello
    // (stessa tecnica di Taglio/Spaccaroccia, ma qui è permanente: il
    // ricontrollo avviene ad ogni caricamento mappa in _riapriCancelliPulsante,
    // non solo "in sessione" come per gli alberi).
    _controllaPulsante(tx, ty) {
      const pulsante = eventiMappa.find(ev => ev.tipo === 'pulsante' && ev.tx === tx && ev.ty === ty);
      if (!pulsante) return;
      const idPuls = pulsante.id || pulsante.props.id;
      if (!idPuls || typeof stato === 'undefined') return;
      if (!stato.flags) stato.flags = {};
      const flagKey = 'pulsante_' + idPuls;
      const giaAttivo = !!stato.flags[flagKey];
      stato.flags[flagKey] = true;

      for (const ev of eventiMappa) {
        if (ev.tipo !== 'cancello_pulsante') continue;
        const idsRichiesti = String(ev.props.attivato_da || ev.props.collega || '')
          .split(',').map(s => s.trim()).filter(Boolean);
        if (!idsRichiesti.includes(idPuls)) continue;
        const tuttiAttivi = idsRichiesti.every(id => stato.flags['pulsante_' + id]);
        if (!tuttiAttivi) continue;   // mancano ancora altri pulsanti dello stesso cancello

        const libera = (cx, cy) => { if (collGrid[cy]) collGrid[cy][cx] = 0; };
        const celle = [];
        if (ev.w > 0 && ev.h > 0) {
          for (let r = ev.ty0; r <= ev.ty1; r++)
            for (let c = ev.tx0; c <= ev.tx1; c++) { libera(c, r); celle.push([c, r]); }
        } else {
          libera(ev.tx, ev.ty); celle.push([ev.tx, ev.ty]);
        }
        for (const [cx, cy] of celle) this._nascondiTileOstacolo(cx, cy);
        if (!giaAttivo && typeof mostraToast === 'function')
          mostraToast('🔘 Clang! Un varco si è aperto in lontananza...', 2500);
      }
      if (typeof salvaPartita === 'function') salvaPartita();
    }

    // Richiamata a ogni caricamento mappa (dopo il rendering dei layer tile):
    // se un cancello_pulsante è già del tutto attivo da una sessione
    // precedente (stato.flags persistente), il tile va tenuto nascosto anche
    // al rientro nella stanza — buildCollGrid già libera la collisione da
    // solo, qui serve solo far sparire di nuovo la grafica.
    _riapriCancelliPulsante() {
      if (typeof stato === 'undefined' || !stato.flags) return;
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'cancello_pulsante') continue;
        const idsRichiesti = String(ev.props.attivato_da || ev.props.collega || '')
          .split(',').map(s => s.trim()).filter(Boolean);
        if (idsRichiesti.length === 0) continue;
        const tuttiAttivi = idsRichiesti.every(id => stato.flags['pulsante_' + id]);
        if (!tuttiAttivi) continue;
        if (ev.w > 0 && ev.h > 0) {
          for (let r = ev.ty0; r <= ev.ty1; r++)
            for (let c = ev.tx0; c <= ev.tx1; c++) this._nascondiTileOstacolo(c, r);
        } else {
          this._nascondiTileOstacolo(ev.tx, ev.ty);
        }
      }
    }

    // Ricrea NPC, leggendari e relativi sprite (dopo un cambio di flag che ne
    // altera la visibilità: es. dopo aver sconfitto Il Solitario o catturato un Regi).
    // async e AWAITATA nei chiamanti che concatenano un'azione dopo (es. una
    // cutscene): _creaSpritesNPC/_creaLeggendari caricano texture in modo
    // asincrono, quindi due _rigeneraNpc() ravvicinate senza await si
    // accavallavano — la prima, ancora "in volo", finiva di creare uno
    // sprite orfano DOPO che la seconda aveva già svuotato npcSprites,
    // quindi quello sprite non veniva mai distrutto (il bug della "copia
    // dello scienziato che rimane nella stanza" segnalato da Luca).
    // Alle 21 e alle 6 (o dopo un incontro) fa comparire o sparire i segreti notturni.
    _aggiornaSegreti() {
      const adesso = eventiMappa.filter(e => /^segreto:/.test(e.props.condizione || '') && verificaCondizione(e.props.condizione).ok);
      const ci = npcStato.filter(s => /^segreto:/.test(s.ev.props.condizione || ''));
      if (adesso.length === ci.length && adesso.every(e => ci.some(s => s.ev === e))) return;
      // Mai addosso al giocatore: aspetta che si sposti.
      if (adesso.some(e => Math.abs(e.tx - posTile.tx) + Math.abs(e.ty - posTile.ty) < 2 && !ci.some(s => s.ev === e))) return;
      this._rigeneraNpc();
    }

    // Segna le mappe dove non resta nessun oggetto a terra (timbri dei paesi, js/segreti.js).
    _segnaMappePulite() {
      const restano = {};
      for (const k of (clusterAttivo ? Object.keys(clusterBoxes) : [mappaCorrente])) restano[k] = 0;
      for (const ev of eventiMappa) {
        if ((ev.tipo !== 'oggetto' && ev.tipo !== 'object') || !this._oggettoVisibile(ev)) continue;
        const k = ev._mappaChiave || mappaCorrente;
        if (!(stato.oggettiRaccolti || []).includes(`${k}:${ev.tx},${ev.ty}`)) restano[k] = (restano[k] || 0) + 1;
      }
      if (!stato.mappePulite) stato.mappePulite = {};
      for (const k in restano) if (!restano[k]) stato.mappePulite[k] = true;
    }

    async _rigeneraNpc() {
      this._aggiornaCancelliDinamici();
      for (const s of npcSprites) { try { s.destroy(); } catch (_) {} }
      npcSprites = [];
      this._creaNpcStato();
      await this._creaSpritesNPC();
      await this._creaLeggendari();
      await this._creaCompagniPokemon();
    }

    // I cancelli "cancello_condizione"/"cancello_pulsante"/"cancello_medaglia"
    // (muri/collisioni vere, non NPC) venivano scritti UNA SOLA VOLTA dentro
    // collGrid al caricamento della mappa (buildCollGrid) e non si
    // riaggiornavano mai più — bug segnalato da Luca: sconfitto il Grunt
    // gate di Percorso Monte Po 3, il muro restava solido perché la
    // collisione era già stata "cotta" prima che la condizione diventasse
    // vera. _rigeneraNpc() viene già richiamato ogni volta che un flag
    // rilevante cambia (anche a mano da console, in test): da qui gli basta
    // ripassare sugli stessi rettangoli e riscriverli in base allo stato
    // ATTUALE, usando la stessa identica logica di buildCollGrid.
    _aggiornaCancelliDinamici() {
      if (typeof collGrid === 'undefined' || !collGrid || !collGrid.length) return;
      for (const ev of eventiMappa) {
        if (ev.tx0 === undefined) continue;   // serve un rettangolo, non un punto
        let solido = null;
        if (ev.tipo === 'cancello_condizione') {
          const cond = ev.props.condizione || ev.props.richiede || '';
          solido = !!cond && !verificaCondizione(cond).ok;
        } else if (ev.tipo === 'cancello_pulsante') {
          const idsPuls = String(ev.props.attivato_da || ev.props.collega || '')
            .split(',').map(s => s.trim()).filter(Boolean);
          const attivo = idsPuls.length > 0 && typeof stato !== 'undefined' && stato.flags &&
            idsPuls.every(id => stato.flags['pulsante_' + id]);
          solido = !attivo;
        } else if (ev.tipo === 'cancello_medaglia') {
          const idsMed = String(ev.props.richiede || '')
            .split(',').map(s => s.trim()).filter(Boolean);
          const haTutte = idsMed.length > 0 && typeof stato !== 'undefined' && stato.medaglie &&
            idsMed.every(id => stato.medaglie.includes(id));
          solido = !haTutte;
        }
        if (solido === null) continue;
        for (let r = ev.ty0; r <= ev.ty1; r++) {
          if (!collGrid[r]) continue;
          for (let c = ev.tx0; c <= ev.tx1; c++) {
            if (c >= 0 && c < collGrid[r].length) collGrid[r][c] = solido ? 1 : 0;
          }
        }
      }
    }

    // Riquadro REALE del disegno dentro un'immagine/frame (20 ott 2026,
    // richiesta esplicita di Luca: leggendari/compagni dei Capipalestra e
    // Superquattro troppo piccoli rispetto al Follower). Il problema di
    // fondo era sempre lo stesso, in due pacchetti diversi: sia il foglio
    // follower (riquadri 64×64) sia il fronte di battaglia PokéAPI hanno
    // molto spazio vuoto trasparente intorno al personaggio — scalare sulla
    // dimensione del riquadro/immagine (frameW, img.width) rende il
    // Pokémon molto più piccolo di quanto sembri al giocatore. Qui si
    // disegna la regione su un canvas separato e si scansiona il canale
    // alpha per trovare il riquadro VERO (bordi del disegno, non del file):
    // la scala finale si basa su quello, esattamente come se il file non
    // avesse margini — risultato coerente col Follower (che su schermo
    // riempie quasi tutto il suo riquadro). Risultato cache-ato per
    // immagine+regione, il canvas si crea una volta sola per sprite.
    _riquadroVeroDisegno(img, sx, sy, sw, sh) {
      if (!this._cacheRiquadroVero) this._cacheRiquadroVero = new Map();
      const chiave = `${img.src || img}_${sx}_${sy}_${sw}_${sh}`;
      if (this._cacheRiquadroVero.has(chiave)) return this._cacheRiquadroVero.get(chiave);
      let risultato = { w: sw, h: sh };   // ripiego: l'intera regione, se la scansione fallisce
      try {
        const cv = document.createElement('canvas');
        cv.width = sw; cv.height = sh;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        const dati = ctx.getImageData(0, 0, sw, sh).data;
        let minX = sw, minY = sh, maxX = -1, maxY = -1;
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            if (dati[(y * sw + x) * 4 + 3] > 10) {   // alpha non trascurabile
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX >= minX && maxY >= minY) {
          risultato = { w: maxX - minX + 1, h: maxY - minY + 1 };
        }
      } catch (e) { /* canvas "tainted" (CORS) o altro errore: resta il ripiego */ }
      this._cacheRiquadroVero.set(chiave, risultato);
      return risultato;
    }

    // Mostra i leggendari (type "pokemon leggendario"/"leggendario_ambientale",
    // es. Latios/Latias) con lo sprite OVERWORLD del pacchetto follower (sess.
    // 8 set 2026, richiesta esplicita di Luca — prima usavano il fronte di
    // battaglia da PokéAPI stirato, che sembrava fuori posto su una mappa),
    // SEMPRE rivolti a sud, frame fermo (nessuno di questi si muove/cammina
    // sul posto). _caricaTexFollower riconosce la specie dal nome inglese
    // (PokeAPI.getPokemon(legId).nome) — se quella specie non è coperta dal
    // pacchetto, ripiega sul vecchio fronte di battaglia PokéAPI così non
    // resta mai invisibile.
    async _creaLeggendari() {
      if (typeof PokeAPI === 'undefined') return;
      for (const st of npcStato) {
        if ((st.tipo !== 'leggendario' && st.tipo !== 'leggendario_ambientale') || st.sprite) continue;

        let nomeSpecie = null;
        try { const pkm = await PokeAPI.getPokemon(st.legId); nomeSpecie = pkm && pkm.nome; }
        catch (e) { /* offline o non in cache */ }

        const texKey = nomeSpecie ? await this._caricaTexFollower(nomeSpecie) : null;
        if (texKey) {
          const px = st.tx * tileSize + tileSize / 2;
          const py = (st.ty + 1) * tileSize;
          const spr = this.add.sprite(px, py, texKey, 1).setOrigin(0.5, 1).setDepth(20);   // frame 1 = sud, fermo
          const frame = this.textures.get(texKey).get(1);
          const img = this.textures.get(texKey).getSourceImage();
          // Stessa dimensione del Follower (20 ott 2026, richiesta esplicita
          // di Luca): si scala sul riquadro VERO del disegno (niente margini
          // vuoti del riquadro 64×64), non più su un moltiplicatore fisso
          // "a occhio" (prima 1.4×, faceva sembrare i leggendari più grandi
          // o più piccoli del Follower a seconda della specie, invece di
          // uguali). Kyogre resta +60% (richiesta Luca, 19 ott 2026): troppo
          // piccolo rispetto a quanto dovrebbe imporsi nell'Antro, solo lui.
          const riquadro = this._riquadroVeroDisegno(img, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight);
          // Lugia +80%, Rayquaza +50% (24 ott 2026, richiesta esplicita di
          // Luca): troppo piccoli rispetto a quanto dovrebbero imporsi,
          // stesso principio del boost di Kyogre qui sopra.
          const boostTaglia = (st.legId === 382) ? 1.6
            : (st.legId === 249) ? 1.8
            : (st.legId === 384) ? 1.5
            : 1;
          // +30% su TUTTI gli sprite overworld di Pokémon (22 ott 2026,
          // richiesta esplicita di Luca) — moltiplica anche il boost
          // speciale di Kyogre, non lo sostituisce.
          spr.setScale((tileSize * boostTaglia * BOOST_TAGLIA_OVERWORLD) / Math.max(riquadro.w, riquadro.h));
          st.sprite = spr;
          npcSprites.push(spr);
          continue;
        }

        // Ripiego: specie non coperta dal pacchetto follower → vecchio
        // fronte di battaglia PokéAPI, come prima di questa sessione.
        let url = null;
        try { const pkm = await PokeAPI.getPokemon(st.legId); url = pkm && pkm.sprite && pkm.sprite.fronte; }
        catch (e) { /* offline o non in cache: niente sprite */ }
        if (!url) continue;
        const key = 'leg-' + st.legId;
        if (!this.textures.exists(key)) {
          await new Promise((ok) => {
            this.load.image(key, url);
            this.load.once('complete', ok);
            this.load.once('loaderror', ok);
            this.load.start();
          });
        }
        if (!this.textures.exists(key)) continue;
        const px = st.tx * tileSize + tileSize / 2;
        const py = (st.ty + 1) * tileSize;
        const spr = this.add.image(px, py, key).setOrigin(0.5, 1).setDepth(20);
        const img = this.textures.get(key).getSourceImage();
        // Stessa dimensione del Follower (20 ott 2026): riquadro vero del
        // disegno, non il canvas intero del fronte di battaglia PokéAPI
        // (che ha ancora più margine vuoto del foglio follower).
        const riquadro = this._riquadroVeroDisegno(img, 0, 0, img.width || 96, img.height || 96);
        spr.setScale((tileSize * BOOST_TAGLIA_OVERWORLD) / Math.max(riquadro.w, riquadro.h));
        st.sprite = spr;
        npcSprites.push(spr);
      }
    }

    // Personaggi importanti (capipalestra ecc.) con il loro Pokémon più forte
    // FISSO al fianco, fuori dalla Ball — sess. 19 set 2026, richiesta
    // esplicita di Luca. Opt-in per allenatore: DATI_TRAINER[id].pokemonFianco
    // = true (di norma sui capipalestra). Il "più forte" è per convenzione
    // di progetto l'ULTIMO della squadra (l'asso, es. "Rhydon (asso)" nei
    // commenti di dati/trainer.js) — stessa idea del core Superquattro.
    // Stesso sprite del follower del giocatore (_caricaTexFollower), fermo,
    // rivolto a sud, un passo a destra dell'allenatore. Chiamata sempre
    // insieme a _creaLeggendari() (stessa vita: creata a ogni caricamento
    // mappa/_rigeneraNpc, distrutta con gli altri npcSprites).
    // Sess. 1 ott 2026: usava il foglio follower (_caricaTexFollower), ma
    // quel pacchetto ha molto spazio vuoto intorno al personaggio dentro
    // ogni riquadro 64×64 — con lo scaling a cornice fissa il Pokémon
    // risultava minuscolo accanto al capopalestra (segnalato da Luca,
    // screenshot "donnie bug.png"). Stesso ripiego già usato e collaudato in
    // _creaLeggendari: fronte di battaglia PokéAPI (ritagliato al pixel,
    // niente spazio vuoto), scala calcolata sulla dimensione reale
    // dell'immagine — identica tecnica usata per lo sprite di Donnie stesso.
    // Sess. 22 ott 2026 (richiesta esplicita di Luca: "usa gli sprite dei
    // follower, sono meglio"): il pacchetto follower copre TUTTE e 386 le
    // specie (censito a mano il 14 ott, vedi _caricaTexFollower) — il motivo
    // originale per cui questa funzione era passata al fronte di battaglia
    // PokéAPI (molto margine vuoto, Pokémon minuscoli) non vale più da
    // quando esiste _riquadroVeroDisegno, che ritaglia al pixel ENTRAMBE le
    // fonti. Ora prova prima il follower (stesso foglio di _creaLeggendari),
    // ripiega su PokéAPI solo se il caricamento del follower fallisce.
    async _creaCompagniPokemon() {
      if (typeof PokeAPI === 'undefined' || typeof DATI_TRAINER === 'undefined') return;
      for (const st of npcStato) {
        if (st.tipo !== 'trainer' || !st.id) continue;
        const dati = DATI_TRAINER[st.id];
        if (!dati || !dati.pokemonFianco || !dati.squadra || !dati.squadra.length) continue;
        const asso = dati.squadra[dati.squadra.length - 1];

        const offsetTx = (dati.pokemonFiancoOffset && dati.pokemonFiancoOffset.dx) ?? 1;
        const offsetTy = (dati.pokemonFiancoOffset && dati.pokemonFiancoOffset.dy) ?? 0;
        const px = (st.tx + offsetTx) * tileSize + tileSize / 2;
        const py = (st.ty + offsetTy + 1) * tileSize;

        let nomeSpecie = null;
        try { const pkm = await PokeAPI.getPokemon(asso.id); nomeSpecie = pkm && pkm.nome; }
        catch (e) { /* offline o non in cache */ }

        const texKeyFollower = nomeSpecie ? await this._caricaTexFollower(nomeSpecie) : null;
        if (texKeyFollower) {
          const spr = this.add.sprite(px, py, texKeyFollower, 1).setOrigin(0.5, 1).setDepth(20);   // frame 1 = sud, fermo
          const frame = this.textures.get(texKeyFollower).get(1);
          const img = this.textures.get(texKeyFollower).getSourceImage();
          const riquadro = this._riquadroVeroDisegno(img, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight);
          spr.setScale((tileSize * BOOST_TAGLIA_OVERWORLD) / Math.max(riquadro.w, riquadro.h));
          npcSprites.push(spr);
          continue;
        }

        // Ripiego: fronte di battaglia PokéAPI (come prima del 22 ott 2026).
        let url = null;
        try { const pkm = await PokeAPI.getPokemon(asso.id); url = pkm && pkm.sprite && pkm.sprite.fronte; }
        catch (e) { /* offline o non in cache: niente compagno stavolta */ }
        if (!url) continue;

        const texKey = 'compagno-' + asso.id;
        if (!this.textures.exists(texKey)) {
          await new Promise((ok) => {
            this.load.image(texKey, url);
            this.load.once('complete', ok);
            this.load.once('loaderror', ok);
            this.load.start();
          });
        }
        if (!this.textures.exists(texKey)) continue;

        const spr = this.add.image(px, py, texKey).setOrigin(0.5, 1).setDepth(20);
        const img = this.textures.get(texKey).getSourceImage();
        const riquadro = this._riquadroVeroDisegno(img, 0, 0, img.width || 96, img.height || 96);
        spr.setScale((tileSize * BOOST_TAGLIA_OVERWORLD) / Math.max(riquadro.w, riquadro.h));
        npcSprites.push(spr);
      }
    }

    // Prova a caricare la texture di uno sprite NPC; ritorna il texKey o null.
    // Gestisce alias, varianti spazio/underscore e il prefisso "trainer_".
    async _caricaTexNpc(spriteFile) {
      if (!spriteFile) return null;
      const alias = ALIAS_SPRITE[spriteFile] || ALIAS_SPRITE[spriteFile.replace(/\s+/g, '_')];
      if (alias) spriteFile = alias;

      const candidati = [spriteFile];
      if (spriteFile.indexOf('_') >= 0) candidati.push(spriteFile.replace(/_/g, ' '));
      if (spriteFile.indexOf(' ') >= 0) candidati.push(spriteFile.replace(/\s+/g, '_'));
      if (!/^trainer_|^npc/i.test(spriteFile)) candidati.push('trainer_' + spriteFile);

      const texKey = 'npc-' + spriteFile.replace(/\s+/g, '_');
      if (this.textures.exists(texKey)) return texKey;
      // Sess. 1 ott 2026: BIKER e CUEBALL hanno il personaggio più largo del
      // solito (moto/stecca) — i loro fogli sono 192px invece dei soliti
      // 128px (griglia 4×48 invece di 4×32). Tagliarli sempre a 32px li
      // affettava a metà, la moto sforava nel tile accanto (segnalato da Luca).
      const SPRITE_LARGHI = /^trainer_(BIKER|CUEBALL)$/i;
      const frameW = SPRITE_LARGHI.test(spriteFile) ? 48 : 32;

      const nomeFile = candidati.find(n => NPC_SPRITE_INDEX[n]);
      if (!nomeFile) return null;
      const ok = await this._caricaFoglio(texKey, 'sprites/npc e trainer/' + NPC_SPRITE_INDEX[nomeFile] + nomeFile + '.png', frameW, 48);
      return ok ? texKey : null;
    }

    // Carica un foglio di figure per conto suo, senza passare dalla coda di
    // Phaser: così se ne possono chiedere tanti INSIEME (31 dic 2026). Se lo
    // stesso foglio è già in arrivo si aspetta quello.
    _caricaFoglio(texKey, url, frameWidth, frameHeight) {
      if (this.textures.exists(texKey)) return Promise.resolve(true);
      const attese = this._fogliInArrivo || (this._fogliInArrivo = new Map());
      if (!attese.has(texKey)) {
        attese.set(texKey, new Promise(ok => {
          const img = new Image();
          img.onload = () => {
            if (!this.textures.exists(texKey)) {
              const tex = this.textures.addSpriteSheet(texKey, img, { frameWidth, frameHeight });
              if (tex && tex.setFilter) tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
            }
            ok(true);
          };
          img.onerror = () => ok(false);
          img.src = encodeURI(url);
        }).finally(() => attese.delete(texKey)));
      }
      return attese.get(texKey);
    }

    /* ══════════════════════════════════════════════════════════
       FOLLOWER — il primo Pokémon della squadra ti segue sulla mappa.
       ══════════════════════════════════════════════════════════ */

    // Carica (o riusa dalla cache texture) lo sprite follower di una specie.
    // A differenza di _caricaTexNpc (griglia fissa 32×48), qui il foglio ha
    // dimensione VARIABILE secondo il Pokémon (256×256 per la maggior parte,
    // 512×512 per gli esemplari enormi come Wailord/Groudon nel pacchetto
    // usato) — sempre 4 colonne × 4 righe però, quindi si carica prima come
    // immagine intera, si legge la sua vera dimensione, e SOLO ALLORA si
    // ritagliano i 16 frame (texture.add, stessa numerazione 0-15 che userebbe
    // load.spritesheet: così _assicuraAnimNpc/_setNpcFrame — già scritti per
    // gli NPC — funzionano identici anche qui, nessun codice duplicato).
    // Ritorna il texKey, o null se il file per questa specie non esiste nel
    // pacchetto (specie non coperta): in quel caso il follower resta nascosto.
    async _caricaTexFollower(nomeSpecie) {
      if (!nomeSpecie) return null;
      // 3 specie su 386 avevano il follower "invisibile" per davvero (item
      // 36, 9 ott 2026): il nome file nel pacchetto non segue la
      // convenzione normale slug-PokeAPI-tutto-maiuscolo. Censimento fatto
      // controllando tutti e 386 gli id uno per uno contro sprites/follower/.
      const ECCEZIONI_FILE = {
        'nidoran-f': 'NIDORANfE',
        'nidoran-m': 'NIDORANmA',
        'deoxys-normal': 'DEOXYS',
      };
      const fileKey = ECCEZIONI_FILE[nomeSpecie] || nomeSpecie.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const texKey = 'follower-' + fileKey;
      if (this.textures.exists(texKey)) return texKey;

      try {
        await new Promise((ok, ko) => {
          this.load.image(texKey, `sprites/follower/${fileKey}.png`);
          // Sess. 14 ott 2026 (bug segnalato da Luca: "vedo 16 copie dello
          // stesso follower, una per ogni frame/direzione", sempre più
          // spesso con Pokémon "grossi"): 'complete' è un evento GLOBALE del
          // loader, scatta quando TUTTO il lotto in corso finisce — non solo
          // questo file. Se un altro caricamento parte nello stesso momento
          // (es. un leggendario ambientale mentre il follower del giocatore
          // cambia specie), i due '.once(complete)' potevano risolversi nel
          // momento sbagliato, con la texture ancora a metà o i frame
          // ritagliati più di una volta sulla stessa immagine — file più
          // grandi (specie "grosse") impiegano più a caricare, allargando la
          // finestra in cui può succedere. Fix: eventi specifici DI QUESTO
          // file, non il generico 'complete' dell'intero lotto.
          this.load.once('filecomplete-image-' + texKey, ok);
          this.load.once('loaderror', (file) => { if (file && file.key === texKey) ko(file); });
          this.load.start();
        });
      } catch (e) {
        return null;   // specie non coperta dal pacchetto follower
      }

      // Ritaglia i 16 frame (4×4) DENTRO la stessa texture appena caricata
      // (Texture.add, numerati 0-15 come farebbe load.spritesheet) — evita
      // di doverla ricaricare due volte con dimensione nota in anticipo,
      // visto che qui la scopriamo solo DOPO il caricamento. Guardia
      // idempotente aggiunta nella stessa sessione: se per qualunque motivo
      // questa funzione viene richiamata due volte per la stessa specie
      // prima che la prima chiamata abbia finito, non si ritagliano i frame
      // una seconda volta sulla stessa texture.
      const tex = this.textures.get(texKey);
      if (!tex.has(0)) {
        const img = tex.getSourceImage();
        const fw = Math.floor((img.width || 256) / 4);
        const fh = Math.floor((img.height || 256) / 4);
        let i = 0;
        for (let riga = 0; riga < 4; riga++) {
          for (let col = 0; col < 4; col++) {
            tex.add(i, 0, col * fw, riga * fh, fw, fh);
            i++;
          }
        }
      }
      return texKey;
    }

    // Controlla se lo squadra[0] è cambiato (cattura, scambio in Squadra,
    // evoluzione) e in tal caso ricarica lo sprite giusto. Chiamata dopo ogni
    // spawn/warp e ogni volta che la squadra potrebbe essere cambiata
    // (rigeneraFollower esposta in app.js per quei casi, es. dopo il Box).
    async _aggiornaFollowerSpecie() {
      // Follower forzato invisibile (es. Camilla si stacca prima del 1v1
      // col boss dell'Osservatorio, sess. 6 ott 2026): sentinella DIVERSA
      // da null/undefined, perché sbloccaMovimento() chiama SEMPRE questa
      // funzione a ogni lotta/dialogo — con "null" qui dentro ricadeva nel
      // ramo sotto e rimostrava il Pokémon in squadra, annullando in
      // silenzio la sparizione di Camilla (bug segnalato da Luca: "diventa
      // il mio pokemon" subito dopo che Tom la sconfigge).
      if (followerAlleatoTexKey === false) {
        followerSpecieId = null;
        if (followerSprite) followerSprite.setVisible(false);
        return;
      }
      // Override alleato attivo (Camilla all'Osservatorio): ignora squadra/
      // Pokémon, mostra sempre e solo questo sprite finché non viene tolto.
      if (followerAlleatoTexKey) {
        if (!followerSprite) return;
        if (followerSpecieId === followerAlleatoTexKey) return;
        const texKey = await this._caricaTexNpc(followerAlleatoTexKey);
        followerSpecieId = followerAlleatoTexKey;
        if (!texKey) { followerSprite.setVisible(false); return; }
        followerSprite.setTexture(texKey, this._npcFrameBase(followerPos.dir) + 1);
        this._aggiornaVisibilitaFollower();
        return;
      }
      if (typeof stato === 'undefined' || !stato.squadra || !stato.squadra.length || !followerSprite) {
        followerSpecieId = null;
        if (followerSprite) followerSprite.setVisible(false);
        return;
      }
      // Il Follower mostra il primo Pokémon della squadra CHE PUÒ ANCORA
      // COMBATTERE (richiesta esplicita di Luca, sess. 29 set 2026): se il
      // capofila è esausto dopo una lotta, deve seguirti il primo non
      // esausto in ordine di squadra, non restare sempre e solo squadra[0].
      // Se sono TUTTI esausti (raro: di norma si viene già teletrasportati
      // al Centro Pokémon prima), si ripiega comunque su squadra[0] — meglio
      // mostrare qualcosa che nascondere il Follower senza motivo.
      const capofila = stato.squadra.find(p => p && !p.uovo && p.hpAttuale > 0) || stato.squadra[0];
      if (!capofila || capofila.uovo) {   // niente follower per un Uovo in squadra
        followerSpecieId = null;
        followerSprite.setVisible(false);
        return;
      }
      if (capofila.id === followerSpecieId) return;   // già la specie giusta

      // ist.nome (js/battle.js) è già tradotto in italiano (nomeBello) — per
      // il nome file del follower serve lo SLUG inglese originale di PokéAPI
      // (dati.nome in js/pokeapi.js), che NON viene salvato sull'istanza.
      // Rifetchando per id si legge dalla cache locale (già scaricata alla
      // creazione di questo stesso Pokémon), zero costo di rete reale.
      let nomeSpecie = null;
      try {
        const dati = (typeof PokeAPI !== 'undefined') ? await PokeAPI.getPokemon(capofila.id) : null;
        nomeSpecie = dati && dati.nome;
      } catch (e) { /* offline: niente follower per questa specie stavolta */ }
      const texKey = await this._caricaTexFollower(nomeSpecie);
      followerSpecieId = capofila.id;
      if (!texKey) { followerSprite.setVisible(false); return; }
      followerSprite.setTexture(texKey, this._npcFrameBase(followerPos.dir) + 1);
      this._aggiornaVisibilitaFollower();
    }

    // Attiva/disattiva l'override "alleato" del follower (Camilla
    // all'Osservatorio CoTrAL). Attivare: passa lo sprite file (stesso nome
    // usato in DATI_TRAINER, es. 'trainer_LEADER_Blaine'). Disattivare:
    // chiamare senza argomenti — torna a mostrare il Pokémon in squadra.
    async _impostaFollowerAlleato(spriteFile) {
      followerAlleatoTexKey = spriteFile || null;
      followerSpecieId = null;   // forza il ricaricamento della texture giusta
      await this._aggiornaFollowerSpecie();
    }

    // Mostra/nasconde il follower secondo la modalità attuale: MAI in
    // Bicicletta o mentre si Surfa (richiesta esplicita di Luca — troppo
    // veloce/incoerente da seguire a piedi), sempre visibile altrimenti
    // (corsa/interni compresi, come nei giochi veri).
    _aggiornaVisibilitaFollower() {
      if (!followerSprite) return;
      const nascondi = biciAttiva || surfAttivo || subAttivo || !followerSpecieId;
      followerSprite.setVisible(!nascondi);
    }

    // Crea/riposiziona il follower a ogni spawn/warp (chiamata da
    // _posizionaPlayer, l'unico punto dove si piazza davvero il giocatore).
    // Compare già dietro al giocatore, una casella nella direzione opposta a
    // quella verso cui è rivolto (se libera, altrimenti sulla stessa
    // casella — si sistema da solo al primo passo).
    async _posizionaFollower(tx, ty) {
      const dirGiocatore = this._normDir(facciata);
      const { dx, dy } = this._dirDelta(dirGiocatore);
      let ftx = tx - dx, fty = ty - dy;
      if (ftx < 0 || fty < 0 || ftx >= mapW || fty >= mapH ||
          (collGrid && collGrid[fty] && collGrid[fty][ftx] === 1)) {
        ftx = tx; fty = ty;
      }
      followerPos = { tx: ftx, ty: fty, dir: dirGiocatore };
      const px = ftx * tileSize + tileSize / 2;
      const py = (fty + 1) * tileSize;

      if (!followerSprite) {
        followerSprite = this.add.sprite(px, py, '__DEFAULT')
          .setOrigin(0.5, 1).setDepth(19).setVisible(false);   // depth 19: appena sotto gli NPC (20)
      } else {
        scena.tweens.killTweensOf(followerSprite);
        followerSprite.setPosition(px, py);
      }
      await this._aggiornaFollowerSpecie();
      this._aggiornaVisibilitaFollower();
    }

    // Fa fare al follower lo stesso passo appena completato dal giocatore,
    // portandolo sulla casella che il giocatore ha appena lasciato (tx,ty
    // PRECEDENTI all'aggiornamento di posTile) — lo stesso principio dei
    // giochi veri: il follower non ha un offset fisso, ricalca esattamente
    // il percorso del giocatore con un passo di ritardo, quindi segue
    // correttamente anche gli angoli. Se il follower è nascosto (bici/surf)
    // la posizione si aggiorna comunque, senza tween: risincronizzato e
    // pronto a ricomparire esattamente al passo giusto quando si smonta.
    _passoFollower(tx, ty) {
      if (!followerSprite || followerPos.tx === tx && followerPos.ty === ty) return;
      const dx = tx - followerPos.tx, dy = ty - followerPos.ty;
      const dir = (Math.abs(dx) >= Math.abs(dy))
        ? (dx > 0 ? 'est' : 'ovest') : (dy > 0 ? 'sud' : 'nord');
      followerPos = { tx, ty, dir };
      const px = tx * tileSize + tileSize / 2;
      const py = (ty + 1) * tileSize;

      if (!followerSprite.visible) {
        followerSprite.setPosition(px, py);
        return;
      }
      this._setNpcFrame(followerSprite, dir, true);
      scena.tweens.killTweensOf(followerSprite);
      const dur = corsaAttiva ? DURATA_PASSO_CORSA_MS : DURATA_PASSO_MS;
      scena.tweens.add({
        targets: followerSprite, x: px, y: py, duration: dur, ease: 'Linear',
        onComplete: () => { this._setNpcFrame(followerSprite, dir, false); },
      });
    }

    // Profondità dinamica giocatore/follower (ogni frame, sess. 8 set 2026 —
    // segnalato da Luca: "sembra che io sia sovrapposto a lui"). Prima
    // avevano depth FISSA (player 30, follower 19: il giocatore disegnato
    // sempre sopra, a prescindere da chi fosse davvero più vicino allo
    // schermo) — sbagliato quando un Pokémon alto sta un passo più a SUD del
    // giocatore: in quel caso deve coprirlO lui, non il contrario. Chi ha la
    // Y (verticale) maggiore è più vicino alla "telecamera" e va disegnato
    // sopra, esattamente come nei giochi veri. Gli NPC restano a depth fissa
    // 20 (non toccati, nessuna lamentela su di loro).
    _aggiornaProfonditaFollower() {
      if (!playerSprite || !followerSprite || !followerSprite.visible) return;
      if (followerSprite.y > playerSprite.y) {
        followerSprite.setDepth(30);
        playerSprite.setDepth(19);
      } else {
        followerSprite.setDepth(19);
        playerSprite.setDepth(30);
      }
    }

    // Nome dello sprite di un NPC o allenatore: null = nessuno assegnato,
    // undefined = non si deve proprio vedere.
    _nomeSpriteNpc(tipo, id, ev) {
      let spriteFile = null;


      if (tipo === 'npc') {
        const dati = (typeof DATI_NPC !== 'undefined') ? DATI_NPC[id] : null;
        if (dati && dati.sprite) spriteFile = dati.sprite;
      } else if (tipo === 'trainer') {
        const dati = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[id] : null;
        if (dati && dati.sprite) spriteFile = dati.sprite;
        // Rivale di sempre/Campione (sprite FISSO nei dati, es. rivale_via_vittoria
        // e campione_remo): sprite dinamico su chi hai scelto al laboratorio, non
        // quello fisso scritto nei dati (vedi SPRITE_RIVALE_SCELTO). NON tocca i
        // rivali piazzati in giro per il mondo (dati.sprite assente, sprite letto
        // da ev.props "RIVALE_UOMO"/"RIVALE_DONNA" — quelli restano entrambi
        // sempre visibili, per design).
        // Bug corretto 22 ott 2026: rivale2_via_vittoria ("l'ALTRO" rivale,
        // dati.rivaleAltro) cadeva in questo stesso ramo e veniva swappato
        // su stato.rivale come rivale_via_vittoria — i due finivano per
        // mostrare LO STESSO sprite. Ora rivale2_via_vittoria risolve su
        // altroRivale(), non su stato.rivale.
        if (dati && dati.sprite && (dati.rivale || dati.rivaleAltro || dati.campioneLega) && typeof stato !== 'undefined') {
          const rivaleTarget = dati.rivaleAltro
            ? (typeof altroRivale === 'function' ? altroRivale() : null)
            : stato.rivale;
          if (rivaleTarget && rivaleTarget.nome && SPRITE_RIVALE_SCELTO[rivaleTarget.nome]) {
            spriteFile = SPRITE_RIVALE_SCELTO[rivaleTarget.nome];
          }
        }
        // I 2 rivali di Via Vittoria 5F restano invisibili per sempre dopo
        // la cutscene finale (22 ott 2026, vedi RIVALI_DUO_VIA_VITTORIA):
        // quello sfidato è già "battuto" (resta visibile come ogni altro
        // trainer già battuto, non lo tocchiamo), quello che saluta e
        // sparisce (nascondi_npc, solo per questa sessione) altrimenti
        // tornerebbe visibile a ogni nuovo caricamento della mappa.
        if (id === _rivaleViaVittoriaSalutaESparisce() && _duoRivaliViaVittoriaFinita()) return undefined;
      }
      // Fallback: se non c'è in DATI_*, usa la proprietà "sprite" messa in Tiled.
      if (!spriteFile && ev.props && ev.props.sprite) spriteFile = ev.props.sprite;
      return spriteFile;
    }

    // Texture di un NPC: la sua o, se non ne ha una (o il file manca e non è un
    // personaggio della storia), una casuale ma sempre uguale per lo stesso id.
    async _texDiNpc(tipo, id, ev) {
      // Un abitante può essere un Pokémon (campo `pokemon` in dati/npc.js, es. i Ponyta del maneggio)
      const scheda = (tipo === 'npc' && typeof DATI_NPC !== 'undefined') ? DATI_NPC[id] : null;
      if (scheda && scheda.pokemon) return this._caricaTexFollower(scheda.pokemon);
      const assegnato = this._nomeSpriteNpc(tipo, id, ev);
      if (assegnato === undefined) return null;
      const texKey = assegnato && await this._caricaTexNpc(assegnato);
      if (texKey) return texKey;
      if (assegnato && isSpriteStoria(assegnato)) {
        console.warn('[NPC] Sprite di un personaggio non trovato:', assegnato);
        return null;   // personaggio della storia senza file → resta invisibile (va ripristinato)
      }
      return this._caricaTexNpc(spriteRandomPerId(id));
    }

    async _creaSpritesNPC() {
      const DIR_FRAME = { nord: 13, sud: 1, est: 9, ovest: 5 };
      // I leggendari hanno il loro _creaLeggendari. Le figure si chiedono tutte
      // insieme: una alla volta, in una città, erano secondi di attesa.
      const daCreare = npcStato.filter(st => st.tipo !== 'leggendario' && st.tipo !== 'leggendario_ambientale');
      const texKeys = await Promise.all(daCreare.map(st => this._texDiNpc(st.tipo, st.id, st.ev)));

      for (const [i, st] of daCreare.entries()) {
        const texKey = texKeys[i];
        if (!texKey) continue;

        const px = st.tx * tileSize + tileSize / 2;
        const py = (st.ty + 1) * tileSize;
        const frame = DIR_FRAME[st.dir] || 1;

        const spr = this.add.sprite(px, py, texKey, frame)
          .setOrigin(0.5, 1).setDepth(20);
        if (tileSize < 32) spr.setScale(tileSize / 32);
        if (texKey.startsWith('follower-')) {   // Pokémon: riquadri con molto vuoto, la misura si prende dal disegno vero
          const f = this.textures.get(texKey).get(1);
          const r = this._riquadroVeroDisegno(this.textures.get(texKey).getSourceImage(), f.cutX, f.cutY, f.cutWidth, f.cutHeight);
          spr.setScale((tileSize * BOOST_TAGLIA_OVERWORLD) / Math.max(r.w, r.h));
        }

        st.sprite = spr;
        npcSprites.push(spr);
      }
    }

    // Chi ha una MN pronta per te porta un fumetto sopra la testa (campo `dona` in
    // dati/npc.js o dati/trainer.js, condizioni in mnPronta di js/app.js): sparisce appena la prendi.
    _aggiornaFumettiMN() {
      for (const st of npcStato) {
        const scheda = st.tipo === 'npc' ? DATI_NPC[st.id] : st.tipo === 'trainer' ? DATI_TRAINER[st.id] : null;
        const dona = scheda && scheda.dona;
        if (!dona || !st.sprite || !st.sprite.active) continue;
        const k = tileSize / 32;
        const pronta = !st.nascosto && mnPronta(dona);
        if (pronta && !st.fumetto) {
          const y = st.sprite.y - 48 * k;
          st.fumetto = this.add.image(st.sprite.x, y, 'fumetti-mn', ['mn-taglio', 'mn-spaccaroccia', 'mn-surf', 'mn-volo', 'mn-cascata'].indexOf(dona))
            .setOrigin(0.5, 1).setDepth(10000.6).setScale(k);   // sopra al buio della notte
          st.fumetto.sopraIlBuio = true;
          const su = this.tweens.add({ targets: st.fumetto, y: y - 5 * k, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          st.fumetto.once('destroy', () => su.remove());
          npcSprites.push(st.fumetto);   // così se ne va insieme agli NPC quando cambi mappa
        } else if (!pronta && st.fumetto) {
          st.fumetto.destroy(); st.fumetto = null;
        }
        // Lo Spaccatore al lavoro: il piccone va su e giù sul masso davanti a lui.
        if (dona === 'mn-spaccaroccia' && !st.piccone) {
          st.piccone = this.add.image(st.sprite.x + 9 * k, st.sprite.y - 12 * k, 'piccone')
            .setOrigin(0.1, 0.9).setDepth(21).setScale(0.8 * k).setAngle(-45);
          const colpo = this.tweens.add({ targets: st.piccone, angle: 40, duration: 260, hold: 120, yoyo: true, repeat: -1, repeatDelay: 700, ease: 'Quad.easeIn' });
          st.piccone.once('destroy', () => colpo.remove());
          npcSprites.push(st.piccone);
        }
      }
    }

    // Come si muove un NPC: comanda Tiled, altrimenti la sua scheda in
    // dati/npc.js (prima quel campo non lo leggeva nessuno: 77 abitanti segnati
    // "random" stavano fermi). Chi fa da guardia o ha una scena resta al suo posto.
    _movimentoNpc(ev) {
      if (ev.props.movimento) return String(ev.props.movimento).toLowerCase();
      const dati = (ev.tipo === 'npc' && typeof DATI_NPC !== 'undefined') ? DATI_NPC[ev.id] : null;
      const legato = !dati || dati.gate || dati.cutscene || dati.azione ||
        ev.props.gate === true || ev.props.gate === 'true';
      return legato ? 'fisso' : String(dati.movimento || 'fisso').toLowerCase();
    }

    // Una passeggiata non deve portare un NPC su una porta, su un warp (o nella
    // casella accanto) né in un passaggio stretto, dove sbarrerebbe la strada.
    _vaBenePasseggiare(tx, ty) {
      for (const e of eventiMappa) {
        if (!/warp|porta|spawn|uscita/.test(e.tipo || '')) continue;
        const x0 = e.tx0 ?? e.tx, x1 = e.tx1 ?? e.tx, y0 = e.ty0 ?? e.ty, y1 = e.ty1 ?? e.ty;
        if (tx >= x0 - 1 && tx <= x1 + 1 && ty >= y0 - 1 && ty <= y1 + 1) return false;
      }
      if (acquaSurf && acquaSurf.has(tx + ',' + ty)) return false;   // non si cammina sull'acqua
      const muro = (x, y) => x < 0 || y < 0 || x >= mapW || y >= mapH || !!(collGrid && collGrid[y] && collGrid[y][x] === 1);
      return !(muro(tx - 1, ty) && muro(tx + 1, ty)) && !(muro(tx, ty - 1) && muro(tx, ty + 1));
    }

    // Una casella è libera per un NPC? (bordi, collisioni, player, altri NPC)
    _liberoPerNPC(tx, ty, self) {
      if (tx < 0 || ty < 0 || tx >= mapW || ty >= mapH) return false;
      if (collGrid && collGrid[ty] && collGrid[ty][tx] === 1) return false;
      if (tx === posTile.tx && ty === posTile.ty) return false;
      for (const o of npcStato) {
        if (o !== self && !o.nascosto && o.tx === tx && o.ty === ty) return false;
      }
      return true;
    }

    // Aggiorna movimento NPC (random) e pattuglia trainer — chiamato ogni frame
    _aggiornaNPC() {
      for (const st of npcStato) {
        st.timer++;

        // Trainer in pattuglia: cambia direzione (e quindi cono visivo) periodicamente
        if (st.tipo === 'trainer' && st.patuglia) {
          if (st.timer >= 120) {
            st.timer = 0;
            if (st.direzioneCasuale) {
              // Grunt fermo che "guarda in giro" (19 ott 2026): direzione
              // scelta a caso ad ogni intervallo, non ciclata in ordine fisso.
              st.dir = st.dirCiclo[Math.floor(Math.random() * st.dirCiclo.length)];
            } else {
              st.cicloIdx = (st.cicloIdx + 1) % st.dirCiclo.length;
              st.dir = st.dirCiclo[st.cicloIdx];
            }
            this._setNpcFrame(st.sprite, st.dir, false);
          }
          continue;
        }

        // NPC con movimento casuale
        if (st.movimento === 'random' && !st.inMovimento) {
          if (st.timer >= 75) {
            st.timer = 0;
            const dirs = ['nord', 'sud', 'est', 'ovest'];
            const nd = dirs[Math.floor(Math.random() * 4)];
            st.dir = nd;
            const { dx, dy } = this._dirDelta(nd);
            const ntx = st.tx + dx, nty = st.ty + dy;

            const fuoriRaggio = Math.abs(ntx - st.homeTx) > st.raggio ||
                                Math.abs(nty - st.homeTy) > st.raggio;

            if (!fuoriRaggio && this._liberoPerNPC(ntx, nty, st) && this._vaBenePasseggiare(ntx, nty)) {
              st.tx = ntx; st.ty = nty;
              if (st.sprite) {
                const px = ntx * tileSize + tileSize / 2;
                const py = (nty + 1) * tileSize;
                st.inMovimento = true;
                this._setNpcFrame(st.sprite, nd, true);
                scena.tweens.killTweensOf(st.sprite);
                scena.tweens.add({
                  targets: st.sprite, x: px, y: py, duration: 220, ease: 'Linear',
                  onComplete: () => {
                    st.inMovimento = false;
                    this._setNpcFrame(st.sprite, st.dir, false);
                  },
                });
              }
            } else {
              this._setNpcFrame(st.sprite, nd, false);
            }
          }
        }
      }
    }

    // wLocal/hLocal = dimensioni (in tile) della mappa sorgente di data1d;
    // offPxX/offPxY = posizione (in pixel, spazio di gioco) a cui posizionare
    // i layer risultanti. Con offset 0 e wLocal/hLocal = mapW/mapH è il
    // comportamento di sempre per una mappa singola.
    _renderSplitLayer(data1d, ts, depth, wLocal, hLocal, offPxX, offPxY) {
      const splitAt = ts.splitTiles;
      const parts   = splitParts[ts.name] || 0;
      // Una fetta (layer) per ogni porzione del tileset: la fetta i copre gli
      // indici locali [i*splitAt, (i+1)*splitAt).
      for (let i = 0; i < parts; i++) {
        const key = ts.keyBase + '-' + i;
        const lo  = i * splitAt;
        const hi  = lo + splitAt;
        const data2d = [];
        let hasTiles = false;
        for (let r = 0; r < hLocal; r++) {
          const row = [];
          for (let c = 0; c < wLocal; c++) {
            const gid = data1d[r * wLocal + c];
            if (gid >= ts.firstgid && gid < ts.nextGid) {
              const local = gid - ts.firstgid;
              if (local >= lo && local < hi) {
                row.push(local - lo); hasTiles = true;
              } else {
                row.push(-1);
              }
            } else {
              row.push(-1);
            }
          }
          data2d.push(row);
        }
        if (!hasTiles) continue;
        if (!this.textures.exists(key)) continue;
        const map = this.make.tilemap({ data: data2d, tileWidth: ts.tw, tileHeight: ts.th });
        const tileset = map.addTilesetImage('ts' + i, key, ts.tw, ts.th, 0, 0);
        const layer = map.createLayer(0, tileset);
        if (layer) {
          if (ts.tw !== tileSize) layer.setScale(tileSize / ts.tw);
          if (offPxX || offPxY) layer.setPosition(offPxX, offPxY);
          layer.setDepth(depth);
          layerObjects.push({ layer, lo, depth, offPxX, offPxY });
        }
      }
    }

    _pulisciLayers() {
      for (const s of sfondoObjects) s.destroy();
      sfondoObjects = [];
      for (const obj of layerObjects) {
        try { obj.layer.tilemap.destroy(); } catch (_) {}
      }
      layerObjects = [];
      tilePokeballNascosti = {};
      acquaAnimTiles = [];
      grandiAnimTiles = [];
      for (const s of npcSprites) {
        try { s.destroy(); } catch (_) {}
      }
      npcSprites = [];
      npcStato = [];
      for (const s of massiSprites) {
        try { s.destroy(); } catch (_) {}
      }
      massiSprites = [];
      massiStato = [];
      this._campiPulisci();
    }

    // "Modalità" attuale del personaggio, in ordine di priorità: Bicicletta
    // (esclude Corsa/Surf), poi Surf, poi Corsa, poi normale. Determina quale
    // set di sprite (SPRITE_PLAYER[genere][variante]) va mostrato.
    _variantePlayerAttiva() {
      if (subAttivo) return 'sub';   // priorità massima: sei "sott'acqua" per davvero
      if (biciAttiva) return 'bike';
      if (surfAttivo) return 'surf';
      if (corsaAttiva) return 'run';
      return 'normale';
    }

    // Chiave dell'animazione del giocatore per lo stato attuale (genere +
    // modalità). "tipo" è 'idle' o 'walk'.
    _animKeyPlayer(tipo, dir) {
      const variante = this._variantePlayerAttiva();
      // Fix 26 ott 2026 (segnalato da Luca: "è piccola"): il foglio sub è
      // 32×32 contro i 32×48 di tutti gli altri set (normale/corsa/bici/surf),
      // quindi a parità di scala il personaggio appare più basso/piccolo
      // sott'acqua. Nessun nuovo asset: si ingrandisce lo sprite dello
      // stesso rapporto (48/32 = 1.5×) solo mentre è attiva la variante sub,
      // tornando alla scala normale (1×) in ogni altro caso.
      if (playerSprite) playerSprite.setScale(variante === 'sub' ? 1.5 : 1);
      return `${genereGiocatore}-${variante}-${tipo}-${dir}`;
    }

    _posizionaPlayer(tx, ty) {
      // Anti-blocco (8 dic 2026, segnalato da Luca: dopo la rigenerazione del Tuscolo il
      // salvataggio lo lasciava dentro una roccia): se la casella di arrivo è una collisione
      // vera, il giocatore viene spostato sulla casella libera più vicina (ricerca a onde).
      if (collGrid && collGrid[ty] && collGrid[ty][tx] === 1) {
        const vis = new Set([tx + ',' + ty]);
        let coda = [[tx, ty]];
        let trovata = null;
        while (coda.length && !trovata) {
          const prossima = [];
          for (const [cx, cy] of coda) {
            for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
              const nx = cx + dx, ny = cy + dy;
              const k = nx + ',' + ny;
              if (nx < 0 || ny < 0 || nx >= mapW || ny >= mapH || vis.has(k)) continue;
              vis.add(k);
              if (!(collGrid[ny] && collGrid[ny][nx] === 1)) { trovata = [nx, ny]; break; }
              prossima.push([nx, ny]);
            }
            if (trovata) break;
          }
          coda = prossima;
        }
        if (trovata) { tx = trovata[0]; ty = trovata[1]; spawnGuard = { tx, ty }; }
      }
      posTile = { tx, ty };
      // Sicurezza anti-"volo sull'acqua" (richiesta di Luca, 3 settembre 2026):
      // se la casella di arrivo è acqua surfabile, il Surf si attiva SEMPRE
      // qui, anche se stavaSurfando/surfAttivo non lo prevedevano — copre ogni
      // spawn/warp/ripresa da salvataggio che finisca su acqua (prima si
      // vedeva il personaggio "camminare" sopra il lago finché non si muoveva
      // e triggerava il controllo in _sposta). Punto unico: _posizionaPlayer
      // è l'unica funzione che piazza davvero lo sprite del giocatore.
      if (acquaSurf && acquaSurf.has(tx + ',' + ty)) {
        surfAttivo = true;
      }
      const px = tx * tileSize + tileSize / 2;
      const py = (ty + 1) * tileSize;

      if (!playerSprite) {
        playerSprite = this.add.sprite(px, py, SPRITE_PLAYER[genereGiocatore].normale)
          .setOrigin(0.5, 1).setDepth(30);
        playerSprite.anims.play(this._animKeyPlayer('idle', 'down'));
      } else {
        // IMPORTANTE: ferma eventuali tween di movimento ancora in corso dalla
        // mappa precedente, altrimenti continuano a trascinare lo sprite lontano
        // dallo spawn (il giocatore "appariva" a nord/sud finché non si muoveva).
        this.tweens.killTweensOf(playerSprite);
        playerSprite.setPosition(px, py);
        playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      }

      // Camera centrata di colpo sullo spawn (snap), poi segue il giocatore.
      this.cameras.main.stopFollow();
      this.cameras.main.centerOn(px, py - tileSize / 2);
      this.cameras.main.startFollow(playerSprite, true, 0.15, 0.15, 0, tileSize / 2);
      this.cameras.main.centerOn(px, py - tileSize / 2);

      this._posizionaFollower(tx, ty);
    }

    /* ────────── GAME LOOP ────────── */

    update(_time, delta) {
      this._aggiornaSagome();
      this._villaSegueBuio();
      this._campiSegueBuio();
      // Difesa in più oltre a "bloccato": se per qualunque motivo una
      // cutscene/lotta ha dimenticato di chiamare bloccaMovimento() in un
      // punto preciso (o l'ha richiamato in ritardo dopo un await), il
      // giocatore non deve MAI poter camminare mentre stato.incontroAttivo
      // è vero o un dialogo è a schermo — segnalato da Luca, sess. 18 set
      // 2026 ("durante la cutscene ad ora posso muovermi, questa cosa non
      // va bene").
      if (bloccato) return;
      if (typeof stato !== 'undefined' && stato.incontroAttivo) return;
      if (typeof dialogoInCorso !== 'undefined' && dialogoInCorso) return;

      // NPC e trainer si muovono/guardano ogni frame (Fix 4)
      frameCount++;
      this._aggiornaNPC();
      if (frameCount % 20 === 0) this._aggiornaFumettiMN();
      this._controllaTrainerVista();
      this._aggiornaProfonditaFollower();

      this.moveCD -= delta;

      // Corsa: SHIFT tenuto premuto su PC, pulsante [B] a schermo su mobile.
      corsaAttiva = this.shiftKey.isDown || corsaTouchAttiva;

      // Bicicletta: tasto B, si indossa/toglie solo se posseduta. Non si può
      // pedalare mentre si sta surfando né dentro edifici/interni (palestre,
      // stazioni, case, Lega...) — richiesta esplicita punto 9, sess. 16 set 2026.
      if (Phaser.Input.Keyboard.JustDown(this.biciKey)) {
        const haBici = typeof stato !== 'undefined' && stato.inventario &&
                       stato.inventario.chiave && stato.inventario.chiave.bicicletta;
        if (!haBici) {
          if (typeof mostraToast === 'function') mostraToast('🚲 Non hai la Bicicletta.', 1800);
        } else if (surfAttivo) {
          if (typeof mostraToast === 'function') mostraToast('🚲 Non puoi usare la bici in acqua.', 1800);
        } else if (mappaInfo && mappaInfo.interno && !mappaInfo.biciConsentita) {
          if (typeof mostraToast === 'function') mostraToast('🚲 Non puoi usare la bici qui dentro.', 1800);
        } else {
          biciAttiva = !biciAttiva;
          if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
          this._aggiornaVisibilitaFollower();   // niente follower in bici
        }
      }

      // Canna da pesca: tasto P (sul telefono: [A] davanti all'acqua, o dalla Borsa).
      if (Phaser.Input.Keyboard.JustDown(this.pescaKey)) {
        const haCanna = typeof stato !== 'undefined' && stato.inventario &&
                        stato.inventario.chiave && stato.inventario.chiave.cannaPesca;
        if (!haCanna) {
          if (typeof mostraToast === 'function') mostraToast('🎣 Non hai la Canna da pesca.', 1800);
        } else {
          this._pesca();
        }
      }
      if (pescaInCorso) return;   // con la lenza in acqua non ci si muove

      // Interazione con Spazio (alias di [A], gestito anche via DOM in app.js).
      if (this.spaceKey.isDown && !spaceWasDown) {
        spaceWasDown = true;
        if (eventoVicino) { this._interagisci(eventoVicino); return; }
      }
      if (!this.spaceKey.isDown) spaceWasDown = false;

      // Movimento con le frecce direzionali O col D-pad touch (mobile):
      // stessa identica logica per entrambi, il D-pad si limita a impostare
      // this.dpadDx/dpadDy (vedi _collegaDpad) invece di muovere per conto
      // suo con un setInterval separato — prima i due controlli divergevano.
      const c = this.cursors;

      // Dopo un warp: niente movimento finché non si vedono TUTTI i tasti
      // direzionali rilasciati almeno una volta (vedi attesaRilascioDirezione,
      // impostato in caricaMappa()) — tenere premuta la direzione con cui si
      // è entrati nel warp non deve far ripartire subito il cammino.
      if (attesaRilascioDirezione) {
        const tastoTenuto = c.left.isDown || c.right.isDown || c.up.isDown || c.down.isDown ||
                             !!this.dpadDx || !!this.dpadDy;
        if (tastoTenuto) {
          if (!giocatoreInMovimento && playerSprite) {
            playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
          }
          this._aggiornaMountSurf();
          return;
        }
        attesaRilascioDirezione = false;
      }

      let dx = 0, dy = 0;
      if (c.left.isDown)  dx = -1;
      if (c.right.isDown) dx =  1;
      if (c.up.isDown)    dy = -1;
      if (c.down.isDown)  dy =  1;
      if (dx === 0 && dy === 0 && (this.dpadDx || this.dpadDy)) {
        dx = this.dpadDx || 0;
        dy = this.dpadDy || 0;
      }

      // Fix 1 — niente diagonali: l'asse verticale ha la precedenza.
      if (dy !== 0) dx = 0;

      const dirPremuta = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : dy > 0 ? 'down' : null;

      if (dirPremuta) {
        const direzioneCambiata = dirPremuta !== ultimaDirezionePremuta;
        if (direzioneCambiata) {
          ultimaDirezionePremuta = dirPremuta;
          ultimaDirezioneDall = _time;
        }
        // Si può muovere subito se si sta già camminando (cambio direzione al
        // volo, come in Essentials), oppure se questa direzione è tenuta
        // premuta da almeno SOGLIA_GIRA_PRIMA_MS senza essere cambiata.
        const puoMuoversi = giocatoreInMovimento ||
          (!direzioneCambiata && (_time - ultimaDirezioneDall) >= SOGLIA_GIRA_PRIMA_MS);
        if (puoMuoversi) {
          if (this.moveCD <= 0) {
            this.moveCD = biciAttiva ? DURATA_PASSO_BICI_MS : (corsaAttiva ? DURATA_PASSO_CORSA_MS : DURATA_PASSO_MS);
            this._sposta(dx, dy);
          }
        } else if (!giocatoreInMovimento) {
          // Primo tocco della direzione, personaggio fermo: si gira soltanto
          // sul posto, non si muove ancora (esattamente come nei giochi Pokémon).
          facciata = dirPremuta;
          if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
          // VERA causa principale dell'item 25 (bancone/NPC non riconosciuto,
          // 10 ott 2026): questo è il percorso PIÙ comune di "girarsi senza
          // camminare" — scatta a OGNI primo tocco di una direzione da fermo,
          // anche standosene già adiacenti al banco — e non passava MAI da
          // _aggiornaEventoVicino(). _sposta()/giraSulPosto() (appena corretto
          // più sotto) copre solo il caso di movimento bloccato da un
          // ostacolo, non questo. Generale per tutti i NPC/banconi del gioco.
          this._aggiornaEventoVicino();
        }
      } else {
        ultimaDirezionePremuta = null;
        if (!giocatoreInMovimento) {
          // Non forzare "idle" mentre il tween del passo corrente è ancora in
          // corso (tasto rilasciato a metà casella): altrimenti l'animazione
          // "cammina" viene tagliata e riparte da zero ad ogni casella.
          if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
        }
      }

      this._aggiornaMountSurf();
    }

    // PROBLEMA 4b: sprite composito durante il Surf — "base_surf" (la
    // cavalcatura, Graphics/Characters/base_surf di Essentials) sotto al
    // personaggio, sempre nella stessa posizione/direzione/fotogramma del
    // giocatore. Creazione/distruzione "just in time" come in Essentials
    // (Sprite_SurfBase#update): esiste solo mentre surfAttivo è vero.
    _aggiornaMountSurf() {
      if (!surfAttivo) {
        if (mountSurfSprite) { mountSurfSprite.destroy(); mountSurfSprite = null; }
        return;
      }
      if (!playerSprite) return;
      // La cavalcatura va un filo più in basso del personaggio (segnalato da
      // Luca: col punto d'ancoraggio identico il personaggio "usciva" dal
      // disegno della cavalcatura, sembrava fluttuare sopra invece che
      // seduto sopra) — piccolo scarto verticale verso il basso.
      const OFFSET_Y_MOUNT = 10;
      if (!mountSurfSprite) {
        try {
          mountSurfSprite = this.add.sprite(playerSprite.x, playerSprite.y + OFFSET_Y_MOUNT, 'base-surf')
            .setOrigin(0.5, 1);
        } catch (err) {
          console.error('[Surf] Creazione mountSurfSprite fallita:', err);
          return;
        }
      }
      // Stessa griglia 4x4 del personaggio (colonna = fotogramma 0-3, riga =
      // direzione down/left/right/up nello stesso ordine): riusa esattamente
      // il fotogramma corrente del giocatore, così la cavalcatura "respira"
      // in sincrono con la posa/camminata del personaggio sopra di lei.
      // NOTA: playerSprite.frame.name è il numero di frame nella texture
      // (0-15, quello che serve) — anims.currentFrame.index è tutt'altra
      // cosa (posizione 1-based DENTRO la sequenza dell'animazione corrente,
      // es. 1-4 per "walk-right" invece di 8-11: darebbe la cavalcatura
      // sbagliata quasi sempre).
      const frameGiocatore = parseInt(playerSprite.frame.name, 10) || 0;
      mountSurfSprite.setFrame(frameGiocatore);
      mountSurfSprite.setPosition(playerSprite.x, playerSprite.y + OFFSET_Y_MOUNT);
      // Sotto al personaggio (che sta "seduto" sopra), sopra al resto del fondale.
      mountSurfSprite.setDepth(playerSprite.depth - 1);
    }

    /* ────────── MOVIMENTO ──────────
       Modello a tre concetti separati (mai mescolati tra loro):
       1) collGrid  = collisione VERA, immutabile, blocca sempre (a piedi o in Surf).
       2) acquaSurf = insieme di celle "acqua surfabile" (rettangoli trigger_surf).
       3) surfAttivo = stato del player (sto surfando sì/no), non una proprietà delle celle.
       Ordine di valutazione: prima la collisione (vince sempre), poi l'acqua. */
    _sposta(dx, dy, daGhiaccio) {
      if (bloccato) return;
      // Mentre si scivola sul ghiaccio l'input manuale (tasti/bottoni) viene
      // ignorato: solo la catena automatica di scivolamento (daGhiaccio=true,
      // vedi in fondo) può muovere il giocatore, finché non sbatte da qualche
      // parte o il ghiaccio finisce. Di default assumiamo che questo passo
      // fermi lo scivolamento: si riattiva sotto solo se il ghiaccio continua.
      if (scivolandoGhiaccio && !daGhiaccio) return;
      scivolandoGhiaccio = false;
      const newTx = posTile.tx + dx;
      const newTy = posTile.ty + dy;

      if (newTx < 0 || newTx >= mapW || newTy < 0 || newTy >= mapH) {
        this._gestisciUscitaBordo(dx, dy);
        return;
      }

      if (dx < 0) facciata = 'left';
      else if (dx > 0) facciata = 'right';
      else if (dy < 0) facciata = 'up';
      else facciata = 'down';

      // "Passo 0" (richiesta esplicita di Luca, 9-10 ott 2026): girarsi sul
      // posto senza spostarsi (bloccato da un ostacolo qualsiasi) fa
      // avanzare il TEMPO come un passo vero, ma NON veleno/meteo/incontri
      // (secondo argomento "false" di onPassoCb/alPasso) — altrimenti
      // bastava mashare contro un muro per far scattare tutto quanto.
      // Usata da OGNI "return" per blocco qui sotto, invece di duplicare
      // l'animazione idle + la chiamata a onPassoCb in ognuno.
      const giraSulPosto = () => {
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
        if (onPassoCb) onPassoCb({ ...posLatLon }, false);
        // BUG VERO dell'item 25 (bancone/NPC dietro banco), trovato 10 ott
        // 2026: _aggiornaEventoVicino() veniva richiamata SOLO dopo un passo
        // VERO (vedi sotto, fine di _sposta), mai dopo un semplice giro sul
        // posto. "facciata" invece cambia SEMPRE (riga sopra), anche quando
        // il movimento è bloccato. Risultato: se sei già fermo adiacente al
        // banco e ti limiti a girarti verso l'NPC (senza spostarti, perché
        // non c'è dove andare), il gioco continuava a "vedere" la direzione
        // vecchia finché non facevi un passo vero altrove e tornavi indietro.
        // Questo è generale per TUTTI i banconi/NPC del gioco, non un caso
        // singolo — un solo punto di correzione per tutti.
        this._aggiornaEventoVicino();
      };

      // 1) Collisione vera: blocca SEMPRE, in Surf o a piedi. Nessuna eccezione,
      // nessuna mutazione di collGrid da parte del Surf.
      if (collGrid && collGrid[newTy] && collGrid[newTy][newTx] === 1) {
        giraSulPosto();
        return;
      }

      // 1b) Bordo nord (Caves.tsj tile 482, vedi muroNordTiles): la casella è
      // calpestabile, ma non si attraversa il suo lato nord in nessuna delle
      // due direzioni — salendo (dy<0) dalla casella su cui si è già, o
      // scendendo (dy>0) su quella di arrivo.
      if (muroNordTiles && muroNordTiles.size) {
        if (dy < 0 && muroNordTiles.has(posTile.tx + ',' + posTile.ty)) {
          giraSulPosto();
          return;
        }
        if (dy > 0 && muroNordTiles.has(newTx + ',' + newTy)) {
          giraSulPosto();
          return;
        }
      }

      // 1c) Collisione direzionale (dirupo a senso unico, Antro Kyogre — vedi
      // collisioniDirezionali/_buildCollisioniDirezionali): la casella di
      // arrivo è normalmente calpestabile, ma se il movimento richiesto va
      // nella direzione "bloccata" di una zona che la copre, si comporta
      // come un muro.
      if (collisioniDirezionali && collisioniDirezionali.length) {
        for (const z of collisioniDirezionali) {
          if (newTx < z.tx0 || newTx > z.tx1 || newTy < z.ty0 || newTy > z.ty1) continue;
          if (dx === z.dx && dy === z.dy) { giraSulPosto(); return; }
        }
      }

      // 2) Acqua: si entra SOLO se si sta già surfando (acqua → acqua, silenzioso,
      // anche tra rettangoli trigger_surf diversi e affiancati). Se non si sta
      // ancora surfando, l'acqua è invalicabile camminando — l'ingresso iniziale
      // (terra → acqua) passa dal prompt [A] sul rettangolo trigger_surf
      // (_gestisciTrigger), non dal movimento con le frecce.
      const inAcqua = acquaSurf && acquaSurf.has(newTx + ',' + newTy);
      if (inAcqua && !surfAttivo) {
        giraSulPosto();
        return;
      }
      // 3) Terra: se si stava surfando, si scende dall'acqua automaticamente,
      // una volta sola, silenziosamente.
      if (!inAcqua && surfAttivo) {
        surfAttivo = false;
        this._aggiornaVisibilitaFollower();   // il follower ricompare uscendo dall'acqua
      }

      // NPC e trainer sono solidi: non ci si passa attraverso
      for (const o of npcStato) {
        if (!o.nascosto && o.tx === newTx && o.ty === newTy) {
          giraSulPosto();
          return;
        }
      }

      // Porta a scomparsa (Osservatorio CoTrAL, sess. 15 set 2026): solida
      // finché non è stata aperta (con la chiave, o tramite l'interruttore
      // della statua per quella controllata_da_interruttore). Una volta
      // aperta, il tile è già stato rimosso da _applicaPorteScomparse al
      // caricamento mappa: qui basta non bloccare più il passaggio.
      if (this._portaScomparsaBlocca(newTx, newTy)) {
        giraSulPosto();
        return;
      }

      // Masso spingibile (MN Forza): camminandoci contro, prova a spingerlo
      // di una casella. Se non si sposta (bloccato, o niente MN Forza) il
      // giocatore resta fermo, esattamente come contro un ostacolo qualsiasi.
      const massoQui = massiStato.find(m => m.tx === newTx && m.ty === newTy);
      if (massoQui) {
        const spostato = this._provaSpingiMasso(massoQui, dx, dy);
        if (!spostato) {
          giraSulPosto();
          return;
        }
      }

      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('walk', facciata), true);

      // Il follower prende il posto che il giocatore sta per lasciare (tx,ty
      // VECCHI, prima di aggiornare posTile qui sotto) — vedi _passoFollower.
      this._passoFollower(posTile.tx, posTile.ty);

      posTile = { tx: newTx, ty: newTy };
      const px = newTx * tileSize + tileSize / 2;
      const py = (newTy + 1) * tileSize;
      const dur = biciAttiva ? DURATA_PASSO_BICI_MS : (corsaAttiva ? DURATA_PASSO_CORSA_MS : DURATA_PASSO_MS);

      if (playerSprite) {
        scena.tweens.killTweensOf(playerSprite);
        giocatoreInMovimento = true;
        scena.tweens.add({
          targets: playerSprite, x: px, y: py, duration: dur, ease: 'Linear',
          onComplete: () => { giocatoreInMovimento = false; },
        });
      }

      // In cluster: la mappa "sotto i piedi" è DERIVATA dalla posizione (Parte 5),
      // non è un cambio mappa vero — nessun fade/reset. Aggiorna solo la mappa
      // corrente (serve a mappaInfo/lat-lon, a città-visitata, e al punto di
      // ritorno corretto se il giocatore entra in un interno da qui).
      if (clusterAttivo) {
        const nuovaSub = this._mappaSottoGiocatore();
        if (nuovaSub && nuovaSub !== mappaCorrente) {
          mappaCorrente = nuovaSub;
          const box = clusterBoxes[mappaCorrente];
          mappaInfo = { ...MAPPE[mappaCorrente], mapW: box.w, mapH: box.h };
          if (typeof aggiornaBottoneVolo === 'function') aggiornaBottoneVolo(); // il tasto Volo dipende dal luogo
          if (mappaInfo.interno && !mappaInfo.biciConsentita) biciAttiva = false;   // niente bici in edifici/interni (punto 9) - eccezione Lega Pokémon
          const comune = MAPPA_COMUNE[mappaCorrente];
          if (comune && typeof stato !== 'undefined' && Array.isArray(stato.cittaVisitate) &&
              !stato.cittaVisitate.includes(comune)) {
            stato.cittaVisitate.push(comune);
          }
          // Bug vero corretto 4 nov 2026 (segnalato da Luca: "la musica non
          // c'è su tutte le mappe"): caricaMappa() chiama Musica.suonaPerMappa
          // una volta sola, all'ENTRATA nel cluster — ma dentro un cluster ci
          // si sposta tra mappe membro (città ↔ percorsi, centro ↔ piazza)
          // SENZA mai richiamare caricaMappa (è la "cucitura", nessun fade/
          // reset, vedi commento sopra). La musica restava quindi quella di
          // quando sei entrato nel cluster, qualunque mappa membro
          // attraversassi dopo — qui invece va aggiornata ad ogni cambio di
          // mappa membro, esattamente come città-visitata appena sopra.
          if (typeof Musica !== 'undefined') Musica.suonaPerMappa(mappaCorrente);
        }
      }

      this._aggiornaLatLon();
      if (typeof stato !== 'undefined') stato.posizione = { ...posLatLon };
      if (onPassoCb) onPassoCb({ ...posLatLon });

      this._aggiornaEventoVicino();
      this._controllaEventiCalpestabili();

      // Ghiaccio scivoloso (Caves.tsj, tile locale 944 — Monte Cavo, sessione
      // 8 agosto): il giocatore continua a scivolare da solo nella STESSA
      // direzione dell'ultimo passo, finché non trova un ostacolo (torna
      // bloccato dentro _sposta stesso, vedi collisione/NPC/masso sopra) o un
      // tile non ghiacciato — a quel punto si ferma e riprende il comando
      // normale. Si interrompe anche se nel frattempo è scattato un incontro
      // o un dialogo (encounter/erba_alta calpestata durante lo scivolamento).
      if (ghiaccioTiles && ghiaccioTiles.has(newTx + ',' + newTy)) {
        scivolandoGhiaccio = true;
        const giroScivolo = this._giroMappa;
        scena.time.delayedCall(dur, () => {
          if (bloccato || giroScivolo !== this._giroMappa || posTile.tx !== newTx || posTile.ty !== newTy || (typeof stato !== 'undefined' && stato.incontroAttivo) ||
              (typeof dialogoInCorso !== 'undefined' && dialogoInCorso)) {
            scivolandoGhiaccio = false;
            return;
          }
          this._sposta(dx, dy, true);
        });
      }
    }

    // (Parte 5) Restituisce la chiave della mappa membro del cluster attivo
    // che contiene la posizione corrente del giocatore, o null se — per un
    // istante — si trova in un vuoto (non dovrebbe succedere: il vuoto è già
    // bloccante in collGrid). Fuori da un cluster non serve: torna null.
    _mappaSottoGiocatore() {
      if (!clusterAttivo) return null;
      for (const k of Object.keys(clusterBoxes)) {
        const b = clusterBoxes[k];
        if (posTile.tx >= b.offsetX && posTile.tx < b.offsetX + b.w &&
            posTile.ty >= b.offsetY && posTile.ty < b.offsetY + b.h) return k;
      }
      return null;
    }

    // ── Velo giorno/notte (sessione 3 agosto, esteso a tutto il mondo il 28
    // settembre 2026) ──────────────────────────────────────────────────
    // Fasce/colori/opacità decisi dall'utente. Attivo su OGNI mappa che non
    // sia un interno (interno:true in MAPPE) né un dungeon/grotta
    // (tema:'cave'/'icecave') — automatico, non serve più elencare le mappe
    // a mano: ogni mappa esterna nuova lo prende da sola.
    _fasciaVisiva(minuti) {
      if (minuti >= 300 && minuti < 420)  return 'alba';      // 05:00–07:00
      if (minuti >= 420 && minuti < 1080) return 'giorno';    // 07:00–18:00
      if (minuti >= 1080 && minuti < 1200) return 'tramonto'; // 18:00–20:00
      return 'notte';                                        // 20:00–05:00
    }

    // Rettangolo di mondo che si vede davvero, per gli oggetti fermi sullo schermo
    // (setScrollFactor 0). Lo zoom li rimpicciolisce insieme alla mappa: sui
    // telefoni è minore di 1, quindi "grande come lo schermo" NON basta a coprirlo.
    _areaSchermo() {
      const c = this.cameras.main, w = c.width / c.zoom, h = c.height / c.zoom;
      return { cx: c.width / 2, cy: c.height / 2, w, h, x0: c.width / 2 - w / 2, y0: c.height / 2 - h / 2 };
    }

    _copriSchermo(velo) {
      if (!velo) return;
      const a = this._areaSchermo();
      velo.setSize(a.w + 64, a.h + 64).setOrigin(0.5).setPosition(a.cx, a.cy);
    }

    _aggiornaVeloTempo() {
      const VELO_FASCE = {
        alba:     { colore: 0xffb066, opacita: 0.10 }, // molto più leggera/vacua
        giorno:   { colore: 0x000000, opacita: 0 },
        tramonto: { colore: 0xff7a2e, opacita: 0.12 }, // molto più leggera/vacua
        // Notte (1 gen 2027, segnalata da Luca: "si capisce che è un velo nero
        // messo sopra"): non si copre più la mappa di scuro, si MOLTIPLICANO i
        // suoi colori per un blu notte. I colori restano vivi, come al chiaro di luna.
        notte:    { colore: TINTA_NOTTE, opacita: 1, moltiplica: true },
      };

      if (!this._veloRect) {
        this._veloRect = this.add.rectangle(
          0, 0, 10, 10, 0x000000, 0
        );
        this._veloRect.setScrollFactor(0);
        this._veloRect.setDepth(10000); // sopra tile/sprite (sopra_testa=50), sotto la UI (DOM)
      }
      this._copriSchermo(this._veloRect);

      const def = MAPPE[mappaCorrente];
      let scelta;
      // Dungeon/grotte (MAPPE[...].tema === 'cave'/'icecave'): sempre giorno,
      // MAI notte/alba/tramonto (richiesta esplicita utente, sessione 6
      // agosto — il contrario di quanto assunto prima con 'grotta', che
      // infatti non è mai stato impostato da nessuna mappa).
      const eGrottaSempreGiorno = def && (def.tema === 'cave' || def.tema === 'icecave');
      // Giorno/notte su TUTTE le mappe del mondo tranne interni e dungeon/grotte
      // (richiesta esplicita di Luca, sess. 28 set 2026): niente più elenco
      // scritto a mano da tenere aggiornato ogni volta che nasce una mappa
      // nuova — basta che la mappa NON sia 'interno:true' e non sia una grotta.
      if (!def || def.interno || eGrottaSempreGiorno) {
        scelta = VELO_FASCE.giorno; // niente velo: interno o grotta
      } else if (def.grotta) {
        scelta = VELO_FASCE.notte; // riservato a un futuro uso diverso da 'tema cave' (oggi inutilizzato)
      } else {
        const minuti = (typeof stato !== 'undefined' && stato.tempo) ? stato.tempo.minuti : 480;
        scelta = VELO_FASCE[this._fasciaVisiva(minuti)];
      }
      this._veloRect.setFillStyle(scelta.colore, scelta.opacita);
      this._veloRect.setBlendMode(scelta.moltiplica ? Phaser.BlendModes.MULTIPLY : Phaser.BlendModes.NORMAL);
      this._aggiornaVisibilitaLuci();
    }

    // ── Meteo overworld (Sole/Pioggia/Grandine — sessione 31 agosto) ────
    // Legge `stato.meteo.tipo` (deciso/ruotato in app.js, aggiornaMeteo()) e
    // disegna un velo colorato + particelle sopra la mappa attuale. La
    // GRANDINE è visibile solo su Monte Cavo (unica zona innevata); Sole e
    // Pioggia ovunque all'aperto (non in interni/grotte). Sabbia non ha
    // ancora una zona (nessuna zona desertica in gioco), quindi non viene
    // mai disegnata qui anche se in futuro stato.meteo.tipo la prevedesse.
    _aggiornaVeloMeteo() {
      const tipo = (typeof stato !== 'undefined' && stato.meteo) ? stato.meteo.tipo : 'sereno';
      const def = MAPPE[mappaCorrente];
      const eInterno = !def || def.interno;
      const eGrottaBuia = def && (def.tema === 'cave' || def.tema === 'icecave') && mappaCorrente !== 'monte_cavo';

      let tipoVisibile = (eInterno || eGrottaBuia) ? 'sereno' : tipo;
      if (tipoVisibile === 'grandine' && mappaCorrente !== 'monte_cavo') tipoVisibile = 'sereno';
      // Tempesta di sabbia FISSA e permanente fuori dall'Osservatorio (punto
      // 7, sess. 16 set 2026: "gli eventi metereologici strani... si vedono
      // fuori dall'osservatorio... c'è sempre questa tempesta lì") — non è
      // pilotata da stato.meteo.tipo, sovrascrive qualunque meteo globale.
      // NON basta controllare mappaCorrente === 'osservatorio': dentro il
      // cluster 'montepo' il bounding box di monteporzio si sovrappone a
      // quello di osservatorio, e _mappaSottoGiocatore() (primo box che
      // contiene la casella) risolve quella zona come 'monteporzio', non
      // 'osservatorio' — stesso bug scovato sul trigger del confronto, sess.
      // 17 set 2026. Qui controlliamo la posizione VERA contro il bounding
      // box reale di osservatorio, indipendentemente da cosa dice mappaCorrente.
      const boxOss = clusterAttivo === 'montepo' ? clusterBoxes.osservatorio : null;
      const suOsservatorio = mappaCorrente === 'osservatorio' || (boxOss &&
        posTile.tx >= boxOss.offsetX && posTile.tx < boxOss.offsetX + boxOss.w &&
        posTile.ty >= boxOss.offsetY && posTile.ty < boxOss.offsetY + boxOss.h);
      if (!eInterno && suOsservatorio) tipoVisibile = 'sabbia';

      if (!this._veloMeteoRect) {
        this._veloMeteoRect = this.add.rectangle(
          0, 0, 10, 10, 0x000000, 0
        );
        this._veloMeteoRect.setScrollFactor(0);
        this._veloMeteoRect.setDepth(10001); // sopra il velo giorno/notte (10000)
      }
      this._copriSchermo(this._veloMeteoRect);

      const TINTE_METEO = {
        sereno:   { colore: 0x000000, opacita: 0 },
        pioggia:  { colore: 0x1a2a4a, opacita: 0.22 },
        sole:     { colore: 0xffdd66, opacita: 0.12 },
        grandine: { colore: 0xcfe6f5, opacita: 0.20 },
        sabbia:   { colore: 0xc9a15c, opacita: 0.30 },
      };
      const t = TINTE_METEO[tipoVisibile] || TINTE_METEO.sereno;
      this._veloMeteoRect.setFillStyle(t.colore, t.opacita);

      this._gestisciParticelleMeteo(tipoVisibile);
    }

    // Crea/ferma l'emettitore di particelle giusto per il meteo attuale
    // (pioggia = strisce diagonali, grandine = fiocchi). Rigenera solo se il
    // tipo è cambiato rispetto all'ultima chiamata (evita emettitori doppi).
    _gestisciParticelleMeteo(tipo) {
      if (tipo === this._particelleMeteoTipo) return;
      this._particelleMeteoTipo = tipo;

      if (this._emitterMeteo) {
        this._emitterMeteo.stop();
        this._emitterMeteo.destroy();
        this._emitterMeteo = null;
      }
      if (tipo !== 'pioggia' && tipo !== 'grandine' && tipo !== 'sabbia') return;

      if (!this.textures.exists('meteo-goccia')) {
        const g1 = this.make.graphics({ x: 0, y: 0, add: false });
        g1.fillStyle(0xffffff, 1);
        g1.fillRect(0, 0, 3, 14);
        g1.generateTexture('meteo-goccia', 3, 14);
        g1.destroy();
        const g2 = this.make.graphics({ x: 0, y: 0, add: false });
        g2.fillStyle(0xffffff, 1);
        g2.fillCircle(3, 3, 3);
        g2.generateTexture('meteo-fiocco', 6, 6);
        g2.destroy();
      }
      if (!this.textures.exists('meteo-sabbia')) {
        const g3 = this.make.graphics({ x: 0, y: 0, add: false });
        g3.fillStyle(0xffffff, 1);
        g3.fillRect(0, 0, 10, 3);
        g3.generateTexture('meteo-sabbia', 10, 3);
        g3.destroy();
      }

      const { x0, y0, w, h } = this._areaSchermo();
      if (tipo === 'pioggia') {
        this._emitterMeteo = this.add.particles(0, 0, 'meteo-goccia', {
          x: { min: x0, max: x0 + w + 60 }, y: { min: y0 - 200, max: y0 + h * 0.6 },
          lifespan: 700,
          speedY: { min: 700, max: 900 }, speedX: { min: -60, max: -30 },
          scaleY: { min: 0.8, max: 1.3 },
          alpha: { start: 0.55, end: 0.2 },
          quantity: 3, frequency: 20,
          tint: 0xbcd6f0,
        });
      } else if (tipo === 'sabbia') {
        // Vento orizzontale carico di sabbia: entra da sinistra, attraversa
        // tutto lo schermo (niente caduta verticale come pioggia/grandine).
        this._emitterMeteo = this.add.particles(0, 0, 'meteo-sabbia', {
          x: { min: x0 - 200, max: x0 + w * 0.5 }, y: { min: y0, max: y0 + h },
          lifespan: 1100,
          speedX: { min: 500, max: 760 }, speedY: { min: -30, max: 30 },
          scaleX: { min: 0.6, max: 1.4 },
          alpha: { start: 0.6, end: 0.15 },
          quantity: 3, frequency: 18,
          tint: 0xd8b26e,
        });
      } else {
        this._emitterMeteo = this.add.particles(0, 0, 'meteo-fiocco', {
          x: { min: x0, max: x0 + w }, y: { min: y0 - 100, max: y0 + h * 0.6 },
          lifespan: 1400,
          speedY: { min: 220, max: 320 }, speedX: { min: -20, max: 20 },
          alpha: { start: 0.8, end: 0.3 },
          quantity: 2, frequency: 60,
          tint: 0xffffff,
        });
      }
      this._emitterMeteo.setScrollFactor(0);
      this._emitterMeteo.setDepth(10002);
    }

    // Contesto per la ruota casuale del meteo (app.js, aggiornaMeteo()):
    // outdoor = mappa aperta dove può piovere/splendere il sole; monteCavo =
    // unica zona dove la grandine è ammessa.
    _contestoMeteo() {
      const def = MAPPE[mappaCorrente];
      const eInterno = !def || def.interno;
      const eGrottaBuia = def && (def.tema === 'cave' || def.tema === 'icecave') && mappaCorrente !== 'monte_cavo';
      // Area "Sabbia" dell'Osservatorio (richiesta di Luca, 6 ott 2026):
      // tempesta di sabbia PERENNE, ma solo dentro quel rettangolo preciso,
      // non su tutta la mappa dell'Osservatorio — stesso principio di
      // monteCavo sopra, ma per zona invece che per mappa intera.
      let sabbiaOsservatorio = false;
      if (mappaCorrente === 'osservatorio') {
        for (const ev of eventiMappa) {
          if (ev.tipo === 'erba_alta' && ev.props && ev.props.id === 'incontri sabbia osservatorio' &&
              ev.w > 0 && ev.h > 0 &&
              posTile.tx >= ev.tx0 && posTile.tx <= ev.tx1 && posTile.ty >= ev.ty0 && posTile.ty <= ev.ty1) {
            sabbiaOsservatorio = true;
            break;
          }
        }
      }
      return {
        outdoor: !eInterno && !eGrottaBuia,
        monteCavo: mappaCorrente === 'monte_cavo',
        sabbiaOsservatorio,
        // Bosco del Signor Tuscolo (19 ott 2026, richiesta Luca): pioggia
        // PERENNE su tutta la mappa, stesso principio di sabbiaOsservatorio
        // ma senza bisogno di un rettangolo dedicato (qui vale ovunque).
        pioggiaFissa: mappaCorrente === 'bosco_signor_tuscolo',
        mappa: mappaCorrente,
        // Sess. 1 ott 2026: le mappe dello stesso cluster sono la STESSA zona
        // "incollata" visivamente (es. Percorso 1 e Borgata Tuscolana) — il
        // meteo va condiviso tra tutte, non tirato a parte per ciascuna
        // (altrimenti pioveva di qua e c'era il sole a un passo di distanza).
        // Fallback alla chiave mappa se non fa parte di nessun cluster.
        chiaveMeteo: trovaCluster(mappaCorrente) || mappaCorrente,
      };
    }

    // Chiave della mappa membro (del cluster attivo, o mappaCorrente se
    // mappa singola) a cui appartiene la cella (tx,ty) in coordinate
    // cluster-globali. Riusata da _getTileType sia per l'id incontri sia
    // per sapere se QUESTA mappa ha un tileset "outside" rilevabile.
    _chiaveMappaPerCella(tx, ty) {
      let chiaveMappa = mappaCorrente;
      if (clusterAttivo) {
        for (const kk of Object.keys(clusterBoxes)) {
          const b = clusterBoxes[kk];
          if (tx >= b.offsetX && tx < b.offsetX + b.w && ty >= b.offsetY && ty < b.offsetY + b.h) {
            chiaveMappa = kk; break;
          }
        }
      }
      return chiaveMappa;
    }

    // Fix 2 — tipo di terreno sotto una casella, letto dalle zone del layer eventi.
    // Restituisce l'oggetto zona ('erba_alta' | 'acqua' | 'incontri') o null.
    _getTileType(tx, ty) {
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'erba_alta' && ev.tipo !== 'acqua' && ev.tipo !== 'incontri') continue;
        if (ev.w > 0 && ev.h > 0 &&
            tx >= ev.tx0 && tx <= ev.tx1 && ty >= ev.ty0 && ty <= ev.ty1) {
          // Sess. 14 ott 2026 (richiesta esplicita di Luca): un rettangolo
          // 'erba_alta' spesso copre una zona INTERA (sentieri, decorazioni
          // comprese), ma gli incontri veri scattano solo dove c'è DAVVERO
          // erba alta o acqua — mai sul resto del rettangolo. Il rettangolo
          // resta comunque chi decide QUALE tabella usare (il suo "id"),
          // solo che ora deve anche combaciare col tile vero sotto i piedi.
          // 'acqua'/'incontri' restano come prima (già pensati per essere
          // precisi, niente filtro aggiuntivo).
          if (ev.tipo === 'erba_alta') {
            // Override manuali su Tiled (proprietà bool sul rettangolo),
            // sess. 24 ott 2026 — vincono sempre sulla regola automatica:
            //  - tutto_il_rettangolo: forza "zona piena" anche su una mappa
            //    con erba vera (non serve oggi, escape hatch per il futuro).
            //  - solo_erba_vera: forza il filtro per-tile anche su una mappa
            //    SENZA erba vera (serve a Via Vittoria 2F: pavimento di
            //    grotta ma con una vasca d'acqua surfabile vera — gli
            //    incontri devono scattare solo sull'acqua, mai a terra).
            const forzaPieno  = ev.props && (ev.props.tutto_il_rettangolo === true || ev.props.tutto_il_rettangolo === 'true');
            const forzaFiltro = ev.props && (ev.props.solo_erba_vera === true || ev.props.solo_erba_vera === 'true');
            if (!forzaPieno) {
              const chiaveMappaQui = this._chiaveMappaPerCella(tx, ty);
              const rilevabile = forzaFiltro || (mappeConErbaRilevabile && mappeConErbaRilevabile.has(chiaveMappaQui));
              if (rilevabile) {
                const suAcqua = acquaSurf && acquaSurf.has(tx + ',' + ty);
                const suErbaVera = erbaAltaAuto && erbaAltaAuto.has(tx + ',' + ty);
                if (!suAcqua && !suErbaVera) continue;
              }
              // Mappa senza nessun tile d'erba vera (dungeon, Monte Po,
              // Via Vittoria, Monte Cavo, Villa Torlonia p1, Lago Albano
              // profondo...): nessun segnale tile-per-tile affidabile, il
              // rettangolo è "zona piena" (ogni casella calpestabile è
              // zona incontri) — stesso comportamento già in uso su Zona
              // Safari/Villa Torlonia p0, che non includono outside.tsx.
            }
          }
          return ev;
        }
      }
      // Ogni casella d'acqua surfabile è ANCHE zona incontri, come l'erba alta:
      // non serve disegnare un rettangolo "acqua" separato che ricalchi ogni
      // trigger_surf. Se ci si trova su una casella acquaSurf (e quindi si sta
      // per forza surfando, altrimenti non ci si potrebbe stare: vedi _sposta),
      // riusa il rettangolo trigger_surf che copre la casella — ha già un "id"
      // proprio, da usare come chiave in DATI_INCONTRI.
      if (acquaSurf && acquaSurf.has(tx + ',' + ty)) {
        for (const ev of eventiMappa) {
          if (ev.tipo !== 'trigger_surf') continue;
          if (ev.w > 0 && ev.h > 0 &&
              tx >= ev.tx0 && tx <= ev.tx1 && ty >= ev.ty0 && ty <= ev.ty1) {
            return ev;
          }
        }
      }
      // Erba alta riconosciuta dal TILE (non da un rettangolo disegnato a
      // mano): incrementa il sistema a zone, non lo sostituisce. Usa l'id
      // incontri già usato dagli altri rettangoli erba_alta di QUESTA mappa
      // membro (ogni mappa ne usa uno solo). Se la mappa non ne ha nessuno,
      // niente incontro automatico "indovinato".
      if (erbaAltaAuto && erbaAltaAuto.has(tx + ',' + ty)) {
        const chiaveMappa = this._chiaveMappaPerCella(tx, ty);
        const id = erbaAltaIdPerMappa[chiaveMappa];
        if (id) return { tipo: 'erba_alta', id, props: { id }, w: 0, h: 0, tx, ty };
      }
      // Grotte a "incontri costanti" (Tunnel Roccioso e simili, sessione 6
      // agosto, MAPPE[...].incontriCostanti): come in ogni dungeon Pokémon,
      // TUTTO il pavimento è zona incontri — non serve disegnare rettangoli
      // erba_alta. Unica eccezione: un riquadro 7x7 (raggio 3) attorno a un
      // eventuale leggendario fermo sulla mappa (fisso o "ambientale"), per
      // lasciargli respiro visivo. Ultimo fallback, dopo rettangoli/tile/acqua.
      const defMappa = MAPPE[mappaCorrente];
      if (defMappa && defMappa.incontriCostanti && defMappa.incontriId &&
          !this._vicinoALeggendarioFermo(tx, ty)) {
        return { tipo: 'incontri', id: defMappa.incontriId, props: { id: defMappa.incontriId }, w: 0, h: 0, tx, ty };
      }
      return null;
    }

    // Debug/test da console (sess. 24 ott 2026, richiesta esplicita di Luca
    // per verificare "qui dovrebbe scattare un incontro" senza dover
    // camminare avanti e indietro, anche da telefono con un segnalibro
    // javascript:): GameMap.debugIncontri() stampa per la casella sotto i
    // piedi del giocatore la zona trovata da _getTileType, il TIPO
    // effettivo (erba filtrata/zona piena/acqua/costante), la tabella
    // DATI_INCONTRI usata e la sua probabilità.
    _debugIncontriInfo() {
      const tx = posTile.tx, ty = posTile.ty;
      const terreno = this._getTileType(tx, ty);
      const info = { mappa: mappaCorrente, tx, ty, zona: null, tipoReale: null, id: null, probabilita: null, tabellaEsiste: false };
      if (!terreno) {
        console.log('[debugIncontri]', info, '→ NESSUNA zona incontri su questa casella.');
        return info;
      }
      const id = terreno.id || (terreno.props && terreno.props.id) || '';
      const chiaveMappaQui = this._chiaveMappaPerCella(tx, ty);
      const rilevabile = mappeConErbaRilevabile && mappeConErbaRilevabile.has(chiaveMappaQui);
      let tipoReale;
      if (terreno.tipo === 'erba_alta') {
        const suAcqua = acquaSurf && acquaSurf.has(tx + ',' + ty);
        tipoReale = suAcqua ? 'erba_alta → acqua (surf)' : (rilevabile ? 'erba_alta → erba vera (filtrata)' : 'erba_alta → zona piena (dungeon/no erba vera)');
      } else if (terreno.tipo === 'trigger_surf') {
        tipoReale = 'acqua (trigger_surf)';
      } else if (terreno.tipo === 'incontri') {
        tipoReale = 'incontri costanti (MAPPE[...].incontriCostanti)';
      } else {
        tipoReale = terreno.tipo;
      }
      const dati = (typeof DATI_INCONTRI !== 'undefined') ? DATI_INCONTRI[id] : null;
      info.zona = terreno.tipo; info.tipoReale = tipoReale; info.id = id;
      info.probabilita = dati ? (dati.probabilita != null ? dati.probabilita : PROB_INCONTRO) : null;
      info.tabellaEsiste = !!dati;
      console.log('[debugIncontri]', info);
      return info;
    }

    // true se (tx,ty) è entro 3 caselle (riquadro 7x7) da un leggendario
    // 'leggendario'/'leggendario_ambientale' ancora presente sulla mappa
    // (non catturato/scomparso/scappato in roaming). Vedi _getTileType sopra.
    _vicinoALeggendarioFermo(tx, ty) {
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'leggendario' && ev.tipo !== 'leggendario_ambientale') continue;
        const legId = legIdDaEv(ev);
        if (legId && typeof legCatturato === 'function' && legCatturato(legId)) continue;
        if (legId && typeof legScomparso === 'function' && legScomparso(legId)) continue;
        if (ev.tipo === 'leggendario_ambientale' && typeof stato !== 'undefined' &&
            stato.flags && stato.flags.latiosLatiasRoaming) continue; // scappati: nessuna esclusione
        if (ev.tipo === 'leggendario_ambientale' && typeof stato !== 'undefined' &&
            stato.flags && stato.flags.caniLeggendariRoaming) continue; // Suicune scappato: nessuna esclusione
        if (Math.abs(tx - ev.tx) <= 3 && Math.abs(ty - ev.ty) <= 3) return true;
      }
      return false;
    }

    _aggiornaLatLon() {
      if (mappaInfo && mappaInfo.interno && mappaInfo.latFissa) {
        posLatLon = { lat: mappaInfo.latFissa, lon: mappaInfo.lonFissa };
      } else if (mappaInfo && !mappaInfo.interno) {
        // In cluster posTile è in coordinate GLOBALI (del cluster): tileToLatLon
        // si aspetta coordinate locali alla mappa (centrate su mappaInfo.mapW/H),
        // quindi le riportiamo locali alla mappa membro corrente prima di convertire.
        if (clusterAttivo && mappaCorrente && clusterBoxes[mappaCorrente]) {
          const box = clusterBoxes[mappaCorrente];
          posLatLon = tileToLatLon(posTile.tx - box.offsetX, posTile.ty - box.offsetY, mappaInfo);
        } else {
          posLatLon = tileToLatLon(posTile.tx, posTile.ty, mappaInfo);
        }
      }
    }

    _gestisciUscitaBordo(dx, dy) {
      const uscite = eventiMappa.filter(e =>
        e.tipo === 'uscita' || e.tipo === 'entrata' || e.tipo === 'warp');
      for (const u of uscite) {
        if (u.w > 0 && u.h > 0) {
          if (posTile.tx >= u.tx0 && posTile.tx <= u.tx1 &&
              posTile.ty >= u.ty0 && posTile.ty <= u.ty1) {
            this._transizioneMappa(u);
            return;
          }
          if (dy < 0 && posTile.ty === u.ty1 + 1) { this._transizioneMappa(u); return; }
          if (dy > 0 && posTile.ty === u.ty0 - 1) { this._transizioneMappa(u); return; }
          if (dx < 0 && posTile.tx === u.tx1 + 1) { this._transizioneMappa(u); return; }
          if (dx > 0 && posTile.tx === u.tx0 - 1) { this._transizioneMappa(u); return; }
        }
      }
      // In modalità cluster, uscire dal bounding box (o cadere in un vuoto tra
      // mappe, già bloccato da collGrid) senza un warp esplicito è semplicemente
      // un muro (REGOLA DEL VUOTO): niente fallback legacy.
      if (clusterAttivo) return;

      // Nessun warp disegnato a mano su questo bordo: prova la transizione
      // automatica via world Tiled (mappe adiacenti per coordinate reali).
      this._provaTransizioneMondo(dx, dy);
    }

    // Cerca, in ognuno dei file .world attivi, una mappa adiacente a quella
    // corrente nel punto esatto in cui il giocatore sta uscendo dal bordo.
    // Se la trova, calcola la casella di arrivo nella mappa vicina e ci
    // passa senza bisogno di un oggetto warp disegnato a mano.
    async _provaTransizioneMondo(dx, dy) {
      if (transizioneAttiva) return;
      const def = MAPPE[mappaCorrente];
      if (!def) return;
      const baseAttuale = nomeMappaDaFile(def.file);

      const newTx = posTile.tx + dx;
      const newTy = posTile.ty + dy;

      for (const worldFile of WORLD_FILES) {
        const rects = await caricaWorldRects(worldFile);
        const rectAttuale = rects[baseAttuale];
        if (!rectAttuale) continue; // la mappa corrente non fa parte di questo world

        // Punto (in pixel, spazio del world) al centro della casella verso
        // cui il giocatore sta camminando, fuori dai bordi della mappa attuale.
        const px = rectAttuale.x + (newTx + 0.5) * tileSize;
        const py = rectAttuale.y + (newTy + 0.5) * tileSize;

        for (const [baseNome, rect] of Object.entries(rects)) {
          if (baseNome === baseAttuale) continue;
          if (px >= rect.x && px < rect.x + rect.width &&
              py >= rect.y && py < rect.y + rect.height) {
            const chiaveDest = risolviMappa(baseNome) || risolviMappa(rect.fileName);
            if (!chiaveDest || chiaveDest === mappaCorrente) continue;

            const ltx = Math.floor((px - rect.x) / tileSize);
            const lty = Math.floor((py - rect.y) / tileSize);
            const evSint = {
              tipo: 'warp',
              props: { destinazione: chiaveDest, arrivo_x: String(ltx), arrivo_y: String(lty) },
            };
            this._transizioneMappa(evSint);
            return;
          }
        }
      }
    }

    /* ────────── EVENTI ────────── */

    // Restituisce l'evento interagibile presente in una casella (NPC/trainer alla
    // loro posizione corrente; cartelli/oggetti/pc/trigger come rettangoli o punti).
    _eventoInCasella(tx, ty) {
      for (const st of npcStato) {
        if ((st.tipo === 'npc' || st.tipo === 'trainer' || st.tipo === 'leggendario') &&
            !st.nascosto && st.tx === tx && st.ty === ty)
          return st.ev;
      }
      for (const ev of eventiMappa) {
        // trigger_surf mentre si sta già surfando: niente prompt, è la stessa
        // acqua (vedi modello acqua/surfAttivo/collisioni in _sposta) — non è
        // più "interagibile" finché non si torna a piedi.
        if (ev.tipo === 'trigger_surf' && surfAttivo) continue;
        // Porta a scomparsa già aperta: è ormai solo pavimento, niente più
        // da interagire lì (non deve restare "premibile" per sempre).
        if (ev.tipo === 'porta_scomparsa' && this._portaScomparsaApertaEv(ev)) continue;
        if (ev.tipo === 'enigma' && ev.spento) continue;   // colonna già caduta
        if ((ev.tipo === 'oggetto' || ev.tipo === 'object') && !this._oggettoVisibile(ev)) continue;
        const interagibile =
          ev.tipo === 'cartello' || ev.tipo === 'cartel' || ev.tipo === 'pc' ||
          ev.tipo === 'oggetto'  || ev.tipo === 'object' ||
          ev.tipo === 'porta_scomparsa' || ev.tipo === 'statua_interruttore' ||
          ev.tipo === 'indovinello' || ev.tipo === 'enigma' ||
          isMnTrigger(ev.tipo) || ev.tipo === 'trigger_storia' ||
          // trigger_cutscene SENZA "quando" (né 'entra' né 'spawn') = si
          // avvia premendo [A] (30 ott 2026, richiesta di Luca): finora
          // _interagisci lo gestiva ma _eventoInCasella non lo trovava mai,
          // quindi la fontana di San Rocco (Rayquaza, Frascati Ovest) non
          // rispondeva a [A]. I trigger con quando:'entra'/'spawn' restano
          // automatici, invariati.
          (ev.tipo === 'trigger_cutscene' && !ev.props.quando);
        if (!interagibile) continue;
        const occ = (ev.w > 0 && ev.h > 0)
          ? (tx >= ev.tx0 && tx <= ev.tx1 && ty >= ev.ty0 && ty <= ev.ty1)
          : (ev.tx === tx && ev.ty === ty);
        if (occ) return ev;
      }
      return null;
    }

    _aggiornaEventoVicino() {
      const ftx = posTile.tx + (facciata === 'right' ? 1 : facciata === 'left' ? -1 : 0);
      const fty = posTile.ty + (facciata === 'down'  ? 1 : facciata === 'up'   ? -1 : 0);

      // Si può interagire da QUALSIASI direzione: si controlla la casella che
      // guardi, poi quella sotto i piedi, poi le 4 adiacenti.
      const caselle = [
        { tx: ftx, ty: fty },                       // davanti (priorità)
        { tx: posTile.tx, ty: posTile.ty },         // sotto i piedi
        { tx: posTile.tx, ty: posTile.ty - 1 },     // su
        { tx: posTile.tx, ty: posTile.ty + 1 },     // giù
        { tx: posTile.tx - 1, ty: posTile.ty },     // sinistra
        { tx: posTile.tx + 1, ty: posTile.ty },     // destra
      ];

      let trovato = null;
      for (const c of caselle) {
        trovato = this._eventoInCasella(c.tx, c.ty);
        if (trovato) break;
      }

      // "Parlare attraverso il bancone" (richiesta esplicita di Luca, 4 ott
      // 2026 — come nei giochi originali: bancone di Market/Centro Pokémon
      // spesso profondo 2 celle, col commesso/infermiera sulla cella più
      // lontana). Se la casella che guardi è un ostacolo solido e lì non
      // c'è nessun evento, guarda UNA casella più in là nella STESSA
      // direzione (mai di lato): se c'è un NPC/allenatore, si interagisce
      // comunque. Prima di questa modifica il raggio d'azione era sempre e
      // solo 1 casella, qualunque fosse la profondità del bancone.
      if (!trovato && collGrid && collGrid[fty] && collGrid[fty][ftx] === 1 &&
          (facciata === 'left' || facciata === 'right' || facciata === 'up' || facciata === 'down')) {
        const ftx2 = posTile.tx + (facciata === 'right' ? 2 : facciata === 'left' ? -2 : 0);
        const fty2 = posTile.ty + (facciata === 'down'  ? 2 : facciata === 'up'   ? -2 : 0);
        trovato = this._eventoInCasella(ftx2, fty2);
        // Bancone raggiungibile anche arrivando di lato (richiesta esplicita
        // di Luca, 9 ott 2026: "devo poterci parlare anche se arrivo da
        // destra o da sinistra") — se il commesso/infermiera non è esattamente
        // di fronte ma spostato di una cella sul lato del bancone (comune
        // quando il bancone è più largo della cella da cui ci si affaccia),
        // controlla anche le due celle scartate di un passo lateralmente,
        // stessa profondità.
        if (!trovato) {
          const perpendicolare = (facciata === 'up' || facciata === 'down') ? [[-1, 0], [1, 0]] : [[0, -1], [0, 1]];
          for (const [dx, dy] of perpendicolare) {
            trovato = this._eventoInCasella(ftx2 + dx, fty2 + dy);
            if (trovato) break;
          }
        }
      }

      // Il pulsante [A] ora è sempre visibile e senza etichetta (sess. 5 set
      // 2026, richiesta esplicita: niente più popup col nome di chi hai
      // vicino) — qui basta aggiornare eventoVicino, il click lo controlla
      // da sé (vedi btnInteragisci più sopra).
      eventoVicino = trovato;
    }

    _interagisci(ev) {
      if (bloccato) return;
      const tipo = ev.tipo;

      // Richiesta esplicita di Luca, per TUTTO il gioco: chi parli si gira
      // verso di te (e tu verso di lui), come un vero dialogo faccia a
      // faccia — non solo nelle cutscene scriptate che già lo facevano a
      // mano (_cutscenaGuardaReciproco, riusata qui per ogni NPC/allenatore).
      if (tipo === 'npc' || tipo === 'trainer') {
        this._cutscenaGuardaReciproco(ev.id);
      }

      // Ostacoli MN (trigger_surf, trigger_taglio, trigger_forza, …)
      if (isMnTrigger(tipo)) { this._gestisciTrigger(ev); return; }

      // Leggendario sulla mappa (es. i Regi): premendo [A] parte la lotta.
      if (tipo === 'pokemon leggendario' || tipo === 'leggendario') {
        const legId = legIdDaEv(ev);
        const liv = parseInt(ev.props.livello || '50', 10) || 50;
        if (!legId) return;
        const nome = LEG_ID_NOME[legId] || 'Leggendario';

        // "addormentato" (es. Snorlax, unico esemplare del gioco): blocca il
        // passaggio finché non lo svegli con l'oggetto giusto nello zaino
        // (default: Flauto). Finché dorme, [A] mostra solo un flavor-text.
        const addormentato = ev.props.addormentato === true || ev.props.addormentato === 'true';
        if (addormentato) {
          const chiaveOgg = ev.props.sveglia_con || 'flauto';
          const haOggetto = (typeof stato !== 'undefined' && stato.inventario && stato.inventario.chiave &&
                              stato.inventario.chiave[chiaveOgg]);
          const datiOgg = (typeof OGGETTI_CHIAVE !== 'undefined' && OGGETTI_CHIAVE[chiaveOgg]) || null;
          if (!haOggetto) {
            const oggNome = datiOgg ? datiOgg.nome : 'oggetto giusto';
            if (typeof mostraToast === 'function')
              mostraToast(`💤 ${nome} dorme profondamente e russa forte... Serve ${oggNome} per svegliarlo.`, 3200);
            return;
          }
          if (typeof mostraDialogo === 'function') {
            const nomeOgg = datiOgg ? datiOgg.nome : 'oggetto';
            mostraDialogo('', [`Usi il ${nomeOgg}...`, `🎵 ...`, `${nome} si sveglia di soprassalto!`])
              .then(() => {
                if (typeof triggeraLeggendario === 'function')
                  triggeraLeggendario(legId, liv, nome, null, () => { this._rigeneraNpc(); });
              });
          } else if (typeof triggeraLeggendario === 'function') {
            triggeraLeggendario(legId, liv, nome, null, () => { this._rigeneraNpc(); });
          }
          return;
        }

        if (typeof triggeraLeggendario === 'function') {
          triggeraLeggendario(legId, liv, nome, null, esito => {
            if (esito === 'vittoria' && legId === 151 && Villa.dentro(mappaCorrente)) Villa.mewSconfitto();
            this._rigeneraNpc();
          });
        }
        return;
      }

      // Evento storia (iscrizioni in latino, murales, registro). Proprietà Tiled:
      //   testo = quello che c'è scritto · traduzione = l'italiano, per le iscrizioni in latino
      //   sempre: true = si legge da subito · titolo = nome sul riquadro
      // Il latino si legge subito ma si CAPISCE solo dopo la Lega (flag lingue_antiche):
      // la prima volta compare il "!" sopra la testa (2 gen 2027, richiesta di Luca).
      if (tipo === 'trigger_storia') {
        const p = ev.props, titolo = p.titolo || 'Iscrizione';
        const cond = p.condizione || p.richiede;
        if (cond && !verificaCondizione(cond).ok) {
          mostraDialogo(titolo, [p.messaggio_gate || 'Non è ancora il momento.']);
          return;
        }
        const righe = String(p.testo || '...').split('|');
        if (!p.traduzione) { mostraDialogo(titolo, righe); return; }
        if (!(stato.flags && stato.flags.lingue_antiche)) {
          mostraDialogo(titolo, [...righe, 'È latino antico. Per ora non ci capisci niente.']);
          return;
        }
        const capite = stato.iscrizioniCapite || (stato.iscrizioniCapite = []);
        if (capite.includes(ev.id)) { mostraDialogo(titolo, [p.traduzione]); return; }
        dentroUnaScena(async () => {
          bloccaMovimento();
          await this._mostraEsclamazione({ sprite: playerSprite });
          await mostraDialogo(titolo, [...righe, 'Aspetta... adesso riesci a capirla!', p.traduzione]);
          capite.push(ev.id);
          sbloccaMovimento();
        });
        return;
      }

      // Cutscene innescata da un oggetto Tiled (type: trigger_cutscene, proprietà
      // cutscene_id). Stesso pattern gate di trigger_storia: condizione opzionale,
      // una_tantum per non poterla rigiocare a piacere.
      if (tipo === 'trigger_cutscene') {
        // flag_fatto/messaggio_fatto: scena ripetibile finché quel flag è falso
        if (ev.props.flag_fatto && stato.flags && stato.flags[ev.props.flag_fatto]) {
          if (typeof mostraToast === 'function') mostraToast(ev.props.messaggio_fatto || 'Qui hai già finito.', 2500);
          return;
        }
        const cond = ev.props.condizione || ev.props.richiede;
        if (cond) {
          const esito = verificaCondizione(cond);
          if (!esito.ok) {
            const msg = ev.props.messaggio_gate || esito.messaggio || '🔒 Non è ancora il momento.';
            if (typeof mostraToast === 'function') mostraToast(msg, 2500);
            return;
          }
        }
        const idUnivoco = `cutscene:${ev.id || (ev.tx + ',' + ev.ty)}`;
        // Default portato a TRUE il 22 ott 2026 (punto 5/7, richiesta
        // esplicita di Luca): una cutscene finita non deve mai poter
        // ripartire a piacere; prima il default era FALSE (si ripeteva
        // sempre, a meno di una_tantum:true esplicito in Tiled) — ora si
        // scrive una_tantum:false in Tiled per farla ripetere apposta.
        const unaTantum = ev.props.una_tantum !== false && ev.props.una_tantum !== 'false';
        if (unaTantum && typeof stato !== 'undefined' && stato.cutsceneViste &&
            stato.cutsceneViste.includes(idUnivoco)) return;
        const cutsceneId = ev.props.cutscene_id || ev.props.cutscene;
        if (!cutsceneId) return;
        this._giocaCutscene(cutsceneId).then((esito) => {
          // Non segnare "vista" una scena interrotta a metà (es. lotta
          // persa): deve poter essere ritentata (punto 5, richiesta Luca).
          if (esito === 'interrompi') return;
          if (unaTantum && typeof stato !== 'undefined') {
            if (!stato.cutsceneViste) stato.cutsceneViste = [];
            stato.cutsceneViste.push(idUnivoco);
            if (typeof salvaPartita === 'function') salvaPartita();
          }
        });
        return;
      }

      // Allenatori (gregari + capopalestra): sfida premendo [A] se non già battuti.
      if (tipo === 'trainer') {
        const id = ev.id;
        // I 2 rivali di Via Vittoria 5F dopo la cutscene finale (22 ott
        // 2026): quello che "saluta e sparisce" non ha mai flagVittoria
        // (non viene mai battuto), quindi senza questo controllo si poteva
        // ripresentare per una lotta parlandoci direttamente [A].
        if (RIVALI_DUO_VIA_VITTORIA.has(id) && _duoRivaliViaVittoriaFinita() &&
            id === _rivaleViaVittoriaSalutaESparisce()) return;
        const dati = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[id] : null;
        const giaBattuto = trainerBattuti.has(id) ||
          (typeof stato !== 'undefined' && stato.allenatoriBattuti && stato.allenatoriBattuti.includes(id));
        if (giaBattuto) {
          // Risfida (sessione 12 agosto, corretta 18 ott 2026 su richiesta
          // di Luca): i gregari di palestra (id "gregario N palestra X") NON
          // sono MAI risfidabili — solo il Capopalestra (palestraId) lo è,
          // dopo 7 giorni di gioco dall'ultima sconfitta. Boss di storia
          // (flagVittoria) e rivale restano esclusi come prima (logica di
          // scaling propria).
          const isGregarioPalestra = /^gregario \d+ palestra /i.test(id);
          const risfidabile = dati && !dati.flagVittoria && !dati.rivale && !isGregarioPalestra;
          if (risfidabile && typeof stato !== 'undefined') {
            const giornoSconfitta = (stato.allenatoriBattutiGiorno && stato.allenatoriBattutiGiorno[id]) || 0;
            const giornoAttuale = (stato.tempo && stato.tempo.giorno) || 0;
            if (giornoAttuale - giornoSconfitta >= 7) {
              this._offriRisfida(id, dati, ev);
              return;
            }
          }
          if (dati && dati.dialogo_dopo && typeof mostraDialogo === 'function')
            mostraDialogo(dati.nome || id, righeDialogo(dati.dialogo_dopo));
          return;
        }
        if (dati) this._avviaLottaTrainer(id, dati, ev);
        return;
      }

      if (tipo === 'npc') {
        const dati = (typeof DATI_NPC !== 'undefined') ? DATI_NPC[ev.id] : null;
        const nomeNpc = (dati && dati.nome) || ev.nome || ev.id;
        const haCutscene = dati && dati.cutscene && typeof CUTSCENE !== 'undefined' && CUTSCENE[dati.cutscene];
        if (haCutscene) {
          const unaTantum = dati.cutsceneUnaTantum !== false;   // default: una sola volta
          const idUnivoco = `cutscene_npc:${ev.id}`;
          const giaVista = unaTantum && typeof stato !== 'undefined' && stato.cutsceneViste &&
            stato.cutsceneViste.includes(idUnivoco);
          if (giaVista) {
            if (dati.dialogo_dopo && typeof mostraDialogo === 'function') mostraDialogo(nomeNpc, [dati.dialogo_dopo]);
            return;
          }
          this._giocaCutscene(dati.cutscene).then((esito) => {
            // Non segnare "vista" una scena interrotta a metà (punto 5).
            if (esito === 'interrompi') return;
            if (unaTantum && typeof stato !== 'undefined') {
              if (!stato.cutsceneViste) stato.cutsceneViste = [];
              stato.cutsceneViste.push(idUnivoco);
              if (typeof salvaPartita === 'function') salvaPartita();
            }
          });
          return;
        }
        // Dialoghi condizionali (4 dic 2026, richiesta esplicita di Luca —
        // gli NPC di Monte Porzio parlano di Zapdos SOLO dopo Mewtwo): in
        // dati/npc.js un NPC può avere
        //   dialoghiCondizionali: [{ condizione: 'flag_x', dialogo: [...] }, ...]
        // vince la PRIMA voce la cui condizione è vera (stessa sintassi delle
        // condizioni Tiled: "flag", "!flag", "a+b", "medaglie>=4"...),
        // altrimenti resta il "dialogo" normale. Riusabile per qualsiasi NPC.
        let dialogoNpc = dati && dati.dialogo;
        if (dati && Array.isArray(dati.dialoghiCondizionali)) {
          const variante = dati.dialoghiCondizionali.find(v => v && verificaCondizione(v.condizione).ok);
          if (variante && variante.dialogo) dialogoNpc = variante.dialogo;
        }
        const haAzione = dati && dati.azione && typeof window[dati.azione] === 'function';
        const haDialogo = dialogoNpc && dialogoNpc.length > 0;
        if (haAzione && haDialogo && typeof mostraDialogo === 'function') {
          // Prima il saluto, poi l'azione (es. apertura del negozio).
          mostraDialogo(nomeNpc, dialogoNpc).then(() => window[dati.azione]());
        } else if (haAzione) {
          window[dati.azione]();
        } else if (haDialogo) {
          if (typeof mostraDialogo === 'function') {
            mostraDialogo(nomeNpc, dialogoNpc);
          }
        } else if (ev.props.dialogo) {
          if (typeof mostraDialogo === 'function') {
            mostraDialogo(nomeNpc, [ev.props.dialogo]);
          }
        } else {
          // Nessun dato, nessuna cutscene/azione, nessun "dialogo" sul tile:
          // prima questo NPC non diceva NULLA (richiesta di Luca, 9 ott 2026
          // — "ogni NPC deve avere un dialogo... ma qualcosa deve dire").
          // Battuta di riempimento a tema città (o generica sui percorsi),
          // deterministica per id (stessa battuta ogni volta, non a caso).
          const battuta = this._dialogoFillerPerNpc(ev.id);
          if (battuta && typeof mostraDialogo === 'function') {
            mostraDialogo(battuta.nome, [battuta.testo]);
          }
        }
        return;
      }

      if (tipo === 'cartello' || tipo === 'cartel') {
        const testo = ev.props.testo || ev.props.dialogo || '';
        const dati = (typeof DATI_CARTELLI !== 'undefined') ? DATI_CARTELLI[ev.id] : null;
        const testoFinale = (dati && dati.testo) ? dati.testo : testo;
        if (testoFinale && typeof mostraDialogo === 'function') {
          mostraDialogo('Cartello', [testoFinale]);
        }
        return;
      }

      // Porta a scomparsa (Osservatorio CoTrAL, sess. 15 set 2026): con la
      // chiave giusta nello zaino-chiave, [A] la apre per sempre (dialogo +
      // tile rimossi con _nascondiTileOstacolo, niente re-render necessario).
      // ev.props.controllata_da_interruttore:true = questa NON si apre con
      // nessuna chiave, solo l'interruttore della statua al 2F la comanda —
      // qui ci si limita a spiegarlo.
      if (tipo === 'porta_scomparsa') {
        const controllataDaInterruttore = ev.props.controllata_da_interruttore === true ||
          ev.props.controllata_da_interruttore === 'true';
        if (controllataDaInterruttore) {
          if (typeof mostraDialogo === 'function') {
            mostraDialogo('', ['Questa porta non ha una serratura: sembra comandata da qualcos\'altro, da qualche altra parte.']);
          }
          return;
        }
        const chiaveId = ev.props.chiave;
        const haChiave = !!(chiaveId && stato.inventario && stato.inventario.chiave && stato.inventario.chiave[chiaveId]);
        if (!haChiave) {
          if (typeof mostraDialogo === 'function') {
            mostraDialogo('', ['La porta è chiusa a chiave. Ci vorrebbe la chiave giusta.']);
          }
          return;
        }
        (async () => {
          const nomeChiave = (typeof OGGETTI_CHIAVE !== 'undefined' && OGGETTI_CHIAVE[chiaveId]) ? OGGETTI_CHIAVE[chiaveId].nome : 'la chiave segreta';
          if (typeof mostraDialogo === 'function') {
            await mostraDialogo('', [`${this._nomeGiocatore()} usa ${nomeChiave}!`]);
          }
          if (!stato.flags) stato.flags = {};
          stato.flags['porta_aperta_' + ev.id] = true;
          const tx0 = ev.w > 0 ? ev.tx0 : ev.tx, tx1 = ev.w > 0 ? ev.tx1 : ev.tx;
          const ty0 = ev.h > 0 ? ev.ty0 : ev.ty, ty1 = ev.h > 0 ? ev.ty1 : ev.ty;
          for (let ty = ty0; ty <= ty1; ty++)
            for (let tx = tx0; tx <= tx1; tx++) this._nascondiTileOstacolo(tx, ty);
          if (typeof salvaPartita === 'function') salvaPartita();
        })();
        return;
      }

      // Statua-interruttore di Mewtwo (2F Osservatorio, sess. 15 set 2026):
      // prima che il CoTrAL sia scoperto è solo scenografia sospetta; dopo,
      // premendo A si può far scattare l'interruttore nascosto, che decide
      // se la porta_scomparsa "controllata_da_interruttore" al 1F c'è o no.
      if (tipo === 'statua_interruttore') {
        (async () => {
          if (!stato.flags) stato.flags = {};
          const scoperto = !!stato.flags.osservatorio_cotral_scoperto;
          if (!scoperto) {
            if (typeof mostraDialogo === 'function') {
              await mostraDialogo('', ['Questa statua ha qualcosa di strano, chissà...']);
            }
            return;
          }
          if (typeof mostraScelta !== 'function') return;
          const scelta = await mostraScelta('C\'è un pulsante nascosto, vuoi premerlo?', 'Sì', 'No');
          if (scelta !== 1) return;
          stato.flags.cotral_interruttore_premuto = !stato.flags.cotral_interruttore_premuto;
          // Aspetto della statua: normale (1315/1323) o "premuta" (1316/1324),
          // stessi id locali già confermati sul tileset Interior_general_32.
          // ev.tx/ev.ty = casella INFERIORE della statua (dove ci si mette
          // davanti per interagire); quella superiore è una casella sopra.
          const premuto = stato.flags.cotral_interruttore_premuto;
          this._impostaTileOstacolo(ev.tx, ev.ty - 1, premuto ? 1316 : 1315);
          this._impostaTileOstacolo(ev.tx, ev.ty, premuto ? 1324 : 1323);
          if (typeof salvaPartita === 'function') salvaPartita();
        })();
        return;
      }

      // Indovinelli Bunkerino 1F (richiesta esplicita di Luca, 12 ott 2026):
      // domanda a 4 risposte, corretta = porta a scomparsa (vedi
      // INDOVINELLI_BUNKERINO sopra); sbagliata = si può riprovare subito.
      if (tipo === 'enigma') { this._enigmaInteragisci(ev); return; }

      if (tipo === 'indovinello') {
        const cfg = INDOVINELLI_BUNKERINO[ev.id];
        if (!cfg) { console.warn('[Indovinello] configurazione non trovata:', ev.id); return; }
        (async () => {
          if (!stato.flags) stato.flags = {};
          if (stato.flags[cfg.flag]) {
            if (typeof mostraDialogo === 'function') await mostraDialogo('', ['Hai già risolto questo indovinello.']);
            return;
          }
          if (typeof mostraSceltaLista !== 'function') return;
          const i = await mostraSceltaLista(cfg.domanda, cfg.opzioni);
          if (i < 0) return;   // annullato
          if (i === cfg.corretta) {
            stato.flags[cfg.flag] = true;
            if (typeof mostraToast === 'function') mostraToast('✅ Esatto! Qualcosa si è mosso nella stanza...', 3000);
            // Bug corretto 29 ott 2026 (segnalato da Luca: "il tile sparisce
            // ma rimane la collisione"): _applicaIndovinelliBunkerino() forza
            // collGrid a 1 su queste celle finché non risolto (il tile della
            // porta non è solido di suo, serve l'override a mano) — ma né qui
            // né lì il blocco veniva MAI tolto una volta risolto. Ora si
            // libera il passaggio per davvero, non solo visivamente.
            for (const [tx, ty] of cfg.celle) {
              this._nascondiTileOstacolo(tx, ty);
              if (collGrid[ty]) collGrid[ty][tx] = 0;
            }
            if (typeof salvaPartita === 'function') salvaPartita();
          } else if (typeof mostraDialogo === 'function') {
            await mostraDialogo('', ['Risposta sbagliata. Puoi riprovare quando vuoi.']);
          }
        })();
        return;
      }

      if (tipo === 'pc') {
        // Richiesta di Luca, 10 ott 2026: dal PC ora si sceglie prima tra
        // Box e "Dormi fino alle" (con l'orologio digitale), non si va più
        // dritti al Box come prima.
        if (typeof GameMap !== 'undefined' && GameMap.apriMenuNativo) GameMap.apriMenuNativo('PCMenuScene');
        else if (typeof apriBoxPC === 'function') apriBoxPC();
        return;
      }

      if (tipo === 'oggetto' || tipo === 'object') {
        // Chiave univoca basata su mappa + posizione: così oggetti diversi che
        // condividono lo stesso "id" in Tiled (es. "univoco") restano indipendenti.
        const idUnivoco = `${mappaCorrente}:${ev.tx},${ev.ty}`;
        if (typeof stato !== 'undefined' && stato.oggettiRaccolti && stato.oggettiRaccolti.includes(idUnivoco)) return;
        // Normalizza il nome (es. "caramella rara" → "caramellarara") per farlo
        // combaciare con le chiavi reali in OGGETTI/zaino.
        let contenuto = ev.props.contenuto || 'pozione';
        // Oggetto-CHIAVE (es. le password del Rifugio GdF): va in
        // stato.inventario.chiave e può alzare un flag alla raccolta
        // (proprietà flag_raccolta), poi sparisce come ogni oggetto raccolto.
        if (ev.props.chiave === true || ev.props.chiave === 'true') {
          if (typeof stato === 'undefined') return;
          if (!stato.inventario) stato.inventario = { chiave: {} };
          if (!stato.inventario.chiave) stato.inventario.chiave = {};
          stato.inventario.chiave[contenuto] = true;
          if (ev.props.flag_raccolta) {
            if (!stato.flags) stato.flags = {};
            stato.flags[ev.props.flag_raccolta] = true;
          }
          if (!stato.oggettiRaccolti) stato.oggettiRaccolti = [];
          stato.oggettiRaccolti.push(idUnivoco);
          this._nascondiTileOggetto(ev);
          this._segnaMappePulite();
          this._controllaPasswordRifugio();
          const defChiave = (typeof OGGETTI_CHIAVE !== 'undefined' && OGGETTI_CHIAVE[contenuto]) || null;
          if (typeof mostraToast === 'function')
            mostraToast(`${defChiave ? defChiave.icona : '🔑'} Hai ottenuto: ${defChiave ? defChiave.nome : contenuto}!`, 3500);
          if (typeof aggiornaHUD === 'function') aggiornaHUD();
          if (typeof salvaPartita === 'function') salvaPartita();
          return;
        }
        const norm = String(contenuto).toLowerCase().replace(/\s+/g, '');
        if (typeof OGGETTI !== 'undefined' && OGGETTI[norm]) contenuto = norm;
        const qta = parseInt(ev.props['quantità'] || ev.props.quantita || '1', 10);
        if (typeof stato !== 'undefined') {
          if (!stato.zaino[contenuto]) stato.zaino[contenuto] = 0;
          stato.zaino[contenuto] += qta;
          if (!stato.oggettiRaccolti) stato.oggettiRaccolti = [];
          stato.oggettiRaccolti.push(idUnivoco);
          this._nascondiTileOggetto(ev);
          this._segnaMappePulite();
          const nomeVis = (typeof OGGETTI !== 'undefined' && OGGETTI[contenuto]) ? OGGETTI[contenuto].nome : contenuto;
          if (typeof mostraToast === 'function')
            mostraToast(`Hai trovato ${qta}× ${nomeVis}!`, 3000);
          if (typeof salvaPartita === 'function') salvaPartita();
        }
        return;
      }
    }

    /* ────────── CUTSCENE (sequenze scriptate, vedi dati/cutscene.js) ────────── */

    // Esegue tutti i passi di una cutscene in ordine, bloccando il movimento
    // per tutta la durata. Vedi dati/cutscene.js per i tipi di passo supportati.
    async _giocaCutscene(cutsceneId) {
      if (scenaAperta.has(cutsceneId)) return 'interrompi';   // mai due volte insieme
      scenaAperta.add(cutsceneId);
      try { return await dentroUnaScena(() => this._eseguiCutscene(cutsceneId)); }
      finally { scenaAperta.delete(cutsceneId); }
    }

    async _eseguiCutscene(cutsceneId) {
      const passi = (typeof CUTSCENE !== 'undefined') ? CUTSCENE[cutsceneId] : null;
      if (!passi) { console.warn('[Cutscene] id sconosciuto:', cutsceneId); return 'interrompi'; }
      bloccaMovimento();
      // Bug corretto 22 ott 2026 (punto 5, segnalato da Luca): questa
      // funzione non diceva MAI al chiamante se si era fermata a metà
      // (es. una lotta persa dentro la scena) — ogni .then() che segna la
      // cutscene come "vista" (una_tantum) scattava comunque, anche su
      // un'interruzione, impedendo di riprovare una scena persa. Ora
      // ritorna 'interrompi' se un passo l'ha interrotta, altrimenti
      // undefined — i chiamanti controllano questo valore prima di
      // segnare stato.cutsceneViste.
      let interrotta = false;
      try {
        for (const passo of passi) {
          // Un passo può restituire 'interrompi' (es. lotta persa): la scena
          // si ferma lì, senza eseguire i passi successivi.
          const esito = await this._eseguiPassoCutscena(passo);
          if (esito === 'interrompi') { interrotta = true; break; }
        }
      } catch (err) {
        console.error('[Cutscene] errore durante', cutsceneId, err);
        interrotta = true;
      }
      sbloccaMovimento();
      return interrotta ? 'interrompi' : undefined;
    }

    // Cutscene "allo spawn": un oggetto trigger_cutscene con proprietà
    // quando: 'spawn' parte da sola appena la mappa è pronta (niente [A]),
    // una volta sola per default (una_tantum: false per farla ripetere ad
    // ogni ingresso nella mappa). Chiamata a fine caricamento mappa/cluster,
    // quando NPC e player sono già piazzati.
    _controllaCutsceneSpawn() {
      // 1) Tabella CUTSCENE_SPAWN (in codice, vedi cima file): niente oggetto
      // Tiled da mantenere, comoda per test rapidi.
      const vocePerMappa = CUTSCENE_SPAWN[mappaCorrente];
      const cutsceneCodice = typeof vocePerMappa === 'function' ? vocePerMappa() : vocePerMappa;
      if (cutsceneCodice) {
        const idUnivoco = `cutscene_spawn_codice:${mappaCorrente}`;
        const giaVista = typeof stato !== 'undefined' && stato.cutsceneViste &&
          stato.cutsceneViste.includes(idUnivoco);
        if (!giaVista) {
          this._giocaCutscene(cutsceneCodice).then((esito) => {
            // Non segnare "vista" una scena interrotta a metà (punto 5).
            if (esito === 'interrompi') return;
            if (typeof stato !== 'undefined') {
              if (!stato.cutsceneViste) stato.cutsceneViste = [];
              stato.cutsceneViste.push(idUnivoco);
              if (typeof salvaPartita === 'function') salvaPartita();
            }
          });
          return;
        }
      }

      // 2) Oggetto Tiled trigger_cutscene con quando:'spawn' (la via "definitiva",
      // piazzata da Luca in Tiled — vedi docs/GUIDA-CUTSCENE.md).
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'trigger_cutscene' || ev.props.quando !== 'spawn') continue;

        const cond = ev.props.condizione || ev.props.richiede;
        if (cond && !verificaCondizione(cond).ok) continue;

        const idUnivoco = `cutscene_spawn:${mappaCorrente}:${ev.id || (ev.tx + ',' + ev.ty)}`;
        const unaTantum = ev.props.una_tantum !== false;   // default: una sola volta
        const giaVista = typeof stato !== 'undefined' && stato.cutsceneViste &&
          stato.cutsceneViste.includes(idUnivoco);
        if (unaTantum && giaVista) continue;

        // Variante per modalità difficile (richiesta esplicita di Luca,
        // 10 ott 2026 — cutscene dei due rivali a Via Vittoria 5F: chi
        // sfida e chi saluta cambia in base a stato.difficolta). Stessa
        // logica già usata da flag_ripresa/cutscene_id_ripresa per i
        // trigger a rettangolo, qui per quelli "allo spawn" — riusabile
        // da qualunque futura cutscene che dipenda dalla difficoltà, non
        // solo da questa.
        const inDifficile = typeof stato !== 'undefined' && stato.difficolta === 'difficile';
        const cutsceneId = (inDifficile && ev.props.cutscene_id_difficile) ||
                            ev.props.cutscene_id || ev.props.cutscene;
        if (!cutsceneId) continue;

        this._giocaCutscene(cutsceneId).then((esito) => {
          // Non segnare "vista" una scena interrotta a metà (punto 5).
          if (esito === 'interrompi') return;
          if (unaTantum && typeof stato !== 'undefined') {
            if (!stato.cutsceneViste) stato.cutsceneViste = [];
            stato.cutsceneViste.push(idUnivoco);
            if (typeof salvaPartita === 'function') salvaPartita();
          }
        });
        return;   // una sola cutscene di spawn per volta, anche se ce ne fossero più d'una piazzate
      }
    }

    _eseguiPassoCutscena(passo) {
      // Guardia generica (22 ott 2026, richiesta Deoxys/base di lancio): un
      // QUALSIASI passo può essere condizionato a un flag già impostato (di
      // solito da uno 'scelta_si_no' precedente, es. "sei pronto?") — se il
      // flag è falso il passo si salta del tutto, non solo per
      // 'sostituisci_squadra_temporaneo' (che aveva già questa stessa idea,
      // ma solo per sé stesso). Vocabolario esteso una volta, riusabile da
      // tutte le cutscene future con un bivio sì/no.
      if (passo.richiede_flag && !(typeof stato !== 'undefined' && stato.flags && stato.flags[passo.richiede_flag])) {
        return Promise.resolve();
      }
      // Variante con espressione completa (AND "+", NOT "!", stessa sintassi
      // di verificaCondizione) — serve per cutscene con più "stadi" diversi
      // che si rigiocano ad ogni interazione (es. capitano della base di
      // lancio di Deoxys, 22 ott 2026): ogni blocco di passi guarda un
      // momento diverso della storia tramite i flag già impostati dai
      // blocchi precedenti.
      if (passo.richiede_condizione && !verificaCondizione(passo.richiede_condizione).ok) {
        return Promise.resolve();
      }
      switch (passo.tipo) {
        case 'dialogo': {
          // Segnaposto nel testo: {maschile|femminile} sceglie in base al
          // genere del giocatore (es. "ragazzino|ragazzina"), {nome} è il
          // nome del personaggio scelto a inizio partita.
          const genereF = typeof stato !== 'undefined' && giocaLaRagazza();
          const nomePg = (typeof stato !== 'undefined' && stato.nomeGiocatore) || (genereF ? 'Rossa' : 'Rosso');
          const risolvi = (t) => String(t)
            .replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_m, a, b) => (genereF ? b : a))
            .replace(/\{nome\}/g, nomePg);
          const righe = (Array.isArray(passo.testo) ? passo.testo : [passo.testo]).map(risolvi);
          // '{{RIVALE}}' nel campo nome: nome del rivale scelto a inizio
          // partita (stato.rivale.nome) — serve per il Campione della Lega,
          // che nelle battute non si chiama più "Remo" fisso ma ha il nome
          // del rivale del giocatore (richiesta 20 ott 2026).
          let nomeParlante = passo.nome || '';
          if (nomeParlante === '{{RIVALE}}') {
            nomeParlante = (typeof stato !== 'undefined' && stato.rivale && stato.rivale.nome) || RIVALE_NOME;
          }
          if (typeof mostraDialogo !== 'function') return Promise.resolve();
          return mostraDialogo(nomeParlante, righe);
        }
        // Lotta contro un trainer di DATI_TRAINER dentro la cutscene. Vinta: i
        // flag/ricompense del trainer scattano come sempre e la scena continua.
        // Persa: comportamento normale del gioco (teletrasporto al Centro
        // Pokémon) e la scena si interrompe qui ('interrompi').
        case 'battaglia':
          return this._cutscenaBattaglia(passo.trainer, passo);
        // Menu di scelta di UN oggetto tra più opzioni (con conferma Sì/No).
        // Vedi _cutscenaSceltaOggetto per le proprietà del passo.
        case 'scelta_oggetto':
          return this._cutscenaSceltaOggetto(passo);
        // Rivela gli oggetti a terra (tipo 'oggetto') la cui `condizione` è
        // appena diventata vera (es. la Poké Ball che compare a fine scena).
        case 'rivela_oggetti':
          this._rivelaOggettiCondizionati();
          this._applicaCollisioniOggettiTerra();   // es. Pietra Zaffiro: torna "materiale" appena rivelata
          return Promise.resolve();
        case 'aspetta':
          return new Promise(r => setTimeout(r, passo.ms || 500));
        case 'flag':
          if (typeof stato !== 'undefined') {
            if (!stato.flags) stato.flags = {};
            stato.flags[passo.nome] = passo.valore;
            // Le 3 parti della password del Rifugio GdF di Marino possono
            // arrivare da un passo 'flag' diretto dentro una cutscene (non
            // solo dal vecchio flagVittoria/oggettoChiaveVittoria di un
            // trainer) — es. 'abbazia_password' data da Igino a fine scena,
            // sess. 14 ott 2026. Ricontrolla sempre dopo averla impostata.
            if (['baso_tornato', 'museo_nemi_password', 'abbazia_password', 'legaCompletata'].includes(passo.nome)) {
              this._controllaPasswordRifugio();
            }
          }
          return Promise.resolve();
        // Salva il giorno di gioco ATTUALE (numero, non booleano) in
        // stato.flags[nome] — usato insieme alla condizione "giorni_passati:"
        // (vedi verificaCondizione) per far ricomparire qualcosa solo dopo
        // N giorni da questo momento (es. Mewtwo che "si ricarica").
        case 'salva_giorno':
          if (typeof stato !== 'undefined') {
            if (!stato.flags) stato.flags = {};
            stato.flags[passo.nome] = (stato.tempo && stato.tempo.giorno) || 0;
          }
          return Promise.resolve();
        // Regala un oggetto dentro una cutscene (es. la Pietra Rubino dello
        // scienziato liberato, Grotta del Vulcano). Con `chiave: true` va in
        // stato.inventario.chiave[contenuto] = true (oggetti-chiave non
        // consumabili, es. Flauto — vedi OGGETTI_CHIAVE in js/data.js),
        // altrimenti nello zaino come gli oggetti raccolti a terra (tipo
        // 'oggetto' nel layer eventi), riusato qui per un dono scriptato.
        case 'oggetto': {
          if (typeof stato === 'undefined') return Promise.resolve();
          if (passo.chiave) {
            if (typeof OGGETTI_CHIAVE !== 'undefined' && OGGETTI_CHIAVE[passo.contenuto]) {
              if (!stato.inventario) stato.inventario = { chiave: {} };
              if (!stato.inventario.chiave) stato.inventario.chiave = {};
              stato.inventario.chiave[passo.contenuto] = true;
              const def = OGGETTI_CHIAVE[passo.contenuto];
              if (typeof mostraToast === 'function')
                mostraToast(`${def.icona || '🔑'} Hai ricevuto: ${def.nome}!`, 3500);
            }
          } else if (typeof OGGETTI !== 'undefined' && OGGETTI[passo.contenuto]) {
            const qta = passo.quantita || 1;
            if (!stato.zaino[passo.contenuto]) stato.zaino[passo.contenuto] = 0;
            stato.zaino[passo.contenuto] += qta;
            if (typeof mostraToast === 'function')
              mostraToast(`Hai ricevuto ${qta}× ${OGGETTI[passo.contenuto].nome}!`, 3000);
          }
          if (typeof aggiornaHUD === 'function') aggiornaHUD();
          return Promise.resolve();
        }
        case 'muovi_npc':
          return this._cutscenaMuoviNpc(passo.npc, passo.direzione, passo.passi || 1);
        case 'muovi_npc_verso_giocatore': {
          const st = npcStato.find(s => s.id === passo.npc);
          if (!st) { console.warn('[Cutscene] NPC non trovato sulla mappa:', passo.npc); return Promise.resolve(); }
          return this._camminaVersoGiocatore(st, passo.maxPassi);
        }
        case 'muovi_player':
          return this._cutscenaMuoviPlayer(passo.direzione, passo.passi || 1);
        case 'guarda':
          return this._cutscenaGuarda(passo.npc, passo.direzione);
        case 'nascondi_npc':
        case 'mostra_npc': {
          const st = npcStato.find(s => s.id === passo.npc);
          if (st) st.nascosto = passo.tipo === 'nascondi_npc';   // chi è nascosto libera anche la sua casella
          if (st && st.sprite) st.sprite.setVisible(!st.nascosto);
          return Promise.resolve();
        }
        case 'esclamativo':
          return this._cutscenaEsclamativo(passo.npc, passo.durata || 700);
        case 'guarda_reciproco':
          return this._cutscenaGuardaReciproco(passo.npc);
        case 'camera':
          return this._cutscenaCamera(passo);
        case 'camera_reset':
          if (playerSprite) this.cameras.main.startFollow(playerSprite, true, 0.15, 0.15, 0, tileSize / 2);
          return Promise.resolve();
        // Schermo nero (dissolvenza camera nativa Phaser): usato per coprire
        // un _rigeneraNpc() a metà cutscene (es. i GdF che spariscono da
        // TUTTI i piani della Grotta del Vulcano dopo "filiamo") così non si
        // vede lo scatto secco della sparizione.
        case 'fade_out':
          return new Promise(resolve => {
            if (!scena) { resolve(); return; }
            scena.cameras.main.once('camerafadeoutcomplete', resolve);
            scena.cameras.main.fadeOut(passo.ms || 500, 0, 0, 0);
          });
        case 'fade_in':
          return new Promise(resolve => {
            if (!scena) { resolve(); return; }
            scena.cameras.main.once('camerafadeincomplete', resolve);
            scena.cameras.main.fadeIn(passo.ms || 500, 0, 0, 0);
          });
        // Ricrea NPC/trainer/leggendari da capo (rilegge gate/condizione) SENZA
        // uscire dalla cutscene: pensato per andare fra un fade_out e un
        // fade_in, così un flag appena settato (es. "il boss è sconfitto")
        // fa sparire i trainer sugli altri piani mentre lo schermo è nero.
        case 'rigenera_npc':
          return this._rigeneraNpc();
        // Cambia mappa VERA a metà cutscene (19 ott 2026, finale Lega):
        // { tipo:'cambia_mappa', mappa:'borgata_tuscolana', spawn:'da_casamia_1f' }
        // — usa lo stesso spawn_id di un warp normale. Da mettere tra un
        // fade_out e un fade_in (altrimenti si vede il caricamento a nudo).
        // Cura tutta la squadra (19 ott 2026): stessa logica del Centro
        // Pokémon (HP pieni, niente stati, PP ricaricati) ma senza
        // dialogo — per cutscene come la risfida del Campione.
        case 'cura_squadra':
          if (stato.squadra) {
            stato.squadra.forEach(p => {
              p.hpAttuale = p.hpMax;
              p.condizione = null;
              if (p.mosse) p.mosse.forEach(m => { m.pp = m.ppMax; });
            });
          }
          return Promise.resolve();
        case 'cambia_mappa':
          // caricaMappa sblocca il movimento da sola a fine caricamento
          // (lo fa SEMPRE, è l'unico punto che carica mappe in tutto il
          // motore) — qui dentro una cutscene va bloccato di nuovo subito,
          // altrimenti per una frazione di secondo (schermo ancora nero
          // per il fade_out) il giocatore potrebbe muoversi.
          return this.caricaMappa(passo.mappa, undefined, undefined, passo.spawn).then(() => bloccaMovimento());
        // Scuote la camera (es. un boss che rivela la sua vera natura).
        // Stessa intensità già usata altrove nel motore per le scosse.
        case 'trema':
          if (this.cameras && this.cameras.main) this.cameras.main.shake(passo.ms || 350, passo.intensita || 0.012);
          return new Promise(r => setTimeout(r, passo.ms || 350));
        // Cambia LIVE lo sprite di un NPC già piazzato (es. un travestimento
        // che si rivela — "Grunt CoTrAL" che diventa Mewtwo). Prova prima il
        // foglio NPC/trainer normale (_caricaTexNpc); se non esiste come
        // personaggio "umano", ripiega sul foglio follower/leggendario
        // (_caricaTexFollower, stesso usato per i Pokémon al fianco) — così
        // lo stesso passo funziona sia per cambiare un NPC in un altro NPC,
        // sia per farlo diventare un Pokémon leggendario.
        case 'cambia_sprite':
          return this._cutscenaCambiaSprite(passo.npc, passo.sprite);
        // Scelta Sì/No generica dentro una cutscene: salva un booleano in
        // stato.flags[salva_flag] e prosegue — usata per bivi narrativi
        // (es. "vuoi Mew in squadra per questa lotta?").
        case 'scelta_si_no':
          return this._cutscenaSceltaSiNo(passo);
        // Sostituisce TEMPORANEAMENTE uno slot della squadra con un
        // Pokémon "in prestito" per una sola battaglia (es. Mew prestato
        // per la lotta con Mewtwo): il giocatore scegli QUALE Pokémon
        // metter da parte, quello preso in prestito eredita il livello del
        // Pokémon più alto in squadra. Il ripristino è automatico a fine
        // battaglia (vedi _cutscenaBattaglia/_ripristinaSquadraTemp), sia
        // in caso di vittoria che di sconfitta.
        case 'sostituisci_squadra_temporaneo':
          return this._cutscenaSostituisciSquadraTemp(passo);
        default:
          console.warn('[Cutscene] tipo di passo sconosciuto:', passo.tipo);
          return Promise.resolve();
      }
    }

    // Fa camminare un NPC già piazzato sulla mappa di N caselle in una direzione,
    // fermandosi da sola se trova un ostacolo (non è un teletrasporto: se la strada
    // è più corta del previsto, la cutscene continua comunque dal passo successivo).
    async _cutscenaMuoviNpc(npcId, direzione, passi) {
      const st = npcStato.find(s => s.id === npcId);
      if (!st) { console.warn('[Cutscene] NPC non trovato sulla mappa:', npcId); return; }
      st.dir = direzione;
      const { dx, dy } = this._dirDelta(direzione);
      for (let i = 0; i < passi; i++) {
        const nx = st.tx + dx, ny = st.ty + dy;
        if (!this._liberoPerNPC(nx, ny, st)) break;
        await this._passoTrainer(st, nx, ny);
      }
      if (st.sprite) this._setNpcFrame(st.sprite, st.dir, false);
    }

    // Cammino forzato del giocatore (niente input, nessuna interazione con
    // acqua/Surf/massi — per quei casi va scritta una cutscene ad hoc più avanti).
    async _cutscenaMuoviPlayer(direzione, passi) {
      const { dx, dy } = this._dirDelta(direzione);
      // facciata deve essere in inglese (up/down/left/right, vedi
      // _animKeyPlayer/_faceAnim) — assegnare direttamente "direzione"
      // (nord/sud/est/ovest) produceva chiavi di animazione inesistenti
      // (es. "boy-normale-idle-nord", bug segnalato da Luca, 12 ott 2026).
      facciata = this._faceAnim(direzione);
      for (let i = 0; i < passi; i++) {
        const nx = posTile.tx + dx, ny = posTile.ty + dy;
        if (nx < 0 || ny < 0 || nx >= mapW || ny >= mapH) break;
        if (collGrid && collGrid[ny] && collGrid[ny][nx] === 1) break;
        await new Promise(resolve => {
          this._passoFollower(posTile.tx, posTile.ty);
          posTile = { tx: nx, ty: ny };
          if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('walk', facciata), true);
          const px = nx * tileSize + tileSize / 2;
          const py = (ny + 1) * tileSize;
          if (!playerSprite) { resolve(); return; }
          scena.tweens.add({
            targets: playerSprite, x: px, y: py, duration: DURATA_PASSO_MS, ease: 'Linear',
            onComplete: () => {
              playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
              resolve();
            },
          });
        });
      }
    }

    _cutscenaGuarda(chi, direzione) {
      if (chi === 'player') {
        // Stessa correzione di _cutscenaMuoviPlayer: facciata va in inglese.
        facciata = this._faceAnim(direzione);
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
        return Promise.resolve();
      }
      const st = npcStato.find(s => s.id === chi);
      if (st) { st.dir = direzione; this._setNpcFrame(st.sprite, direzione, false); }
      return Promise.resolve();
    }

    // Passo 'battaglia' (vedi _eseguiPassoCutscena): lotta col trainer
    // DATI_TRAINER[trainerId]. Vinta -> applica flag/ricompense e prosegue;
    // persa -> 'interrompi' (il teletrasporto lo fa già la battaglia).
    // passoExtra (opzionale): { rivaleDinamico:true, tappa, assoLivello }
    // — richiesta di Luca, 10 ott 2026 (cutscene dei due rivali a Via
    // Vittoria 5F): invece della squadra statica di DATI_TRAINER, calcola
    // quella vera del "rivale giusto" con costruisciSquadraRivale(),
    // esattamente come fa già _avviaLottaTrainer per gli incontri normali
    // col rivale sulla mappa — qui serve poterlo fare anche DENTRO una
    // cutscene, dove prima non era possibile. rivaleRif va passato già
    // risolto (es. via altroRivale() in js/app.js), questa funzione non
    // decide da sola chi è "il rivale giusto".
    async _cutscenaBattaglia(trainerId, passoExtra) {
      const dati = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[trainerId] : null;
      if (!dati) { console.warn('[Cutscene] trainer sconosciuto:', trainerId); return; }

      // Scorciatoia di TEST generica (console: stato.flags.debug_skip_lotta =
      // true, PRIMA di far partire la cutscene): salta la lotta vera di
      // QUALUNQUE passo 'battaglia' dentro una cutscene e passa dritto
      // all'esito di vittoria — comodo per boss lunghi (es. Mewtwo finale
      // del Bunkerino) quando si vuole testare solo quello che viene dopo.
      if (typeof stato !== 'undefined' && stato.flags && stato.flags.debug_skip_lotta) {
        stato.incontroAttivo = false;
        this._ripristinaSquadraTemp();
        this._applicaEsitoTrainer(trainerId, dati, null);
        return;
      }

      let nomeLotta = dati.nome || trainerId;
      let squadra = dati.squadra;
      let rivaleLotta = null;
      if (passoExtra && passoExtra.rivaleDinamico && typeof costruisciSquadraRivale === 'function') {
        // rivaleRif passato come NOME DI FUNZIONE (stringa), non come
        // riferimento diretto: dati/cutscene.js carica PRIMA di js/app.js
        // (vedi index.html), quindi una funzione come altroRivale() non
        // esiste ancora quando l'oggetto CUTSCENE viene costruito — si
        // risolve qui, a runtime, quando serve davvero.
        const rivaleRif = (typeof passoExtra.rivaleRif === 'string' && typeof window[passoExtra.rivaleRif] === 'function')
          ? window[passoExtra.rivaleRif]()
          : passoExtra.rivaleRif;
        if (rivaleRif) {
          nomeLotta = rivaleRif.nome || nomeLotta;
          rivaleLotta = rivaleRif;
          squadra = costruisciSquadraRivale(passoExtra.tappa || 6, passoExtra.assoLivello || null, rivaleRif);
        }
      }
      // squadraAsync (stesso motivo stringa di rivaleRif sopra): boss con
      // squadra calcolata da una funzione ASINCRONA (es. Mewtwo finale del
      // Bunkerino, che deve scaricare via PokeAPI il suo moveset fisso
      // prima di poter scendere in campo — vedi costruisciSquadraMewtwoFinale
      // in js/app.js). Richiesta esplicita di Luca, 12 ott 2026.
      if (passoExtra && passoExtra.squadraAsync && typeof window[passoExtra.squadraAsync] === 'function') {
        try { squadra = await window[passoExtra.squadraAsync](); }
        catch (e) { console.warn('[Cutscene] squadraAsync fallita:', trainerId, e); }
      }

      return new Promise(resolve => {
        stato.incontroAttivo = true;
        Battle.avvia({
          allenatore: {
            nome: nomeLotta,
            ...aspettoLotta(dati, null, rivaleLotta),
            squadra,
            dialogoSconfitta: dati.dialogo_dopo || '',
            premioSoldi: Villa.premio(trainerId, dati.premio || 100),
            oggettiCura: dati.oggettiCura || null,
          },
          tipoMusica: 'rivale',
          stato,
          onFine: (esito) => {
            stato.incontroAttivo = false;
            // Ripristina SEMPRE (vittoria O sconfitta) un eventuale scambio
            // temporaneo di squadra fatto da 'sostituisci_squadra_temporaneo'
            // (es. Mew prestato per la lotta con Mewtwo): altrimenti perdendo
            // la scena si interromperebbe con l'alleato preso in prestito
            // ancora in squadra al posto del Pokémon vero del giocatore.
            this._ripristinaSquadraTemp();
            if (esito === 'vittoria') {
              this._applicaEsitoTrainer(trainerId, dati, null);
              // _dissolviBattaglia() (js/battle.js) nasconde #schermata-battaglia
              // (z-index 2000) solo DOPO 500ms di dissolvenza, ma onFine() scatta
              // subito: senza aspettare, il prossimo passo della cutscene (il
              // dialogo finale) veniva scritto ma restava coperto dalla schermata
              // di battaglia ancora visibile per quella mezza frazione di secondo
              // (z-index 1900 del dialogo è sotto — bug segnalato da Luca, 12 ott
              // 2026, "i dialoghi non si possono vedere" a fine Via Vittoria).
              setTimeout(resolve, 550);
            } else {
              resolve('interrompi');
            }
          },
        });
      });
    }

    // Passo 'cambia_sprite': prova prima il foglio NPC/trainer normale
    // (personaggio umano), poi ripiega sul foglio follower/leggendario
    // (Pokémon) — vedi commento sul case nello switch sopra.
    async _cutscenaCambiaSprite(npcId, spriteNome) {
      const st = npcStato.find(s => s.id === npcId);
      if (!st || !st.sprite) { console.warn('[Cutscene] NPC non trovato per cambia_sprite:', npcId); return; }
      let texKey = await this._caricaTexNpc(spriteNome);
      if (texKey) {
        const frame = this._npcFrameBase(st.dir || 'sud') + 1;
        st.sprite.setTexture(texKey, frame);
        st.sprite.setScale(tileSize < 32 ? tileSize / 32 : 1);
        return;
      }
      texKey = await this._caricaTexFollower(spriteNome);
      if (texKey) {
        st.sprite.setTexture(texKey, 1);
        const frameW = this.textures.get(texKey).get(0).width || 64;
        st.sprite.setScale((tileSize * 1.4) / frameW);
        return;
      }
      console.warn('[Cutscene] Sprite non trovato per cambia_sprite:', spriteNome);
    }

    // Passo 'scelta_si_no': { messaggio, testoSi, testoNo, salva_flag }.
    // Salva un booleano in stato.flags[salva_flag] (true = Sì, false = No).
    async _cutscenaSceltaSiNo(passo) {
      if (typeof mostraScelta !== 'function') return;
      const scelta = await mostraScelta(passo.messaggio || 'Sei {sicuro|sicura}?', passo.testoSi || 'Sì', passo.testoNo || 'No');
      if (typeof stato !== 'undefined' && passo.salva_flag) {
        if (!stato.flags) stato.flags = {};
        stato.flags[passo.salva_flag] = (scelta === 1);
      }
    }

    // Passo 'sostituisci_squadra_temporaneo': { messaggio, pokemon:idSpecie }.
    // Il giocatore scegli QUALE Pokémon della squadra mettere da parte; quello
    // preso "in prestito" eredita il livello del Pokémon più alto in squadra.
    // Annullabile (scelta -1): in quel caso nessuna sostituzione, la scena
    // prosegue normalmente. Il ripristino è automatico e SEMPRE garantito a
    // fine battaglia (vedi _cutscenaBattaglia/_ripristinaSquadraTemp), sia in
    // vittoria che in sconfitta.
    async _cutscenaSostituisciSquadraTemp(passo) {
      if (typeof stato === 'undefined' || !Array.isArray(stato.squadra) || !stato.squadra.length) return;
      // richiede_flag (opzionale): esegue il passo solo se quel flag è vero
      // (es. dopo una 'scelta_si_no' precedente) — altrimenti non fa nulla,
      // comodo per rendere condizionale questo passo senza bisogno di un
      // vero "if" nel motore delle cutscene.
      if (passo.richiede_flag && !(stato.flags && stato.flags[passo.richiede_flag])) return;
      if (typeof mostraSceltaLista !== 'function' || typeof Battle === 'undefined' || !Battle.creaIstanza) return;

      const nomi = stato.squadra.map(p => `${p.nome} (Lv.${p.livello}${p.hpAttuale <= 0 ? ' - KO' : ''})`);
      const i = await mostraSceltaLista(passo.messaggio || 'Quale Pokémon metti da parte?', nomi);
      if (i < 0) return;

      const livelloMax = Math.max(5, ...stato.squadra.map(p => p.livello || 5));
      const prestito = await Battle.creaIstanza(passo.pokemon, livelloMax);

      stato._squadraTempSwap = { indice: i, originale: stato.squadra[i] };
      stato.squadra[i] = prestito;
      if (typeof aggiornaHUD === 'function') aggiornaHUD();
      if (typeof mostraToast === 'function') mostraToast(`${prestito.nome} si unisce a te per questa lotta!`, 3000);
    }

    // Ripristina un eventuale scambio temporaneo di squadra (vedi sopra).
    // Chiamata automaticamente da _cutscenaBattaglia a fine lotta — non va
    // mai richiamata manualmente da una cutscene.
    _ripristinaSquadraTemp() {
      if (typeof stato === 'undefined' || !stato._squadraTempSwap) return;
      const { indice, originale } = stato._squadraTempSwap;
      if (Array.isArray(stato.squadra) && stato.squadra[indice] !== undefined) {
        stato.squadra[indice] = originale;
      }
      delete stato._squadraTempSwap;
      if (typeof aggiornaHUD === 'function') aggiornaHUD();
    }

    // Passo 'scelta_oggetto': menu con più oggetti (chiavi di OGGETTI), se ne
    // sceglie UNO e va confermato con Sì/No ("Annulla" non vale: si deve
    // scegliere). Proprietà del passo: messaggio, opzioni:[chiavi],
    // salva_scelta:'nomeCampo' (in stato: la chiave scelta),
    // salva_restanti:'nomeCampo' (in stato: le chiavi NON scelte, da dare
    // più avanti). L'oggetto scelto finisce nello zaino.
    async _cutscenaSceltaOggetto(passo) {
      const chiavi = (passo.opzioni || []).filter(k => typeof OGGETTI !== 'undefined' && OGGETTI[k]);
      if (!chiavi.length || typeof mostraSceltaLista !== 'function' || typeof mostraScelta !== 'function') return;
      const nomi = chiavi.map(k => `${OGGETTI[k].icona || ''} ${OGGETTI[k].nome}`.trim());
      let scelto = null;
      while (!scelto) {
        const i = await mostraSceltaLista(passo.messaggio || 'Scegli un oggetto:', nomi);
        if (i < 0) continue;
        const conf = await mostraScelta(`Sei {sicuro|sicura}? ${OGGETTI[chiavi[i]].nome}`, 'Sì', 'No');
        if (conf === 1) scelto = chiavi[i];
      }
      if (!stato.zaino[scelto]) stato.zaino[scelto] = 0;
      stato.zaino[scelto] += 1;
      if (passo.salva_scelta) stato[passo.salva_scelta] = scelto;
      if (passo.salva_restanti) stato[passo.salva_restanti] = chiavi.filter(k => k !== scelto);
      if (typeof mostraToast === 'function') mostraToast(`Hai ricevuto: ${OGGETTI[scelto].nome}!`, 3000);
      if (typeof aggiornaHUD === 'function') aggiornaHUD();
      if (typeof salvaPartita === 'function') salvaPartita();
    }

    // Trigger "a rettangolo" per cutscene (oggetto Tiled trigger_cutscene con
    // quando:'entra'): parte quando il giocatore ENTRA nel rettangolo.
    // Proprietà: cutscene_id, condizione (opzionale), flag_fine (se questo
    // flag è vero la scena è finita e non riparte più — compatibilità con le
    // scene esistenti che già impostano un flag proprio). Scena "riprendibile":
    // con flag_ripresa + cutscene_id_ripresa, se il flag_ripresa è vero parte
    // la cutscene di ripresa (es. dopo una sconfitta, senza rifare l'intro).
    // Bug corretto 22 ott 2026 (punto 5, segnalato da Luca): questo trigger
    // non aveva MAI un suo modo di sapere "l'ho già giocata" — solo flag_fine
    // la bloccava, e se il flag scritto in Tiled non corrispondeva a nessun
    // flag che la cutscene imposta davvero (bug reale trovato a San Nilo),
    // restava sempre rigiocabile. Ora usa lo stesso meccanismo una_tantum/
    // stato.cutsceneViste degli altri trigger_cutscene (default: una sola
    // volta; una_tantum:false in Tiled per farla ripetere apposta), E non
    // segna "vista" una scena interrotta a metà (es. lotta persa dentro la
    // scena) — così una scena persa resta ritentabile, una finita no.
    _checkTriggerCutsceneEntra() {
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato || trainerSpotting) return;
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'trigger_cutscene' || ev.props.quando !== 'entra') continue;
        if (!(ev.w > 0 && ev.h > 0)) continue;
        const cond = ev.props.condizione || ev.props.richiede;
        if (cond && !verificaCondizione(cond).ok) continue;
        if (ev.props.flag_fine && stato.flags && stato.flags[ev.props.flag_fine]) continue;
        const idUnivoco = `cutscene_entra:${mappaCorrente}:${ev.id || (ev.tx0 + ',' + ev.ty0)}`;
        const unaTantum = ev.props.una_tantum !== false && ev.props.una_tantum !== 'false';
        const giaVista = unaTantum && stato.cutsceneViste && stato.cutsceneViste.includes(idUnivoco);
        if (giaVista) continue;
        const dentro = posTile.tx >= ev.tx0 && posTile.tx <= ev.tx1 && posTile.ty >= ev.ty0 && posTile.ty <= ev.ty1;
        if (!dentro) continue;
        const ripresa = ev.props.flag_ripresa && stato.flags && stato.flags[ev.props.flag_ripresa];
        // cutscene_id_difficile: stessa estensione già usata dal trigger
        // "allo spawn" (vedi _controllaCutsceneSpawn) — riusabile da
        // qualunque cutscene a rettangolo che debba cambiare in base a
        // stato.difficolta (qui: i due rivali a Via Vittoria 5F, 10 ott 2026).
        const inDifficile = stato.difficolta === 'difficile';
        const id = (ripresa && ev.props.cutscene_id_ripresa) ||
                   (inDifficile && ev.props.cutscene_id_difficile) ||
                   ev.props.cutscene_id;
        if (!id) continue;
        this._giocaCutscene(id).then((esito) => {
          // Interrotta (es. lotta persa a metà scena): NON segnare "vista",
          // deve poter essere ritentata — resta la condizione "dentro" il
          // rettangolo a far ripartire il trigger al prossimo passaggio.
          if (esito === 'interrompi') return;
          if (unaTantum) {
            if (!stato.cutsceneViste) stato.cutsceneViste = [];
            stato.cutsceneViste.push(idUnivoco);
          }
          if (typeof salvaPartita === 'function') salvaPartita();
        });
        return;
      }
    }

    // Direzione cardinale (nord/sud/est/ovest) dalla casella (tx0,ty0) verso
    // (tx1,ty1) — asse con distanza maggiore vince, come le altre euristiche
    // "a vista" già usate nel motore (_camminaVersoGiocatore).
    _direzioneTraCaselle(tx0, ty0, tx1, ty1) {
      const dx = tx1 - tx0, dy = ty1 - ty0;
      if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'est' : 'ovest';
      return dy >= 0 ? 'sud' : 'nord';
    }

    // Passo cutscene "guarda_reciproco": l'NPC si gira verso il giocatore E il
    // giocatore si gira verso l'NPC, come un vero dialogo faccia a faccia
    // (richiesto per la scena di Rocca di Papa, npc1 che raggiunge il player).
    _cutscenaGuardaReciproco(chi) {
      const st = npcStato.find(s => s.id === chi);
      if (!st) return Promise.resolve();
      const dirNpcVersoPlayer = this._direzioneTraCaselle(st.tx, st.ty, posTile.tx, posTile.ty);
      const dirPlayerVersoNpc = this._direzioneTraCaselle(posTile.tx, posTile.ty, st.tx, st.ty);
      st.dir = dirNpcVersoPlayer;
      this._setNpcFrame(st.sprite, dirNpcVersoPlayer, false);
      // Stessa correzione di _cutscenaMuoviPlayer: facciata va in inglese,
      // _direzioneTraCaselle restituisce nord/sud/est/ovest.
      facciata = this._faceAnim(dirPlayerVersoNpc);
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      return Promise.resolve();
    }

    // Battuta di riempimento per un NPC "orfano" (nessuna voce in DATI_NPC,
    // nessun "dialogo" sul tile — vedi ramo npc sopra). Sceglie il gruppo di
    // battute in base al nome della mappa corrente (città riconosciuta per
    // sottostringa nella chiave, es. "frascati_centro" → FRASCATI), oppure
    // il gruppo generico per percorsi/dungeon. Dentro il gruppo, la battuta
    // è deterministica per id (hash), così non cambia a ogni interazione.
    _dialogoFillerPerNpc(idNpc) {
      if (typeof FILLER_NPC_PER_CITTA === 'undefined') return null;
      const CITTA_PER_TOKEN = [
        ['tuscolana', 'BORGATA_TUSCOLANA'], ['borgata', 'BORGATA_TUSCOLANA'],
        ['frascati', 'FRASCATI'],
        ['grottaferrata', 'GROTTAFERRATA'], ['abbazia', 'GROTTAFERRATA'],
        ['castel_gandolfo', 'CASTEL_GANDOLFO'],
        ['marino', 'MARINO'],
        ['monteporzio', 'MONTE_PORZIO'], ['osservatorio', 'MONTE_PORZIO'],
        ['rocca_di_papa', 'ROCCA_DI_PAPA'], ['grotta_vulcano', 'ROCCA_DI_PAPA'], ['monte_cavo', 'ROCCA_DI_PAPA'],
        ['albano', 'ALBANO'],
        ['ariccia', 'ARICCIA'],
        ['genzano', 'GENZANO'],
        ['nemi', 'NEMI'],
        ['colonna', 'COLONNA'], ['bunkerino', 'COLONNA'],
      ];
      const chiaveMappa = (mappaCorrente || '').toLowerCase();
      let gruppo = FILLER_NPC_GENERICO;
      for (const [token, citta] of CITTA_PER_TOKEN) {
        if (chiaveMappa.includes(token) && FILLER_NPC_PER_CITTA[citta]) { gruppo = FILLER_NPC_PER_CITTA[citta]; break; }
      }
      if (!gruppo || gruppo.length === 0) return null;
      let h = 0;
      const s = String(idNpc || '');
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
      return gruppo[h % gruppo.length];
    }

    // Passo cutscene "esclamativo": vignetta bianca stile fumetto con "!" che
    // esce sopra la testa dell'NPC per `durata` ms (es. quando nota il
    // giocatore, come un allenatore che ti vede). Puramente visivo, nessuno
    // stato persistito.
    _cutscenaEsclamativo(chi, durata) {
      const st = npcStato.find(s => s.id === chi);
      if (!st || !st.sprite) return Promise.resolve();
      return new Promise(resolve => {
        const px = st.sprite.x;
        const py = st.sprite.y - 46;
        const bolla = this.add.ellipse(px, py, 26, 22, 0xffffff, 1)
          .setStrokeStyle(2, 0x333333).setDepth(200);
        const punta = this.add.triangle(px - 6, py + 9, 0, 0, 8, 0, 0, 10, 0xffffff, 1)
          .setStrokeStyle(2, 0x333333).setDepth(200);
        const testo = this.add.text(px, py, '!', {
          fontFamily: 'Arial', fontSize: '16px', fontStyle: 'bold', color: '#333333',
        }).setOrigin(0.5).setDepth(201);
        this.time.delayedCall(durata, () => {
          bolla.destroy(); punta.destroy(); testo.destroy();
          resolve();
        });
      });
    }

    // Sposta la camera su un NPC o su una casella tx/ty per `durata` ms.
    // camera_reset la riporta a seguire il giocatore.
    _cutscenaCamera(passo) {
      let tx = passo.tx, ty = passo.ty;
      if (passo.npc) {
        const st = npcStato.find(s => s.id === passo.npc);
        if (st) { tx = st.tx; ty = st.ty; }
      }
      if (tx === undefined || ty === undefined) return Promise.resolve();
      const px = tx * tileSize + tileSize / 2;
      const py = ty * tileSize + tileSize / 2;
      this.cameras.main.stopFollow();
      return new Promise(resolve => {
        this.cameras.main.pan(px, py, passo.durata || 800, 'Sine.easeInOut', false, (_cam, progress) => {
          if (progress >= 1) resolve();
        });
      });
    }

    // Crea un NPC "finto" (non viene da Tiled, non resta dopo l'uso) in una
    // casella vicino al giocatore, per le cutscene dove serve "qualcuno che
    // arriva" senza doverlo piazzare a mano su ogni mappa. Restituisce lo
    // stato npcStato-like: usalo con _camminaVersoGiocatore, poi _distruggiNpcTemp.
    async _spawnNpcTemp(spriteFile, offsetTile) {
      const dx = offsetTile && offsetTile.dx || 0;
      const dy = offsetTile && offsetTile.dy || 0;
      let tx = Math.max(0, Math.min(mapW - 1, posTile.tx + dx));
      let ty = Math.max(0, Math.min(mapH - 1, posTile.ty + dy));
      // Se la casella scelta è bloccata (muro/acqua), prova le celle adiacenti
      // prima di rassegnarsi a spawnare comunque lì (non è fatale, solo estetico).
      if (collGrid && collGrid[ty] && collGrid[ty][tx] === 1) {
        const alternative = [[dx, 0], [0, dy], [-dx, 0], [0, -dy]];
        for (const [adx, ady] of alternative) {
          const ax = Math.max(0, Math.min(mapW - 1, posTile.tx + adx));
          const ay = Math.max(0, Math.min(mapH - 1, posTile.ty + ady));
          if (!collGrid[ay] || collGrid[ay][ax] !== 1) { tx = ax; ty = ay; break; }
        }
      }
      const dir = (Math.abs(dx) > Math.abs(dy)) ? (dx > 0 ? 'ovest' : 'est') : (dy > 0 ? 'nord' : 'sud');
      const texKey = await this._caricaTexNpc(spriteFile);
      const DIR_FRAME = { nord: 13, sud: 1, est: 9, ovest: 5 };
      const px = tx * tileSize + tileSize / 2;
      const py = (ty + 1) * tileSize;
      const spr = texKey
        ? this.add.sprite(px, py, texKey, DIR_FRAME[dir] || 1).setOrigin(0.5, 1).setDepth(20)
        : null;
      const st = {
        id: `temp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        tipo: 'trainer', tx, ty, homeTx: tx, homeTy: ty, dir,
        sprite: spr, ev: { props: {} }, movimento: 'fisso',
      };
      npcStato.push(st);
      if (spr) npcSprites.push(spr);
      return st;
    }

    // Cammina verso una cella FISSA della mappa (non verso il giocatore né
    // il follower) — stesso schema di _camminaVersoGiocatore/
    // _camminaFollowerVerso, generalizzato per cutscene con NPC scriptati
    // su un percorso prestabilito (es. Maso all'Osservatorio, sess. 6 ott
    // 2026: "cammina 10 celle a destra e 2 giù").
    async _camminaNpcA(st, targetTx, targetTy, maxPassi) {
      let tentativi = maxPassi || 20;
      while (tentativi-- > 0) {
        const dtx = targetTx - st.tx, dty = targetTy - st.ty;
        if (dtx === 0 && dty === 0) break;
        const provaOrdine = Math.abs(dtx) >= Math.abs(dty)
          ? [[Math.sign(dtx), 0], [0, Math.sign(dty)]]
          : [[0, Math.sign(dty)], [Math.sign(dtx), 0]];
        let mosso = false;
        for (const [pdx, pdy] of provaOrdine) {
          if (pdx === 0 && pdy === 0) continue;
          const nx = st.tx + pdx, ny = st.ty + pdy;
          if (!this._liberoPerNPC(nx, ny, st)) continue;
          st.dir = pdx > 0 ? 'est' : pdx < 0 ? 'ovest' : (pdy > 0 ? 'sud' : 'nord');
          await this._passoTrainer(st, nx, ny);
          mosso = true;
          break;
        }
        if (!mosso) break;
      }
      if (st.sprite) this._setNpcFrame(st.sprite, st.dir, false);
    }

    // Rimuove un NPC temporaneo creato con _spawnNpcTemp (sprite + stato).
    _distruggiNpcTemp(st) {
      if (st.sprite) {
        const i = npcSprites.indexOf(st.sprite);
        if (i >= 0) npcSprites.splice(i, 1);
        st.sprite.destroy();
      }
      const j = npcStato.indexOf(st);
      if (j >= 0) npcStato.splice(j, 1);
    }

    // Strada più corta (a caselle) da un NPC fino accanto al giocatore, girando
    // intorno a mobili, alberi e persone. null = non esiste o è troppo lunga.
    _stradaVersoGiocatore(st) {
      const arrivo = (x, y) => Math.abs(posTile.tx - x) + Math.abs(posTile.ty - y) <= 1;
      if (arrivo(st.tx, st.ty)) return [];
      const visti = new Map([[st.tx + ',' + st.ty, null]]);
      const coda = [[st.tx, st.ty, 0]];
      while (coda.length) {
        const [x, y, passi] = coda.shift();
        if (passi >= 45) return null;
        for (const [dx, dy] of Math.abs(posTile.tx - x) >= Math.abs(posTile.ty - y)
          ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
          if (visti.has(k) || !this._liberoPerNPC(nx, ny, st)) continue;
          visti.set(k, [x, y]);
          if (arrivo(nx, ny)) {
            const strada = [];
            for (let c = [nx, ny]; visti.get(c[0] + ',' + c[1]); c = visti.get(c[0] + ',' + c[1])) strada.unshift(c);
            return strada;
          }
          coda.push([nx, ny, passi + 1]);
        }
      }
      return null;
    }

    // Cammina "a vista" verso il giocatore, un passo alla volta (asse con più
    // distanza per primo), finché non è adiacente o esaurisce i tentativi.
    // Usato sia da _spawnNpcTemp/sfide sia dal passo cutscene generico
    // 'muovi_npc_verso_giocatore' (vedi _eseguiPassoCutscena).
    async _camminaVersoGiocatore(st, maxPassi) {
      const strada = this._stradaVersoGiocatore(st);
      if (strada) {
        for (const [nx, ny] of strada) {
          if (!this._liberoPerNPC(nx, ny, st)) break;
          st.dir = this._direzioneTraCaselle(st.tx, st.ty, nx, ny);
          await this._passoTrainer(st, nx, ny);
        }
        if (strada.length) st.dir = this._direzioneTraCaselle(st.tx, st.ty, posTile.tx, posTile.ty);
        if (st.sprite) this._setNpcFrame(st.sprite, st.dir, false);
        return;
      }
      let tentativi = maxPassi || 20;
      while (tentativi-- > 0) {
        const dtx = posTile.tx - st.tx, dty = posTile.ty - st.ty;
        if (Math.abs(dtx) + Math.abs(dty) <= 1) break;   // già adiacente
        const provaOrdine = Math.abs(dtx) >= Math.abs(dty)
          ? [[Math.sign(dtx), 0], [0, Math.sign(dty)]]
          : [[0, Math.sign(dty)], [Math.sign(dtx), 0]];
        let mosso = false;
        for (const [pdx, pdy] of provaOrdine) {
          if (pdx === 0 && pdy === 0) continue;
          const nx = st.tx + pdx, ny = st.ty + pdy;
          if (!this._liberoPerNPC(nx, ny, st)) continue;
          st.dir = pdx > 0 ? 'est' : pdx < 0 ? 'ovest' : (pdy > 0 ? 'sud' : 'nord');
          await this._passoTrainer(st, nx, ny);
          mosso = true;
          break;
        }
        if (!mosso) break;   // bloccato da qualcosa, non insistere all'infinito
      }
      if (st.sprite) this._setNpcFrame(st.sprite, st.dir, false);
    }

    /* ────────── SFIDA DEI PORCHETTARI (Ariccia) ────────── */

    // Innescata da 'ariccia_sfida_porchettari' (dati/npc.js) tramite
    // sfidaPorchettari() in app.js, DOPO il controllo orario e il dialogo di
    // benvenuto. 5 lotte in sequenza (dati/trainer.js: porchettaro_sfida_1..5);
    // tra una lotta e l'altra un NPC temporaneo cammina verso il giocatore e si
    // annuncia. Vittoria a tutte e 5: Piuma (una tantum, stato.flags.piuma_porchettari).
    async avviaSfidaPorchettari() {
      if (stato.incontroAttivo) return;
      bloccaMovimento();
      for (let n = 1; n <= 5; n++) {
        if (n > 1) {
          const st = await this._spawnNpcTemp('NPC 26', { dx: 0, dy: 3 });
          await this._camminaVersoGiocatore(st);
          if (typeof mostraDialogo === 'function') {
            await mostraDialogo('???', [`Sono il numero ${n}, fatti sotto!`]);
          }
          this._distruggiNpcTemp(st);
        }
        const vinto = await this._lottaPorchettaro(n);
        if (!vinto) { sbloccaMovimento(); return; }
        bloccaMovimento();   // _lottaPorchettaro sblocca a fine lotta: richiudiamo, la sequenza continua
      }
      if (!stato.flags) stato.flags = {};
      stato.flags.piuma_porchettari = true;
      if (!stato.zaino) stato.zaino = {};
      stato.zaino.piuma = (stato.zaino.piuma || 0) + 1;
      if (typeof salvaPartita === 'function') salvaPartita();
      if (typeof aggiornaHUD === 'function') aggiornaHUD();
      sbloccaMovimento();
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Learco', [
          'Cinque su cinque! Sei un vero campione della sagra!',
          'Tieni, questa è la Piuma Iridescente: te la sei guadagnata.',
        ]);
      }
    }

    // Scena Latios/Latias (Tunnel Roccioso 4F) — DUE eventi separati, sessione
    // 6 agosto (riscritta su richiesta esplicita, non è più un'unica sequenza):
    //
    // 1) L'NPC 'npc_latios_latias_tunnel' è fermo, rivolto a nord ("ti vede
    //    come fa un allenatore, non si avvicina"). Scatta DA SOLO (controllato
    //    ogni passo da _checkLatiosLatiasTrigger, chiamata da
    //    _controllaEventiCalpestabili) quando il giocatore finisce ESATTAMENTE
    //    sulla casella un tile a nord dell'NPC (la sua "linea di vista": la
    //    mappa fa incrociare quella colonna più volte, per questo il trigger è
    //    sulla singola casella adiacente, non su tutta la colonna) — oppure
    //    parlandogli direttamente con [A] (azione: 'avviaLatiosLatiasScena').
    //    Solo dialogo, poi i comandi tornano subito al giocatore.
    // 2) Quando il giocatore si avvicina di sua iniziativa a 2 caselle da
    //    Latios O Latias (controllato sempre da _checkLatiosLatiasTrigger):
    //    tremore camera + dissolvenza sprite (scappano, via _leggendario_
    //    ambientale, mai battibili direttamente), poi l'NPC cammina verso il
    //    giocatore (riusa _camminaVersoGiocatore) e dice la battuta finale.
    //    Da qui in poi Latios/Latias sono in roaming su tutta la mappa di
    //    gioco (stato.flags.latiosLatiasRoaming, vedi _checkRoamingLatiosLatias
    //    e triggeraLeggendarioRoaming in app.js).
    async _latiosLatiasCutscene1() {
      if (!stato.flags) stato.flags = {};
      stato.flags.latiosLatiasCutscene1Vista = true;
      bloccaMovimento();
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('???', [
          'Ehi, guarda! Latios e Latias!',
          'Sono mesi che li seguo, non avvicinarti o scapperanno!',
        ]);
      }
      if (typeof salvaPartita === 'function') salvaPartita();
      sbloccaMovimento();
    }

    async _latiosLatiasCutscene2() {
      if (!stato.flags) stato.flags = {};
      stato.flags.latiosLatiasRoaming = true;   // subito: non deve poter ritriggerare
      bloccaMovimento();
      this.cameras.main.shake(350, 0.012);
      const coppia = npcStato.filter(s =>
        s.tipo === 'leggendario_ambientale' && (s.legId === 380 || s.legId === 381));
      for (const st of coppia) {
        if (st.sprite) {
          const spr = st.sprite;
          this.tweens.add({
            targets: spr, alpha: 0, scale: (spr.scale || 1) * 1.4,
            duration: 400, ease: 'Quad.easeIn',
            onComplete: () => spr.destroy(),
          });
          const i = npcSprites.indexOf(spr);
          if (i >= 0) npcSprites.splice(i, 1);
        }
        const j = npcStato.indexOf(st);
        if (j >= 0) npcStato.splice(j, 1);
      }
      await new Promise(r => setTimeout(r, 450));

      const npc = npcStato.find(s => s.id === 'npc_latios_latias_tunnel');
      if (npc) await this._camminaVersoGiocatore(npc, 25);

      if (typeof salvaPartita === 'function') salvaPartita();
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('???', [
          '{Bravo|Brava} complimenti, ora valli a cercare nella mappa, e buona fortuna!',
        ]);
      }
      sbloccaMovimento();
    }

    // Controllata ogni passo (_controllaEventiCalpestabili) SOLO sul 4F del
    // Tunnel Roccioso: fa scattare cutscene1/cutscene2 in automatico in base
    // alla posizione del giocatore, vedi commento sopra.
    _checkLatiosLatiasTrigger() {
      if (mappaCorrente !== 'tunnel_roccioso_4f') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || scenaInCorso) return;
      if (!stato.flags) stato.flags = {};

      if (!stato.flags.latiosLatiasCutscene1Vista) {
        const npc = npcStato.find(s => s.id === 'npc_latios_latias_tunnel');
        // Casella "davanti" all'NPC = una casella nella direzione in cui è
        // rivolto DAVVERO in Tiled (property direzione), non un nord fisso:
        // se Luca lo sposta/rigira in Tiled il trigger si adatta da solo.
        if (npc) {
          const { dx, dy } = this._dirDelta(npc.dir);
          if (posTile.tx === npc.tx + dx && posTile.ty === npc.ty + dy) {
            this._latiosLatiasCutscene1();
          }
        }
        return;
      }

      if (!stato.flags.latiosLatiasRoaming) {
        const coppia = npcStato.filter(s =>
          s.tipo === 'leggendario_ambientale' && (s.legId === 380 || s.legId === 381));
        for (const leg of coppia) {
          if (Math.max(Math.abs(posTile.tx - leg.tx), Math.abs(posTile.ty - leg.ty)) <= 2) {
            this._latiosLatiasCutscene2();
            break;
          }
        }
      }
    }

    // Rocca di Papa — cerchio di abitanti preoccupati per Baso (sessione 8
    // agosto): scatta SOLO quando il giocatore si avvicina davvero alla
    // piazza (centro del cerchio ≈ tile 25,43), non appena entra in città.
    // Una tantum (stato.flags.rocca_cutscene1_vista).
    _checkRoccaBasoTrigger() {
      if (mappaCorrente !== 'rocca_di_papa') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || scenaInCorso) return;
      if (!stato.flags) stato.flags = {};
      if (stato.flags.rocca_cutscene1_vista || stato.flags.baso_tornato) return;
      const CENTRO_CERCHIO = { tx: 25, ty: 43 };
      if (Math.max(Math.abs(posTile.tx - CENTRO_CERCHIO.tx), Math.abs(posTile.ty - CENTRO_CERCHIO.ty)) <= 5) {
        this._giocaCutscene('rocca_papa_baso_via');
      }
    }

    // Trigger generico "battaglia per prossimità" (oggetto Tiled type
    // trigger_lotta_prossimita, proprietà trainer_id, sess. 8 set 2026 —
    // Grotta del Vulcano): a differenza di "vista" (linea retta larga 1
    // casella, solo nella direzione in cui il trainer guarda) qui basta
    // ENTRARE nella zona da qualunque lato — serve per stanze larghe dove
    // non c'è un corridoio obbligato che garantisca l'allineamento con la
    // vista (es. la sala del boss, dove "vista" da solo non bastava).
    // Due forme supportate, come per i warp: un RETTANGOLO disegnato a mano
    // (attraversalo = trigger, es. una striscia davanti all'ingresso di una
    // stanza) oppure un punto + proprietà "raggio" (cerchio attorno a un
    // singolo tile). Le proprietà speciale/gate/condizione/curaDopoLotta
    // lette da QUESTO oggetto (non dal trainer vero e proprio) passano a
    // _avviaLottaTrainer come se fosse lui il "davanti a cui sei".
    _checkTriggerProssimita() {
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato || trainerSpotting) return;
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'trigger_lotta_prossimita') continue;
        const cond = ev.props.condizione || ev.props.richiede;
        if (cond && verificaCondizione(cond).ok) continue;   // già risolto, non ritriggerare
        let dentro;
        if (ev.w > 0 && ev.h > 0) {
          dentro = posTile.tx >= ev.tx0 && posTile.tx <= ev.tx1 && posTile.ty >= ev.ty0 && posTile.ty <= ev.ty1;
        } else {
          const raggio = parseInt(ev.props.raggio || '5', 10);
          dentro = Math.max(Math.abs(posTile.tx - ev.tx), Math.abs(posTile.ty - ev.ty)) <= raggio;
        }
        if (!dentro) continue;
        const trainerId = ev.props.trainer_id;
        const dati = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[trainerId] : null;
        if (!dati) continue;
        // Stesso trattamento cinematografico di un trainer "a vista" normale
        // ("!" sopra la testa, poi si avvicina), richiesto esplicitamente da
        // Luca — solo che qui l'NPC cammina VERSO il giocatore da qualunque
        // lato (_camminaVersoGiocatore), non in una sola direzione fissa
        // (quella richiederebbe l'allineamento che "vista" non garantiva).
        // Se l'NPC non è (ancora) sulla mappa — condizione di visibilità non
        // soddisfatta, già battuto, flag non ancora allineati — NON si
        // combatte "alla cieca": bug reale capitato col Grunt gate di
        // Percorso Monte Po 3 (lotta-fantasma contro un allenatore invisibile).
        // Niente fallback: se non c'è nessuno lì, non succede nulla.
        const st = npcStato.find(s => s.id === trainerId);
        if (!st) continue;
        this._prossimitaSpotta(st, trainerId, dati, ev);
        return;
      }
    }

    // Variante "a prossimità" di trigger_lotta_prossimita, ma per DUE
    // allenatori insieme (lotta in doppio) invece di uno solo — richiesta
    // esplicita di Luca (12 ott 2026, palestra di Marino): il meccanismo a
    // "vista" (due trainer che guardano in linea retta e vedono il
    // giocatore nello STESSO istante, vedi _controllaTrainerVista) richiede
    // che esista davvero una casella calpestabile vista da entrambi — nella
    // palestra di Marino, Lello e Giada sono su due isolotti separati
    // dall'acqua, senza nessuna casella in comune: la doppia non poteva
    // scattare MAI, a prescindere da dove si cammina (non un bug di
    // codice, un vincolo geometrico della stanza). Stesso principio già
    // usato per le stanze larghe dove "vista" non basta (vedi sopra):
    // un rettangolo Tiled type:'trigger_lotta_doppia_prossimita' con le
    // proprietà trainer_id_a/trainer_id_b fa scattare la doppia vera
    // (_avviaLottaTrainerDoppia, la stessa usata dal percorso a vista) a
    // chiunque entri nella zona, da qualunque lato — riusabile da
    // qualunque altra coppia di allenatori "isolati" in futuro, non solo
    // questo caso.
    _checkTriggerDoppiaProssimita() {
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato || trainerSpotting) return;
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'trigger_lotta_doppia_prossimita') continue;
        const cond = ev.props.condizione || ev.props.richiede;
        if (cond && verificaCondizione(cond).ok) continue;   // già risolto, non ritriggerare
        let dentro;
        if (ev.w > 0 && ev.h > 0) {
          dentro = posTile.tx >= ev.tx0 && posTile.tx <= ev.tx1 && posTile.ty >= ev.ty0 && posTile.ty <= ev.ty1;
        } else {
          const raggio = parseInt(ev.props.raggio || '5', 10);
          dentro = Math.max(Math.abs(posTile.tx - ev.tx), Math.abs(posTile.ty - ev.ty)) <= raggio;
        }
        if (!dentro) continue;
        const idA = ev.props.trainer_id_a, idB = ev.props.trainer_id_b;
        const datiA = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[idA] : null;
        const datiB = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[idB] : null;
        if (!datiA || !datiB) continue;
        // Nessuno dei due deve essere già stato battuto (stessa logica
        // "niente lotta fantasma" di _checkTriggerProssimita): se uno dei
        // due è sparito/già vinto, questo trigger non scatta più.
        if (trainerBattuti.has(idA) || trainerBattuti.has(idB)) continue;
        const stA = npcStato.find(s => s.id === idA);
        const stB = npcStato.find(s => s.id === idB);
        if (!stA || !stB) continue;
        this._prossimitaSpottaDoppia(stA, idA, datiA, stB, idB, datiB);
        return;
      }
    }

    // Stesso "cinematico" di _prossimitaSpotta ma per DUE allenatori insieme:
    // entrambi mostrano "!" e camminano verso il giocatore da qualunque
    // lato, poi parte la lotta in doppio vera (_avviaLottaTrainerDoppia).
    async _prossimitaSpottaDoppia(stA, idA, datiA, stB, idB, datiB) {
      if (trainerSpotting) return;
      trainerSpotting = true;
      // Stesso fix 28 ott 2026 di _trainerSpotta (vedi commento lì): reset
      // sempre garantito anche su eccezione a metà avvicinamento.
      try {
        bloccaMovimento();
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
        await Promise.all([this._mostraEsclamazione(stA), this._mostraEsclamazione(stB)]);
        // _camminaVersoGiocatore (stesso helper di _prossimitaSpotta, il
        // singolo): gestisce da solo l'avvicinamento da qualunque angolo,
        // non solo in linea retta come il percorso "a vista".
        await Promise.all([this._camminaVersoGiocatore(stA, 20), this._camminaVersoGiocatore(stB, 20)]);
      } finally {
        trainerSpotting = false;
      }
      this._avviaLottaTrainerDoppia({ st: stA, id: idA, dati: datiA }, { st: stB, id: idB, dati: datiB });
    }

    // Coppie di grunt CoTrAL all'Osservatorio (sess. 15 set 2026): ogni
    // rettangolo Tiled type:'trigger_cotral_coppia' (props trainer_id +
    // trainer_id_2) fa scattare, quando ci si entra, una lotta in doppia
    // con Camilla alleata (stessa tecnica di _battagliaDoppiaAlleato già
    // usata per Baso al Rifugio CoTrAL Rocca) — SOLO se Camilla è già stata
    // reclutata (stato.flags.osservatorio_camilla_alleata) e la coppia non
    // è già stata battuta in precedenza.
    // Boss CoTrAL (2F): solo una battuta minacciosa la prima volta che ci si
    // avvicina (nessuna lotta ancora, per scelta esplicita di Luca — "la
    // vediamo dopo"). Da lì in poi resta un NPC normale (dialogo ripetibile).
    _checkOsservatorioBossTrigger() {
      if (mappaCorrente !== 'osservatorio_interno_2f') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato) return;
      if (!stato.flags) stato.flags = {};
      if (!stato.flags.osservatorio_cotral_scoperto || stato.flags.osservatorio_boss_cutscene_vista) return;
      const boss = npcStato.find(s => s.id === 'cotral_boss_osservatorio');
      if (!boss) return;
      if (Math.max(Math.abs(posTile.tx - boss.tx), Math.abs(posTile.ty - boss.ty)) <= 3) {
        this._cutsceneOsservatorioBoss(boss);
      }
    }

    async _cutsceneOsservatorioBoss(boss) {
      if (!stato.flags) stato.flags = {};
      stato.flags.osservatorio_boss_cutscene_vista = true;
      bloccaMovimento();
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      await this._mostraEsclamazione(boss);
      const dir = this._direzioneTraCaselle(boss.tx, boss.ty, posTile.tx, posTile.ty);
      boss.dir = dir;
      if (boss.sprite) this._setNpcFrame(boss.sprite, dir, false);
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('???', [
          'Ah, il famoso allenatore che gira con Camilla. Notizie viaggiano in fretta, qui dentro.',
          'Non hai idea di cosa stiamo per scatenare. Ma questo... è un discorso per un\'altra volta.',
        ]);
      }
      if (typeof salvaPartita === 'function') salvaPartita();
      sbloccaMovimento();
    }

    /* ══════════════════════════════════════════════════════════
       CUTSCENE FINALE DEL BOSS (2F) — sess. 18 set 2026.
       Rettangolo Tiled 'inizio cutscene con boss' (Osservatorio_2f.tmj,
       object 18): il Comandante sta spiegando a 3 ricercatori + 2 grunt
       (comparse, dati/npc.js) quanto sono vicini a controllare il meteo.
       Ordina il test finale, la "pallina nel tubo" si anima, poi si accorge
       di te, ride, e Camilla si tira indietro ("uno alla volta") prima
       della VERA lotta 1v1 contro di lui.
       ══════════════════════════════════════════════════════════ */

    // Lotta singola (non doppia) impacchettata in una Promise, sullo stesso
    // modello di _battagliaDoppiaAlleato: serve per poterla awaitare dentro
    // una cutscene invece di passare da _avviaLottaTrainer (che gestisce da
    // solo dialogo/ricompensa, qui invece li scriviamo a mano nella scena).
    _battagliaSingola(datiAllenatore) {
      return new Promise(resolve => {
        stato.incontroAttivo = true;
        Battle.avvia({
          allenatore: { ...datiAllenatore, ...aspettoLotta(datiAllenatore) },
          stato,
          onFine: (esito) => {
            stato.incontroAttivo = false;
            resolve(esito);
          },
        });
      });
    }

    // Fa camminare il FOLLOWER (Camilla, non un npcStato qualsiasi: vedi
    // followerSprite/followerPos) verso una casella arbitraria, passo per
    // passo con la stessa animazione di _passoTrainer — a differenza di
    // _camminaVersoGiocatore che punta sempre al giocatore, qui la meta è
    // libera (serve per farla avvicinare al BOSS, non a chi la controlla).
    // Aggiorna followerPos alla fine così il normale aggancio "segue il
    // giocatore" (_passoFollower) riparte pulito al primo passo vero dopo
    // la cutscene.
    async _camminaFollowerVerso(targetTx, targetTy, maxPassi) {
      if (!followerSprite) return;
      const virt = { tx: followerPos.tx, ty: followerPos.ty, dir: followerPos.dir, sprite: followerSprite };
      let tentativi = maxPassi || 15;
      while (tentativi-- > 0) {
        const dtx = targetTx - virt.tx, dty = targetTy - virt.ty;
        if (Math.abs(dtx) + Math.abs(dty) <= 1) break;
        const provaOrdine = Math.abs(dtx) >= Math.abs(dty)
          ? [[Math.sign(dtx), 0], [0, Math.sign(dty)]]
          : [[0, Math.sign(dty)], [Math.sign(dtx), 0]];
        let mosso = false;
        for (const [pdx, pdy] of provaOrdine) {
          if (pdx === 0 && pdy === 0) continue;
          const nx = virt.tx + pdx, ny = virt.ty + pdy;
          if (nx < 0 || ny < 0 || nx >= mapW || ny >= mapH) continue;
          if (collGrid && collGrid[ny] && collGrid[ny][nx] === 1) continue;
          virt.dir = pdx > 0 ? 'est' : pdx < 0 ? 'ovest' : (pdy > 0 ? 'sud' : 'nord');
          await this._passoTrainer(virt, nx, ny);
          mosso = true;
          break;
        }
        if (!mosso) break;
      }
      followerPos = { tx: virt.tx, ty: virt.ty, dir: virt.dir };
      if (followerSprite) this._setNpcFrame(followerSprite, virt.dir, false);
    }

    // Animazione "attivazione del test" (Osservatorio_2f.tmj, tileset
    // Interior_general_32): due blocchi ai capi del tubo (tile LOCALE 1428,
    // trovati a tx4/tx19 ty2) lampeggiano ciclando 1428→1450→1451, mentre
    // una "pallina" attraversa il tubo (1430 sopra/1438 sotto, tx6..17)
    // diventando 1431/1439 una colonna alla volta da sinistra a destra, in
    // ~2.5 secondi — descrizione esatta di Luca ("una pallina che scorre in
    // un tubo"). Alla fine i blocchi restano "accesi" (1450): il sistema è
    // ora attivo. NOTA: è un'animazione SOLO visiva sul tilemap in memoria
    // (_impostaTileOstacolo), non persiste tra un caricamento mappa e
    // l'altro — accettabile per una cutscene unica e irripetibile.
    // Come _impostaTileOstacolo ma ristretto al SOLO layer "edifici" (depth
    // 2, stessa convenzione di _nascondiTileOggetto altrove nel file) — la
    // versione precedente (senza filtro di profondità) scriveva su OGNI
    // layer con un tile in quella cella, incluso "sopra_testa" (depth 50):
    // a tx9/ty3, proprio sopra il tubo, sopra_testa ha un suo tile decorativo
    // (1458) che veniva sovrascritto per sbaglio con 1430/1439 a ogni
    // passaggio della "pallina" — bug segnalato da Luca ("hai sostituito
    // troppi tile"), sess. 18 set 2026. Il layer "edifici" qui ha comunque
    // UN solo tileset coprendo queste celle (Interior_general_32), quindi
    // basta il primo match a questa profondità.
    _impostaTileTubo(tx, ty, localId) {
      const worldX = tx * tileSize + tileSize / 2;
      const worldY = ty * tileSize + tileSize / 2;
      for (const o of layerObjects) {
        if (o.depth !== 2) continue;   // 2 = depth del layer "edifici"
        const tile = o.layer.getTileAtWorldXY(worldX, worldY, true);
        if (tile) { o.layer.putTileAt(localId, tx, ty); return; }
      }
      console.warn('[Osservatorio] Nessun tile "edifici" trovato per animazione tubo a', tx, ty);
    }

    async _animazioneAttivazioneTuboOsservatorio() {
      const CAPS = [{ tx: 4, ty: 2 }, { tx: 19, ty: 2 }];
      const PIPE_TX_START = 6, PIPE_TX_END = 17;
      const PIPE_TY_TOP = 2, PIPE_TY_BOTTOM = 3;
      const DURATA_TOTALE_MS = 2500;
      const passi = PIPE_TX_END - PIPE_TX_START + 1;
      const perPasso = DURATA_TOTALE_MS / passi;

      let lampeggioAttivo = true;
      let frameLamp = 0;
      const FRAMES_LAMP = [1428, 1450, 1451];
      const timerLamp = setInterval(() => {
        if (!lampeggioAttivo) return;
        frameLamp = (frameLamp + 1) % FRAMES_LAMP.length;
        for (const c of CAPS) this._impostaTileTubo(c.tx, c.ty, FRAMES_LAMP[frameLamp]);
      }, 300);

      for (let i = 0; i < passi; i++) {
        const tx = PIPE_TX_START + i;
        this._impostaTileTubo(tx, PIPE_TY_TOP, 1431);
        this._impostaTileTubo(tx, PIPE_TY_BOTTOM, 1439);
        if (i > 0) {
          const prevTx = tx - 1;
          this._impostaTileTubo(prevTx, PIPE_TY_TOP, 1430);
          this._impostaTileTubo(prevTx, PIPE_TY_BOTTOM, 1438);
        }
        await new Promise(r => setTimeout(r, perPasso));
      }
      this._impostaTileTubo(PIPE_TX_END, PIPE_TY_TOP, 1430);
      this._impostaTileTubo(PIPE_TX_END, PIPE_TY_BOTTOM, 1438);

      lampeggioAttivo = false;
      clearInterval(timerLamp);
      for (const c of CAPS) this._impostaTileTubo(c.tx, c.ty, 1450);
    }

    _checkOsservatorioBossFinaleTrigger() {
      if (mappaCorrente !== 'osservatorio_interno_2f') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato || trainerSpotting) return;
      if (!stato.flags) stato.flags = {};
      if (!stato.flags.osservatorio_cotral_scoperto || stato.flags.osservatorio_boss_finale_vista) return;
      const trigger = eventiMappa.find(ev => ev.tipo === 'trigger_boss_finale_osservatorio');
      if (!trigger) return;
      const dentro = (trigger.w > 0 && trigger.h > 0)
        ? (posTile.tx >= trigger.tx0 && posTile.tx <= trigger.tx1 && posTile.ty >= trigger.ty0 && posTile.ty <= trigger.ty1)
        : (posTile.tx === trigger.tx && posTile.ty === trigger.ty);
      if (!dentro) return;
      this._cutsceneBossFinaleOsservatorio();
    }

    async _cutsceneBossFinaleOsservatorio() {
      if (!stato.flags) stato.flags = {};
      // Subito: non deve poter ripartire, e supera anche la vecchia battuta
      // a distanza (_checkOsservatorioBossTrigger) se non fosse già scattata.
      stato.flags.osservatorio_boss_finale_vista = true;
      stato.flags.osservatorio_boss_cutscene_vista = true;
      bloccaMovimento();
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      // Ri-asserisce l'override "Camilla come follower" per sicurezza — se
      // per qualunque motivo si fosse perso prima di arrivare qui, non deve
      // ripiombare sul tuo primo Pokémon proprio nella scena più importante
      // (segnalato da Luca, sess. 18 set 2026).
      await this._impostaFollowerAlleato('trainer_LEADER_Camilla');

      const boss = npcStato.find(s => s.id === 'cotral_boss_osservatorio');
      if (!boss) { sbloccaMovimento(); return; }

      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Tom', [
          'Siamo così vicini. Un altro test, uno solo, e avremo il pieno controllo del meteo.',
          'E chi controlla il meteo... controlla tutto il resto.',
          'Abbiamo già catturato gli esemplari che ci servivano. Restano solo i test giusti da fare, e questo è l\'ultimo.',
        ]);
        await mostraDialogo('Tom', ['Avvia il test.']);
        await mostraDialogo('Ricercatore', ['Sì, capo. Procedo subito.']);
      }

      await new Promise(r => setTimeout(r, 1000));
      // La macchina/tubo è disegnata molti tile più a nord del punto dove sei
      // fermo (trigger a valle, per lasciare spazio alla scena) — senza
      // spostare la camera lì, l'animazione avviene fuori schermo e non si
      // vede MAI (bug segnalato da Luca, sess. 18 set 2026: "la fase grafica
      // del test non l'hai implementata" — era implementata, solo invisibile).
      await this._cutscenaCamera({ tx: 11, ty: 3, durata: 700 });
      await this._animazioneAttivazioneTuboOsservatorio();
      await this._eseguiPassoCutscena({ tipo: 'camera_reset' });
      await new Promise(r => setTimeout(r, 400));   // tempo alla camera di tornare sul giocatore

      // Il Comandante si accorge di te, si gira e ride.
      boss.dir = 'sud';
      if (boss.sprite) this._setNpcFrame(boss.sprite, 'sud', false);
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Tom', [
          'Tu chi... aspetta. Ti riconosco. Sei quello che è venuto a rompere le uova nel paniere anche a Rocca di Papa, vero?',
          'Il nostro rifugio là sotto, il luogotenente, tutto quanto. Notizie di questo tipo viaggiano in fretta, anche tra un\'organizzazione e l\'altra.',
          'Ma questa volta è diverso. Lì eravamo solo agli inizi. Qui abbiamo finito.',
          'L\'esperimento è già in corso: ci siamo clonati. Questo ci rende inarrestabili!',
          'Vieni pure, fatti sotto! Ho appena acquisito il controllo dei Pokémon necessari: non potrai battermi.',
        ]);
      }

      // Il giocatore si gira verso Camilla (dietro di sé: il follower sta
      // sempre nella casella opposta alla direzione in cui si guarda).
      const dirVersoCamilla = (facciata === 'up') ? 'down' : (facciata === 'down') ? 'up'
        : (facciata === 'left') ? 'right' : 'left';
      facciata = dirVersoCamilla;
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      const dirCamillaVersoPlayer = this._direzioneTraCaselle(followerPos.tx, followerPos.ty, posTile.tx, posTile.ty);
      if (followerSprite) this._setNpcFrame(followerSprite, dirCamillaVersoPlayer, false);

      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Camilla', [
          `${this._nomeGiocatore()}, non è saggio affrontarlo insieme. Andiamo uno alla volta: non sappiamo di cosa è capace.`,
        ]);
      }

      // Camilla si avvicina al boss, breve schermata nera (tenuta un po' più
      // lunga apposta, richiesta esplicita di Luca), poi si fa da parte (un
      // passo a sinistra rispetto a lui) e si volta verso di te. Da qui in
      // poi combatti DA SOLO: si stacca da te come follower (torna a
      // mostrarsi il tuo Pokémon in squadra, come prima che lei si unisse) —
      // non ti segue più dentro la lotta (richiesta esplicita di Luca,
      // sess. 18 set 2026: "Camilla si deve staccare da me dopo che ha
      // provato a sfidare il boss").
      await this._camminaFollowerVerso(boss.tx, boss.ty + 1, 12);
      await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 500 });
      const latoTx = boss.tx - 1, latoTy = boss.ty + 1;
      if (followerSprite) {
        followerSprite.setPosition(latoTx * tileSize + tileSize / 2, (latoTy + 1) * tileSize);
      }
      followerPos = { tx: latoTx, ty: latoTy, dir: 'est' };
      const dirCamilla2 = this._direzioneTraCaselle(latoTx, latoTy, posTile.tx, posTile.ty);
      if (followerSprite) this._setNpcFrame(followerSprite, dirCamilla2, false);
      // Fix 6 ott 2026 (segnalato da Luca, corretto due volte): NON si
      // nasconde e NON torna a essere il Pokémon — resta VISIBILE come
      // Camilla, ferma lì accanto al boss, per tutto il resto della scena
      // (1v1, apparizione di Maso compresa). Basta NON toccare
      // followerAlleatoTexKey: resta 'trainer_LEADER_Camilla' da prima,
      // quindi _aggiornaFollowerSpecie() continua a mostrare lei anche
      // quando sbloccaMovimento() la richiama — il giocatore comunque non
      // si muove (bloccaMovimento attivo), quindi lei non la segue più.
      await new Promise(r => setTimeout(r, 1000));   // schermata nera 1s più lunga
      await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 500 });

      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Camilla', [
          `Non ce l'ho fatta. È il tuo turno. In bocca al lupo, ${this._nomeGiocatore()}.`,
        ]);
      }

      // Il giocatore si volta verso il boss (nord) prima che si avvicini —
      // fix 6 ott 2026 (segnalato da Luca): restava rivolto verso Camilla/sud.
      facciata = 'up';
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);

      // Il boss ti si avvicina.
      await this._camminaVersoGiocatore(boss, 10);
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Tom', [
          'È inutile. Anche tu non riuscirai in questa impresa folle.',
        ]);
      }

      const esito = await this._battagliaSingola(DATI_TRAINER['cotral_boss_osservatorio']);
      // NIENTE reset dell'override qui: da quando si è fatta da parte,
      // Camilla resta staccata come follower per il resto della scena
      // (richiesta esplicita di Luca) — combatti da solo, vinci o perdi.
      // Fix 6 ott 2026 (seconda correzione): NON si nasconde più, resta
      // visibile accanto al boss — vedi commento più sopra, dove si fa
      // da parte, stessa logica (non toccare followerAlleatoTexKey).

      if (esito === 'vittoria') {
        const premio = DATI_TRAINER['cotral_boss_osservatorio'].premio || 0;
        if (premio > 0) {
          stato.soldi = (stato.soldi || 0) + premio;
        }
        if (typeof mostraDialogo === 'function') {
          await mostraDialogo('Tom', [
            'Non... non è possibile. Avevo programmato tutto, ogni singola variabile, ogni singolo dettaglio.',
            'Come diavolo è possibile che un allenatore qualunque mandi all\'aria anni di lavoro in un pomeriggio?',
          ]);
        }
        if (premio > 0 && typeof mostraToast === 'function') {
          mostraToast(`Hai ricevuto ₽${premio} per la vittoria!`, 3200);
        }
        stato.flags.osservatorio_boss_finale_sconfitto = true;

        // Maso compare (sess. 6 ott 2026): materializza il suo oggetto
        // Tiled (condizione: maso_osservatorio_attivo) con una breve
        // dissolvenza, così Tom può "vederlo" per il saluto.
        stato.flags.maso_osservatorio_attivo = true;
        await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 400 });
        await this._rigeneraNpc();
        await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 400 });

        // Tom saluta Maso (senza girarsi ancora — resta rivolto verso il
        // giocatore come dopo la lotta). Fix 6 ott 2026, segnalato da Luca:
        // prima Tom si girava subito a ovest, sbagliato.
        if (typeof mostraDialogo === 'function') {
          await mostraDialogo('Tom', [
            'Ciao Maso, benvenuto! Sai già che fare, ci vediamo più tardi!',
          ]);
        }

        // Maso cammina 10 celle a est e 2 a sud, poi parla.
        const maso = npcStato.find(s => s.id === 'maso_cotral_osservatorio_2f');
        if (maso) {
          await this._camminaNpcA(maso, maso.homeTx + 10, maso.homeTy + 2, 14);
          if (typeof mostraDialogo === 'function') {
            await mostraDialogo('Maso', [
              'Eccomi qui, pronto e operativo, non ci fermerete mai!',
            ]);
          }
        }

        // Ora Tom E Maso si girano ENTRAMBI verso sud, Tom dice la battuta
        // finale ("Filiamo, ragazzi" — SPOSTATA qui, fix 6 ott 2026: prima
        // veniva detta subito dopo la sconfitta, troppo presto secondo
        // Luca), poi spariscono INSIEME con un'unica dissolvenza (prima
        // erano due dissolvenze separate, una per Tom e una per Maso).
        boss.dir = 'sud';
        if (boss.sprite) this._setNpcFrame(boss.sprite, 'sud', false);
        if (maso) {
          maso.dir = 'sud';
          if (maso.sprite) this._setNpcFrame(maso.sprite, 'sud', false);
        }
        if (typeof mostraDialogo === 'function') {
          await mostraDialogo('Tom', [
            'Filiamo, ragazzi. Ora chi lo sente, il Capo... sarà furioso.',
          ]);
        }
        await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 500 });
        stato.flags.osservatorio_boss_area_attiva = false;   // Tom e scagnozzi spariscono per sempre
        stato.flags.maso_osservatorio_attivo = false;        // Maso sparisce con loro
        await this._rigeneraNpc();
        await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 500 });

        // Camilla si mette davanti al giocatore (la cella che hai di fronte
        // mentre guardi) e lancia l'appello a diventare Campione.
        const OFFSET_FACCIATA = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
        const off = OFFSET_FACCIATA[facciata] || [0, 1];
        await this._camminaFollowerVerso(posTile.tx + off[0], posTile.ty + off[1], 14);
        if (followerSprite) {
          const dirVersoPlayer = this._direzioneTraCaselle(followerPos.tx, followerPos.ty, posTile.tx, posTile.ty);
          this._setNpcFrame(followerSprite, dirVersoPlayer, false);
        }
        if (typeof mostraDialogo === 'function') {
          await mostraDialogo('Camilla', [
            'Questa è una tragedia. Va fermato subito.',
            `Ma se vai in giro a dirlo così come stanno le cose, ${this._nomeGiocatore()}, ti rinchiudono e buttano la chiave.`,
            'Devi diventare Campione: solo allora tutti saranno costretti ad ascoltarti.',
          ]);
        }
        await this._impostaFollowerAlleato('trainer_LEADER_Camilla');   // torna a seguirti come prima

        // Camilla si congeda (aggiunto 6 ott 2026, segnalato da Luca: prima
        // mancava del tutto — lei restava come follower per sempre, invece
        // deve tornare alla sua palestra di Genzano e staccarsi davvero).
        if (typeof mostraDialogo === 'function') {
          await mostraDialogo('Camilla', [
            'Ora torno alla mia palestra: qualcuno deve pur tenere d\'occhio Genzano.',
            'Chiamami se ti serve aiuto, va bene?',
          ]);
        }
        await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 500 });
        await this._impostaFollowerAlleato();   // si stacca per davvero: torna il Pokémon in squadra
        await this._rigeneraNpc();
        await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 500 });
        if (typeof salvaPartita === 'function') salvaPartita();
        sbloccaMovimento();
        return;
      }

      // Sconfitta/fuga: si può ritentare (non tocchiamo i flag "vista").
      stato.flags.osservatorio_boss_finale_vista = false;
      sbloccaMovimento();
      if (typeof salvaPartita === 'function') salvaPartita();
    }

    // Battaglia finale con Maso (Percorso Monte Po 3, sess. 6 ott 2026):
    // sfidabile solo dopo aver battuto il Grunt gate (quindi già post-Lega).
    // Trigger rettangolare "trigger_maso_montepo3" (placeholder, Luca lo
    // riposiziona in Tiled) vicino agli alberi a nord del gate.
    _checkMasoMontepo3Trigger() {
      if (mappaCorrente !== 'percorso_montepo_1') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato || trainerSpotting) return;
      if (!stato.flags) stato.flags = {};
      if (!stato.flags.grunt_gate_montepo3_sconfitto || stato.flags.maso_montepo3_vista) return;
      const trigger = eventiMappa.find(ev => ev.tipo === 'trigger_maso_montepo3');
      if (!trigger) return;
      const dentro = (trigger.w > 0 && trigger.h > 0)
        ? (posTile.tx >= trigger.tx0 && posTile.tx <= trigger.tx1 && posTile.ty >= trigger.ty0 && posTile.ty <= trigger.ty1)
        : (posTile.tx === trigger.tx && posTile.ty === trigger.ty);
      if (!dentro) return;
      this._cutsceneMasoMontepo3();
    }

    // Crea/distrugge a mano lo sprite di Zapdos per la cutscene (niente
    // PokéAPI/condizione a runtime, troppo lento/fragile per un cameo che
    // deve apparire ISTANTANEAMENTE): usa lo stesso foglio follower già
    // presente in sprites/follower/ZAPDOS.png (lo stesso delle altre
    // specie "ambientali"), posizionato sulla casella dell'oggetto Tiled
    // "zapdos_montepo3_preview" (letta da eventiMappa, già in coordinate
    // di cluster — niente calcoli a mano).
    async _mostraZapdosPreviewMontepo3() {
      if (this._zapdosPreviewSprite) return;
      const texKey = await this._caricaTexFollower('Zapdos');
      if (!texKey) return;
      const evZap = eventiMappa.find(e => e.id === 'zapdos_montepo3_preview');
      const maso = npcStato.find(s => s.id === 'maso_montepo3_finale');
      const tx = evZap ? evZap.tx : (maso ? maso.homeTx : posTile.tx);
      const ty = evZap ? evZap.ty : (maso ? maso.homeTy - 2 : posTile.ty - 2);
      const px = tx * tileSize + tileSize / 2;
      const py = (ty + 1) * tileSize;
      const spr = this.add.sprite(px, py, texKey, 1).setOrigin(0.5, 1).setDepth(20);
      const frameW = this.textures.get(texKey).get(0).width || 64;
      spr.setScale((tileSize * 1.4) / frameW);
      this._zapdosPreviewSprite = spr;
      npcSprites.push(spr);
    }

    _nascondiZapdosPreviewMontepo3() {
      if (!this._zapdosPreviewSprite) return;
      try { this._zapdosPreviewSprite.destroy(); } catch (_) {}
      const i = npcSprites.indexOf(this._zapdosPreviewSprite);
      if (i >= 0) npcSprites.splice(i, 1);
      this._zapdosPreviewSprite = null;
    }

    async _cutsceneMasoMontepo3() {
      if (!stato.flags) stato.flags = {};
      stato.flags.maso_montepo3_vista = true;
      bloccaMovimento();

      // Zapdos si vede mentre il Grunt lo tiene bloccato (richiesta esplicita
      // di Luca): appare un istante prima della cattura, poi sparisce con la
      // schermata nera. I Grunt già piazzati lì vicino (grunt_montepo1_1/2/3)
      // si girano verso nord, cioè verso di lui, per "venderlo" visivamente
      // come se lo stessero tenendo bloccato.
      await this._mostraZapdosPreviewMontepo3();
      ['grunt_montepo1_1', 'grunt_montepo1_2', 'grunt_montepo1_3'].forEach((gid) => {
        const g = npcStato.find(s => s.id === gid);
        if (g) {
          g.dir = 'nord';
          if (g.sprite) this._setNpcFrame(g.sprite, 'nord', false);
        }
      });

      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Grunt CoTrAL', [
          'Tienilo fermo, non lasciarlo scappare!',
        ]);
        await mostraDialogo('', ['Zapdos lancia grida furiose, scoccando scariche in ogni direzione!']);
      }
      await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 500 });
      this._nascondiZapdosPreviewMontepo3();   // catturato: sparisce
      await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 500 });

      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Maso', [
          'Ah, sì! Eccolo qui... finalmente l\'abbiamo catturato!',
        ]);
      }

      // Si accorgono di te: Maso si gira verso sud e ti viene incontro,
      // fermandosi davanti a te (stessa tecnica già usata per il suo arrivo
      // all'Osservatorio: _camminaNpcA con offset fisso dalla sua casella di
      // partenza, non un vero pathfinding verso il giocatore).
      const maso = npcStato.find(s => s.id === 'maso_montepo3_finale');
      if (maso) {
        maso.dir = 'sud';
        if (maso.sprite) this._setNpcFrame(maso.sprite, 'sud', false);
        await this._camminaNpcA(maso, maso.homeTx, maso.homeTy + 2, 14);
        const dir = this._direzioneTraCaselle(maso.tx, maso.ty, posTile.tx, posTile.ty);
        maso.dir = dir;
        if (maso.sprite) this._setNpcFrame(maso.sprite, dir, false);
      }

      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Maso', [
          'Oh, ma guarda chi si vede. Pensavi davvero di poterci fermare?',
          'Ormai abbiamo quello che volevamo: non hai più alcuna speranza di cambiare le cose.',
          'Ma visto che insisti tanto... facciamolo a modo tuo. Vediamo quanto sei {bravo|brava} davvero!',
        ]);
      }

      sbloccaMovimento();

      // Scorciatoia di TEST (console: stato.flags.debug_skip_lotta_maso =
      // true, PRIMA di entrare nel trigger): salta la lotta vera e passa
      // dritto all'epilogo di vittoria. Utile in Modalità Test, dove la
      // squadra di Maso è clonata dalla tua (tutti al livello 100) ed è
      // una lotta lunghissima da rigiocare solo per controllare la cutscene.
      if (typeof stato !== 'undefined' && stato.flags && stato.flags.debug_skip_lotta_maso) {
        // Senza questo, Maso non spariva MAI con la scorciatoia di test: la
        // sua sparizione dipende da trainerBattuti (lo stesso Set che una
        // lotta vera riempie dentro _applicaEsitoTrainer), che qui non viene
        // mai toccato perché si salta la lotta — bug reale, non solo cache.
        trainerBattuti.add('maso_montepo3_finale');
        if (!stato.allenatoriBattuti) stato.allenatoriBattuti = [];
        if (!stato.allenatoriBattuti.includes('maso_montepo3_finale')) stato.allenatoriBattuti.push('maso_montepo3_finale');
        this._epilogoMasoMontepo3();
        return;
      }

      if (typeof DATI_TRAINER !== 'undefined' && typeof costruisciSquadraMaso === 'function') {
        DATI_TRAINER['maso_montepo3_finale'].squadra = costruisciSquadraMaso();
      }
      const datiMaso = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER['maso_montepo3_finale'] : null;
      if (datiMaso) this._avviaLottaTrainer('maso_montepo3_finale', datiMaso, maso ? maso.ev : {});
    }

    // Epilogo dopo la vittoria su Maso (Percorso Monte Po 3): battuta di
    // sconfitta sarcastica, schermata nera di 1 secondo (richiesta esplicita
    // di Luca, sess. successiva — prima era mezzo secondo) e sparisce per
    // sempre insieme a TUTTO quello che restava di CoTrAL su questa mappa:
    // Maso stesso (flag "_sconfitto", stesso meccanismo "speciale" degli
    // altri trainer di storia), i Grunt di scorta (grunt_montepo1_1/2/3,
    // gate su questo stesso flag), il Grunt del cancello più a sud
    // (grunt_gate_montepo3, condizione composta "legaCompletata+!...") e lo
    // Zapdos catturato: se ne vanno CON LUI, niente da catturare qui — non
    // c'è più nessuno ad aspettarti quando torni.
    async _epilogoMasoMontepo3() {
      if (!stato.flags) stato.flags = {};
      bloccaMovimento();
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Maso', [
          'Tze... non ce l\'avrei mai fatta a batterti in condizioni normali, lo sai?',
          'Che culo che hai avuto. Ma tanto ormai abbiamo quello che volevamo lo stesso.',
        ]);
      }
      await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 1000 });
      stato.flags.maso_montepo3_sconfitto = true;
      this._nascondiZapdosPreviewMontepo3();   // difensivo: a questo punto è già sparito prima della lotta
      await this._rigeneraNpc();
      await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 1000 });
      sbloccaMovimento();
      if (typeof salvaPartita === 'function') salvaPartita();
    }

    // Grunt CoTrAL dell'Osservatorio (sess. 15 set 2026, RIDISEGNATO dopo il
    // primo giro — "coppie in scatola" bocciate da Luca): ognuno è SOLO,
    // libero di girare per il piano (movimento:'random' sull'oggetto Tiled),
    // con una squadra da 4-6 Pokémon per reggere da solo un 2 CONTRO 1 (tu +
    // Camilla alleata). Il trigger è semplicemente la prossimità/adiacenza
    // al singolo NPC (come il vecchio "trigger_lotta_prossimita" a raggio,
    // ma per QUALSIASI grunt attivo trovato su npcStato — si muovono, non ha
    // senso più un rettangolo fisso in Tiled).
    // Luogotenente e Boss restano fermi ("ci devo parlare io", richiesta
    // esplicita di Luca): niente trigger automatico per loro, solo [A] —
    // vedi azione:'interagisciLuogotenenteOsservatorio' in dati/npc.js.
    _idCotralFermi() {
      return ['cotral_osservatorio_luogotenente', 'cotral_boss_osservatorio'];
    }

    _checkOsservatorioGruntTrigger() {
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato || trainerSpotting) return;
      if (!stato.flags || !stato.flags.osservatorio_camilla_alleata) return;
      for (const st of npcStato) {
        if (st.tipo !== 'npc') continue;
        if (this._idCotralFermi().includes(st.id)) continue;   // solo [A], non un'imboscata automatica
        if (!stato.flags['grunt_attivo_' + st.id]) continue;
        // Già sconfitto: resta sulla mappa (richiesta esplicita di Luca, sess.
        // 17 set 2026 — "non voglio che spariscano dopo che li ho sconfitti,
        // ti dirò io quando farli sparire"), ma non riattacca più.
        if (stato.flags['grunt_sconfitto_' + st.id]) continue;
        if (Math.max(Math.abs(posTile.tx - st.tx), Math.abs(posTile.ty - st.ty)) > 1) continue;
        const dati = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[st.id] : null;
        if (!dati) continue;
        this._avviaCotralSoloConCamilla(st, st.id, dati);
        return;
      }
    }

    // 2 CONTRO 1: tu + Camilla alleata VS un solo grunt (Battle.avviaDoppia
    // ora tollera opzioni.allenatori con un solo elemento, sess. 15 set 2026).
    // Chiamabile sia dal trigger automatico (grunt liberi) sia da [A] diretto
    // (Luogotenente/Boss, fermi — vedi interagisciLuogotenenteOsservatorio).
    async _avviaCotralSoloConCamilla(st, id, dati, viaInterazione) {
      if (trainerSpotting) return;
      trainerSpotting = true;
      // Stesso fix 28 ott 2026 di _trainerSpotta (vedi commento lì): reset
      // sempre garantito anche su eccezione a metà avvicinamento/dialogo.
      try {
        bloccaMovimento();
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
        this._musicaAvvistamento(dati, st.ev);
        if (!viaInterazione) await this._mostraEsclamazione(st);
        const dirVersoPlayer = this._direzioneTraCaselle(st.tx, st.ty, posTile.tx, posTile.ty);
        st.dir = dirVersoPlayer;
        if (st.sprite) this._setNpcFrame(st.sprite, dirVersoPlayer, false);
        // Battuta prima della lotta (richiesta esplicita: "voglio dialogo"),
        // come un allenatore normale — dati.dialogo_prima esiste già per
        // tutti questi allenatori.
        if (dati.dialogo_prima && typeof mostraDialogo === 'function') {
          await mostraDialogo(dati.nome || 'Addetto CoTrAL', [dati.dialogo_prima]);
        }
      } finally {
        trainerSpotting = false;
      }

      // NIENTE dialogoSconfitta qui: la battuta finale e la consegna della
      // chiave (Luogotenente) vanno mostrate DOPO, a schermo di battaglia
      // già chiuso — non sovrapposte alla schermata di lotta (richiesta
      // esplicita di Luca, punto 5).
      // Sess. 14 ott 2026 (richiesta esplicita di Luca): l'alleato deve
      // avere SEMPRE almeno 3 Pokémon da far lottare, non 2 — rischiava di
      // restarti a combattere da solo troppo presto in una doppia lunga.
      const alleatoCamilla = { nome: 'Camilla', squadra: [ { id: 59, livello: 58 }, { id: 38, livello: 57 }, { id: 157, livello: 57 } ] };
      const esito = await this._battagliaDoppiaAlleato(alleatoCamilla, [
        { nome: dati.nome, ...aspettoLotta(dati), squadra: dati.squadra, premioSoldi: dati.premio || 0 },
      ]);
      if (esito === 'vittoria') {
        if (!stato.flags) stato.flags = {};
        // NON tocchiamo più grunt_attivo_<id> qui: da richiesta esplicita di
        // Luca (sess. 17 set 2026) il grunt/Luogotenente sconfitto NON deve
        // sparire dall'edificio subito — resta visibile, semplicemente non
        // riattacca più (vedi il check su grunt_sconfitto_<id> nel trigger
        // automatico e in interagisciLuogotenenteOsservatorio). Sarà Luca a
        // dire quando (e con quale meccanica) farli sparire per davvero.
        stato.flags['grunt_sconfitto_' + id] = true;
        if (typeof salvaPartita === 'function') salvaPartita();
        sbloccaMovimento();
        // Battuta di commiato + Chiave Segreta: DOPO sbloccaMovimento, a
        // schermo di mappa (non di battaglia) — punto 5.
        if (dati.dialogo_dopo && typeof mostraDialogo === 'function') {
          await mostraDialogo(dati.nome || 'Addetto CoTrAL', [dati.dialogo_dopo]);
        }
        if (id === 'cotral_osservatorio_luogotenente') {
          if (!stato.inventario) stato.inventario = { chiave: {} };
          if (!stato.inventario.chiave) stato.inventario.chiave = {};
          stato.inventario.chiave['chiave_segreta_cotral'] = true;
          if (typeof mostraToast === 'function') {
            mostraToast('🗝️ Hai ottenuto la Chiave Segreta!', 3200);
          }
          if (typeof salvaPartita === 'function') salvaPartita();
        }
        return;
      }
      sbloccaMovimento();
    }

    // Luogotenente/boss dell'Osservatorio: fermi immobili, si combatte solo
    // interagendo (azione NPC interagisciLuogotenenteOsservatorio in app.js),
    // niente trigger di vicinanza (punto 8, sess. 16 set 2026).
    _avviaLottaOsservatorioSingolaDaId(id) {
      const st = npcStato.find(s => s.id === id);
      if (!st) return;
      const dati = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[id] : null;
      if (!dati) return;
      return this._avviaCotralSoloConCamilla(st, id, dati, true);
    }

    // Elenco dei grunt CoTrAL dell'Osservatorio: id = chiave del flag
    // sintetico 'grunt_attivo_<id>' (vedi _checkOsservatorioGruntTrigger).
    // Usato per accenderli TUTTI insieme nel momento della rivelazione
    // (_cutsceneOsservatorioConfronto).
    _coppieGruntOsservatorio() {
      return [
        'cotral_osservatorio_1f_a', 'cotral_osservatorio_1f_b', 'cotral_osservatorio_1f_c',
        'cotral_osservatorio_2f_a', 'cotral_osservatorio_2f_b',
        'cotral_osservatorio_3f_a', 'cotral_osservatorio_luogotenente',
      ];
    }

    // Genzano, subito fuori dalla palestra (sess. 15 set 2026): appena
    // ottenuta l'8ª medaglia, Camilla ti raggiunge fuori e ti invita
    // all'Osservatorio di Monte Porzio ("nota cambiamenti climatici strani").
    // Controllata ogni passo su Genzano, una tantum
    // (stato.flags.camilla_invito_vista). L'NPC 'camilla_uscita_genzano' è
    // piazzato vicino alla porta della palestra, gated su questo stesso flag
    // (sparisce per sempre dopo, non se ne parla più a Genzano).
    _checkCamillaInvitoTrigger() {
      if (mappaCorrente !== 'genzano') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato) return;
      if (!stato.flags) stato.flags = {};
      if (stato.flags.camilla_invito_vista) return;
      if (!stato.medaglie || !stato.medaglie.includes('genzano')) return;
      // Rettangolo piazzato da Luca in Tiled (subito fuori dalla porta della
      // palestra): attraversarlo fa scattare la cutscene, non serve essere
      // vicini a un NPC specifico.
      const trigger = eventiMappa.find(ev => ev.tipo === 'trigger_camilla_invito');
      if (!trigger) return;
      const dentro = (trigger.w > 0 && trigger.h > 0)
        ? (posTile.tx >= trigger.tx0 && posTile.tx <= trigger.tx1 && posTile.ty >= trigger.ty0 && posTile.ty <= trigger.ty1)
        : (posTile.tx === trigger.tx && posTile.ty === trigger.ty);
      if (!dentro) return;
      const camilla = npcStato.find(s => s.id === 'camilla_uscita_genzano');
      if (camilla) this._cutsceneCamillaInvito(camilla);
    }

    async _cutsceneCamillaInvito(camilla) {
      if (!stato.flags) stato.flags = {};
      stato.flags.camilla_invito_vista = true;   // subito: non deve ritriggerare
      // Da qui in poi Camilla + i 2 grunt esterni possono comparire fuori
      // dall'Osservatorio (vedi condizione sugli oggetti Tiled 35/37/39):
      // prima di questa scena non devono essere visibili anche se qualcuno
      // arriva lì per altre strade — bug segnalato da Luca, sess. 17 set 2026.
      stato.flags.osservatorio_confronto_attivo = true;
      bloccaMovimento();
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      // Camilla NON è già ferma lì ad aspettarti (richiesta esplicita di
      // Luca): compare alla porta della palestra ed esce camminando verso
      // di te, esattamente come lo scienziato alla Grotta del Vulcano.
      await this._camminaVersoGiocatore(camilla, 20);
      const dirVersoPlayer = this._direzioneTraCaselle(camilla.tx, camilla.ty, posTile.tx, posTile.ty);
      camilla.dir = dirVersoPlayer;
      if (camilla.sprite) this._setNpcFrame(camilla.sprite, dirVersoPlayer, false);
      // Il giocatore si volta verso nord (l'entrata della palestra, da dove
      // arriva Camilla) — altrimenti sembra che lei parli alle sue spalle,
      // qualunque fosse la direzione in cui stava camminando prima del
      // trigger (segnalato da Luca).
      facciata = 'up';
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Camilla', [
          'Aspetta! Volevo parlarti, ora che la sfida tra noi è finita.',
          'Da un po\' di tempo noto dei cambiamenti climatici strani, troppo repentini per essere naturali.',
          'So che all\'Osservatorio di Monte Porzio studiano proprio il clima. Volevo andarci a chiedere spiegazioni.',
          'Potrebbe essere interessante anche per te. Ci vediamo lì, se vuoi.',
        ]);
      }
      await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 500 });
      stato.flags.camilla_pronta_uscita = false;   // altrimenti resterebbe visibile per sempre
      await this._rigeneraNpc();   // Camilla sparisce da qui per sempre (condizione ora falsa)
      await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 500 });
      if (typeof salvaPartita === 'function') salvaPartita();
      sbloccaMovimento();
    }

    // Osservatorio, fuori dall'ingresso (sess. 15 set 2026): trovi Camilla
    // che discute con 2 grunt CoTrAL che non la vogliono far entrare. Ti
    // chiede di combattere con lei — battaglia in doppia con Camilla
    // alleata (prima volta che la usiamo per LEI, stessa tecnica di Baso al
    // Rifugio CoTrAL Rocca). Vinta: si rivela tutto il CoTrAL dell'Osservatorio
    // (ogni ricercatore sui 3 piani "diventa" un grunt, la receptionist del
    // 1F sparisce e basta), Camilla resta al tuo fianco come alleata per
    // tutto il dungeon (segue come un Pokémon — vedi _impostaFollowerAlleato).
    _checkOsservatorioConfrontoTrigger() {
      // BUG VERO (trovato sess. 17 set 2026): questo controllo era
      // `mappaCorrente !== 'osservatorio'`, ma dentro il cluster 'montepo' i
      // bounding box di monteporzio (tx 0-54) e osservatorio (tx 22-112) si
      // SOVRAPPONGONO, e _mappaSottoGiocatore() (primo box che contiene la
      // casella, in ordine di dichiarazione) restituisce SEMPRE 'monteporzio'
      // in quella zona di sovrapposizione — che è esattamente dove sta il
      // trigger del confronto. Risultato: mappaCorrente non diventava MAI
      // 'osservatorio' lì, e il trigger restava sordo per sempre, anche con
      // Camilla e i grunt visibili (il loro rendering non passa da
      // mappaCorrente, solo questo controllo lo faceva). Il resto della
      // funzione è già scoping-sufficiente (rettangolo preciso), quindi basta
      // il cluster giusto, non serve più l'uguaglianza esatta su mappaCorrente.
      if (mappaCorrente !== 'osservatorio' && clusterAttivo !== 'montepo') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato || trainerSpotting) return;
      if (!stato.flags) stato.flags = {};
      // Auto-sincronizza osservatorio_confronto_attivo da camilla_invito_vista:
      // serve per i salvataggi già esistenti PRIMA che questo flag esistesse
      // (avevano solo camilla_invito_vista=true, mai passato da qui) — senza
      // questo self-heal il trigger restava sordo per sempre su quei
      // salvataggi anche se Camilla/i grunt erano già visibili sulla mappa
      // (bug segnalato da Luca, sess. 17 set 2026).
      if (stato.flags.camilla_invito_vista && !stato.flags.osservatorio_confronto_vista) {
        stato.flags.osservatorio_confronto_attivo = true;
      }
      if (!stato.flags.osservatorio_confronto_attivo || stato.flags.osservatorio_confronto_vista) return;
      // Rettangolo piazzato da Luca in Tiled (object 41): attraversarlo fa
      // scattare la cutscene, stesso schema del trigger di Genzano.
      const trigger = eventiMappa.find(ev => ev.tipo === 'trigger_confronto_osservatorio');
      if (!trigger) return;
      const dentro = (trigger.w > 0 && trigger.h > 0)
        ? (posTile.tx >= trigger.tx0 && posTile.tx <= trigger.tx1 && posTile.ty >= trigger.ty0 && posTile.ty <= trigger.ty1)
        : (posTile.tx === trigger.tx && posTile.ty === trigger.ty);
      if (!dentro) return;
      const camilla = npcStato.find(s => s.id === 'camilla_confronto_osservatorio');
      if (camilla) this._cutsceneOsservatorioConfronto(camilla);
    }

    async _cutsceneOsservatorioConfronto(camilla) {
      if (!stato.flags) stato.flags = {};
      stato.flags.osservatorio_confronto_vista = true;
      stato.flags.osservatorio_confronto_attivo = false;
      bloccaMovimento();
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);

      const grunt1 = npcStato.find(s => s.id === 'cotral_osservatorio_grunt_ext_1');
      const grunt2 = npcStato.find(s => s.id === 'cotral_osservatorio_grunt_ext_2');
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Camilla', ['Fatemi passare! Devo solo parlare con i ricercatori, non capisco perché mi blocchiate la strada.']);
        await mostraDialogo('Addetto CoTrAL', ['Nessuno entra senza autorizzazione. Ordini dall\'alto, Capopalestra o no.']);
        await mostraDialogo('Camilla', ['Questa storia puzza sempre di più. Non mi piace per niente.']);
      }
      const dirVersoPlayer = this._direzioneTraCaselle(camilla.tx, camilla.ty, posTile.tx, posTile.ty);
      camilla.dir = dirVersoPlayer;
      if (camilla.sprite) this._setNpcFrame(camilla.sprite, dirVersoPlayer, false);
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Camilla', ['Mi dai una mano? Non mi va di affrontarli da sola, e la situazione non mi convince affatto.']);
      }

      // Sess. 14 ott 2026 (richiesta esplicita di Luca): l'alleato deve
      // avere SEMPRE almeno 3 Pokémon da far lottare, non 2 — rischiava di
      // restarti a combattere da solo troppo presto in una doppia lunga.
      const alleatoCamilla = { nome: 'Camilla', squadra: [ { id: 59, livello: 58 }, { id: 38, livello: 57 }, { id: 157, livello: 57 } ] };
      let esito = 'vittoria';
      if (grunt1 && grunt2) {
        // Niente dialogoSconfitta qui (punto 5, stesso motivo del
        // Luogotenente): il seguito narrativo lo mostra già il codice qui
        // sotto, a schermo di battaglia chiuso.
        esito = await this._battagliaDoppiaAlleato(alleatoCamilla, [
          { nome: DATI_TRAINER['cotral_osservatorio_grunt_ext_1'].nome, ...aspettoLotta(DATI_TRAINER['cotral_osservatorio_grunt_ext_1']), squadra: DATI_TRAINER['cotral_osservatorio_grunt_ext_1'].squadra,
            premioSoldi: DATI_TRAINER['cotral_osservatorio_grunt_ext_1'].premio || 0 },
          { nome: DATI_TRAINER['cotral_osservatorio_grunt_ext_2'].nome, ...aspettoLotta(DATI_TRAINER['cotral_osservatorio_grunt_ext_2']), squadra: DATI_TRAINER['cotral_osservatorio_grunt_ext_2'].squadra,
            premioSoldi: DATI_TRAINER['cotral_osservatorio_grunt_ext_2'].premio || 0 },
        ]);
      }
      if (esito !== 'vittoria') {
        stato.flags.osservatorio_confronto_vista = false;   // si può ritentare
        stato.flags.osservatorio_confronto_attivo = true;   // Camilla/grunt ricompaiono
        sbloccaMovimento();
        if (typeof salvaPartita === 'function') salvaPartita();
        return;
      }

      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Camilla', [
          'Ecco, questo la dice lunga. Gente di ricerca non si comporta così.',
          'Vengo con te qui dentro: non mi fido a lasciarti andare da solo.',
        ]);
      }

      // Rivelazione: TUTTI i grunt sui 3 piani si "attivano" insieme, la
      // receptionist del 1F sparisce, Camilla diventa alleata permanente
      // (segue come un Pokémon) per tutto il resto del dungeon.
      stato.flags.osservatorio_cotral_scoperto = true;
      stato.flags.osservatorio_camilla_alleata = true;
      for (const id1 of this._coppieGruntOsservatorio()) stato.flags['grunt_attivo_' + id1] = true;

      await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 500 });
      await this._rigeneraNpc();   // grunt esterni spariti, Camilla del confronto sparita (gate ora vero)
      await this._impostaFollowerAlleato('trainer_LEADER_Camilla');
      await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 500 });
      if (typeof salvaPartita === 'function') salvaPartita();
      sbloccaMovimento();
    }

    async _prossimitaSpotta(st, id, dati, evTrigger) {
      if (trainerSpotting) return;
      trainerSpotting = true;
      // Stesso fix 28 ott 2026 di _trainerSpotta (vedi commento lì): reset
      // sempre garantito anche su eccezione a metà avvicinamento.
      try {
        bloccaMovimento();
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
        this._musicaAvvistamento(dati, st.ev);
        await this._mostraEsclamazione(st);
        await this._camminaVersoGiocatore(st, 20);
      } finally {
        trainerSpotting = false;
      }
      // Discorso da cattivo multi-pagina PRIMA della lotta vera (richiesta
      // esplicita di Luca: "allunga un po' i dialoghi") — proprietà
      // cutscene_id su evTrigger, riusa la stessa CUTSCENE[...] dichiarativa
      // di dati/cutscene.js (solo passi 'dialogo', niente lotta dentro: la
      // lotta parte SUBITO dopo, qui sotto).
      const cutsceneIntro = evTrigger.props && evTrigger.props.cutscene_id;
      if (cutsceneIntro) await this._giocaCutscene(cutsceneIntro);
      this._avviaLottaTrainer(id, dati, evTrigger);
    }

    // Lotta in doppia con ALLEATO (novità sess. 12 set 2026, Battle.avviaDoppia
    // opzioni.alleato — un NPC scende in campo con la SUA squadra vera, non i
    // tuoi 2 Pokémon come nella doppia normale): wrappa la chiamata in una
    // Promise che risolve con l'esito ('vittoria'/'sconfitta'/'fuga'/'errore'),
    // così si può usare con await dentro una cutscene come una lotta qualsiasi.
    _battagliaDoppiaAlleato(alleato, allenatoriNemici) {
      return new Promise(resolve => {
        stato.incontroAttivo = true;
        Battle.avviaDoppia({
          allenatori: allenatoriNemici,
          alleato,
          stato,
          onFine: (esito) => {
            stato.incontroAttivo = false;
            resolve(esito);
          },
        });
      });
    }

    // Rifugio CoTrAL di Rocca di Papa — cutscene Baso vs Marcello (specifica
    // dettagliata di Luca, sess. 12 set 2026): scatta camminando sul rettangolo
    // "inizio cutscene" (oggetto Tiled type trigger_baso_cotral). Baso e
    // Marcello si scambiano battute (giocatore fermo, non coinvolto), poi Baso
    // nota il giocatore ("!", si gira verso di lui) e chiede aiuto contro 2
    // grunt "forti" in doppia — Baso scende in campo con la SUA squadra vera
    // (opzioni.alleato di Battle.avviaDoppia, non i tuoi 2 Pokémon). Vinta
    // quella, Marcello lancia la sua sfida finale: doppia contro di lui diviso
    // in due "metà" da 3 Pokémon (stesso allenatore ripetuto due volte, stessa
    // tecnica già usata per Levantino/Giovanni alla Grotta del Vulcano).
    // Sconfitta in una qualsiasi delle due lotte: si torna al giocatore libero,
    // NIENTE flag settato, si può ritentare ricalpestando la linea. Vittoria
    // finale: stato.flags.cotral_rocca_boss_sconfitto = true, che fa sparire
    // Marcello/i grunt/Gianluca dalla stanza (gate condizione, vedi
    // dati/npc.js) — Baso resta, non ha nessun gate.
    _checkBasoCotralTrigger() {
      if (mappaCorrente !== 'nascondiglio_cotral') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || bloccato || trainerSpotting) return;
      if (!stato.flags) stato.flags = {};
      if (stato.flags.cotral_rocca_boss_sconfitto || stato.flags.cotral_rocca_cutscene_vista) return;
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'trigger_baso_cotral') continue;
        const dentro = (ev.w > 0 && ev.h > 0)
          ? (posTile.tx >= ev.tx0 && posTile.tx <= ev.tx1 && posTile.ty >= ev.ty0 && posTile.ty <= ev.ty1)
          : (posTile.tx === ev.tx && posTile.ty === ev.ty);
        if (dentro) { this._cutsceneBasoCotralRocca(); return; }
      }
    }

    async _cutsceneBasoCotralRocca() {
      if (!stato.flags) stato.flags = {};
      // Settato SUBITO (non solo a vittoria): impedisce di ritriggerare mentre
      // la cutscene/lotta è in corso; se si perde, viene rimesso a false così
      // si può ritentare ricalpestando la linea (vedi sotto).
      stato.flags.cotral_rocca_cutscene_vista = true;
      bloccaMovimento();
      // Il giocatore resta FERMO per tutta la cutscene (segnalato da Luca:
      // "il mio giocatore cammina sul posto"): se il trigger scatta A METÀ di
      // un passo, l'ultima animazione "walk" in loop resta appesa per sempre
      // perché bloccaMovimento() blocca l'INPUT ma non tocca l'anim in corso
      // — va rimessa a "idle" esplicitamente, come fa ogni altra cutscene con
      // trainer (vedi _trainerSpotta/_prossimitaSpotta).
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);

      const baso = npcStato.find(s => s.id === 'baso_rocca_cutscene');
      const marcello = npcStato.find(s => s.id === 'cotral_marcello_rocca_npc');

      // 0) Baso e Marcello si guardano negli occhi PRIMA di iniziare a
      //    scambiarsi battute (prima restavano entrambi rivolti a sud, la
      //    direzione di piazzamento in Tiled — segnalato da Luca).
      if (baso && marcello) {
        const dirBasoVersoMarcello = this._direzioneTraCaselle(baso.tx, baso.ty, marcello.tx, marcello.ty);
        const dirMarcelloVersoBaso = this._direzioneTraCaselle(marcello.tx, marcello.ty, baso.tx, baso.ty);
        baso.dir = dirBasoVersoMarcello;
        if (baso.sprite) this._setNpcFrame(baso.sprite, dirBasoVersoMarcello, false);
        marcello.dir = dirMarcelloVersoBaso;
        if (marcello.sprite) this._setNpcFrame(marcello.sprite, dirMarcelloVersoBaso, false);
      }

      // 1) Baso e Marcello si scambiano battute: il giocatore è ancora fermo
      //    sulla linea, non è coinvolto in questa parte.
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Baso', [
          'Fermo dove sei, Marcello! Ti sei permesso di rapire Gianluca sotto i miei occhi, nella mia città!',
          'Io veglio su Rocca di Papa da quando sono diventato Capopalestra: non lascerò che gente come voi la usi come vi pare!',
        ]);
        await mostraDialogo('Marcello', [
          'Baso, Baso... sempre il solito eroe di paese. Non hai la minima idea di cosa stiamo costruendo qui dentro la montagna.',
          'Gianluca ci serve vivo e collaborativo: è l\'unico che sa portare la funivia fin sopra la cima, dove nidifica Articuno.',
          'Ci serve controllare il meteo, capisci? È l\'ultimo tassello del nostro piano, e un leggendario in gabbia fa comodo.',
        ]);
        await mostraDialogo('Baso', [
          'Il meteo non si controlla con un uccello leggendario rinchiuso in una gabbia, Marcello. Si controlla con la testa sulle spalle, che a voi manca del tutto.',
          'Rilascialo subito, o te lo faccio sputare fuori a suon di pugni!',
        ]);
        await mostraDialogo('Marcello', [
          'Sempre le maniere forbite, tu. Fai pure, tanto qui dentro comandiamo noi, non tu.',
        ]);
      }

      // 2) Baso nota il giocatore: "!" sopra la testa, si gira verso di lui
      //    (non si muove dalla sua posizione), parte un dialogo separato.
      if (baso) {
        await this._mostraEsclamazione(baso);
        const dirVersoPlayer = this._direzioneTraCaselle(baso.tx, baso.ty, posTile.tx, posTile.ty);
        baso.dir = dirVersoPlayer;
        if (baso.sprite) this._setNpcFrame(baso.sprite, dirVersoPlayer, false);
        const dirPlayerVersoBaso = this._direzioneTraCaselle(posTile.tx, posTile.ty, baso.tx, baso.ty);
        // Stessa correzione di _cutscenaMuoviPlayer: facciata va in inglese.
        facciata = this._faceAnim(dirPlayerVersoBaso);
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      }
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Baso', [
          'Tu... non mi sembri uno del Team CoTrAL. Sei qui per aiutarmi?',
          'Occupati di questa gente insieme a me! Aiutami a sconfiggere questi nemici!',
        ]);
      }
      // Detto questo, Baso si rivolta di nuovo verso Marcello (torna a
      // guardare il vero nemico, non resta rivolto verso di me).
      if (baso && marcello) {
        const dirBasoVersoMarcello = this._direzioneTraCaselle(baso.tx, baso.ty, marcello.tx, marcello.ty);
        baso.dir = dirBasoVersoMarcello;
        if (baso.sprite) this._setNpcFrame(baso.sprite, dirBasoVersoMarcello, false);
      }

      // 3) Prima battaglia in doppia: Baso (alleato, la sua squadra vera) +
      //    giocatore VS i 2 grunt "forti" (più tosti dei 6 gregari già in
      //    giro per la stanza).
      // Sess. 14 ott 2026 (richiesta esplicita di Luca): almeno 3 Pokémon.
      const alleatoBaso = { nome: 'Baso', squadra: [ { id: 68, livello: 44 }, { id: 308, livello: 43 }, { id: 297, livello: 43 } ] };
      const grunt1 = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER['cotral_grunt_forte_1'] : null;
      const grunt2 = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER['cotral_grunt_forte_2'] : null;
      if (grunt1 && grunt2) {
        if (typeof mostraDialogo === 'function') {
          await mostraDialogo('Addetto Scelto', ['Due contro due, allora! Non farti illusioni, non basterà.']);
        }
        const esito1 = await this._battagliaDoppiaAlleato(alleatoBaso, [
          { nome: grunt1.nome, ...aspettoLotta(grunt1), squadra: grunt1.squadra, premioSoldi: grunt1.premio || 0 },
          { nome: grunt2.nome, ...aspettoLotta(grunt2), squadra: grunt2.squadra, premioSoldi: grunt2.premio || 0 },
        ]);
        if (esito1 !== 'vittoria') {
          stato.flags.cotral_rocca_cutscene_vista = false;
          sbloccaMovimento();
          if (typeof salvaPartita === 'function') salvaPartita();
          return;
        }
      }

      // 4) Narrativa: Baso ha sconfitto i suoi, si torna alla schermata di
      //    blocco. Restano lui, il giocatore, Marcello e tutta la gente.
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Baso', [
          'Fatto! Erano tosti, ma niente che due allenatori con la testa sulle spalle non possano gestire.',
        ]);
        await mostraDialogo('Marcello', [
          'Pensate di avermi sconfitto? Non sarà così facile!!',
        ]);
      }

      // 5) Scontro finale in doppia: Marcello diviso in due "metà" da 3
      //    Pokémon (stesso allenatore ripetuto, come già fatto per Levantino/
      //    Giovanni alla Grotta del Vulcano) VS Baso (alleato) + giocatore.
      const datiMarcello = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER['cotral_marcello_rocca'] : null;
      const squadraCompleta = (datiMarcello && datiMarcello.squadra) || [];
      const metaA = squadraCompleta.slice(0, 3);
      const metaB = squadraCompleta.slice(3, 6);
      const nomeMarcello = (datiMarcello && datiMarcello.nome) || 'Marcello';
      const premioMarcello = (datiMarcello && datiMarcello.premio) || 0;
      const esito2 = await this._battagliaDoppiaAlleato(alleatoBaso, [
        { nome: nomeMarcello, ...aspettoLotta(datiMarcello), squadra: metaA, premioSoldi: Math.floor(premioMarcello / 2) },
        { nome: nomeMarcello, ...aspettoLotta(datiMarcello), squadra: metaB, premioSoldi: Math.ceil(premioMarcello / 2) },
      ]);
      if (esito2 !== 'vittoria') {
        stato.flags.cotral_rocca_cutscene_vista = false;
        sbloccaMovimento();
        if (typeof salvaPartita === 'function') salvaPartita();
        return;
      }

      // 6) Marcello si arrende: si avvicina al giocatore (non a Baso) e
      //    consegna la password del Rifugio GdF di Marino come "premio" per
      //    essere stato lasciato andare — prima di sparire per sempre insieme
      //    a grunt/Gianluca (schermo nero, vedi sotto). Baso NON sparisce qui:
      //    resta interagibile insieme a Gianluca (vedi dati/npc.js e
      //    _epilogoBasoCotralRocca più sotto).
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Marcello', [
          (datiMarcello && datiMarcello.dialogo_dopo) || 'Impossibile... non è finita qui.',
        ]);
      }
      if (marcello) {
        await this._camminaVersoGiocatore(marcello, 20);
        marcello.dir = this._direzioneTraCaselle(marcello.tx, marcello.ty, posTile.tx, posTile.ty);
        if (marcello.sprite) this._setNpcFrame(marcello.sprite, marcello.dir, false);
      }
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Marcello', [
          'Okok, non voglio creare ulteriori problemi, ce ne andiamo! Tenete, se mi lasciate andare, vi cedo questa come premio per la vostra insolenza e sfacciata sfortuna.',
          'Noi non ce ne facciamo niente: vogliamo dar fastidio a voi quanto al Team GdF, quegli infami. Li seguiamo da mesi e ci intralciano.',
          'Volevo capire come entrare in quel loro rifugio e suonargliele. A quanto pare servono 3 password per aprire il gate di Marino.',
          'Sappiate che non finisce qui!',
        ]);
      }
      // NOTA (segnalato esplicitamente da Luca, sess. 12 set 2026): il flag
      // baso_tornato/password NON scatta già qui — Marcello la promette a
      // parole, ma "Baso tornato"/"Gianluca liberato" contano SOLO quando i
      // due spariscono davvero da questa stanza, cioè a fine epilogo (vedi
      // _epilogoBasoCotralRocca più sotto). Prima si limitava a un ";finto"
      // via toast immediato, disallineato dal vero stato del gioco.

      // 7) Vittoria finale: schermo nero, poi Marcello/i grunt spariscono per
      //    sempre dalla stanza (gate su cotral_rocca_boss_sconfitto, vedi
      //    dati/npc.js). Baso e Gianluca restano, sempre interagibili — vedi
      //    _epilogoBasoCotralRocca (azione:'interagisciGianlucaCotralRocca'
      //    su Gianluca, dati/npc.js).
      stato.flags.cotral_rocca_boss_sconfitto = true;
      await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 500 });
      await this._rigeneraNpc();
      await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 500 });
      if (typeof salvaPartita === 'function') salvaPartita();
      sbloccaMovimento();
    }

    // Epilogo (post-cutscene): con Marcello/i grunt ormai spariti, restano
    // solo Baso e Gianluca nella stanza. Parlare con Baso [A] dà solo un
    // promemoria ("libera Gianluca"). Parlare con GIANLUCA è ciò che fa
    // scattare la scena vera: Baso cammina verso il giocatore (rispettando i
    // layer di collisione via _camminaVersoGiocatore/_liberoPerNPC, non un
    // teletrasporto), ringrazia, invita a sfidarlo in palestra — poi lui e
    // Gianluca spariscono insieme (gate su cotral_rocca_finale, vedi
    // dati/npc.js): narrativamente Baso riaccompagna Gianluca a casa e torna
    // ad aspettare in palestra. Chiamata da interagisciGianlucaCotralRocca()
    // in app.js (azione dell'NPC 'gianluca_cotral_rocca').
    //
    // QUESTO è il momento (e SOLO questo, richiesta esplicita di Luca) in cui
    // Baso è davvero "tornato" e Gianluca è davvero "liberato": prima, la
    // sconfitta dei 2 grunt di collegamento_Cotral alzava già baso_tornato da
    // sola (narrativamente prematuro, segnalato come TODO nella ROADMAP), e
    // in un mio primo tentativo lo alzava anche il solo discorso di Marcello
    // prima di sparire — entrambi rimossi. Ora baso_tornato/password del
    // Rifugio GdF di Marino scattano SOLO qui.
    async _epilogoBasoCotralRocca() {
      if (!stato.flags) stato.flags = {};
      if (stato.flags.cotral_rocca_finale) return;
      bloccaMovimento();
      if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);

      const baso = npcStato.find(s => s.id === 'baso_rocca_cutscene');
      if (baso) {
        // Stesso trattamento dello scienziato alla Grotta del Vulcano: cammina
        // fino ad essere adiacente al giocatore (rispetta i layer di
        // collisione via _liberoPerNPC, non un teletrasporto).
        await this._camminaVersoGiocatore(baso, 15);
        const dirPlayerVersoBaso = this._direzioneTraCaselle(posTile.tx, posTile.ty, baso.tx, baso.ty);
        // Stessa correzione di _cutscenaMuoviPlayer: facciata va in inglese.
        facciata = this._faceAnim(dirPlayerVersoBaso);
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
      }
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Baso', [
          'Grazie di cuore per l\'aiuto: non ce l\'avrei fatta da solo contro tutti quanti.',
          'Vieni a sfidarmi in palestra quando vuoi! Riaccompagno Gianluca a casa, poi mi troverai lì.',
        ]);
        await mostraDialogo('Gianluca', ['Grazie, davvero. Non dimenticherò questo giorno.']);
      }

      stato.flags.cotral_rocca_finale = true;
      stato.flags.baso_tornato = true;
      await this._eseguiPassoCutscena({ tipo: 'oggetto', contenuto: 'password_1', chiave: true });
      this._controllaPasswordRifugio();

      // Schermo nero prima di far sparire Baso e Gianluca (stesso
      // trattamento del team CoTrAL a fine cutscene principale, richiesto
      // esplicitamente da Luca — prima sparivano di scatto senza dissolvenza).
      await this._eseguiPassoCutscena({ tipo: 'fade_out', ms: 500 });
      await this._rigeneraNpc();   // Baso e Gianluca spariscono da questa stanza (gate ora vero)
      await this._eseguiPassoCutscena({ tipo: 'fade_in', ms: 500 });
      if (typeof mostraToast === 'function') {
        mostraToast('🔑 Hai anche la password che Marcello ti aveva promesso per il Rifugio GdF!', 3200);
      }
      if (typeof salvaPartita === 'function') salvaPartita();
      sbloccaMovimento();
    }

    // Grotta del Vulcano — Giovanni in persona (sess. 8 set 2026, richiesta
    // esplicita di Luca, corretta dopo un primo tentativo sbagliato: "non è
    // che deve comparire, deve stare già lì"). Giovanni NON viene creato dal
    // nulla: è un NPC vero, piazzato su Tiled (marcatore "giovanni", id
    // gdf_grotta_vulcano_giovanni — vedi dati/npc.js), fermo e visibile fin
    // dall'inizio nella stanza, esattamente come lo scienziato. Qui lo
    // peschiamo da npcStato per id (stesso identico oggetto sprite già a
    // schermo, non uno nuovo) e lo facciamo camminare verso il giocatore
    // SOLO dopo che Levantino è stato sconfitto. Alla fine forza la
    // direzione a SUD (deve guardare il giocatore, non fermarsi girato a
    // caso) prima di aprire la lotta vera. Il discorso da cattivo di
    // Giovanni (CUTSCENE 'grotta_vulcano_boss_intro') parte QUI, non prima
    // della lotta con Levantino: altrimenti sembrava che fosse Giovanni
    // stesso ad arrivare per primo.
    async _arrivoGiovanniGrottaVulcano(ev) {
      bloccaMovimento();
      const giovanni = npcStato.find(s => s.id === 'gdf_grotta_vulcano_giovanni');
      if (!giovanni) {
        console.warn('[Grotta Vulcano] NPC Giovanni non trovato sulla mappa (marcatore Tiled mancante?)');
        this._avviaLottaTrainer('gdf_boss_grotta_vulcano', DATI_TRAINER['gdf_boss_grotta_vulcano'], ev);
        return;
      }
      await this._mostraEsclamazione(giovanni);
      await this._camminaVersoGiocatore(giovanni, 20);
      giovanni.dir = 'sud';
      if (giovanni.sprite) this._setNpcFrame(giovanni.sprite, 'sud', false);
      await this._giocaCutscene('grotta_vulcano_boss_intro');
      this._avviaLottaTrainer('gdf_boss_grotta_vulcano', DATI_TRAINER['gdf_boss_grotta_vulcano'], ev);
    }

    // Azione dell'NPC (premendo [A]): alternativa al trigger automatico per
    // la sola cutscene1 (es. ci si avvicina da un lato diverso dalla sua
    // "linea di vista"). Non fa mai scattare la cutscene2 (quella è SOLO
    // avvicinamento a Latios/Latias, per design).
    async avviaLatiosLatiasScena() {
      if (stato.incontroAttivo || dialogoInCorso) return;
      if (!stato.flags) stato.flags = {};
      if (stato.flags.latiosLatiasRoaming) {
        if (typeof mostraDialogo === 'function') {
          await mostraDialogo('???', [
            'Sono scappati ormai, vagano liberi per tutta la regione.',
            'Buona fortuna a ritrovarli!',
          ]);
        }
        return;
      }
      if (!stato.flags.latiosLatiasCutscene1Vista) {
        await this._latiosLatiasCutscene1();
        return;
      }
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('???', ['Non avvicinarti troppo o scapperanno!']);
      }
    }

    // Una lotta della sequenza: dialogo dell'avversario, poi Battle.avvia.
    // Risolve a true/false in base all'esito (vittoria o no).
    _lottaPorchettaro(numero) {
      const dati = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[`porchettaro_sfida_${numero}`] : null;
      if (!dati) return Promise.resolve(false);
      return new Promise(resolve => {
        stato.incontroAttivo = true;
        const dopoDialogo = () => {
          Battle.avvia({
            allenatore: {
              nome: dati.nome, squadra: dati.squadra, ...aspettoLotta(dati),
              dialogoSconfitta: dati.dialogo_dopo || '', premioSoldi: dati.premio || 0,
              oggettiCura: dati.oggettiCura || null,
            },
            stato,
            onFine: (esito) => {
              stato.incontroAttivo = false;
              resolve(esito === 'vittoria');
            },
          });
        };
        if (typeof mostraDialogo === 'function') {
          mostraDialogo(dati.nome, [dati.dialogo_prima]).then(dopoDialogo);
        } else {
          dopoDialogo();
        }
      });
    }

    /* ────────── SFIDA DEI PARENTI DI ROCCO (Via dei Laghi) ────────── */

    // Innescata da 'via_laghi_sfida_rocco' (dati/npc.js) tramite
    // sfidaParentiRocco() in app.js. 5 lotte in sequenza (dati/trainer.js:
    // rocco_parente_sfida_1..5), stesso schema dei Porchettari ma senza
    // finestra oraria e senza cameo tra una lotta e l'altra (qui l'NPC
    // resta fermo, sono "in coda" non in giro per la mappa). Vittoria a
    // tutte e 5: stato.flags.famiglia_rocco_battuta (permanente, sblocca
    // l'infermiera 'via_laghi_infermiera').
    async avviaSfidaParentiRocco() {
      if (stato.incontroAttivo) return;
      bloccaMovimento();
      for (let n = 1; n <= 5; n++) {
        const vinto = await this._lottaParenteRocco(n);
        if (!vinto) { sbloccaMovimento(); return; }
        bloccaMovimento();   // _lottaParenteRocco sblocca a fine lotta: richiudiamo, la sequenza continua
      }
      if (!stato.flags) stato.flags = {};
      stato.flags.famiglia_rocco_battuta = true;
      if (typeof salvaPartita === 'function') salvaPartita();
      this._rigeneraNpc();   // fa comparire subito l'infermiera (condizione soddisfatta)
      sbloccaMovimento();
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('Nonno Ezechiele', [
          'Cinque su cinque contro tutta la famija... nemmeno Baso c\'era riuscito da giovane.',
          'Da oggi mia nipote Cesira sta qui: se te serve na cura, chiedje pure.',
        ]);
      }
    }

    _lottaParenteRocco(numero) {
      const dati = (typeof DATI_TRAINER !== 'undefined') ? DATI_TRAINER[`rocco_parente_sfida_${numero}`] : null;
      if (!dati) return Promise.resolve(false);
      return new Promise(resolve => {
        stato.incontroAttivo = true;
        const dopoDialogo = () => {
          Battle.avvia({
            allenatore: {
              nome: dati.nome, squadra: dati.squadra, ...aspettoLotta(dati),
              dialogoSconfitta: dati.dialogo_dopo || '', premioSoldi: dati.premio || 0,
              oggettiCura: dati.oggettiCura || null,
            },
            stato,
            onFine: (esito) => {
              stato.incontroAttivo = false;
              resolve(esito === 'vittoria');
            },
          });
        };
        if (typeof mostraDialogo === 'function') {
          mostraDialogo(dati.nome, [dati.dialogo_prima]).then(dopoDialogo);
        } else {
          dopoDialogo();
        }
      });
    }

    // Ostacoli da MN: davanti a un masso/acqua si preme [A]. Se possiedi la MN
    // giusta lo superi (la casella diventa calpestabile), altrimenti un avviso.
    // Nome mostrato nel messaggio "___ usa MN!": se il giocatore ha scelto un
    // nome (schermata dopo il genere) si usa quello, altrimenti Rosso/Rossa
    // come placeholder (stile FireRed, coerente con lo sprite 'player-red').
    _nomeGiocatore() {
      if (typeof stato !== 'undefined' && stato.nomeGiocatore) return stato.nomeGiocatore;
      return (typeof stato !== 'undefined' && giocaLaRagazza()) ? 'Rossa' : 'Rosso';
    }

    _gestisciTrigger(ev, daScelta) {
      const chiave = ev.tipo.replace('trigger_', '');   // es. "surf", "spaccaroccia"
      const NOMI = { surf: 'Surf', taglio: 'Taglio', spaccaroccia: 'Spaccaroccia',
                     forza: 'Forza', volo: 'Volo', sub: 'Sub', cascata: 'Cascata' };
      const nome = NOMI[chiave] || chiave;
      const ha = (typeof stato !== 'undefined' && stato.mn && stato.mn[chiave]);

      // Forza NON passa mai da qui (richiesta esplicita utente, sessione 6
      // agosto: "ogni macigno con trigger forza corrisponde graficamente a
      // un masso da spostare, non esiste mai un forza e basta"): ogni
      // ostacolo Forza è un macigno vero, oggetto type:"masso", spinto
      // camminandoci contro (vedi _provaSpingiMasso) — niente [A], niente
      // sparizione istantanea. Se un trigger_forza esiste ancora da qualche
      // parte è una mappa da convertire, non un caso valido: avviso e stop.
      if (chiave === 'forza') {
        console.warn('[MN] trigger_forza trovato ma ignorato: va convertito in un oggetto masso.', ev);
        return;
      }

      // Davanti all'acqua con la Canna da pesca: si sceglie se pescare (o usare Surf, se ce l'hai).
      if (chiave === 'surf' && !daScelta && !surfAttivo && stato.inventario && stato.inventario.chiave && stato.inventario.chiave.cannaPesca) {
        (ha ? mostraScelta('L\'acqua è calma. Che fai?', 'Surf', 'Pesca', 0) : mostraScelta('Vuoi pescare?', 'Sì', 'No', 0)).then(r => {
          if (ha && r === 1) this._gestisciTrigger(ev, true);
          else if (r === (ha ? 2 : 1)) this._pesca();
        });
        return;
      }

      if (!ha) {
        if (typeof mostraToast === 'function')
          mostraToast(`🔒 Serve la MN ${nome} per superare questo ostacolo.`, 2500);
        return;
      }

      if (chiave === 'sub') {
        // Punto d'immersione (sessione 10 agosto, richiesta esplicita): un
        // oggetto "trigger_sub" piazzato dentro una zona Surf, con le stesse
        // proprietà di un warp normale (destinazione/spawn_id/arrivo_x/y) —
        // avendo la MN Sub, ti immerge teletrasportandoti alla mappa "sott'acqua"
        // indicata, riusando la stessa logica di transizione dei warp/porte.
        // NON libera collGrid: non è un ostacolo da rimuovere, è un ingresso.
        // Conferma Sì/No (richiesta esplicita di Luca, 14 ott 2026): prima
        // immergeva SUBITO premendo [A] — capitava di tuffarsi per sbaglio
        // nuotando sopra un punto d'immersione. Gestito PRIMA del toast
        // generico "usa Sub!" qui sotto (niente MN "usata" se si risponde no).
        (async () => {
          const risposta = await mostraScelta('Vuoi immergerti?', 'Sì', 'No');
          if (risposta === 1) this._transizioneMappa(ev);
        })();
        return;
      }

      if (typeof mostraToast === 'function') {
        mostraToast(`${this._nomeGiocatore()} usa ${nome}!`, 1800);
      }

      if (chiave === 'surf') {
        // L'acqua non è mai una collisione (vedi buildCollGrid/acquaSurf): non
        // c'è nulla da "liberare" in collGrid. Basta attivare lo stato di Surf,
        // da qui in poi il movimento entra in acqua da solo (vedi _sposta).
        surfAttivo = true;
        biciAttiva = false;   // non si pedala in acqua
        this._aggiornaVisibilitaFollower();   // niente follower mentre si surfa
        return;
      }

      if (chiave === 'cascata') {
        // Attraversamento lento e automatico (sessione 6 agosto, richiesta
        // esplicita: "non ti fa camminare sulle cascate") — vedi
        // _attraversaCascata sotto, NON libera collGrid: non si deve poter
        // camminare sui tile cascata a piedi, solo attraversarli con questa
        // animazione forzata. Bidirezionale (sess. 5 set, richiesta di
        // Luca): il riquadro trigger_cascata si usa anche per attraversare
        // in ENTRAMBE le direzioni (es. tunnel roccioso), non solo per
        // risalire verso nord — prima era sempre e solo verso nord.
        this._attraversaCascata(ev);
        return;
      }

      // Altri ostacoli MN (taglio/spaccaroccia/forza "semplice"): oggetti
      // singoli, si liberano in collGrid. NOTA: questo NON persiste da solo
      // (collGrid si ricostruisce da zero dal .tmj ad ogni caricamento mappa)
      // — per taglio/spaccaroccia è il comportamento voluto (albero/roccia
      // ricompaiono uscendo e rientrando). Forza "vera" (macigno che si
      // spinge) NON dovrebbe passare da qui: va piazzata come oggetto
      // type:"masso" (vedi _creaMassi), che gestisce già la spinta (anche
      // questa si resetta uscendo e rientrando) — questo branch resta solo
      // come fallback per eventuali trigger_forza "semplici" già in giro.
      const libera = (cx, cy) => { if (collGrid[cy]) collGrid[cy][cx] = 0; };
      const celle = [];
      if (ev.w > 0 && ev.h > 0) {
        for (let r = ev.ty0; r <= ev.ty1; r++)
          for (let cc = ev.tx0; cc <= ev.tx1; cc++) { libera(cc, r); celle.push([cc, r]); }
      } else {
        libera(ev.tx, ev.ty); celle.push([ev.tx, ev.ty]);
      }
      // Libera anche la casella DAVANTI al giocatore: così l'ostacolo si supera
      // anche se l'oggetto-trigger e l'eventuale tile-collisione dipinto a mano
      // non sono perfettamente allineati alla stessa cella.
      const fx = posTile.tx + (facciata === 'right' ? 1 : facciata === 'left' ? -1 : 0);
      const fy = posTile.ty + (facciata === 'down'  ? 1 : facciata === 'up'   ? -1 : 0);
      libera(fx, fy); celle.push([fx, fy]);

      // Taglio/Spaccaroccia: l'albero/roccia sparisce anche VISIVAMENTE (solo
      // per questa sessione, stesso motivo — nessuna persistenza voluta).
      // Stessa regola precisa di Forza (richiesta esplicita di Luca, 13 ott
      // 2026): mai "ground", solo il layer dove il tile atteso (944/947) è
      // davvero dipinto, mai di un'altra mappa dello stesso cluster.
      if (chiave === 'taglio' || chiave === 'spaccaroccia') {
        for (const [cx, cy] of celle) this._rimuoviTileOstacoloMN(cx, cy, ev._mappaChiave, chiave);
      }
    }

    // Rimuove (solo a schermo, per questa sessione) il tile disegnato in
    // (tx,ty) su qualunque layer che NON sia il terreno (depth 0 = ground
    // resta sempre) — usato da Taglio/Spaccaroccia per far sparire
    // l'albero/la roccia. Ricaricando la mappa ricompare (voluto).
    _nascondiTileOstacolo(tx, ty) {
      const worldX = tx * tileSize + tileSize / 2;
      const worldY = ty * tileSize + tileSize / 2;
      for (const o of layerObjects) {
        if (!o.depth) continue;   // 0/undefined = ground, non toccare
        const tile = o.layer.getTileAtWorldXY(worldX, worldY, true);
        if (tile) o.layer.removeTileAtWorldXY(worldX, worldY, true);
      }
    }

    // Come _nascondiTileOstacolo ma SOSTITUISCE il tile con un altro invece
    // di cancellarlo (Osservatorio CoTrAL, sess. 15 set 2026: statua-
    // interruttore che cambia aspetto). localId è l'indice LOCALE nel
    // tileset (0-based, quello mostrato in Tiled), non il gid globale.
    _impostaTileOstacolo(tx, ty, localId) {
      const worldX = tx * tileSize + tileSize / 2;
      const worldY = ty * tileSize + tileSize / 2;
      for (const o of layerObjects) {
        if (!o.depth) continue;
        const tile = o.layer.getTileAtWorldXY(worldX, worldY, true);
        if (tile) { o.layer.putTileAt(localId, tx, ty); return; }
      }
    }

    // Porta a scomparsa (Osservatorio CoTrAL): true se ev è già stata
    // "aperta" — con la chiave segreta (stato.flags['porta_aperta_'+id]),
    // oppure per le porte controllata_da_interruttore, dallo stato
    // dell'interruttore della statua (stato.flags.cotral_interruttore_premuto).
    _portaScomparsaApertaEv(ev) {
      if (typeof stato === 'undefined' || !stato.flags) return false;
      const controllataDaInterruttore = ev.props.controllata_da_interruttore === true ||
        ev.props.controllata_da_interruttore === 'true';
      if (controllataDaInterruttore) return !!stato.flags.cotral_interruttore_premuto;
      return !!stato.flags['porta_aperta_' + ev.id];
    }

    // true se (tx,ty) ricade dentro una porta_scomparsa NON ancora aperta
    // (quindi ancora solida, vedi _sposta).
    _portaScomparsaBlocca(tx, ty) {
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'porta_scomparsa') continue;
        const dentro = (ev.w > 0 && ev.h > 0)
          ? (tx >= ev.tx0 && tx <= ev.tx1 && ty >= ev.ty0 && ty <= ev.ty1)
          : (ev.tx === tx && ev.ty === ty);
        if (dentro && !this._portaScomparsaApertaEv(ev)) return true;
      }
      return false;
    }

    // Applica lo stato persistito di tutte le porte a scomparsa DOPO il
    // rendering dei layer tile (chiamata subito dopo _ripristinaOggettiRaccolti,
    // stesso momento/stesso schema): quelle già "aperte" spariscono di nuovo
    // visivamente ad ogni caricamento mappa, senza rigiocare il dialogo.
    _applicaPorteScomparse() {
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'porta_scomparsa') continue;
        if (!this._portaScomparsaApertaEv(ev)) continue;
        const tx0 = ev.w > 0 ? ev.tx0 : ev.tx, tx1 = ev.w > 0 ? ev.tx1 : ev.tx;
        const ty0 = ev.h > 0 ? ev.ty0 : ev.ty, ty1 = ev.h > 0 ? ev.ty1 : ev.ty;
        for (let ty = ty0; ty <= ty1; ty++)
          for (let tx = tx0; tx <= tx1; tx++) this._nascondiTileOstacolo(tx, ty);
      }
    }

    // Stesso schema di _applicaPorteScomparse ma per gli Indovinelli del
    // Bunkerino (vedi INDOVINELLI_BUNKERINO): quelli già risolti rimuovono
    // di nuovo i loro tile ad ogni caricamento mappa.
    _applicaIndovinelliBunkerino() {
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'indovinello') continue;
        const cfg = INDOVINELLI_BUNKERINO[ev.id];
        if (!cfg) continue;
        const risolto = typeof stato !== 'undefined' && stato.flags && stato.flags[cfg.flag];
        if (risolto) {
          // Stesso fix del ramo "appena risolto" sopra: anche al rientro
          // nella mappa (indovinello già risolto in una visita precedente)
          // va tolto il blocco, non solo il tile.
          for (const [tx, ty] of cfg.celle) {
            this._nascondiTileOstacolo(tx, ty);
            if (collGrid[ty]) collGrid[ty][tx] = 0;
          }
        } else {
          // Bug segnalato da Luca (14 ott 2026): la porta non ancora risolta
          // era solo VISIVA, nessuna collisione la bloccava davvero — si
          // poteva attraversare a piedi prima di rispondere. Finché il flag
          // non è vero, ogni cella della porta è solida.
          for (const [tx, ty] of cfg.celle) { if (collGrid[ty]) collGrid[ty][tx] = 1; }
        }
      }
    }

    // Attraversamento automatico e lento di una cascata (MN Cascata,
    // sessione 6 agosto, reso bidirezionale il 5 settembre 2026): il
    // giocatore NON cammina di sua iniziativa sui tile cascata, viene
    // "portato" per N caselle nella direzione in cui è rivolto quando la usa
    // (facciata al momento dell'interazione — [A] rivolto verso l'alto per
    // risalire, verso il basso per scendere, e così per sinistra/destra:
    // lo stesso riquadro trigger_cascata serve anche per attraversamenti
    // orizzontali come nel tunnel roccioso, non solo le cascate vere).
    // N = altezza dell'oggetto in tile se il movimento è verticale, o la sua
    // larghezza se orizzontale (minimo 1), ignorando le collisioni normali.
    async _attraversaCascata(ev) {
      bloccaMovimento();
      const dy = facciata === 'up' ? -1 : facciata === 'down' ? 1 : 0;
      const dx = facciata === 'left' ? -1 : facciata === 'right' ? 1 : 0;
      if (dx === 0 && dy === 0) { sbloccaMovimento(); return; }   // direzione ignota: non fare nulla
      // Bug corretto (segnalato da Luca, 2 dic 2026): PRIMA il numero di
      // caselle da percorrere era sempre e solo altezza/larghezza del
      // riquadro trigger_cascata, contate dal punto in cui si attiva —
      // se ci si entrava da dentro il riquadro (non esattamente dal bordo),
      // quel conteggio fisso non bastava per uscirne, e il giocatore
      // restava a metà. Riusando Cascata da lì, lo spostava di nuovo dello
      // STESSO conteggio fisso, mai abbastanza per superarlo. Ora la
      // destinazione è sempre una casella oltre il lato OPPOSTO del
      // riquadro nella direzione in cui si è rivolti — da un lato
      // all'altro, in un solo uso, qualunque sia la cella di partenza.
      const tx0 = ev.w > 0 ? ev.tx0 : ev.tx;
      const tx1 = ev.w > 0 ? ev.tx1 : ev.tx;
      const ty0 = ev.h > 0 ? ev.ty0 : ev.ty;
      const ty1 = ev.h > 0 ? ev.ty1 : ev.ty;
      let targetX = posTile.tx, targetY = posTile.ty;
      if (dy === -1) targetY = ty0 - 1;
      else if (dy === 1) targetY = ty1 + 1;
      if (dx === -1) targetX = tx0 - 1;
      else if (dx === 1) targetX = tx1 + 1;
      const nTile = Math.max(Math.abs(targetX - posTile.tx), Math.abs(targetY - posTile.ty));
      if (nTile <= 0) { sbloccaMovimento(); return; }
      for (let i = 0; i < nTile; i++) {
        const nx = posTile.tx + dx, ny = posTile.ty + dy;
        if (nx < 0 || ny < 0 || nx >= mapW || ny >= mapH) break;
        await new Promise(resolve => {
          posTile = { tx: nx, ty: ny };
          if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('walk', facciata), true);
          const px = nx * tileSize + tileSize / 2;
          const py = (ny + 1) * tileSize;
          if (!playerSprite || !scena) { resolve(); return; }
          scena.tweens.add({
            targets: playerSprite, x: px, y: py, duration: DURATA_PASSO_MS * 2.2, ease: 'Linear',
            onComplete: () => {
              if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);
              resolve();
            },
          });
        });
      }
      this._aggiornaLatLon();
      sbloccaMovimento();
    }

    // Fa sparire il tile "Poké Ball a terra" (TILE_ID_POKEBALL) in una cella,
    // lasciando intatto il tile di terreno sottostante (che vive su un altro
    // layer/oggetto Phaser). Cerca fra TUTTI i layer attualmente disegnati
    // (ce n'è uno per ogni combinazione layer-tile/tileset-fetta) e rimuove
    // solo quello il cui indice locale corrisponde davvero alla Poké Ball
    // (nelle fette split l'indice memorizzato è "948 - inizio_fetta").
    _nascondiTilePokeball(tx, ty) {
      const worldX = tx * tileSize + tileSize / 2;
      const worldY = ty * tileSize + tileSize / 2;
      for (const o of layerObjects) {
        const tile = o.layer.getTileAtWorldXY(worldX, worldY, true);
        if (!tile) continue;
        // Qualunque dei tile "a terra, raccoglibile" (948 Poké Ball, 68
        // Pietra Zaffiro) combaci, tenendo conto dello shift delle fette
        // divise (vedi commento sopra la funzione).
        const match = TILE_ID_POKEBALL_EXTRA.some(id => tile.index === id - (o.lo || 0));
        if (match) {
          tilePokeballNascosti[tx + ',' + ty] = { layer: o.layer, index: tile.index };
          o.layer.removeTileAtWorldXY(worldX, worldY, true);
          // È "materiale" finché non viene raccolto (vedi _applicaCollisioniOggettiTerra
          // per chi lo rende solido all'inizio): raccolto, la collisione si libera.
          if (collGrid && collGrid[ty]) collGrid[ty][tx] = 0;
        }
      }
    }

    // Applica _nascondiTilePokeball a tutte le celle occupate da un evento
    // 'oggetto' (rettangolo o singola casella).
    _nascondiTileOggetto(ev) {
      if (ev.w > 0 && ev.h > 0) {
        for (let ty = ev.ty0; ty <= ev.ty1; ty++)
          for (let tx = ev.tx0; tx <= ev.tx1; tx++)
            this._nascondiTilePokeball(tx, ty);
      } else {
        this._nascondiTilePokeball(ev.tx, ev.ty);
      }
    }

    // Richiamata a ogni caricamento mappa: nasconde i tile Poké Ball degli
    // oggetti già raccolti in partite precedenti (senza questo, ricaricando
    // la mappa il tile tornerebbe visibile pur avendo già l'oggetto in zaino).
    _ripristinaOggettiRaccolti() {
      if (typeof stato === 'undefined') return;
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'oggetto' && ev.tipo !== 'object') continue;
        const mappaEv = ev._mappaChiave || mappaCorrente;
        const idUnivoco = `${mappaEv}:${ev.tx},${ev.ty}`;
        const raccolto = stato.oggettiRaccolti && stato.oggettiRaccolti.includes(idUnivoco);
        // Oggetto "a comparsa": con una `condizione` non ancora vera il tile
        // resta invisibile (e non interagibile, vedi _eventoInCasella).
        if (raccolto || !this._oggettoVisibile(ev)) this._nascondiTileOggetto(ev);
      }
      this._segnaMappePulite();
    }

    // true se l'oggetto a terra è già "in gioco": senza `condizione` sempre,
    // altrimenti solo quando la condizione (un flag) è vera.
    _oggettoVisibile(ev) {
      const cond = ev.props && (ev.props.condizione || ev.props.richiede);
      if (!cond) return true;
      return verificaCondizione(cond).ok;
    }

    // Oggetti a terra "materiali" (proprietà Tiled blocca:true, es. la
    // Pietra Zaffiro del Rifugio di Marino, sess. 14 ott 2026): finché non
    // sono stati raccolti E la loro condizione è vera, bloccano il
    // passaggio come un macigno — niente ci si cammina sopra. La raccolta
    // (_nascondiTilePokeball, richiamata dal gestore generico 'oggetto')
    // libera già da sola la cella una volta presa.
    _applicaCollisioniOggettiTerra() {
      if (!collGrid) return;
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'oggetto' && ev.tipo !== 'object') continue;
        if (!(ev.props && (ev.props.blocca === true || ev.props.blocca === 'true'))) continue;
        if (!this._oggettoVisibile(ev)) continue;
        const mappaEv = ev._mappaChiave || mappaCorrente;
        if (stato && stato.oggettiRaccolti && stato.oggettiRaccolti.includes(`${mappaEv}:${ev.tx},${ev.ty}`)) continue;
        if (collGrid[ev.ty]) collGrid[ev.ty][ev.tx] = 1;
      }
    }

    // Rimette il tile dell'oggetto (nascosto al caricamento) quando la sua
    // condizione diventa vera a scena in corso, se non è già stato raccolto.
    _rivelaOggettiCondizionati() {
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'oggetto' && ev.tipo !== 'object') continue;
        if (!ev.props || !(ev.props.condizione || ev.props.richiede)) continue;
        if (!this._oggettoVisibile(ev)) continue;
        const mappaEv = ev._mappaChiave || mappaCorrente;
        if (stato.oggettiRaccolti && stato.oggettiRaccolti.includes(`${mappaEv}:${ev.tx},${ev.ty}`)) continue;
        const celle = [];
        if (ev.w > 0 && ev.h > 0) {
          for (let ty = ev.ty0; ty <= ev.ty1; ty++) for (let tx = ev.tx0; tx <= ev.tx1; tx++) celle.push([tx, ty]);
        } else celle.push([ev.tx, ev.ty]);
        for (const [tx, ty] of celle) {
          const rec = tilePokeballNascosti[tx + ',' + ty];
          if (!rec) continue;
          rec.layer.putTileAtWorldXY(rec.index, tx * tileSize + tileSize / 2, ty * tileSize + tileSize / 2);
          delete tilePokeballNascosti[tx + ',' + ty];
        }
      }
    }

    _controllaEventiCalpestabili() {
      const tx = posTile.tx, ty = posTile.ty;

      // Se ti sei mosso via dalla casella di spawn, riarma i warp lì.
      if (spawnGuard && (tx !== spawnGuard.tx || ty !== spawnGuard.ty)) spawnGuard = null;
      // Finché sei FERMO sulla casella di spawn, i warp/porte non scattano
      // (così entrando in una mappa non vieni subito rispedito indietro).
      const suSpawn = !!(spawnGuard && tx === spawnGuard.tx && ty === spawnGuard.ty);

      for (const ev of eventiMappa) {
        if ((ev.tipo === 'porta' || ev.tipo === 'uscita' || ev.tipo === 'warp') && suSpawn) continue;
        if (ev.tipo === 'porta') {
          if (ev.w > 0 && ev.h > 0) {
            if (tx >= ev.tx0 && tx <= ev.tx1 && ty >= ev.ty0 && ty <= ev.ty1) {
              this._gestisciPorta(ev); return;
            }
          } else if (ev.tx === tx && ev.ty === ty) {
            this._gestisciPorta(ev); return;
          }
        }

        // 'uscita' (vecchie mappe) e 'warp' (mappe nuove) si comportano uguale:
        // scattano quando il giocatore calpesta la casella. NON richiediamo
        // ev.point qui (a differenza di prima, sess. 7 set 2026): un oggetto
        // Tiled disegnato come rettangolo 0×0 invece che come vero "Point"
        // (es. pc_door/market_door di Ariccia.tmj) ha ev.w===0 && ev.h===0
        // ma ev.point resta false, quindi il warp non scattava MAI — bug
        // scoperto perché il ramo 'porta' qui sotto non ha mai avuto questo
        // controllo aggiuntivo (asimmetria non voluta).
        if (ev.tipo === 'uscita' || ev.tipo === 'warp') {
          const dentroWarp = (ev.w > 0 && ev.h > 0)
            ? (tx >= ev.tx0 && tx <= ev.tx1 && ty >= ev.ty0 && ty <= ev.ty1)
            : (ev.tx === tx && ev.ty === ty);
          if (dentroWarp) {
            // Bug segnalato da Luca (18 ott 2026): un warp/uscita con una
            // "condizione" (es. warp_gdf_marino → password_rifugio_completa,
            // o il varco dell'Abbazia → medaglie>=7) la dichiarava in Tiled
            // ma non veniva MAI controllata qui — si passava sempre, a
            // prescindere da tutto (stesso tipo di bug già corretto per gli
            // NPC "gate" come Assuntina a Nemi).
            const condWarp = ev.props && (ev.props.condizione || ev.props.richiede);
            if (condWarp) {
              const esitoWarp = verificaCondizione(condWarp);
              if (!esitoWarp.ok) {
                const msgWarp = (ev.props.messaggio_gate) || esitoWarp.messaggio || '🔒 Non puoi ancora passare di qui.';
                if (typeof mostraToast === 'function') mostraToast(msgWarp, 3000);
                return;
              }
            }
            this._transizioneMappa(ev); return;
          }
        }

      }

      // Incontri selvatici SOLO se la casella è erba alta o acqua (Fix 2)
      const terreno = this._getTileType(tx, ty);
      if (terreno) {
        if (cooldownIncontro > 0) cooldownIncontro--;   // tregua post-incontro
        else this._tentaIncontro(terreno);
      }

      this._checkLatiosLatiasTrigger();
      this._checkSuicuneTrigger();
      this._checkRoccaBasoTrigger();
      this._checkBasoCotralTrigger();
      this._checkOsservatorioGruntTrigger();
      this._checkOsservatorioBossTrigger();
      this._checkOsservatorioBossFinaleTrigger();
      this._checkMasoMontepo3Trigger();
      this._checkCamillaInvitoTrigger();
      this._checkOsservatorioConfrontoTrigger();
      this._checkTriggerProssimita();
      this._checkTriggerDoppiaProssimita();
      this._checkTriggerCutsceneEntra();
      this._villaPasso();
      this._enigmaPasso();
    }

    /* ────────── ENIGMI DELLE PALESTRE (1 gen 2027) ──────────
       Ogni "gruppo" (acqua, rossa, botte...) vale 0 o 1. In Tiled:
       - livelli di tile "enigma_<gruppo>_0" e "enigma_<gruppo>_1": si vede solo quello giusto;
       - 'enigma_muro'  (gruppo, quando): caselle chiuse quando il gruppo ha quel valore;
       - 'enigma'       (azione: leva | vite | botte): si usa con [A];
       - 'piastra'      (a: "x,y", gruppo facoltativo): calpestandola ti teletrasporta.
       - 'enigma_campo' (specie, righe, inizio): un'area col suo gioco, vedi _campiCarica.
       Testi e regole stanno in js/enigmi.js. */
    _enigmaCarica(sx, sy, daIngresso) {
      if (typeof Enigmi === 'undefined' || !eventiMappa.some(ev => ev.tipo === 'enigma' || ev.tipo === 'piastra' || ev.tipo === 'enigma_campo')) return [sx, sy];
      // Salvataggio fatto dentro la palestra com'era prima: si riparte dall'ingresso
      if (!daIngresso && !Enigmi.giaEntrato(mappaCorrente)) {
        const sp = eventiMappa.find(ev => ev.tipo === 'spawn');
        if (sp) { sx = sp.tx; sy = sp.ty; daIngresso = true; }
      }
      if (daIngresso) Enigmi.entra(mappaCorrente);
      for (const g of new Set(layerObjects.filter(o => o.enigma).map(o => o.enigma))) this._enigmaMostra(g, false);
      return this._campiCarica(sx, sy);
    }

    // Mette a schermo (e nelle collisioni) il valore attuale di un gruppo.
    _enigmaMostra(gruppo, sfuma) {
      const v = Enigmi.valore(mappaCorrente, gruppo);
      for (const o of layerObjects) {
        if (o.enigma !== gruppo) continue;
        const acceso = o.quando === v;
        this.tweens.killTweensOf(o.layer);
        if (!sfuma) { o.layer.setVisible(acceso).setAlpha(1); continue; }
        // Chi compare sfuma sopra; chi sparisce resta pieno sotto fino alla fine
        o.layer.setVisible(true).setAlpha(acceso ? 0 : 1).setDepth(o.depth + (acceso ? 0.01 : 0));
        this.tweens.add({ targets: o.layer, alpha: 1, duration: sfuma,
          onComplete: () => { if (o.layer.scene) o.layer.setVisible(acceso).setDepth(o.depth); } });
      }
      for (const ev of eventiMappa) {
        if (ev.tipo === 'enigma_muro' && ev.props.gruppo === gruppo) collGrid[ev.ty][ev.tx] = +ev.props.quando === v ? 1 : 0;
      }
    }

    _enigmaPasso() {
      if (typeof Enigmi === 'undefined') return;
      const { tx, ty } = posTile;
      if (this._campiPasso(tx, ty)) return;
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'piastra') continue;
        if (ev.props.gruppo === 'uscita') {
          // Presa la medaglia compare la piastra per uscire senza rifare il giro
          const o = layerObjects.find(l => l.enigma === 'uscita' && l.quando === 1);
          if (!Enigmi.valore(mappaCorrente, 'uscita')) continue;
          if (o && !o.layer.visible) this._enigmaMostra('uscita', 400);
        }
        if (ev.tx === tx && ev.ty === ty) { this._enigmaTeletrasporto(ev); return; }
      }
    }

    async _enigmaTeletrasporto(ev) {
      if (bloccato) return;
      const giro = this._giroMappa, [tx, ty] = String(ev.props.a).split(',').map(Number);
      bloccaMovimento();
      try {
        await new Promise(ok => setTimeout(ok, DURATA_PASSO_MS));   // finisce il passo
        if (typeof Suoni !== 'undefined') Suoni.fai('se_warp_in');
        const cam = this.cameras.main;
        cam.fadeOut(220, 236, 220, 255);
        await new Promise(ok => setTimeout(ok, 240));
        if (giro !== this._giroMappa) return;
        this._posizionaPlayer(tx, ty);
        spawnGuard = { tx, ty };
        this._aggiornaLatLon();
        this._aggiornaEventoVicino();
        cam.fadeIn(260, 236, 220, 255);
        attesaRilascioDirezione = true;
        if (ev.props.esito && typeof mostraToast === 'function') mostraToast(ev.props.esito === 'giusta' ? '✨ Risposta giusta!' : '💫 Risposta sbagliata...', 1800);
        if (typeof salvaPartita === 'function') salvaPartita();
      } catch (e) {
        console.error('[Enigma] teletrasporto', e);
        this.cameras.main.fadeIn(1);
      } finally { sbloccaMovimento(); }
    }

    async _enigmaInteragisci(ev) {
      if (bloccato || typeof Enigmi === 'undefined') return;
      const giro = this._giroMappa, suona = (n, o) => { if (typeof Suoni !== 'undefined') Suoni.fai(n, o); };
      const aspetta = ms => new Promise(ok => setTimeout(ok, ms));
      bloccaMovimento();
      try {
        if (ev.props.azione === 'leva') {
          const v = Enigmi.gira(mappaCorrente, ev.props.gruppo), t = Enigmi.testoLeva(ev.props.gruppo, v);
          suona(t.suono);
          this._enigmaMostra(ev.props.gruppo, t.durata);
          if (typeof mostraToast === 'function') mostraToast(t.testo, 2400);
          await aspetta(t.durata);
        } else if (ev.props.azione === 'vite') {
          const t = Enigmi.vite(mappaCorrente, ev.id);
          await mostraDialogo(t.nome, t.righe);
          if (!t.raccogli || giro !== this._giroMappa) return;
          if (await mostraScelta('Raccogli il grappolo?', 'Sì', 'No') !== 1) return;
          const giusta = ev.props.giusta === true;
          const esito = Enigmi.raccogli(mappaCorrente, ev.id, giusta);
          suona(giusta ? 'se_pin' : 'se_failure');
          for (const g of esito.cambiati) this._enigmaMostra(g, 300);
          await mostraDialogo(t.nome, esito.righe);
        } else if (ev.props.azione === 'botte') {
          if (Enigmi.valore(mappaCorrente, 'botte')) return;
          const pronta = Enigmi.grappoli(mappaCorrente) >= 3;
          await mostraDialogo('Botte', Enigmi.testoBotte(mappaCorrente));
          if (!pronta || giro !== this._giroMappa) return;
          await this._enigmaRotolaBotte(ev);
        } else if (ev.props.azione === 'colonna') {
          await this._campiSpingiColonna(ev);
        } else if (ev.props.azione === 'ripristina') {
          await this._campiRipristina(ev);
        }
        if (typeof salvaPartita === 'function') salvaPartita();
      } finally { sbloccaMovimento(); this._aggiornaEventoVicino(); }
    }

    // La botte sale di una casella, rotola a destra e si ferma sul prato.
    async _enigmaRotolaBotte(ev) {
      const k = +ev.props.tile_botte, tex = this.textures.get('ts-pal-enigmi');
      if (!tex.has('botte')) tex.add('botte', 0, (k % 16) * 32, Math.floor(k / 16) * 32, 32, 32);
      const meta = eventiMappa.find(e => e.tipo === 'enigma_muro' && e.props.gruppo === 'botte' && +e.props.quando === 1);
      const c = t => (t + 0.5) * tileSize;
      const img = this.add.image(c(ev.tx), c(ev.ty), 'ts-pal-enigmi', 'botte').setDepth(25);
      Enigmi.metti(mappaCorrente, 'botte', 1);
      this._enigmaMostra('botte', 0);
      const arrivo = layerObjects.filter(o => o.enigma === 'botte' && o.quando === 1);
      arrivo.forEach(o => o.layer.setVisible(false));
      if (typeof Suoni !== 'undefined') Suoni.fai('se_m_rock_throw');
      const muovi = cfg => new Promise(ok => this.tweens.add({ targets: img, ...cfg, onComplete: ok, onStop: ok }));
      await muovi({ y: c(meta.ty), duration: 450, ease: 'Sine.easeIn' });
      await muovi({ x: c(meta.tx), angle: 720, duration: 1100, ease: 'Sine.easeOut' });
      img.destroy();
      arrivo.forEach(o => { if (o.layer.scene) o.layer.setVisible(true); });
    }

    /* ── I CAMPI delle ultime 4 palestre ──
       Oggetto Tiled 'enigma_campo' (rettangolo): "specie" dice il gioco, "righe" la pianta
       (una riga ogni "/"), "inizio" la casella da cui si riparte se si sbaglia.
       - massi    (Rocca):   'x' = piastra; apre il gruppo "sbarra_<id>"
       - colonne  (Albano):  '~' fosso, 'I' colonna, '#' muro
       - luna     (Ariccia): 0 nuova, 1 crescente, 2 piena, 3 calante
       - vuoto    (Ariccia): '#' = si cade, 'L' = lume viola
       - buio     (Ariccia): "luci" = luci fisse "x,y,raggio;..."
       - petali   (Genzano): '#' = lava */
    _campiPulisci() {
      for (const o of this._campiScena || []) { try { o.destroy(); } catch (_) {} }
      this._campiScena = []; this._campi = []; this._campiBuio = null;
    }

    _campoDentro(c, tx, ty) { return tx >= c.x0 && ty >= c.y0 && tx < c.x0 + c.w && ty < c.y0 + c.h; }
    _campoCella(c, tx, ty) { return this._campoDentro(c, tx, ty) ? c.righe[ty - c.y0][tx - c.x0] : null; }
    _campoQui(tx, ty, specie) { return (this._campi || []).find(c => c.specie === specie && this._campoDentro(c, tx, ty)); }

    _campiCarica(sx, sy) {
      this._campiPulisci();
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'enigma_campo' || ev.props.specie === 'buio') continue;
        const righe = String(ev.props.righe).split('/');
        const c = { id: ev.props.campo, specie: ev.props.specie, ev, righe, x0: ev.tx0, y0: ev.ty0, w: righe[0].length, h: righe.length,
          inizio: String(ev.props.inizio || '').split(',').map(Number), segni: new Map(), dentro: false };
        this._campi.push(c);
        if (c.specie === 'vuoto') {
          righe.forEach((r, y) => [...r].forEach((t, x) => { collGrid[c.y0 + y][c.x0 + x] = 0; }));
        } else if (c.specie === 'colonne') {
          c.cadute = {};
          for (const v of Enigmi.partita(mappaCorrente, c.id)) { const [x, y, d] = v.split(',').map(Number); c.cadute[x + ',' + y] = d; }
          this._campiDisegnaColonne(c);
        } else if (c.specie === 'luna') {
          c.accese = [];
          for (const k of Enigmi.partita(mappaCorrente, c.id)) this._campiAccendiLuna(c, k);
        } else if (c.specie === 'petali') {
          c.bruciati = new Set();
          if (Enigmi.risolto(mappaCorrente, c.id)) this._campiCenere(c);
        }
      }
      // Partita ripresa a metà di un enigma "a passi": si riparte dal suo inizio
      const c = this._campi.find(q => ['luna', 'petali', 'vuoto'].includes(q.specie) && this._campoDentro(q, sx, sy) && !Enigmi.risolto(mappaCorrente, q.id));
      if (c) [sx, sy] = c.inizio;
      this._campiCreaBuio();
      return [sx, sy];
    }

    // Un passo finito su (tx,ty). Risponde true se l'enigma ha preso il comando.
    _campiPasso(tx, ty) {
      for (const c of this._campi || []) {
        const t = this._campoCella(c, tx, ty), prima = c.dentro;
        c.dentro = t !== null;
        if (c.specie === 'vuoto') {
          if (t === null) { c.lume = null; continue; }
          if (t === 'L') {
            if (!c.lume || c.lume.tx !== tx || c.lume.ty !== ty) { if (typeof Suoni !== 'undefined') Suoni.fai('se_m_ember', { volume: 0.5 }); }
            c.lume = { tx, ty, passi: 0 };
          } else if (c.lume) c.lume.passi++;
          if (t === '#') { this._campiCadi(c, '🕳️ Un passo nel vuoto! Riparti da qui.'); return true; }
        } else if (c.specie === 'luna') {
          if (this._campiPassoLuna(c, tx, ty, t, prima)) return true;
        } else if (c.specie === 'petali') {
          if (this._campiPassoPetali(c, tx, ty, t, prima)) return true;
        } else if (c.specie === 'colonne' && t !== null && ty - c.y0 < 2 && !Enigmi.risolto(mappaCorrente, c.id)) {
          Enigmi.risolvi(mappaCorrente, c.id);      // passato: i ponti restano
          if (typeof Suoni !== 'undefined') Suoni.fai('se_pin');
          if (typeof mostraToast === 'function') mostraToast('🏛️ Cortile superato: i ponti restano al loro posto.', 2400);
          if (typeof salvaPartita === 'function') salvaPartita();
        }
      }
      return false;
    }

    // Si cade (o i petali ricrescono): dissolvenza e ritorno all'inizio di quel pezzo.
    async _campiCadi(c, testo, cade = true) {
      const giro = this._giroMappa;
      bloccaMovimento();
      try {
        await new Promise(ok => setTimeout(ok, DURATA_PASSO_MS));
        if (typeof Suoni !== 'undefined') Suoni.fai(cade ? 'se_flee' : 'se_failure');
        if (cade && playerSprite) {
          if (followerSprite) followerSprite.setVisible(false);
          const s = playerSprite, sx = s.scaleX, sy = s.scaleY;
          await new Promise(ok => this.tweens.add({ targets: s, scaleX: 0.05, scaleY: 0.05, y: s.y - tileSize / 2, angle: 180, duration: 420, ease: 'Quad.easeIn', onComplete: ok, onStop: ok }));
          s.setVisible(false).setScale(sx, sy).setAngle(0);
        } else await new Promise(ok => setTimeout(ok, 350));
        const cam = this.cameras.main;
        cam.fadeOut(180, 0, 0, 0);
        await new Promise(ok => setTimeout(ok, 200));
        if (giro === this._giroMappa) {
          this._campiAzzera(c);
          this._posizionaPlayer(...c.inizio);
          this._aggiornaVisibilitaFollower();
          spawnGuard = { tx: c.inizio[0], ty: c.inizio[1] };
          this._aggiornaLatLon();
          this._aggiornaEventoVicino();
          attesaRilascioDirezione = true;
          if (typeof mostraToast === 'function') mostraToast(testo, 2200);
          if (typeof salvaPartita === 'function') salvaPartita();
        }
        cam.fadeIn(220, 0, 0, 0);
      } catch (e) {
        console.error('[Enigma] caduta', e);
        this.cameras.main.fadeIn(1);
      } finally {
        if (playerSprite) playerSprite.setVisible(true).setAngle(0);
        sbloccaMovimento();
      }
    }

    _campiAzzera(c) {
      c.dentro = false; c.lume = null;
      if (Enigmi.risolto(mappaCorrente, c.id)) return;
      for (const o of c.segni.values()) o.destroy();
      c.segni.clear();
      if (c.accese) c.accese = [];
      if (c.bruciati) c.bruciati = new Set();
    }

    _campiSegno(c, k, o) { if (c.segni.has(k)) c.segni.get(k).destroy(); c.segni.set(k, o); this._campiScena.push(o); return o; }

    /* ── Ariccia: le lastre della luna ── */
    _campiAccendiLuna(c, k) {
      const [tx, ty] = k.split(',').map(Number);
      c.accese.push(k);
      this._campiSegno(c, k, this.add.rectangle((tx + 0.5) * tileSize, (ty + 0.5) * tileSize, tileSize - 3, tileSize - 3, 0xffdc5a, 0.35).setStrokeStyle(2, 0xffe16e).setDepth(1.5));
    }
    _campiPassoLuna(c, tx, ty, t, prima) {
      const fatto = Enigmi.risolto(mappaCorrente, c.id);
      if (t === null) {
        if (!fatto && prima && ty < c.y0) {          // dall'altra parte: la strada resta accesa
          Enigmi.risolvi(mappaCorrente, c.id);
          Enigmi.salvaCampo(mappaCorrente, c.id, c.accese);
          if (typeof Suoni !== 'undefined') Suoni.fai('se_m_moonlight');
          if (typeof mostraToast === 'function') mostraToast('🌙 La strada della luna resta accesa.', 2400);
          if (typeof salvaPartita === 'function') salvaPartita();
        } else if (!fatto && prima) this._campiAzzera(c);
        return false;
      }
      const k = tx + ',' + ty;
      if (!prima) c.fase = null;
      if (c.accese.includes(k)) { c.fase = +t; return false; }
      const attesa = c.fase === null ? 0 : (c.fase + 1) % 4;
      if (!fatto && +t === attesa) {
        c.fase = +t;
        this._campiAccendiLuna(c, k);
        if (typeof Suoni !== 'undefined') Suoni.fai('se_select');
        return false;
      }
      this._campiSegno(c, 'buco', this.add.rectangle((tx + 0.5) * tileSize, (ty + 0.5) * tileSize, tileSize, tileSize, 0x04030a).setDepth(1.6));
      const buco = c.segni.get('buco');
      this._campiCadi(c, '🌑 Lastra sbagliata! Nuova, crescente, piena, calante: poi da capo.').then(() => buco.destroy());
      return true;
    }

    /* ── Genzano: l'infiorata ── */
    _campiFiamma(tx, ty) {
      for (const [colore, lato] of [[0xff5a1f, 24], [0xffd45a, 13]]) {
        const f = this.add.rectangle((tx + 0.5) * tileSize, (ty + 0.5) * tileSize, lato, lato, colore, 0.9).setDepth(15);
        this.tweens.add({ targets: f, y: f.y - 14, scaleX: 0.2, scaleY: 0.5, alpha: 0, duration: 380, onComplete: () => f.destroy() });
      }
    }
    _campiTile(c, tx, ty, indice) {
      const tex = this.textures.get('ts-pal-enigmi2'), n = 'pezzo' + indice;
      if (!tex.has(n)) tex.add(n, 0, (indice % 16) * 32, Math.floor(indice / 16) * 32, 32, 32);
      return this._campiSegno(c, tx + ',' + ty, this.add.image((tx + 0.5) * tileSize, (ty + 0.5) * tileSize, 'ts-pal-enigmi2', n).setDepth(1.5));
    }
    _campiCenere(c) {
      c.righe.forEach((r, y) => [...r].forEach((t, x) => { if (t !== '#') this._campiTile(c, c.x0 + x, c.y0 + y, +c.ev.props.tile_cenere); }));
    }
    _campiPassoPetali(c, tx, ty, t, prima) {
      if (Enigmi.risolto(mappaCorrente, c.id)) return false;
      const lasciata = c.qui;
      c.qui = t === null ? null : tx + ',' + ty;
      if (prima && lasciata) {
        const [lx, ly] = lasciata.split(',').map(Number);
        this._campiTile(c, lx, ly, +c.ev.props.tile_brace);
        this._campiFiamma(lx, ly);
      }
      if (t === null) {
        if (!prima) return false;
        if (tx === c.inizio[0] && ty === c.inizio[1]) { this._campiAzzera(c); return false; }
        this._campiCadi(c, '🌸 Hai lasciato dei petali spenti: ricrescono tutti!', false);
        return true;
      }
      if (c.bruciati.has(c.qui)) {
        this._campiCadi(c, '🔥 Scotta! I petali ricrescono: riparti da qui.', false);
        return true;
      }
      c.bruciati.add(c.qui);
      if (typeof Suoni !== 'undefined') Suoni.fai('se_m_ember', { volume: 0.35 });
      const petali = c.righe.join('').replace(/#/g, '').length;
      if (c.bruciati.size === petali) {
        Enigmi.risolvi(mappaCorrente, c.id);
        this._campiCenere(c);
        if (typeof Suoni !== 'undefined') Suoni.fai('se_m_petal_dance');
        if (typeof mostraToast === 'function') mostraToast('🌺 Infiorata completa! Il fuoco si spegne e la strada resta aperta.', 2600);
        if (typeof salvaPartita === 'function') salvaPartita();
        return false;
      }
      const ancora = Enigmi.VERSI.some(([a, b]) => {
        const v = this._campoCella(c, tx + a, ty + b);
        return v && v !== '#' && !c.bruciati.has((tx + a) + ',' + (ty + b));
      });
      if (!ancora) { this._campiCadi(c, '🔥 Nessun petalo vicino: ricrescono tutti, riparti da qui.', false); return true; }
      return false;
    }

    /* ── Rocca di Papa: i massi ── */
    _campiPiastre(c) {
      const o = [];
      c.righe.forEach((r, y) => [...r].forEach((t, x) => { if (t === 'x') o.push([c.x0 + x, c.y0 + y]); }));
      return o;
    }
    _campiPosaMassi() {
      for (const c of (this._campi || []).filter(q => q.specie === 'massi')) {
        const suoi = massiStato.filter(m => m.stanza === c.id);
        const dove = Enigmi.risolto(mappaCorrente, c.id) ? this._campiPiastre(c)
          : Enigmi.partita(mappaCorrente, c.id).map(v => v.split(',').map(Number));
        suoi.forEach((m, i) => { m.casa = m.casa || [m.tx, m.ty]; if (dove.length === suoi.length) [m.tx, m.ty] = dove[i]; });
      }
    }
    _campiMassoMosso(c) {
      const suoi = massiStato.filter(m => m.stanza === c.id);
      Enigmi.salvaCampo(mappaCorrente, c.id, suoi.map(m => m.tx + ',' + m.ty));
      const piastre = this._campiPiastre(c), su = ([x, y]) => suoi.some(m => m.tx === x && m.ty === y);
      if (piastre.every(su)) {
        Enigmi.risolvi(mappaCorrente, c.id);
        Enigmi.metti(mappaCorrente, 'sbarra_' + c.id, 1);
        this._enigmaMostra('sbarra_' + c.id, 350);
        if (typeof Suoni !== 'undefined') Suoni.fai('se_door');
        if (typeof mostraToast === 'function') mostraToast('🔔 Ogni masso è al suo posto: le sbarre si aprono!', 2600);
      } else if (piastre.some(([x, y]) => massiStato.some(m => m.tx === x && m.ty === y)) && typeof Suoni !== 'undefined') Suoni.fai('se_m_strength', { volume: 0.5 });
      if (typeof salvaPartita === 'function') salvaPartita();
    }

    // Gong (Rocca) e corno (Albano): rimettono a posto la stanza.
    async _campiRipristina(ev) {
      const c = (this._campi || []).find(q => q.id === ev.props.campo);
      if (!c) return;
      const gong = c.specie === 'massi', nome = gong ? 'Gong' : 'Corno del centurione';
      if (Enigmi.risolto(mappaCorrente, c.id)) { await mostraDialogo(nome, [gong ? 'Il gong vibra piano. Questa stanza è già risolta.' : 'Il corno tace. Questo cortile è già superato.']); return; }
      if (await mostraScelta(gong ? 'Suoni il gong? I massi di questa stanza tornano al loro posto.' : 'Suoni il corno? Le colonne di questo cortile tornano in piedi.', 'Sì', 'No') !== 1) return;
      if (typeof Suoni !== 'undefined') Suoni.fai(gong ? 'se_m_heal_bell' : 'se_m_uproar');
      Enigmi.salvaCampo(mappaCorrente, c.id, []);
      if (gong) {
        for (const m of massiStato.filter(q => q.stanza === c.id)) {
          [m.tx, m.ty] = m.casa;
          if (m.sprite) { this.tweens.killTweensOf(m.sprite); this.tweens.add({ targets: m.sprite, x: (m.tx + 0.5) * tileSize, y: (m.ty + 1) * tileSize, duration: 400, ease: 'Sine.easeInOut' }); }
        }
        await new Promise(ok => setTimeout(ok, 420));
      } else { c.cadute = {}; this._campiDisegnaColonne(c); this.cameras.main.shake(200, 0.004); }
    }

    /* ── Albano: le colonne ── */
    _campiDisegnaColonne(c) {
      for (const o of c.segni.values()) o.destroy();
      c.segni.clear();
      const libere = Enigmi.suoloColonne(c.righe, c.cadute), S = tileSize;
      c.righe.forEach((r, y) => [...r].forEach((t, x) => {
        const k = x + ',' + y, tx = c.x0 + x, ty = c.y0 + y;
        collGrid[ty][tx] = libere.has(k) ? 0 : 1;
        if (t !== 'I') return;
        const ev = eventiMappa.find(e => e.tipo === 'enigma' && e.props.azione === 'colonna' && e.tx === tx && e.ty === ty);
        const v = c.cadute[k];
        if (ev) ev.spento = v !== undefined;
        if (v === undefined) {
          // In piedi: il fusto sta sotto i personaggi, la cima li copre
          this._campiSegno(c, k, this._campiPezzoColonna('base', (tx + 0.5) * S, (ty + 1) * S).setDepth(15));
          this._campiSegno(c, k + 'c', this._campiPezzoColonna('cima', (tx + 0.5) * S, ty * S).setDepth(50));
        } else {
          const [a, b] = Enigmi.VERSI[v];
          this._campiSegno(c, k, this._campiPezzoColonna('ceppo', (tx + 0.5) * S, (ty + 1) * S).setDepth(2.1));
          this._campiSegno(c, k + 'c', this._campiPezzoColonna(a ? 'stesa_o' : 'stesa_v', (tx + 0.5 + a * 1.5) * S, (ty + 0.5 + b * 1.5) * S).setOrigin(0.5).setDepth(2.2));
        }
      }));
    }
    _campiPezzoColonna(pezzo, x, y) {
      const tex = this.textures.get('enigma-colonna');
      if (!tex.has('base')) for (const [n, ...r] of [['base', 0, 32, 32, 32], ['cima', 0, 0, 32, 32], ['intera', 0, 0, 32, 64], ['stesa_v', 32, 0, 32, 64], ['stesa_o', 64, 0, 64, 32], ['ceppo', 64, 32, 32, 32]]) tex.add(n, 0, ...r);
      return this.add.image(x, y, 'enigma-colonna', pezzo).setOrigin(0.5, 1).setScale(tileSize / 32);
    }
    async _campiSpingiColonna(ev) {
      const c = this._campoQui(ev.tx, ev.ty, 'colonne'), a = ev.tx - posTile.tx, b = ev.ty - posTile.ty;
      const v = Enigmi.VERSI.findIndex(([x, y]) => x === a && y === b);
      if (!c || v < 0) return;
      const x = ev.tx - c.x0, y = ev.ty - c.y0, k = x + ',' + y;
      if (!Enigmi.puoCadere(c.righe, c.cadute, x, y, v)) {
        if (typeof Suoni !== 'undefined') Suoni.fai('se_wall_hit');
        if (typeof mostraToast === 'function') mostraToast('🏛️ Da questa parte non c\'è spazio: la colonna non cade.', 2200);
        return;
      }
      const giro = this._giroMappa, S = tileSize;
      for (const q of [k, k + 'c']) { c.segni.get(q).destroy(); c.segni.delete(q); }
      const img = this._campiPezzoColonna('intera', (ev.tx + 0.5) * S, (ev.ty + 1) * S - 4).setDepth(40);
      this._campiScena.push(img);
      if (typeof Suoni !== 'undefined') Suoni.fai('se_m_strength');
      // Di lato ruota; verso l'alto o verso il basso si allunga sul pavimento
      const arrivo = a ? { angle: a * 90, y: img.y - S / 2 } : b < 0 ? { y: ev.ty * S, scaleY: img.scaleY * 1.1 } : { scaleY: -img.scaleY };
      await new Promise(ok => this.tweens.add({ targets: img, ...arrivo, duration: 520, ease: 'Quad.easeIn', onComplete: ok, onStop: ok }));
      if (giro !== this._giroMappa) return;
      img.destroy();
      c.cadute[k] = v;
      Enigmi.salvaCampo(mappaCorrente, c.id, Object.entries(c.cadute).map(([q, d]) => q + ',' + d));
      this._campiDisegnaColonne(c);
      if (typeof Suoni !== 'undefined') Suoni.fai('se_m_rock_throw');
      this.cameras.main.shake(180, 0.006);
    }

    /* ── Ariccia: il buio ── un velo nero con dei buchi di luce (a metà risoluzione: pesa poco) */
    _campiCreaBuio() {
      const ev = eventiMappa.find(e => e.tipo === 'enigma_campo' && e.props.specie === 'buio');
      if (!ev || Enigmi.valore(mappaCorrente, 'uscita')) return;   // con la medaglia Isa lascia le luci accese
      if (!this.textures.exists('enigma-luce')) {
        const tela = this.textures.createCanvas('enigma-luce', 128, 128), g = tela.getContext(), s = g.createRadialGradient(64, 64, 34, 64, 64, 64);
        s.addColorStop(0, 'rgba(255,255,255,1)'); s.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = s; g.fillRect(0, 0, 128, 128); tela.refresh();
      }
      const B = { fisse: String(ev.props.luci).split(';').map(l => l.split(',').map(Number)), ultimo: '' };
      B.velo = this.add.renderTexture(0, 0, mapW * tileSize / 2, mapH * tileSize / 2).setOrigin(0).setScale(2).setDepth(9000);
      B.occhi = this.add.graphics().setDepth(9001);
      B.pennello = this.make.image({ key: 'enigma-luce', add: false });
      this._campiScena.push(B.velo, B.occhi, B.pennello);
      this._campiBuio = B;
    }
    _campiSegueBuio() {
      const B = this._campiBuio;
      if (!B || !playerSprite || B.spento) return;
      if (Enigmi.valore(mappaCorrente, 'uscita')) {
        B.spento = true; B.occhi.clear();
        this.tweens.add({ targets: B.velo, alpha: 0, duration: 900 });
        return;
      }
      const S = tileSize, px = playerSprite.x / S - 0.5, py = playerSprite.y / S - 1;
      const c = this._campi.find(q => q.specie === 'vuoto' && q.righe.some(r => r.includes('L')));
      const vento = c && this._campoDentro(c, posTile.tx, posTile.ty);
      const luci = B.fisse.concat([[px, py, vento ? 1.05 : 2.6]]);
      if (vento && c.lume) luci.push([c.lume.tx, c.lume.ty, Math.max(1.2, 6.2 - c.lume.passi * 0.36)]);
      const firma = luci.slice(B.fisse.length).map(l => l.map(n => n.toFixed(2))).join('|');
      if (firma !== B.ultimo) {
        B.ultimo = firma;
        B.velo.clear(); B.velo.fill(0x04030a, 0.97);
        for (const [x, y, r] of luci) { B.pennello.setScale(r * S / 128); B.velo.erase(B.pennello, (x + 0.5) * S / 2, (y + 0.5) * S / 2); }
      }
      // Gli occhi di chi aspetta nel buio
      B.occhi.clear(); B.occhi.fillStyle(0xffe246, 1);
      for (const st of npcStato) {
        if (st.tipo !== 'trainer' || !st.sprite || /^gym_leader/.test(st.id || '') || trainerBattuti.has(st.id)) continue;
        const x = st.sprite.x, y = st.sprite.y, ex = x / S - 0.5, ey = y / S - 1;
        if (luci.some(l => Math.hypot(l[0] - ex, l[1] - ey) < l[2] * 0.7)) continue;
        B.occhi.fillRect(x - 5, y - S * 0.85, 3, 4); B.occhi.fillRect(x + 2, y - S * 0.85, 3, 4);
      }
    }

    /* ────────── VILLA ALDOBRANDINI, piani 3 e 5 (31 dic 2026) ──────────
       Oggetti Tiled: 'ponte_fragile' (rettangolo lungo tutto il ponte, regge un
       passaggio e poi brucia) e 'villa_leva' (casella: si attiva calpestandola).
       Ponti e gemme stanno nel livello "edifici", l'unico che qui si tocca. */
    _villaTile(tx, ty, nuovo) {
      const wx = tx * tileSize + tileSize / 2, wy = ty * tileSize + tileSize / 2;
      for (const o of layerObjects) {
        if (o.depth !== 2) continue;
        const t = o.layer.getTileAtWorldXY(wx, wy);
        if (!t) continue;
        const prima = { layer: o.layer, tx, ty, indice: t.index };
        if (nuovo === undefined) o.layer.removeTileAt(tx, ty); else o.layer.putTileAt(nuovo, tx, ty);
        return prima;
      }
      return null;
    }

    _villaTogliPonte(ev, conFiamme) {
      let k = 0;
      for (let ty = ev.ty0; ty <= ev.ty1; ty++) for (let tx = ev.tx0; tx <= ev.tx1; tx++) {
        collGrid[ty][tx] = 1;
        const via = () => { const p = this._villaTile(tx, ty); if (p) this._villaTolti.push(p); };
        if (!conFiamme) { via(); continue; }
        const giro = this._giroMappa;
        this.time.delayedCall(70 * k++, () => {
          if (giro !== this._giroMappa) return;   // si è già cambiata mappa
          for (const [colore, lato] of [[0xff5a1f, 30], [0xffd45a, 18]]) {
            const f = this.add.rectangle((tx + 0.5) * tileSize, (ty + 0.5) * tileSize, lato, lato, colore, 0.95).setDepth(15);
            this.tweens.add({ targets: f, y: f.y - 14, scaleX: 0.2, scaleY: 0.5, alpha: 0, duration: 420, onComplete: () => f.destroy() });
          }
          via();
        });
      }
      if (conFiamme && typeof Suoni !== 'undefined') Suoni.fai('se_m_ember');
    }

    // A ogni caricamento: ponti già bruciati, leve già attive, buio del sogno.
    _villaCarica() {
      this._villaTolti = []; this._villaPonte = null;
      for (const o of this._villaScena || []) o.destroy();
      this._villaScena = []; this._villaBuio = null;
      if (typeof Villa === 'undefined' || !Villa.dentro(mappaCorrente)) return;
      for (const ev of eventiMappa) {
        if (ev.tipo === 'ponte_fragile' && Villa.pontiBruciati().includes(ev.id)) this._villaTogliPonte(ev, false);
        if (ev.tipo === 'villa_leva' && stato.flags['villa3f_leva_' + ev.id]) this._villaTile(ev.tx, ev.ty, 67);
      }
      if (mappaCorrente === Villa.PIANO_SOGNO) this._villaCreaBuio();
    }

    _villaPasso() {
      if (typeof Villa === 'undefined' || mappaCorrente !== Villa.PIANO_LAVA) return;
      const { tx, ty } = posTile;
      if (stato.flags.villa3f_boss_sconfitto) {
        // Battuta Teodolinda i ponti tornano interi
        if (this._villaTolti.length) {
          for (const p of this._villaTolti) { p.layer.putTileAt(p.indice, p.tx, p.ty); collGrid[p.ty][p.tx] = 0; }
          this._villaTolti = [];
        }
        return;
      }
      for (const ev of eventiMappa) {
        if (ev.tipo !== 'villa_leva' || ev.tx !== tx || ev.ty !== ty || stato.flags['villa3f_leva_' + ev.id]) continue;
        stato.flags['villa3f_leva_' + ev.id] = true;
        this._villaTile(tx, ty, 67);
        if (typeof Suoni !== 'undefined') Suoni.fai('se_pin');
        const n = Villa.leve();
        if (typeof mostraToast === 'function') mostraToast(n < 3 ? `🔴 Leva attivata: ${n} su 3.` : '🟢 Tre leve su tre: il tasto di Teodolinda ora si può premere!', 3000);
        if (typeof salvaPartita === 'function') salvaPartita();
      }
      const sopra = eventiMappa.find(ev => ev.tipo === 'ponte_fragile' &&
        tx >= ev.tx0 && tx <= ev.tx1 && ty >= ev.ty0 && ty <= ev.ty1) || null;
      const lasciato = this._villaPonte;
      this._villaPonte = sopra;
      if (lasciato && lasciato !== sopra) {
        Villa.bruciaPonte(lasciato.id);
        this._villaTogliPonte(lasciato, true);
        if (typeof salvaPartita === 'function') salvaPartita();
      }
      if (!sopra) this._villaControllaBloccato();
    }

    // Nessun ponte raggiungibile e tasto non premibile: si rifà il piano.
    _villaControllaBloccato() {
      if (this._villaRiparto) return;
      const visti = new Set([posTile.tx + ',' + posTile.ty]), coda = [[posTile.tx, posTile.ty]];
      const tasto = eventiMappa.find(ev => ev.tipo === 'trigger_cutscene' && ev.props.cutscene_id === 'villa_aldobrandini_3f_sfida');
      while (coda.length) {
        const [x, y] = coda.pop();
        if (tasto && tasto.tx === x && tasto.ty === y && Villa.leve() === 3) return;
        if (eventiMappa.some(ev => ev.tipo === 'ponte_fragile' && x >= ev.tx0 && x <= ev.tx1 && y >= ev.ty0 && y <= ev.ty1)) return;
        for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          if (a < 0 || b < 0 || a >= mapW || b >= mapH || collGrid[b][a] === 1 || visti.has(a + ',' + b)) continue;
          visti.add(a + ',' + b); coda.push([a, b]);
        }
      }
      this._villaRiparto = true;
      bloccaMovimento();
      const riparti = async () => {
        // Sull'isola può esserci un allenatore: prima si finisce la lotta
        if (stato.incontroAttivo || dialogoInCorso || trainerSpotting) { setTimeout(riparti, 500); return; }
        if (mappaCorrente !== Villa.PIANO_LAVA || stato.flags.villa3f_boss_sconfitto) { this._villaRiparto = false; sbloccaMovimento(); return; }
        bloccaMovimento();
        try {
          if (typeof mostraDialogo === 'function') await mostraDialogo('Voce della Villa', ['Tutti i ponti intorno a te sono bruciati.', 'Il pavimento trema... la Villa ti riporta all\'inizio del piano.']);
          Villa.azzeraLava();
          await this.caricaMappa(Villa.PIANO_LAVA, undefined, undefined, 'da_villa_aldobrandini_2f');
          if (typeof salvaPartita === 'function') salvaPartita();
        } finally { this._villaRiparto = false; sbloccaMovimento(); }
      };
      setTimeout(riparti, 900);
    }

    // 5° piano: stelle nel vuoto e buio tutto intorno al giocatore.
    _villaCreaBuio() {
      const stelle = this.add.graphics().setDepth(0.5);
      for (let i = 0; i < 260; i++) {
        stelle.fillStyle([0xbeaaff, 0x7864dc, 0xffc8f0][i % 3], 0.9);
        stelle.fillRect((i * 197 + 31) % (mapW * tileSize), (i * i * 53 + i * 71) % (mapH * tileSize), i % 4 ? 2 : 3, 2);
      }
      this._villaScena.push(stelle);
      if (stato.flags.villa5f_boss_sconfitto) return;
      if (!this.textures.exists('villa-buio')) {
        const lato = 1024, tela = this.textures.createCanvas('villa-buio', lato, lato), c = tela.getContext();
        const g = c.createRadialGradient(lato / 2, lato / 2, 46, lato / 2, lato / 2, 108);
        g.addColorStop(0, 'rgba(6,2,26,0)'); g.addColorStop(1, 'rgba(6,2,26,0.93)');
        c.fillStyle = g; c.fillRect(0, 0, lato, lato); tela.refresh();
      }
      this._villaBuio = this.add.image(0, 0, 'villa-buio').setScale(2.6).setDepth(9000);
      this._villaScena.push(this._villaBuio);
      this._villaSegueBuio();
    }

    _villaSegueBuio() {
      if (!this._villaBuio || !playerSprite) return;
      this._villaBuio.setPosition(playerSprite.x, playerSprite.y - tileSize / 2);
      if (stato.flags.villa5f_boss_sconfitto) this._villaBuio.setVisible(false);
    }

    // I 3 cani leggendari al Lago di Nemi (Raikou/Entei/Suicune, piazzati
    // fianco a fianco — richiesta esplicita di Luca, sess. 12 set 2026):
    // versione "solo andata" del trattamento Latios/Latias (niente NPC che
    // avverte prima). Avvicinandosi a 2 caselle a QUALSIASI dei tre, TUTTI E
    // TRE scappano insieme per sempre e da quel momento sono in roaming su
    // tutta la mappa di gioco (stato.flags.caniLeggendariRoaming, vedi
    // _checkRoamingCaniLeggendari) — prima solo Suicune era davvero piazzato
    // sulla mappa, Raikou/Entei esistevano solo "narrativamente" nel roaming.
    async _suicuneScappaCutscene() {
      if (!stato.flags) stato.flags = {};
      stato.flags.caniLeggendariRoaming = true;   // subito: non deve poter ritriggerare
      bloccaMovimento();
      this.cameras.main.shake(350, 0.012);
      const trio = npcStato.filter(s =>
        s.tipo === 'leggendario_ambientale' && (s.legId === 243 || s.legId === 244 || s.legId === 245));
      for (const cane of trio) {
        if (!cane.sprite) continue;
        const spr = cane.sprite;
        this.tweens.add({
          targets: spr, alpha: 0, scale: (spr.scale || 1) * 1.4,
          duration: 400, ease: 'Quad.easeIn',
          onComplete: () => spr.destroy(),
        });
        const i = npcSprites.indexOf(spr);
        if (i >= 0) npcSprites.splice(i, 1);
      }
      for (const cane of trio) {
        const j = npcStato.indexOf(cane);
        if (j >= 0) npcStato.splice(j, 1);
      }
      await new Promise(r => setTimeout(r, 450));

      if (typeof salvaPartita === 'function') salvaPartita();
      if (typeof mostraDialogo === 'function') {
        await mostraDialogo('???', [
          'Un lampo, un ruggito e un balzo felino sono scomparsi tra gli alberi...',
          'I 3 fratelli leggendari sono scappati insieme, come sempre.',
        ]);
      }
      sbloccaMovimento();
    }

    _checkSuicuneTrigger() {
      if (mappaCorrente !== 'lago_nemi') return;
      if (typeof stato === 'undefined' || stato.incontroAttivo || dialogoInCorso || scenaInCorso) return;
      if (!stato.flags) stato.flags = {};
      if (stato.flags.caniLeggendariRoaming) return;
      const trio = npcStato.filter(s =>
        s.tipo === 'leggendario_ambientale' && (s.legId === 243 || s.legId === 244 || s.legId === 245));
      for (const cane of trio) {
        if (Math.max(Math.abs(posTile.tx - cane.tx), Math.abs(posTile.ty - cane.ty)) <= 2) {
          this._suicuneScappaCutscene();
          break;
        }
      }
    }

    // Roaming dei 3 cani leggendari (Raikou/Entei/Suicune), stesso schema di
    // _checkRoamingLatiosLatias, stessa proporzione (più raro, sono in tre
    // invece che in due). Abbassato insieme a Latios/Latias il 13 agosto.
    _checkRoamingCaniLeggendari() {
      if (typeof stato === 'undefined') return false;
      if (!stato.flags || !stato.flags.caniLeggendariRoaming) return false;
      const disponibili = [243, 244, 245].filter(id =>
        !(typeof legCatturato === 'function' && legCatturato(id)));
      if (disponibili.length === 0) return false;
      if (Math.random() >= 0.0004) return false;   // 0.04% per casella

      const scelto = disponibili[Math.floor(Math.random() * disponibili.length)];
      const nomi = { 243: 'Raikou', 244: 'Entei', 245: 'Suicune' };
      cooldownIncontro = PASSI_TREGUA;
      if (typeof triggeraLeggendarioRoaming === 'function') {
        triggeraLeggendarioRoaming(scelto, 45, nomi[scelto]);
      }
      return true;
    }

    // Porta lo sprite ESATTAMENTE sulla sua casella (annullando il tween di
    // movimento in corso): così al teletrasporto il personaggio non "anticipa".
    _snapPlayer() {
      if (!playerSprite || !scena) return;
      scena.tweens.killTweensOf(playerSprite);
      playerSprite.x = posTile.tx * tileSize + tileSize / 2;
      playerSprite.y = (posTile.ty + 1) * tileSize;
    }

    // Dentro un cluster, posTile è in coordinate GLOBALI (del cluster intero),
    // ma _caricaCluster si aspetta arrivoX/arrivoY LOCALI alla mappa membro
    // (li somma all'offset del box per ricavare la casella globale, vedi
    // "boxEntrata.offsetX + arrivoX"). Se si salva in mappaStack la coordinata
    // GLOBALE così com'è, al ritorno l'offset viene sommato una seconda volta:
    // il giocatore finisce fuori mappa (di solito il "centro" di fallback), non
    // sulla porta da cui era entrato. Va convertita in locale PRIMA di salvarla.
    _coordRitornoMappaStack(tx, ty) {
      if (clusterAttivo && clusterBoxes[mappaCorrente]) {
        const box = clusterBoxes[mappaCorrente];
        return { tx: tx - box.offsetX, ty: ty - box.offsetY };
      }
      return { tx, ty };
    }

    _gestisciPorta(ev) {
      if (transizioneAttiva) return;
      this._snapPlayer();
      const dest = ev.props.destinazione;
      if (!dest) return;
      const datiPorta = (typeof DATI_PORTE !== 'undefined') ? DATI_PORTE[dest] : null;

      // Salva posizione UN tile indietro dalla porta (così al ritorno non ri-entra)
      const backDx = facciata === 'right' ? -1 : facciata === 'left' ? 1 : 0;
      const backDy = facciata === 'down'  ? -1 : facciata === 'up'   ? 1 : 0;
      const returnTx = Math.max(0, Math.min(mapW - 1, posTile.tx + backDx));
      const returnTy = Math.max(0, Math.min(mapH - 1, posTile.ty + backDy));
      const ritorno = this._coordRitornoMappaStack(returnTx, returnTy);

      mappaStack.push({
        mappa: mappaCorrente,
        tx: ritorno.tx,
        ty: ritorno.ty,
        facciata,
      });

      if (datiPorta && datiPorta.mappa && MAPPE[datiPorta.mappa]) {
        const ax = datiPorta.arrivo_x ?? parseInt(ev.props.arrivo_x || '5', 10);
        const ay = datiPorta.arrivo_y ?? parseInt(ev.props.arrivo_y || '8', 10);
        const spawnId = ev.props.spawn_id || ev.props.spawnId || null;
        this.caricaMappa(datiPorta.mappa, ax, ay, spawnId, mappaCorrente);
      } else {
        const nome = (datiPorta && datiPorta.nome) ? datiPorta.nome : (dest || 'Interno');
        this._apriInternoFallback(nome);
      }
    }

    async _transizioneMappa(ev) {
      if (transizioneAttiva) return;

      // ── Cucitura interna a un cluster: la mappa di destinazione è già
      // renderizzata di fianco a quella corrente (stesso cluster), quindi il
      // warp è "spento" — il giocatore ci cammina sopra come terreno normale,
      // senza fade. Non tocca i warp verso interni ('porta') né quelli verso
      // mappe fuori dal cluster o in un altro cluster.
      if (clusterAttivo) {
        const destChiaveCucitura = risolviMappa(ev.props.destinazione);
        if (destChiaveCucitura && trovaCluster(destChiaveCucitura) === clusterAttivo) return;
      }

      // ── GATE: warp che si apre solo se una CONDIZIONE è soddisfatta ──
      // Proprietà Tiled "richiede"/"condizione": può essere un flag (es. "post_lega"),
      // la Lega, o un requisito di squadra in linguaggio naturale
      // (es. "legaCompletata e tre pokemon lotta in squadra"). Messaggio
      // personalizzabile con "messaggio_gate".
      const condW = ev.props.richiede || ev.props.condizione ||
                    (typeof ev.props.gate === 'string' ? ev.props.gate : null);
      if (condW) {
        const esito = verificaCondizione(condW);
        if (!esito.ok) {
          const msg = ev.props.messaggio_gate || esito.messaggio || '🔒 Non puoi ancora entrare qui.';
          if (typeof mostraToast === 'function') mostraToast(msg, 2800);
          return;
        }
      }

      // Fa "arrivare" il personaggio sulla casella prima di cambiare mappa
      // (evita il teletrasporto anticipato a metà animazione).
      this._snapPlayer();

      // Dentro un interno (Centro/Palestra/Market…): qualsiasi uscita SENZA
      // destinazione propria riporta al punto da cui sei entrato (usa lo
      // stack). Se il warp ha invece una "destinazione" esplicita (es. le
      // scale tra i piani di un dungeon multi-mappa come il rifugio GdF di
      // Marino, dove OGNI piano è "interno" ma i piani si collegano tra loro
      // e non solo verso l'esterno), va rispettata: si scende sotto, nel
      // ramo normale poco più in basso, invece di tornare sempre indietro.
      if (mappaInfo && mappaInfo.interno && !ev.props.destinazione) {
        transizioneAttiva = true;
        bloccato = true;
        if (mappaStack.length > 0) {
          const prev = mappaStack.pop();
          await this.caricaMappa(prev.mappa, prev.tx, prev.ty);
        } else {
          // RETE DI SICUREZZA: stack vuoto (es. una vecchia partita salvata
          // già "dentro" un interno, prima della correzione in
          // posizioneAttualeSalvabile) — invece di non fare nulla (il
          // giocatore restava bloccato dentro per sempre), torna allo spawn
          // di default di Borgata Tuscolana: mai più un vicolo cieco.
          console.warn('[Map] Uscita da interno senza mappaStack: torno allo spawn di default.');
          await this.caricaMappa('borgata_tuscolana');
        }
        transizioneAttiva = false;
        bloccato = false;
        return;
      }

      transizioneAttiva = true;
      bloccato = true;

      const dest = ev.props.destinazione;

      // Nessuna destinazione: torna alla mappa precedente (se c'è uno stack)
      if (!dest) {
        if (mappaStack.length > 0) {
          const prev = mappaStack.pop();
          await this.caricaMappa(prev.mappa, prev.tx, prev.ty);
        }
        transizioneAttiva = false;
        bloccato = false;
        return;
      }

      const chiaveDest = risolviMappa(dest);
      if (!chiaveDest) {
        console.warn('[Map] Destinazione non ancora disponibile:', dest);
        if (typeof mostraToast === 'function') mostraToast('🚧 Zona non ancora disponibile', 2000);
        transizioneAttiva = false;
        bloccato = false;
        return;
      }

      // spawn_id esplicito sul warp (se presente), altrimenti si usa la mappa
      // di provenienza per scegliere lo spawn giusto.
      const spawnId = ev.props.spawn_id || ev.props.spawnId || null;
      let ax = (ev.props.arrivo_x !== undefined) ? parseInt(ev.props.arrivo_x, 10) : undefined;
      let ay = (ev.props.arrivo_y !== undefined) ? parseInt(ev.props.arrivo_y, 10) : undefined;
      if (isNaN(ax)) ax = undefined;
      if (isNaN(ay)) ay = undefined;
      const sourceKey = mappaCorrente;

      // Se entriamo in un interno (Centro, palestra, villa…) ricordiamo da dove
      // veniamo, UN TILE indietro dalla porta, così uscendo non ci si rientra subito.
      if (MAPPE[chiaveDest] && MAPPE[chiaveDest].interno && chiaveDest !== mappaCorrente) {
        const bdx = facciata === 'right' ? -1 : facciata === 'left' ? 1 : 0;
        const bdy = facciata === 'down'  ? -1 : facciata === 'up'   ? 1 : 0;
        const rtx = Math.max(0, Math.min(mapW - 1, posTile.tx + bdx));
        const rty = Math.max(0, Math.min(mapH - 1, posTile.ty + bdy));
        const ritorno = this._coordRitornoMappaStack(rtx, rty);
        mappaStack.push({ mappa: mappaCorrente, tx: ritorno.tx, ty: ritorno.ty, facciata });
      }

      // Pad di teletrasporto (item 43 del mega-prompt, 10 ott 2026): stesso
      // oggetto warp di sempre, solo con la proprietà Tiled "teletrasporto"
      // in più — niente di nuovo da costruire per il blocco anti-rimbalzo
      // (il giocatore arriva sul pad di destinazione come su QUALSIASI
      // spawn, e spawnGuard — già esistente, riga ~2346 — impedisce già a
      // ogni warp di riscattare finché non ti sposti via e torni: è
      // ESATTAMENTE la regola "scatta solo rientrando dopo essere uscito"
      // richiesta, già garantita gratis dal sistema spawn/warp di sempre,
      // anche al caricamento di un salvataggio fermo su un pad). L'unica
      // cosa davvero nuova è il lampo visivo, per sentirlo diverso da una
      // porta normale.
      const eTeletrasporto = ev.props.teletrasporto === true || ev.props.teletrasporto === 'true';
      if (eTeletrasporto && this.cameras && this.cameras.main) this.cameras.main.flash(180, 255, 255, 255);

      await this.caricaMappa(chiaveDest, ax, ay, spawnId, sourceKey);
      transizioneAttiva = false;
    }

    // Mappe dei Boschi del Tuscolo dove Celebi può apparire
    _inBoschiTuscolo() {
      return ['tuscolo_ingresso', 'tuscolo_interno', 'tuscolo_versante', 'tuscolo_rovine',
              'tuscolo_profondo', 'boschetto_segreto'].includes(mappaCorrente);
    }

    // Celebi (251): nei Boschi del Tuscolo, dopo aver sconfitto Il Solitario,
    // 3% per ogni passo nell'erba alta. Restituisce true se è apparso.
    _checkCelebi() {
      if (typeof stato === 'undefined') return false;
      if (!this._inBoschiTuscolo()) return false;
      if (!stato.flags || !stato.flags.il_solitario_sconfitto) return false;
      if (typeof legCatturato === 'function' && legCatturato(251)) return false;
      if (typeof legScomparso === 'function' && legScomparso(251)) return false;
      if (Math.random() >= 0.03) return false;   // 3%

      cooldownIncontro = PASSI_TREGUA;
      if (typeof triggeraLeggendario === 'function') {
        triggeraLeggendario(251, 40, 'Celebi', {
          nome: '🌿 Boschi del Tuscolo',
          righe: [
            'Tra le foglie una luce verde danza nell\'aria…',
            'Un suono antico, come un richiamo dal passato.',
            'È Celebi! Si è mostrato a te!',
          ],
        });
      }
      return true;
    }

    // Roaming Latios/Latias (sessione 6 agosto, sbloccato dalla scena nel
    // Tunnel Roccioso 4F — vedi avviaLatiosLatiasScena): stesso schema di
    // _checkCelebi ma su QUALSIASI zona incontri di tutto il gioco, non una
    // mappa fissa. Pronto per Raikou/Entei in futuro (stesso pattern).
    // Tasso abbassato da 2% a 0.15% per casella (13 agosto, segnalato da
    // Luca: comparivano troppo spesso — 2% su ogni passo in erba li rendeva
    // quasi garantiti entro pochi passi, altro che roaming raro).
    _checkRoamingLatiosLatias() {
      if (typeof stato === 'undefined') return false;
      if (!stato.flags || !stato.flags.latiosLatiasRoaming) return false;
      const disponibili = [380, 381].filter(id =>
        !(typeof legCatturato === 'function' && legCatturato(id)));
      if (disponibili.length === 0) return false;
      if (Math.random() >= 0.0015) return false;   // 0.15% per casella

      const scelto = disponibili[Math.floor(Math.random() * disponibili.length)];
      cooldownIncontro = PASSI_TREGUA;
      if (typeof triggeraLeggendarioRoaming === 'function') {
        triggeraLeggendarioRoaming(scelto, 45, scelto === 381 ? 'Latios' : 'Latias');
      }
      return true;
    }

    _tentaIncontro(ev) {
      if (typeof stato === 'undefined' || stato.incontroAttivo) return;
      // Bosco del Signor Tuscolo (20 ott 2026, richiesta esplicita di Luca):
      // il Repellente non deve funzionare qui, a prescindere da quando è
      // stato attivato (anche se usato prima di entrare nel bosco).
      const repellenteDisattivato = (mappaCorrente === 'bosco_signor_tuscolo');
      if (!repellenteDisattivato && stato.repellentePassi && stato.repellentePassi > 0) return;

      // Celebi e il roaming hanno la priorità sull'incontro normale (eventi
      // rari, niente repellente).
      if (this._checkCelebi()) return;
      if (this._checkRoamingLatiosLatias()) return;
      if (this._checkRoamingCaniLeggendari()) return;

      const id = ev.id || ev.props.id || '';
      const dati = (typeof DATI_INCONTRI !== 'undefined') ? DATI_INCONTRI[id] : null;
      if (!dati) return;

      // Probabilità per casella (default 15% se la zona non la specifica)
      let prob = (dati.probabilita != null) ? dati.probabilita : PROB_INCONTRO;
      // Abilità del primo in squadra: Risplendi attira i selvatici, Tanfo li allontana.
      const capo = (stato.squadra || [])[0];
      if (capo && capo.abilitaChiave === 'illuminate') prob *= 1.5;
      if (capo && capo.abilitaChiave === 'stench') prob *= 0.5;
      if (Math.random() * 100 > prob) return;

      // Incontri differenziati giorno/notte (sess. 5 ott 2026, richiesta
      // esplicita di Luca): una zona può avere "pokemonNotte" in aggiunta a
      // "pokemon" — se è notte (21-06, stessa fascia di fasciaOraria) e la
      // zona ha un pool notturno, si usa quello invece del pool diurno.
      // Retrocompatibile: zone senza "pokemonNotte" restano identiche a
      // prima, a qualunque ora.
      const eNotte = typeof stato !== 'undefined' && stato.tempo &&
        typeof fasciaOraria === 'function' && fasciaOraria(stato.tempo.minuti) === 'notte';
      const pool = (eNotte && dati.pokemonNotte && dati.pokemonNotte.length) ? dati.pokemonNotte : dati.pokemon;
      if (!pool || pool.length === 0) return;
      // MOD 3: scelta PESATA. Ogni specie può avere "rate" (peso relativo:
      // comune ~25-30, raro ~8-15, rarissimo ~3-5). Se manca, peso di default 10.
      const totalePesi = pool.reduce((s, p) => s + (p.rate != null ? p.rate : 10), 0);
      let tiro = Math.random() * totalePesi;
      let scelto = pool[0];
      for (const p of pool) {
        tiro -= (p.rate != null ? p.rate : 10);
        if (tiro <= 0) { scelto = p; break; }
      }
      const livello = scelto.min + Math.floor(Math.random() * (scelto.max - scelto.min + 1));
      this._lottaSelvatica(scelto.id, livello, ev.tipo === 'acqua' || ev.tipo === 'trigger_surf');
    }

    // Fa partire la lotta con un selvatico (erba, grotta, acqua, canna da pesca).
    _lottaSelvatica(idPokemon, livello, acqua) {
      cooldownIncontro = PASSI_TREGUA;   // tregua prima del prossimo incontro
      stato.incontroAttivo = true;
      bloccaMovimento();
      if (typeof Battle !== 'undefined') {
        // Come nei giochi veri (4 dic 2026, richiesta esplicita di Luca): la
        // musica di lotta parte SUBITO, insieme all'effetto a schermo
        // (lampeggi + bande nere), e solo dopo si apre la schermata di lotta.
        if (typeof Musica !== 'undefined') Musica.suonaBattaglia('selvatico');
        this._transizioneIncontroSelvatico().then(() => {
          Battle.avvia({
            idPokemon,
            livello,
            sfondo: temaBattaglia({ acqua }),
            stato,
            onFine: (esito) => {
              stato.incontroAttivo = false;
              sbloccaMovimento();
              if (typeof salvaPartita === 'function') salvaPartita();
            },
          });
          this._chiudiTransizioneIncontro();
        });
      }
    }

    /* ── CANNA DA PESCA (2 gen 2027) — cosa abbocca sta in js/pesca.js ──
       Da riva, davanti all'acqua su cui si può usare Surf: si lancia, si aspetta
       e quando sulla testa esce il "!" si preme A (o si tocca lo schermo). */
    _latoAcqua() {
      const lati = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      const acqua = d => acquaSurf && acquaSurf.has((posTile.tx + lati[d][0]) + ',' + (posTile.ty + lati[d][1]));
      const lato = acqua(facciata) ? facciata : Object.keys(lati).find(acqua);
      return lato ? { lato, tx: posTile.tx + lati[lato][0], ty: posTile.ty + lati[lato][1] } : null;
    }

    async _pesca() {
      if (bloccato || stato.incontroAttivo || pescaInCorso) return;
      const qui = !surfAttivo && this._latoAcqua();
      if (!qui) {
        mostraToast(surfAttivo ? '🎣 Torna a riva per pescare.' : '🎣 Mettiti davanti all\'acqua dove si può usare Surf.', 2600);
        return;
      }
      const ev = eventiMappa.find(e => e.tipo === 'trigger_surf' && (e.w > 0 && e.h > 0
        ? qui.tx >= e.tx0 && qui.tx <= e.tx1 && qui.ty >= e.ty0 && qui.ty <= e.ty1 : e.tx === qui.tx && e.ty === qui.ty));
      const idAcqua = ev ? (ev.id || ev.props.id) : '';
      const suona = n => { if (typeof Suoni !== 'undefined') Suoni.fai(n); };
      const fermo = () => { if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true); };
      pescaInCorso = true;
      bloccaMovimento();
      biciAttiva = false;
      facciata = qui.lato;
      let preso = null, ancora = true;
      while (ancora && !preso) {
        playerSprite.anims.play(`${genereGiocatore}-fish-idle-${facciata}`, true);
        suona('se_m_bubble2');
        const esito = await this._attesaLenza(Pesca.abbocca());
        if (esito === 'preso') { preso = Pesca.estrai(idAcqua, this._chiaveMappaPerCella(qui.tx, qui.ty) || mappaCorrente); break; }
        fermo();
        const frase = { niente: 'Non abbocca niente...', presto: 'Troppo presto! È scappato.', tardi: 'Troppo tardi! È scappato.' }[esito];
        ancora = (await mostraScelta(`${frase} Lanci di nuovo?`, 'Sì', 'No')) === 1;
      }
      fermo();
      pescaInCorso = false;
      if (!preso) { sbloccaMovimento(); return; }
      suona('se_pin');
      await mostraDialogo('', ['Ha abboccato!']);
      this._lottaSelvatica(preso.id, preso.livello, true);
    }

    // L'attesa: puntini sopra la testa, poi il "!". Risposte: 'preso', 'presto', 'tardi', 'niente'.
    _attesaLenza(abbocca) {
      return new Promise(resolve => {
        const k = tileSize / 32, x = playerSprite.x, y = playerSprite.y - 56 * k;
        const bolla = this.add.rectangle(x, y, 38 * k, 24 * k, 0xffffff).setStrokeStyle(2 * k, 0x283040).setDepth(10000.6);
        const testo = this.add.text(x, y, '.', { fontFamily: 'Arial', fontSize: Math.round(20 * k) + 'px', fontStyle: 'bold', color: '#283040' })
          .setOrigin(0.5).setDepth(10000.7);
        const inizio = this.time.now, morso = 1400 + Math.random() * 2400;
        let fase = 'attesa', giro = null;
        const fine = esito => {
          if (!giro) return;
          giro.remove(); giro = null;
          window.removeEventListener('keydown', tasto, true);
          for (const t of ['pointerdown', 'click']) window.removeEventListener(t, tocco, true);
          bolla.destroy(); testo.destroy();
          resolve(esito);
        };
        const tira = () => {
          if (fase === 'morso') fine('preso');
          else if (this.time.now - inizio > 600) fine('presto');   // il tocco del lancio non conta
        };
        const tasto = e => {
          if (!['a', ' ', 'enter'].includes((e.key || '').toLowerCase())) return;
          e.preventDefault(); e.stopImmediatePropagation();
          if (!e.repeat) tira();
        };
        const tocco = e => { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'pointerdown') tira(); };
        window.addEventListener('keydown', tasto, true);
        for (const t of ['pointerdown', 'click']) window.addEventListener(t, tocco, true);
        giro = this.time.addEvent({ delay: 60, loop: true, callback: () => {
          const t = this.time.now - inizio;
          if (fase === 'attesa') {
            testo.setText('.'.repeat(1 + Math.floor(t / 400) % 3));
            if (t < morso) return;
            if (!abbocca) { fine('niente'); return; }
            fase = 'morso';
            testo.setText('!').setColor('#d83828');
            if (typeof Suoni !== 'undefined') Suoni.fai('se_pin');
            this.tweens.add({ targets: [bolla, testo], y: y - 6 * k, duration: 90, yoyo: true });
          } else if (t > morso + 1100) fine('tardi');   // un secondo abbondante: si gioca anche dal telefono
        } });
      });
    }

    // Effetto a schermo dell'incontro selvatico (4 dic 2026, richiesta
    // esplicita di Luca), sullo stile di Rosso Fuoco/Smeraldo: lo schermo
    // lampeggia 2 volte, poi bande nere orizzontali entrano alternate da
    // sinistra e da destra fino a coprire tutto. Il velo nero resta sopra la
    // schermata di lotta finché non è pronta, poi sfuma
    // (_chiudiTransizioneIncontro). Con "Animazioni lotta: No" nelle Opzioni
    // si salta tutto.
    _transizioneIncontroSelvatico() {
      return new Promise(resolve => {
        if (stato && stato.opzioni && stato.opzioni.animazioniBattaglia === false) { resolve(); return; }
        const vecchio = document.getElementById('transizione-incontro');
        if (vecchio) vecchio.remove();
        const velo = document.createElement('div');
        velo.id = 'transizione-incontro';
        velo.style.cssText = 'position:fixed;inset:0;z-index:2500;pointer-events:none;overflow:hidden;';
        const lampo = document.createElement('div');
        lampo.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;';
        velo.appendChild(lampo);
        const BANDE = 8;
        const bande = [];
        for (let i = 0; i < BANDE; i++) {
          const banda = document.createElement('div');
          const daSinistra = i % 2 === 0;
          banda.style.cssText =
            `position:absolute;left:0;width:100%;top:${(i * 100 / BANDE)}%;` +
            `height:${(100 / BANDE) + 0.5}%;background:#000;` +
            `transform:translateX(${daSinistra ? '-100%' : '100%'});` +
            'transition:transform 420ms ease-in;';
          velo.appendChild(banda);
          bande.push(banda);
        }
        document.body.appendChild(velo);

        // Fase 1: due lampeggi rapidi (scuro/chiaro), ~600 ms in tutto
        const passiLampo = [0.75, 0, 0.75, 0];
        let n = 0;
        const timerLampo = setInterval(() => {
          lampo.style.opacity = String(passiLampo[n]);
          n++;
          if (n >= passiLampo.length) {
            clearInterval(timerLampo);
            // Fase 2: le bande nere si chiudono
            requestAnimationFrame(() => bande.forEach(b => { b.style.transform = 'translateX(0)'; }));
            setTimeout(resolve, 470);
          }
        }, 150);
      });
    }

    // Toglie il velo nero dell'incontro, con una breve sfumatura, quando la
    // schermata di lotta è già sotto (vedi _transizioneIncontroSelvatico).
    _chiudiTransizioneIncontro() {
      const velo = document.getElementById('transizione-incontro');
      if (!velo) return;
      // Aspetta che la schermata di lotta sia davvero visibile (i dati del
      // Pokémon possono metterci un attimo a caricarsi), al massimo 5 s.
      const t0 = Date.now();
      const controlla = () => {
        const lotta = document.getElementById('schermata-battaglia');
        const pronta = lotta && !lotta.classList.contains('nascosto');
        if (!pronta && Date.now() - t0 < 5000) { setTimeout(controlla, 60); return; }
        setTimeout(() => {
          velo.style.transition = 'opacity 300ms ease-out';
          velo.style.opacity = '0';
          setTimeout(() => velo.remove(), 320);
        }, 200);
      };
      controlla();
    }

    // Cono visivo dei trainer, controllato ogni frame nella direzione corrente (Fix 4).
    // F9.5 (2 settembre 2026, Fase 1 "trigger" della lotta in doppio): ora si
    // raccolgono TUTTI i trainer che vedono il giocatore nello stesso istante,
    // non solo il primo. Se sono 2+, è la lotta in doppio (vedi _trainerSpottaDoppia);
    // se è 1 solo, comportamento identico a prima (nessuna regressione).
    _controllaTrainerVista() {
      if (typeof stato === 'undefined' || stato.incontroAttivo) return;
      if (transizioneAttiva || bloccato || trainerSpotting) return;
      if (typeof DATI_TRAINER === 'undefined') return;
      // Opzione TEST (menu ☰, sessione 6 agosto): disattiva solo la sfida
      // automatica "a vista" — parlandoci direttamente ([A]) si può comunque
      // testare la lotta di un singolo allenatore quando serve.
      if (stato.flags && stato.flags.testNoTrainerChallenge) return;

      const visti = [];

      for (const st of npcStato) {
        if (st.tipo !== 'trainer' || st.nascosto) continue;
        const id = st.id;
        if (!id) continue;
        if (trainerBattuti.has(id)) continue;
        if (typeof stato.allenatoriBattuti !== 'undefined' &&
            stato.allenatoriBattuti.includes(id)) {
          trainerBattuti.add(id);
          continue;
        }
        // I 2 rivali di Via Vittoria 5F dopo la cutscene finale (22 ott
        // 2026): quello che "saluta e sparisce" non è mai stato battuto
        // (niente flagVittoria), quindi senza questo controllo resterebbe
        // sfidabile a vista per sempre dopo un ricaricamento della mappa.
        if (RIVALI_DUO_VIA_VITTORIA.has(id) && _duoRivaliViaVittoriaFinita() &&
            id === _rivaleViaVittoriaSalutaESparisce()) continue;

        const dati = DATI_TRAINER[id];
        if (!dati) continue;

        // vista 0 (o assente sul capopalestra) = NESSUNA linea visiva: si sfida
        // solo parlandoci con [A], non passandoci davanti.
        let vRaw = st.ev.props.vista;
        if (vRaw === undefined || vRaw === '') vRaw = dati.vista;
        const vista = parseInt(vRaw, 10);
        if (!vista || vista <= 0) continue;

        // Allenatore con `fermo: true` (Villa, 31 dic 2026): non ti viene
        // incontro e non ti ferma mentre scivoli sul ghiaccio, ti sfida solo
        // quando sei fermo sulla sua linea.
        const fermo = this._trainerFermo(st);
        if (fermo && (scivolandoGhiaccio || (giocatoreInMovimento && ghiaccioTiles && ghiaccioTiles.size))) continue;

        const { dx, dy } = this._dirDelta(st.dir);
        if (dx === 0 && dy === 0) continue;

        // Scansiona in linea retta finché non incontra un muro o il giocatore
        let visto = false;
        for (let d = 1; d <= vista; d++) {
          const cx = st.tx + dx * d, cy = st.ty + dy * d;
          if (cx < 0 || cy < 0 || cx >= mapW || cy >= mapH) break;
          if (collGrid && collGrid[cy] && collGrid[cy][cx] === 1) break;
          if (cx === posTile.tx && cy === posTile.ty) { visto = true; break; }
        }

        if (visto) visti.push({ st, id, dati });
      }

      if (visti.length === 0) return;
      // Con un allenatore `fermo` niente lotta in doppio: uno alla volta.
      if (visti.length === 1 || visti.some(v => this._trainerFermo(v.st))) {
        this._trainerSpotta(visti[0].st, visti[0].id, visti[0].dati);
        return;
      }
      // 2+ trainer vedono il giocatore nello stesso istante → lotta in doppio.
      // Per ora si prendono solo i primi due (il caso "3+ in doppio" non esiste
      // nel design attuale, vedi CLAUDE.md: solo 2 avversari alla volta).
      this._trainerSpottaDoppia(visti[0], visti[1]);
    }

    _trainerFermo(st) {
      const f = st && st.ev && st.ev.props.fermo;
      return f === true || f === 'true';
    }

    // Il trainer ti ha avvistato: "!" sopra la testa, poi cammina verso di te
    // fino a esserti accanto, infine parte la lotta (tu resti bloccato).
    async _trainerSpotta(st, id, dati) {
      if (trainerSpotting) return;
      trainerSpotting = true;
      // Bug corretto 28 ott 2026 (segnalato da Luca: "hanno tutti vista ma
      // quando mi incrociano non parte"): trainerSpotting è un lucchetto
      // GLOBALE condiviso da 5 sequenze diverse (avvistamento singolo/
      // doppio/vista/prossimità) — se una di queste lanciava un'eccezione a
      // metà (es. un NPC spostato che rompe _passoTrainer/_liberoPerNPC), il
      // reset a false non veniva mai eseguito e restava bloccato COSÌ per
      // tutto il resto della sessione: non un trainer solo, TUTTI, su TUTTE
      // le mappe, perché _controllaTrainerVista() stessa si rifiuta di
      // procedere finché trainerSpotting è true. try/finally garantisce che
      // si sblocchi sempre, anche se qualcosa va storto nel mezzo.
      try {
        bloccaMovimento();
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);

        this._musicaAvvistamento(dati, st.ev);
        await this._mostraEsclamazione(st);

        // Cammina in linea retta nella direzione in cui guarda, fino ad essere
        // adiacente al giocatore (la casella davanti diventa quella del player).
        const { dx, dy } = this._dirDelta(st.dir);
        let guard = this._trainerFermo(st) ? 30 : 0;   // `fermo`: sfida da dov'è
        while (guard++ < 30) {
          const nx = st.tx + dx, ny = st.ty + dy;
          if (nx === posTile.tx && ny === posTile.ty) break;   // sei davanti a lui
          if (!this._liberoPerNPC(nx, ny, st)) break;          // ostacolo imprevisto
          await this._passoTrainer(st, nx, ny);
        }
        if (st.sprite) this._setNpcFrame(st.sprite, st.dir, false);
      } finally {
        trainerSpotting = false;
      }
      this._avviaLottaTrainer(id, dati, st.ev);
    }

    // F9.5 Fase 1 (2 settembre 2026): due trainer avvistano il giocatore nello
    // stesso istante → si avvicinano ENTRAMBI in parallelo (non in sequenza).
    // Fase 2 (motore Battle 2v2 vero, js/battle.js Battle.avviaDoppia): vedi
    // _avviaLottaTrainerDoppia più sotto, chiamata a fine avvicinamento.
    async _trainerSpottaDoppia(a, b) {
      if (trainerSpotting) return;
      trainerSpotting = true;
      // Stesso fix 28 ott 2026 di _trainerSpotta (vedi commento lì): reset
      // sempre garantito anche su eccezione a metà avvicinamento.
      try {
        bloccaMovimento();
        if (playerSprite) playerSprite.anims.play(this._animKeyPlayer('idle', facciata), true);

        this._musicaAvvistamento(a.dati, a.st.ev);
        await Promise.all([this._mostraEsclamazione(a.st), this._mostraEsclamazione(b.st)]);

        // Avvicinamento in parallelo: entrambi camminano verso il giocatore finché
        // non gli sono adiacenti (stessa logica di _trainerSpotta, ma per due).
        const avvicina = async (st) => {
          const { dx, dy } = this._dirDelta(st.dir);
          let guard = 0;
          while (guard++ < 30) {
            const nx = st.tx + dx, ny = st.ty + dy;
            if (nx === posTile.tx && ny === posTile.ty) break;
            if (!this._liberoPerNPC(nx, ny, st)) break;
            await this._passoTrainer(st, nx, ny);
          }
          if (st.sprite) this._setNpcFrame(st.sprite, st.dir, false);
        };
        await Promise.all([avvicina(a.st), avvicina(b.st)]);
      } finally {
        trainerSpotting = false;
      }
      this._avviaLottaTrainerDoppia(a, b);
    }

    // Lotta in doppio vera (Fase 2, Battle.avviaDoppia): "a" e "b" sono le
    // voci { st, id, dati } raccolte da _controllaAvvistamentoTrainer per i
    // 2 allenatori che hanno visto il giocatore nello stesso istante.
    _avviaLottaTrainerDoppia(a, b) {
      stato.incontroAttivo = true;
      bloccaMovimento();

      const risolviAllenatore = (v) => {
        const rivaleGiusto = risolviRivaleGiusto(v.dati, v.st.ev);
        const nomeLotta = (rivaleGiusto && rivaleGiusto.nome) ||
          v.dati.nome || (v.st.ev && v.st.ev.nome) || v.id;
        let squadra = v.dati.squadra;
        if (v.dati.rivale && v.st.ev && typeof costruisciSquadraRivale === 'function') {
          squadra = costruisciSquadraRivale(
            v.st.ev.props.tappa || 1, parseInt(v.st.ev.props.asso_livello, 10) || null, rivaleGiusto);
        }
        return {
          nome: nomeLotta, squadra, ...aspettoLotta(v.dati, v.st.ev, rivaleGiusto),
          dialogoSconfitta: v.dati.dialogo_dopo || '',
          premioSoldi: v.dati.premio || 100,
        };
      };
      const allenatoreA = risolviAllenatore(a);
      const allenatoreB = risolviAllenatore(b);

      const dopoDialoghi = () => {
        Battle.avviaDoppia({
          allenatori: [allenatoreA, allenatoreB],
          stato,
          onFine: (esito) => {
            stato.incontroAttivo = false;
            let gestitoAltrove = false;
            if (esito === 'vittoria') {
              // Bookkeeping per ENTRAMBI gli allenatori (stessa logica della
              // lotta singola, vedi _applicaEsitoTrainer): medaglia/flag/
              // trainerBattuti valgono per ciascuno indipendentemente.
              const g1 = this._applicaEsitoTrainer(a.id, a.dati, a.st.ev);
              const g2 = this._applicaEsitoTrainer(b.id, b.dati, b.st.ev);
              gestitoAltrove = g1 || g2;
            }
            if (!gestitoAltrove) {
              sbloccaMovimento();
              if (typeof salvaPartita === 'function') salvaPartita();
            }
          },
        });
      };

      if (typeof mostraDialogo === 'function') {
        const dialogoA = righeDialogo(a.dati.dialogo_prima, 'Preparati a lottare!');
        const dialogoB = righeDialogo(b.dati.dialogo_prima, 'Preparati a lottare!');
        mostraDialogo(allenatoreA.nome, dialogoA)
          .then(() => mostraDialogo(allenatoreB.nome, dialogoB))
          .then(dopoDialoghi);
      } else {
        dopoDialoghi();
      }
    }

    // Musica "un allenatore ti ha visto" (4 dic 2026, richiesta esplicita di
    // Luca): parte al "!" o quando gli parli, e resta finché non inizia la
    // lotta (Battle.avvia passa poi alla musica di lotta). Capipalestra,
    // Superquattro, Campione e rivale ne sono esclusi: hanno già il loro tema.
    _musicaAvvistamento(dati, ev) {
      if (typeof Musica === 'undefined' || !dati) return;
      if (dati.palestraId || dati.superquattro || dati.campioneLega || dati.rivale) return;
      const sprite = (ev && ev.props && ev.props.sprite) || dati.sprite || '';
      Musica.suonaIncontroAllenatore(sprite, dati.nome || '');
    }

    // Mostra un "!" giallo sopra il trainer per un attimo.
    _mostraEsclamazione(st) {
      return new Promise(resolve => {
        let txt = null;
        if (typeof Suoni !== 'undefined') Suoni.fai('se_pin');
        if (scena && st.sprite) {
          txt = scena.add.text(st.sprite.x, st.sprite.y - tileSize * 1.4, '!', {
            fontSize: '28px', fontStyle: 'bold', color: '#ffe14d',
            stroke: '#000', strokeThickness: 5,
          }).setOrigin(0.5, 1).setDepth(100);
        }
        setTimeout(() => { if (txt) txt.destroy(); resolve(); }, 650);
      });
    }

    // Un passo del trainer verso (nx,ny) con animazione; risolve a fine tween.
    // NON rimette il frame in posa ferma a ogni singolo passo: chi chiama
    // questa funzione in un ciclo (più passi di fila) deve farlo UNA volta
    // sola, alla fine di TUTTA la camminata (vedi _camminaVersoGiocatore,
    // _cutscenaMuoviNpc, _trainerSpotta, _trainerSpottaDoppia). Farlo a ogni
    // passo faceva ripartire l'animazione da capo ogni 170ms: il ciclo a 4
    // frame non arrivava mai oltre la prima posa, dando l'effetto "cammina
    // sempre con lo stesso braccio avanti" segnalato da Luca.
    _passoTrainer(st, nx, ny) {
      return new Promise(resolve => {
        st.tx = nx; st.ty = ny;
        this._setNpcFrame(st.sprite, st.dir, true);          // frame "in cammino"
        if (!st.sprite || !scena) { resolve(); return; }
        const px = nx * tileSize + tileSize / 2;
        const py = (ny + 1) * tileSize;
        scena.tweens.add({
          targets: st.sprite, x: px, y: py, duration: 170, ease: 'Linear',
          onComplete: () => { resolve(); },
        });
      });
    }

    // Bookkeeping post-vittoria per UN allenatore (medaglia/flag/palestraId/
    // trainerBattuti/cura/eventi speciali): estratto da _avviaLottaTrainer
    // così sia la lotta singola sia quella in doppio (2 allenatori insieme,
    // _trainerSpottaDoppia più sotto) chiamano la STESSA logica, una volta
    // per allenatore, senza duplicarla. Ritorna true se il chiamante NON deve
    // fare lui stesso sbloccaMovimento()/salvaPartita() (caso palestraId: il
    // dialogo della medaglia gestisce da sé blocco/sblocco e salva già lui).
    _applicaEsitoTrainer(id, dati, ev) {
      // Bug segnalato da Luca (18 ott 2026): le "catene" (prossimaLotta, es.
      // famiglia_laghi_1→2→3→4) arrivano qui con "id" = ULTIMO della catena
      // (famiglia_laghi_4), ma il giocatore ha interagito con l'oggetto
      // Tiled "famiglia_laghi_1" (ev.id, resta lo stesso per tutta la
      // catena perché ev non cambia mai tra una lotta e la successiva).
      // Segnando "battuto" solo l'ultimo anello, il primo (quello vero,
      // controllato all'interazione via ev.id) non risultava MAI battuto
      // → risfida infinita di tutta la catena. Si segna battuto l'id
      // FISICO (ev.id se c'è, altrimenti id per le lotte senza un oggetto
      // sulla mappa, es. dentro una cutscene).
      const idFisico = (ev && ev.id) || id;
      trainerBattuti.add(idFisico);
      Villa.premioPreso(idFisico);
      if (!stato.allenatoriBattuti) stato.allenatoriBattuti = [];
      if (!stato.allenatoriBattuti.includes(idFisico)) stato.allenatoriBattuti.push(idFisico);
      if (!stato.allenatoriBattutiGiorno) stato.allenatoriBattutiGiorno = {};
      stato.allenatoriBattutiGiorno[idFisico] = (stato.tempo && stato.tempo.giorno) || 0;
      // Capopalestra: assegna medaglia + alza il level cap (logica in app.js).
      // Il dialogo della medaglia gestisce da sé il blocco/sblocco movimento.
      if (dati.palestraId) Traguardi.capoBattuto(dati.palestraId);
      if (dati.palestraId && typeof vinciPalestraTiled === 'function') {
        vinciPalestraTiled(dati.palestraId);
        // Camilla (Genzano, 8ª palestra): appena vinta, diventa "pronta a
        // uscire" — l'NPC compare da questo momento (non prima, non si
        // vedeva già lì per tutto il gioco) e la cutscene la fa camminare
        // fuori quando attraversi il trigger davanti alla palestra.
        if (dati.palestraId === 'genzano') {
          if (!stato.flags) stato.flags = {};
          stato.flags.camilla_pronta_uscita = true;
        }
        // Ariccia è la 7ª palestra: appena la vinci, la Sagra della Porchetta
        // "finisce" (richiesta esplicita di Luca) — i grunt GdF che bloccano
        // la strada verso Genzano per finta ("la porchetta viene prima di
        // tutto") si tolgono di mezzo. Il gioco non lo dice mai esplicitamente
        // al giocatore: lo capisce solo continuando ad avanzare.
        if (dati.palestraId === 'ariccia') {
          if (!stato.flags) stato.flags = {};
          stato.flags.sagra_ariccia_finita = true;
        }
        if (typeof salvaPartita === 'function') salvaPartita();
        return true;
      }
      // Flag di vittoria opzionale (es. il rivale setta "rivale_tuscolo_battuto")
      if (dati.flagVittoria) {
        if (!stato.flags) stato.flags = {};
        stato.flags[dati.flagVittoria] = true;
        // Oggetto-chiave in premio alla vittoria (es. password_3 di Ginevra).
        if (dati.oggettoChiaveVittoria && typeof OGGETTI_CHIAVE !== 'undefined' && OGGETTI_CHIAVE[dati.oggettoChiaveVittoria]) {
          if (!stato.inventario) stato.inventario = { chiave: {} };
          if (!stato.inventario.chiave) stato.inventario.chiave = {};
          stato.inventario.chiave[dati.oggettoChiaveVittoria] = true;
          const defOgg = OGGETTI_CHIAVE[dati.oggettoChiaveVittoria];
          if (typeof mostraToast === 'function') mostraToast(`${defOgg.icona || '🔑'} Hai ottenuto: ${defOgg.nome}!`, 3500);
        }
        // Le 2 delle 3 parti password del Rifugio GdF di Marino passano da
        // qui (Michela → museo_nemi_password, Ginevra → abbazia_password,
        // sess. 8 set 2026): dopo ognuna, controlla se ora ci sono tutte e 3.
        this._controllaPasswordRifugio();
        // Pokémon in premio a scelta (es. Maestro del Dojo: Hitmonchan o
        // Hitmonlee Lv45, richiesta di Luca 6 ott 2026) — una tantum, il
        // flagVittoria stesso impedisce di rivincere e riscegliere. Non la
        // aspettiamo (this._applicaEsitoTrainer resta sincrona: il chiamante
        // in alcuni punti usa il suo valore di ritorno true/false — vedi
        // "gestitoAltrove" — renderla async lo romperebbe lì), la scelta
        // del Pokémon va comunque in scena subito dopo grazie al suo stesso
        // overlay (mostraSceltaLista), non serve bloccare questa funzione.
        if (dati.scelteVittoriaPokemon && dati.scelteVittoriaPokemon.length > 0) {
          this._offriSceltaPokemon(dati.scelteVittoriaPokemon, dati.livelloVittoriaPokemon || 5);
        }
      }
      // Permesso MN in premio alla vittoria (es. il Trainer della Casa
      // Segreta nella Zona Safari dona il permesso Volo — sess. 14 ott
      // 2026, richiesta esplicita di Luca). Campo generico riusabile da
      // qualunque trainer futuro che debba sbloccare una MN fuori da una
      // palestra (vinciPalestra/mnDonata gestisce già il caso palestra).
      if (dati.mnVittoria && typeof stato !== 'undefined') {
        if (!stato.mn) stato.mn = {};
        if (!stato.mn[dati.mnVittoria]) {
          stato.mn[dati.mnVittoria] = true;
          // Stesso bug del 18 ott 2026 (vedi _concediOggettoMN in js/app.js),
          // ritrovato qui il 19 ott: anche questo percorso dava solo il
          // permesso, mai l'oggetto nello zaino.
          if (typeof _concediOggettoMN === 'function') _concediOggettoMN(dati.mnVittoria);
          const NOMI_MN = { surf: 'Surf', taglio: 'Taglio', volo: 'Volo', forza: 'Forza',
                             spaccaroccia: 'Spaccaroccia', cascata: 'Cascata', sub: 'Sub' };
          if (typeof mostraToast === 'function')
            mostraToast(`🎁 Hai ottenuto il permesso di usare la MN ${NOMI_MN[dati.mnVittoria] || dati.mnVittoria}!`, 3500);
        }
      }
      // Campione della Lega sconfitto: fine del gioco principale, sblocca il
      // post-game (Bunkerino/CoTrAL, leggendari post-Lega, ecc. — vedi CLAUDE.md).
      if (dati.campioneLega) {
        if (!stato.flags) stato.flags = {};
        // Finale vero (19 ott 2026, richiesta esplicita di Luca): SOLO la
        // primissima vittoria (legaCompletata era ancora false) fa partire
        // la cutscene finale — una risfida successiva non la ripete.
        // Gestisce da sé blocco/sblocco movimento, cambio mappa e
        // salvataggio: ritorna true ("gestito altrove") come il boss della
        // Grotta del Vulcano qui sotto.
        const primaVoltaLega = !stato.flags.legaCompletata;
        // Level cap della Lega (richiesta esplicita di Luca, 20 ott 2026):
        // prima vittoria → cap 82 (era 75, ritarato 14 dic 2026; sblocca anche il rifugio GdF di Marino,
        // vedi _controllaPasswordRifugio sopra); dalla seconda vittoria in
        // poi (dopo aver catturato Kyogre/Groudon/Rayquaza ecc., storia GdF)
        // → cap 101 (= Pokémon fino a Lv.100). stato.flags.legaVittorie conta le vittorie vere.
        stato.flags.legaVittorie = (stato.flags.legaVittorie || 0) + 1;
        if (typeof registraCampioneLega === 'function') registraCampioneLega();   // Sala della Fama
        // Modalità FACILE (richiesta esplicita di Luca, 2 dic 2026): nessun
        // level cap, mai — resta sempre 101 (= Pokémon fino a Lv.100), non
        // lo si abbassa/alza più in base alle vittorie in Lega.
        if (stato.difficolta !== 'facile') {
          if (stato.flags.legaVittorie === 1) stato.levelCap = 82;
          else stato.levelCap = 101;   // i Pokémon si fermano a cap-1: 101 = fino a Lv.100
        }
        if (primaVoltaLega) {
          this._giocaCutscene('lega_finale_remo').then(() => {
            if (typeof salvaPartita === 'function') salvaPartita();
            Classifica.dopoLega();   // chiede se entrare nella classifica mondiale
          });
          return true;
        }
        if (Classifica.deciso()) Classifica.dopoLega();   // già deciso: si aggiorna da sola
        // Missione 5 di Cenciarels (Museo di Nemi): si attiva solo in
        // RI-sfida (legaCompletata era già vera PRIMA di questa vittoria,
        // quindi non la prima volta), solo se la squadra reale (niente
        // uova) non contiene leggendari, starter o Pokémon di tipo Draco, E
        // solo se la missione 5 è quella che Cenciarels ti ha DAVVERO già
        // affidato (missioneCenciarelsAttiva) — altrimenti risfidare la Lega
        // "pulito" per puro caso prima ancora di conoscere Cenciarels
        // conterebbe come missione già fatta (bug segnalato da Luca).
        // PENSIONE_LEGGENDARI_ESCLUSI/STARTER_IDS sono già usati altrove
        // con lo stesso significato (js/app.js, js/data.js).
        if (stato.flags.legaCompletata &&
            typeof missioneCenciarelsAttiva === 'function' &&
            missioneCenciarelsAttiva('cenciarels_squadra_pulita')) {
          const squadraReale = (stato.squadra || []).filter(p => p && !p.uovo);
          const pulita = squadraReale.length > 0 && squadraReale.every(p =>
            !PENSIONE_LEGGENDARI_ESCLUSI.has(p.id) &&
            !STARTER_IDS.has(p.id) &&
            !(p.tipi || []).includes('dragon')
          );
          if (pulita) stato.flags.cenciarelsSquadraPulita = true;
        }
        stato.flags.legaCompletata = true;
        // Grunt CoTrAL di Percorso Monte Po 3: il muro/il Grunt dipendono
        // entrambi SOLO da legaCompletata (fix 6 ott 2026: prima c'era un
        // flag separato "grunt_gate_montepo3_attivo" mai impostato quando
        // si testava legaCompletata a mano da console, quindi il Grunt
        // restava invisibile anche a muro aperto — semplificato a un
        // flag solo).
        // Risfida (19 ott 2026, richiesta esplicita di Luca): dalla seconda
        // vittoria in poi, niente dialogo/titoli di coda — solo schermo
        // nero, squadra curata, torni davanti a casa. Stesso "gestito
        // altrove" della primissima volta sopra.
        this._giocaCutscene('lega_risfida_remo').then(() => {
          if (typeof salvaPartita === 'function') salvaPartita();
        });
        return true;
      }
      // Boss GdF della Grotta del Vulcano (sess. 8 set 2026): battuto (ultimo
      // della catena sottocomandante→boss) → seconda parte di cutscene
      // (grunt+boss scappano, scienziato ringrazia e regala la Pietra
      // Rubino). ATTENZIONE: questo blocco deve girare PRIMA di quello
      // generico "trainer SPECIALE" qui sotto (di cui il boss ha anch'esso
      // la property) e NON deve settare subito il flag "..._sconfitto" né
      // richiamare _rigeneraNpc(): quel flag è la stessa gate condition che
      // nasconde i grunt su TUTTI i piani, quindi se scattasse già qui i
      // grunt della stanza del boss sparirebbero di scatto PRIMA che la
      // cutscene riesca a farli camminare via in scena (bug segnalato da
      // Luca: "i gdf spariscono appena finita la lotta"). Il flag scatta
      // DENTRO alla cutscene stessa, dopo "filiamo", coperto da uno
      // schermo nero — vedi dati/cutscene.js 'grotta_vulcano_boss_dopo'.
      // Gestisce da sé blocco/sblocco movimento e salvataggio, quindi
      // ritorna true come gli altri casi "gestiti altrove" qui sotto.
      if (id === 'gdf_boss_grotta_vulcano') {
        this._giocaCutscene('grotta_vulcano_boss_dopo').then(() => {
          this._rigeneraNpc().then(() => {   // fa sparire lo scienziato per sempre (flag ora vero)
            if (typeof salvaPartita === 'function') salvaPartita();
          });
        });
        return true;
      }
      // Giovanni al Rifugio di Marino (sess. 8 set 2026, arco GdF riscritto —
      // vedi docs/STORIA_COMPLETA.md): è il PRIMO incontro con lui, prima
      // della Grotta del Vulcano. Sconfitto, regala la Pietra Zaffiro
      // (Kyogre) e se ne va con la stessa promessa di rivalsa che poi
      // mantiene alla Grotta.
      if (id === 'gdf_capo_marino') {
        this._giocaCutscene('rifugio_marino_boss_dopo').then(() => {
          if (typeof salvaPartita === 'function') salvaPartita();
        });
        return true;
      }
      // 7 grunt GdF di Castel Gandolfo (sess. 18 ott 2026, richiesta Luca):
      // Fernando è l'ultimo della fila. Appena ha parlato (dialogo_dopo già
      // mostrato DENTRO la battaglia appena finita), tutti e 7 scompaiono
      // insieme — vedi gate:true + condizione:documentoVillaOttenuto sui 7
      // oggetti "gdf-villa-*" in villa_papa_1f/2f.tmj (flagVittoria qui
      // sopra ha già settato documentoVillaOttenuto un istante fa).
      if (id === 'gdf-villa-7') {
        stato.flags.albano_palestra_aperta = true;   // Giorgia lascia le mura e riapre la palestra di Albano
        this._rigeneraNpc().then(() => {
          sbloccaMovimento();
          if (typeof salvaPartita === 'function') salvaPartita();
        });
        return true;
      }
      // Maso (Percorso Monte Po 3): epilogo scriptato con battuta di
      // sconfitta + breve schermata nera, PRIMA del blocco generico
      // "speciale" qui sotto (che altrimenti alzerebbe subito il flag e
      // rigenererebbe gli NPC senza lasciare il tempo al dialogo finale).
      if (id === 'maso_montepo3_finale') {
        this._epilogoMasoMontepo3();
        return true;
      }
      // Grunt gate di Percorso Monte Po 3 (sess. 6 ott 2026, richiesta
      // esplicita di Luca): battuto, NON sparisce — resta sul posto come un
      // trainer normale, risfidabile solo a parole (dialogo_dopo: "hai
      // vinto, passa pure"). Alza comunque il flag che sblocca Maso più a
      // nord. Niente "speciale" su questo oggetto apposta, quindi non passa
      // dal blocco generico qui sotto: va gestito a mano.
      if (id === 'grunt_gate_montepo3') {
        if (!stato.flags) stato.flags = {};
        stato.flags.grunt_gate_montepo3_sconfitto = true;
        // Bug reale (segnalato da Luca): senza questo, Maso (condizionato
        // allo stesso flag, su percorso_montepo_1) restava invisibile finché
        // non si richiamava rigeneraNpcMappa() a mano da console — gli altri
        // "casi speciali" qui sotto lo chiamano già tutti, questo no perché
        // non passa più dal blocco generico "speciale".
        this._rigeneraNpc();
      }
      // Trainer SPECIALE (es. Il Solitario): alza un flag "<id>_sconfitto"
      // e rinfresca gli NPC (così appare l'NPC post-battaglia e il campione
      // sparisce). Il flag sblocca anche l'incontro con Celebi.
      if (ev && ev.props && (ev.props.speciale === true || ev.props.speciale === 'true')) {
        if (!stato.flags) stato.flags = {};
        stato.flags[id + '_sconfitto'] = true;
        this._rigeneraNpc();
      }
      // Cura automatica dopo la lotta (SOLO per trainer con questa property
      // esplicita, es. il miniboss di Monte Cavo — non va generalizzata).
      if (ev && ev.props && (ev.props.curaDopoLotta === true || ev.props.curaDopoLotta === 'true') &&
          typeof curaCompletaSquadra === 'function') {
        curaCompletaSquadra();
        if (typeof aggiornaHUD === 'function') aggiornaHUD();
      }
      // NOTA (sess. 12 set 2026, richiesta esplicita di Luca): battere questi
      // 2 grunt di collegamento_Cotral NON alza più baso_tornato da sola —
      // era prematuro (Baso li insegue dentro il Rifugio CoTrAL di Rocca di
      // Papa, non è ancora "tornato" finché non ne esce davvero). Il flag
      // scatta ora SOLO a fine epilogo dentro quel rifugio, vedi
      // _epilogoBasoCotralRocca più sotto.
      return false;
    }

    // Le 3 parti della password del Rifugio GdF di Marino (sess. 8 set 2026,
    // arco GdF riscritto): baso_tornato (1ª, lettera CoTrAL Monte Cavo),
    // museo_nemi_password (2ª, Michela), abbazia_password (3ª, Ginevra).
    // Ottenibili in QUALSIASI ordine — appena tutte e 3 sono vere E in più
    // hai battuto la Lega di Colonna almeno una volta (legaCompletata,
    // richiesta esplicita di Luca 20 ott 2026 — il rifugio è contenuto
    // POST-prima-Lega, non prima), sblocca il flag combinato che il warp
    // della porta del rifugio controlla davvero (verificaCondizione capisce
    // solo UN flag alla volta, non un "e" tra più flag — stesso schema già
    // usato per baso_tornato stesso).
    _controllaPasswordRifugio() {
      if (!stato.flags || stato.flags.password_rifugio_completa) return;
      if (stato.flags.baso_tornato && stato.flags.museo_nemi_password &&
          stato.flags.abbazia_password && stato.flags.legaCompletata) {
        stato.flags.password_rifugio_completa = true;
        if (typeof mostraToast === 'function') {
          mostraToast('🔑 Hai tutte e 3 le parti della password del Rifugio GdF di Marino!', 3500);
        }
      }
    }

    // Premio "scegli un Pokémon tra N" dopo una lotta speciale (es. Maestro
    // del Dojo: Hitmonchan o Hitmonlee Lv45, richiesta di Luca 6 ott 2026).
    // Generico: riusabile da qualunque trainer con `scelteVittoriaPokemon`.
    async _offriSceltaPokemon(idSpecie, livello) {
      if (typeof PokeAPI === 'undefined' || typeof Battle === 'undefined') return;
      const nomi = [];
      for (const id of idSpecie) {
        const d = await PokeAPI.getPokemon(id);
        nomi.push(d.nome.charAt(0).toUpperCase() + d.nome.slice(1));
      }
      const scelta = await mostraSceltaLista('Scegli il tuo premio:', nomi);
      if (scelta < 0) {
        await mostraDialogo('', ['Hai rinunciato al premio. Torna quando hai deciso.']);
        return;
      }
      const nuovo = await Battle.creaIstanza(idSpecie[scelta], livello);
      if (stato.squadra.length < 6) {
        stato.squadra.push(nuovo);
        await mostraDialogo('', [`${nomi[scelta]} si unisce alla tua squadra!`]);
      } else {
        if (typeof depositaInBox === 'function') depositaInBox(nuovo);
        await mostraDialogo('', [`${nomi[scelta]} è stato mandato al Box (squadra piena)!`]);
      }
      if (typeof segnaPokedex === 'function') segnaPokedex(nuovo.id, nuovo.nome, nuovo.sprite && nuovo.sprite.fronte, true);
      if (typeof salvaPartita === 'function') salvaPartita();
      if (typeof aggiornaHUD === 'function') aggiornaHUD();
    }

    _avviaLottaTrainer(id, dati, ev) {
      stato.incontroAttivo = true;
      bloccaMovimento();
      // Stesso tema dell'avvistamento anche se gli parli tu (se è già
      // partito al "!", Musica non lo fa ripartire da capo).
      this._musicaAvvistamento(dati, ev);

      // Meteo forzato nella lotta col capopalestra a difficoltà MASSIMA
      // (richiesta esplicita di Luca, 5 ott 2026): indebolisce il tipo
      // "contro naturale" del capopalestra. Usa solo meteo che il motore
      // sa già gestire per davvero (bonus/malus danno reale in battle.js,
      // non solo estetico) — niente meteo inventati per i tipi che non ne
      // hanno uno canonico (Psico/Elettro/Lotta/Buio/Acqua restano senza,
      // segnalato a Luca invece di improvvisare). Funziona perché
      // Battle.avvia() eredita SEMPRE stato.meteo.tipo a inizio lotta
      // (battle.js, METEO_DA_MAPPA) — bastava impostarlo prima di chiamarla.
      // Si auto-ripristina da solo dopo: gli interni azzerano sempre il
      // meteo a "sereno" al primo aggiornamento (app.js, aggiornaVeloMeteo),
      // non serve ripristinarlo manualmente qui.
      const METEO_PALESTRA_DIFFICILE = {
        frascati: 'pioggia',   // Erba: indebolisce il contro-tipo Fuoco
        genzano:  'sole',      // Fuoco: indebolisce il contro-tipo Acqua
        albano:   'sabbia',    // Roccia: tempesta di sabbia a tema
        // grottaferrata (Psico), marino (Acqua), monteporzio (Elettro),
        // rocca_di_papa (Lotta), ariccia (Buio): nessun meteo canonico
        // indebolisce il loro contro-tipo in questo motore — lasciati senza.
      };
      if (dati.palestraId && stato.difficolta === 'difficile' && METEO_PALESTRA_DIFFICILE[dati.palestraId]) {
        if (!stato.meteo) stato.meteo = { tipo: 'sereno', scadeAlPasso: 0 };
        stato.meteo.tipo = METEO_PALESTRA_DIFFICILE[dati.palestraId];
      }

      // Rivale sulla mappa (es. "rivale_tuscolo"): sess. 28 set 2026, Luca ha
      // piazzato ENTRAMBI i rivali in giro per il mondo (sprite Tiled
      // "RIVALE_UOMO"/"RIVALE_DONNA") — restano tutti e due sfidabili per
      // tutta la partita, non solo quello scelto come difficoltà nel
      // laboratorio. rivaleDaSprite (js/app.js) risolve quale dei due è
      // questo, leggendo stato.duoRivali; ripiega su stato.rivale se manca.
      // Il Campione (campioneLega) non ha "rivale:true" ma è la STESSA persona
      // scelta al laboratorio (richiesta esplicita di Luca, 12 ott 2026): entra
      // anche lui nella risoluzione dinamica del nome/squadra.
      // dati.rivaleAltro (22 ott 2026, bug Via Vittoria 5F): vedi risolviRivaleGiusto.
      const rivaleGiusto = risolviRivaleGiusto(dati, ev);
      const nomeLotta = (rivaleGiusto && rivaleGiusto.nome) || dati.nome || ev.nome || id;
      const dialogo = righeDialogo(dati.dialogo_prima, 'Preparati a lottare!');
      // Rivale: squadra scalata in base alla "tappa" (n. incontro) con l'asso = starter
      let squadra = dati.squadra;
      if (dati.rivale && typeof costruisciSquadraRivale === 'function') {
        squadra = costruisciSquadraRivale(ev.props.tappa || 1, parseInt(ev.props.asso_livello, 10) || null, rivaleGiusto);
      }
      // Lega di Colonna: Superquattro/Campione pescano dal pool vero (5
      // casuali + core più forte per ultimo), non usano "squadra" statico —
      // vedi SUPERQUATTRO/REMO_LEGA in js/data.js, estraiTeamSuperquattro/
      // estraiTeamRemo in js/app.js (sistema già scritto, mai collegato alle
      // mappe Tiled prima d'ora).
      if (dati.superquattro && typeof SUPERQUATTRO !== 'undefined' && typeof estraiTeamSuperquattro === 'function') {
        const membro = SUPERQUATTRO.find(m => m.id === dati.superquattro);
        if (membro) squadra = estraiTeamSuperquattro(membro);
      } else if (dati.campioneLega && typeof estraiTeamRemo === 'function') {
        squadra = estraiTeamRemo();
      }
      // Palestre in modalità DIFFICILE (14 dic 2026, richiesta di Luca): livelli dal
      // level cap della palestra — capopalestra cap+5..+7, gregari cap..cap+4
      // (valori attenuati per Frascati/Grottaferrata), vedi livelloPalestraDifficile in app.js.
      if (typeof livelloPalestraDifficile === 'function') {
        if (dati.palestraId) {
          squadra = livelloPalestraDifficile(squadra, dati.palestraId, 'capo');
        } else {
          const mg = /^gregario \d+ palestra (.+)$/i.exec(id || '');
          const PAL_DA_SUFFISSO = { 'frascati': 'frascati', 'grottaferrata': 'grottaferrata', 'marino': 'marino', 'monteporzio': 'monte-porzio',
            'rocca di papa': 'rocca-di-papa', 'albano': 'albano', 'ariccia': 'ariccia', 'genzano': 'genzano' };
          const palId = mg && PAL_DA_SUFFISSO[mg[1].toLowerCase()];
          if (palId) {
            const tutti = Object.keys(DATI_TRAINER).filter(k => new RegExp('^gregario \\d+ palestra ' + mg[1] + '$', 'i').test(k))
              .flatMap(k => (DATI_TRAINER[k].squadra || []).map(v => v.livello));
            squadra = livelloPalestraDifficile(squadra, palId, 'gregari', tutti);
          }
        }
      }
      // Protezione condivisa (22 ott 2026, richiesta esplicita di Luca):
      // Superquattro/Campione non devono MAI scendere in campo con più di 6
      // Pokémon — estraiTeamSuperquattro/estraiTeamRemo lo garantiscono già
      // da sole (5 dal pool + coreId), ma questo slice resta come rete di
      // sicurezza condivisa se il pool cambiasse forma in futuro.
      if ((dati.superquattro || dati.campioneLega) && Array.isArray(squadra) && squadra.length > 6) {
        squadra = squadra.slice(0, 6);
      }
      const dopoDialogo = () => {
        const tipoMusica = dati.rivale ? 'rivale' :
          (dati.palestraId || dati.superquattro || dati.campioneLega) ? 'capopalestra' :
          'allenatore';
        Battle.avvia({
          tipoMusica,
          allenatore: {
            nome: nomeLotta,
            ...aspettoLotta(dati, ev, rivaleGiusto),
            squadra: squadra,
            dialogoSconfitta: dati.dialogo_dopo || '',
            // dati.premio ?? invece di || : uno 0 esplicito (allenatori senza
            // ricompensa, es. Bosco del Signor Tuscolo) non deve ripiegare
            // sul default 100 solo perché 0 è falsy.
            premioSoldi: Villa.premio((ev && ev.id) || id, dati.premio != null ? dati.premio : 100),
            oggettiCura: dati.oggettiCura || null,
            senzaExp: !!dati.senzaExp,
            // Superquattro/Campione (20 ott 2026, bug trovato verificando una
            // domanda di Luca): su sconfitta, gestisciKO (battle.js) chiamava
            // SEMPRE _teletrasportaCentroPokemon() — che usa la STESSA
            // caricaMappa() del redirect apposito qui sotto ("torni
            // all'ingresso della Lega") — due caricaMappa() in corsa, vinceva
            // quella più lenta a caricare: a volte si finiva fuori dal Centro
            // Pokémon invece che all'ingresso della Lega. legaDefeat dice a
            // _teletrasportaCentroPokemon() di non intervenire in questo caso.
            legaDefeat: !!(dati.superquattro || dati.campioneLega),
          },
          stato,
          onFine: (esito) => {
            stato.incontroAttivo = false;
            // Battaglia a catena (es. sottocomandante → boss, Grotta del
            // Vulcano, sess. 8 set 2026): se questo trainer ha "prossimaLotta"
            // e hai vinto, si passa SUBITO al prossimo avversario, senza
            // applicare ricompense/flag intermedi (quelli scattano solo
            // sull'ULTIMO della catena, quando dati.prossimaLotta è assente).
            if (esito === 'vittoria' && dati.prossimaLotta &&
                typeof DATI_TRAINER !== 'undefined' && DATI_TRAINER[dati.prossimaLotta]) {
              // Grotta del Vulcano (richiesta esplicita di Luca): dopo
              // Levantino, Giovanni non prende semplicemente il suo posto —
              // entra FISICAMENTE in scena camminando verso il giocatore,
              // vedi _arrivoGiovanniGrottaVulcano.
              if (dati.prossimaLotta === 'gdf_boss_grotta_vulcano') {
                this._arrivoGiovanniGrottaVulcano(ev);
                return;
              }
              this._avviaLottaTrainer(dati.prossimaLotta, DATI_TRAINER[dati.prossimaLotta], ev);
              return;
            }
            const gestitoAltrove = esito === 'vittoria' && this._applicaEsitoTrainer(id, dati, ev);
            // Lega di Colonna: si va SOLO avanti (nessuna scala per tornare
            // indietro da un piano all'altro, richiesta esplicita di Luca).
            // Se perdi contro un membro del Superquattro/il Campione, non
            // resti fermo dov'eri (comportamento normale altrove, vedi
            // gestisciKO in battle.js): torni davanti all'ingresso della
            // Lega, come ricominciare la sfida da capo.
            if (esito === 'sconfitta' && (dati.superquattro || dati.campioneLega)) {
              sbloccaMovimento();
              this.caricaMappa('lega_pokemon', 35, 45, 'spawn_da_entrata_lega');
              if (typeof salvaPartita === 'function') salvaPartita();
              return;
            }
            // Sconfitta contro Maso (Percorso Monte Po 3): si può riprovare,
            // il trigger della narrazione riparte da capo (così la squadra
            // viene ricalcolata di nuovo da costruisciSquadraMaso()).
            if (esito === 'sconfitta' && id === 'maso_montepo3_finale') {
              stato.flags.maso_montepo3_vista = false;
            }
            if (!gestitoAltrove) {
              sbloccaMovimento();
              if (typeof salvaPartita === 'function') salvaPartita();
            }
          },
        });
      };

      if (typeof mostraDialogo === 'function') {
        mostraDialogo(nomeLotta, dialogo).then(dopoDialogo);
      } else {
        dopoDialogo();
      }
    }

    // Risfida (sessione 12 agosto): un allenatore "normale" già battuto, dopo
    // almeno 7 giorni di gioco, si può risfidare. Squadra rilivellata (ogni
    // Pokémon al massimo 1.5× il livello originale), soldi dimezzati rispetto
    // alla prima vittoria (l'EXP resta la ricompensa principale, dato che sale
    // naturalmente coi livelli più alti). Non assegna medaglie/flag di storia:
    // è escluso a monte (vedi il chiamante) per capipalestra/boss/rivale.
    async _offriRisfida(id, dati, ev) {
      if (typeof stato === 'undefined' || stato.incontroAttivo) return;
      if (typeof dialogoInCorso !== 'undefined' && dialogoInCorso) return;
      const nomeLotta = dati.nome || ev.nome || id;
      if (typeof mostraScelta !== 'function') return;
      const scelta = await mostraScelta(
        `${nomeLotta} sembra pronto per una rivincita. Vuoi risfidarlo?`, 'Sì', 'No'
      );
      if (scelta !== 1) return;

      const squadraScalata = dati.squadra.map(p => ({
        ...p, livello: Math.min(Math.round(p.livello * 1.5), 100),
      }));

      stato.incontroAttivo = true;
      bloccaMovimento();
      Battle.avvia({
        allenatore: {
          nome: nomeLotta,
          ...aspettoLotta(dati, ev),
          squadra: squadraScalata,
          dialogoSconfitta: dati.dialogo_dopo || '',
          premioSoldi: Math.round((dati.premio || 100) / 2),
          oggettiCura: dati.oggettiCura || null,
        },
        stato,
        onFine: (esito) => {
          stato.incontroAttivo = false;
          sbloccaMovimento();
          if (esito === 'vittoria') {
            if (!stato.allenatoriBattutiGiorno) stato.allenatoriBattutiGiorno = {};
            stato.allenatoriBattutiGiorno[id] = (stato.tempo && stato.tempo.giorno) || 0;
            if (dati.palestraId) Traguardi.capoBattuto(dati.palestraId);
          }
          if (typeof salvaPartita === 'function') salvaPartita();
        },
      });
    }

    /* ────────── INTERNO FALLBACK ────────── */

    _apriInternoFallback(nomeLuogo) {
      ['hud', 'btn-menu', 'btn-velocita', 'dpad'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
      bloccaMovimento();
      this.scene.pause();
      // Vedi apriMenuNativo(): phaserGame.scene.launch dava "is not a
      // function" a runtime, this.scene (il ScenePlugin di questa stessa
      // scena) è la via garantita.
      this.scene.launch('InteriorScene', { nome: nomeLuogo || 'Casa' });
    }

    // Quante caselle si vedono a schermo, FISSO (non regolabile dal
    // giocatore — richiesta esplicita di Luca): circa 24-28 orizzontali ×
    // 16-18 verticali su PC, un po' meno su mobile ma comunque più larghe
    // di prima (schermo piccolo = zoom vecchio troppo "appiccicato" al
    // personaggio). Usa il minimo fra vincolo orizzontale e verticale, così
    // si vede SEMPRE almeno il target su entrambi gli assi (mai di meno).
    _zoomIdeale() {
      const mobile = (typeof window.matchMedia === 'function') &&
        window.matchMedia('(hover: none) and (pointer: coarse)').matches;
      const targetW = mobile ? 13 : 26;
      const targetH = mobile ? 9  : 17;
      const camW = this.cameras.main.width  || window.innerWidth;
      const camH = this.cameras.main.height || window.innerHeight;
      const ts = tileSize || 32;
      const zoomW = camW / (targetW * ts);
      const zoomH = camH / (targetH * ts);
      return Phaser.Math.Clamp(Math.min(zoomW, zoomH), 0.5, 6);
    }

    /* ────────── D-PAD ────────── */

    _collegaDpad() {
      // Il bottone si limita a dichiarare "questa direzione è tenuta premuta";
      // a muovere per davvero (con lo stesso ritardo gira-prima-poi-cammina e
      // la stessa durata passo/corsa/bici) ci pensa update(), esattamente
      // come per le frecce da tastiera — un solo punto che decide il movimento.
      // ECCEZIONE: se è aperta una scena nativa (Squadra/Zaino/Box/Market/
      // Pausa/Scheda…), il D-pad deve muoverne il cursore invece di spostare
      // il personaggio (che è comunque in pausa) — quella scena ascolta solo
      // i propri eventi Phaser keydown-UP/DOWN/…, quindi qui li emettiamo
      // direttamente (emitTastoSceneNative), un tap = un passo di cursore.
      //
      // Sess. 1 ott 2026 (richiesta di Luca): "analogico" — se stai già
      // tenendo premuto e il dito SCIVOLA su un altro tasto senza staccarsi,
      // la direzione cambia subito, senza dover sollevare e ripremere. Si
      // traccia un solo pointerId "attivo"; ogni tasto reagisce sia a
      // pointerdown (primo tocco) sia a pointerenter (il dito è arrivato
      // qui scivolando, con lo STESSO pointerId già attivo).
      this.dpadDx = 0;
      this.dpadDy = 0;
      let dpadPointerId = null;
      const TASTO_DIR = {
        'btn-su':       'keydown-UP',
        'btn-giu':      'keydown-DOWN',
        'btn-sinistra': 'keydown-LEFT',
        'btn-destra':   'keydown-RIGHT',
      };
      const attiva = (id, dx, dy) => {
        if (typeof sceltaAttiva !== 'undefined' && sceltaAttiva) {
          // Finestra di scelta aperta: su/giù muovono il suo cursore.
          if (dy) sceltaAttiva.muovi(dy);
          return;
        }
        this.dpadDx = dx; this.dpadDy = dy;
        if (typeof stato !== 'undefined' && stato.incontroAttivo) {
          // Battaglia: il D-pad muove il cursore fra i pulsanti (vedi
          // Battle.spostaCursore, stesso sistema delle frecce da tastiera).
          if (typeof Battle !== 'undefined' && Battle.spostaCursore) Battle.spostaCursore(dx, dy);
        } else if (menuNativoAttivo()) {
          emitTastoSceneNative(TASTO_DIR[id]);
        }
      };
      const rilascia = () => {
        dpadPointerId = null;
        this.dpadDx = 0; this.dpadDy = 0;
      };
      const btn = (id, dx, dy) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
          // preventDefault+stopPropagation (bug reale trovato 10 ott 2026,
          // segnalato da Luca: "le frecce cliccano sugli oggetti sotto",
          // es. al Market le freccette ↑↓ ti saltavano il cursore
          // sull'oggetto in quel punto dello schermo): il gioco usa
          // windowEvents:true in Phaser (serve per il trascinamento in
          // Squadra), quindi ogni pointerdown/up/enter su questi bottoni
          // che non viene fermato qui risale fino a window, dove Phaser lo
          // intercetta ANCORA una volta e lo trasforma in un click sul suo
          // oggetto di gioco in quel punto (una riga del Market, una
          // cella del Box…) — del tutto indipendente da "input.enabled"
          // sulla scena, che blocca solo la reazione della scena ai PROPRI
          // eventi, non l'arrivo dell'evento a window. Rilasciare la
          // cattura del puntatore (sotto) aggrava la cosa: appena la
          // cattura è rilasciata, un piccolo scivolamento del dito può far
          // sì che pointermove/pointerup "arrivino" direttamente al canvas
          // sottostante invece che a questo bottone.
          e.preventDefault(); e.stopPropagation();
          dpadPointerId = e.pointerId;
          attiva(id, dx, dy);
          // Sess. 1 ott 2026 (bug reale trovato: il trascinamento "smooth"
          // non cambiava mai direzione): sui touch il browser dà per
          // default la "cattura implicita" del puntatore al tasto su cui è
          // iniziato il tocco — finché non viene rilasciata esplicitamente,
          // TUTTI gli eventi (compreso pointerenter sugli altri tasti)
          // continuano ad arrivare solo qui, anche se il dito scivola
          // fisicamente su un altro tasto. Rilasciandola, il normale
          // hit-test torna attivo e pointerenter scatta sul tasto giusto.
          try { el.releasePointerCapture(e.pointerId); } catch (err) { /* non supportato: ignora */ }
        });
        el.addEventListener('pointerenter', (e) => {
          e.preventDefault(); e.stopPropagation();
          if (dpadPointerId !== null && e.pointerId === dpadPointerId) attiva(id, dx, dy);
        });
        el.addEventListener('pointerup', (e) => {
          e.preventDefault(); e.stopPropagation();
          if (e.pointerId === dpadPointerId) rilascia();
        });
      };
      btn('btn-su',        0, -1);
      btn('btn-giu',       0,  1);
      btn('btn-sinistra', -1,  0);
      btn('btn-destra',    1,  0);
      // Rete di sicurezza: se il dito si stacca FUORI da tutti i tasti
      // (o il gesto viene annullato dal sistema), rilascia comunque.
      // Qui NON si può stopPropagation (l'evento è già su window), ma non
      // serve: preventDefault basta a evitare ulteriori effetti di default.
      window.addEventListener('pointerup', (e) => { if (e.pointerId === dpadPointerId) { e.preventDefault(); rilascia(); } });
      window.addEventListener('pointercancel', (e) => { if (e.pointerId === dpadPointerId) { e.preventDefault(); rilascia(); } });
    }
  }

  /* ══════════════════════════════════════════════════════════
     INTERIOR SCENE — fallback per interni senza TMJ
     ══════════════════════════════════════════════════════════ */

  // Scene scritte in codice: stesso lucchetto di quelle di dati/cutscene.js.
  ['avviaSfidaPorchettari', '_latiosLatiasCutscene1', '_latiosLatiasCutscene2', '_cutsceneOsservatorioBoss',
    '_cutsceneBossFinaleOsservatorio', '_cutsceneMasoMontepo3', '_epilogoMasoMontepo3', '_avviaCotralSoloConCamilla',
    '_cutsceneCamillaInvito', '_cutsceneOsservatorioConfronto', '_cutsceneBasoCotralRocca', '_epilogoBasoCotralRocca',
    'avviaSfidaParentiRocco', '_suicuneScappaCutscene'].forEach((nome) => {
    const originale = GameScene.prototype[nome];
    if (!originale) { console.warn('[Scene] metodo mancante:', nome); return; }
    GameScene.prototype[nome] = function (...dati) { return dentroUnaScena(() => originale.apply(this, dati)); };
  });

  class InteriorScene extends Phaser.Scene {
    constructor() { super({ key: 'InteriorScene' }); }

    init(data) { this._nome = data.nome || 'Casa'; }

    create() {
      const TI = 32, COLS = 10, ROWS = 8;
      const CW = this.cameras.main.width, CH = this.cameras.main.height;
      const RW = COLS * TI, RH = ROWS * TI;
      const OX = Math.floor((CW - RW) / 2), OY = Math.floor((CH - RH) / 2) - 20;

      this._grid = [
        [1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,0,0,1],
        [1,1,9,9,9,1,1,1,1,1],
      ];
      this._COLS = COLS; this._ROWS = ROWS;
      this._TI = TI; this._OX = OX; this._OY = OY;

      this.add.rectangle(CW / 2, CH / 2, CW, CH, 0x0a0a14).setDepth(0);
      const gfx = this.add.graphics().setDepth(1);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const px = OX + c * TI, py = OY + r * TI;
          const v = this._grid[r][c];
          if (v === 1) {
            gfx.fillStyle(0x3a2515).fillRect(px, py, TI, TI);
            gfx.fillStyle(0x2a180e).fillRect(px, py, TI, 4);
            gfx.lineStyle(1, 0x1a0a05, 0.7); gfx.strokeRect(px, py, TI, TI);
          } else if (v === 9) {
            gfx.fillStyle(0x6a3a1a).fillRect(px, py, TI, TI);
          } else {
            const col = ((r + c) % 2 === 0) ? 0xB09070 : 0xA08060;
            gfx.fillStyle(col).fillRect(px, py, TI, TI);
            gfx.lineStyle(1, 0x7a5a3a, 0.3); gfx.strokeRect(px, py, TI, TI);
          }
        }
      }
      this.add.text(OX + 3 * TI + TI * 1.5, OY + 7 * TI + TI / 2, '▼',
        { fontSize: '12px', color: '#ffcb05' }).setOrigin(0.5).setDepth(3);
      this.add.text(CW / 2, OY - 18, this._nome, {
        fontFamily: "'Press Start 2P', monospace", fontSize: '8px', color: '#ffcb05',
        stroke: '#000', strokeThickness: 3,
      }).setOrigin(0.5, 1).setDepth(5);
      this.add.text(CW / 2, OY + RH + 6, '↓ sulla porta per uscire',
        { fontFamily: 'Arial', fontSize: '10px', color: '#888' }
      ).setOrigin(0.5, 0).setDepth(5);

      this._px = 4; this._py = 6;
      const spx = OX + this._px * TI + TI / 2;
      const spy = OY + (this._py + 1) * TI;
      this._sprite = this.add.sprite(spx, spy, 'player-red')
        .setOrigin(0.5, 1).setDepth(10).setScale(1.2);
      this._sprite.anims.play('idle-up', true);
      this._facciata = 'up';

      this._cursors = this.input.keyboard.createCursorKeys();
      this._wasd = this.input.keyboard.addKeys('W,A,S,D');
      this.input.keyboard.addCapture([38, 40, 37, 39]);
      this._cd = 0;
    }

    update(_t, delta) {
      this._cd -= delta;
      if (this._cd > 0) return;
      const c = this._cursors, k = this._wasd;
      let dx = 0, dy = 0;
      if (c.left.isDown || k.A.isDown) dx = -1;
      else if (c.right.isDown || k.D.isDown) dx = 1;
      else if (c.up.isDown || k.W.isDown) dy = -1;
      else if (c.down.isDown || k.S.isDown) dy = 1;
      if (dx === 0 && dy === 0) {
        this._sprite.anims.play(`idle-${this._facciata}`, true); return;
      }
      this._cd = 140;
      const nx = this._px + dx, ny = this._py + dy;
      if (ny >= this._ROWS - 1 && nx >= 2 && nx <= 4) { this._esci(); return; }
      if (nx < 0 || nx >= this._COLS || ny < 0 || ny >= this._ROWS) return;
      if (this._grid[ny][nx] !== 0) return;
      this._px = nx; this._py = ny;
      if (dx < 0) this._facciata = 'left';
      else if (dx > 0) this._facciata = 'right';
      else if (dy < 0) this._facciata = 'up';
      else this._facciata = 'down';
      this._sprite.anims.play(`walk-${this._facciata}`, true);
      const tx = this._OX + this._px * this._TI + this._TI / 2;
      const ty = this._OY + (this._py + 1) * this._TI;
      this.tweens.killTweensOf(this._sprite);
      this.tweens.add({ targets: this._sprite, x: tx, y: ty, duration: 120, ease: 'Linear' });
    }

    _esci() {
      this.scene.stop('InteriorScene');
      this.scene.resume('GameScene');
      ['hud', 'btn-menu', 'btn-velocita', 'dpad'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.removeProperty('display');
      });
      if (mappaStack.length > 0) {
        const prev = mappaStack.pop();
        if (scena) scena.caricaMappa(prev.mappa, prev.tx, prev.ty);
      } else {
        sbloccaMovimento();
      }
    }
  }

  /* ══════════════════════════════════════════════════════════
     MENU START — Scene Phaser dedicate (PROBLEMA 3, richiesta
     esplicita di Luca: non più un pannello DOM sopra la mappa, ma
     vere Scene a schermo intero come nell'originale Essentials
     — stesso pattern già collaudato di InteriorScene qui sopra
     (this.scene.pause/launch/stop/resume). Migrazione GRADUALE,
     una voce alla volta (concordato con Luca): oggi solo "Squadra"
     è una vera Scene nativa (PartyScene sotto); Zaino/Salva
     restano temporaneamente sul vecchio pannello DOM esistente
     (aperto/chiuso da apriSezioneMenuDaSceneNativa/tornaAMenuNativo
     in app.js) finché non vengono migrate anche loro allo stesso
     modo — non è un placeholder rotto, è la stessa UI già
     funzionante di prima, solo non ancora riscritta in Canvas.

     Rifatto (sess. 5 set) leggendo lo script vero
     0293_UI_PauseMenu.rb: in Essentials questo NON è una schermata a
     sé, è una piccola finestra-elenco ancorata in alto a destra con
     la mappa ancora visibile e viva dietro — niente titolo "MENU",
     niente emoji, voce "Scheda Allenatore" mostrata col nome vero
     del giocatore (Rosso/Rossa). "Recap" (passi/medaglie/MN — non
     esiste nell'originale) non è più una voce qui: è diventata la
     seconda pagina della Scheda Allenatore (vedi TrainerCardScene).
     Pokédex/Pokégear/Opzioni mancano ancora come SISTEMI (non solo
     come voce): restano fuori da questa lista finché non li
     costruiamo, non li abbiamo aggiunti vuoti per non lasciare
     funzioni a metà. "Esci dal gioco" dell'originale non ha senso in
     un gioco da browser (si chiude la scheda), omesso di proposito.
     ══════════════════════════════════════════════════════════ */

  const VOCI_MENU_START = [
    { chiave: 'pokedex', etichetta: 'Pokédex', nativa: true },
    { chiave: 'squadra', etichetta: 'Pokémon', nativa: true },
    { chiave: 'zaino',   etichetta: 'Borsa',   nativa: true },
    { chiave: 'carta',   etichetta: null,      nativa: true },   // nome vero, calcolato in create()
    { chiave: 'timbri',  etichetta: 'Timbri',  nativa: true },
    { chiave: 'salva',   etichetta: 'Salva',   nativa: true },
    { chiave: 'opzioni', etichetta: 'Opzioni', nativa: true },
    { chiave: 'guida',   etichetta: 'Guida',   nativa: true },
  ];

  // Icone delle voci del menu Start: x, y = centro.
  const ICONE_MENU_START = {
    pokedex(t, x, y) {
      t.rett(x - 9, y - 11, 18, 22, '#d63a3a', 3, '#2b2f3a', 1.5);
      t.rett(x - 5, y - 7, 6, 6, '#7fd4f5', 3, '#2b2f3a', 1);
      t.rett(x - 5, y + 3, 10, 2, '#8f1f1f');
      t.rett(x - 5, y + 6, 10, 2, '#8f1f1f');
    },
    squadra(t, x, y) { t.ball(x, y, 10); },
    zaino(t, x, y) { t.sprite('ui-bag-pic-1', x - 13, y - 13, 26, 26); },
    carta(t, x, y) {   // la testa del personaggio, dal suo sprite sulla mappa
      const src = t._sorgente(giocaLaRagazza() ? 'player-girl-red' : 'player-red');
      if (src) t.ctx.drawImage(src, 0, 0, 32, 30, x - 15, y - 15, 30, 28);
    },
    salva(t, x, y) {
      t.rett(x - 10, y - 10, 20, 20, '#3c7fd0', 3, '#2b2f3a', 1.5);
      t.rett(x - 5, y - 9, 10, 6, '#fff');
      t.rett(x - 6, y + 1, 12, 8, '#e8e8e8');
    },
    opzioni(t, x, y) {
      const c = t.ctx;
      c.save();
      c.translate(x, y);
      c.fillStyle = '#6b7280';
      for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-2.5, -11, 5, 6); }
      c.beginPath(); c.arc(0, 0, 7.5, 0, 7); c.fill();
      c.restore();
      c.beginPath(); c.arc(x, y, 3, 0, 7); c.fillStyle = TelaMenu.COLORI.carta; c.fill();
    },
    timbri(t, x, y) {   // una coppa
      t.rett(x - 10, y - 8, 20, 9, null, 4, '#c98a12', 2.5);
      t.rett(x - 6, y - 11, 12, 13, '#f5b82e', 3, '#2b2f3a', 1.5);
      t.rett(x - 2, y + 2, 4, 5, '#c98a12');
      t.rett(x - 7, y + 7, 14, 4, '#2b2f3a', 1);
    },
    guida(t, x, y) {   // un libretto col punto di domanda
      t.rett(x - 9, y - 11, 19, 22, '#2f9e63', 3, '#2b2f3a', 1.5);
      t.rett(x - 6, y - 10, 2, 20, '#1f6f45');
      t.testo('?', x + 3, y + 1, { dim: 11, colore: '#fff', allinea: 'center' });
    },
  };
  let ultimaVoceStart = 0; // il menu si riapre sull'ultima voce usata

  class PauseMenuScene extends Phaser.Scene {
    constructor() { super({ key: 'PauseMenuScene' }); }

    // Chiave voce → Scene nativa che la mostra.
    static SCENA_PER_VOCE = { pokedex: 'PokedexScene', squadra: 'PartyScene', zaino: 'ZainoScene', carta: 'TrainerCardScene', timbri: 'TimbriScene', salva: 'SalvaScene', opzioni: 'OpzioniScene', guida: 'GuidaScene' };

    preload() {
      if (!this.textures.exists('ui-bag-pic-1')) this.load.image('ui-bag-pic-1', 'sprites/ui/bag/bag_1.png');
    }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      // Come in Essentials, la voce della Scheda Allenatore è il nome del giocatore.
      const nomePg = stato.nomeGiocatore || (giocaLaRagazza() ? 'Rossa' : 'Rosso');
      this._voci = VOCI_MENU_START.map(v => ({ ...v, etichetta: v.etichetta || nomePg }));
      this._cursore = ultimaVoceStart;
      // Trasparente: la mappa (in pausa) resta visibile dietro la finestra.
      this._tela = new TelaMenu(this, (t) => this._disegna(t), { trasparente: true });
      this._tela.ridisegna();

      const muovi = (d) => {
        this._cursore = ultimaVoceStart = (this._cursore + d + this._voci.length) % this._voci.length;
        this._tela.ridisegna();
      };
      const conferma = () => {
        this.scene.stop();
        this.scene.launch(PauseMenuScene.SCENA_PER_VOCE[this._voci[this._cursore].chiave], {});
      };
      const esci = () => {
        this.scene.stop();
        if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene();
      };
      _tastiMenu(this, { su: () => muovi(-1), giu: () => muovi(1), conferma, indietro: esci });
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, n = this._voci.length;
      const w = 148, x = t.w - w - 8, y = 8;
      const hR = Math.min(t.verticale ? 36 : 42, (t.h - 30) / n), h = n * hR + 14;
      t.rett(x, y, w, h, C.carta, 10, C.bordo, 3);
      this._voci.forEach((v, i) => {
        const yr = y + 7 + i * hR, yc = yr + hR / 2;
        if (i === this._cursore) t.rett(x + 7, yr + 1, w - 14, hR - 2, C.giallo, 6);
        ICONE_MENU_START[v.chiave](t, x + 28, yc);
        t.testo(v.etichetta, x + 48, yc + 0.5, { dim: 10, max: w - 58 });
      });
      // Giorno, ora e soldi: sotto la finestra, o di fianco se è basso.
      const xi = t.verticale ? x : x - w - 8, yi = t.verticale ? y + h + 8 : y;
      t.rett(xi, yi, w, 60, C.testata, 10, C.bordo, 3);
      t.testo(`Giorno ${stato.tempo.giorno}`, xi + 10, yi + 19, { dim: 8, colore: C.chiaroDebole, max: w - 66 });
      t.testo(formatOrario(stato.tempo.minuti), xi + w - 12, yi + 19, { dim: 9, colore: C.chiaro, allinea: 'right' });
      t.testo(_prezzoIt(stato.soldi || 0), xi + w - 12, yi + 42, { dim: 11, colore: C.giallo, allinea: 'right', max: w - 24 });
      // Obiettivo (js/obiettivi.js): il posto, il punto preciso e cosa fare. In verticale
      // prende tutta la larghezza, sotto al menu; in orizzontale sta sotto ai soldi.
      const [posto, punto] = Obiettivi.attuale().split(' - ');
      const xo = t.verticale ? 8 : xi, wo = t.verticale ? t.w - 16 : w, lt = wo - 22;
      const pezzi = [[posto, C.testo], [punto, C.testo], [Obiettivi.spiegazione(), C.testoDebole]]
        .filter(([testo]) => testo).map(([testo, colore]) => ({ testo, colore, righe: t.aCapo(testo, lt, 8).length }));
      const ho = 28 + pezzi.reduce((a, p) => a + p.righe * 13 + 4, 0);
      let yo = yi + 68;
      t.rett(xo, yo, wo, ho, C.carta, 10, C.bordo, 3);
      t.testo('OBIETTIVO', xo + 11, yo + 15, { dim: 7, colore: C.testoDebole });
      yo += 31;
      for (const p of pezzi) yo = t.paragrafo(p.testo, xo + 11, yo, lt, { dim: 8, passo: 13, colore: p.colore }) + 4;
    }
  }

  // ── Pezzi comuni ai menu disegnati con TelaMenu ──
  function _prezzoIt(n) { return `₽ ${n.toLocaleString('it-IT')}`; }

  // Collega i tasti di una schermata. I tasti a schermo mandano A = Invio, B = B.
  function _tastiMenu(scena, { su, giu, sinistra, destra, conferma, indietro }) {
    const lega = (tasti, f) => {
      if (!f) return;
      const conSuono = (...a) => { if (typeof Suoni !== 'undefined') Suoni.fai('se_select', { volume: 0.7 }); return f(...a); };
      tasti.forEach(k => scena.input.keyboard.on(`keydown-${k}`, conSuono));
    };
    lega(['UP'], su);
    lega(['DOWN'], giu);
    lega(['LEFT'], sinistra);
    lega(['RIGHT'], destra);
    lega(['ENTER', 'SPACE'], conferma);
    lega(['ESC', 'B'], indietro);
  }

  const _chiaveIconaOggetto = (o) => (o.img ? `oggetto-icona-${o.img}` : null);
  function _caricaIconeOggetti(scena, oggetti, poi) {
    _caricaMancanti(scena, oggetti.filter(o => o.img).map(o => [_chiaveIconaOggetto(o), CARTELLA_ICONE_OGGETTI + o.img]), poi);
  }
  function _iconaOggetto(t, o, x, y, d) {
    const k = _chiaveIconaOggetto(o);
    if (k && t._sorgente(k)) t.sprite(k, x, y, d, d);
    else t.testo(o.icona || '?', x + d / 2, y + d / 2, { dim: d * 0.6, allinea: 'center' });
  }

  // Scheda dell'oggetto scelto + elenco (Borsa e Market), sotto le linguette.
  // righe = [{ oggetto, destra, spento }]; sotto = riga piccola nella scheda;
  // zaino = immagine da mettere in alto a destra (solo in verticale).
  function _schedaEElencoOggetti(t, p, righe, cursore, sotto, vuoto, zaino = null) {
    const C = TelaMenu.COLORI;
    const su = t.verticale, wS = su ? p.w : p.w * 0.38, hS = su ? 134 : p.h;
    if (su) { // due riquadri staccati
      t.rett(p.x, p.y, p.w, p.h, C.fondo);
      t.rett(p.x, p.y, p.w, 20, C.carta);
      t.rett(p.x, p.y, p.w, hS, C.carta, 8);
      t.rett(p.x, p.y + hS + 8, p.w, p.h - hS - 8, C.carta, 8);
    } else t.rett(p.x + wS, p.y + 10, 1, p.h - 20, C.linea);
    const elenco = su ? { x: p.x, y: p.y + hS + 8, w: p.w, h: p.h - hS - 8 } : { x: p.x + wS, y: p.y, w: p.w - wS, h: p.h };
    if (!righe.length) {
      t.paragrafo(vuoto, p.x + 14, p.y + 28, wS - 28, { dim: 9, passo: 16, colore: C.testoDebole });
      return;
    }
    const o = righe[cursore].oggetto, x = p.x + 10, y = p.y + 10;
    t.rett(x, y, 60, 60, '#cfe3d0', 8);
    _iconaOggetto(t, o, x + 6, y + 6, 48);
    if (su) {
      const wT = wS - (zaino ? 148 : 92);
      if (zaino) t.sprite(zaino, p.x + p.w - 58, p.y + 18, 48, 48);
      t.testo(o.nome, x + 72, y + 16, { dim: 12, max: wT });
      t.testo(sotto, x + 72, y + 40, { dim: 9, colore: C.testoDebole, max: wT });
    } else {
      t.testo(sotto, x + 70, y + 30, { dim: 9, colore: C.testoDebole, max: wS - 88 });
      t.testo(o.nome, x, y + 76, { dim: 10, max: wS - 20 });
    }
    const yD = y + (su ? 76 : 96);
    t.paragrafo(o.descrizione || '', x + 2, yD, wS - 24, { dim: 8, passo: 13, maxAltezza: p.y + hS - yD });
    t.elenco(elenco, righe.length, cursore, 36, (i, r, scelta) => {
      const { oggetto, destra, spento } = righe[i], yc = r.y + r.h / 2;
      const colore = spento ? '#a09a86' : C.testo;
      _iconaOggetto(t, oggetto, r.x + 7, yc - 13, 26);
      const wd = destra ? t.testo(destra, r.x + r.w - 10, yc, { dim: su ? 10 : 8, allinea: 'right', colore }) : 0;
      t.testo(oggetto.nome, r.x + 43, yc, { dim: 10, colore, max: r.w - 63 - wd });
    });
  }

  /* ══════════════════════════════════════════════════════════
     SCHEDA ALLENATORE (Trainer Card) — nuova, richiesta esplicita
     di Luca ("voglio un menu stile Pokémon identico"): asset reali
     di Essentials (card.png/card_f.png, icon_badges.png), coordinate
     di testo lette da UI_TrainerCard.rb (Scripts.rxdata). Il progetto
     non traccia ID allenatore/Pokédex/tempo di gioco: quelle righe
     dell'originale sono omesse invece di mostrare dati inventati.
     ══════════════════════════════════════════════════════════ */

  const UI_CARD_W = 512, UI_CARD_H = 384;

  class TrainerCardScene extends Phaser.Scene {
    constructor() { super({ key: 'TrainerCardScene' }); }

    preload() {
      const carica = (k, url) => { if (!this.textures.exists(k)) this.load.image(k, url); };
      carica('ui-card-badges', 'sprites/ui/trainercard/icon_badges.png');
      carica('ui-card-eroe-M', 'sprites/Tiles per claude/POKEMONTRAINER_Red.png');
      carica('ui-card-eroe-F', 'sprites/Tiles per claude/POKEMONTRAINER_Leaf.png');
    }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      const vai = (scena) => () => { this.scene.stop(); this.scene.launch(scena); };
      ['ESC', 'B'].forEach(k => this.input.keyboard.on(`keydown-${k}`, vai('PauseMenuScene')));
      ['LEFT', 'RIGHT'].forEach(k => this.input.keyboard.on(`keydown-${k}`, vai('RecapScene')));
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, femmina = giocaLaRagazza();
      const p = _cartaAllenatore(t, 0), su = t.verticale;
      const r = { x: p.x + 12, y: p.y + 12, w: p.w - 24, h: p.h - 24 };
      const meta = su ? r.w : r.w * 0.5;
      // Ritratto + nome.
      const lato = su ? 128 : 96;
      t.rett(r.x, r.y, lato, lato, '#a9cdf0', 8);
      t.immagine(`ui-card-eroe-${femmina ? 'F' : 'M'}`, r.x, r.y, lato, lato);
      const xn = r.x + lato + 14, wn = r.x + meta - xn;
      t.testo('ALLENATORE', xn, r.y + 14, { dim: 8, colore: C.testoDebole, max: wn });
      t.testo(stato.nomeGiocatore || (femmina ? 'Rossa' : 'Rosso'), xn, r.y + 34, { dim: 15, max: wn });
      if (Traguardi.avuto('finale')) t.testo('Signore dei Castelli', xn, r.y + 52, { dim: 8, max: wn, colore: '#b07a10' });
      t.testo('DENARO', xn, r.y + (su ? 78 : 62), { dim: 8, colore: C.testoDebole });
      t.testo(`₽ ${(stato.soldi || 0).toLocaleString('it-IT')}`, xn, r.y + (su ? 97 : 80), { dim: 12, max: wn });
      const giorno = (stato.tempo && stato.tempo.giorno) || 1;
      const yRighe = r.y + lato + 8, hMed = su ? Math.min(170, r.h - lato - 8 - 84) : r.h;
      t.righe([
        ['Zona', nomeVisualizzatoMappa(mappaCorrente) || '—'],
        ['Giorno', `${giorno}, ore ${formatOrario(stato.tempo.minuti)}`],
        ['Passi', (stato.passi || 0).toLocaleString('it-IT')],
      ], { x: r.x, y: yRighe, w: su ? r.w : meta - 6, h: su ? r.h - lato - hMed - 16 : r.h - lato - 8 });

      // Medaglie: 2 file da 4 (vedi sotto _disegnaMedaglia).
      const m = su ? { x: r.x, y: r.y + r.h - hMed, w: r.w, h: hMed } : { x: r.x + meta + 6, y: r.y, w: r.w - meta - 6, h: r.h };
      t.rett(m.x, m.y, m.w, m.h, C.cartaScura, 8);
      const prese = stato.medaglie || [];
      t.testo('MEDAGLIE', m.x + 10, m.y + 14, { dim: 9 });
      t.testo(`${prese.length}/8`, m.x + m.w - 10, m.y + 14, { dim: 9, allinea: 'right' });
      const wc = (m.w - 8) / 4, hc = (m.h - 28) / 2;
      PALESTRE.forEach((pal, i) => {
        const x = m.x + 4 + (i % 4) * wc, y = m.y + 26 + Math.floor(i / 4) * hc;
        const presa = prese.includes(pal.id), d = Math.min(48, hc - 18, wc - 6);
        this._disegnaMedaglia(t, i, pal, presa, x + wc / 2 - d / 2, y + (hc - 14 - d) / 2, d);
        t.testo(presa ? pal.medaglia.replace('Medaglia ', '') : '?', x + wc / 2, y + hc - 8, { dim: 7, allinea: 'center', max: wc - 4, colore: presa ? C.testo : C.testoDebole });
      });
    }

    // Le medaglie originali sono grigie: si colorano col tipo della palestra.
    // Quelle non ancora vinte restano una sagoma chiara.
    _disegnaMedaglia(t, i, pal, presa, x, y, d) {
      const src = t._sorgente('ui-card-badges');
      if (!src) return;
      const cv = document.createElement('canvas');
      cv.width = cv.height = 32;
      const c = cv.getContext('2d');
      c.drawImage(src, i * 32, 0, 32, 32, 0, 0, 32, 32);
      const tipo = Object.keys(TIPO_NOMI).find(k => TIPO_NOMI[k] === pal.tipo);
      c.globalCompositeOperation = presa ? 'multiply' : 'source-in';
      c.fillStyle = presa ? (TIPO_COLORI[tipo] || '#ffd84a') : '#c9c3ab';
      c.fillRect(0, 0, 32, 32);
      c.globalCompositeOperation = 'destination-in'; // il colore resta dentro la sagoma
      c.drawImage(src, i * 32, 0, 32, 32, 0, 0, 32, 32);
      t.ctx.drawImage(cv, x, y, d, d);
    }
  }

  // Cornice con le due linguette Scheda / Progressi. Ritorna il riquadro chiaro.
  function _cartaAllenatore(t, attiva) {
    const z = t.cornice('ALLENATORE', '', [['◀▶', 'Pagina'], ['B', 'Indietro']]);
    return t.linguette(['SCHEDA', 'PROGRESSI'], attiva, z);
  }

  /* ══════════════════════════════════════════════════════════
     POKÉDEX — nuova (sess. 5 set 2026, richiesta esplicita di Luca):
     mancava del tutto come SISTEMA, non solo come voce di menu (in
     Essentials reale vedi 0294_UI_Pokedex_Menu.rb). Limite ID 1-386 già
     deciso in CLAUDE.md. Lista con paginazione (386 voci non ci stanno
     tutte a schermo): specie mai viste mostrano "??????" e restano non
     apribili, esattamente come nei giochi veri. "Vista"/"catturata" si
     segnano da sole (segnaPokedex in app.js, chiamata da creaIstanza/
     cattura/evoluzione in battle.js) — nessuna chiamata PokéAPI in più
     solo per compilare questa lista.
     ══════════════════════════════════════════════════════════ */

  const POKEDEX_ID_MAX = 386;
  const POKEDEX_RIGHE_PAGINA = 10;

  // Carica le immagini che mancano ([chiave, percorso]) e poi richiama "poi"
  // (per ridisegnare). Se ci sono già tutte non fa nulla.
  function _caricaMancanti(scena, elenco, poi) {
    const mancanti = elenco.filter(([k, url]) => k && url && !scena.textures.exists(k));
    if (!mancanti.length) return;
    mancanti.forEach(([k, url]) => scena.load.image(k, url));
    scena.load.once('complete', poi);
    if (!scena.load.isLoading()) scena.load.start();
  }

  class PokedexScene extends Phaser.Scene {
    constructor() { super({ key: 'PokedexScene' }); }

    preload() {
      if (!this.textures.exists('ui-party-ball')) this.load.image('ui-party-ball', 'sprites/ui/party/icon_ball.png');
    }

    // datiRipristino {pagina, cursore}: tornando dalla scheda di un Pokémon la
    // lista resta dov'era (richiesta di Luca, 9 ott 2026).
    create(datiRipristino) {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._pagina = (datiRipristino && datiRipristino.pagina) || 0;
      this._cursore = (datiRipristino && datiRipristino.cursore) || 0;
      this._numPagine = Math.ceil(POKEDEX_ID_MAX / POKEDEX_RIGHE_PAGINA);
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._aggiorna();

      const tasti = this.input.keyboard;
      tasti.on('keydown-UP', () => this._vaiA(this._idScelto() - 1));
      tasti.on('keydown-DOWN', () => this._vaiA(this._idScelto() + 1));
      tasti.on('keydown-LEFT', () => this._vaiA(this._idScelto() - POKEDEX_RIGHE_PAGINA));
      tasti.on('keydown-RIGHT', () => this._vaiA(this._idScelto() + POKEDEX_RIGHE_PAGINA));
      const apri = () => {
        const id = this._idScelto(), voce = stato.pokedex && stato.pokedex[id];
        if (!voce || !voce.visto) return; // mai visto: niente da aprire
        this.scene.stop();
        this.scene.launch('PokedexDetailScene', { id, tornaA: { pagina: this._pagina, cursore: this._cursore } });
      };
      tasti.on('keydown-ENTER', apri);
      tasti.on('keydown-SPACE', apri);
      const indietro = () => { this.scene.stop(); this.scene.launch('PauseMenuScene'); };
      tasti.on('keydown-ESC', indietro);
      tasti.on('keydown-B', indietro);
    }

    _idScelto() { return this._pagina * POKEDEX_RIGHE_PAGINA + this._cursore + 1; }

    _vaiA(id) {
      id = Phaser.Math.Clamp(id, 1, POKEDEX_ID_MAX);
      this._pagina = Math.floor((id - 1) / POKEDEX_RIGHE_PAGINA);
      this._cursore = (id - 1) % POKEDEX_RIGHE_PAGINA;
      this._aggiorna();
    }

    _aggiorna() {
      this._tela.ridisegna();
      const id = this._idScelto(), voce = stato.pokedex && stato.pokedex[id];
      if (voce && voce.visto && voce.spriteFronte) {
        _caricaMancanti(this, [[`pokedex-sprite-${id}`, voce.spriteFronte]], () => this._tela.ridisegna());
      }
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, dex = stato.pokedex || {};
      const visti = Object.values(dex).filter(v => v.visto).length;
      const presi = Object.values(dex).filter(v => v.catturato).length;
      const z = t.cornice('POKÉDEX', `Pag. ${this._pagina + 1}/${this._numPagine}`,
        [['▲▼', 'Scegli'], ['◀▶', 'Pagina'], ['A', 'Apri'], ['B', 'Esci']]);

      // Riquadro del Pokémon scelto: sopra la lista, o a sinistra in orizzontale.
      const su = t.verticale;
      const a = su ? { x: z.x, y: z.y, w: z.w, h: 108 } : { x: z.x, y: z.y, w: z.w * 0.36, h: z.h };
      const b = su ? { x: z.x, y: z.y + 114, w: z.w, h: z.h - 114 } : { x: a.x + a.w + 6, y: z.y, w: z.w - a.w - 6, h: z.h };
      t.rett(a.x, a.y, a.w, a.h, C.carta, 8);
      const id = this._idScelto(), voce = dex[id] || {};
      const lato = 96, sx = su ? a.x + 6 : a.x + a.w / 2 - lato / 2, sy = a.y + 6;
      t.rett(sx, sy, lato, lato, '#cfe3d0', 8);
      if (voce.visto) t.sprite(`pokedex-sprite-${id}`, sx + 6, sy + 6, lato - 12, lato - 12);
      else t.testo('?', sx + lato / 2, sy + lato / 2 + 2, { dim: 40, allinea: 'center', colore: '#9fbba4' });
      const x = su ? sx + lato + 14 : a.x + 10, w = a.x + a.w - 10 - x, y = su ? a.y + 20 : sy + lato + 14;
      t.testo(`N. ${String(id).padStart(3, '0')}`, x, y, { dim: 9, colore: C.testoDebole });
      t.testo(voce.visto ? voce.nome : '??????', x, y + 19, { dim: 13, max: w });
      t.testo(voce.catturato ? 'Catturato' : voce.visto ? 'Visto' : 'Mai visto', x, y + 38, { dim: 9, colore: voce.catturato ? C.sale : C.testoDebole });
      t.testo(su ? `Visti ${visti}  Presi ${presi}` : `Visti ${visti}`, x, y + 67, { dim: 9, max: w });
      if (!su) t.testo(`Presi ${presi}`, x, y + 82, { dim: 9, max: w });

      // Lista: Ball (catturato) o cerchietto (visto), numero, nome — in colonna.
      t.rett(b.x, b.y, b.w, b.h, C.carta, 8);
      const h = (b.h - 12) / POKEDEX_RIGHE_PAGINA;
      for (let i = 0; i < POKEDEX_RIGHE_PAGINA; i++) {
        const n = this._pagina * POKEDEX_RIGHE_PAGINA + i + 1;
        if (n > POKEDEX_ID_MAX) break;
        const v = dex[n] || {}, yr = b.y + 6 + i * h, yc = yr + h / 2;
        if (i === this._cursore) t.rett(b.x + 5, yr + 1, b.w - 10, h - 2, C.giallo, 5);
        else if (i % 2) t.rett(b.x + 5, yr + 1, b.w - 10, h - 2, '#ece7d4', 5);
        if (v.catturato) t.ball(b.x + 22, yc, 7);
        else if (v.visto) { t.ctx.beginPath(); t.ctx.arc(b.x + 22, yc, 5, 0, 7); t.ctx.lineWidth = 2; t.ctx.strokeStyle = C.testoDebole; t.ctx.stroke(); }
        const colore = v.visto ? C.testo : i === this._cursore ? '#7a6200' : '#a09a86';
        t.testo(String(n).padStart(3, '0'), b.x + 42, yc + 0.5, { dim: 10, colore });
        t.testo(v.visto ? v.nome : '??????', b.x + 90, yc + 0.5, { dim: 10, colore, max: b.w - 104 });
      }
    }
  }

  class PokedexDetailScene extends Phaser.Scene {
    constructor() { super({ key: 'PokedexDetailScene' }); }

    init(dati) { this._id = dati.id; this._tornaA = dati.tornaA; }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._voce = stato.pokedex[this._id] || {};
      this._dati = null;
      this._stat = null;
      this._avviso = 'Caricamento...';
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      const ridisegna = () => this._tela.ridisegna();
      _caricaMancanti(this, [[`pokedex-sprite-${this._id}`, this._voce.spriteFronte]], ridisegna);
      PokeAPI.getPokemon(this._id).then(p => { this._stat = p.statistiche; ridisegna(); }, () => {});
      PokeAPI.getPokedexEntry(this._id).then(d => { this._dati = d; }).catch(err => {
        this._avviso = 'Dati non disponibili (connessione assente).';
        console.warn('[Pokédex] Errore scheda:', err.message);
      }).then(ridisegna);
      const indietro = () => { this.scene.stop(); this.scene.launch('PokedexScene', this._tornaA); };
      this.input.keyboard.on('keydown-ESC', indietro);
      this.input.keyboard.on('keydown-B', indietro);
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, d = this._dati, su = t.verticale;
      const z = t.cornice((this._voce.nome || '??????').toUpperCase(), `N. ${String(this._id).padStart(3, '0')}`, [['B', 'Torna alla lista']]);
      t.rett(z.x, z.y, z.w, z.h, C.carta, 8);
      const wa = su ? z.w : z.w * 0.36, ha = su ? Math.min(150, z.h * 0.3) : z.h - 20;
      t.rett(z.x + 10, z.y + 10, wa - 20, ha, '#cfe3d0', 8);
      t.sprite(`pokedex-sprite-${this._id}`, z.x + 20, z.y + 20, wa - 40, ha - 20, 2.5);
      if (this._voce.catturato) t.ball(z.x + 28, z.y + 28, 9);
      const x = su ? z.x + 14 : z.x + wa, w = z.x + z.w - 14 - x;
      let y = su ? z.y + ha + 28 : z.y + 18;
      if (!d) { t.paragrafo(this._avviso, x, y, w, { dim: 9 }); return; }
      if (d.categoria) { t.testo(d.categoria, x, y, { dim: 10, max: w, colore: C.testoDebole }); y += 18; }
      const misure = [];
      if (d.altezza) misure.push(`Alt. ${d.altezza.toFixed(1).replace('.', ',')} m`);
      if (d.peso) misure.push(`Peso ${d.peso.toFixed(1).replace('.', ',')} kg`);
      misure.forEach((v, i) => t.testo(v, x + (w / 2) * i, y + 2, { dim: 9, max: w / 2 - 6 }));
      if (misure.length) y += 16;
      // Potenza = BST, la somma delle 6 statistiche di base (spiegata nella Guida)
      const s = this._stat;
      if (s) {
        const tot = Object.values(s).reduce((a, b) => a + b, 0), g = su ? 17 : 14;
        t.rett(x, y, w, 24, C.testata, 5);
        t.testo('Potenza (BST)', x + 8, y + 12.5, { dim: 9, colore: C.chiaro, max: w - 60 });
        t.testo(String(tot), x + w - 8, y + 12.5, { dim: 13, allinea: 'right', colore: C.giallo });
        y += 31;
        [['PS', 'hp'], ['Attacco', 'attack'], ['Difesa', 'defense'], ['Att.Sp.', 'special-attack'], ['Dif.Sp.', 'special-defense'], ['Velocità', 'speed']]
          .forEach(([n, k]) => {
            const v = s[k] || 0;
            t.testo(n, x, y + g / 2, { dim: 8, colore: C.testoDebole, max: 70 });
            t.testo(String(v), x + 102, y + g / 2, { dim: 9, allinea: 'right' });
            t.rett(x + 110, y + g / 2 - 4, w - 110, 8, C.cartaScura, 4);
            t.rett(x + 110, y + g / 2 - 4, Math.max(6, (w - 110) * Math.min(1, v / 160)), 8, v >= 100 ? '#28b04a' : v >= 60 ? '#e0a010' : '#d8382a', 4);
            y += g;
          });
        y += 4;
      }
      if (d.descrizione) t.paragrafo(d.descrizione, x, y + 10, w, { dim: su ? 9 : 8, passo: su ? 16 : 13, maxAltezza: z.y + z.h - y - 14 });
    }
  }

  /* ══════════════════════════════════════════════════════════
     OPZIONI — nuova (sess. 5 set 2026): controlla solo cose che hanno
     un effetto vero nel gioco (niente volume: il progetto non ha ancora
     un sistema audio, aggiungerne uno finto sarebbe un controllo senza
     effetto — segnalato a Luca, resta un lavoro futuro a sé).
     ══════════════════════════════════════════════════════════ */

  const OPZIONI_VELOCITA_TESTO = ['lenta', 'normale', 'veloce'];
  const OPZIONI_VELOCITA_LABEL = { lenta: 'Lenta', normale: 'Normale', veloce: 'Veloce' };

  class OpzioniScene extends Phaser.Scene {
    constructor() { super({ key: 'OpzioniScene' }); }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      const o = stato.opzioni;
      const siNo = [[true, 'Sì'], [false, 'No']];
      this._voci = [
        { nome: 'Velocità testo', chiave: 'velocitaTesto', valori: OPZIONI_VELOCITA_TESTO.map(v => [v, OPZIONI_VELOCITA_LABEL[v]]) },
        // La musica cambia SUBITO, non alla prossima traccia.
        { nome: 'Musica', chiave: 'musicaAttiva', valori: siNo, dopo: () => { if (typeof Musica !== 'undefined') Musica.impostaMuto(!o.musicaAttiva); } },
        { nome: 'Suoni e versi', chiave: 'suoniAttivi', valori: siNo },
        { nome: 'Animazioni lotta', chiave: 'animazioniBattaglia', valori: siNo },
        { nome: 'Esperienza condivisa', chiave: 'expCondivisa', valori: siNo },
        // 'shift' = dopo un KO si sceglie chi mandare in campo; 'set' = decide il gioco (js/battle.js).
        { nome: 'Dopo un KO', chiave: 'stileLotta', valori: [['shift', 'Scelgo io'], ['set', 'Automatico']] },
        { nome: 'Gioca offline', offline: true },
      ];
      this._cursore = 0;
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();

      const muovi = (d) => { this._cursore = (this._cursore + d + this._voci.length) % this._voci.length; this._tela.ridisegna(); };
      _tastiMenu(this, {
        su: () => muovi(-1), giu: () => muovi(1),
        sinistra: () => this._cambia(-1), destra: () => this._cambia(1), conferma: () => this._cambia(1),
        indietro: () => { this.scene.stop(); this.scene.launch('PauseMenuScene'); },
      });
    }

    _attivo(v) {
      const i = v.valori.findIndex(([val]) => val === stato.opzioni[v.chiave]);
      if (i >= 0) return i;
      return v.chiave === 'stileLotta' ? 0 : v.valori.length - 1; // mai impostata
    }

    _cambia(d) {
      const v = this._voci[this._cursore];
      if (v.offline) { AppOffline.apri().then(() => this._tela.ridisegna()); return; }
      stato.opzioni[v.chiave] = v.valori[(this._attivo(v) + d + v.valori.length) % v.valori.length][0];
      if (v.dopo) v.dopo();
      if (typeof salvaPartita === 'function') salvaPartita();
      this._tela.ridisegna();
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, su = t.verticale, n = this._voci.length;
      const z = t.cornice('OPZIONI', '', [['▲▼', 'Scegli'], ['◀▶', 'Cambia'], ['B', 'Indietro']]);
      const gap = su ? 6 : 4, h = Math.min(66, (z.h - gap * (n - 1)) / n);
      this._voci.forEach((v, i) => {
        const y = z.y + i * (h + gap), scelta = i === this._cursore;
        t.rett(z.x, y, z.w, h, scelta ? C.cartaScelta : C.carta, 8, scelta ? C.giallo : null, 3);
        // In verticale i valori stanno sotto il nome, in orizzontale di fianco.
        const wNome = su ? z.w - 28 : z.w * 0.44;
        t.testo(v.nome, z.x + 14, su ? y + h * 0.27 : y + h / 2, { dim: 10, max: wNome - 8 });
        const valori = v.offline ? [AppOffline.etichetta()] : v.valori.map(([, nome]) => nome);
        const attivo = v.offline ? 0 : this._attivo(v);
        const x0 = su ? z.x + 14 : z.x + wNome + 10, wTot = z.x + z.w - 14 - x0;
        const w = (wTot - (valori.length - 1) * 6) / valori.length, hB = su ? h * 0.38 : h - 12, yB = su ? y + h * 0.5 : y + 6;
        valori.forEach((nome, k) => {
          const x = x0 + k * (w + 6);
          t.rett(x, yB, w, hB, k === attivo ? C.testata : C.cartaScura, 5);
          t.testo(nome, x + w / 2, yB + hB / 2 + 0.5, { dim: 9, allinea: 'center', max: w - 8, colore: k === attivo ? C.chiaro : '#8b8672' });
        });
      });
    }
  }

  /* ══════════════════════════════════════════════════════════
     GUIDA — START → Guida: elenco degli argomenti e, con [A], la pagina
     (1 gen 2027, richiesta di Luca). I testi stanno in js/guida.js.
     ══════════════════════════════════════════════════════════ */
  // TIMBRI (1 gen 2027): la raccolta dei traguardi, dati e premi in js/segreti.js.
  let ultimoTimbro = 0;
  class TimbriScene extends Phaser.Scene {
    constructor() { super({ key: 'TimbriScene' }); }

    preload() {
      if (!this.textures.exists('ui-card-badges')) this.load.image('ui-card-badges', 'sprites/ui/trainercard/icon_badges.png');
    }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      Traguardi.controlla();
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      _caricaMancanti(this, Traguardi.TRAGUARDI.filter(g => g.icona).map(g => [`pkm-icon-${g.icona}`, `sprites/pokemon_icons/${g.icona}.png`]), () => this._tela.ridisegna());
      const n = Traguardi.TRAGUARDI.length;
      const muovi = (d) => () => { ultimoTimbro = (ultimoTimbro + d + n) % n; this._tela.ridisegna(); };
      const col = () => this._colonne;
      _tastiMenu(this, { su: () => muovi(-col())(), giu: () => muovi(col())(), sinistra: muovi(-1), destra: muovi(1),
        indietro: () => { this.scene.stop(); this.scene.launch('PauseMenuScene'); } });
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, lista = Traguardi.TRAGUARDI, su = t.verticale;
      const fatti = lista.filter(g => Traguardi.avuto(g.id)).length;
      const z = t.cornice('TIMBRI', `${fatti}/${lista.length}`, [['▲▼◀▶', 'Scegli'], ['B', 'Indietro']]);
      const a = su ? { x: z.x, y: z.y, w: z.w, h: z.h - 160 } : { x: z.x, y: z.y, w: z.w * 0.52, h: z.h };
      const b = su ? { x: z.x, y: a.y + a.h + 6, w: z.w, h: 154 } : { x: a.x + a.w + 6, y: z.y, w: z.w - a.w - 6, h: z.h };
      t.rett(a.x, a.y, a.w, a.h, C.carta, 8);
      const col = this._colonne = 6, righe = Math.ceil(lista.length / col);
      const wc = (a.w - 12) / col, hc = (a.h - 12) / righe;
      lista.forEach((g, i) => {
        const x = a.x + 6 + (i % col) * wc, y = a.y + 6 + Math.floor(i / col) * hc;
        if (i === ultimoTimbro) t.rett(x + 1, y + 1, wc - 2, hc - 2, '#ffe68a', 6, C.giallo, 2);
        this._timbro(t, g, x + wc / 2, y + hc / 2, Math.min(wc, hc) / 2 - 5, Traguardi.avuto(g.id));
      });
      const g = lista[ultimoTimbro], preso = Traguardi.avuto(g.id);
      t.rett(b.x, b.y, b.w, b.h, C.carta, 8);
      t.testo(g.titolo, b.x + 10, b.y + 16, { dim: 11, max: b.w - 20 });
      const yT = b.y + 36, testo = typeof g.come === 'function' ? g.come() : g.come;
      t.paragrafo(preso ? 'Completato! ' + (g.gruppo === 'paese' ? 'Hai scoperto tutto quello che c\'era da scoprire.' : g.gruppo === 'palestra' ? 'Vittoria perfetta, nessuno a terra.' : g.id === 'finale' ? 'Nessuno conosce i Castelli meglio di te.' : 'Un timbro da far vedere a tutti.') : testo,
        b.x + 10, yT, b.w - 20, { dim: su ? 8 : 7, passo: su ? 14 : 11, maxAltezza: b.h - (su ? 62 : 78) });
      t.testo(preso ? 'VINTO' : 'PREMIO', b.x + 10, b.y + b.h - (su ? 14 : 30), { dim: 7, colore: preso ? C.sale : C.testoDebole });
      t.testo(Traguardi.testoPremio(g.premio), su ? b.x + 62 : b.x + 10, b.y + b.h - 14, { dim: 8, max: su ? b.w - 72 : b.w - 20, colore: preso ? C.sale : C.testo });
    }

    // Un timbro a inchiostro: un po' storto e colorato se preso, tratteggiato se manca.
    _timbro(t, g, x, y, r, preso) {
      const c = t.ctx, colore = preso ? { paese: '#c0392b', palestra: '#2a6ab0', impresa: '#b07a10' }[g.gruppo] : '#c3bda6';
      c.save();
      c.translate(x, y);
      if (preso) c.rotate(((g.id.length * 7) % 5 - 2) * 0.07);
      c.strokeStyle = colore;
      c.lineWidth = preso ? 3 : 1.5;
      if (!preso) c.setLineDash([4, 4]);
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
      c.setLineDash([]);
      if (preso) { c.lineWidth = 1; c.beginPath(); c.arc(0, 0, r - 4, 0, 7); c.stroke(); }
      if (!preso) c.globalAlpha = g.sigla ? 1 : 0.45;
      if (g.sigla) {
        t.testo(g.sigla, 0, 1, { dim: Math.min(11, r * 0.5), allinea: 'center', colore });
        if (preso) { c.fillStyle = colore; c.fillRect(-r * 0.5, -r * 0.42, r, 2); c.fillRect(-r * 0.5, r * 0.4, r, 2); }
      } else if (g.palestra) {
        const d = r * 1.25;
        TrainerCardScene.prototype._disegnaMedaglia(t, g.medaglia, g.palestra, preso, -d / 2, -d / 2, d);
      } else t.sprite(`pkm-icon-${g.icona}`, -r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
      c.restore();
    }
  }

  class GuidaScene extends Phaser.Scene {
    constructor() { super({ key: 'GuidaScene' }); }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._cursore = 0;
      this._aperta = false;
      this._tipo = 1;                   // nella pagina dei tipi: quello scelto (si parte dal Fuoco)
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      _caricaMancanti(this, GUIDA.map(g => [`pkm-icon-${g.icona}`, `sprites/pokemon_icons/${g.icona}.png`]), () => this._tela.ridisegna());
      const vai = (d) => { this._cursore = (this._cursore + d + GUIDA.length) % GUIDA.length; this._tela.ridisegna(); };
      const apri = (si) => { this._aperta = si; this._tela.ridisegna(); };
      const suTipi = () => this._aperta && GUIDA[this._cursore].tipi;
      const nTipi = Object.keys(TABELLA_TIPI).length;
      const cambiaTipo = (d) => { this._tipo = (this._tipo + d + nTipi) % nTipi; this._tela.ridisegna(); };
      _tastiMenu(this, {
        // In orizzontale l'elenco è su due colonne: ▲▼ cambiano riga, ◀▶ colonna.
        su: () => (suTipi() ? cambiaTipo(-1) : vai(this._aperta ? -1 : -this._colonne)),
        giu: () => (suTipi() ? cambiaTipo(1) : vai(this._aperta ? 1 : this._colonne)),
        sinistra: () => vai(-1), destra: () => vai(1),
        conferma: () => (suTipi() ? cambiaTipo(1) : this._aperta ? vai(1) : apri(true)),
        indietro: () => { if (this._aperta) apri(false); else { this.scene.stop(); this.scene.launch('PauseMenuScene'); } },
      });
    }

    _icona(t, g, x, y, d) { t.sprite(`pkm-icon-${g.icona}`, x, y, d, d); }

    _disegna(t) { if (this._aperta) this._pagina(t); else this._elenco(t); }

    _elenco(t) {
      const C = TelaMenu.COLORI, col = t.verticale ? 1 : 2, tutte = Math.ceil(GUIDA.length / col), gap = 4;
      this._colonne = col;
      const z = t.cornice('GUIDA', `${this._cursore + 1}/${GUIDA.length}`, [[t.verticale ? '▲▼' : '▲▼◀▶', 'Scegli'], ['A', 'Leggi'], ['B', 'Indietro']]);
      // Righe intere che ci stanno; l'elenco scorre tenendo la scelta in vista.
      const quante = Math.min(tutte, Math.floor((z.h + gap) / ((t.verticale ? 31 : 27) + gap)));
      const riga = Math.floor(this._cursore / col);
      this._prima = Phaser.Math.Clamp(this._prima || 0, riga - quante + 1 + (riga < tutte - 1 ? 1 : 0), Math.max(0, riga - (riga ? 1 : 0)));
      this._prima = Phaser.Math.Clamp(this._prima, 0, tutte - quante);
      const scorre = tutte > quante, largo = z.w - (scorre ? 12 : 0);
      const w = (largo - gap * (col - 1)) / col, h = (z.h - gap * (quante - 1)) / quante;
      GUIDA.forEach((g, i) => {
        const r = Math.floor(i / col) - this._prima;
        if (r < 0 || r >= quante) return;
        const x = z.x + (i % col) * (w + gap), y = z.y + r * (h + gap), scelta = i === this._cursore;
        t.rett(x, y, w, h, scelta ? C.cartaScelta : C.carta, 7, scelta ? C.giallo : null, 3);
        this._icona(t, g, x + 8, y + 2, h - 4);
        t.testo(g.titolo, x + h + 14, y + h / 2 + 0.5, { dim: 10, max: w - h - 22 });
      });
      if (scorre) {                                  // barretta: a che punto dell'elenco sei
        t.rett(z.x + z.w - 7, z.y, 6, z.h, C.testata, 3);
        t.rett(z.x + z.w - 7, z.y + z.h * this._prima / tutte, 6, z.h * quante / tutte, C.giallo, 3);
      }
    }

    _pagina(t) {
      const C = TelaMenu.COLORI, g = GUIDA[this._cursore];
      if (g.tipi) { this._paginaTipi(t, g); return; }
      const righe = typeof g.righe === 'function' ? g.righe() : g.righe;
      const z = t.cornice('GUIDA', `${this._cursore + 1}/${GUIDA.length}`, [['◀▶', 'Altro argomento'], ['B', 'Elenco']]);
      const hT = t.verticale ? 52 : 36, wE = 62, xT = z.x + wE + 20, wT = z.w - wE - 32;
      t.rett(z.x, z.y, z.w, z.h, C.carta, 10);
      this._icona(t, g, z.x + 10, z.y + 4, hT - 8);
      t.testo(g.titolo, z.x + hT + 12, z.y + hT / 2 + 1, { dim: 13, max: z.w - hT - 24 });
      t.rett(z.x + 10, z.y + hT, z.w - 20, 2, C.linea);
      // Il carattere più grande con cui tutta la pagina entra nel riquadro
      const spazio = z.h - hT - 20;
      let dim = 11, alte, tot;
      do {
        dim -= 0.5;
        alte = righe.map(([, testo]) => Math.max(20, this._quante(t, testo, wT, dim) * dim * 1.6));
        tot = alte.reduce((a, b) => a + b, 0) + 8 * (righe.length - 1);
      } while (tot > spazio && dim > 6);
      const aria = Math.min(18, 8 + Math.max(0, spazio - tot) / righe.length);
      let y = z.y + hT + 12;
      righe.forEach(([etichetta, testo], i) => {
        if (etichetta === 'FRECCE') {
          t.rett(z.x + 10, y, wE, 20, C.giallo, 5);
          ['sx', 'su', 'giu', 'dx'].forEach((v, k) => t.freccia(v, z.x + 19 + k * 14.5, y + 10, 3.5, C.testo));
        } else {
          t.rett(z.x + 10, y, wE, 20, etichetta === '!' ? '#d6342c' : C.giallo, 5);
          t.testo(etichetta, z.x + 10 + wE / 2, y + 10.5, { dim: 9, allinea: 'center', max: wE - 8, colore: etichetta === '!' ? C.chiaro : C.testo });
        }
        t.paragrafo(testo, xT, y + 10, wT, { dim, passo: dim * 1.6 });
        y += alte[i] + aria;
      });
    }

    // La pagina dei tipi: i 18 tipi in alto (o a sinistra), sotto quello scelto
    // quando attacca e quando si difende. Tutto calcolato da TABELLA_TIPI.
    _paginaTipi(t, g) {
      const C = TelaMenu.COLORI, tipi = Object.keys(TABELLA_TIPI), mio = tipi[this._tipo];
      const z = t.cornice('GUIDA', `${this._cursore + 1}/${GUIDA.length}`, [['▲▼', 'Cambia tipo'], ['◀▶', 'Altro'], ['B', 'Elenco']]);
      t.rett(z.x, z.y, z.w, z.h, C.carta, 10);
      const su = t.verticale, wG = su ? z.w - 20 : z.w * 0.42, st = su ? 1 : 0.84,   // st: in orizzontale tutto più stretto
        col = 3, gap = 5;
      this._icona(t, g, z.x + 8, z.y + 2, 26);
      t.testo(g.titolo, z.x + 40, z.y + 16, { dim: 11, max: wG - 34 });
      const wC = (wG - gap * (col - 1)) / col, hC = su ? 19 : Math.min(28, (z.h - 46) / 6 - gap), y0 = z.y + 34;
      tipi.forEach((tipo, i) => {
        const x = z.x + 10 + (i % col) * (wC + gap), y = y0 + Math.floor(i / col) * (hC + gap);
        if (i === this._tipo) t.rett(x - 3, y - 3, wC + 6, hC + 6, C.giallo, 6, C.testo, 1.5);
        t.tipo(tipo, x, y, wC, hC);
      });
      const val = (att, dif) => (TABELLA_TIPI[att][dif] === undefined ? 1 : TABELLA_TIPI[att][dif]);
      const gruppi = [
        ['QUANDO ATTACCA'],
        ['Super efficace su (x2)', tipi.filter(a => val(mio, a) === 2)],
        ['Poco efficace su (x0,5)', tipi.filter(a => val(mio, a) === 0.5)],
        ['Nessun effetto su', tipi.filter(a => val(mio, a) === 0)],
        ['QUANDO SI DIFENDE'],
        ['Debole contro (x2)', tipi.filter(a => val(a, mio) === 2)],
        ['Resiste a (x0,5)', tipi.filter(a => val(a, mio) === 0.5)],
        ['Immune a', tipi.filter(a => val(a, mio) === 0)],
      ].filter(r => r.length === 1 || r[1].length || /^(Super|Debole)/.test(r[0]));
      const xD = su ? z.x + 10 : z.x + wG + 24, wD = z.x + z.w - 10 - xD, yD = su ? y0 + 6 * (hC + gap) + 6 : z.y + 8;
      const nCol = Math.max(3, Math.floor(wD / 78)), wE = (wD - 4 * (nCol - 1)) / nCol;
      const file = gruppi.reduce((n, r) => n + (r[1] ? Math.ceil(r[1].length / nCol) : 0), 0);
      // ogni titolo 13 di altezza, le fasce 20: il resto si divide fra le file di etichette
      const fisso = gruppi.reduce((n, r) => n + (r[1] ? 15 : 22) * st, 0);
      const hE = Math.max(9, Math.min(19, (z.y + z.h - 8 - yD - fisso) / Math.max(1, file) - 3));
      let y = yD;
      gruppi.forEach(([nome, lista]) => {
        if (!lista) {
          t.rett(xD, y, wD, 17 * st, C.testata, 4);
          t.testo(`${TIPO_NOMI[mio].toUpperCase()}: ${nome}`, xD + wD / 2, y + 9 * st, { dim: 8 * st, allinea: 'center', colore: C.giallo, max: wD - 10 });
          y += 22 * st; return;
        }
        t.testo(nome + (lista.length ? '' : ': nessuno'), xD, y + 6 * st, { dim: 7.5 * st, colore: /^(Super|Resiste|Immune)/.test(nome) ? '#1f7a3d' : '#b3261e', max: wD });
        y += 13 * st;
        lista.forEach((tipo, i) => t.tipo(tipo, xD + (i % nCol) * (wE + 4), y + Math.floor(i / nCol) * (hE + 3), wE, hE));
        y += Math.ceil(lista.length / nCol) * (hE + 3) + 2 * st;
      });
    }

    // Quante righe occupa un testo andando a capo (stessa regola di TelaMenu.paragrafo)
    _quante(t, testo, larg, dim) {
      t.ctx.font = `${dim}px 'Press Start 2P', monospace`;
      let n = 1, riga = '';
      testo.split(/\s+/).forEach(p => {
        const prova = riga ? `${riga} ${p}` : p;
        if (riga && t.ctx.measureText(prova).width > larg) { n++; riga = p; } else riga = prova;
      });
      return n;
    }
  }

  /* ══════════════════════════════════════════════════════════
     SQUADRA — prima sotto-schermata nativa (le altre seguono una
     alla volta). Griglia dei 6 Pokémon: sprite, nome, livello,
     barra HP — stessi dati di app.js:renderSquadra, ridisegnati in
     Canvas invece che in HTML/CSS. Il dettaglio di un singolo
     Pokémon (mosse/oggetti/evoluzione) NON è ancora migrato: resta
     il prossimo passo concordato con Luca, non è una funzione rotta,
     semplicemente questa prima versione mostra solo la rosa.
     ══════════════════════════════════════════════════════════ */

  // Chiave texture Phaser per lo sprite/icona di un Pokémon: basata
  // sull'URL (identità della specie), MAI sulla posizione in squadra —
  // altrimenti dopo uno scambio (Ordina/trascinamento) l'icona resta quella
  // vecchia dello slot mentre nome/HP si aggiornano (bug segnalato da Luca:
  // "quando faccio ordina non si invertono gli sprite, si scambiano nome e
  // tutto ma gli sprite no").
  function chiaveIconaSprite(url) { return url ? `party-icon-src:${url}` : null; }

  class PartyScene extends Phaser.Scene {
    constructor() { super({ key: 'PartyScene' }); }

    _squadraAttuale() {
      return (typeof stato !== 'undefined' && Array.isArray(stato.squadra)) ? stato.squadra : [];
    }

    preload() {
      const carica = (key, file) => { if (!this.textures.exists(key)) this.load.image(key, `sprites/ui/party/${file}`); };
      // Pannelli e Poké Ball originali: "round" per il primo della squadra,
      // "rect" per gli altri, in tutte le varianti (scelto, KO, in scambio).
      ['round', 'rect'].forEach(forma => {
        ['', '_sel', '_faint', '_faint_sel', '_swap', '_swap_sel', '_swap_sel2'].forEach(v =>
          carica(`ui-party-panel-${forma}${v}`, `panel_${forma}${v}.png`));
      });
      carica('ui-party-panel-blank', 'panel_blank.png');
      carica('ui-party-ball', 'icon_ball.png');
      carica('ui-party-ball-sel', 'icon_ball_sel.png');
      carica('ui-party-item', 'icon_item.png');
      this._squadraAttuale().forEach(p => {
        if (!p) return;
        const chiave = chiaveIconaPokemon(p.nome);
        if (!this.textures.exists(`pkm-icon-${chiave}`)) this.load.image(`pkm-icon-${chiave}`, `sprites/pokemon_icons/${chiave}.png`);
      });
    }

    // dati.cursore: tornando dalla scheda di un Pokémon si resta su di lui.
    create(dati) {
      // Niente click/tocco qui (richiesta esplicita di Luca, 10 ott 2026): solo
      // tasti (freccette + A/Invio/Spazio = conferma, B/Esc = indietro).
      this.input.enabled = false;
      const squadra = this._squadraAttuale();
      this._cursore = dati && squadra[dati.cursore] ? dati.cursore : Math.max(0, squadra.findIndex(p => p));
      this._modoOrdina = null;    // posizione del Pokémon "preso in mano"
      this._menuCursore = null;   // null = menu Info/Ordina chiuso
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();

      const muovi = (dRiga, dCol) => {
        if (this._menuCursore !== null) {
          if (dRiga) { this._menuCursore = 1 - this._menuCursore; this._tela.ridisegna(); }
          return;
        }
        const sq = this._squadraAttuale(), cols = this._colonne;
        const col = Phaser.Math.Clamp((this._cursore % cols) + dCol, 0, cols - 1);
        const riga = Phaser.Math.Clamp(Math.floor(this._cursore / cols) + dRiga, 0, 6 / cols - 1);
        const validi = sq.map((p, i) => (p ? i : -1)).filter(i => i >= 0);
        if (!validi.length) return;
        // Casella vuota (squadra non al completo): va alla scheda più vicina.
        const voluto = riga * cols + col;
        this._cursore = validi.reduce((m, i) => (Math.abs(i - voluto) < Math.abs(m - voluto) ? i : m), validi[0]);
        this._tela.ridisegna();
      };
      this.input.keyboard.on('keydown-UP',    () => muovi(-1, 0));
      this.input.keyboard.on('keydown-DOWN',  () => muovi(1, 0));
      this.input.keyboard.on('keydown-LEFT',  () => muovi(0, -1));
      this.input.keyboard.on('keydown-RIGHT', () => muovi(0, 1));

      const conferma = () => {
        const sq = this._squadraAttuale();
        if (!sq[this._cursore]) return;
        if (this._menuCursore === 0) {
          const idx = this._cursore;
          this.scene.stop();
          this.scene.launch('PartyDetailScene', { idx });
          return;
        }
        if (this._menuCursore === 1) {
          this._menuCursore = null;
          this._modoOrdina = this._cursore;
        } else if (this._modoOrdina === null) {
          this._menuCursore = 0;
        } else if (this._modoOrdina === this._cursore) {
          this._modoOrdina = null;
        } else {
          const i = this._modoOrdina, j = this._cursore;
          [sq[i], sq[j]] = [sq[j], sq[i]];
          this._modoOrdina = null;
          if (typeof salvaPartita === 'function') salvaPartita();
        }
        this._tela.ridisegna();
      };
      this.input.keyboard.on('keydown-ENTER', conferma);
      this.input.keyboard.on('keydown-SPACE', conferma);

      // B: chiude il menu, poi annulla lo scambio, poi esce.
      const indietro = () => {
        if (this._menuCursore !== null) { this._menuCursore = null; this._tela.ridisegna(); return; }
        if (this._modoOrdina !== null) { this._modoOrdina = null; this._tela.ridisegna(); return; }
        this.scene.stop();
        this.scene.launch('PauseMenuScene');
      };
      this.input.keyboard.on('keydown-ESC', indietro);
      this.input.keyboard.on('keydown-B', indietro);
    }

    // Quale variante del pannello usare (stesse regole dell'originale).
    _varianteCarta(pkm, idx) {
      const scelto = idx === this._cursore, preso = idx === this._modoOrdina;
      if (scelto && preso) return '_swap_sel2';
      if (scelto && this._modoOrdina !== null) return '_swap_sel';
      if (preso) return '_swap';
      return (!pkm.uovo && pkm.hpAttuale <= 0 ? '_faint' : '') + (scelto ? '_sel' : '');
    }

    _disegna(t) {
      const squadra = this._squadraAttuale();
      const aiuti = this._modoOrdina !== null
        ? [['A', 'Scambia di posto'], ['B', 'Annulla']]
        : this._menuCursore !== null ? [['▲▼', 'Scegli'], ['A', 'Conferma'], ['B', 'Chiudi']]
        : [['A', 'Info / Ordina'], ['B', 'Indietro']];
      const z = t.cornice('SQUADRA', `${squadra.filter(p => p).length}/6`, aiuti);
      const cols = this._colonne = t.verticale ? 2 : 3;
      const righe = 6 / cols, gap = 6;
      const w = (z.w - gap * (cols - 1)) / cols;
      const h = Math.min(160, (z.h - gap * (righe - 1)) / righe);
      const pos = (i) => ({ x: z.x + (i % cols) * (w + gap), y: z.y + Math.floor(i / cols) * (h + gap) });
      for (let i = 0; i < 6; i++) this._disegnaCarta(t, squadra[i], i, pos(i), w, h);
      if (!squadra.some(p => p)) t.testo('Nessun Pokémon', t.w / 2, t.h / 2, { dim: 12, colore: '#fff', allinea: 'center' });
      if (this._menuCursore !== null) {
        const p = pos(this._cursore);
        t.menu([{ testo: 'Info' }, { testo: 'Ordina' }], this._menuCursore, p.x + w / 2, p.y + h / 2);
      }
    }

    _disegnaCarta(t, pkm, i, { x, y }, w, h) {
      const K = 0.75;
      if (!pkm) {
        t.ctx.globalAlpha = 0.35;
        t.pannello('ui-party-panel-blank', x, y, w, h, 24, K);
        t.ctx.globalAlpha = 1;
        return;
      }
      const forma = i === 0 ? 'round' : 'rect';
      t.pannello(`ui-party-panel-${forma}${this._varianteCarta(pkm, i)}`, x, y, w, h, i === 0 ? 48 : 24, K);
      const bianco = { colore: '#fff', ombra: 'rgba(0,0,0,.55)' };
      const dx = x + w - 13;

      // Riga 1: Poké Ball (si apre sul Pokémon scelto) + nome + genere.
      const scelto = i === this._cursore;
      t.immagine(scelto ? 'ui-party-ball-sel' : 'ui-party-ball', x + 5, y + 1, 33, 42);
      const xNome = x + 43;
      t.testo(pkm.uovo ? 'Uovo' : pkm.nome, xNome, y + 21, { ...bianco, dim: 10, max: dx - 14 - xNome });
      if (!pkm.uovo) t.genere(pkm.genere, dx - 4, y + 20, 16, true);

      // Riga 3 (dal basso): barra PS e numeri.
      const yBarra = y + h - 35;

      // Riga 2, in mezzo: icona grande + livello/stato.
      const lato = 64;
      const yIcona = Math.min(y + 32, yBarra - lato + 4);
      t.immagine(`pkm-icon-${chiaveIconaPokemon(pkm.nome)}`, x + 16, yIcona, lato, lato);
      if (pkm.oggetto) t.immagine('ui-party-item', x + 70, yBarra - 18, 16, 16);
      if (pkm.uovo) {
        t.testo(`${pkm.passiRimanenti} passi`, x + 15, yBarra + 14, { ...bianco, dim: 8, max: w - 28 });
        return;
      }
      const yLv = y + 32 + (yBarra - y - 32) / 2;
      const sigla = pkm.hpAttuale <= 0 ? 'KO' : (pkm.condizione && SIGLE_STATO_SOMMARIO[pkm.condizione.tipo]);
      t.testo(`Lv.${pkm.livello}`, dx, sigla ? yLv - 9 : yLv, { ...bianco, dim: 10, allinea: 'right' });
      if (sigla) t.etichetta(sigla, dx - 38, yLv + 2, 38, 16, COLORI_STATO[sigla] || '#b02020', 8);
      t.barraPS(x + 15, yBarra, dx - x - 15, 10, pkm);
      t.testo('PS', x + 17, yBarra + 19, { ...bianco, dim: 8 });
      t.testo(`${pkm.hpAttuale}/${pkm.hpMax}`, dx, yBarra + 19, { ...bianco, dim: 9, allinea: 'right' });
    }
  }

  /* ══════════════════════════════════════════════════════════
     SCHEDA DI UN SINGOLO POKÉMON — 3 pagine (Info / Statistiche / Mosse),
     ◀▶ cambia pagina, ▲▼ cambia Pokémon. Disegnata con TelaMenu
     (js/tela-menu.js). A su Info/Statistiche apre il menu delle azioni
     (togli oggetto, rilascia, ...); A su Mosse entra nel dettaglio mossa.
     ══════════════════════════════════════════════════════════ */

  const SIGLE_STATO_SOMMARIO = { paralysis: 'PAR', sleep: 'SON', poison: 'VEL', burn: 'SCT', freeze: 'CON' };
  const COLORI_STATO = { PAR: '#c89000', SON: '#6a7078', VEL: '#a040a0', SCT: '#d85020', CON: '#1a98a8', KO: '#b02020' };

  class PartyDetailScene extends Phaser.Scene {
    constructor() { super({ key: 'PartyDetailScene' }); }

    // "fonte": {tipo:'squadra', idx} o {tipo:'box', box, slot} — stesso
    // formato di pkmDaFonte() in app.js. PartyScene passa solo {idx}.
    init(data) {
      this._fonte = data.fonte || { tipo: 'squadra', idx: data.idx };
      this._pagina = data.pagina || 1;   // 1=Info, 3=Statistiche, 4=Mosse
      this._daBox = !!data.daBox;        // aperta dal PC: B torna al Box, anche per un Pokémon in squadra
    }

    preload() {
      const pkm = pkmDaFonte(this._fonte);
      const url = pkm && !pkm.uovo && pkm.sprite && pkm.sprite.fronte;
      this._iconKey = chiaveIconaSprite(url);
      if (url && !this.textures.exists(this._iconKey)) this.load.image(this._iconKey, url);
      if (pkm && !this.textures.exists(`pkm-icon-${chiaveIconaPokemon(pkm.nome)}`)) {
        this.load.image(`pkm-icon-${chiaveIconaPokemon(pkm.nome)}`, `sprites/pokemon_icons/${chiaveIconaPokemon(pkm.nome)}.png`);
      }
    }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._pkm = pkmDaFonte(this._fonte);
      this._modoDettaglioMossa = false;
      this._cursoreMossa = 0;
      this._scambioMossa = null;
      this._abilitaFallita = null;
      this._azioni = null;          // voci del menu azioni quando è aperto
      this._cursoreAzione = 0;
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._disegnaPagina();
      this._collegaTasti();
    }

    _disegnaPagina() { this._tela.ridisegna(); }
    _ridisegna() { this.scene.restart({ fonte: this._fonte, pagina: this._pagina, daBox: this._daBox }); }

    _collegaTasti() {
      const PAGINE = [1, 3, 4], tasti = this.input.keyboard;
      const cambiaPagina = (d) => {
        if (this._modoDettaglioMossa || this._azioni || !this._pkm || this._pkm.uovo) return;
        this._pagina = PAGINE[(PAGINE.indexOf(this._pagina) + d + PAGINE.length) % PAGINE.length];
        this._disegnaPagina();
      };
      tasti.on('keydown-LEFT', () => cambiaPagina(-1));
      tasti.on('keydown-RIGHT', () => cambiaPagina(1));
      const muovi = (d) => {
        if (this._azioni) {
          this._cursoreAzione = (this._cursoreAzione + d + this._azioni.length) % this._azioni.length;
          this._disegnaPagina();
        } else if (this._modoDettaglioMossa) {
          const n = this._pkm.mosse.length;
          this._cursoreMossa = (this._cursoreMossa + d + n) % n;
          this._disegnaPagina();
        } else this._cambiaPokemonInfo(d);
      };
      tasti.on('keydown-UP', () => muovi(-1));
      tasti.on('keydown-DOWN', () => muovi(1));
      const conferma = () => {
        if (!this._pkm) return;
        if (this._azioni) {
          const az = this._azioni[this._cursoreAzione];
          this._azioni = null;
          this._disegnaPagina();
          az.onClick();
        } else if (this._modoDettaglioMossa) this._alConfermaDettaglioMossa();
        else if (this._pagina === 4 && !this._pkm.uovo) {
          if (!(this._pkm.mosse || []).length) return;
          this._modoDettaglioMossa = true;
          this._cursoreMossa = 0;
          this._disegnaPagina();
        } else {
          const azioni = this._elencoAzioni(this._pkm);
          if (!azioni.length) return;
          this._azioni = azioni;
          this._cursoreAzione = 0;
          this._disegnaPagina();
        }
      };
      tasti.on('keydown-ENTER', conferma);
      tasti.on('keydown-SPACE', conferma);
      const indietro = () => {
        if (this._azioni) { this._azioni = null; this._disegnaPagina(); return; }
        if (this._scambioMossa !== null) { this._scambioMossa = null; this._disegnaPagina(); return; }
        if (this._modoDettaglioMossa) { this._modoDettaglioMossa = false; this._disegnaPagina(); return; }
        this.scene.stop();
        if (this._fonte.tipo === 'box') this.scene.launch('BoxScene', { cursore: this._fonte.slot });
        else if (this._daBox) this.scene.launch('BoxScene', { cursore: 30 + this._fonte.idx });
        else this.scene.launch('PartyScene', { cursore: this._fonte.idx });
      };
      tasti.on('keydown-ESC', indietro);
      tasti.on('keydown-B', indietro);
    }

    // La prima A su una mossa la "prende"; A su un'altra scambia l'ordine;
    // A sulla stessa annulla.
    _alConfermaDettaglioMossa() {
      const i = this._scambioMossa, j = this._cursoreMossa, mosse = this._pkm.mosse;
      if (i === null) this._scambioMossa = j;
      else {
        this._scambioMossa = null;
        if (i !== j) {
          [mosse[i], mosse[j]] = [mosse[j], mosse[i]];
          if (typeof salvaPartita === 'function') salvaPartita();
        }
      }
      this._disegnaPagina();
    }

    // Passa al Pokémon precedente/successivo (delta ±1) restando nella
    // stessa lista di provenienza (Squadra o lo stesso Box) — salta gli
    // slot vuoti, ciclico. Resta sulla stessa pagina (Info/Skills/Mosse).
    _cambiaPokemonInfo(delta) {
      const inBox = this._fonte.tipo === 'box';
      const lista = inBox ? (stato.boxes[this._fonte.box] || []) : (stato.squadra || []);
      const validi = [];
      lista.forEach((p, i) => { if (p) validi.push(i); });
      if (validi.length <= 1) return;
      const attuale = inBox ? this._fonte.slot : this._fonte.idx;
      const pos = validi.indexOf(attuale);
      const nuovoIdx = validi[(pos + delta + validi.length) % validi.length];
      const nuovaFonte = inBox
        ? { tipo: 'box', box: this._fonte.box, slot: nuovoIdx }
        : { tipo: 'squadra', idx: nuovoIdx };
      this.scene.restart({ fonte: nuovaFonte, pagina: this._pagina, daBox: this._daBox });
    }

    // Azioni disponibili (tasto A su Info/Statistiche): "Sposta su" solo dalla
    // squadra, "In squadra"/"Rilascia" solo dal Box.
    _elencoAzioni(pkm) {
      const daSquadra = this._fonte.tipo !== 'box', voci = [];
      const salva = () => { if (typeof salvaPartita === 'function') salvaPartita(); };
      const avviso = (m, ms) => { if (typeof mostraToast === 'function') mostraToast(m, ms); };
      const tornaAlBox = () => { this.scene.stop(); this.scene.launch('BoxScene', { cursore: this._fonte.slot }); };
      if (daSquadra && this._fonte.idx > 0) {
        voci.push({ testo: 'Sposta su', onClick: () => {
          const arr = stato.squadra, idx = this._fonte.idx;
          [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
          salva();
          this._fonte = { tipo: 'squadra', idx: idx - 1 };
          this._ridisegna();
        } });
      }
      if (!daSquadra) {
        voci.push({ testo: 'In squadra', onClick: () => {
          if (stato.squadra.length >= 6) { avviso('La squadra è già al completo.'); return; }
          stato.squadra.push(pkm);
          stato.boxes[this._fonte.box][this._fonte.slot] = null;
          salva();
          avviso(`⚡ ${pkm.nome} è entrato in squadra!`);
          tornaAlBox();
        } });
      }
      if (pkm.oggetto && OGGETTI[pkm.oggetto]) {
        voci.push({ testo: 'Togli oggetto', onClick: () => {
          const nome = OGGETTI[pkm.oggetto].nome;
          stato.zaino[pkm.oggetto] = (stato.zaino[pkm.oggetto] || 0) + 1;
          pkm.oggetto = null;
          salva();
          avviso(`🎒 ${nome} torna nello zaino.`);
          this._ridisegna();
        } });
      }
      if (daSquadra && !pkm.uovo && typeof MODALITA_TEST !== 'undefined' && MODALITA_TEST) {
        voci.push({ testo: `Caramella rara x${(stato.zaino && stato.zaino.caramellarara) || 0}`, onClick: async () => {
          if (!stato.zaino || (stato.zaino.caramellarara || 0) <= 0) return;
          const risultato = await Battle.caramellaRara(pkm, stato.levelCap);
          if (risultato.ok) stato.zaino.caramellarara -= 1;
          salva();
          if (typeof aggiornaHUD === 'function') aggiornaHUD();
          avviso(risultato.messaggi.join(' '), 4000);
          this._ridisegna();
        } });
      }
      if (!daSquadra) {
        voci.push({ testo: 'Rilascia', colore: '#c02020', onClick: () => {
          if (!confirm(`Vuoi davvero rilasciare ${pkm.nome}? Non potrai più recuperarlo.`)) return;
          stato.boxes[this._fonte.box][this._fonte.slot] = null;
          salva();
          avviso(`👋 ${pkm.nome} è stato liberato.`);
          tornaAlBox();
        } });
      }
      return voci;
    }

    // ── Disegno ──
    _disegna(t) {
      const pkm = this._pkm, C = TelaMenu.COLORI;
      const inBox = this._fonte.tipo === 'box';
      const lista = inBox ? (stato.boxes[this._fonte.box] || []) : stato.squadra;
      const posizione = inBox ? `Box ${this._fonte.box + 1}` : `${this._fonte.idx + 1}/${lista.length}`;
      if (!pkm) { t.cornice('SCHEDA', '', [['B', 'Indietro']]); return; }

      let aiuti = [['◀▶', 'Pagina'], ['▲▼', 'Pokémon']];
      if (this._azioni) aiuti = [['▲▼', 'Scegli'], ['A', 'Conferma'], ['B', 'Chiudi']];
      else if (this._scambioMossa !== null) aiuti = [['A', 'Scambia'], ['B', 'Annulla']];
      else if (this._modoDettaglioMossa) aiuti = [['▲▼', 'Mossa'], ['A', 'Sposta'], ['B', 'Indietro']];
      else if (this._pagina === 4) aiuti.push(['A', 'Dettagli']);
      else if (this._elencoAzioni(pkm).length) aiuti.push(['A', 'Azioni']);
      else aiuti.push(['B', 'Indietro']);

      const z = t.cornice(pkm.uovo ? 'UOVO' : pkm.nome.toUpperCase(), posizione, aiuti);
      if (pkm.uovo) {
        t.rett(z.x, z.y, z.w, z.h, C.carta, 8);
        t.testo('Uovo misterioso', t.w / 2, z.y + z.h / 2 - 14, { dim: 12, allinea: 'center' });
        t.testo(`${pkm.passiRimanenti} passi alla schiusa`, t.w / 2, z.y + z.h / 2 + 12, { dim: 9, allinea: 'center', colore: C.testoDebole });
      } else {
        const p = t.linguette(['INFO', 'STATISTICHE', 'MOSSE'], [1, 3, 4].indexOf(this._pagina), z);
        const r = { x: p.x + 12, y: p.y + 10, w: p.w - 24, h: p.h - 20 };
        if (this._pagina === 1) this._paginaInfo(t, pkm, r);
        else if (this._pagina === 3) this._paginaStatistiche(t, pkm, r);
        else if (this._modoDettaglioMossa) this._paginaDettaglioMossa(t, pkm, r);
        else this._paginaMosse(t, pkm, r);
      }
      if (this._azioni) t.menu(this._azioni, this._cursoreAzione, t.w / 2, t.h / 2);
    }

    // Divide un riquadro in due: sopra/sotto in verticale, sinistra/destra in orizzontale.
    _dividi(t, r, sopra, quota) {
      if (t.verticale) return [{ ...r, h: sopra }, { ...r, y: r.y + sopra + 8, h: r.h - sopra - 8 }];
      const w = r.w * quota;
      return [{ ...r, w }, { ...r, x: r.x + w + 14, w: r.w - w - 14 }];
    }

    _paginaInfo(t, pkm, r) {
      const C = TelaMenu.COLORI;
      const [a, b] = this._dividi(t, r, Math.min(150, r.h * 0.38), 0.4);
      const box = t.verticale ? { x: a.x, y: a.y, w: 164, h: a.h } : { x: a.x, y: a.y, w: a.w, h: Math.max(80, a.h - 62) };
      t.rett(box.x, box.y, box.w, box.h, '#cfe3d0', 8);
      t.sprite(this._iconKey, box.x + 6, box.y + 6, box.w - 12, box.h - 12);
      const x = t.verticale ? box.x + box.w + 16 : box.x, y = t.verticale ? a.y : box.y + box.h + 6;
      const sigla = pkm.hpAttuale <= 0 ? 'KO' : (pkm.condizione && SIGLE_STATO_SOMMARIO[pkm.condizione.tipo]);
      const wLv = t.testo(`Lv.${pkm.livello}`, x, y + (t.verticale ? 26 : 10), { dim: t.verticale ? 15 : 11 });
      t.genere(pkm.genere, x + wLv + 14, y + (t.verticale ? 25 : 9), 17);
      (pkm.tipi || []).forEach((tipo, i) => {
        if (t.verticale) t.tipo(tipo, x, y + 50 + i * 24, 96, 19);
        else t.tipo(tipo, x + i * (a.w / 2 + 2), y + 26, a.w / 2 - 2, 18);
      });
      if (sigla) t.etichetta(sigla, t.verticale ? x : x + a.w - 34, t.verticale ? y + 102 : y + 1, 34, 17, COLORI_STATO[sigla], 8);

      const natura = Battle.NATURE_DB && Battle.NATURE_DB[pkm.natura];
      const abilita = this._abilitaInfo(pkm);
      const femmina = giocaLaRagazza();
      const hExp = t.verticale ? 66 : 54;
      t.righe([
        ['N. Pokédex', String(pkm.id).padStart(3, '0')],
        ['Allenatore', stato.nomeGiocatore || (femmina ? 'Rossa' : 'Rosso')],
        ['Natura', (natura && natura.nomeIt) || pkm.natura || '—'],
        ['Abilità', abilita ? abilita.nomeIt : '…'],
        ['Oggetto', pkm.oggetto && OGGETTI[pkm.oggetto] ? OGGETTI[pkm.oggetto].nome : 'Nessuno'],
        ['Amicizia', ''],
      ], { ...b, h: b.h - hExp - 6 });
      // Cinque cuori: pieni tutti = l'amicizia che serve per evolvere (220).
      const nR = 6, hR = Math.min(34, (b.h - hExp - 6) / nR), yA = b.y + hR * 5.5;
      const cuori = Math.min(5, Math.floor((pkm.felicita || 0) / 44)), lc = Math.min(3, hR / 9);
      for (let i = 0; i < 5; i++) this._cuore(t, b.x + b.w - (5 - i) * lc * 8 + lc, yA - lc * 3, lc, i < cuori ? '#e8456a' : '#d3cdb8');

      // Esperienza. Il giocatore resta sempre un livello sotto il cap.
      const e = { x: b.x, y: b.y + b.h - hExp, w: b.w, h: hExp };
      t.rett(e.x, e.y, e.w, e.h, C.cartaScura, 6);
      const alCap = pkm.livello >= stato.levelCap - 1;
      const da = Math.pow(pkm.livello, 3), a1 = Math.pow(pkm.livello + 1, 3);
      const y1 = e.y + hExp * 0.24, y3 = e.y + hExp * 0.78;
      t.testo(t.verticale ? 'ESPERIENZA' : 'ESP.', e.x + 10, y1, { dim: 9 });
      t.testo(Number(pkm.exp || 0).toLocaleString('it-IT'), e.x + e.w - 10, y1, { dim: 9, allinea: 'right' });
      t.barra(e.x + 10, e.y + hExp / 2 - 5, e.w - 20, 10, alCap ? 1 : (pkm.exp - da) / (a1 - da), alCap ? ['#ffd84a', '#e0a010'] : ['#5ab4ff', '#2a86dc']);
      t.testo(alCap ? 'Al massimo: serve una Medaglia' : `Mancano ${(a1 - pkm.exp).toLocaleString('it-IT')} al Lv.${pkm.livello + 1}`,
        e.x + 10, y3, { dim: 8, colore: alCap ? C.scende : C.testoDebole, max: e.w - 20 });
    }

    // Cuoricino a quadretti di lato l (7x6).
    _cuore(t, x, y, l, colore) {
      ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'].forEach((riga, j) => {
        const da = riga.indexOf('1'), a = riga.lastIndexOf('1');
        if (j === 0) { t.rett(x + l, y, l * 2, l, colore); t.rett(x + l * 4, y, l * 2, l, colore); }
        else t.rett(x + da * l, y + j * l, (a - da + 1) * l, l + 0.3, colore);
      });
    }

    _paginaStatistiche(t, pkm, r) {
      const C = TelaMenu.COLORI;
      const [a, b] = this._dividi(t, r, r.h * 0.68, 0.54);
      t.testo('PS', a.x, a.y + 8, { dim: 10, colore: C.testoDebole });
      t.testo(`${pkm.hpAttuale}/${pkm.hpMax}`, a.x + a.w, a.y + 8, { dim: 10, allinea: 'right' });
      t.barraPS(a.x, a.y + 20, a.w, 10, pkm);
      // Verde con freccia su = statistica alzata dalla Natura, rosso = abbassata.
      const nat = Battle.NATURE_DB && Battle.NATURE_DB[pkm.natura];
      const segno = (k) => (!nat || nat.boost === nat.lower ? 0 : nat.boost === k ? 1 : nat.lower === k ? -1 : 0);
      const evTot = pkm.ev && Battle.evTotale ? Battle.evTotale(pkm.ev) : 0;
      t.righe([
        ['Attacco', pkm.attacco, segno('attack')], ['Difesa', pkm.difesa, segno('defense')],
        ['Att. Spec.', pkm.attSp, segno('special-attack')], ['Dif. Spec.', pkm.difSp, segno('special-defense')],
        ['Velocità', pkm.velocita, segno('speed')], ['EV totali', `${evTot}/${Battle.EV_MAX_TOTALE || 510}`],
      ], { x: a.x, y: a.y + 36, w: a.w, h: a.h - 36 });

      t.rett(b.x, b.y, b.w, b.h, C.cartaScura, 6);
      const info = this._abilitaInfo(pkm);
      t.testo('ABILITÀ', b.x + 10, b.y + 15, { dim: 8, colore: C.testoDebole });
      t.testo(info ? info.nomeIt : '…', b.x + 10, b.y + 34, { dim: 11, max: b.w - 20 });
      if (info) t.paragrafo(info.descrizione, b.x + 10, b.y + 54, b.w - 20, { dim: 8, maxAltezza: b.h - 56 });
    }

    // Una mossa in un riquadro: nome, tipo, PP.
    _rigaMossa(t, m, x, y, w, h, stileSel) {
      const C = TelaMenu.COLORI;
      t.rett(x, y, w, h, stileSel === 'preso' ? '#bfe0ff' : stileSel ? C.cartaScelta : C.cartaScura, 6,
        stileSel ? (stileSel === 'preso' ? '#2a86dc' : '#e0a000') : null, 2);
      if (!m) { t.testo('—', x + w / 2, y + h / 2, { dim: 10, allinea: 'center', colore: C.testoDebole }); return; }
      const alta = h >= 48, y1 = alta ? y + h * 0.3 : y + h / 2, y2 = alta ? y + h * 0.7 : y1;
      const pct = m.ppMax > 0 ? m.pp / m.ppMax : 1;
      const colorePP = pct <= 0.25 ? C.scende : pct <= 0.5 ? '#a86800' : C.testo;
      t.testo(`PP ${m.pp}/${m.ppMax}`, x + w - 10, y2, { dim: 9, allinea: 'right', colore: colorePP });
      if (alta) {
        t.testo(m.nomeIt || m.nome, x + 10, y1, { dim: 11, max: w - 20 });
        t.tipo(m.tipo, x + 10, y2 - 9, 88, 18);
      } else {
        t.tipo(m.tipo, x + 6, y1 - 8, 70, 16);
        t.testo(m.nomeIt || m.nome, x + 84, y1, { dim: 9, max: w - 84 - 84 });
      }
    }

    _paginaMosse(t, pkm, r) {
      const gap = 8, h = Math.min(86, (r.h - gap * 3) / 4);
      for (let i = 0; i < 4; i++) this._rigaMossa(t, (pkm.mosse || [])[i], r.x, r.y + i * (h + gap), r.w, h, null);
    }

    _paginaDettaglioMossa(t, pkm, r) {
      const C = TelaMenu.COLORI, mosse = pkm.mosse || [];
      const [a, b] = this._dividi(t, r, Math.min(172, r.h * 0.46), 0.56);
      const gap = 5, h = Math.min(44, (a.h - gap * 3) / 4);
      mosse.slice(0, 4).forEach((m, i) => this._rigaMossa(t, m, a.x, a.y + i * (h + gap), a.w, h,
        i === this._scambioMossa ? 'preso' : i === this._cursoreMossa ? 'scelto' : null));
      const m = mosse[this._cursoreMossa];
      if (!m) return;
      const fine = t.righe([
        ['Categoria', { physical: 'Fisica', special: 'Speciale' }[m.classe] || 'Stato'],
        ['Potenza', m.potenza ? m.potenza : '—'],
        ['Precisione', m.precisione ? `${m.precisione}%` : '—'],
      ], { ...b, h: Math.min(84, b.h * 0.5) });
      t.rett(b.x, fine + 4, b.w, b.y + b.h - fine - 4, C.cartaScura, 6);
      const effetto = typeof descriviEffettoMossa === 'function' ? descriviEffettoMossa(m) : '';
      t.paragrafo(effetto, b.x + 10, fine + 19, b.w - 20, { dim: 8, maxAltezza: b.y + b.h - fine - 18 });
    }

    // Nome italiano + descrizione dell'abilità del Pokémon, con cache di
    // scena e caricamento lazy (async — PokeAPI). Se il Pokémon è stato
    // creato PRIMA di questa funzionalità (nessun pkm.abilitaChiave salvato),
    // la assegna ora leggendo la lista abilità della specie da PokeAPI
    // (stessa logica di Battle.creaIstanza, riusata via Battle.sceglieSlotAbilita/
    // abilitaChiaveDaSlot) e la salva — così va fatto una volta sola.
    // Ritorna null finché il caricamento non è finito: la pagina si
    // riridisegna da sola quando è pronto.
    _abilitaInfo(pkm) {
      if (!this._cacheAbilita) this._cacheAbilita = {};
      if (pkm.abilitaChiave && this._cacheAbilita[pkm.abilitaChiave]) {
        return this._cacheAbilita[pkm.abilitaChiave];
      }
      if (this._abilitaInCorso === pkm || this._abilitaFallita === pkm) return null; // già in corso, o fallita
      this._abilitaInCorso = pkm;
      (async () => {
        try {
          if (!pkm.abilitaChiave) {
            const dati = await PokeAPI.getPokemon(pkm.id);
            const slot = (typeof Battle !== 'undefined' && Battle.sceglieSlotAbilita) ? Battle.sceglieSlotAbilita(dati) : 0;
            pkm.abilitaSlot = slot;
            pkm.abilitaChiave = (typeof Battle !== 'undefined' && Battle.abilitaChiaveDaSlot) ? Battle.abilitaChiaveDaSlot(dati, slot) : null;
            if (typeof salvaPartita === 'function') salvaPartita();
          }
          if (pkm.abilitaChiave) {
            this._cacheAbilita[pkm.abilitaChiave] = await PokeAPI.getAbilita(pkm.abilitaChiave);
          }
        } catch (e) {
          console.warn('[Sommario] Abilità non caricata:', e.message);
        } finally {
          this._abilitaInCorso = null;
          // Se il caricamento è fallito (es. senza rete) non si riprova a ogni disegno.
          if (!pkm.abilitaChiave || !this._cacheAbilita[pkm.abilitaChiave]) this._abilitaFallita = pkm;
          if (this._pkm === pkm) this._disegnaPagina();
        }
      })();
      return null;
    }
  }

  /* ══════════════════════════════════════════════════════════
     PC MENU — scelta tra Box e "Dormi fino alle" (richiesta esplicita
     di Luca, 10 ott 2026). Prima il PC andava dritto al Box; ora prima
     sceglie cosa fare.
     ══════════════════════════════════════════════════════════ */

  class PCMenuScene extends Phaser.Scene {
    constructor() { super({ key: 'PCMenuScene' }); }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._voci = [
        { nome: 'Box', sotto: 'Deposita e prendi i Pokémon', icona: '📦', scena: 'BoxScene' },
        { nome: 'Dormi', sotto: 'Cura la squadra e scegli l\'ora', icona: '🌙', scena: 'DormiScene' },
        { nome: 'Campioni della Lega', sotto: 'Le tue vittorie', icona: '🏆', scena: 'CampioniScene' },
        { nome: 'Classifica mondiale', sotto: 'I campioni di tutti i giocatori', icona: '🌍', scena: 'CampioniScene', dati: { mondiale: true } },
      ];
      this._cursore = 0;
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      const muovi = (d) => { this._cursore = (this._cursore + d + this._voci.length) % this._voci.length; this._tela.ridisegna(); };
      _tastiMenu(this, {
        su: () => muovi(-1), giu: () => muovi(1),
        conferma: () => { const v = this._voci[this._cursore]; this.scene.stop(); this.scene.launch(v.scena, v.dati || {}); },
        indietro: () => { this.scene.stop(); if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene(); },
      });
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, n = this._voci.length;
      const z = t.cornice('PC', 'Centro Pokémon', [['▲▼', 'Scegli'], ['A', 'Conferma'], ['B', 'Esci']]);
      const h = Math.min(72, (z.h - 8 * (n - 1)) / n), d = h - 24;
      this._voci.forEach((v, i) => {
        const y = z.y + i * (h + 8), scelta = i === this._cursore;
        t.rett(z.x, y, z.w, h, scelta ? C.cartaScelta : C.carta, 8, scelta ? C.giallo : null, 3);
        t.rett(z.x + 12, y + 12, d, d, '#cfe0ee', 8);
        t.testo(v.icona, z.x + 12 + d / 2, y + h / 2 + 1, { dim: d / 2, allinea: 'center' });
        const x = z.x + d + 26, w = z.x + z.w - 12 - x;
        t.testo(v.nome, x, y + h * 0.36, { dim: 11, max: w });
        t.testo(v.sotto, x, y + h * 0.67, { dim: 8, colore: C.testoDebole, max: w });
      });
    }
  }

  /* ══════════════════════════════════════════════════════════
     SALA DELLA FAMA — "Lista campioni Lega" (6 dic 2026, richiesta di Luca).
     Elenca le vittorie sulla Lega salvate in stato.campioniLega, la più
     recente in alto. ↑↓ scorre, B/ESC torna al menu del PC.
     ══════════════════════════════════════════════════════════ */
  class CampioniScene extends Phaser.Scene {
    constructor() { super({ key: 'CampioniScene' }); }

    init(dati) { this._mondiale = !!(dati && dati.mondiale); }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._primo = 0;      // prima scheda visibile
      this._schede = [];    // [{ titolo, sotto, squadra }]
      this._messaggio = '';
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      const unisci = (...pezzi) => pezzi.filter(Boolean).join(' · ');
      this._pagina = 'albo';   // 'albo' o 'veterani' (js/classifica.js)
      if (this._mondiale) this._caricaMondiale();
      else {
        this._mostra((stato.campioniLega || []).slice().reverse().map(c => {
          const d = new Date(c.data);
          const data = isNaN(d) ? '' : d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
          return { titolo: `N° ${c.n} - ${c.giocatore}`, sotto: unisci(data, c.rivale && `vs ${c.rivale}`, c.difficolta), squadra: c.squadra || [] };
        }), 'Nessun campione, per ora. Sconfiggi la Lega di Colonna per entrare nella Sala della Fama!');
      }
      const vai = (d) => { this._primo = Phaser.Math.Clamp(this._primo + d, 0, Math.max(0, this._schede.length - 1)); this._tela.ridisegna(); };
      const indietro = () => { this.scene.stop(); this.scene.launch('PCMenuScene'); };
      const cambia = () => { this._pagina = this._pagina === 'albo' ? 'veterani' : 'albo'; this._primo = 0; this._caricaMondiale(); };
      _tastiMenu(this, {
        su: () => vai(-1), giu: () => vai(1), indietro,
        sinistra: this._mondiale && cambia, destra: this._mondiale && cambia,
        conferma: this._mondiale ? () => this._accountMondiale() : indietro,
      });
    }

    // CLASSIFICA MONDIALE (js/classifica.js): Albo d'oro e Veterani.
    _caricaMondiale() {
      const pagina = this._pagina, albo = pagina === 'albo';
      if (!Classifica.pronta()) { this._mostra([], 'La classifica mondiale apre tra poco. Le tue vittorie sono già al sicuro: entreranno da sole.'); return; }
      this._mostra([], 'Carico la classifica...');
      Classifica.allinea().then(() => Classifica.leggi(pagina)).then(righe => {
        if (pagina !== this._pagina) return;   // intanto ha cambiato pagina
        this._mostra(righe.map(c => {
          const d = new Date(c.prima), tu = c.mia ? ' (tu)' : '';
          return albo
            ? { mia: c.mia, titolo: `${c.numero}° ${c.nome}${tu}`, sotto: (isNaN(d) ? '' : `Campione dal ${d.toLocaleDateString('it-IT')} · `) + c.modo, squadra: c.squadra }
            : { mia: c.mia, titolo: `${c.numero ? c.numero + '.' : 'Oltre i primi 30:'} ${c.nome}${tu}`, sotto: `${c.vittorie} vittorie alla Lega · ${c.ultimoModo}`, squadra: c.ultimaSquadra };
        }), albo ? 'Ancora nessun Campione. Il 1° posto è libero, e chi lo prende lo tiene per sempre!'
          : 'Ancora nessun Veterano. Qui entra chi vince la Lega almeno due volte.');
      }).catch(() => { if (pagina === this._pagina) this._mostra([], 'Classifica non raggiungibile. Controlla internet e riprova.'); });
    }

    async _accountMondiale() {
      if (!Classifica.pronta() || this._occupato) return;
      this._occupato = true;
      this.input.keyboard.enabled = false;   // i tasti vanno alla domanda, non al menu sotto
      try { if (await Classifica.gestisci() && !this._tela.chiusa) { this._primo = 0; this._caricaMondiale(); } }
      finally { this._occupato = false; setTimeout(() => { if (!this._tela.chiusa) this.input.keyboard.enabled = true; }, 200); }
    }

    _mostra(schede, seVuoto) {
      if (this._tela.chiusa) return; // uscito mentre si caricava
      this._schede = schede;
      this._messaggio = seVuoto;
      this._tela.ridisegna();
      const icone = [...new Set(schede.flatMap(s => s.squadra.map(p => chiaveIconaPokemon(p.nome))))];
      _caricaMancanti(this, icone.map(c => [`pkm-icon-${c}`, `sprites/pokemon_icons/${c}.png`]), () => this._tela.ridisegna());
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, n = this._schede.length;
      const aiuti = this._mondiale ? [['▲▼', 'Scorri'], ['◀▶', 'Pagina'], ['A', Classifica.iscritto() ? 'Account' : 'Partecipa'], ['B', 'Indietro']] : [['▲▼', 'Scorri'], ['B', 'Indietro']];
      const z = t.cornice(this._mondiale ? 'CLASSIFICA' : 'CAMPIONI', n ? `${this._primo + 1}/${n}` : '', aiuti);
      if (this._mondiale) {   // le due pagine
        ['albo', 'veterani'].forEach((m, i) => {
          const w = (z.w - 6) / 2, x = z.x + i * (w + 6), qui = m === this._pagina;
          t.rett(x, z.y, w, 24, qui ? C.giallo : C.cartaScura, 6);
          t.testo(m === 'albo' ? 'Albo d\'oro' : 'Veterani', x + w / 2, z.y + 12.5, { dim: 10, allinea: 'center', colore: qui ? C.testo : C.testoDebole });
        });
        z.y += 30; z.h -= 30;
      }
      if (!n) {
        t.rett(z.x, z.y, z.w, 110, C.carta, 8);
        t.paragrafo(this._messaggio, z.x + 16, z.y + 28, z.w - 32, { dim: 9, passo: 18, maxAltezza: 82 });
        return;
      }
      const quante = Math.max(1, Math.floor((z.h + 6) / 118)), h = Math.min(130, (z.h - 6 * (quante - 1)) / quante);
      this._schede.slice(this._primo, this._primo + quante).forEach((s, i) => {
        const y = z.y + i * (h + 6), w = (z.w - 20) / 6;
        t.rett(z.x, y, z.w, h, s.mia ? C.cartaScelta : C.carta, 8, s.mia ? C.giallo : null, 3);
        t.testo('🏆', z.x + 20, y + 19, { dim: 14, allinea: 'center' });
        t.testo(s.titolo, z.x + 36, y + 18, { dim: 11, max: z.w - 48 });
        t.testo(s.sotto, z.x + 12, y + 37, { dim: 8, colore: C.testoDebole, max: z.w - 24 });
        s.squadra.slice(0, 6).forEach((p, k) => {
          const x = z.x + 10 + k * w;
          t.sprite(`pkm-icon-${chiaveIconaPokemon(p.nome)}`, x + 2, y + 48, w - 4, h - 72, 1.25);
          t.testo(`Lv.${p.livello}`, x + w / 2, y + h - 13, { dim: 8, allinea: 'center', max: w - 2 });
        });
      });
    }
  }

  /* ══════════════════════════════════════════════════════════
     DORMI — orologio digitale per scegliere l'ora del risveglio
     (richiesta esplicita di Luca, 10 ott 2026: prima erano solo 4 orari
     fissi in un pannello DOM — ora qualunque ora, con le freccette, come
     un vero orologio). Cura la squadra e avanza il tempo richiamando la
     stessa eseguiDormi() di sempre (js/app.js) — nessuna logica duplicata.
     ══════════════════════════════════════════════════════════ */

  class DormiScene extends Phaser.Scene {
    constructor() { super({ key: 'DormiScene' }); }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._ora = (Math.floor(stato.tempo.minuti / 60) + 1) % 24; // parte dall'ora dopo
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      const cambia = (d) => { this._ora = (this._ora + d + 24) % 24; this._tela.ridisegna(); };
      const chiudi = () => { this.scene.stop(); if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene(); };
      _tastiMenu(this, {
        su: () => cambia(1), giu: () => cambia(-1), sinistra: () => cambia(-6), destra: () => cambia(6),
        conferma: () => { chiudi(); if (typeof eseguiDormi === 'function') eseguiDormi(this._ora * 60); },
        indietro: chiudi,
      });
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, c = t.ctx;
      const z = t.cornice('DORMI', '', [['▲▼', '1 ora'], ['◀▶', '6 ore'], ['A', 'Dormi'], ['B', 'Annulla']]);
      // Stesse fasce del gioco (vedi fasciaOraria in app.js): il cielo cambia colore.
      const fasce = [
        { nome: 'Notte', cielo: ['#141d45', '#2c3a78', '#4a5a9c'], scuro: true },
        { nome: 'Mattina', cielo: ['#f6a85a', '#fbd9a0', '#cfe6f2'] },
        { nome: 'Pomeriggio', cielo: ['#58b4ee', '#a8dcf8', '#e8f6fc'] },
        { nome: 'Sera', cielo: ['#6a4a94', '#d8708a', '#f8b070'], scuro: true },
      ];
      const h = this._ora, attiva = h >= 21 || h < 6 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3;
      const f = fasce[attiva], colore = f.scuro ? C.chiaro : C.testo;
      const g = c.createLinearGradient(0, z.y, 0, z.y + z.h);
      f.cielo.forEach((col, i) => g.addColorStop(i / 2, col));
      t.rett(z.x, z.y, z.w, z.h, g, 8);
      // In orizzontale c'è meno altezza: stesse cose, più vicine.
      const cx = t.w / 2, su = t.verticale, hO = su ? 84 : 58, y = z.y + (su ? 84 : 62);
      t.testo('A che ora ti svegli?', cx, z.y + (su ? 34 : 20), { dim: 11, allinea: 'center', colore });
      t.freccia('su', cx, y - 14, su ? 9 : 7, colore);
      t.rett(cx - 100, y, 200, hO, C.testata, 12, C.bordo, 4);
      t.testo(`${String(h).padStart(2, '0')}:00`, cx, y + hO / 2 + 3, { dim: su ? 32 : 26, allinea: 'center', colore: C.giallo });
      t.freccia('giu', cx, y + hO + 14, su ? 9 : 7, colore);
      const yF = y + hO + (su ? 60 : 34), w = (z.w - 38) / 4;
      fasce.forEach((ff, i) => {
        const x = z.x + 10 + i * (w + 6);
        t.rett(x, yF, w, 26, i === attiva ? C.giallo : 'rgba(255,255,255,.6)', 5);
        t.testo(ff.nome, x + w / 2, yF + 13.5, { dim: 8, allinea: 'center', max: w - 6 });
      });
      t.testo('La squadra viene curata', cx, su ? z.y + z.h - 24 : yF + 42, { dim: 9, allinea: 'center', max: z.w - 30, colore: su && !f.scuro ? C.testo : colore });
    }
  }

  /* ══════════════════════════════════════════════════════════
     BOX — PC del Centro Pokémon (modalità 'strumenti', non fa parte
     della lista del menu Start). 24 box × 30 slot, stessa interazione
     "prendi/posa/scambia" del vecchio pannello DOM (boxMano/
     leggiSlotBox, riusati direttamente da app.js — niente logica di
     stato duplicata, solo il disegno è nuovo). Striscia Squadra in
     basso per scambiare senza passare dalla scheda Squadra.
     ══════════════════════════════════════════════════════════ */

  class BoxScene extends Phaser.Scene {
    constructor() { super({ key: 'BoxScene' }); }

    preload() { this._immagini().forEach(([k, url]) => { if (!this.textures.exists(k)) this.load.image(k, url); }); }

    // Sfondo del box aperto + icone dei Pokémon di box e squadra.
    _immagini() {
      const n = boxIndiceAttivo % 40;
      return [[`ui-box-bg-${n}`, `sprites/Oggetti/box_${n}.png`],
        ...[...new Set([...stato.boxes[boxIndiceAttivo], ...stato.squadra, boxMano && boxMano.pkm].filter(Boolean).map(p => chiaveIconaPokemon(p.nome)))]
          .map(c => [`pkm-icon-${c}`, `sprites/pokemon_icons/${c}.png`])];
    }

    // Cursore: 0-29 = caselle del box, 30-35 = squadra (riga sotto).
    create(dati) {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._cursore = (dati && dati.cursore) || 0;
      this._menuCursore = null;   // null = menu Info/Ordina chiuso
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._aggiorna();

      const muovi = (dRiga, dCol) => {
        if (this._menuCursore !== null) {
          if (dRiga) { this._menuCursore = 1 - this._menuCursore; this._tela.ridisegna(); }
          return;
        }
        let riga = Math.floor(this._cursore / 6), col = this._cursore % 6 + dCol;
        // Oltre il bordo destro/sinistro si passa al box dopo/prima.
        if (col < 0) { boxIndiceAttivo = (boxIndiceAttivo + 23) % 24; col = 5; }
        if (col > 5) { boxIndiceAttivo = (boxIndiceAttivo + 1) % 24; col = 0; }
        riga = Phaser.Math.Clamp(riga + dRiga, 0, 5);
        this._cursore = riga * 6 + col;
        this._aggiorna();
      };
      const tasti = this.input.keyboard;
      tasti.on('keydown-UP',    () => muovi(-1, 0));
      tasti.on('keydown-DOWN',  () => muovi(1, 0));
      tasti.on('keydown-LEFT',  () => muovi(0, -1));
      tasti.on('keydown-RIGHT', () => muovi(0, 1));

      const conferma = () => {
        const ref = this._ref(this._cursore), pkm = leggiSlotBox(ref) || null;
        if (this._menuCursore === 0) {
          this.scene.stop();
          this.scene.launch('PartyDetailScene', { fonte: ref, daBox: true });
          return;
        }
        if (this._menuCursore === 1) { this._menuCursore = null; this._prendi(ref, pkm); }
        else if (boxMano) this._posa(ref, pkm);
        else if (pkm) this._menuCursore = 0;
        this._aggiorna();
      };
      tasti.on('keydown-ENTER', conferma);
      tasti.on('keydown-SPACE', conferma);

      const esci = () => {
        if (this._menuCursore !== null) { this._menuCursore = null; this._tela.ridisegna(); return; }
        // Uscendo con un Pokémon in mano finisce SEMPRE in una casella libera
        // del Box, mai rimesso a forza in squadra (era il bug dei 7 Pokémon in
        // squadra, trovato da Luca il 10 ott 2026).
        if (boxMano) {
          depositaInBox(boxMano.pkm);
          boxMano = null;
          if (typeof salvaPartita === 'function') salvaPartita();
        }
        this.scene.stop();
        if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene();
      };
      tasti.on('keydown-ESC', esci);
      tasti.on('keydown-B', esci);
    }

    _ref(i) {
      return i < 30 ? { tipo: 'box', box: boxIndiceAttivo, slot: i } : { tipo: 'squadra', idx: i - 30 };
    }
    _aggiorna() {
      this._tela.ridisegna();
      _caricaMancanti(this, this._immagini(), () => this._tela.ridisegna());
    }

    _prendi(ref, pkm) {
      if (ref.tipo === 'squadra' && stato.squadra.length <= 1) {
        if (typeof mostraToast === 'function') mostraToast('Non puoi lasciare la squadra senza nemmeno un Pokémon!');
        return;
      }
      if (ref.tipo === 'box') stato.boxes[ref.box][ref.slot] = null;
      else stato.squadra.splice(ref.idx, 1);
      boxMano = { origine: ref, pkm };
    }

    // Posa il Pokémon in mano; se la casella è occupata li scambia.
    _posa(ref, pkmQui) {
      if (ref.tipo === 'box') stato.boxes[ref.box][ref.slot] = boxMano.pkm;
      else if (pkmQui) stato.squadra[ref.idx] = boxMano.pkm;
      else if (stato.squadra.length < 6) stato.squadra.push(boxMano.pkm);
      else return;
      boxMano = pkmQui ? { origine: ref, pkm: pkmQui } : null;
      if (typeof salvaPartita === 'function') salvaPartita();
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, su = t.verticale;
      const box = stato.boxes[boxIndiceAttivo];
      const aiuti = this._menuCursore !== null ? [['▲▼', 'Scegli'], ['A', 'Conferma'], ['B', 'Chiudi']]
        : boxMano ? [['A', 'Posa / Scambia'], ['B', 'Esci']]
        : [['A', 'Info / Ordina'], ['◀▶', 'Bordo: cambia box'], ['B', 'Esci']];
      const z = t.cornice('BOX', `${box.filter(Boolean).length}/30`, aiuti);

      // In verticale: scheda, testata, griglia e squadra in colonna. In
      // orizzontale scheda e testata vanno a destra, così la griglia usa
      // tutta l'altezza.
      const chiave = `ui-box-bg-${boxIndiceAttivo % 40}`, src = t._sorgente(chiave);
      const wLato = su ? z.w : z.w * 0.4, xLato = su ? z.x : z.x + z.w - wLato;
      const hS = su ? 44 : 78;

      // Scheda del Pokémon sotto il cursore (o di quello in mano).
      const scelto = leggiSlotBox(this._ref(this._cursore)) || null;
      const m = boxMano ? boxMano.pkm : scelto;
      t.rett(xLato, z.y, wLato, hS, boxMano ? C.cartaScelta : C.carta, 8, boxMano ? '#e0a000' : null, 2);
      if (!m) t.testo('Casella vuota', xLato + wLato / 2, z.y + hS / 2, { dim: 10, allinea: 'center', colore: C.testoDebole, max: wLato - 16 });
      else {
        const x = xLato + 12, wn = t.testo((boxMano ? 'In mano: ' : '') + (m.uovo ? 'Uovo' : m.nome), x, z.y + 14, { dim: 11, max: wLato - (su ? 90 : 40) });
        if (!m.uovo) {
          t.genere(m.genere, x + 12 + wn, z.y + 13, 16);
          t.testo(`Lv.${m.livello}`, su ? xLato + wLato - 12 : x, su ? z.y + 14 : z.y + 35, { dim: 11, allinea: su ? 'right' : 'left' });
          (m.tipi || []).forEach((tp, i) => t.tipo(tp, x + i * (su ? 82 : 76), z.y + (su ? 23 : 52), su ? 78 : 72, 16));
        }
      }

      // Testata originale del box (frecce + paesaggio).
      const k = su ? 0.8 : wLato / 324, wTest = 324 * k, hTest = 46 * k;
      const xT = xLato + (wLato - wTest) / 2, yT = z.y + hS + (su ? 4 : 10);
      if (src) t.ctx.drawImage(src, 0, 0, 324, 46, xT, yT, wTest, hTest);
      t.testo(`BOX ${boxIndiceAttivo + 1}`, xT + wTest / 2, yT + hTest / 2, { dim: su ? 12 : 9, allinea: 'center', colore: '#fff', contorno: '#1c2a33' });

      // Griglia col suo sfondo originale e, sotto, la squadra.
      const yG = su ? yT + hTest + 2 : z.y, wG = su ? z.w : z.w - wLato - 10, xG = z.x;
      const spazio = su ? 24 : 12;               // bordo griglia + stacco (ed etichetta) della squadra
      const cw = (wG - 10) / 6, ch = Math.min(cw, (z.y + z.h - yG - spazio) / 6), hG = ch * 5 + 8;
      if (src) t.pannello(chiave, xG, yG, wG, hG, 10, 1, [2, 52, 321, 243]);
      else t.rett(xG, yG, wG, hG, '#88c880', 6);
      const pos = [];
      for (let i = 0; i < 30; i++) pos.push({ x: xG + 5 + (i % 6) * cw, y: yG + 4 + Math.floor(i / 6) * ch });
      const ySq = z.y + z.h - ch;
      if (su) t.testo('SQUADRA', xG + 6, ySq - 7, { dim: 8, colore: C.giallo });
      t.rett(xG, ySq, wG, ch, C.testata, 6);
      for (let i = 0; i < 6; i++) pos.push({ x: xG + 5 + i * cw, y: ySq });
      pos.forEach((p, i) => this._disegnaCella(t, p, cw, ch, i < 30 ? box[i] : stato.squadra[i - 30], i === this._cursore));
      if (this._menuCursore !== null) {
        const p = pos[this._cursore];
        t.menu([{ testo: 'Info' }, { testo: 'Ordina' }], this._menuCursore, p.x + cw / 2, p.y + (this._cursore < 12 ? 70 : -40));
      }
    }

    _disegnaCella(t, { x, y }, w, h, pkm, scelta) {
      t.rett(x + 1.5, y + 1.5, w - 3, h - 3, scelta ? 'rgba(255,203,5,.55)' : 'rgba(255,255,255,.22)', 5, scelta ? '#fff' : null, 2);
      const icona = (p, dy) => t.sprite(`pkm-icon-${chiaveIconaPokemon(p.nome)}`, x + 2, y + 2 + dy, w - 4, h - 4, 1.25);
      if (pkm) {
        icona(pkm, 0);
        if (!pkm.uovo) t.testo(pkm.livello, x + w - 4, y + h - 8, { dim: 8, colore: '#fff', allinea: 'right', contorno: '#1c2a33' });
      }
      if (scelta && boxMano) icona(boxMano.pkm, -9); // quello in mano "galleggia" sopra la casella
    }
  }

  /* ══════════════════════════════════════════════════════════
     MARKET — Poké Market (modalità 'strumenti', aperto parlando col
     venditore di un negozio Tiled o da un marker mappa). Lista merce
     del market più vicino/forzato (marketVicino(), invariata), "Compra"
     richiama la vera compraOggetto() di app.js — nessuna logica di
     prezzo/zaino duplicata, solo la UI è nuova.
     ══════════════════════════════════════════════════════════ */

  class MarketScene extends Phaser.Scene {
    constructor() { super({ key: 'MarketScene' }); }

    // modoIniziale ('compra'|'vendi'): linguetta aperta all'ingresso.
    init(dati) { this._modo = (dati && dati.modoIniziale) || 'compra'; }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._market = (typeof marketVicino === 'function') ? marketVicino() : null;
      this._cursore = 0;
      this._quantita = null; // null = finestra della quantità chiusa
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._aggiornaMerce();

      const muovi = (d) => {
        if (this._quantita !== null) this._cambiaQuantita(-d);
        else {
          this._cursore = Phaser.Math.Clamp(this._cursore + d, 0, Math.max(0, this._merce.length - 1));
          this._tela.ridisegna();
        }
      };
      // ◀▶: Compra/Vendi; con la finestra della quantità aperta, 10 pezzi alla volta.
      const lato = (d) => {
        if (this._quantita !== null) { this._cambiaQuantita(d * 10); return; }
        if (!this._market) return;
        this._modo = this._modo === 'compra' ? 'vendi' : 'compra';
        this._cursore = 0;
        this._aggiornaMerce();
      };
      _tastiMenu(this, {
        su: () => muovi(-1), giu: () => muovi(1), sinistra: () => lato(-1), destra: () => lato(1),
        conferma: () => this._conferma(),
        indietro: () => {
          if (this._quantita !== null) { this._quantita = null; this._tela.ridisegna(); return; }
          this.scene.stop();
          marketTiledForzato = null;
          if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene();
        },
      });
    }

    // 'compra' = merce del negozio; 'vendi' = lo zaino, solo ciò che ha un
    // prezzo (niente MN/chiavi). La Masterball non si vende MAI (25 ott 2026).
    _aggiornaMerce() {
      const chiavi = !this._market ? [] : this._modo === 'compra' ? this._market.merce
        : Object.keys(stato.zaino || {}).filter(k => k !== 'masterball' && stato.zaino[k] > 0 && OGGETTI[k] && OGGETTI[k].prezzo);
      this._merce = chiavi.filter(k => OGGETTI[k]).map(k => ({ chiave: k, oggetto: OGGETTI[k] }));
      this._cursore = Phaser.Math.Clamp(this._cursore, 0, Math.max(0, this._merce.length - 1));
      this._tela.ridisegna();
      _caricaIconeOggetti(this, this._merce.map(m => m.oggetto), () => this._tela.ridisegna());
    }

    _prezzo(chiave) { return this._modo === 'vendi' ? prezzoVendita(chiave) : OGGETTI[chiave].prezzo; }

    // Quanti pezzi al massimo: quelli che puoi pagare, o quelli che hai. Mai più di 99.
    _massimo(chiave) {
      const prezzo = this._prezzo(chiave);
      const max = this._modo === 'vendi' ? stato.zaino[chiave] || 0 : prezzo > 0 ? Math.floor((stato.soldi || 0) / prezzo) : 99;
      return Math.max(1, Math.min(99, max));
    }
    _cambiaQuantita(d) {
      this._quantita = Phaser.Math.Clamp(this._quantita + d, 1, this._massimo(this._merce[this._cursore].chiave));
      this._tela.ridisegna();
    }

    // Prima A: apre la finestra della quantità. Seconda A: compra/vende.
    _conferma() {
      const v = this._merce[this._cursore];
      if (!v) return;
      if (this._quantita === null) {
        if (this._modo === 'compra' && (stato.soldi || 0) < v.oggetto.prezzo) {
          if (typeof mostraToast === 'function') mostraToast('Non hai abbastanza soldi!');
          return;
        }
        this._quantita = 1;
        this._tela.ridisegna();
        return;
      }
      const q = this._quantita;
      this._quantita = null;
      if (this._modo === 'vendi') vendiOggetto(v.chiave, q); else compraOggetto(v.chiave, q);
      this._aggiornaMerce();
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, compra = this._modo === 'compra', q = this._quantita;
      const aiuti = q !== null ? [['▲▼', '1'], ['◀▶', '10'], ['A', compra ? 'Compra' : 'Vendi'], ['B', 'Annulla']]
        : [['◀▶', 'Compra/Vendi'], ['A', 'Quantità'], ['B', 'Esci']];
      const z = t.cornice('MARKET', _prezzoIt(stato.soldi || 0), aiuti);
      const p = t.linguette(['COMPRA', 'VENDI'], compra ? 0 : 1, z);
      const scelto = this._merce[this._cursore];
      const righe = this._merce.map(({ chiave, oggetto }) => ({
        oggetto, destra: _prezzoIt(this._prezzo(chiave)), spento: compra && oggetto.prezzo > (stato.soldi || 0),
      }));
      _schedaEElencoOggetti(t, p, righe, this._cursore, scelto ? `Ne hai ${stato.zaino[scelto.chiave] || 0}` : '',
        !this._market ? 'Per comprare, vai al Poké Market di un comune.' : compra ? 'Il negozio è vuoto.' : 'Non hai nulla da vendere.');
      if (q === null) return;

      // Finestra della quantità.
      t.rett(0, 0, t.w, t.h, 'rgba(8,16,26,.5)');
      const w = 260, h = 150, x = (t.w - w) / 2, y = Math.max(20, (t.h - h) / 2 - 20), cx = x + w / 2;
      t.rett(x, y, w, h, C.carta, 10, C.bordo, 3);
      t.testo(scelto.oggetto.nome, cx, y + 21, { dim: 11, allinea: 'center', max: w - 24 });
      t.freccia('su', cx, y + 43, 7, C.testo);
      t.rett(cx - 38, y + 54, 76, 34, C.giallo, 6);
      t.testo(q, cx, y + 72, { dim: 17, allinea: 'center' });
      t.freccia('giu', cx, y + 99, 7, C.testo);
      t.rett(x + 12, y + 113, w - 24, 1, C.linea);
      t.testo(compra ? 'Totale' : 'Ricavi', x + 16, y + 132, { dim: 10, colore: C.testoDebole });
      t.testo(_prezzoIt(this._prezzo(scelto.chiave) * q), x + w - 16, y + 132, { dim: 12, allinea: 'right', max: w - 110 });
    }
  }

  /* ══════════════════════════════════════════════════════════
     ZAINO — seconda sotto-schermata nativa (richiesta di Luca).
     3 tasche (Oggetti/Chiave/Ball) come il vecchio pannello DOM.
     "Usa" su un oggetto utilizzabile apre ZainoBersaglioScene per
     scegliere il Pokémon — la LOGICA dell'oggetto (cosa fa, quanto
     cura, se evolve...) resta quella vera già in app.js
     (usaOggettoSu/usaRepellente): questa Scene disegna solo la UI,
     non duplica le regole di gioco. NON ancora migrato: l'espansione
     "ℹ️" con la spiegazione della mossa dentro il contenitore MT
     (funzione secondaria, il bottone "Insegna" per usare la MT
     funziona comunque).
     ══════════════════════════════════════════════════════════ */

  // Tasca (zainoTascaAttiva) → linguetta e disegno dello zaino originale.
  const ZAINO_TASCHE = [
    { id: 1, nome: 'OGGETTI', disegno: 1 },
    { id: 2, nome: 'CHIAVE', disegno: 8 },
    { id: 3, nome: 'BALL', disegno: 3 },
  ];

  class ZainoScene extends Phaser.Scene {
    constructor() { super({ key: 'ZainoScene' }); }

    preload() {
      ZAINO_TASCHE.forEach(({ disegno: n }) => {
        if (!this.textures.exists(`ui-bag-pic-${n}`)) this.load.image(`ui-bag-pic-${n}`, `sprites/ui/bag/bag_${n}.png`);
      });
    }

    // dati {cursore, mtmn}: tornando da "Usa" si resta sullo stesso oggetto.
    create(dati) {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._cursore = (dati && dati.cursore) || 0;
      // Le MT/MN stanno in una lista propria, dentro la tasca Chiave (14 ott 2026).
      this._mtMnAperto = !!(dati && dati.mtmn);
      this._info = null; // scheda della mossa di una MT/MN, se aperta
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._aggiorna();

      const muovi = (d) => {
        if (this._info || !this._voci.length) return;
        this._cursore = Phaser.Math.Clamp(this._cursore + d, 0, this._voci.length - 1);
        this._tela.ridisegna();
      };
      const cambiaTasca = (d) => {
        if (this._info) return;
        const i = ZAINO_TASCHE.findIndex(x => x.id === zainoTascaAttiva);
        zainoTascaAttiva = ZAINO_TASCHE[(i + d + ZAINO_TASCHE.length) % ZAINO_TASCHE.length].id;
        this._apriLista(false);
      };
      _tastiMenu(this, {
        su: () => muovi(-1), giu: () => muovi(1), sinistra: () => cambiaTasca(-1), destra: () => cambiaTasca(1),
        conferma: () => this._conferma(),
        indietro: () => {
          if (this._info) { this._info = null; this._tela.ridisegna(); return; }
          if (this._mtMnAperto) { this._apriLista(false); return; }
          this.scene.stop();
          this.scene.launch('PauseMenuScene');
        },
      });
    }

    _apriLista(mtmn) {
      this._mtMnAperto = mtmn;
      this._cursore = 0;
      this._aggiorna();
    }

    _aggiorna() {
      this._voci = this._raccogliVoci();
      this._cursore = Phaser.Math.Clamp(this._cursore, 0, Math.max(0, this._voci.length - 1));
      this._tela.ridisegna();
      _caricaIconeOggetti(this, this._voci.map(v => v.oggetto), () => this._tela.ridisegna());
    }

    _conferma() {
      const v = this._voci[this._cursore];
      if (!v || !v.usabile) return;
      if (v.apriMtMn) { this._apriLista(true); return; }
      if (v.pesca) {   // si chiude la Borsa e si lancia la lenza, se c'è l'acqua giusta davanti
        this.scene.stop();
        if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene();
        setTimeout(() => scena && scena._pesca(), 120);
        return;
      }
      if (v.apriMappaRegione) { this.scene.stop(); this.scene.launch('MappaRegioneScene'); return; }
      if (v.oggetto.categoria === 'fuga') {
        if (!fugaVietataQui()) { // si esce dal menu PRIMA di cambiare mappa
          this.scene.stop();
          if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene();
        }
        usaFuneDiFuga(v.chiave);
        return;
      }
      if (v.diretto) { usaRepellente(v.chiave); this._aggiorna(); return; }
      if (!stato.squadra.length) return;
      // MT/MN: prima si legge cosa fa la mossa (12 ott 2026), poi si sceglie il Pokémon.
      if ((v.oggetto.categoria === 'mt' || v.oggetto.categoria === 'mn') && !this._info) { this._apriInfoMossa(v.oggetto); return; }
      this.scene.stop();
      this.scene.launch('ZainoBersaglioScene', { chiave: v.chiave, torna: { cursore: this._cursore, mtmn: this._mtMnAperto } });
    }

    _apriInfoMossa(oggetto) {
      const info = this._info = { mossa: null, avviso: 'Caricamento...' };
      this._tela.ridisegna();
      PokeAPI.getMossa(oggetto.mossa).then(d => { info.mossa = d; }, () => { info.avviso = 'Errore di connessione: riprova più tardi.'; })
        .then(() => this._tela.ridisegna());
    }

    // Voci della tasca attiva: { chiave, oggetto, quanti, img, usabile, diretto }
    // — stessa logica di renderZaino/renderZainoTascaOggetti/Ball/Chiave in
    // app.js, senza duplicare le regole (solo lettura di OGGETTI/stato.zaino).
    _raccogliVoci() {
      const tasca = typeof zainoTascaAttiva !== 'undefined' ? zainoTascaAttiva : 1;
      const voci = [];
      if (tasca === 1) {
        for (const [chiave, oggetto] of Object.entries(OGGETTI)) {
          if (oggetto.categoria === 'test' && !MODALITA_TEST) continue;
          if (categoriaInTasca2(oggetto.categoria) || categoriaInTasca3(oggetto.categoria)) continue;
          const quanti = stato.zaino[chiave] || 0;
          if (quanti <= 0) continue;
          voci.push(this._voceDa(chiave, oggetto, quanti));
        }
      } else if (tasca === 3) {
        for (const [chiave, oggetto] of Object.entries(OGGETTI)) {
          if (!categoriaInTasca3(oggetto.categoria)) continue;
          const quanti = stato.zaino[chiave] || 0;
          if (quanti <= 0) continue;
          voci.push({ chiave, oggetto, quanti, img: oggetto.img, usabile: false, diretto: false });
        }
      } else if (this._mtMnAperto) {
        // Sotto-schermata MT/MN (solo loro, niente oggetti chiave).
        for (const [chiave, oggetto] of Object.entries(OGGETTI)) {
          if (!categoriaInTasca2(oggetto.categoria)) continue;
          const quanti = stato.zaino[chiave] || 0;
          if (quanti <= 0) continue;
          voci.push(this._voceDa(chiave, oggetto, quanti));
        }
      } else {
        if (typeof OGGETTI_CHIAVE !== 'undefined' && stato.inventario && stato.inventario.chiave) {
          for (const [id, posseduto] of Object.entries(stato.inventario.chiave)) {
            if (!posseduto) continue;
            const def = OGGETTI_CHIAVE[id] || {};
            // La Mappa Regionale (sess. 14 ott 2026) è l'unico oggetto
            // chiave "usabile" con A: apre MappaRegioneScene invece di
            // restare un semplice promemoria come gli altri documenti.
            const apriMappa = id === 'mappa_regione';
            const pesca = id === 'cannaPesca';
            voci.push({ chiave: id, oggetto: { nome: def.nome || id, descrizione: def.descrizione || '', icona: def.icona || '🔑' }, quanti: null, img: null, usabile: apriMappa || pesca, diretto: false, apriMappaRegione: apriMappa, pesca });
          }
        }
        // Voce-contenitore "MT/MN" (solo se ne possiedi almeno una): apre la
        // sotto-schermata invece di mischiarle con gli oggetti chiave veri.
        const nMtMn = Object.entries(OGGETTI).filter(
          ([chiave, o]) => categoriaInTasca2(o.categoria) && (stato.zaino[chiave] || 0) > 0
        ).length;
        if (nMtMn > 0) {
          voci.push({
            chiave: '__mtmn__',
            oggetto: { nome: 'MT/MN', descrizione: 'Le Macchine Tecniche/Nascoste che possiedi. Premi A per aprire.', icona: '📀' },
            quanti: nMtMn, img: null, usabile: true, diretto: false, apriMtMn: true,
          });
        }
      }
      return voci;
    }

    _voceDa(chiave, oggetto, quanti) {
      // Bug segnalato da Luca (18 ott 2026): 'mn' mancava da questo elenco
      // (solo 'mt' c'era) — le MN comparivano nella lista zaino ma senza il
      // tasto "Usa", quindi non si potevano insegnare a nessun Pokémon.
      // Stesso bug trovato di nuovo il 21 ott 2026 su 'felicita' (Caramella
      // Felicità "non si può usare") e 'scambio' (Pietra Scambio, stesso
      // problema mai segnalato): questa lista è un doppione di quella in
      // app.js (usaOggettoSu, variabile "suBersaglio") che va tenuta
      // sincronizzata a mano — occhio se si aggiunge un'altra categoria.
      const suBersaglio = ['cura', 'revive', 'test', 'curastato', 'pietra', 'mt', 'mn', 'held', 'curatotale', 'pp', 'raracandy', 'vitamina', 'felicita', 'scambio'].includes(oggetto.categoria);
      // Bug segnalato da Luca (3 nov 2026): 'fuga' (Fune di Fuga) mancava qui,
      // stessa classe di bug di mn/felicita/scambio sopra — l'oggetto non
      // risultava mai "usabile" nel menu Zaino nativo.
      const diretto = oggetto.categoria === 'repellente' || oggetto.categoria === 'fuga';
      return { chiave, oggetto, quanti, img: oggetto.img, usabile: suBersaglio || diretto, diretto };
    }

    _disegna(t) {
      const v = this._voci[this._cursore];
      const azione = !v || !v.usabile ? null : v.apriMtMn || v.apriMappaRegione ? 'Apri' : 'Usa';
      const aiuti = this._info ? [['A', 'Scegli il Pokémon'], ['B', 'Annulla']]
        : [['◀▶', 'Tasca'], ['▲▼', 'Scegli'], ...(azione ? [['A', azione]] : []), ['B', this._mtMnAperto ? 'Indietro' : 'Esci']];
      const z = t.cornice(this._mtMnAperto ? 'BORSA: MT/MN' : 'BORSA', '', aiuti);
      const tasca = ZAINO_TASCHE.findIndex(x => x.id === zainoTascaAttiva);
      const p = t.linguette(ZAINO_TASCHE.map(x => x.nome), tasca, z);
      const vuoto = zainoTascaAttiva === 3 ? 'Non hai nessuna Ball. Comprale al Poké Market.'
        : zainoTascaAttiva === 2 ? (this._mtMnAperto ? 'Non hai nessuna MT/MN.' : 'Non hai oggetti chiave.')
        : 'Nessun oggetto. Compra al Poké Market di un comune.';
      const righe = this._voci.map(x => ({ oggetto: x.oggetto, destra: x.quanti != null ? `x${x.quanti}` : '' }));
      _schedaEElencoOggetti(t, p, righe, this._cursore, v && v.quanti != null ? `Ne hai ${v.quanti}` : '', vuoto, `ui-bag-pic-${ZAINO_TASCHE[tasca].disegno}`);
      if (this._info) this._disegnaInfoMossa(t);
    }

    _disegnaInfoMossa(t) {
      const C = TelaMenu.COLORI, d = this._info.mossa;
      t.rett(0, 0, t.w, t.h - (t.verticale ? 26 : 20), 'rgba(8,16,26,.5)');
      const w = Math.min(t.w - 24, 340), h = 196, x = (t.w - w) / 2, y = Math.max(8, (t.h - h) / 2 - 16);
      t.rett(x, y, w, h, C.carta, 10, C.bordo, 3);
      if (!d) { t.paragrafo(this._info.avviso, x + 16, y + 28, w - 32, { dim: 9, passo: 16 }); return; }
      t.testo(d.nomeIt, x + 16, y + 24, { dim: 13, max: w - 32 });
      t.tipo(d.tipo, x + 16, y + 40, 90, 18);
      t.testo(classeMossaIt(d.classe), x + 118, y + 49, { dim: 9, colore: C.testoDebole, max: w - 134 });
      [['Potenza', d.potenza || '-'], ['Precisione', d.precisione || '-'], ['PP', d.ppMax]].forEach(([nome, val], i) => {
        const wc = (w - 44) / 3, xc = x + 16 + i * (wc + 6);
        t.rett(xc, y + 68, wc, 40, C.cartaScura, 6);
        t.testo(nome, xc + wc / 2, y + 80, { dim: 7, allinea: 'center', colore: C.testoDebole, max: wc - 6 });
        t.testo(val, xc + wc / 2, y + 97, { dim: 11, allinea: 'center' });
      });
      t.paragrafo(descriviEffettoMossa(d), x + 16, y + 126, w - 32, { dim: 8, passo: 14, maxAltezza: 60 });
    }
  }

  /* ══════════════════════════════════════════════════════════
     MAPPA DEI CASTELLI (rifatta il 1 gen 2027): oggetto chiave "mappa_regione".
     Il disegno è sprites/ui/cartina_castelli.png, i posti sono in
     dati/cartina.js. Le frecce saltano da un posto all'altro; lampeggiano
     la testa del giocatore (dove sei) e la bandierina dell'obiettivo.
     ══════════════════════════════════════════════════════════ */
  class MappaRegioneScene extends Phaser.Scene {
    constructor() { super({ key: 'MappaRegioneScene' }); }

    // volo: aperta dal tasto Volo, il cursore passa solo sulle città dove puoi atterrare.
    init(dati) { this._volo = !!(dati && dati.volo); }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      // Nei pochi interni comuni a più città vale l'ultimo posto noto: la Borgata.
      this._qui = CARTINA.postoDi(mappaCorrente);
      const mete = this._volo ? new Set(meteVolo().map(m => m.comune)) : null;
      this._posti = mete ? CARTINA.posti.filter(p => mete.has(p.volo)) : CARTINA.posti;
      const da = this._qui || CARTINA.posti.find(p => p.id === 'borgata');
      const lontano = p => Math.hypot(p.x - da.x, p.y - da.y);
      this._scelto = this._posti.reduce((a, b) => (lontano(b) < lontano(a) ? b : a)); // dove sei, o la città più vicina
      this._meta = CARTINA.posti.find(p => p.id === Obiettivi.posto()) || null;
      this._secondari = Obiettivi.secondari();
      this._acceso = true;
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      _caricaMancanti(this, [['ui-cartina', 'sprites/ui/cartina_castelli.png']], () => this._tela.ridisegna());
      this.time.addEvent({ delay: 450, loop: true, callback: () => { this._acceso = !this._acceso; this._tela.ridisegna(); } });

      const vai = (dx, dy) => { const p = this._vicino(dx, dy); if (p) this._scegli(p); };
      _tastiMenu(this, {
        su: () => vai(0, -1), giu: () => vai(0, 1), sinistra: () => vai(-1, 0), destra: () => vai(1, 0),
        conferma: () => { if (this._volo) this._vola(); else if (this._meta) this._scegli(this._scelto === this._meta && this._qui ? this._qui : this._meta); },
        indietro: () => { if (this._volo) this._chiudi(); else { this.scene.stop(); this.scene.launch('ZainoScene'); } },
      });
    }

    _chiudi() {
      this.scene.stop();
      if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene();
    }
    _vola() {
      const meta = meteVolo().find(m => m.comune === this._scelto.volo);
      this._chiudi();
      if (meta) voloVerso(meta.lat, meta.lon, meta.comune);
    }

    _scegli(p) { this._scelto = p; this._acceso = true; this._tela.ridisegna(); }

    // Il posto più vicino in quella direzione: conta di più chi sta dritto davanti.
    // Se davanti non c'è nessuno si prende anche chi è molto di lato.
    _vicino(dx, dy) {
      for (const largo of [2, Infinity]) {
        let migliore = null, costo = Infinity;
        for (const p of this._posti) {
          const a = (p.x - this._scelto.x) * dx + (p.y - this._scelto.y) * dy;
          const lato = Math.abs((p.x - this._scelto.x) * dy) + Math.abs((p.y - this._scelto.y) * dx);
          if (a <= 0 || lato > a * largo) continue;
          const c = a + lato * 2;
          if (c < costo) { costo = c; migliore = p; }
        }
        if (migliore || !this._volo) return migliore;
      }
      return null;
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, c = t.ctx, qui = this._scelto;
      const tastoA = this._volo ? [['A', 'Vola']] : this._meta ? [['A', this._scelto === this._meta && this._qui ? 'Dove sei' : 'Obiettivo']] : [];
      const z = t.cornice(this._volo ? 'VOLO' : 'MAPPA', this._volo ? 'Dove vuoi andare?' : 'Castelli Romani', [['◀▶▲▼', 'Scegli'], ...tastoA, ['B', 'Esci']]);
      const k = t.verticale ? Math.min(z.w / CARTINA.w, (z.h - 104) / CARTINA.h) : Math.min((z.w - 150) / CARTINA.w, z.h / CARTINA.h);
      const w = CARTINA.w * k, h = CARTINA.h * k, mx = t.verticale ? z.x + (z.w - w) / 2 : z.x, my = z.y;
      t.rett(mx - 2, my - 2, w + 4, h + 4, C.bordo, 4);
      const src = t._sorgente('ui-cartina');
      if (src) c.drawImage(src, mx, my, w, h); else t.rett(mx, my, w, h, '#8fd06a');
      const punto = p => [mx + (p.x + 0.5) * CARTINA.casella * k, my + (p.y + 0.5) * CARTINA.casella * k];

      // Il posto scelto: se è una strada si accende tutta, se no una cornice.
      const colore = '#e8302a';
      if (qui.strada && qui.tipo === 'percorso') {
        c.beginPath();
        qui.strada.forEach(([x, y], i) => { const [px, py] = punto({ x, y }); if (i) c.lineTo(px, py); else c.moveTo(px, py); });
        c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(232,48,42,.75)'; c.lineWidth = 5 * k; c.stroke();
      }
      // Puntini blu: missioni secondarie aperte.
      const conMissione = new Set(this._secondari.map(s => s.posto));
      CARTINA.posti.filter(p => conMissione.has(p.id)).forEach(p => {
        const [x, y] = punto(p);
        c.beginPath(); c.arc(x + 8 * k, y - 6 * k, 5.5, 0, 7); c.fillStyle = '#2468d8'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke();
        t.testo('!', x + 8 * k + 0.5, y - 6 * k + 0.5, { dim: 6, colore: '#fff', allinea: 'center' });
      });
      // In volo: un'ala azzurra sulle città dove puoi atterrare.
      if (this._volo) {
        this._posti.forEach(p => {
          const [x, y] = punto(p);
          c.beginPath(); c.arc(x, y - 1, 6, 0, 7); c.fillStyle = '#2aa7e8'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
        });
      }
      // Bandierina dell'obiettivo.
      if (this._meta) {
        const [x, y] = punto(this._meta), su = this._acceso ? 0 : 2, v = x + 15 > mx + w ? -1 : 1;
        t.rett(x - 1, y - 24 + su, 2.5, 20, C.bordo);
        c.beginPath(); c.moveTo(x + 1.5 * v, y - 24 + su); c.lineTo(x + 15 * v, y - 18.5 + su); c.lineTo(x + 1.5 * v, y - 13 + su); c.closePath();
        c.fillStyle = C.giallo; c.fill(); c.strokeStyle = C.bordo; c.lineWidth = 1.5; c.stroke();
      }
      // Tu sei qui.
      if (this._qui && this._acceso) {
        const [x, y] = punto(this._qui), testa = t._sorgente(giocaLaRagazza() ? 'player-girl-red' : 'player-red');
        if (testa) c.drawImage(testa, 0, 0, 32, 30, x - 11, y - 11, 22, 21);
        else { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = colore; c.fill(); }
      }
      // Cursore: quattro angoli.
      const [x, y] = punto(qui), r = (qui.tipo === 'lago' ? 13 : 9.5) * k, a = 6;
      for (const [s1, s2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        for (const [sp, col] of [[5, '#fff'], [2.5, colore]]) {
          c.beginPath(); c.moveTo(x + s1 * (r - a), y + s2 * r); c.lineTo(x + s1 * r, y + s2 * r); c.lineTo(x + s1 * r, y + s2 * (r - a));
          c.lineCap = 'square'; c.lineJoin = 'miter'; c.strokeStyle = col; c.lineWidth = sp; c.stroke();
        }
      }
      this._scheda(t, t.verticale ? { x: z.x, y: my + h + 8, w: z.w, h: z.y + z.h - my - h - 8 } : { x: mx + w + 10, y: z.y, w: z.x + z.w - mx - w - 10, h: z.h });
    }

    // Il riquadro col posto scelto: nome, descrizione, palestra, missioni.
    _scheda(t, r) {
      const C = TelaMenu.COLORI, p = this._scelto, larg = r.w - 20, x = r.x + 10;
      t.rett(r.x, r.y, r.w, r.h, C.carta, 8);
      const riga = (testo, y, col) => t.paragrafo(testo, x, y, larg, { dim: 8, passo: 12, colore: col });
      let y = t.verticale ? t.testo(p.nome, x, r.y + 15, { dim: 11, max: larg }) && r.y + 34
        : t.paragrafo(p.nome, x, r.y + 15, larg, { dim: 9, passo: 13 }) + 3;
      // [testo, colore, importanza]: se non c'è posto per tutto, salta prima chi ha il numero più alto.
      const note = [];
      if (this._meta === p) {
        note.push(['Obiettivo: ' + Obiettivi.attuale().split(' - ').pop(), '#b06a00', 0], [Obiettivi.spiegazione(), C.testo, 1]);
      }
      note.push([p.testo, C.testoDebole, this._meta === p ? 4 : 1]);
      this._secondari.filter(s => s.posto === p.id).forEach(s => note.push(['! ' + s.testo.split(' - ').pop(), '#2458b8', 2], [s.spiegazione, C.testo, 5]));
      const pal = p.palestra && PALESTRE.find(q => q.id === p.palestra);
      if (pal) {
        const vinta = (stato.medaglie || []).includes(pal.id);
        note.push([vinta ? pal.medaglia + ' vinta' : `Palestra: tipo ${pal.tipo}`, vinta ? C.sale : C.testoDebole, 3]);
      }
      // In fondo resta sempre scritto l'obiettivo, se non è già fra le note.
      let fondo = r.y + r.h - 6;
      if (this._meta !== p) {
        const righe = t.verticale ? 1 : 3, yo = fondo - 6 - righe * 12;
        t.rett(x, yo - 9, larg, 1, C.linea);
        t.testo('OBIETTIVO', x, yo, { dim: 7, colore: C.testoDebole });
        t.paragrafo(Obiettivi.attuale(), x, yo + 13, larg, { dim: 8, passo: 12, colore: '#b06a00', maxAltezza: righe * 12 });
        fondo = yo - 12;
      }
      const alta = (n) => t.aCapo(n[0], larg, 8).length * 12 + 2;
      const posti = new Set();
      let libero = fondo - y + 6;
      for (const n of [...note].sort((a, b) => a[2] - b[2])) if (alta(n) <= libero) { posti.add(n); libero -= alta(n); }
      for (const n of note) if (posti.has(n)) y = riga(n[0], y, n[1]) + 2;
    }
  }

  /* ══════════════════════════════════════════════════════════
     ZAINO — scelta del Pokémon bersaglio per un oggetto utilizzabile.
     Riusa usaOggettoSu() (app.js): stessa logica di sempre, solo la UI
     è nuova. Caso speciale "pietra evolutiva": usaOggettoSu chiama al
     suo interno chiudiMenu() (DOM) per lasciare spazio alla scena di
     evoluzione — qui usciamo prima noi dal menu nativo (GameMap.
     chiudiMenuNativo) così la mappa/HUD tornano visibili PRIMA che
     parta l'animazione, esattamente come nel flusso DOM originale.
     ══════════════════════════════════════════════════════════ */

  class ZainoBersaglioScene extends Phaser.Scene {
    constructor() { super({ key: 'ZainoBersaglioScene' }); }

    init(dati) { this._chiave = dati.chiave; this._torna = dati.torna || {}; }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._occupato = false;
      this._cursore = 0;     // posizione fra i Pokémon validi (le uova non ricevono oggetti)
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      _caricaMancanti(this, this._validi().map(i => chiaveIconaPokemon(stato.squadra[i].nome)).map(c => [`pkm-icon-${c}`, `sprites/pokemon_icons/${c}.png`]), () => this._tela.ridisegna());

      const muovi = (d) => {
        const n = this._validi().length;
        if (!n || this._occupato) return;
        this._cursore = (this._cursore + d + n) % n;
        this._tela.ridisegna();
      };
      _tastiMenu(this, {
        su: () => muovi(-1), giu: () => muovi(1),
        conferma: () => this._usa(),
        indietro: () => { if (!this._occupato) this._tornaAlloZaino(); },
      });
    }

    _validi() { return stato.squadra.map((p, i) => (p && !p.uovo ? i : -1)).filter(i => i >= 0); }
    _tornaAlloZaino() { this.scene.stop(); this.scene.launch('ZainoScene', this._torna); }

    async _usa() {
      const idx = this._validi()[this._cursore], oggetto = OGGETTI[this._chiave];
      if (idx === undefined || this._occupato) return;
      if (oggetto.categoria === 'pietra' || oggetto.categoria === 'scambio') {
        // Vedi commento in testa alla classe: si esce dal menu PRIMA dell'evoluzione.
        this.scene.stop();
        if (typeof GameMap !== 'undefined' && GameMap.chiudiMenuNativo) GameMap.chiudiMenuNativo();
        await usaOggettoSu(this._chiave, idx);
        return;
      }
      this._occupato = true; // un A di troppo non deve usare due oggetti insieme
      try { await usaOggettoSu(this._chiave, idx); } finally { this._occupato = false; }
      if (this._tela.chiusa) return;
      if ((stato.zaino[this._chiave] || 0) > 0) this._tela.ridisegna();
      else this._tornaAlloZaino();
    }

    // Solo per le MT: il Pokémon può impararla? null = non si sa / non serve
    // (stesso controllo permissivo di usaOggettoSu in app.js).
    _compatibile(pkm, oggetto) {
      if (oggetto.categoria !== 'mt' || typeof MT_COMPATIBILITA === 'undefined') return null;
      const lista = MT_COMPATIBILITA[pkm.id];
      return !lista || lista.includes(oggetto.mossa);
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, o = OGGETTI[this._chiave], su = t.verticale;
      const z = t.cornice(o.categoria === 'mt' || o.categoria === 'mn' ? 'INSEGNA' : 'USA', `x${stato.zaino[this._chiave] || 0}`,
        [['▲▼', 'Scegli'], ['A', 'Usa'], ['B', 'Indietro']]);
      const a = su ? { ...z, h: 76 } : { ...z, w: z.w * 0.34 };
      t.rett(a.x, a.y, a.w, a.h, C.carta, 8);
      t.rett(a.x + 8, a.y + 8, 60, 60, '#cfe3d0', 8);
      _iconaOggetto(t, o, a.x + 14, a.y + 14, 48);
      if (su) {
        t.testo(o.nome, a.x + 80, a.y + 26, { dim: 12, max: a.w - 92 });
        t.testo('Su quale Pokémon?', a.x + 80, a.y + 50, { dim: 9, colore: C.testoDebole, max: a.w - 92 });
      } else {
        t.testo(o.nome, a.x + 10, a.y + 88, { dim: 10, max: a.w - 20 });
        t.paragrafo('Su quale Pokémon?', a.x + 10, a.y + 110, a.w - 20, { dim: 9, passo: 15, colore: C.testoDebole });
      }
      const b = su ? { x: z.x, y: z.y + 82, w: z.w, h: z.h - 82 } : { x: a.x + a.w + 6, y: z.y, w: z.w - a.w - 6, h: z.h };
      const gap = 5, h = Math.min(62, (b.h - gap * 5) / 6);
      this._validi().forEach((i, riga) => {
        const pkm = stato.squadra[i], y = b.y + riga * (h + gap), scelto = riga === this._cursore;
        t.rett(b.x, y, b.w, h, scelto ? C.cartaScelta : C.carta, 7, scelto ? C.giallo : null, 3);
        t.sprite(`pkm-icon-${chiaveIconaPokemon(pkm.nome)}`, b.x + 8, y + 2, 44, h - 4, 1.25);
        const xb = b.x + b.w * 0.6, wb = b.x + b.w - 12 - xb;
        t.testo(pkm.nome, b.x + 60, y + h * 0.32, { dim: 10, max: xb - b.x - 68 });
        t.testo(`Lv.${pkm.livello}`, b.x + 60, y + h * 0.72, { dim: 8, colore: C.testoDebole });
        const ok = this._compatibile(pkm, o);
        if (ok !== null) {
          t.etichetta(ok ? 'Può' : 'Non può', xb, y + h / 2 - 9, wb, 18, ok ? C.sale : C.scende, 8);
          return;
        }
        t.barraPS(xb, y + h * 0.32 - 4, wb, 9, pkm);
        const cond = pkm.hpAttuale > 0 && pkm.condizione && SIGLE_STATO_SOMMARIO[pkm.condizione.tipo];
        if (cond) t.etichetta(cond, xb, y + h * 0.72 - 7, 34, 14, COLORI_STATO[pkm.condizione.tipo] || '#888', 7);
        t.testo(pkm.hpAttuale <= 0 ? 'KO' : `${pkm.hpAttuale}/${pkm.hpMax}`, b.x + b.w - 12, y + h * 0.74, { dim: 8, allinea: 'right', colore: pkm.hpAttuale <= 0 ? C.scende : C.testo });
      });
    }
  }

  // Spezza un blocco di "<div>...</div>" concatenati (come restituiscono
  // gdFStatoTesto/leggendariStatoTesto/legaStatoTesto in app.js) in righe di
  // solo testo, per disegnarle in Canvas — riusa le stesse funzioni/frasi di
  // sempre invece di ricalcolare da zero la logica di stato.
  function _divsATesto(html) {
    return html.split(/<\/div>/).map(s => s.replace(/<[^>]+>/g, '').trim()).filter(Boolean);
  }

  /* ══════════════════════════════════════════════════════════
     RECAP — terza sotto-schermata nativa. Solo lettura: riepilogo
     di stato.passi/tempo/soldi/squadra/box/medaglie/MN/allenatori
     + i tre "stati narrativi" (Team GdF/Leggendari/Lega), stessi dati
     e stesse frasi del vecchio renderRecap() in app.js.
     ══════════════════════════════════════════════════════════ */

  class RecapScene extends Phaser.Scene {
    constructor() { super({ key: 'RecapScene' }); }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      const torna = () => { this.scene.stop(); this.scene.launch('TrainerCardScene'); };
      ['ESC', 'B', 'LEFT', 'RIGHT'].forEach(k => this.input.keyboard.on(`keydown-${k}`, torna));
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, p = _cartaAllenatore(t, 1), su = t.verticale;
      const r = { x: p.x + 12, y: p.y + 10, w: p.w - 24, h: p.h - 20 };
      const NOMI_MN = { taglio: 'Taglio', spaccaroccia: 'Spaccaroccia', forza: 'Forza', surf: 'Surf', volo: 'Volo', cascata: 'Cascata', sub: 'Sub' };
      const mn = Object.keys(NOMI_MN).filter(k => stato.mn && stato.mn[k]).map(k => NOMI_MN[k]);
      const a = su ? { ...r, h: 150 } : { ...r, w: r.w * 0.48 };
      t.righe([
        ['Medaglie', `${stato.medaglie.length}/8`], ['Livello massimo', stato.levelCap],
        ['Squadra', `${stato.squadra.length}/6`], ['Nei Box', contaBox()],
        ['Allenatori battuti', (stato.allenatoriBattuti || []).length],
      ], a);
      // Testi più lunghi, ognuno col suo titoletto.
      const pulisci = (html) => _divsATesto(html).map(s => s.replace(/^[^\p{L}]+/u, ''));
      const blocchi = [`MN: ${mn.join(', ') || 'nessuna'}`, ...pulisci(gdFStatoTesto()), ...pulisci(leggendariStatoTesto()), ...pulisci(legaStatoTesto())];
      const x = su ? r.x : a.x + a.w + 14, w = r.x + r.w - x, fine = r.y + r.h;
      let y = su ? r.y + a.h + 12 : r.y + 4;
      blocchi.forEach(b => {
        if (y > fine - 26) return;
        const taglio = b.indexOf(':');
        t.testo(taglio > 0 ? b.slice(0, taglio).toUpperCase() : 'EVENTO', x, y + 5, { dim: 8, colore: '#2a6ab0', max: w });
        y = t.paragrafo(taglio > 0 ? b.slice(taglio + 1).trim() : b, x, y + 20, w, { dim: 8, maxAltezza: fine - y - 14 }) + 6;
      });
    }
  }

  /* ══════════════════════════════════════════════════════════
     SELEZIONE SQUADRA PALESTRA (modalità difficile): il giocatore sceglie
     ESATTAMENTE "limite" Pokémon da portare dentro. Ridisegnata il 1 gen 2027
     con TelaMenu: capopalestra e tipo in vista, una scheda per Pokémon, il
     numero dice l'ordine in cui entrano in campo (l'1 parte per primo).
     A sceglie o toglie, B toglie l'ultimo scelto, poi ENTRA per confermare.
     ══════════════════════════════════════════════════════════ */

  class SelezionaSquadraPalestraScene extends Phaser.Scene {
    constructor() { super({ key: 'SelezionaSquadraPalestraScene' }); }

    init(data) {
      this._chiaveMappa = data.chiaveMappa;
      this._palestra = PALESTRE[Object.keys(LIMITE_SQUADRA_PALESTRA_DIFFICILE).indexOf(data.chiaveMappa)] || null;
      this._tipo = this._palestra && Object.keys(TIPO_NOMI).find(t => TIPO_NOMI[t] === this._palestra.tipo);
      // Le Uova non lottano: non si possono scegliere.
      this._limite = Math.min(data.limite, stato.squadra.filter(p => !p.uovo).length);
      this._scelti = [];
      this._cursore = 0;      // 0-5 = schede, 'entra' = pulsante in fondo
      this._avviso = '';
    }

    preload() {
      const carica = (k, f) => { if (!this.textures.exists(k)) this.load.image(k, f); };
      if (this._palestra) carica('ritratto-' + this._palestra.capopalestra.nome, `sprites/ritratti_lotta/${this._palestra.capopalestra.nome}.png`);
      carica('ui-party-ball', 'sprites/ui/party/icon_ball.png');
      carica('ui-party-ball-sel', 'sprites/ui/party/icon_ball_sel.png');
      stato.squadra.forEach(p => carica(`pkm-icon-${chiaveIconaPokemon(p.nome)}`, `sprites/pokemon_icons/${chiaveIconaPokemon(p.nome)}.png`));
    }

    create() {
      this.input.enabled = false;   // solo tasti, come gli altri menu
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      const tasto = (nomi, fai) => nomi.forEach(n => this.input.keyboard.on('keydown-' + n, () => { this._avviso = ''; fai(); this._tela.ridisegna(); }));
      const n = stato.squadra.length;
      const muovi = (dRiga, dCol) => {
        if (this._cursore === 'entra') { if (dRiga < 0) this._cursore = n - 1; return; }
        const nuovo = this._cursore + dRiga * 2 + dCol;
        if (dCol && Math.floor(nuovo / 2) !== Math.floor(this._cursore / 2)) return;
        if (nuovo >= 0 && nuovo < n) this._cursore = nuovo;
        else if (dRiga > 0) this._cursore = Math.floor(this._cursore / 2) < Math.floor((n - 1) / 2) ? n - 1 : 'entra';
      };
      tasto(['UP'], () => muovi(-1, 0));
      tasto(['DOWN'], () => muovi(1, 0));
      tasto(['LEFT'], () => muovi(0, -1));
      tasto(['RIGHT'], () => muovi(0, 1));
      tasto(['ENTER', 'SPACE'], () => this._premiA());
      tasto(['ESC', 'B'], () => { if (this._scelti.length) this._cursore = this._scelti.pop(); });
    }

    _pronta() { return this._scelti.length === this._limite; }

    _premiA() {
      const i = this._cursore;
      if (i === 'entra') {
        if (!this._pronta()) { this._avviso = `Te ne ${this._limite - this._scelti.length === 1 ? 'manca 1' : 'mancano ' + (this._limite - this._scelti.length)}!`; return; }
        if (!this._scelti.some(k => stato.squadra[k].hpAttuale > 0)) { this._avviso = 'Serve un Pokémon in forma!'; return; }
        this._chiudi(this._scelti.slice());
        return;
      }
      const gia = this._scelti.indexOf(i);
      if (gia >= 0) { this._scelti.splice(gia, 1); return; }
      if (stato.squadra[i].uovo) { this._avviso = 'Un Uovo non può lottare!'; return; }
      if (this._pronta()) { this._avviso = `Massimo ${this._limite}: prima togline uno.`; return; }
      this._scelti.push(i);
      if (this._pronta()) this._cursore = 'entra';
    }

    _chiudi(idx) {
      this.scene.stop();
      if (typeof window.chiudiMenuNativoDaScene === 'function') window.chiudiMenuNativoDaScene();
      if (typeof confermaSelezioneSquadraPalestra === 'function') confermaSelezioneSquadraPalestra(this._chiaveMappa, idx);
    }

    // Consigli su questo Pokémon contro il tipo della palestra: [forte, debole]
    _consigli(pkm) {
      const eff = (att, dif) => dif.reduce((m, t) => { const v = (TABELLA_TIPI[att] || {})[t]; return m * (v === undefined ? 1 : v); }, 1);
      return [pkm.mosse.some(m => m.potenza > 0 && eff(m.tipo, [this._tipo]) > 1), eff(this._tipo, pkm.tipi) > 1];
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, pal = this._palestra, colore = TIPO_COLORI[this._tipo] || C.testata;
      const z = t.cornice('Scegli la squadra', `${this._scelti.length}/${this._limite}`, [['A', 'Scegli'], ['B', 'Togli'], ['▲▼◀▶', 'Muovi']]);
      const vert = t.verticale;
      // Riquadro del capopalestra: in alto (verticale) o a sinistra (orizzontale).
      const capo = vert ? { x: z.x, y: z.y, w: z.w, h: 74 } : { x: z.x, y: z.y, w: 128, h: z.h - 36 };
      t.rett(capo.x, capo.y, capo.w, capo.h, colore, 8, '#ffffff55', 2);
      t.rett(capo.x + 3, capo.y + 3, capo.w - 6, capo.h / 2 - 3, 'rgba(255,255,255,.14)', 6);
      const bianco = { colore: '#fff', ombra: 'rgba(0,0,0,.6)' };
      if (pal) {
        const k = 'ritratto-' + pal.capopalestra.nome;
        if (vert) {
          t.sprite(k, capo.x + 6, capo.y + 4, 70, capo.h - 4, 1.2);
          t.testo(`Palestra di ${pal.comune}`, capo.x + 84, capo.y + 17, { ...bianco, dim: 9, max: capo.w - 92 });
          const w = t.testo(pal.capopalestra.nome, capo.x + 84, capo.y + 37, { ...bianco, dim: 12 });
          t.etichetta(`TIPO ${pal.tipo.toUpperCase()}`, capo.x + 84 + w + 10, capo.y + 28, Math.min(96, capo.w - 102 - w), 18, 'rgba(0,0,0,.38)', 8);
          this._postiSquadra(t, capo.x + 82, capo.y + 48, 22);
        } else {
          t.sprite(k, capo.x + 8, capo.y + 6, capo.w - 16, capo.h - 92, 1.5);
          const y = capo.y + capo.h - 76;
          t.testo(pal.capopalestra.nome, capo.x + capo.w / 2, y, { ...bianco, dim: 12, allinea: 'center', max: capo.w - 10 });
          t.testo(pal.comune, capo.x + capo.w / 2, y + 16, { ...bianco, dim: 8, allinea: 'center', max: capo.w - 10 });
          t.etichetta(`TIPO ${pal.tipo.toUpperCase()}`, capo.x + 14, y + 27, capo.w - 28, 17, 'rgba(0,0,0,.38)', 8);
          this._postiSquadra(t, capo.x + capo.w / 2 - Math.min(6, this._limite) * 9, y + 49, 18);
        }
      }
      // Schede dei Pokémon
      const g = vert ? { x: z.x, y: capo.y + capo.h + 8, w: z.w, h: z.h - capo.h - 8 - 44 } : { x: z.x + 136, y: z.y, w: z.w - 136, h: z.h };
      const gap = 6, w = (g.w - gap) / 2, h = Math.min(112, (g.h - gap * 2) / 3);
      stato.squadra.forEach((p, i) => this._scheda(t, p, i, g.x + (i % 2) * (w + gap), g.y + Math.floor(i / 2) * (h + gap), w, h));
      // Pulsante ENTRA (o l'avviso quando qualcosa non va)
      const b = vert ? { x: z.x, y: z.y + z.h - 36, w: z.w, h: 36 } : { x: z.x, y: z.y + z.h - 30, w: 128, h: 30 };
      const pronta = this._pronta(), sopra = this._cursore === 'entra';
      t.rett(b.x, b.y, b.w, b.h, this._avviso ? '#a8281e' : pronta ? '#1f8a48' : C.testata, 8, sopra ? C.giallo : '#ffffff33', sopra ? 3 : 2);
      const manca = this._limite - this._scelti.length;
      const scritta = this._avviso || (pronta ? (vert ? 'ENTRA IN PALESTRA' : 'ENTRA') : manca === 1 ? 'Ne manca 1' : `Scegline ${vert ? 'ancora ' : ''}${manca}`);
      if (!vert && this._avviso) t.paragrafo(scritta, b.x + 6, b.y + 9, b.w - 10, { dim: 6.5, passo: 11, colore: '#fff' });
      else t.testo(scritta, b.x + b.w / 2, b.y + b.h / 2 + 1, { dim: vert ? 11 : 10, colore: pronta || this._avviso ? '#fff' : C.chiaroDebole, allinea: 'center', max: b.w - 16 });
    }

    // Una Poké Ball per posto: piena se già assegnata.
    _postiSquadra(t, x, y, passo) {
      for (let i = 0; i < this._limite; i++) {
        t.ctx.globalAlpha = i < this._scelti.length ? 1 : 0.35;
        t.sprite(i < this._scelti.length ? 'ui-party-ball-sel' : 'ui-party-ball', x + i * passo, y, passo - 2, 20, 1);
      }
      t.ctx.globalAlpha = 1;
    }

    _scheda(t, p, i, x, y, w, h) {
      const C = TelaMenu.COLORI, posto = this._scelti.indexOf(i), scelto = posto >= 0, sopra = this._cursore === i;
      const spento = !scelto && (this._pronta() || p.uovo), bassa = h < 90;   // in orizzontale le schede sono basse
      t.rett(x, y, w, h, scelto ? C.cartaScelta : C.carta, 8);
      t.ctx.globalAlpha = spento ? 0.45 : 1;
      const lato = Math.min(64, h - 34);
      t.immagine(`pkm-icon-${chiaveIconaPokemon(p.nome)}`, x + 4, y + (h - lato) / 2 - 10, lato, lato);
      const xT = x + lato + 10, wT = x + w - 8 - xT;
      t.testo(p.uovo ? 'Uovo' : p.nome, xT, y + 14, { dim: 9, max: wT - (scelto ? 20 : 0) });
      if (!p.uovo) {
        t.testo(p.hpAttuale <= 0 ? 'KO' : `Lv.${p.livello}`, xT, y + 29, { dim: 8, colore: p.hpAttuale <= 0 ? C.scende : C.testoDebole });
        const wt = Math.min(58, (wT - 4) / p.tipi.length);
        p.tipi.forEach((tp, k) => t.tipo(tp, xT + k * (wt + 3), y + (bassa ? 35 : 38), wt, bassa ? 12 : 14));
        t.barraPS(x + 8, y + h - (bassa ? 25 : 30), w - 16, bassa ? 6 : 8, p);
        const [forte, debole] = this._tipo ? this._consigli(p) : [false, false], yc = y + h - (bassa ? 9 : 11);
        let xc = x + 8;
        if (forte) { t.freccia('su', xc + 4, yc, 3.5, C.sale); xc += 12 + t.testo('Forte qui', xc + 12, yc + 0.5, { dim: 7, colore: C.sale }); xc += 8; }
        if (debole) { t.freccia('giu', xc + 4, yc, 3.5, C.scende); t.testo(forte ? 'Rischia' : 'Debole qui', xc + 12, yc + 0.5, { dim: 7, colore: C.scende, max: x + w - 6 - xc - 12 }); }
        if (!forte && !debole) t.testo('Alla pari', xc, yc + 0.5, { dim: 7, colore: C.testoDebole });
      }
      t.ctx.globalAlpha = 1;
      if (scelto) {
        t.rett(x + w - 25, y + 4, 21, 21, '#1f8a48', 10.5, '#fff', 2);
        t.testo(posto + 1, x + w - 14, y + 15.5, { dim: 10, colore: '#fff', allinea: 'center' });
      }
      t.rett(x, y, w, h, null, 8, sopra ? C.giallo : scelto ? '#1f8a48' : '#0e2233', sopra ? 4 : 2);
    }
  }

  /* ══════════════════════════════════════════════════════════
     SALVA — quarta sotto-schermata nativa. Solo azioni, nessuna
     logica nuova: richiama le stesse funzioni di sempre
     (salvaPartitaOra/esportaSalvataggio/importaSalvataggio/
     inizializzaSquadraTest) già usate dal vecchio renderSalva().
     ══════════════════════════════════════════════════════════ */

  class SalvaScene extends Phaser.Scene {
    constructor() { super({ key: 'SalvaScene' }); }

    create() {
      this.input.enabled = false; // solo tasti, vedi PartyScene
      this._voci = this._elencoVoci();
      this._cursore = 0;
      this._salvato = null; // null = non ancora, true/false = esito
      this._tela = new TelaMenu(this, (t) => this._disegna(t));
      this._tela.ridisegna();
      const muovi = (d) => { this._cursore = (this._cursore + d + this._voci.length) % this._voci.length; this._tela.ridisegna(); };
      const tasti = this.input.keyboard;
      tasti.on('keydown-UP', () => muovi(-1));
      tasti.on('keydown-DOWN', () => muovi(1));
      const conferma = () => this._voci[this._cursore].onClick();
      tasti.on('keydown-ENTER', conferma);
      tasti.on('keydown-SPACE', conferma);
      const indietro = () => { this.scene.stop(); this.scene.launch('PauseMenuScene'); };
      tasti.on('keydown-ESC', indietro);
      tasti.on('keydown-B', indietro);
    }

    _elencoVoci() {
      const voci = [{ testo: 'SALVA PARTITA', stile: 'primo', onClick: async () => {
        this._salvato = await salvaPartitaOra();
        this._tela.ridisegna();
      } }];
      voci.push({ testo: 'Esporta su file', onClick: () => esportaSalvataggio() });
      voci.push({ testo: 'Importa da file', onClick: () => {
        // L'input deve stare DENTRO la pagina prima di cliccarlo: su mobile
        // altrimenti il selettore file spesso non si apre (sess. 1 ott 2026).
        let input = document.getElementById('input-importa-salvataggio');
        if (!input) {
          input = document.createElement('input');
          input.type = 'file';
          input.id = 'input-importa-salvataggio';
          input.accept = '.json,application/json';
          input.style.display = 'none';
          document.body.appendChild(input);
          input.addEventListener('change', () => {
            if (input.files && input.files[0]) importaSalvataggio(input.files[0]);
            input.value = '';
          });
        }
        input.click();
      } });
      if (typeof MODALITA_TEST !== 'undefined' && MODALITA_TEST) {
        voci.push({ testo: 'Test: squadra Lv.100', stile: 'test', onClick: async () => { await inizializzaSquadraTest(); } });
        voci.push({
          testo: () => `Test: sfide a vista ${stato.flags && stato.flags.testNoTrainerChallenge ? 'NO' : 'SI'}`, stile: 'test',
          onClick: () => {
            if (!stato.flags) stato.flags = {};
            stato.flags.testNoTrainerChallenge = !stato.flags.testNoTrainerChallenge;
            if (typeof salvaPartita === 'function') salvaPartita();
            this._tela.ridisegna();
          },
        });
        voci.push({ testo: 'Test: reset cutscene', stile: 'test', onClick: () => {
          if (!confirm('Resettare tutte le cutscene già viste? (solo test: potrai ritriggerarle tutte)')) return;
          stato.cutsceneViste = [];
          if (stato.flags) {
            delete stato.flags.latiosLatiasCutscene1Vista;
            delete stato.flags.latiosLatiasRoaming;
          }
          if (typeof salvaPartita === 'function') salvaPartita();
          alert('Cutscene resettate.');
        } });
      }
      // Sempre per ultima e staccata: è l'unica che cancella qualcosa.
      voci.push({ testo: 'Nuova partita', stile: 'pericolo', onClick: () => {
        if (!confirm('Vuoi davvero cancellare la partita e ricominciare da zero?\n(Il consiglio è di esportare prima un salvataggio!)')) return;
        localStorage.removeItem(CHIAVE_SALVATAGGIO);
        location.reload();
      } });
      return voci;
    }

    _disegna(t) {
      const C = TelaMenu.COLORI, su = t.verticale;
      const z = t.cornice('SALVA', '', [['▲▼', 'Scegli'], ['A', 'Conferma'], ['B', 'Indietro']]);
      // Riepilogo della partita.
      const a = su ? { ...z, h: 138 } : { ...z, w: z.w * 0.48 };
      t.rett(a.x, a.y, a.w, a.h, C.carta, 8);
      const femmina = giocaLaRagazza();
      t.righe([
        ['Allenatore', stato.nomeGiocatore || (femmina ? 'Rossa' : 'Rosso')],
        ['Zona', nomeVisualizzatoMappa(mappaCorrente) || '—'],
        ['Medaglie', `${(stato.medaglie || []).length}/8`],
        ['Giorno', `${stato.tempo.giorno}, ore ${formatOrario(stato.tempo.minuti)}`],
      ], { x: a.x + 12, y: a.y + 5, w: a.w - 24, h: Math.min(104, a.h * 0.6) });
      const yEsito = a.y + (su ? 122 : a.h * 0.6 + 26);
      if (this._salvato !== null) {
        t.testo(this._salvato ? 'Partita salvata!' : 'Errore: non salvata', a.x + a.w / 2, yEsito, { dim: 10, allinea: 'center', max: a.w - 20, colore: this._salvato ? C.sale : C.scende });
      } else if (su) t.testo('Senza salvare perdi i progressi', a.x + a.w / 2, yEsito, { dim: 8, allinea: 'center', max: a.w - 20, colore: C.testoDebole });
      else t.paragrafo('Senza salvare perdi i progressi', a.x + 12, yEsito, a.w - 24, { dim: 8, colore: C.testoDebole });

      // Pulsanti.
      const b = su ? { x: z.x, y: z.y + 146, w: z.w, h: z.h - 146 } : { x: a.x + a.w + 8, y: z.y, w: z.w - a.w - 8, h: z.h };
      const n = this._voci.length, gap = 6, stacco = 12;
      const h = Math.min(48, (b.h - gap * (n - 1) - stacco) / (n + 0.3));
      let y = b.y;
      this._voci.forEach((v, i) => {
        const scelta = i === this._cursore, hv = v.stile === 'primo' ? h * 1.3 : h;
        if (v.stile === 'pericolo') y = b.y + b.h - hv;
        const fondo = { primo: '#28a050', pericolo: '#b03030', test: '#4a4470' }[v.stile] || C.testata;
        t.rett(b.x + 2, y + 2, b.w - 4, hv - 4, fondo, 7, scelta ? C.giallo : C.bordo, scelta ? 4 : 2);
        if (scelta) t.freccia('dx', b.x + 18, y + hv / 2, 5, C.giallo);
        t.testo(typeof v.testo === 'function' ? v.testo() : v.testo, b.x + b.w / 2, y + hv / 2 + 1,
          { dim: v.stile === 'primo' ? 13 : 10, allinea: 'center', colore: '#fff', ombra: 'rgba(0,0,0,.4)', max: b.w - 60 });
        y += hv + gap;
      });
    }
  }

  /* ══════════════════════════════════════════════════════════
     FUNZIONE CURA per il Centro Pokémon Tiled
     ══════════════════════════════════════════════════════════ */

  function interagisciCentroTiled() {
    if (typeof stato === 'undefined') return;
    // Ricorda "dove sei stato curato l'ultima volta" (richiesta esplicita
    // di Luca: se perdi una lotta, riparti davanti alla porta dell'ultimo
    // Centro Pokémon usato). mappaStack contiene lo stack di ritorno agli
    // esterni — il suo ultimo elemento è ESATTAMENTE il punto fuori dalla
    // porta di QUESTO Centro (mappa/tx/ty impostati quando ci sei entrato),
    // niente da configurare a mano per ogni Centro.
    if (mappaStack.length > 0) {
      const ritorno = mappaStack[mappaStack.length - 1];
      stato.ultimoCentroCura = { mappa: ritorno.mappa, tx: ritorno.tx, ty: ritorno.ty };
    }
    bloccaMovimento();
    if (typeof mostraDialogo === 'function') {
      mostraDialogo('Coco', [
        'Benvenuta al Centro Pokémon!',
        'Affidami i tuoi Pokémon, li curerò subito.',
        '...',
        'Ecco, i tuoi Pokémon sono in perfetta forma!',
      ]).then(() => {
        if (stato.squadra) {
          stato.squadra.forEach(p => {
            p.hpAttuale = p.hpMax;
            p.condizione = null;
            if (p.mosse) p.mosse.forEach(m => { m.pp = m.ppMax; });
          });
        }
        if (typeof mostraToast === 'function')
          mostraToast('🏥 Squadra curata!', 3000);
        if (typeof salvaPartita === 'function') salvaPartita();
        sbloccaMovimento();
      });
    }
  }
  window.interagisciCentroTiled = interagisciCentroTiled;

  /* ══════════════════════════════════════════════════════════
     MENU START NATIVO — apertura/chiusura (PROBLEMA 3)
     ══════════════════════════════════════════════════════════ */

  // true per tutta la durata dell'esperienza "menu Start" (lista nativa,
  // Squadra nativa, O il pannello DOM di una sezione non ancora migrata
  // aperto da lì) — usato da app.js per non far reagire ANCHE la tastiera
  // "del mondo" (isA → interagisciVicino, isStart → riapre il menu) mentre
  // il menu nativo sta gestendo lui stesso input/tasti Phaser.
  let menuNativoAperto = false;

  // Tasto Start sulla mappa: mette in pausa GameScene (niente più
  // aggiornamenti/input sulla mappa sotto) e lancia PauseMenuScene a
  // schermo intero. Nasconde anche l'HUD/i pulsanti fluttuanti, che
  // altrimenti resterebbero disegnati sopra la Scene (sono DOM, non
  // Phaser — stesso trattamento già riservato a InteriorScene).
  function apriMenuNativo(sceneKey, dati) {
    if (!phaserGame || !scena) return;
    menuNativoAperto = true;
    // Il D-pad NON va nascosto: su mobile è l'unico modo per muovere il
    // cursore dentro la scena nativa (vedi _collegaDpad → simulaTastoGB).
    ['hud', 'btn-menu', 'btn-velocita', 'btn-volo', 'btn-repellente'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    bloccaMovimento();
    scena.scene.pause();
    // NOTA: qui serve il ScenePlugin di una scena viva (scena.scene), non
    // phaserGame.scene — quest'ultimo dava "launch is not a function"
    // (probabile problema di timing/contesto sull'oggetto SceneManager
    // globale; scena.scene è garantito valido perché scena è la GameScene
    // attiva in questo momento).
    scena.scene.launch(sceneKey || 'PauseMenuScene', dati);
  }

  // Scelta della squadra all'ingresso di una palestra (modalità difficile),
  // vedi _applicaLimiteSquadraPalestra in js/app.js.
  const apriSelezioneSquadraPalestra = (chiaveMappa, limite) => apriMenuNativo('SelezionaSquadraPalestraScene', { chiaveMappa, limite });

  // Box del PC (modalità 'strumenti', aperto da un PC di un Centro Pokémon —
  // non fa parte della lista del menu Start): stesso ingresso nativo, ma
  // punta a BoxScene invece che a PauseMenuScene.
  function apriBoxNativo() { apriMenuNativo('BoxScene'); }

  // Poké Market (modalità 'strumenti', aperto da un venditore/marker Tiled).
  // modoIniziale ('compra'|'vendi', opzionale): linguetta aperta all'ingresso.
  function apriMarketNativo(modoIniziale) {
    apriMenuNativo('MarketScene', modoIniziale ? { modoIniziale } : undefined);
  }

  // Richiamata da app.js quando si esce del tutto dal menu (native B
  // dalla lista principale, o chiusura del pannello DOM di una sezione
  // non ancora migrata): riprende la mappa e ripristina l'HUD.
  function chiudiMenuNativo() {
    menuNativoAperto = false;
    if (scena && scena.scene) scena.scene.resume();
    ['hud', 'btn-menu', 'btn-velocita', 'btn-volo', 'btn-repellente'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.removeProperty('display');
    });
    sbloccaMovimento();
    // Il Follower (sess. 8 set 2026) potrebbe dover cambiare specie se in
    // uno di questi menu (Squadra, Box) il primo Pokémon della squadra è
    // cambiato — unico punto centrale da cui rientrano TUTTI i menu nativi.
    if (scena && scena._aggiornaFollowerSpecie) scena._aggiornaFollowerSpecie();
    if (typeof aggiornaHUD === 'function') aggiornaHUD();
    if (typeof aggiornaBottoneRepellente === 'function') aggiornaBottoneRepellente();
  }
  window.chiudiMenuNativoDaScene = chiudiMenuNativo;

  // Richiamata da app.js quando si chiude una sezione non ancora
  // migrata (Zaino/Recap/Salva): invece di uscire del tutto, torna
  // alla lista nativa del menu Start.
  function tornaAMenuNativo() {
    if (!scena) return;
    scena.scene.launch('PauseMenuScene');
  }

  function menuNativoAttivo() { return menuNativoAperto; }

  // Manda un evento "keydown-<NOME>" direttamente alla/e scena/e Phaser
  // ATTIVE, chiamando l'emit() interno del loro KeyboardPlugin — esattamente
  // quello che Phaser farebbe da solo con un tasto fisico vero, ma senza
  // passare da un KeyboardEvent sintetico nel DOM (che su alcuni browser
  // mobile può non farsi riconoscere il keyCode forzato per tutti i tasti,
  // vedi commit precedente: [B] funzionava così ma [A]/Invio no). Usata dai
  // controlli touch (D-pad/[A]/[B]) quando una scena nativa (Squadra/Zaino/
  // Box/Market/Pausa/Scheda…) è aperta sopra GameScene (in pausa, esclusa).
  function emitTastoSceneNative(nomeEvento) {
    if (!phaserGame) return;
    // Sess. 9 ott 2026 (sospetto bug segnalato da Luca: [A] non confermava
    // sempre il menu a tendina Info/Ordina della Squadra): prima questa
    // funzione mandava l'evento a TUTTE le scene attive tranne GameScene —
    // se InteriorScene (l'equivalente "sotto" quando sei in un interno) o
    // una scena nativa precedente restavano attive per qualche motivo,
    // l'evento sintetico arrivava anche a loro, non solo al menu davvero
    // in primo piano, con doppie reazioni allo stesso tocco di [A]/[B].
    // Ora mandiamo l'evento SOLO alla scena nativa più in cima allo stack
    // (l'ultima nell'elenco di Phaser = quella aperta più di recente).
    const attive = phaserGame.scene.getScenes(true)
      .filter(s => s.scene.key !== 'GameScene' && s.scene.key !== 'InteriorScene' && s.input && s.input.keyboard);
    if (attive.length === 0) return;
    const scenaInCima = attive[attive.length - 1];
    scenaInCima.input.keyboard.emit(nomeEvento, { preventDefault() {} });
  }

  /* ══════════════════════════════════════════════════════════
     API PUBBLICA
     ══════════════════════════════════════════════════════════ */

  function inizializza(opzioni) {
    if (opzioni.posizione) posLatLon = { ...opzioni.posizione };
    onPassoCb = opzioni.onPasso || null;
    phaserGame = new Phaser.Game({
      type:            Phaser.AUTO,
      parent:          'mappa',
      backgroundColor: '#000000',
      scene:           [GameScene, InteriorScene, PauseMenuScene, TrainerCardScene, PokedexScene, PokedexDetailScene, OpzioniScene, GuidaScene, TimbriScene, PartyScene, PartyDetailScene, ZainoScene, ZainoBersaglioScene, RecapScene, SalvaScene, BoxScene, MarketScene, SelezionaSquadraPalestraScene, PCMenuScene, CampioniScene, DormiScene, MappaRegioneScene],
      scale: {
        mode:       Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      render: {
        pixelArt: true,
        antialias: false,
        roundPixels: true,
      },
      // Sess. 1 ott 2026 (segnalato da Luca): senza questo, un trascinamento
      // che parte sul canvas (es. riordino Pokémon in PartyScene) si
      // interrompe appena il dito scivola sopra un tasto D-pad/A/B — sono
      // elementi DOM sopra il canvas, e Phaser di default ascolta i gesti
      // SOLO sul canvas, quindi perde il tracciamento del puntatore non
      // appena esce da quell'area. windowEvents fa ascoltare anche alla
      // window, così il gesto resta tracciato ovunque vada il dito.
      input: { windowEvents: true },
      banner: false,
      // Non mette in pausa il game loop quando la tab passa in background/è
      // nascosta — di norma è comodo per il giocatore vero (che ha sempre la
      // tab attiva) e indispensabile per i test automatizzati via tab headless
      // (senza, update()/i tween non avanzano mai e il gioco resta bloccato).
      disableVisibilityChange: true,
    });

  }

  // Attiva l'interazione con l'evento che il giocatore sta guardando (tasto [A]).
  function interagisciVicino() {
    if (!scena || bloccato) return false;
    if (eventoVicino) { scena._interagisci(eventoVicino); return true; }
    return false;
  }

  // LUCCHETTO DELLE SCENE: finché una cutscene è in corso il giocatore resta
  // fermo. Prima ogni dialogo, alla fine, ridava i comandi anche a metà scena:
  // ci si poteva muovere e far ripartire la scena sopra sé stessa. Ora chi chiede
  // lo sblocco durante una scena viene messo in attesa fino all'ultimo passo.
  let scenaInCorso = 0;
  let sbloccoInAttesa = false;
  async function dentroUnaScena(fai) {
    scenaInCorso++;
    bloccaMovimento();
    try { return await fai(); }
    finally {
      scenaInCorso--;
      if (!scenaInCorso && sbloccoInAttesa) sbloccaMovimento();
    }
  }

  function bloccaMovimento() {
    bloccato = true;
    sbloccoInAttesa = false;
    // [A] resta SEMPRE visibile su mobile (non lo nascondiamo più durante
    // dialoghi/battaglie/menu: premiA() in app.js ora sa cosa fare in
    // ognuno di questi contesti — conferma il dialogo, il cursore di
    // battaglia, o il menu nativo — quindi ha sempre un compito).
    if (scena && scena.cursors) {
      try { scena.input.keyboard.resetKeys(); } catch (_) {}
    }
  }

  function sbloccaMovimento() {
    if (scenaInCorso) { sbloccoInAttesa = true; return; }
    sbloccoInAttesa = false;
    bloccato = false;
    if (scena) scena._aggiornaEventoVicino();
    // Punto centrale unico chiamato a fine di OGNI lotta (selvatico E
    // allenatore, sess. 29 set 2026): aggiorna il Follower se il capofila è
    // rimasto esausto — economico, _aggiornaFollowerSpecie() non fa nulla
    // se la specie da mostrare non è cambiata. Molto più robusto che
    // aggiungere la stessa chiamata a mano in ognuno dei tanti onFine delle
    // lotte allenatore sparsi in questo file.
    if (scena && scena._aggiornaFollowerSpecie) scena._aggiornaFollowerSpecie();
  }

  function posizioneGiocatore() { return { ...posLatLon }; }

  function impostaVelocita(v) { velocita = v; }

  // Bug segnalato da Luca (18 ott 2026): il tasto Select era "riservato alla
  // Bicicletta" solo nel commento (premiSelect in js/app.js mostrava sempre
  // "Non hai ancora la Bicicletta", a prescindere da averla o no) — il
  // toggle vero esisteva già, ma SOLO dentro il tasto B di _sposta/update()
  // (this.biciKey), irraggiungibile da fuori map.js. Stessa identica logica
  // di quel blocco, richiamabile da qualunque punto (Select da tastiera,
  // bottone touch, "Usa" dallo zaino).
  function attivaBiciDaSelect() {
    if (typeof stato === 'undefined' || bloccato) return;
    const haBici = stato.inventario && stato.inventario.chiave && stato.inventario.chiave.bicicletta;
    if (!haBici) {
      if (typeof mostraToast === 'function') mostraToast('🚲 Non hai ancora la Bicicletta.', 1800);
      return;
    }
    if (surfAttivo) {
      if (typeof mostraToast === 'function') mostraToast('🚲 Non puoi usare la bici in acqua.', 1800);
      return;
    }
    if (mappaInfo && mappaInfo.interno && !mappaInfo.biciConsentita) {
      if (typeof mostraToast === 'function') mostraToast('🚲 Non puoi usare la bici qui dentro.', 1800);
      return;
    }
    biciAttiva = !biciAttiva;
    if (playerSprite && scena && scena._animKeyPlayer) {
      playerSprite.anims.play(scena._animKeyPlayer('idle', facciata), true);
    }
    if (scena && scena._aggiornaVisibilitaFollower) scena._aggiornaVisibilitaFollower();
    if (typeof mostraToast === 'function') mostraToast(biciAttiva ? '🚲 Sali in bici!' : '🚲 Scendi dalla bici.', 1500);
  }

  function teleporta(pos) {
    posLatLon = { lat: pos.lat, lon: pos.lon };
    if (typeof stato !== 'undefined') stato.posizione = { ...posLatLon };
  }

  function rimuoviMarkerOggetto(_id) {}

  // Posizione attuale del giocatore in una forma "salvabile" (mappa + casella
  // LOCALE alla mappa membro, non le coordinate globali del cluster — stessa
  // conversione di _coordRitornoMappaStack, necessaria perché caricaMappa/
  // _caricaCluster si aspettano arrivoX/arrivoY locali e sommano da soli
  // l'offset del cluster). Usata da salvaPartitaOra() per riprendere la
  // partita dall'ultima casella invece che sempre da Borgata Tuscolana.
  //
  // Dissolvenza generica a schermo nero e ritorno (richiesta per piccole
  // cutscene fuori dal sistema scriptato completo, es. congedo del rivale
  // dopo la prima lotta nel laboratorio): fadeOut, pausa, fadeIn. Promise
  // che si risolve a dissolvenza IN completata.
  function fadeOutIn(msOut, msIn, pausaMs) {
    return new Promise(resolve => {
      if (!scena) { resolve(); return; }
      scena.cameras.main.fadeOut(msOut || 500, 0, 0, 0);
      scena.cameras.main.once('camerafadeoutcomplete', () => {
        setTimeout(() => {
          scena.cameras.main.fadeIn(msIn || 500, 0, 0, 0);
          scena.cameras.main.once('camerafadeincomplete', resolve);
        }, pausaMs || 400);
      });
    });
  }

  // Ricalcola quali NPC/allenatori vanno mostrati sulla mappa corrente
  // (condizione/gate — vedi commento in _creaNpcStato) senza dover
  // ricaricare l'intera mappa: serve per far sparire subito un NPC appena
  // un flag cambia mentre il giocatore È GIÀ sulla mappa (es. il rivale nel
  // laboratorio dopo la lotta).
  function rigeneraNpcMappa() {
    if (scena && scena._rigeneraNpc) scena._rigeneraNpc();
  }

  // Se sei dentro un interno, questa funzione salva la posizione DENTRO
  // così com'è (non "ti sposta fuori"): quello che va salvato A PARTE è lo
  // stack di ritorno (vedi stackAttualeSalvabile), così l'uscita continua a
  // funzionare anche dopo un ricaricamento della pagina.
  function posizioneAttualeSalvabile() {
    if (!mappaCorrente || !posTile) return null;
    let tx = posTile.tx, ty = posTile.ty;
    if (clusterAttivo && clusterBoxes[mappaCorrente]) {
      const box = clusterBoxes[mappaCorrente];
      tx -= box.offsetX; ty -= box.offsetY;
    }
    // PROBLEMA 4a: salva anche se si stava surfando, altrimenti al
    // caricamento il giocatore riappare "a terra" pur essendo su una casella
    // d'acqua — vedi stavaSurfando/create() e _caricaMappaSingola/
    // _caricaCluster più sopra.
    return { chiave: mappaCorrente, tx, ty, surfando: surfAttivo };
  }

  // Copia salvabile dello stack "da dove sono entrato negli interni" (array
  // di { mappa, tx, ty, facciata }, già in coordinate locali). Va ripristinato
  // all'avvio (vedi create() in GameScene) PRIMA di ricaricare l'ultima
  // mappa/casella salvata, altrimenti uscendo da un interno l'uscita non
  // saprebbe più dove riportarti.
  function stackAttualeSalvabile() {
    return mappaStack.map(e => ({ ...e }));
  }

  // Ripristina lo stack di ritorno salvato (chiamata da create() prima del
  // caricaMappa iniziale). Se non c'è nulla di salvato, non tocca lo stack.
  function ripristinaStack(stackSalvato) {
    if (Array.isArray(stackSalvato)) mappaStack = stackSalvato.map(e => ({ ...e }));
  }

  // Debug: stato posizione/telecamera (usato dai test)
  function debugStato() {
    const cam = scena ? scena.cameras.main : null;
    return {
      mappa: mappaCorrente,
      tx: posTile.tx, ty: posTile.ty,
      sprite: playerSprite ? { x: playerSprite.x, y: playerSprite.y, depth: playerSprite.depth, frame: playerSprite.frame && playerSprite.frame.name } : null,
      cam: cam ? { scrollX: cam.scrollX, scrollY: cam.scrollY, zoom: cam.zoom } : null,
      surfAttivo,
      bloccato,
      mountSurf: mountSurfSprite ? { x: mountSurfSprite.x, y: mountSurfSprite.y, depth: mountSurfSprite.depth, frame: mountSurfSprite.frame && mountSurfSprite.frame.name, visible: mountSurfSprite.visible } : null,
      texBaseSurfExists: (scena && scena.textures) ? scena.textures.exists('base-surf') : null,
      veloMeteo: (scena && scena._veloMeteoRect) ? {
        visible: scena._veloMeteoRect.visible, depth: scena._veloMeteoRect.depth,
        fillColor: scena._veloMeteoRect.fillColor, fillAlpha: scena._veloMeteoRect.fillAlpha,
        w: scena._veloMeteoRect.width, h: scena._veloMeteoRect.height,
        tipoParticelle: scena._particelleMeteoTipo,
      } : null,
      emitterMeteo: (scena && scena._emitterMeteo) ? {
        active: scena._emitterMeteo.active, visible: scena._emitterMeteo.visible,
        emitting: scena._emitterMeteo.emitting, depth: scena._emitterMeteo.depth,
        count: scena._emitterMeteo.getParticleCount ? scena._emitterMeteo.getParticleCount() : null,
        x: scena._emitterMeteo.x, y: scena._emitterMeteo.y,
      } : null,
    };
  }

  // Viaggio rapido (MN Volo, eventi): carica una mappa del registro mettendo il
  // giocatore alla casella tx,ty (o a uno spawn_id se passato). Svuota lo stack
  // degli interni così non resti "dentro" un edificio precedente.
  function vaiAMappa(chiave, tx, ty, spawnId) {
    if (!scena) return;
    mappaStack = [];
    return scena.caricaMappa(chiave, tx, ty, spawnId);
  }

  // Debug/test: carica una mappa del registro per chiave (es. 'tuscolo_rovine').
  // spawnId/sourceKey opzionali per simulare l'arrivo da un warp specifico.
  function debugCaricaMappa(chiave, spawnId, sourceKey) {
    if (scena) return scena.caricaMappa(chiave, undefined, undefined, spawnId, sourceKey);
  }


  // Richiamata da app.js ad ogni passo (dopo avanzaTempo()) per aggiornare
  // il velo giorno/notte con l'orario più fresco possibile.
  function aggiornaVeloTempo() {
    if (scena) scena._aggiornaVeloTempo();
  }

  // Richiamata da app.js quando la squadra può essere cambiata da un
  // punto che NON passa da chiudiMenuNativo (es. fine di una cattura in
  // battaglia — se era il primo Pokémon della squadra ad essere vuoto,
  // ora non lo è più): aggiorna lo sprite del Follower senza aspettare il
  // prossimo cambio mappa.
  function aggiornaFollowerSpecie() {
    if (scena) scena._aggiornaFollowerSpecie();
  }

  // Richiamata da app.js dopo ogni ruota del meteo (aggiornaMeteo()), per
  // ridisegnare subito il velo/le particelle sulla mappa corrente.
  function aggiornaVeloMeteo() {
    if (scena) scena._aggiornaVeloMeteo();
  }

  // Contesto meteo della mappa corrente (outdoor/monteCavo), per la ruota
  // casuale in app.js. Vedi _contestoMeteo() sopra.
  function contestoMeteo() {
    return scena ? scena._contestoMeteo() : { outdoor: false, monteCavo: false };
  }

  // Sfondo di battaglia (Battlebacks) in base a dove ci si trova. `opts.acqua`
  // forza il tema "water" (incontro su una casella Surf, a prescindere dalla
  // mappa). Altrimenti: `tema` esplicito sulla mappa (MAPPE[chiave].tema, es.
  // 'cave'/'icecave'), poi 'interior' se `interno:true`, altrimenti 'grass'.
  function temaBattaglia(opts) {
    opts = opts || {};
    if (opts.acqua) return 'water';
    if (mappaInfo && mappaInfo.tema) return mappaInfo.tema;
    if (mappaInfo && mappaInfo.interno) return 'interior';
    return 'grass';
  }

  // Il Volo funziona SOLO "in giro" all'aperto (richiesta esplicita, sess. 5
  // set 2026): mai dentro edifici/interni (centri, market, palestre, case,
  // Abbazia, Via Vittoria, Lega — tutti già `interno:true` in MAPPE) né
  // dentro grotte/dungeon (`tema: 'cave'`/`'icecave'` — tunnel roccioso,
  // Monte Cavo, antri Regi, tuscolo profondo). Prima non c'era NESSUN
  // controllo: si poteva volare da ovunque.
  function mappaConsenteVolo() {
    if (!mappaInfo) return false;
    if (mappaInfo.interno) return false;
    if (mappaInfo.tema === 'cave' || mappaInfo.tema === 'icecave') return false;
    return true;
  }

  // Chiave della mappa attualmente caricata (richiesta esplicita di Luca,
  // 4 nov 2026): serve a js/battle.js per sapere se la lotta in corso è
  // dentro Villa Aldobrandini (regola "niente super efficaci per il
  // giocatore"), senza bisogno di duplicare lo stato qui in due posti.
  function mappaAttuale() {
    return mappaCorrente;
  }

  // Debug/test: id di NPC e trainer attualmente attivi sulla mappa
  function debugNpcAttivi() {
    return npcStato.map(s => ({ id: s.id, tipo: s.tipo, tx: s.tx, ty: s.ty, dir: s.dir }));
  }
  // Debug/test: esito di una condizione "richiede"/"condizione"
  function debugCondizione(cond) { return verificaCondizione(cond); }
  // Debug/test: chiama un metodo della scena per nome, senza passare dal
  // game loop (utile in tab headless dove requestAnimationFrame non gira,
  // quindi update()/_sposta non scattano mai da soli). Es.:
  // Map.debugChiamaMetodo('_checkOsservatorioConfrontoTrigger')
  function debugChiamaMetodo(nome, ...args) {
    if (!scena || typeof scena[nome] !== 'function') return undefined;
    return scena[nome](...args);
  }
  // Debug/test: elenco grezzo di tutti gli oggetti "spawn" attualmente in
  // eventiMappa (con normalizzazione dell'id, come la vede _trovaSpawn),
  // per capire perché un warp atterra nel punto sbagliato senza dover
  // rientrare/uscire più volte.
  function debugSpawnList() {
    return eventiMappa
      .filter(e => e.tipo === 'spawn' || e.tipo === 'spwan')
      .map(e => ({
        id: e.id, mappaChiave: e._mappaChiave,
        tx: e.tx, ty: e.ty,
        idNorm: String(e.id || '').toLowerCase().replace(/[^a-z0-9]/g, ''),
      }));
  }
  // Debug/test: imposta direttamente posTile (bypassa _sposta/collisioni),
  // utile per posizionare il giocatore su una casella precisa in headless.
  function debugImpostaPosTile(tx, ty) {
    posTile = { tx, ty };
    if (playerSprite) playerSprite.setPosition(tx * tileSize + tileSize / 2, (ty + 1) * tileSize);
  }
  // Debug/test: valore grezzo di collGrid su una casella (1 = solido/bloccato).
  function debugCollisione(tx, ty) {
    if (!collGrid || !collGrid[ty]) return undefined;
    return collGrid[ty][tx];
  }
  // Debug/test: valore LOCALE del tile su ogni layer (depth>0) a una
  // casella — utile per verificare da console cosa c'è davvero scritto
  // senza dover VEDERE lo schermo (headless-friendly).
  function debugValoreTile(tx, ty) {
    const worldX = tx * tileSize + tileSize / 2, worldY = ty * tileSize + tileSize / 2;
    const risultati = [];
    for (const o of layerObjects) {
      const tile = o.layer.getTileAtWorldXY(worldX, worldY, true);
      risultati.push({ depth: o.depth, index: tile ? tile.index : null });
    }
    return risultati;
  }

  // Debug/test: lancia una cutscene di dati/cutscene.js dalla console, senza
  // doverla piazzare su un NPC/oggetto Tiled. Es.: Map.debugCutscene('test_saluto')
  function debugCutscene(cutsceneId) {
    if (scena) return scena._giocaCutscene(cutsceneId);
  }

  // Debug/test: GameMap.debugIncontri() — vedi _debugIncontriInfo sopra.
  function debugIncontri() {
    if (scena) return scena._debugIncontriInfo();
  }

  // Sfida dei Porchettari (Ariccia): 5 lotte di fila con cameo tra una e
  // l'altra, chiamata da sfidaPorchettari() in app.js dopo il dialogo/orario.
  function avviaSfidaPorchettari() {
    if (scena) return scena.avviaSfidaPorchettari();
  }

  // Sfida dei Parenti di Rocco (Via dei Laghi): 5 lotte di fila, chiamata da
  // sfidaParentiRocco() in app.js dopo il dialogo di apertura.
  function avviaSfidaParentiRocco() {
    if (scena) return scena.avviaSfidaParentiRocco();
  }

  function avviaLatiosLatiasScena() {
    if (scena) return scena.avviaLatiosLatiasScena();
  }

  // Epilogo Rifugio CoTrAL di Rocca di Papa (sess. 12 set 2026): chiamata
  // dall'azione dell'NPC 'gianluca_cotral_rocca' (vedi dati/npc.js e
  // interagisciGianlucaCotralRocca in app.js).
  function avviaEpilogoBasoCotralRocca() {
    if (scena) return scena._epilogoBasoCotralRocca();
  }

  // Lotta del luogotenente/boss dell'Osservatorio, fermi immobili: si parla
  // con loro (azione NPC in app.js), non c'è trigger automatico di vicinanza.
  function avviaLottaOsservatorioSingola(id) {
    if (scena) return scena._avviaLottaOsservatorioSingolaDaId(id);
  }

  return {
    inizializza, bloccaMovimento, sbloccaMovimento, interagisciVicino,
    posizioneGiocatore, distanzaMetri, impostaVelocita,
    teleporta, vaiAMappa, rimuoviMarkerOggetto, debugStato, debugCaricaMappa,
    aggiornaSegreti: () => { if (scena && scena._aggiornaSegreti && !bloccato) scena._aggiornaSegreti(); },
    debugNpcAttivi, debugCondizione, debugChiamaMetodo, debugImpostaPosTile, debugCollisione, debugValoreTile, debugSpawnList,
    temaBattaglia, mappaConsenteVolo, mappaAttuale, aggiornaVeloTempo,
    aggiornaVeloMeteo, contestoMeteo, aggiornaFollowerSpecie,
    debugCutscene, giocaCutscene: debugCutscene, debugIncontri, avviaSfidaPorchettari, avviaSfidaParentiRocco, avviaLatiosLatiasScena,
    avviaEpilogoBasoCotralRocca, avviaLottaOsservatorioSingola,
    posizioneAttualeSalvabile, stackAttualeSalvabile, ripristinaStack,
    apriMenuNativo, apriBoxNativo, apriMarketNativo, apriSelezioneSquadraPalestra, chiudiMenuNativo, tornaAMenuNativo, menuNativoAttivo,
    emitTastoSceneNative, fadeOutIn, rigeneraNpcMappa, attivaBiciDaSelect,
  };

})();
