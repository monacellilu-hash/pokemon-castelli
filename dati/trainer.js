/* dati/trainer.js — Dati allenatori dalle mappe Tiled
   Ogni chiave = id dell'oggetto nel layer "eventi" del .tmj
   I dati sono presi dal codice reale (ALLENATORI in data.js).
   TMJ id → codice reale (gli 8 allenatori del Path 1, divisi su Percorso 1 e Percorso 1b):
     trainer path 1_0  → all-tusc-1 (Gino)     [Percorso 1]
     trainer path 1_1  → all-tusc-2 (Lia)      [Percorso 1]
     trainer path 1_2  → all-tusc-3 (Memmo)    [Percorso 1]
     trainer path 1_4  → all-tusc-4 (Dario)    [Percorso 1b]
     trainer path 1b_5 → all-tusc-5 (Adelmo)   [Percorso 1b]
     trainer path 1b_6 → all-tusc-6 (Mimosa)   [Percorso 1b, pattuglia NS]
     trainer path 1b_7 → all-tusc-7 (Furio)    [Percorso 1b]
     trainer path 1b_8 → all-tusc-8 (Calogero) [Percorso 1b]
*/

const DATI_TRAINER = {

  /* ── Monte Porzio Catone (avvicinamento all'Osservatorio) ── */
  'trainer monteporzio 1': {
    sprite: 'trainer_HIKER',
    ritratto: 'HIKER',
    vista: 3,
    classe: 'Escursionista',
    nome: 'Learco',
    squadra: [
      { id: 74, livello: 32 },
      { id: 95, livello: 33 },
    ],
    dialogo_prima: 'Sali fin qui per la vista o per una lotta? Bene, offro entrambe!',
    dialogo_dopo: 'La roccia regge, la mia squadra un po\' meno...',
    premio: 780,
  },
  // Osservatorio esterno (mappa ampliata da Luca, sess. 17 set 2026): 2 nuovi
  // escursionisti, livello coerente con l'area (poco sopra il cap P4, 34).
  'trainer_osservatorio_1': {
    sprite: 'trainer_HIKER',
    ritratto: 'HIKER',
    vista: 4,
    classe: 'Escursionista',
    nome: 'Bruno',
    squadra: [
      { id: 111, livello: 40 },
      { id: 74, livello: 39 },
      { id: 27, livello: 42 },
    ],
    dialogo_prima: 'Quassù il vento è tagliente, ma i miei Pokémon di roccia non se ne accorgono nemmeno!',
    dialogo_dopo: 'Nemmeno la roccia più dura regge sempre...',
    premio: 930,
  },
  'trainer_osservatorio_2': {
    sprite: 'trainer_HIKER',
    ritratto: 'HIKER',
    vista: 4,
    classe: 'Escursionista',
    nome: 'Italo',
    squadra: [
      { id: 95, livello: 40 },
      { id: 328, livello: 43 },
    ],
    dialogo_prima: 'Ti sei spinto fin quassù? Rispetto. Vediamo se hai anche la squadra giusta.',
    dialogo_dopo: 'Ok, ok, hai vinto. La vista da qui resta comunque la mia rivincita.',
    premio: 960,
  },

  'trainer monteporzio 2': {
    sprite: 'trainer_POKEMONRANGER_F',
    ritratto: 'POKEMONRANGER_F',
    vista: 7,
    classe: 'Astrofila',
    nome: 'Selene',
    squadra: [
      { id: 100, livello: 32 },
      { id: 25, livello: 34 },
    ],
    dialogo_prima: 'Studio i fulmini per l\'Osservatorio. Vediamo se i tuoi Pokémon reggono la scossa!',
    dialogo_dopo: 'Dati aggiornati: la tua squadra è più carica della mia.',
    premio: 810,
  },

  'trainer path 1_0': {
    sprite: 'trainer_YOUNGSTER',
    ritratto: 'YOUNGSTER',
    vista: 4,
    classe: 'Pivello',
    nome: 'Gino',
    squadra: [
      { id: 19, livello: 5 },
      { id: 16, livello: 5 },
    ],
    dialogo_prima: 'Ao! Primo giorno da allenatore pure per te? Vediamo chi ha studiato meglio!',
    dialogo_dopo: 'E vabbè, tanto stavo a giocà.',
    premio: 300,
  },

  'trainer path 1_1': {
    sprite: 'trainer_POKEMONRANGER_F',
    ritratto: 'POKEMONRANGER_F',
    vista: 7,
    classe: 'Esploratrice',
    nome: 'Lia',
    squadra: [
      { id: 161, livello: 6 },
      { id: 16, livello: 6 },
      { id: 19, livello: 7 },
    ],
    dialogo_prima: 'Sto mappando la Via Tuscolana coi miei Pokémon. Tu mi sembri un buon ostacolo da studiare!',
    dialogo_dopo: 'Dati raccolti: sei più forte di me.',
    premio: 360,
  },

  'trainer path 1_2': {
    sprite: 'trainer_YOUNGSTER',
    ritratto: 'YOUNGSTER',
    vista: 7,
    classe: 'Scolaretto',
    nome: 'Memmo',
    squadra: [
      { id: 261, livello: 5 },
      { id: 263, livello: 6 },
    ],
    dialogo_prima: 'Oggi la maestra non c\'è! Lotto con te invece de fa\' i compiti!',
    dialogo_dopo: 'Uffa, e mo\' che je dico a casa?',
    premio: 360,
  },

  /* ── Percorso 1b — gli altri 5 allenatori del Path 1 ── */

  'trainer path 1_4': {
    sprite: 'trainer_BIKER',
    ritratto: 'BIKER',
    vista: 7,
    classe: 'Ciclista',
    nome: 'Dario',
    squadra: [
      { id: 16, livello: 6 },
      { id: 161, livello: 7 },
      { id: 19, livello: 7 },
    ],
    dialogo_prima: 'Scendo dalla Tuscolana a tutta velocità! Tieni il passo, se ci riesci!',
    dialogo_dopo: 'Frenata d\'emergenza. Hai vinto tu.',
    premio: 420,
  },

  'trainer path 1b_5': {
    sprite: 'trainer_SAILOR',
    ritratto: 'SAILOR',
    vista: 7,
    classe: 'Corriere',
    nome: 'Adelmo',
    squadra: [
      { id: 19, livello: 4 },
      { id: 161, livello: 5 },
    ],
    dialogo_prima: 'Faccio consegne sulla Tuscolana da anni. E ogni tanto sfido chi trovo!',
    dialogo_dopo: 'Consegna persa.',
    premio: 340,
  },

  'trainer path 1b_6': {
    sprite: 'trainer_LASS',
    ritratto: 'LASS',
    vista: 7,
    classe: 'Bambina',
    nome: 'Mimosa',
    squadra: [
      { id: 163, livello: 4 },
      { id: 16, livello: 5 },
    ],
    dialogo_prima: 'Mio fratello dice che non vinco mai. Oggi gli dimostro che sbaglia!',
    dialogo_dopo: 'Mannaggia. Lui aveva ragione.',
    premio: 280,
  },

  'trainer path 1b_7': {
    sprite: 'trainer_CAMPER',
    ritratto: 'CAMPER',
    vista: 7,
    classe: 'Jogger',
    nome: 'Furio',
    squadra: [
      { id: 263, livello: 5 },
      { id: 16, livello: 6 },
    ],
    dialogo_prima: 'Faccio jogging sulla Tuscolana ogni mattina. Anche lottare fa parte della routine!',
    dialogo_dopo: 'Crampi.',
    premio: 360,
  },

  /* ── Percorso 1b: nuovi allenatori della tasca delle MT e del giardino segreto ── */
  'trainer path 1b_9': {
    sprite: 'trainer_HIKER',
    ritratto: 'HIKER',
    vista: 5,
    classe: 'Escursionista',
    nome: 'Ottavio',
    squadra: [
      { id: 74, livello: 7 },
      { id: 27, livello: 9 },
    ],
    dialogo_prima: 'Hai spaccato le rocce per arrivare fin qui? Allora sei tosto. Vediamo quanto!',
    dialogo_dopo: 'Le rocce le spacchi meglio dei miei Pokémon.',
    premio: 440,
  },

  'trainer path 1b_10': {
    sprite: 'trainer_CAMPER',
    ritratto: 'CAMPER',
    vista: 4,
    classe: 'Campeggiatore',
    nome: 'Renzo',
    squadra: [
      { id: 41, livello: 7 },
      { id: 263, livello: 9 },
    ],
    dialogo_prima: 'Questo angolo era il mio segreto! Se lo vuoi, passa da me.',
    dialogo_dopo: 'Va bene, ti lascio le MT. Non dirlo a nessuno.',
    premio: 400,
  },

  'trainer path 1b_11': {
    sprite: 'trainer_LASS',
    ritratto: 'LASS',
    vista: 4,
    classe: 'Ragazza',
    nome: 'Pierina',
    squadra: [
      { id: 43, livello: 6 },
      { id: 69, livello: 7 },
    ],
    dialogo_prima: 'Curo questo giardino da sola. Niente calpestare le aiuole, eh!',
    dialogo_dopo: 'Almeno hai calpestato con rispetto.',
    premio: 360,
  },

  'trainer path 1_5': {
    sprite: 'trainer_HIKER',
    ritratto: 'HIKER',
    vista: 5,
    classe: 'Escursionista',
    nome: 'Gustavo',
    squadra: [
      { id: 74, livello: 6 },
      { id: 27, livello: 6 },
    ],
    dialogo_prima: 'Questo sentiero lo conosco a memoria. Tu no, vero?',
    dialogo_dopo: 'Ok, ok. Il sentiero è tuo.',
    premio: 340,
  },

  'trainer path 1_6': {
    sprite: 'trainer_LASS',
    ritratto: 'LASS',
    vista: 5,
    classe: 'Ragazza',
    nome: 'Marisa',
    squadra: [
      { id: 43, livello: 5 },
      { id: 16, livello: 6 },
    ],
    dialogo_prima: 'Passeggio qui tutte le mattine. Una lotta prima di colazione!',
    dialogo_dopo: 'Mi hai levato pure l\'appetito.',
    premio: 320,
  },

  'trainer path 1_7': {
    sprite: 'trainer_CAMPER',
    ritratto: 'CAMPER',
    vista: 5,
    classe: 'Campeggiatore',
    nome: 'Fabrizio',
    squadra: [
      { id: 41, livello: 6 },
      { id: 19, livello: 6 },
      { id: 21, livello: 7 },
    ],
    dialogo_prima: 'Ho piantato la tenda proprio qui. Ti sfido!',
    dialogo_dopo: 'La tenda l\'ho piantata male, la lotta pure.',
    premio: 380,
  },

  'trainer path 1b_12': {
    sprite: 'trainer_HIKER',
    ritratto: 'HIKER',
    vista: 5,
    classe: 'Escursionista',
    nome: 'Tullio',
    squadra: [
      { id: 95, livello: 7 },
      { id: 74, livello: 7 },
    ],
    dialogo_prima: 'Sul giro ad anello non si passa senza lottare!',
    dialogo_dopo: 'Giro finito. Per me.',
    premio: 400,
  },

  'trainer path 1b_13': {
    sprite: 'trainer_CAMPER',
    ritratto: 'CAMPER',
    vista: 5,
    classe: 'Campeggiatore',
    nome: 'Ivano',
    squadra: [
      { id: 46, livello: 7 },
      { id: 41, livello: 7 },
    ],
    dialogo_prima: 'Dal molo vedo tutto: anche te che arrivi!',
    dialogo_dopo: 'Non l\'avevo previsto.',
    premio: 400,
  },

  'trainer path 1b_8': {
    sprite: 'trainer_TAMER',
    ritratto: 'TAMER',
    vista: 7,
    classe: 'Giostraio',
    nome: 'Calogero',
    squadra: [
      { id: 261, livello: 6 },
      { id: 19, livello: 7 },
      { id: 163, livello: 7 },
    ],
    dialogo_prima: 'Giro il mondo con i miei Pokémon. La Tuscolana è solo tappa!',
    dialogo_dopo: 'Il mondo gira anche per me.',
    premio: 400,
  },

  /* ── PALESTRA DI FRASCATI (tipo Erba, 1ª città — squadre da PALESTRE['frascati']) ──
     3 gregari + Capopalestra Donnie. Il leader assegna la Medaglia Vigna
     (campo palestraId, gestito in map.js → vinciPalestraTiled). */

  'gregario 1 palestra frascati': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 12,
    classe: 'Vendemmiatore', nome: 'Aldo',
    squadra: [{ id: 43, livello: 10 }, { id: 69, livello: 11 }],
    dialogo_prima: 'Tra questi filari ho allenato i miei Pokémon Erba fin da quando erano semini!',
    dialogo_dopo: 'Annata storta per me.',
    premio: 200,
  },

  'gregario 2 palestra frascati': {
    sprite: 'trainer_AROMALADY', ritratto: 'AROMALADY', vista: 15,
    classe: 'Botanica', nome: 'Fiamma',
    squadra: [{ id: 187, livello: 12 }, { id: 285, livello: 14 }],
    dialogo_prima: 'Studio le piante di Villa Torlonia da anni: i miei Pokémon assorbono la luce come le vigne!',
    dialogo_dopo: 'Ci vuole ancora un po\' di sole.',
    premio: 240,
  },

  'gregario 3 palestra frascati': {
    sprite: 'trainer_POKEMONBREEDER', ritratto: 'POKEMONBREEDER', vista: 15,
    classe: 'Orticoltrice', nome: 'Bruna',
    squadra: [{ id: 44, livello: 14 }, { id: 69, livello: 15 }],
    dialogo_prima: 'Servo la palestra di Donnie da tre stagioni. Il Capopalestra ha radici profonde!',
    dialogo_dopo: 'La mia vigna ha bisogno di cure.',
    premio: 280,
  },

  'gym_leader_palestra frascati': {
    sprite: 'Primapalestra_capopalestra', ritratto: 'LEADER_Erika', vista: 0,
    classe: 'Capopalestra', nome: 'Donnie',
    pokemonFianco: true,   // il Pokémon più forte (l'asso, ultimo della squadra) fisso al fianco
    // Sess. 1 ott 2026: squadra portata a 6 (prima 4, troppo facile per
    // essere la prima palestra) + scorta di cura (richiesta di Luca).
    // Squadra aggiornata da Luca (10 ott 2026, docs/SQUADRE-CAPIPALESTRA.md).
    // Mosse fissate a mano da Luca (20 ott 2026, docs-nogithub/SQUADRE-CAPIPALESTRA.md).
    squadra: [
      { id: 69,  livello: 10,  mosse: ['vine-whip', 'growth'] },   // Bellsprout
      { id: 114, livello: 11, mosse: ['constrict', 'ingrain', 'sleep-powder', 'absorb'] },  // Tangela
      { id: 271, livello: 12, mosse: ['astonish', 'growl', 'absorb'] },  // Lombre
      { id: 2,   livello: 14, mosse: ['tackle', 'growl', 'leech-seed', 'leaf-blade'] },  // Ivysaur
      { id: 44,  livello: 15, mosse: ['absorb', 'poison-powder', 'razor-leaf'] },  // Gloom
      { id: 253, livello: 16, mosse: ['razor-leaf', 'growth', 'mega-drain', 'quick-attack'] },  // Grovyle (l'asso)
    ],
    oggettiCura: [{ chiave: 'pozione', quantita: 3 }],
    dialogo_prima: 'Sono Donnie, Capopalestra di Frascati. Cresciuto tra le pesche e le vigne di mio padre, ho allenato questi Pokémon Erba con le mie mani — e qualche erba l\'ho pure assaggiata. Odio solo una cosa quanto le gelate tardive: il Team GdF. Vediamo se reggi il confronto!',
    // Sess. 13 ott 2026 (richiesta esplicita di Luca): seconda frase aggiunta
    // DOPO la medaglia, stessa riga (dialogo_dopo è unico, ripetuto identico
    // ogni volta che riparli a Donnie) — annuncia l'apertura di Villa
    // Torlonia (gate NPC a medaglia:frascati, vedi dati/npc.js).
    dialogo_dopo: 'Che lotta! Hai la stoffa di un vino d\'annata. La Medaglia Vigna è tua, te la sei meritata! Ora ti permetto di allenarti anche a Villa Torlonia: lì troverai Pokémon forti contro di me.',
    premio: 1400,
    palestraId: 'frascati',   // → assegna la Medaglia Vigna e alza il level cap
  },

  /* ── PALESTRA DI GROTTAFERRATA (tipo Psico, 2ª città — Abbazia di San Nilo) ──
     4 gregari + Capopalestra Igino. Squadre/dialoghi da PALESTRE['grottaferrata'].
     Il leader assegna la Medaglia Icona e alza il level cap a 21. */

  'gregario 1 palestra grottaferrata': {
    sprite: 'trainer_CHANNELER', ritratto: 'CHANNELER', vista: 8,
    classe: 'Suora', nome: 'Suor Mattea',
    squadra: [{ id: 177, livello: 17 }, { id: 96, livello: 18 }],
    dialogo_prima: 'La pace della mente non è debolezza. È la forza che non si vede. Ora dimostramelo!',
    dialogo_dopo: 'La tua determinazione è forte. Medita su questo.',
    premio: 300,
  },

  'gregario 2 palestra grottaferrata': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 8,
    classe: 'Studioso', nome: 'Renato',
    squadra: [{ id: 63, livello: 19 }, { id: 177, livello: 19 }],
    dialogo_prima: 'Analizzo le strategie di battaglia come i testi antichi. La tua è già esposta!',
    dialogo_dopo: 'Ho sottovalutato le variabili.',
    premio: 340,
  },

  'gregario 3 palestra grottaferrata': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 8,
    classe: 'Meditante', nome: 'Chiara',
    squadra: [{ id: 325, livello: 19 }, { id: 280, livello: 20 }],
    dialogo_prima: 'Nei miei Pokémon riverso ogni ora di meditazione. Sentirai il peso della mente!',
    dialogo_dopo: 'Devo approfondire la mia pratica.',
    premio: 360,
  },

  'gregario 4 palestra grottaferrata': {
    sprite: 'trainer_PSYCHIC_M', ritratto: 'PSYCHIC_M', vista: 8,
    classe: 'Allievo', nome: 'Dario',
    squadra: [{ id: 64, livello: 20 }, { id: 325, livello: 21 }],
    dialogo_prima: 'Sono l\'allievo avanzato di Igino. Prima di parlare col maestro, rispondi a me!',
    dialogo_dopo: 'Il maestro avrà da ridire.',
    premio: 400,
  },

  'gym_leader_palestra grottaferrata': {
    sprite: 'Igino_Grottaferrata', ritratto: 'LEADER_Sabrina', vista: 0,
    classe: 'Capopalestra', nome: 'Igino',
    pokemonFianco: true,   // il Pokémon più forte (l'asso, ultimo della squadra) fisso al fianco
    // Squadra aggiornata da Luca (10 ott 2026, docs/SQUADRE-CAPIPALESTRA.md).
    squadra: [
      { id: 36,  livello: 18, mosse: ['double-slap', 'sing', 'minimize', 'protect'] },  // Clefable
      { id: 177, livello: 19, mosse: ['leer', 'peck', 'night-shade'] },  // Natu
      { id: 326, livello: 20, mosse: ['splash', 'psywave', 'odor-sleuth', 'psybeam'] },  // Grumpig
      { id: 64,  livello: 21, mosse: ['teleport', 'kinesis', 'confusion', 'disable'] },  // Kadabra
      { id: 97,  livello: 22, mosse: ['pound', 'hypnosis', 'disable', 'confusion'] },  // Hypno
      { id: 196, livello: 23, mosse: ['tail-whip', 'helping-hand', 'sand-attack', 'confusion'] },  // Espeon (l'asso)
    ],
    oggettiCura: [{ chiave: 'pozione', quantita: 2 }, { chiave: 'superpozione', quantita: 1 }],
    dialogo_prima: 'Benvenuto all\'Abbazia di San Nilo, pellegrino. Sono Igino: tra questi chiostri millenari ho imparato che la vera forza nasce dalla quiete della mente. I miei Pokémon Psico e io meditiamo insieme ogni alba. Mostrami la disciplina del tuo spirito!',
    dialogo_dopo: 'La tua mente è limpida come l\'acqua della Marana. La Medaglia Icona è tua.',
    premio: 2100,
    palestraId: 'grottaferrata',   // → assegna la Medaglia Icona e alza il level cap a 21
  },

  /* ── PALESTRA DI MARINO (tipo Acqua, 3ª città — Fontana dei Quattro Mori) ──
     5 gregari + Capopalestra Matilde. Squadre/dialoghi da PALESTRE['marino'] (data.js).
     Il leader assegna la Medaglia Fontana e alza il level cap a 28. */

  'gregario 1 palestra marino': {
    sprite: 'trainer_FISHERMAN', ritratto: 'FISHERMAN', vista: 7,
    classe: 'Pescatore', nome: 'Lello',
    squadra: [{ id: 60, livello: 24 }, { id: 118, livello: 25 }],
    dialogo_prima: 'Pesco da trent\'anni nel lago. I miei Pokémon Acqua sanno come si combatte in acqua alta!',
    dialogo_dopo: 'Stavolta il pesce grosso sei tu.',
    premio: 400,
  },

  'gregario 2 palestra marino': {
    sprite: 'trainer_SWIMMER_F', ritratto: 'SWIMMER_F', vista: 7,
    classe: 'Nuotatrice', nome: 'Giada',
    squadra: [{ id: 72, livello: 25 }, { id: 183, livello: 26 }],
    dialogo_prima: 'Nuoto nel Lago Albano ogni mattina. I miei Pokémon Acqua hanno resistenza da vendere!',
    dialogo_dopo: 'Corrente troppo forte, stavolta.',
    premio: 420,
  },

  'gregario 3 palestra marino': {
    sprite: 'trainer_SWIMMER_M', ritratto: 'SWIMMER_M', vista: 7,
    classe: 'Bagnino', nome: 'Marco',
    squadra: [{ id: 60, livello: 26 }, { id: 54, livello: 27 }],
    dialogo_prima: 'Salvo i bagnanti dal mare. Salverò pure me da questa sconfitta!',
    dialogo_dopo: 'SOS: ho bisogno di aiuto.',
    premio: 440,
  },

  'gregario 4 palestra marino': {
    sprite: 'trainer_SWIMMER2_M', ritratto: 'SWIMMER2_M', vista: 7,
    classe: 'Sommozzatore', nome: 'Enzo',
    squadra: [{ id: 86, livello: 27 }, { id: 116, livello: 28 }],
    dialogo_prima: 'Ho esplorato il fondo del lago. Laggiù ci sono cose che non si possono dire. E Pokémon fortissimi!',
    dialogo_dopo: 'Risalgo a fare pratica.',
    premio: 460,
  },

  'gregario 5 palestra marino': {
    sprite: 'trainer_SAILOR', ritratto: 'SAILOR', vista: 7,
    classe: 'Velista', nome: 'Corrado',
    squadra: [{ id: 279, livello: 27 }, { id: 183, livello: 28 }],
    dialogo_prima: 'Vado a vela sul lago da vent\'anni. Il vento è con me, oggi!',
    dialogo_dopo: 'Vento contrario.',
    premio: 480,
  },

  /* ── PALESTRA DI MONTE PORZIO CATONE (tipo Elettro, 4ª città — cap 34) ──
     6 gregari + Capopalestra Biretta. Squadre/dialoghi da PALESTRE['monte-porzio']
     (js/data.js). Il leader assegna la Medaglia Stella e alza il level cap a 34. */

  'gregario 1 palestra monteporzio': {
    sprite: 'trainer_ENGINEER', ritratto: 'ENGINEER', vista: 7,
    classe: 'Tecnico', nome: 'Fausto',
    squadra: [{ id: 81, livello: 30 }, { id: 100, livello: 31 }],
    dialogo_prima: 'Mantengo i telescopi dell\'osservatorio. I miei Pokémon Elettro alimentano tutto!',
    dialogo_dopo: 'Cortocircuito.',
    premio: 500,
  },
  'gregario 2 palestra monteporzio': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 7,
    classe: 'Astrofila', nome: 'Dora',
    squadra: [{ id: 25, livello: 31 }, { id: 170, livello: 32 }],
    dialogo_prima: 'Studio le stelle dall\'osservatorio. L\'elettricità dei miei Pokémon accende i sogni!',
    dialogo_dopo: 'La mia stella ha perso luminosità.',
    premio: 520,
  },
  'gregario 3 palestra monteporzio': {
    sprite: 'trainer_PROFESSOR', ritratto: 'PROFESSOR', vista: 7,
    classe: 'Meteorologo', nome: 'Ivano',
    squadra: [{ id: 311, livello: 32 }, { id: 312, livello: 34 }],
    dialogo_prima: 'Prevedo i temporali. Oggi prevedo anche la tua sconfitta!',
    dialogo_dopo: 'Previsione errata.',
    premio: 540,
  },
  'gregario 4 palestra monteporzio': {
    sprite: 'trainer_SCIENTIST', ritratto: 'SCIENTIST', vista: 7,
    classe: 'Fisico', nome: 'Aurelio',
    squadra: [{ id: 82, livello: 34 }, { id: 101, livello: 35 }],
    dialogo_prima: 'La fisica quantistica dice che hai il 30% di probabilità di vincere. Oggi.',
    dialogo_dopo: 'Il 30% ha vinto. Interessante.',
    premio: 560,
  },
  'gregario 5 palestra monteporzio': {
    sprite: 'trainer_ENGINEER', ritratto: 'ENGINEER', vista: 7,
    classe: 'Ingegnere', nome: 'Livio',
    squadra: [{ id: 100, livello: 34 }, { id: 180, livello: 35 }],
    dialogo_prima: 'Ho progettato il sistema elettrico di questo osservatorio. E la mia squadra!',
    dialogo_dopo: 'Sistema in sovraccarico.',
    premio: 560,
  },
  'gregario 6 palestra monteporzio': {
    sprite: 'trainer_SCIENTIST', ritratto: 'SCIENTIST', vista: 7,
    classe: 'Ricercatore', nome: 'Nadir',
    squadra: [{ id: 309, livello: 35 }, { id: 82, livello: 36 }],
    dialogo_prima: 'Sono il ricercatore capo di questo osservatorio. Superare me non è dato a tutti!',
    dialogo_dopo: 'Devo riscrivere i dati.',
    premio: 580,
  },
  'gym_leader_palestra monteporzio': {
    sprite: 'Er_biretta_Capopalestra', ritratto: 'LEADER_Surge', vista: 0,
    classe: 'Capopalestra', nome: 'Biretta',
    pokemonFianco: true,   // il Pokémon più forte (l'asso, ultimo della squadra) fisso al fianco
    // Squadra aggiornata da Luca (10 ott 2026, docs/SQUADRE-CAPIPALESTRA.md).
    squadra: [
      { id: 125, livello: 32, mosse: ['quick-attack', 'thunder-punch', 'light-screen', 'swift'] },  // Electabuzz
      { id: 26,  livello: 34, mosse: ['tail-whip', 'thunder-shock', 'thunderbolt', 'quick-attack'] },  // Raichu
      { id: 101, livello: 35, mosse: ['screech', 'spark', 'self-destruct'] },  // Electrode
      { id: 135, livello: 35, mosse: ['sand-attack', 'thunder-shock', 'thunderbolt', 'double-kick'] },  // Jolteon
      { id: 310, livello: 36, mosse: ['quick-attack', 'spark'] },  // Manectric
      { id: 181, livello: 37, mosse: ['earthquake', 'thunder-wave', 'thunderbolt', 'thunder-punch'] },  // Ampharos (l'asso)
    ],
    oggettiCura: [{ chiave: 'superpozione', quantita: 2 }, { chiave: 'iperpozione', quantita: 1 }],
    dialogo_prima: 'Ciao! Sono Biretta, astronoma dell\'Osservatorio di Monte Porzio. Ogni notte studio le stelle… e i miei Pokémon Elettro generano l\'energia dei telescopi! Preparati: la mia squadra colpisce alla velocità della luce!',
    dialogo_dopo: 'Brilli più di una supernova! La Medaglia Stella è tua: portala in alto!',
    premio: 3400,
    palestraId: 'monte-porzio',   // → assegna la Medaglia Stella e alza il level cap a 34
  },

  /* ── PERCORSO 4 (Marino → Monte Porzio/Castel Gandolfo) ──
     2 allenatori sulla salita, piazzati al centro della mappa: l'utente li sposterà
     una volta rifinito il tracciato. */
  'all-p4-1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 6,
    classe: 'Escursionista', nome: 'Dario',
    squadra: [{ id: 74, livello: 30 }, { id: 66, livello: 31 }],
    dialogo_prima: 'Questa salita verso Monte Porzio taglia le gambe! I miei Pokémon Roccia e Lotta invece la adorano.',
    dialogo_dopo: 'Uff… mi tocca sedermi un attimo.',
    premio: 320,
  },
  'all-p4-2': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 6,
    classe: 'Ciclista', nome: 'Nello',
    squadra: [{ id: 19, livello: 34 }, { id: 84, livello: 35 }],
    dialogo_prima: 'Faccio questa strada in bici tutti i giorni. Occhio, che i miei Pokémon sono più veloci di te!',
    dialogo_dopo: 'Mi hai staccato in salita, complimenti.',
    premio: 300,
  },

  /* ── PERCORSO 5 (Castel Gandolfo → radura Forza → Rocca di Papa, via
     Spaccaroccia) — 6 oggetti "trainer_1".."trainer_6" già piazzati da Luca
     in Percorso_5.tmj ma SENZA proprietà "id": l'engine ripiegava sul nome
     Tiled dell'oggetto ("trainer_1" ecc.), che però collideva con gli
     OMONIMI oggetti di via_dei_laghi.tmj — causa reale del "non mi parlano,
     non mi vedono" (10 ott 2026): senza una voce DATI_TRAINER corrispondente
     (nessuna delle due mappe ne aveva una scritta per quel nome), il motore
     semplicemente non trovava alcun allenatore. Risolto aggiungendo id
     univoci "percorso5_trainer_N" ai 6 oggetti Tiled + le voci qui sotto.
     Livelli: raggiungibili da Castel Gandolfo (trainer_1/3/4/6, sentiero
     principale) → tra 3ª e 4ª palestra (Marino cap 28 / Monte Porzio cap
     34). Dentro la radura Forza, oltre il masso (trainer_2, "in fondo alla
     radura, vicino oggetto") e nell'acqua (trainer_5, "nuotatore" — serve
     Surf, sbloccato solo con/dopo la 5ª palestra) → tra 5ª e 6ª palestra
     (Rocca di Papa cap 40 / Albano cap 46). ── */
  'percorso5_trainer_1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Tullio',
    squadra: [{ id: 66, livello: 31 }, { id: 74, livello: 32 }],
    dialogo_prima: 'Fermo lì! Questa radura la guardo io, e nessuno passa senza una lotta.',
    dialogo_dopo: 'Vabbè, passa pure... ma stavolta sei stato fortunato.',
    premio: 300,
  },
  'percorso5_trainer_2': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Scalatore', nome: 'Erminio',
    squadra: [{ id: 304, livello: 46 }, { id: 246, livello: 47 }, { id: 74, livello: 48 }],
    dialogo_prima: 'Sei arrivato fin qui in fondo alla radura? Allora te la sei meritata, questa lotta tosta.',
    dialogo_dopo: 'Accidenti, i miei Pokémon di roccia non bastano mai...',
    premio: 880,
  },
  'percorso5_trainer_3': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Rodolfo',
    squadra: [{ id: 231, livello: 32 }, { id: 216, livello: 34 }],
    dialogo_prima: 'Sto ponte lo attraverso tutti i giorni. Famo du\' lotte pe\' scaldacce?',
    dialogo_dopo: 'Mo\' me ritiro a vede\' l\'acqua scorre\' sotto \'r ponte.',
    premio: 310,
  },
  'percorso5_trainer_4': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Celestino',
    squadra: [{ id: 66, livello: 34 }, { id: 17, livello: 35 }],
    dialogo_prima: 'Sei arrivato fin quassù? Bella salita, eh! Ma mo\' tocca sudà pure in lotta.',
    dialogo_dopo: 'Che fatica... sia la salita che \'sta sconfitta.',
    premio: 320,
  },
  'percorso5_trainer_5': {
    sprite: 'trainer_SWIMMER_M', ritratto: 'SWIMMER_M', vista: 4,
    classe: 'Nuotatore', nome: 'Valerio',
    squadra: [{ id: 341, livello: 46 }, { id: 341, livello: 48 }],
    dialogo_prima: 'Nell\'acqua nessuno mi batte! Fatti sotto, se hai il coraggio di nuotare fin qui.',
    dialogo_dopo: 'Bella lotta, complimenti! Stavolta la corrente era contro di me.',
    premio: 440,
  },
  'percorso5_trainer_6': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 5,
    classe: 'Campeggiatore', nome: 'Osvaldo',
    squadra: [{ id: 216, livello: 31 }, { id: 231, livello: 32 }],
    dialogo_prima: 'Campeggio qui da giorni, e mi sono allenato un bel po\'. Vediamo come te la cavi!',
    dialogo_dopo: 'Mo\' me rimetto a smontà la tenda, tranquillo.',
    premio: 300,
  },

  /* ── LAGO DI ALBANO — spiaggia (6 allenatori, sprite da spiaggia) ──
     Piazzati al centro della mappa: l'utente li sposterà lungo la riva. */
  // Il nipote di Nonna Assunta (dentro casa_sul_lago): la custodisce, va
  // battuto prima che lei dia la MN Surf (DONATORI_MN 'mn-surf',
  // trainerRichiesto, vedi js/data.js) - richiesta di Luca, 2 ott 2026.
  'npc_casa_sul_lago_1': {
    sprite: 'trainer_FISHERMAN', ritratto: 'FISHERMAN', vista: 5,
    classe: 'Pescatore', nome: 'Gildo',
    squadra: [{ id: 55, livello: 38 }, { id: 195, livello: 39 }],
    dialogo_prima: 'Mia nonna non la disturbi finché non dimostri di saperci fare coi Pokémon!',
    dialogo_dopo: 'Vabbè, dai. Vai pure da nonna, te la sei guadagnata.',
    premio: 660,
  },
  'all-lago-1': {
    sprite: 'trainer_FISHERMAN', ritratto: 'FISHERMAN', vista: 6,
    classe: 'Pescatore', nome: 'Nino',
    squadra: [{ id: 60, livello: 41 }, { id: 129, livello: 42 }],
    dialogo_prima: 'Il Lago Albano è pieno di sorprese. Anche i miei Pokémon lo sono!',
    dialogo_dopo: 'Oggi non abbocca niente per me.',
    premio: 340,
  },
  'all-lago-2': {
    sprite: 'trainer_SWIMMER_F', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Nuotatrice', nome: 'Wanda',
    squadra: [{ id: 118, livello: 42 }, { id: 194, livello: 43 }],
    dialogo_prima: 'Nuoto in questo lago da quando ero piccola. Vediamo se resisti alla mia squadra!',
    dialogo_dopo: 'Che tuffo, mi hai steso.',
    premio: 350,
  },
  'all-lago-3': {
    sprite: 'trainer_SWIMMER_M', ritratto: 'SWIMMER_M', vista: 6,
    classe: 'Nuotatore', nome: 'Renzo',
    squadra: [{ id: 72, livello: 43 }, { id: 183, livello: 45 }],
    dialogo_prima: 'Acqua fresca e Pokémon Acqua: la combinazione perfetta!',
    dialogo_dopo: 'Mi hai trascinato a fondo.',
    premio: 350,
  },
  'all-lago-4': {
    sprite: 'trainer_SWIMMER2_F', ritratto: 'SWIMMER2_F', vista: 6,
    classe: 'Nuotatrice', nome: 'Ilaria',
    squadra: [{ id: 79, livello: 45 }, { id: 222, livello: 46 }],
    dialogo_prima: 'Il fondale del lago nasconde più cose di quanto pensi.',
    dialogo_dopo: 'Affondo, in tutti i sensi.',
    premio: 370,
  },
  'all-lago-5': {
    sprite: 'trainer_SWIMMER2_M', ritratto: 'SWIMMER2_M', vista: 6,
    classe: 'Sommozzatore', nome: 'Beppe',
    squadra: [{ id: 170, livello: 46 }, { id: 223, livello: 47 }],
    dialogo_prima: 'Mi immergo ogni giorno. Ho visto cose che non hai visto tu... e anche Pokémon forti!',
    dialogo_dopo: 'Risalgo per riprendere fiato.',
    premio: 370,
  },
  'all-lago-6': {
    sprite: 'trainer_SAILOR', ritratto: 'SAILOR', vista: 6,
    classe: 'Velista', nome: 'Ottavio',
    squadra: [{ id: 278, livello: 46 }, { id: 73, livello: 47 }],
    dialogo_prima: 'Il vento sul lago è perfetto oggi. Peccato per te!',
    dialogo_dopo: 'Vento a favore tuo, stavolta.',
    premio: 390,
  },

  /* ── TEAM GdF — presidio della Grotta del Vulcano (Atto 6, STORIA_COMPLETA) ──
     Piazzato per ora al centro della piazza di Rocca di Papa (l'utente lo sposterà
     quando costruirà il dungeon vero). Groudon dorme nel nucleo ma non è ancora
     catturabile: sconfiggere questo grunt non lo sblocca, serve il flag
     `gdf_sconfitto` (Atto 7, Pietra Rossa/Blu dall'Abbazia post-Lega) — vedi
     l'NPC-gate `gdf_gate_grotta_vulcano` in dati/npc.js. */
  'gdf_grunt_grotta_vulcano_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 74 }, { id: 110, livello: 74 }],
    dialogo_prima: 'Nessuno entra nella Grotta del Vulcano. Il Comandante ha i suoi piani per quello che dorme là dentro.',
    dialogo_dopo: 'Bah... di\' pure in giro quello che hai visto, tanto non cambia niente.',
    premio: 1700,
  },

  /* ── GROTTA DEL VULCANO — interno (grotta_vulcano_1f.tmj), sess. 7 set 2026.
     12 grunt/soldati GdF di presidio nei 4 bracci del dungeon (3 per braccio),
     livelli 50-54 — un po' sotto Via Vittoria (56-58), coerente col fatto che
     si sblocca da Rocca di Papa (cap 40) e non a fine gioco vero. L'ultimo
     (D3) è un "ufficiale" con 3 Pokémon, il più tosto del gruppo. */
  'gdf_grotta_vulcano_1f_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Recluta GdF', nome: 'Nazzareno',
    squadra: [{ id: 28, livello: 77 }, { id: 76, livello: 77 }],
    dialogo_prima: 'Manco morto te lascio passà.',
    dialogo_dopo: 'Ahó, mo\' vado a riferì al Comandante.',
    premio: 1500,
  },
  'gdf_grotta_vulcano_1f_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Recluta GdF', nome: 'Ottaviano',
    squadra: [{ id: 126, livello: 77 }, { id: 323, livello: 77 }],
    dialogo_prima: 'Sta grotta è nostra, statte accorto.',
    dialogo_dopo: 'Mannaggia... nun ce posso crede.',
    premio: 1530,
  },
  'gdf_grotta_vulcano_1f_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Soldato GdF', nome: 'Fiorenzo',
    squadra: [{ id: 34, livello: 77 }, { id: 51, livello: 77 }],
    dialogo_prima: 'Er Comandante sa già che sei entrato. Preparate.',
    dialogo_dopo: 'Bella lotta, però nun cambia gnente.',
    premio: 1530,
  },
  'gdf_grotta_vulcano_1f_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Soldato GdF', nome: 'Publio',
    squadra: [{ id: 105, livello: 77 }, { id: 112, livello: 77 }],
    dialogo_prima: 'Questo braccio della grotta è mio. Nun se passa.',
    dialogo_dopo: 'Vabbè... passa, ma nun te ce abituà.',
    premio: 1530,
  },
  'gdf_grotta_vulcano_1f_5': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Soldato GdF', nome: 'Ermenegildo',
    squadra: [{ id: 262, livello: 77 }, { id: 302, livello: 77 }],
    dialogo_prima: 'Te sei perso, o sei venuto a cercà guai?',
    dialogo_dopo: 'Nell\'ombra se vede tutto, e io c\'ho visto poco bene stavolta.',
    premio: 1560,
  },
  'gdf_grotta_vulcano_1f_6': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Anacleto',
    squadra: [{ id: 208, livello: 77 }, { id: 219, livello: 77 }],
    dialogo_prima: 'Guardie de ferro, giovino. Nun passi de sicuro.',
    dialogo_dopo: 'Er ferro s\'è piegato... complimenti.',
    premio: 1560,
  },
  'gdf_grotta_vulcano_1f_7': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Orazio',
    squadra: [{ id: 38, livello: 77 }, { id: 59, livello: 78 }],
    dialogo_prima: 'Sti Pokémon de fòco ce piaceno più della lava vera.',
    dialogo_dopo: 'Mo\' me sa che devo raffreddamme un attimo.',
    premio: 1600,
  },
  'gdf_grotta_vulcano_1f_8': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Domiziano',
    squadra: [{ id: 344, livello: 77 }, { id: 338, livello: 77 }],
    dialogo_prima: 'Terra e roccia, propio come sta grotta. Provace.',
    dialogo_dopo: 'Nun ce posso fà gnente, sei più forte.',
    premio: 1600,
  },
  'gdf_grotta_vulcano_1f_9': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Erasmo',
    squadra: [{ id: 229, livello: 78 }, { id: 359, livello: 77 }],
    dialogo_prima: 'Qua dentro er buio te magna, statte attento.',
    dialogo_dopo: 'Va bè, oggi hai vinto tu.',
    premio: 1630,
  },
  'gdf_grotta_vulcano_1f_10': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Ufficiale GdF', nome: 'Vitaliano',
    squadra: [{ id: 306, livello: 78 }, { id: 136, livello: 77 }],
    dialogo_prima: 'Sei arrivato fin qua? Mo\' se fa sul serio.',
    dialogo_dopo: 'Nun era mai successo. Er Comandante nun sarà contento.',
    premio: 1700,
  },
  'gdf_grotta_vulcano_1f_11': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Ufficiale GdF', nome: 'Corradino',
    squadra: [{ id: 324, livello: 78 }, { id: 323, livello: 78 }],
    dialogo_prima: 'Semo vicini ar nucleo. Da qui nun se passa senza combatte.',
    dialogo_dopo: 'Mo\' capisco perché er Comandante te vò fermà a tutti i costi.',
    premio: 1700,
  },
  'gdf_grotta_vulcano_1f_12': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 6,
    classe: 'Ufficiale GdF', nome: 'Massimiliano',
    squadra: [{ id: 248, livello: 78 }, { id: 229, livello: 78 }, { id: 219, livello: 77 }],
    dialogo_prima: 'So\' l\'ufficiale più anziano de sta grotta. Chi vò passà, prima deve passà da me.',
    dialogo_dopo: 'Nemmanco io so\' bastato... Vai, ma stacce accorto.',
    premio: 2100,
  },

  /* ── GROTTA DEL VULCANO — 2° piano (grotta_vulcano_2f.tmj, sess. 8 set
     2026): 6 trainer "tostini" (livello un gradino sopra il 1f, 54-58), già
     piazzati sul layer eventi in posizioni provvisorie — Luca li sposta a
     piacere in Tiled, qui restano solo i dati (squadra/dialoghi/premio). */
  'gdf_grotta_vulcano_2f_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Soldato GdF', nome: 'Aureliano',
    squadra: [{ id: 28, livello: 78 }, { id: 219, livello: 78 }],
    dialogo_prima: 'Mo\' te fermo io, statte bono.',
    dialogo_dopo: 'Vabbè, oggi te va bene così.',
    premio: 1750,
  },
  'gdf_grotta_vulcano_2f_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Soldato GdF', nome: 'Ciriaco',
    squadra: [{ id: 51, livello: 78 }, { id: 105, livello: 78 }],
    dialogo_prima: 'Ancora avanti? Sei più tosto de quello che pensavo.',
    dialogo_dopo: 'Mannaggia a mme e a chi m\'ha mannato qua.',
    premio: 1780,
  },
  'gdf_grotta_vulcano_2f_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Bonaventura',
    squadra: [{ id: 302, livello: 78 }, { id: 208, livello: 78 }],
    dialogo_prima: 'Più vai giù, più fa caldo — e più semo tosti noi.',
    dialogo_dopo: 'Bella lotta davero, ma nun te ce abituà.',
    premio: 1800,
  },
  'gdf_grotta_vulcano_2f_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Filiberto',
    squadra: [{ id: 38, livello: 78 }, { id: 323, livello: 79 }],
    dialogo_prima: 'Er Comandante nun deve esse disturbato. Fine der discorso.',
    dialogo_dopo: 'Nun ce posso crede... continua pure, ma stacce accorto.',
    premio: 1830,
  },
  'gdf_grotta_vulcano_2f_5': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Ottone',
    squadra: [{ id: 227, livello: 78 }, { id: 344, livello: 79 }],
    dialogo_prima: 'Da qui in poi è tutta salita, giovino. E nun parlo solo della strada.',
    dialogo_dopo: 'Vabbè, mo\' famme passà er dolore in pace.',
    premio: 1850,
  },
  'gdf_grotta_vulcano_2f_6': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Ufficiale GdF', nome: 'Costantino',
    squadra: [{ id: 359, livello: 79 }, { id: 306, livello: 79 }],
    dialogo_prima: 'Er Comandante sa sempre chi je passa davanti. E mo\' sa pure de te.',
    dialogo_dopo: 'Continua pure... tanto lo sa già che stai arivanno.',
    premio: 1900,
  },

  /* ── GROTTA DEL VULCANO — 3° piano (grotta_vulcano_3f.tmj, sess. 8 set
     2026): 4 grunt "tostini" (Lv54-56, individualmente sfidabili con [A],
     riferimenti "grunt" nel layer eventi) + la catena finale del boss (2
     lotte di fila, vedi dati.prossimaLotta e _avviaLottaTrainer in js/map.js).
     Il quinto "grunt" più vicino al boss (il "luogotenente" visivo) resta un
     NPC decorativo — NON ha una voce trainer propria, la sua identità è
     "presa in prestito" dal primo stadio della catena qui sotto. ── */
  'gdf_grotta_vulcano_3f_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Marcantonio',
    squadra: [{ id: 105, livello: 78 }, { id: 76, livello: 78 }],
    dialogo_prima: 'Quaggiù nemmeno la luce ce prova più a entrà. E manco tu passi.',
    dialogo_dopo: 'Va bene, va bene... nun me guardà così.',
    premio: 1850,
  },
  'gdf_grotta_vulcano_3f_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Veterano GdF', nome: 'Sigismondo',
    squadra: [{ id: 38, livello: 78 }, { id: 323, livello: 78 }],
    dialogo_prima: 'Er nucleo è vicino. Da qui, o me batti o te ne torni indietro.',
    dialogo_dopo: 'Complimenti... nun capita spesso de perde quaggiù.',
    premio: 1850,
  },
  'gdf_grotta_vulcano_3f_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Ufficiale GdF', nome: 'Zenobio',
    squadra: [{ id: 208, livello: 78 }, { id: 219, livello: 78 }],
    dialogo_prima: 'Er Comandante sta a du\' passi da qui. Prima passi da me.',
    dialogo_dopo: 'Mo\' me tocca annà a dijelo io stesso... che sfiga.',
    premio: 1880,
  },
  'gdf_grotta_vulcano_3f_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 5,
    classe: 'Ufficiale GdF', nome: 'Venanzio',
    squadra: [{ id: 359, livello: 78 }, { id: 262, livello: 78 }],
    dialogo_prima: 'Tra un po\' senti puzza de zolfo vero, eh? Significa che sei arrivato troppo avanti.',
    dialogo_dopo: 'Vabbè... vedi tu de cavattela con quelli dopo de me.',
    premio: 1880,
  },
  // Stadio 1 della catena finale: il "sottocomandante" (luogotenente), più
  // forte di un grunt normale ma sotto al boss. La battuta d'apertura è
  // quella "tipica da cattivo" del Comandante in persona (parla lui appena
  // ti avvicini, anche se a scendere in campo per primo è il suo
  // luogotenente) — vedi prossimaLotta per il collegamento allo stadio 2.
  'gdf_grotta_vulcano_luogotenente': {
    // Questo è il trainer FISICAMENTE sulla mappa (marcatore "boss" in
    // Tiled): il primo che il giocatore incontra e affronta. Levantino è
    // stato eliminato come personaggio (richiesta esplicita di Luca, 13
    // ott 2026): i 3 luogotenenti GdF sono SOLO Fernando/Michela/Ginevra,
    // qui tocca a Ginevra tornare una seconda volta per dare man forte a
    // Lorenzo. Lorenzo in persona entra in scena SOLO dopo, camminando
    // verso il giocatore, vedi _arrivoGiovanniGrottaVulcano in js/map.js
    // (nome interno invariato, non è più "Giovanni" per il giocatore).
    sprite: 'Luogotenente_GdF_3', ritratto: 'Luogotenente_GdF_3', vista: 6,
    classe: 'Luogotenente GdF', nome: 'Ginevra',
    squadra: [{ id: 112, livello: 79 }, { id: 229, livello: 79 }],
    // Il vero discorso da cattivo lo fa Lorenzo PRIMA di questa lotta (vedi
    // _prossimitaSpotta in js/map.js, che mostra un dialogo multi-pagina
    // apposito prima di chiamare _avviaLottaTrainer) — qui resta solo la
    // battuta di passaggio di consegne a Ginevra, breve apposta.
    dialogo_prima: 'Come ordinato, Comandante. Vediamo di cosa sei capace...',
    dialogo_dopo: 'Il Comandante non sarà contento... ma sei più forte di quanto pensassi.',
    premio: 2200,
    prossimaLotta: 'gdf_boss_grotta_vulcano',
  },
  // Stadio 2 (finale) della catena: il vero Comandante GdF, ora Lorenzo
  // (prima "Giovanni", rinominato su richiesta esplicita di Luca, 13 ott
  // 2026 — sprite dedicato "Lorenzo", non più il placeholder generico).
  // Sconfiggerlo (vedi _applicaEsitoTrainer in js/map.js, blocco
  // "id === 'gdf_boss_grotta_vulcano'") fa scattare in automatico la
  // seconda parte della cutscene (ritirata + scienziato liberato + Pietra
  // Rubino), CUTSCENE['grotta_vulcano_boss_dopo'] in dati/cutscene.js.
  'gdf_boss_grotta_vulcano': {
    sprite: 'Lorenzo', ritratto: 'Lorenzo', vista: 0,
    classe: 'Comandante GdF', nome: 'Lorenzo',
    squadra: [{ id: 306, livello: 79 }, { id: 373, livello: 80 }, { id: 376, livello: 80 }],
    dialogo_prima: 'Basta così. Adesso vengo io di persona — e questa volta non ti sbaglierai due volte.',
    dialogo_dopo: 'Impossibile... IMPOSSIBILE!',
    premio: 3200,
  },

  /* ── PALESTRA DI ROCCA DI PAPA (tipo Lotta, 5ª città — cap 40) ──
     7 gregari + Capopalestra Baso. Squadre/dialoghi da PALESTRE['rocca-di-papa']
     (js/data.js). Il leader assegna la Medaglia Pigna e alza il level cap a 40.
     NB: l'interno (interno_palestra_rocco) non esiste ancora — quando lo crei in
     Tiled, dai agli oggetti trainer questi stessi id. */

  'gregario 1 palestra rocca di papa': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 7,
    classe: 'Speleologo', nome: 'Dante',
    squadra: [{ id: 66, livello: 37 }, { id: 67, livello: 38 }],
    dialogo_prima: 'Ho esplorato le grotte del Vulcano Laziale. Duro come la roccia che scalo, sono!',
    dialogo_dopo: 'La presa cede, stavolta.',
    premio: 700,
  },
  'gregario 2 palestra rocca di papa': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 7,
    classe: 'Gestore', nome: 'Ubaldo',
    squadra: [{ id: 56, livello: 38 }, { id: 57, livello: 38 }],
    dialogo_prima: 'Gestisco l\'accesso alla palestra. Nessuno passa senza una buona lotta!',
    dialogo_dopo: 'Accesso concesso.',
    premio: 720,
  },
  'gregario 3 palestra rocca di papa': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 7,
    classe: 'Rocciatore', nome: 'Emilio',
    squadra: [{ id: 236, livello: 38 }, { id: 66, livello: 39 }],
    dialogo_prima: 'Scalo le pareti del vulcano per allenamento. I miei Pokémon Lotta sono come me: inscalfibili!',
    dialogo_dopo: 'Scivolato.',
    premio: 740,
  },
  'gregario 4 palestra rocca di papa': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 7,
    classe: 'Minatore', nome: 'Siro',
    squadra: [{ id: 296, livello: 39 }, { id: 67, livello: 41 }],
    dialogo_prima: 'Scavo nel ventre del vulcano. La mia squadra colpisce più duro del peperino!',
    dialogo_dopo: 'Il filone era più sottile del previsto.',
    premio: 760,
  },
  'gregario 5 palestra rocca di papa': {
    sprite: 'trainer_POKEMONRANGER_F', ritratto: 'POKEMONRANGER_F', vista: 7,
    classe: 'Arrampicatrice', nome: 'Mirta',
    squadra: [{ id: 307, livello: 41 }, { id: 237, livello: 42 }],
    dialogo_prima: 'Scalo senza corda ogni mattina. I miei Pokémon hanno l\'agilità della roccia!',
    dialogo_dopo: 'Mi sono calata troppo in basso.',
    premio: 780,
  },
  'gregario 6 palestra rocca di papa': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 7,
    classe: 'Guida', nome: 'Arnaldo',
    squadra: [{ id: 297, livello: 42 }, { id: 57, livello: 42 }],
    dialogo_prima: 'Porto i turisti sul Monte Cavo. Ma gli sfidanti della palestra li fermo io!',
    dialogo_dopo: 'Itinerario imprevisto.',
    premio: 800,
  },
  'gregario 7 palestra rocca di papa': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 7,
    classe: 'Vulcanologo', nome: 'Furio',
    squadra: [{ id: 67, livello: 42 }, { id: 296, livello: 43 }],
    dialogo_prima: 'Studio l\'attività vulcanica del Lazio. Eruzioni come queste non si vedono tutti i giorni!',
    dialogo_dopo: 'Eruzione inaspettata.',
    premio: 820,
  },
  'gym_leader_palestra rocca di papa': {
    sprite: 'trainer_ELITEFOUR_Bruno', ritratto: 'ELITEFOUR_Bruno', vista: 0,
    classe: 'Capopalestra', nome: 'Baso',
    pokemonFianco: true,   // il Pokémon più forte (l'asso, ultimo della squadra) fisso al fianco
    // Squadra aggiornata da Luca (10 ott 2026, docs/SQUADRE-CAPIPALESTRA.md).
    squadra: [
      { id: 297, livello: 38, mosse: ['fake-out', 'whirlwind', 'knock-off', 'smelling-salts'] },  // Hariyama
      { id: 107, livello: 39, mosse: ['fire-punch', 'ice-punch', 'thunder-punch', 'sky-uppercut'] },  // Hitmonchan
      { id: 106, livello: 41, mosse: ['focus-energy', 'high-jump-kick', 'mind-reader', 'foresight'] },  // Hitmonlee
      { id: 257, livello: 42, mosse: ['sand-attack', 'bulk-up', 'quick-attack', 'blaze-kick'] },  // Blaziken
      { id: 308, livello: 43, mosse: ['hidden-power', 'mind-reader', 'calm-mind', 'high-jump-kick'] },  // Medicham
      // Granfisico SEMPRE come prima mossa in campo (richiesta esplicita di
      // Luca) — vedi primaMossa in creaIstanza/_scegliMossaPesata, js/battle.js.
      { id: 68,  livello: 44, mosse: ['earthquake', 'cross-chop', 'revenge', 'bulk-up'], primaMossa: 'bulk-up' },  // Machamp (l'asso)
    ],
    oggettiCura: [{ chiave: 'iperpozione', quantita: 2 }],
    dialogo_prima: 'Fermo lì! Sono Baso di Rocca di Papa, e qui ci si allena scalando la pietra viva del Vulcano Laziale! Il Monte Cavo ci guarda: i miei Pokémon hanno i pugni duri come il peperino su cui mi alleno. Spero che tu non sia di quelli che si sgretolano al primo colpo!',
    dialogo_dopo: 'Mi hai frantumato le certezze! Sei duro come il peperino. Prendi la Medaglia Pigna!',
    premio: 4000,
    palestraId: 'rocca-di-papa',   // → assegna la Medaglia Pigna e alza il level cap a 40
  },

  /* ── PALESTRA DI ALBANO LAZIALE (tipo Roccia, 6ª città — cap 46) ──
     8 gregari + Capopalestra Giorgia. Squadre/dialoghi da PALESTRE['albano']
     (js/data.js). Il leader assegna la Medaglia Scudo e alza il level cap a 46.
     NB: l'interno (palestra_albano_interno) non esiste ancora — quando lo crei
     in Tiled, dai agli oggetti trainer questi stessi id. */

  'gregario 1 palestra albano': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 7,
    classe: 'Legionario', nome: 'Decio',
    squadra: [{ id: 74, livello: 44 }, { id: 95, livello: 45 }],
    dialogo_prima: 'AVE! Primo ostacolo: il legionario Decio. Nessuno passa senza combattere!',
    dialogo_dopo: 'Ritirata tattica.',
    premio: 900,
  },
  'gregario 2 palestra albano': {
    sprite: 'trainer_CRUSHGIRL', ritratto: 'CRUSHGIRL', vista: 7,
    classe: 'Gladiatrice', nome: 'Fulva',
    squadra: [{ id: 75, livello: 45 }, { id: 185, livello: 45 }],
    dialogo_prima: 'Nell\'arena non si danno sconti. Manco qui!',
    dialogo_dopo: 'Pollice verso. Hai vinto.',
    premio: 920,
  },
  'gregario 3 palestra albano': {
    sprite: 'trainer_COOLTRAINER_M', ritratto: 'COOLTRAINER_M', vista: 7,
    classe: 'Centurione', nome: 'Marco',
    squadra: [{ id: 95, livello: 46 }, { id: 299, livello: 46 }],
    dialogo_prima: 'Comando la terza coorte di questa palestra. A me si risponde con la forza della pietra!',
    dialogo_dopo: 'La coorte si ritira.',
    premio: 940,
  },
  'gregario 4 palestra albano': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 7,
    classe: 'Veterana', nome: 'Cesira',
    squadra: [{ id: 74, livello: 47 }, { id: 213, livello: 47 }],
    dialogo_prima: 'Vent\'anni di servizio nei Castra Albana. Sfida ogni legionario che trova!',
    dialogo_dopo: 'Rispetto per il vincitore.',
    premio: 960,
  },
  'gregario 5 palestra albano': {
    sprite: 'trainer_CHAMPION', ritratto: 'CHAMPION', vista: 7,
    classe: 'Campione', nome: 'Tertio',
    squadra: [{ id: 222, livello: 47 }, { id: 347, livello: 47 }],
    dialogo_prima: 'Sono il campione dei giochi gladiatori di Albano. Preparati a difenderti!',
    dialogo_dopo: 'Sconfitta onorevole.',
    premio: 960,
  },
  'gregario 6 palestra albano': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 7,
    classe: 'Tribuno', nome: 'Vibio',
    squadra: [{ id: 185, livello: 48 }, { id: 348, livello: 48 }],
    dialogo_prima: 'Come tribuno mi spetta l\'ultima parola prima del Capopalestra. Dimostrami di valere!',
    dialogo_dopo: 'Parola data: passi.',
    premio: 980,
  },
  'gregario 7 palestra albano': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 7,
    classe: 'Optio', nome: 'Lucio',
    squadra: [{ id: 299, livello: 48 }, { id: 75, livello: 49 }],
    dialogo_prima: 'L\'optio è il braccio destro del centurione. Io sono il braccio destro di Giorgia!',
    dialogo_dopo: 'Il braccio ha ceduto.',
    premio: 1000,
  },
  'gregario 8 palestra albano': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 7,
    classe: 'Pretoriano', nome: 'Pio',
    squadra: [{ id: 348, livello: 49 }, { id: 213, livello: 49 }],
    dialogo_prima: 'Proteggo il Capopalestra. Nessuno entra senza battere me. NESSUNO!',
    dialogo_dopo: 'La guardia è caduta.',
    premio: 1020,
  },
  'gym_leader_palestra albano': {
    sprite: 'Giorgia_capopalestra', ritratto: 'LEADER_Brock', vista: 0,
    classe: 'Capopalestra', nome: 'Giorgia',
    pokemonFianco: true,   // il Pokémon più forte (l'asso, ultimo della squadra) fisso al fianco
    // Squadra aggiornata da Luca (10 ott 2026, docs/SQUADRE-CAPIPALESTRA.md).
    // Nota: Luca ha scritto "Steelix (305)" nel documento — 305 è l'id di
    // Lairon (il Pokémon che Steelix sostituisce), Steelix vero è 208.
    // Corretto qui con l'id giusto per il nome scritto.
    squadra: [
      { id: 299, livello: 45, mosse: ['thunder-wave', 'rock-slide', 'sandstorm', 'rest'] },  // Nosepass
      { id: 306, livello: 46, mosse: ['roar', 'take-down', 'iron-tail', 'protect'] },  // Aggron
      { id: 208, livello: 47, mosse: ['harden', 'rage', 'earthquake', 'slam'] },  // Steelix
      { id: 76,  livello: 48, mosse: ['earthquake', 'rollout', 'rock-blast'] },  // Golem
      { id: 112, livello: 49, mosse: ['thrash', 'scary-face', 'rock-blast', 'horn-drill'] },  // Rhydon
      { id: 248, livello: 50, mosse: ['crunch', 'rock-slide', 'flamethrower', 'earthquake'] },  // Tyranitar (l'asso)
    ],
    oggettiCura: [{ chiave: 'iperpozione', quantita: 2 }, { chiave: 'superpozione', quantita: 1 }],
    dialogo_prima: 'ALT! Chi entra nei Castra Albana deve dimostrare il proprio valore! Sono Giorgia: queste mura sono di pietra viva da duemila anni, e la mia palestra ne custodisce la durezza. Niente trucchi, niente scuse: solo pietra contro pietra. AVE!',
    dialogo_dopo: 'Per Giove! Sei duro come queste mura. La Medaglia Scudo è tua, ad maiora!',
    premio: 4600,
    palestraId: 'albano',   // → assegna la Medaglia Scudo e alza il level cap a 46
  },

  'gym_leader_palestra marino': {
    sprite: 'Capopalestra_Marino_Matilde', ritratto: 'LEADER_Misty', vista: 0,
    classe: 'Capopalestra', nome: 'Matilde',
    pokemonFianco: true,   // il Pokémon più forte (l'asso, ultimo della squadra) fisso al fianco
    // Squadra aggiornata da Luca (10 ott 2026, docs/SQUADRE-CAPIPALESTRA.md).
    squadra: [
      { id: 61,  livello: 26, mosse: ['bubble', 'hypnosis', 'water-gun', 'double-slap'] },  // Poliwhirl
      { id: 134, livello: 27, mosse: ['helping-hand', 'sand-attack', 'water-gun', 'quick-attack'] },  // Vaporeon
      { id: 119, livello: 28, mosse: ['water-sport', 'supersonic', 'horn-attack', 'flail'] },  // Seaking
      { id: 195, livello: 28, mosse: ['water-gun', 'slam', 'mud-shot', 'amnesia'] },  // Quagsire
      { id: 184, livello: 29, mosse: ['tail-whip', 'water-gun', 'rollout', 'bubble-beam'] },  // Azumarill
      { id: 130, livello: 30, mosse: ['thrash', 'bite', 'dragon-rage'] },  // Gyarados (l'asso)
    ],
    oggettiCura: [{ chiave: 'superpozione', quantita: 2 }],
    dialogo_prima: 'Ehilà! Sono Matilde, come i Quattro Mori della nostra fontana! Lo sai che alla Sagra dell\'Uva la fontana versa vino invece dell\'acqua? Ma per i miei Pokémon solo acqua di sorgente, eh! Vediamo se sai navigare in acque agitate!',
    dialogo_dopo: 'Mi hai travolto come una piena! Quest\'anno alla Sagra la fontana verserà in tuo onore. Ecco la Medaglia Fontana!',
    premio: 2800,
    palestraId: 'marino',   // → assegna la Medaglia Fontana e alza il level cap a 28
  },

  /* ── PALESTRA DI ARICCIA (tipo Buio, 7ª città — cap 52) ──
     9 gregari + Capopalestra Isa. Squadre/dialoghi da PALESTRE['ariccia']
     (js/data.js). Il leader assegna la Medaglia Fraschetta e alza il level cap
     a 52. NB: interno popolato (sessione 11 agosto) ma la porta in Ariccia.tmj
     non esiste ancora — l'edificio esterno va disegnato da Luca prima di poter
     collegare la porta (vedi commento in js/map.js). */

  'gregario 1 palestra ariccia': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 7,
    classe: 'Oste notturno', nome: 'Tonino',
    squadra: [{ id: 261, livello: 50 }, { id: 198, livello: 51 }],
    dialogo_prima: 'La fraschetta di notte è un altro mondo. I miei Pokémon Buio si sentono a casa!',
    dialogo_dopo: 'Luci accese per te, stanotte.',
    premio: 1100,
  },
  'gregario 2 palestra ariccia': {
    sprite: 'trainer_BURGLAR', ritratto: 'BURGLAR', vista: 7,
    classe: 'Porchettaro', nome: 'Sergio',
    squadra: [{ id: 262, livello: 51 }, { id: 228, livello: 51 }],
    dialogo_prima: 'Porchetta e Pokémon Buio: la mia vita. E ora te li metto in campo entrambi!',
    dialogo_dopo: 'Porchetta amara, stavolta.',
    premio: 1120,
  },
  'gregario 3 palestra ariccia': {
    sprite: 'trainer_BEAUTY', ritratto: 'BEAUTY', vista: 7,
    classe: 'Ombra', nome: 'Nera',
    squadra: [{ id: 302, livello: 52 }, { id: 215, livello: 52 }],
    dialogo_prima: 'Sono l\'ombra che si muove senza fare rumore. E i miei Pokémon pure!',
    dialogo_dopo: 'L\'ombra svanisce.',
    premio: 1140,
  },
  'gregario 4 palestra ariccia': {
    sprite: 'trainer_CUEBALL', ritratto: 'CUEBALL', vista: 7,
    classe: 'Fantasma', nome: 'Fantasio',
    squadra: [{ id: 261, livello: 52 }, { id: 359, livello: 53 }],
    dialogo_prima: 'Vengo dal passato di questo ponte. E il mio Absol porta notizie oscure!',
    dialogo_dopo: 'Sparisco nella nebbia.',
    premio: 1160,
  },
  'gregario 5 palestra ariccia': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 7,
    classe: 'Vedetta del ponte', nome: 'Carla',
    squadra: [{ id: 262, livello: 53 }, { id: 228, livello: 53 }],
    dialogo_prima: 'Guardo il ponte giorno e notte. Di notte ci sono cose che è meglio non vedere… e tu sei una di quelle!',
    dialogo_dopo: 'Non lo vedo più arrivare nessuno.',
    premio: 1180,
  },
  'gregario 6 palestra ariccia': {
    sprite: 'trainer_ROCKER', ritratto: 'ROCKER', vista: 7,
    classe: 'Noctambulo', nome: 'Orfeo',
    squadra: [{ id: 198, livello: 53 }, { id: 229, livello: 54 }],
    dialogo_prima: 'Vivo di notte. I miei Pokémon Buio sbocciano sotto la luna!',
    dialogo_dopo: 'Il sole sorge anche per me.',
    premio: 1180,
  },
  'gregario 7 palestra ariccia': {
    sprite: 'trainer_RUINMANIAC', ritratto: 'RUINMANIAC', vista: 7,
    classe: 'Spettro', nome: 'Omberto',
    squadra: [{ id: 302, livello: 54 }, { id: 262, livello: 54 }],
    dialogo_prima: 'Non mi vedi finché non voglio. E quando voglio, è troppo tardi!',
    dialogo_dopo: 'Mi hai visto davvero.',
    premio: 1200,
  },
  'gregario 8 palestra ariccia': {
    sprite: 'trainer_COOLTRAINER_F', ritratto: 'COOLTRAINER_F', vista: 7,
    classe: 'Ombra', nome: 'Marina',
    squadra: [{ id: 319, livello: 54 }, { id: 228, livello: 55 }],
    dialogo_prima: 'I Pokémon Buio che allevo sono affilati come lame. Provami!',
    dialogo_dopo: 'La lama si è spuntata.',
    premio: 1210,
  },
  'gregario 9 palestra ariccia': {
    sprite: 'trainer_SUPERNERD', ritratto: 'SUPERNERD', vista: 7,
    classe: 'Notturno', nome: 'Giorgione',
    squadra: [{ id: 229, livello: 55 }, { id: 359, livello: 55 }],
    dialogo_prima: 'Ultimo ostacolo prima di Isa. Supera me se ne sei capace!',
    dialogo_dopo: 'La notte ti appartiene.',
    premio: 1220,
  },
  'gym_leader_palestra ariccia': {
    sprite: 'Capopalestra_Ariccia', ritratto: 'LEADER_Koga', vista: 0,
    classe: 'Capopalestra', nome: 'Isa',
    pokemonFianco: true,   // il Pokémon più forte (l'asso, ultimo della squadra) fisso al fianco
    // Squadra aggiornata da Luca (10 ott 2026, docs/SQUADRE-CAPIPALESTRA.md).
    squadra: [
      { id: 229, livello: 55, mosse: ['crunch', 'odor-sleuth', 'feint-attack', 'flamethrower'] },  // Houndoom
      { id: 319, livello: 55, mosse: ['slash', 'crunch', 'swagger', 'skull-bash'] },  // Sharpedo
      { id: 275, livello: 55, mosse: ['razor-leaf', 'growth', 'crunch', 'frenzy-plant'] },  // Shiftry
      { id: 342, livello: 55, mosse: ['crunch', 'surf', 'crabhammer', 'swords-dance'] },  // Crawdaunt
      { id: 359, livello: 55, mosse: ['double-team', 'slash', 'future-sight', 'crunch'] },  // Absol
      // Si cura con Ripresa sotto il 40% HP (richiesta esplicita di Luca) —
      // vedi prediligeCura in creaIstanza/_scegliMossaPesata, js/battle.js.
      { id: 197, livello: 56, mosse: ['pursuit', 'crunch', 'screech', 'recover'], prediligeCura: true },  // Umbreon (l'asso)
    ],
    oggettiCura: [{ chiave: 'iperpozione', quantita: 3 }],  // sess. 1 ott 2026
    dialogo_prima: 'Shhh… benvenuto ad Ariccia, dove la notte è padrona. Sono Isa. Quando le fraschette si svuotano e il ponte resta solo, i miei Pokémon Buio escono a giocare. Porchetta e vino li lascio agli altri: io mi nutro delle paure degli sfidanti. Fammi vedere le tue!',
    dialogo_dopo: 'Hai acceso una luce nel mio buio… La Medaglia Fraschetta è tua. Ora brindiamo, va\'! ...Un\'ultima cosa: a San Nilo, dentro l\'Abbazia di Grottaferrata, girano brutte voci su Igino. Vacci, prima che sia tardi.',
    premio: 5200,
    palestraId: 'ariccia',   // → assegna la Medaglia Fraschetta e alza il level cap a 52
  },

  /* ── PALESTRA DI GENZANO (tipo Fuoco, 8ª e ultima città — cap 58) ──
     10 gregari + Capopalestra Camilla. Squadre/dialoghi da PALESTRE['genzano']
     (js/data.js). Il leader assegna la Medaglia Lava e alza il level cap a 58. */

  'gregario 1 palestra genzano': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 7,
    classe: 'Fioraia', nome: 'Petalina',
    squadra: [{ id: 4, livello: 56 }, { id: 5, livello: 57 }],
    dialogo_prima: 'I fiori parlano a chi sa ascoltare. E i miei Pokémon di Fuoco li scaldano dalle radici!',
    dialogo_dopo: 'Un petalo caduto.',
    premio: 1300,
  },
  'gregario 2 palestra genzano': {
    sprite: 'trainer_PAINTER', ritratto: 'PAINTER', vista: 7,
    classe: 'Artista', nome: 'Fiamma',
    squadra: [{ id: 37, livello: 57 }, { id: 58, livello: 57 }],
    dialogo_prima: 'Dipingo per l\'Infiorata ogni anno. E i miei Pokémon sono il mio capolavoro vivente!',
    dialogo_dopo: 'Un quadro incompiuto.',
    premio: 1320,
  },
  'gregario 3 palestra genzano': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 7,
    classe: 'Giardiniera', nome: 'Rosa',
    squadra: [{ id: 77, livello: 57 }, { id: 218, livello: 57 }],
    dialogo_prima: 'Ho piantato ogni fiore di questa palestra. E allevo i Pokémon di Fuoco come li coltivo: con pazienza!',
    dialogo_dopo: 'Il gelo ha preso il giardino.',
    premio: 1340,
  },
  'gregario 4 palestra genzano': {
    sprite: 'trainer_BEAUTY', ritratto: 'BEAUTY', vista: 7,
    classe: 'Pittrice dei fiori', nome: 'Elisa',
    squadra: [{ id: 155, livello: 57 }, { id: 255, livello: 58 }],
    dialogo_prima: 'Ogni Infiorata è un capolavoro effimero. Come questa lotta: la perderai in un attimo!',
    dialogo_dopo: 'Il capolavoro è tuo.',
    premio: 1360,
  },
  'gregario 5 palestra genzano': {
    sprite: 'trainer_AROMALADY', ritratto: 'AROMALADY', vista: 7,
    classe: 'Infioritrice', nome: 'Elena',
    squadra: [{ id: 156, livello: 58 }, { id: 219, livello: 58 }],
    dialogo_prima: 'Conosco ogni tecnica dell\'Infiorata. E dei Pokémon di Fuoco pure!',
    dialogo_dopo: 'I petali si disperdono.',
    premio: 1380,
  },
  'gregario 6 palestra genzano': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 7,
    classe: 'Custode del braciere', nome: 'Dino',
    squadra: [{ id: 78, livello: 58 }, { id: 256, livello: 58 }],
    dialogo_prima: 'Tengo in ordine questa palestra. E tengo in ordine anche i rivali scomodi!',
    dialogo_dopo: 'Disordine.',
    premio: 1380,
  },
  'gregario 7 palestra genzano': {
    sprite: 'trainer_COOLTRAINER_F', ritratto: 'COOLTRAINER_F', vista: 7,
    classe: 'Fatina della brace', nome: 'Titania',
    squadra: [{ id: 219, livello: 58 }, { id: 322, livello: 58 }],
    dialogo_prima: 'I miei Pokémon di Fuoco sono benedetti dal calore dell\'Infiorata. Non hai scampo!',
    dialogo_dopo: 'La magia si è infranta.',
    premio: 1400,
  },
  'gregario 8 palestra genzano': {
    sprite: 'trainer_JUGGLER', ritratto: 'JUGGLER', vista: 7,
    classe: 'Custode delle Fiamme', nome: 'Mirko',
    squadra: [{ id: 218, livello: 58 }, { id: 156, livello: 59 }],
    dialogo_prima: 'Conosco l\'arte antica del fuoco che nutre. La imparo dai vecchi libri dell\'Infiorata!',
    dialogo_dopo: 'L\'incantesimo si è rotto.',
    premio: 1420,
  },
  'gregario 9 palestra genzano': {
    sprite: 'trainer_POKEMANIAC', ritratto: 'POKEMANIAC', vista: 7,
    classe: 'Cantastorie', nome: 'Orazio',
    squadra: [{ id: 126, livello: 59 }, { id: 324, livello: 59 }],
    dialogo_prima: 'Racconto le leggende dell\'Infiorata ai bambini. Ma stasera racconto la tua sconfitta!',
    dialogo_dopo: 'Questa storia non me la aspettavo.',
    premio: 1440,
  },
  'gregario 10 palestra genzano': {
    sprite: 'trainer_CHANNELER', ritratto: 'CHANNELER', vista: 7,
    classe: 'Gran Maga della Brace', nome: 'Ninfa',
    squadra: [{ id: 59, livello: 59 }, { id: 38, livello: 59 }],
    dialogo_prima: 'Sono la custode dei segreti dell\'Infiorata. L\'ultima porta prima di Camilla: aprila solo se sei pronto!',
    dialogo_dopo: 'Il segreto è tuo ora.',
    premio: 1460,
  },
  'gym_leader_palestra genzano': {
    // sprite overworld vero (fornito da Luca, sess. 19 set 2026); ritratto da
    // battaglia resta il placeholder Essentials finché non arriva quello dedicato.
    sprite: 'trainer_LEADER_Camilla', ritratto: 'LEADER_Blaine', vista: 0,
    classe: 'Capopalestra', nome: 'Camilla',
    pokemonFianco: true,   // il Pokémon più forte (l'asso, ultimo della squadra) fisso al fianco
    // Squadra aggiornata da Luca (10 ott 2026, docs/SQUADRE-CAPIPALESTRA.md):
    // cap alzato da 58 a 63, aggiornato anche in js/data.js (PALESTRE['genzano'].levelCap).
    squadra: [
      { id: 38,  livello: 61, mosse: ['protect', 'confuse-ray', 'flamethrower', 'heat-wave'] },  // Ninetales
      { id: 59,  livello: 61, mosse: ['fire-fang', 'flamethrower', 'bulk-up', 'extreme-speed'] },  // Arcanine
      { id: 323, livello: 61, mosse: ['rock-slide', 'earthquake', 'eruption'] },  // Camerupt
      { id: 157, livello: 61, mosse: ['fire-blast', 'will-o-wisp', 'swift', 'flamethrower'] },  // Typhlosion
      { id: 136, livello: 61, mosse: ['fire-spin', 'earthquake', 'razor-leaf', 'flamethrower'] },  // Flareon
      { id: 6,   livello: 69, mosse: ['flamethrower', 'wing-attack', 'signal-beam', 'ice-beam'] },  // Charizard (l'asso)
    ],
    oggettiCura: [{ chiave: 'iperpozione', quantita: 3 }],  // sess. 1 ott 2026
    dialogo_prima: 'Benvenuto a Genzano, dove ogni giugno la via si copre di petali per l\'Infiorata! Sono Camilla, l\'ultima Capopalestra dei Castelli. Sotto questi fiori scorre il calore del vulcano laziale: senza quel fuoco, l\'Infiorata non fiorirebbe così bella. I miei Pokémon di tipo Fuoco sono la stessa fiamma che nutre i miei fiori. Sei l\'ultimo quadro della mia Infiorata: vediamo di che colori sei fatto!',
    dialogo_dopo: 'Splendido… un capolavoro degno dell\'Infiorata! La Medaglia Lava è tua: ora la Via Vittoria e la Lega di Colonna ti aspettano!',
    premio: 5800,
    palestraId: 'genzano',   // → assegna la Medaglia Lava e alza il level cap a 63
  },

  /* ── TEAM GdF all'Abbazia di San Nilo (Grottaferrata) — 3 grunt (Lv 18-21) ──
     Presidiano l'ingresso dell'Abbazia. Vedi docs/REMINDER-MAPPE-FUTURE.md (MOD 1). */
  'gdf_grunt_abbazia_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 3,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 19, livello: 20 }, { id: 109, livello: 21 }],
    dialogo_prima: 'Ehi! Non dovresti essere qui. Muoviti, non c\'è niente da vedere.',
    dialogo_dopo: 'Il Comandante ha già tutto sotto controllo... le coordinate sono trasmesse.',
    premio: 600,
  },
  'gdf_grunt_abbazia_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 3,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 23, livello: 21 }, { id: 88, livello: 22 }],
    dialogo_prima: 'Questo posto ha segreti di secoli fa, e il Comandante li conosce tutti. Battiti!',
    dialogo_dopo: 'Non importa... il piano è già in moto.',
    premio: 640,
  },
  'gdf_grunt_abbazia_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo', vista: 7,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 22 }, { id: 89, livello: 23 }],
    dialogo_prima: 'La porta? È sbarrata. Solo chi ha l\'autorizzazione del Comandante entra.',
    dialogo_dopo: 'Risvegliare i Pokémon dell\'abisso e della terra è solo questione di tempo...',
    premio: 680,
  },

  /* ── TEAM GdF a Castel Gandolfo (Villa Pontificia) — 7 grunt (Lv 40-45) ──
     Presidiano l'angolo nord-est della mappa, davanti alla Villa. Il #7 (gdf-villa-7)
     custodisce il documento: a vittoria setta il flag "documentoVillaOttenuto" (letto
     dal futuro trigger del Museo delle Navi di Nemi). Dialoghi in tmj castel_gandolfo. */
  'gdf-villa-1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 43 }, { id: 42, livello: 44 }],
    dialogo_prima: 'Ehi tu! Questa è zona riservata. La Villa è sotto il nostro controllo!',
    dialogo_dopo: 'Ao, e mo\' come lo dico al Comandante...',
    premio: 1600,
  },
  'gdf-villa-2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 89, livello: 44 }, { id: 20, livello: 45 }],
    dialogo_prima: 'Un ragazzino? Il Comandante Crasso ci ha detto di non far passare NESSUNO.',
    dialogo_dopo: 'Nun ce posso crede... manco tu dovevi passà.',
    premio: 1640,
  },
  'gdf-villa-3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 110, livello: 45 }, { id: 24, livello: 46 }],
    dialogo_prima: 'Cerchiamo un documento negli archivi pontifici. Ma tu non hai visto niente, chiaro?',
    dialogo_dopo: '...Va bene, hai visto tutto. Ma dillo in giro e sei finito.',
    premio: 1680,
  },
  'gdf-villa-4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 45 }, { id: 89, livello: 46 }],
    dialogo_prima: 'Il meteo dei Castelli sarà nostro! Immagina: pioggia a comando sulle vigne dei concorrenti...',
    dialogo_dopo: 'Bah, mo\' me tocca aspettà Kyogre pure per asciugamme.',
    premio: 1680,
  },
  'gdf-villa-5': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 46 }, { id: 110, livello: 47 }],
    dialogo_prima: 'Fernando dice che sei tu quello che ci dà fastidio da Frascati. Ora ci penso io!',
    dialogo_dopo: 'Fernando me l\'aveva detto che eri forte... e mo\' me tocca ammette che aveva ragione.',
    premio: 1720,
  },
  'gdf-villa-6': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 89, livello: 47 }, { id: 42, livello: 48 }],
    dialogo_prima: 'Sei arrivato fin qui? Non importa. Quello che cercavamo l\'abbiamo già trovato.',
    dialogo_dopo: 'Vai pure avanti, tanto è già troppo tardi.',
    premio: 1760,
  },
  // Fernando: primo dei 3 luogotenenti GdF (sess. 8 set 2026, arco riscritto —
  // vedi docs/STORIA_COMPLETA.md). Non dà una parte della password (quella è
  // solo Lab CoTrAL/Michela/Ginevra): la sua sconfitta rivela il documento che
  // punta al Museo delle Navi di Nemi.
  'gdf-villa-7': {
    sprite: 'Luogotenente_GdF_1', ritratto: 'Luogotenente_GdF_1',
    classe: 'Luogotenente GdF', nome: 'Fernando',
    squadra: [{ id: 110, livello: 48 }, { id: 24, livello: 49 }],
    dialogo_prima: 'Il documento? Non passa da un dilettante come te. Sono Fernando, e questi archivi li difendo io di persona.',
    dialogo_dopo: 'Il documento dice: \'Le pietre riposano al Museo delle Barche di Nemi\'. ...Aspetta, se ve ne siete già andati lì... devo correre a Nemi ad avvisare Michela! In fondo c\'è anche un biglietto: "Ingresso al Museo delle Navi, Lago di Nemi". Tienilo, ti servirà per entrare.',
    premio: 1800,
    flagVittoria: 'documentoVillaOttenuto',
  },

  /* ── TEAM GdF al Lago di Nemi (Atto 4, Museo delle Navi) — 5 grunt (Lv 44-48) ──
     Compaiono solo dopo "documentoVillaOttenuto" (vedi gate 'gdf_gate_nemi' in
     dati/npc.js, property Tiled condizione sullo stesso flag): presidiano il museo
     mentre il Team ruba l'Orb Rossa e l'Orb Blu (STORIA_COMPLETA, Atto 4). */
  'gdf_grunt_nemi_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 48 }, { id: 89, livello: 49 }],
    dialogo_prima: 'Le navi romane nascondono le Orb da secoli. Mo\' so\' nostre.',
    dialogo_dopo: 'Vabbè, hai vinto tu... ma le Orb ce le siamo già prese.',
    premio: 1840,
  },
  'gdf_grunt_nemi_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 110, livello: 49 }, { id: 42, livello: 50 }],
    dialogo_prima: 'Il museo è nostro finché non finiamo il lavoro. Fatti da parte!',
    dialogo_dopo: 'Che ce frega, tanto er Comandante ha già quello che voleva.',
    premio: 1880,
  },
  'gdf_grunt_nemi_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 20, livello: 50 }, { id: 24, livello: 51 }],
    dialogo_prima: 'Rossa e Blu, le abbiamo trovate esattamente dove diceva il documento.',
    dialogo_dopo: 'Sei forte, ma sei arrivato troppo tardi.',
    premio: 1920,
  },
  'gdf_grunt_nemi_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 89, livello: 51 }, { id: 110, livello: 51 }],
    dialogo_prima: 'Kyogre e Groudon si risveglieranno grazie a queste due pietre. Non puoi fermarci.',
    dialogo_dopo: 'Ao, sei tosto... ma è già troppo tardi per fermare il piano.',
    premio: 1960,
  },
  'gdf_grunt_nemi_5': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 51 }, { id: 24, livello: 52 }],
    dialogo_prima: 'L\'ultimo ostacolo prima che ce ne annamo con le Orb. Fatte sotto.',
    dialogo_dopo: 'Va bene, va bene... ma il Comandante è già lontano da qui.',
    premio: 2000,
  },

  /* ── TEAM GdF — Museo delle Navi di Nemi (2 piani, sessione 12 agosto) ──
     3 grunt + Michela, secondo dei 3 luogotenenti GdF (sess. 8 set 2026 —
     vedi docs/STORIA_COMPLETA.md): sconfiggerla dà la 2ª parte della
     password del Rifugio GdF di Marino. RIVISTO il 22 set 2026: Michela si
     sfida DENTRO la cutscene del Museo (dati/cutscene.js, 'museo_navi_intro'/
     'museo_navi_sfida'), livelli poco sopra il cap della 5ª palestra (40, Rocca
     di Papa, quando si ottiene Forza). La password (flag museo_nemi_password +
     oggetto 'password_2') NON arriva più dalla vittoria: la dà la Poké Ball che
     compare a fine scena. */
  'gdf_grunt_museo_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 39 }, { id: 89, livello: 41 }],
    dialogo_prima: 'Il museo è chiuso al pubblico. Motivi de sicurezza, capisci?',
    dialogo_dopo: 'Vabbè... ma il Capo è ancora di sopra.',
    premio: 1840,
  },
  'gdf_grunt_museo_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 110, livello: 41 }, { id: 42, livello: 42 }],
    dialogo_prima: 'Nun te distraeva, e nun te distraere pure tu!',
    dialogo_dopo: 'Fatte sotto pure col Capo, allora, se sei così tosto.',
    premio: 1880,
  },
  'gdf_grunt_museo_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 20, livello: 42 }, { id: 24, livello: 43 }],
    dialogo_prima: 'Er Capo nun vuole ospiti. Levate!',
    dialogo_dopo: 'Mo\' te tocca er Capo. Buona fortuna, ne avrai bisogno.',
    premio: 1920,
  },
  'gdf_capo_museo': {
    sprite: 'Luogotenente_GdF_2', ritratto: 'Luogotenente_GdF_2',
    classe: 'Luogotenente GdF', nome: 'Michela',
    squadra: [
      { id: 24,  livello: 45 },  // Arbok
      { id: 195, livello: 46 },  // Quagsire
      { id: 130, livello: 48 },  // Gyarados (l'asso, ultimo)
    ],
    dialogo_prima: 'Fernando mi ha avvisato in tempo. Sono Michela, e questo museo resta sotto il nostro controllo.',
    dialogo_dopo: 'Tsk... hai vinto. Ma er piano è già avanti.',
    premio: 2400,
    flagVittoria: 'museoLuogotenenteSconfitto',
  },

  /* ── TEAM GdF — Rifugio di Marino (dungeon 4 piani: 1F + 2F_A/B/C) ──
     sessione 10 agosto. Livelli 60-61 (rilivellato sess. 14 ott 2026,
     richiesta esplicita di Luca: raggiungibile solo DOPO la 7ª palestra,
     cap 58 — molto più avanti nel gioco di quanto suggerisca la sola città
     di Marino). Capo GdF su 2F_B (isola) = **Lorenzo** (rinominato da
     "Giovanni" il 13 ott 2026): è lo STESSO comandante che poi ritrovi alla
     Grotta del Vulcano, qui lo incontri PRIMA — vedi cutscene
     'rifugio_marino_boss_intro'/'rifugio_marino_boss_dopo' in
     dati/cutscene.js e blocco "id === 'gdf_capo_marino'" in
     _applicaEsitoTrainer, js/map.js. Sconfiggerlo libera la Pietra Zaffiro
     (Kyogre) a terra, da raccogliere a piedi. */
  'gdf_grunt_marino_1f_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 75 }, { id: 88, livello: 75 }],
    dialogo_prima: 'Fermo là! Questo rifugio non è mica un parco giochi.',
    dialogo_dopo: 'Vabbè... ma tanto qui dentro è tutto blindato lo stesso.',
    premio: 2800,
  },
  'gdf_grunt_marino_1f_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 75 }, { id: 20, livello: 75 }],
    dialogo_prima: 'Come hai fatto ad entrà? La password mica se trova per strada!',
    dialogo_dopo: 'Ao, sei pure forte... ma qui il piano va avanti uguale.',
    premio: 2800,
  },
  'gdf_grunt_marino_1f_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 72, livello: 75 }, { id: 89, livello: 75 }],
    dialogo_prima: 'Il Capo non vuole visite. Levate dai piedi!',
    dialogo_dopo: 'Mo\' te lascio passà, ma non dì che t\'ho aiutato io.',
    premio: 2800,
  },
  'gdf_grunt_marino_1f_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 75 }, { id: 24, livello: 75 }],
    dialogo_prima: 'Quest\'acqua nasconde più cose de quello che pensi.',
    dialogo_dopo: 'Va be\', hai vinto. Ma il Capo se sta a preparà da tempo.',
    premio: 2800,
  },
  'gdf_grunt_marino_2fa_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 89, livello: 75 }, { id: 110, livello: 75 }],
    dialogo_prima: 'Er caveau è roba nostra. Nun se tocca!',
    dialogo_dopo: 'E vabbè, so\' cose che càpitano...',
    premio: 2800,
  },
  'gdf_grunt_marino_2fa_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 31, livello: 75 }, { id: 42, livello: 75 }],
    dialogo_prima: 'Qui dentro c\'è più refurtiva che a un mercato de Porta Portese.',
    dialogo_dopo: 'Mo\' me sa che devo cambià lavoro...',
    premio: 2800,
  },
  'gdf_grunt_marino_2fc_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 75 }, { id: 73, livello: 75 }],
    dialogo_prima: 'Perso in questo labirinto de rocce? Te ce faccio perde pe\' davero!',
    dialogo_dopo: 'Non è ancora finita, ma vabbè, avanti così.',
    premio: 2800,
  },
  'gdf_grunt_marino_2fc_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 89, livello: 75 }, { id: 20, livello: 75 }],
    dialogo_prima: 'Questi massi nun se spostano da soli, sai?',
    dialogo_dopo: 'Uffa, mo\' devo pure rifà er turno de guardia.',
    premio: 2800,
  },
  'gdf_grunt_marino_2fc_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 110, livello: 75 }, { id: 34, livello: 75 }],
    dialogo_prima: 'Ancora un po\' e sei davanti al Capo. Peccato che nun ce arriverai.',
    dialogo_dopo: 'Boh, mo\' famme capì come te lo dico ar Capo...',
    premio: 2800,
  },
  'gdf_grunt_marino_2fb_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 73, livello: 75 }, { id: 89, livello: 75 }],
    dialogo_prima: 'Da qui in poi c\'è solo l\'isola del Capo. Nun se passa!',
    dialogo_dopo: 'Vai pure, tanto l\'acqua profonda te ferma uguale...',
    premio: 2800,
  },
  // 3 grunt aggiunti da Luca al 1F (copie piazzate senza id proprio,
  // corrette sess. 14 ott 2026: erano tutte sovrapposte sull'id _1).
  'gdf_grunt_marino_1f_5': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 88, livello: 75 }, { id: 42, livello: 75 }],
    dialogo_prima: 'Chi t\'ha fatto entrà? Qui nun se passa!',
    dialogo_dopo: 'Vabbè, mo\' me ne vado a riposà.',
    premio: 2800,
  },
  'gdf_grunt_marino_1f_6': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 75 }, { id: 73, livello: 75 }],
    dialogo_prima: 'Er Capo m\'ha detto de nun fà passà nessuno. Mi dispiace per te.',
    dialogo_dopo: 'Ahó, nun me l\'aspettavo proprio.',
    premio: 2800,
  },
  'gdf_grunt_marino_1f_7': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 20, livello: 75 }, { id: 89, livello: 75 }],
    dialogo_prima: 'Ancora uno e sei davanti all\'isola der Capo. Ma nun ce arriverai.',
    dialogo_dopo: 'Mo\' me sa che er Capo se preoccupa davero.',
    premio: 2800,
  },
  // 1 grunt aggiunto da Luca al 2F_A (stesso problema del 1F).
  'gdf_grunt_marino_2fa_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 73, livello: 75 }, { id: 31, livello: 75 }],
    dialogo_prima: 'Er caveau è sorvegliato giorno e notte. Nun passi de qui.',
    dialogo_dopo: 'Vabbè, só cose che càpitano...',
    premio: 2800,
  },
  // 4 grunt aggiunti da Luca al 2F_B, intorno all'isola del Capo (stesso
  // problema: 3 copie sovrapposte sull'id _1, più uno con id orfano "_5"
  // senza dati — corretti sess. 14 ott 2026).
  'gdf_grunt_marino_2fb_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 89, livello: 75 }, { id: 73, livello: 75 }],
    dialogo_prima: 'L\'isola der Capo è protetta da tutti i lati. Nun passi.',
    dialogo_dopo: 'E vabbè, mo\' lo dico ar Capo...',
    premio: 2800,
  },
  'gdf_grunt_marino_2fb_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 110, livello: 75 }, { id: 195, livello: 75 }],
    dialogo_prima: 'Quest\'acqua nasconde più guardie de quelle che vedi.',
    dialogo_dopo: 'Ahó, nun ce credo.',
    premio: 2800,
  },
  'gdf_grunt_marino_2fb_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 75 }, { id: 230, livello: 75 }],
    dialogo_prima: 'Er Capo sta a preparà quarcosa de grosso. Nun te ce voglio tra i piedi.',
    dialogo_dopo: 'Vabbè, passa pure, ma nun dì che t\'ho fatto passà io.',
    premio: 2800,
  },
  'gdf_grunt_marino_2fb_5': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 75 }, { id: 88, livello: 75 }],
    dialogo_prima: 'Ultima guardia prima der Capo. Qui finisce la fortuna.',
    dialogo_dopo: 'La fortuna nun c\'entrava, eri davero preparato.',
    premio: 2800,
  },
  // Casa Segreta della Zona Safari (sess. 14 ott 2026, richiesta esplicita
  // di Luca): sconfiggerlo regala il permesso d'uso della MN Volo
  // (campo generico mnVittoria, vedi _applicaEsitoTrainer in js/map.js) —
  // oggetto Tiled da convertire da "npc" a "trainer" (nota_origine
  // dell'estrazione pret diceva già "Dona Volo se lo batti").
  'npc_safarizone_secrethouse_1': {
    sprite: 'trainer_SCIENTIST', ritratto: 'SCIENTIST', vista: 4,
    classe: 'Guardiano', nome: 'Policarpo',
    squadra: [ { id: 18, livello: 69 }, { id: 169, livello: 69 } ],   // Pidgeot, Crobat
    dialogo_prima: 'Pochi sanno di questa casa nascosta nella Zona Safari. Tu però ci sei arrivato: dimostrami che te lo meriti.',
    dialogo_dopo: 'Niente male. Tieni, è giusto che tu possa volare fin qui ogni volta che vuoi.',
    premio: 1800,
    mnVittoria: 'volo',
  },

  // Rilivellato sess. 14 ott 2026 (richiesta esplicita di Luca): il dungeon
  // è raggiungibile solo dopo la 7ª palestra (cap 58), tarato 2-3 livelli
  // sopra = 60-61, come tutti i Grunt del rifugio. Squadra portata a 5.
  'gdf_capo_marino': {
    sprite: 'Lorenzo', ritratto: 'Lorenzo',
    classe: 'Comandante GdF', nome: 'Lorenzo',
    squadra: [
      { id: 195, livello: 75 },  // Quagsire
      { id: 134, livello: 75 },  // Vaporeon
      { id: 342, livello: 75 },  // Crawdaunt
      { id: 73,  livello: 75 },  // Tentacruel
      { id: 230, livello: 75 },  // Kingdra (l'asso)
    ],
    dialogo_prima: 'Quest\'isola è mia, e presto lo sarà pure quello che dorme sott\'acqua.',
    dialogo_dopo: 'Nun è finita qui... quello che ho svegliato nun se riaddormenta tanto facile.',
    premio: 6000,
  },

  /* ── BOSCHI DEL TUSCOLO — 18 allenatori (da ALLENATORI in data.js) ──
     sprite e "vista" vengono dall'oggetto Tiled (props). Qui: squadra + dialoghi. */

  'all-bosco-1': {
    classe: 'Coleotterista', nome: 'Bruco',
    squadra: [{ id: 10, livello: 38 }, { id: 11, livello: 39 }, { id: 14, livello: 39 }],
    dialogo_prima: 'Shhh! Stavo osservando un Metapod. Ma una bella lotta non si rifiuta mai!',
    dialogo_dopo: 'I miei insetti hanno ancora da crescere.',
    premio: 540,
  },
  'all-bosco-2': {
    classe: 'Scout', nome: 'Tita',
    squadra: [{ id: 13, livello: 39 }, { id: 14, livello: 39 }, { id: 69, livello: 39 }],
    dialogo_prima: 'Conosco ogni sentiero di questo bosco. E ogni allenatore che ci passa lo sfido!',
    dialogo_dopo: 'Mi sono perso... nella tua strategia.',
    premio: 600,
  },
  'all-bosco-3': {
    classe: 'Archeologa', nome: 'Livia',
    squadra: [{ id: 74, livello: 39 }, { id: 46, livello: 40 }],
    dialogo_prima: 'Scavo tra i ruderi del Tuscolo. Sotto la terra dei Castelli c\'è di tutto… anche guai!',
    dialogo_dopo: 'Reperti intatti, orgoglio in frantumi.',
    premio: 660,
  },
  'all-bosco-4': { ritratto: 'HIKER', sprite: 'trainer_HIKER',
    classe: 'Eremita', nome: 'Silvio',
    squadra: [{ id: 43, livello: 39 }, { id: 69, livello: 40 }, { id: 44, livello: 40 }],
    dialogo_prima: 'Vivo nel bosco da anni. I miei Pokémon Erba sono la mia famiglia. Mostrami rispetto… in battaglia!',
    dialogo_dopo: 'La natura sceglie il più forte. Oggi sei tu.',
    premio: 720,
  },
  'all-bosco-5': {
    classe: 'Botanica', nome: 'Fabia',
    squadra: [{ id: 10, livello: 39 }, { id: 46, livello: 39 }],
    dialogo_prima: 'Catalogo le piante di questi boschi. E i Pokémon che ci vivono!',
    dialogo_dopo: 'Nuova voce nel catalogo: ho perso.',
    premio: 580,
  },
  'all-bosco-6': { ritratto: 'POKEMONRANGER_F', sprite: 'trainer_POKEMONRANGER_F',
    classe: 'Ranger del parco', nome: 'Saveria',
    squadra: [{ id: 13, livello: 39 }, { id: 285, livello: 39 }],
    dialogo_prima: 'Proteggo questo bosco come parte del Parco Regionale. Ogni visitatore viene "testato"!',
    dialogo_dopo: 'Il test l\'hai superato.',
    premio: 600,
  },
  'all-bosco-7': {
    classe: 'Lumacaio', nome: 'Gelsomino',
    squadra: [{ id: 43, livello: 39 }, { id: 13, livello: 40 }],
    dialogo_prima: 'Colleziono lumache e Pokémon lenti ma potenti!',
    dialogo_dopo: 'Sono rimasto indietro.',
    premio: 600,
  },
  'all-bosco-8': {
    classe: 'Studente di storia', nome: 'Agostino',
    squadra: [{ id: 74, livello: 39 }, { id: 10, livello: 40 }],
    dialogo_prima: 'Studio le rovine di Tuscolo per la mia tesi. Ogni pietra ha una storia… come questa lotta!',
    dialogo_dopo: 'Capitolo difficile.',
    premio: 620,
  },
  'all-bosco-9': { ritratto: 'BUGCATCHER', sprite: 'trainer_BUGCATCHER',
    classe: 'Apicoltore', nome: 'Ciro',
    squadra: [{ id: 13, livello: 39 }, { id: 14, livello: 40 }, { id: 10, livello: 40 }],
    dialogo_prima: 'Le mie api raccolgono il polline in questi boschi. I miei Pokémon Coleottero sono altrettanto laboriosi!',
    dialogo_dopo: 'Le api sono tornate senza miele.',
    premio: 640,
  },
  'all-bosco-10': {
    classe: 'Naturalista', nome: 'Palmiro',
    squadra: [{ id: 285, livello: 40 }, { id: 46, livello: 40 }],
    dialogo_prima: 'Studio l\'ecosistema dei boschi tuscolani da cinque anni. I Pokémon funghi sono i miei preferiti!',
    dialogo_dopo: 'L\'equilibrio si è rotto.',
    premio: 640,
  },
  'all-bosco-11': {
    classe: 'Gitante domenicale', nome: 'Ermete',
    squadra: [{ id: 43, livello: 38 }, { id: 161, livello: 38 }],
    dialogo_prima: 'Ogni domenica vengo qui a passeggiare. E ogni domenica sfido chi trovo!',
    dialogo_dopo: 'Domenica storta.',
    premio: 660,
  },
  'all-bosco-12': {
    classe: 'Cercatore di funghi', nome: 'Oreste',
    squadra: [{ id: 46, livello: 38 }, { id: 285, livello: 39 }],
    dialogo_prima: 'I funghi più rari crescono vicino ai Pokémon. E io li trovo tutti!',
    dialogo_dopo: 'Fungo avvelenato.',
    premio: 680,
  },
  'all-bosco-13': {
    classe: 'Arrampicatrice di rovine', nome: 'Ezia',
    squadra: [{ id: 74, livello: 38 }, { id: 13, livello: 39 }],
    dialogo_prima: 'Salgo sulle mura del teatro romano ogni giorno. Sono il re di queste rovine!',
    dialogo_dopo: 'Sono caduto.',
    premio: 680,
  },
  'all-bosco-14': {
    classe: 'Fotografo naturalista', nome: 'Serafino',
    squadra: [{ id: 10, livello: 39 }, { id: 11, livello: 39 }],
    dialogo_prima: 'Fotografo i Pokémon selvatici di questo bosco. E quando non trovo soggetti, sfido gli allenatori!',
    dialogo_dopo: 'Foto mossa.',
    premio: 700,
  },
  'all-bosco-15': {
    classe: 'Professore universitario', nome: 'Viterbese',
    squadra: [{ id: 43, livello: 39 }, { id: 187, livello: 39 }],
    dialogo_prima: 'Faccio tesi sulle rovine del Tuscolo. Ho scoperto che alcuni Pokémon vivono nelle rovine stesse!',
    dialogo_dopo: 'La tesi si complica.',
    premio: 700,
  },
  'all-bosco-16': { ritratto: 'POKEMONRANGER_M', sprite: 'trainer_POKEMONRANGER_M',
    classe: 'Guardia del parco', nome: 'Timoteo',
    squadra: [{ id: 74, livello: 38 }, { id: 46, livello: 39 }, { id: 13, livello: 39 }],
    dialogo_prima: 'Sorvegliate! Questo bosco è protetto. E i Pokémon che vivono qui pure!',
    dialogo_dopo: 'Il parco è tuo ora.',
    premio: 720,
  },
  'all-bosco-17': {
    classe: 'Avventuriero', nome: 'Brenno',
    squadra: [{ id: 44, livello: 43 }, { id: 11, livello: 43 }],
    dialogo_prima: 'Esploro questi boschi in cerca di segreti. E ogni tanto trovo un allenatore valido!',
    dialogo_dopo: 'Il segreto oggi eri tu.',
    premio: 720,
  },
  'all-bosco-18': {
    classe: 'Druida', nome: 'Quirino',
    squadra: [{ id: 46, livello: 43 }, { id: 44, livello: 43 }, { id: 285, livello: 43 }],
    dialogo_prima: 'Questi boschi sono sacri. Sono il guardiano delle rovine del Tuscolo. Dovrai superare me!',
    dialogo_dopo: 'Le rovine ti riconoscono.',
    premio: 740,
  },
  // Sess. 1 ott 2026: era piazzato su Tiled (tuscolo_interno_1.tmj) con lo
  // stesso id di 'all-bosco-3' per errore — battendo uno si marcavano come
  // battuti entrambi. Separato con id proprio, tenuta la battuta che Luca
  // aveva già scritto in Tiled (proprietà "dialogo", mai letta per i trainer).
  'all-bosco-19': {
    classe: 'Coleotterista', nome: 'Tebaldo',
    squadra: [{ id: 13, livello: 39 }, { id: 48, livello: 40 }],
    dialogo_prima: '"Sono arrivato prima io, i Barbecue sono miei!"',
    dialogo_dopo: 'Il barbecue te lo sei guadagnato.',
    premio: 620,
  },

  // Versante est del Tuscolo (8 dic 2026, mappa nuova tuscolo_versante.tmj)
  'all-bosco-20': {
    classe: 'Escursionista', nome: 'Gaspare',
    squadra: [{ id: 74, livello: 40 }, { id: 95, livello: 40 }],
    dialogo_prima: 'Ho salito il versante con tre panini e due Pokémon di roccia. Dai, un incontro prima di pranzo!',
    dialogo_dopo: 'Mi hai tolto pure l\'appetito.',
    premio: 640,
  },
  'all-bosco-21': {
    classe: 'Pastorella', nome: 'Ornella',
    squadra: [{ id: 179, livello: 40 }, { id: 183, livello: 40 }],
    dialogo_prima: 'Qui sul prato alto le mie pecorelle stanno benissimo. Vieni a conoscerle!',
    dialogo_dopo: 'Sei forte. Come il vento del Tuscolo.',
    premio: 660,
  },
  // Sentiero del Trekking per la Croce (Rovine del Tuscolo, montagna): allenatori in salita
  'all-bosco-22': {
    classe: 'Escursionista', nome: 'Gianni',
    squadra: [{ id: 74, livello: 39 }, { id: 95, livello: 40 }],
    dialogo_prima: 'Il trekking per la Croce comincia qui. E finisce con una lotta!',
    dialogo_dopo: 'Va bene, passa pure.',
    premio: 700,
  },
  'all-bosco-23': {
    classe: 'Escursionista', nome: 'Sandro',
    squadra: [{ id: 66, livello: 39 }, { id: 75, livello: 40 }],
    dialogo_prima: 'Ho le gambe allenate da mille scale. E i miei Pokémon pure!',
    dialogo_dopo: 'Che fiato che hai.',
    premio: 700,
  },
  'all-bosco-24': { ritratto: 'HIKER', sprite: 'trainer_HIKER',
    classe: 'Boscaiolo', nome: 'Tullio',
    squadra: [{ id: 104, livello: 40 }, { id: 111, livello: 41 }],
    dialogo_prima: 'Taglio legna da una vita. Ora taglio anche te!',
    dialogo_dopo: 'Il mio ascia non basta.',
    premio: 720,
  },
  'all-bosco-25': {
    classe: 'Pastore', nome: 'Nando',
    squadra: [{ id: 179, livello: 40 }, { id: 84, livello: 41 }],
    dialogo_prima: 'Le pecore salgono fin quassù. E io con loro!',
    dialogo_dopo: 'Brava gente, questi forestieri.',
    premio: 720,
  },
  'all-bosco-26': {
    classe: 'Escursionista', nome: 'Mirko',
    squadra: [{ id: 27, livello: 40 }, { id: 104, livello: 41 }],
    dialogo_prima: "Mi hanno detto che in cima c'è una grotta. Ti fermo io!",
    dialogo_dopo: 'Allora sali pure.',
    premio: 740,
  },
  'all-bosco-27': {
    classe: 'Escursionista', nome: 'Fiorello',
    squadra: [{ id: 41, livello: 40 }, { id: 42, livello: 41 }],
    dialogo_prima: 'Il sentiero è lungo, ma ogni gradone ha il suo allenatore.',
    dialogo_dopo: 'Un gradone in meno per te.',
    premio: 740,
  },
  'all-bosco-28': {
    classe: 'Alpinista', nome: 'Bruna',
    squadra: [{ id: 75, livello: 41 }, { id: 95, livello: 42 }],
    dialogo_prima: 'Roccia e fatica: la mia vita. Preparati!',
    dialogo_dopo: 'Mi hai scalato in un attimo.',
    premio: 760,
  },
  'all-bosco-29': { ritratto: 'PICNICKER', sprite: 'trainer_PICNICKER',
    classe: 'Alpinista', nome: 'Greta',
    squadra: [{ id: 74, livello: 41 }, { id: 185, livello: 42 }],
    dialogo_prima: 'Da qui si vede tutta Roma. Ma tu guarda me!',
    dialogo_dopo: 'Quanta grinta.',
    premio: 760,
  },
  'all-bosco-30': { ritratto: 'HIKER', sprite: 'trainer_HIKER',
    classe: 'Eremita', nome: 'Fra\' Gelso',
    squadra: [{ id: 96, livello: 42 }, { id: 97, livello: 42 }],
    dialogo_prima: 'Medito qui da anni. Il silenzio si rompe solo con una lotta.',
    dialogo_dopo: 'Pace sia con te.',
    premio: 780,
  },
  'all-bosco-31': {
    classe: 'Custode della croce', nome: 'Alfio',
    squadra: [{ id: 105, livello: 42 }, { id: 68, livello: 43 }],
    dialogo_prima: 'Chi arriva alla grotta deve prima battere me!',
    dialogo_dopo: 'La croce è tua. Entra pure.',
    premio: 900,
  },

  /* ── BOSCHETTO SEGRETO (post-Lega) — allenatori FORTI (Lv 58-62) ── */
  /* ── FAMIGLIA DEL RISTORANTE DI VIA DEI LAGHI (sess. 5 ott 2026) — sfida
     a 4 consecutivi stile Grotta del Vulcano (catena "prossimaLotta", stesso
     meccanismo: si passa al successivo SOLO vincendo, nessun flag/premio
     intermedio, tutto scatta sull'ultimo). Livelli coerenti con la zona
     (tra 8ª palestra e Campione, vedi calibrazione di oggi). Vinta tutta la
     catena: `flagVittoria: 'famiglia_laghi_sconfitta'` sull'ultimo (papà)
     sblocca il "guaritore laghi" che dà il buono bici (dati/npc.js). ── */
  'famiglia_laghi_1': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 5,
    classe: 'Figlio di famiglia', nome: 'Dario',
    squadra: [
      { id: 55,  livello: 38 },  // Golduck
      { id: 99,  livello: 38 },  // Kingler
      { id: 119, livello: 39 },  // Seaking
    ],
    dialogo_prima: 'Vuoi mangiare qui? Prima devi passare da noi. Comincio io!',
    dialogo_dopo: 'Niente male. Ma la famiglia non finisce qui — tocca a mamma.',
    prossimaLotta: 'famiglia_laghi_2',
    premio: 2800,
  },
  'famiglia_laghi_2': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 5,
    classe: 'Madre di famiglia', nome: 'Rosanna',
    squadra: [
      { id: 80,  livello: 39 },  // Slowbro
      { id: 171, livello: 39 },  // Lanturn
      { id: 73,  livello: 41 },  // Tentacruel
    ],
    dialogo_prima: 'Hai battuto mio figlio? Vediamo come te la cavi con sua madre.',
    dialogo_dopo: 'Brava/o. Ora però c\'è il nonno — lui pesca qui da prima che nascessi tu.',
    prossimaLotta: 'famiglia_laghi_3',
    premio: 3000,
  },
  'famiglia_laghi_3': {
    sprite: 'trainer_FISHERMAN', ritratto: 'FISHERMAN', vista: 5,
    classe: 'Nonno di famiglia', nome: 'Marcello',
    squadra: [
      { id: 340, livello: 41 },  // Whiscash
      { id: 272, livello: 42 },  // Ludicolo
      { id: 195, livello: 41 },  // Quagsire
    ],
    dialogo_prima: 'Eh eh, sei arrivato fin qui. Vediamo se sai nuotare anche in lotta.',
    dialogo_dopo: 'Bella sfida! Ma l\'ultima parola spetta a mio figlio: il capocuoco in persona.',
    prossimaLotta: 'famiglia_laghi_4',
    premio: 3200,
  },
  'famiglia_laghi_4': {
    sprite: 'trainer_COOLTRAINER_M', ritratto: 'trainer_COOLTRAINER_M', vista: 5,
    classe: 'Capocuoco', nome: 'Massimo',
    squadra: [
      { id: 350, livello: 43 },  // Milotic
      { id: 130, livello: 44 },  // Gyarados
      { id: 121, livello: 44 },  // Starmie
    ],
    dialogo_prima: 'Hai battuto tutta la mia famiglia. Io sono l\'ultimo, e cucino meglio di quanto lotto — ma lotto comunque bene.',
    dialogo_dopo: 'Complimenti davvero. Vai a parlare col guaritore qui fuori, ha qualcosa per te.',
    flagVittoria: 'famiglia_laghi_sconfitta',
    premio: 4000,
  },

  'all-boschetto-1': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 4,
    classe: 'Veterano', nome: 'Egidio',
    squadra: [
      { id: 212, livello: 79 }, { id: 127, livello: 79 }, { id: 205, livello: 80 },
      { id: 291, livello: 80 }, { id: 214, livello: 81 },
    ],
    dialogo_prima: 'Hai battuto la Lega? Qui dentro non fa colpo su nessuno. In guardia!',
    dialogo_dopo: 'Forte. Ma Simone, là in fondo, è un\'altra storia.',
    premio: 3000,
  },
  'all-bosch-2': {
    sprite: 'trainer_POKEMONRANGER_F', ritratto: 'POKEMONRANGER_F', vista: 5,
    classe: 'Ranger', nome: 'Ortensia',
    squadra: [
      { id: 45, livello: 80 }, { id: 26, livello: 80 }, { id: 254, livello: 81 },
      { id: 286, livello: 81 }, { id: 197, livello: 82 },
    ],
    dialogo_prima: 'Il bosco protegge i suoi segreti. Io proteggo il bosco.',
    dialogo_dopo: 'Le radici ti hanno accettato.',
    premio: 3100,
  },
  'all-bosch-3': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 4,
    classe: 'Falconiere', nome: 'Tullio',
    squadra: [
      { id: 22, livello: 80 }, { id: 227, livello: 81 }, { id: 178, livello: 81 },
      { id: 277, livello: 81 }, { id: 142, livello: 82 },
    ],
    dialogo_prima: 'I miei rapaci sorvolano il Tuscolo da generazioni. Niente li sorprende.',
    dialogo_dopo: 'Hai occhi più acuti dei miei falchi.',
    premio: 3200,
  },
  'all-bosch-4': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 5,
    classe: 'Entomologo', nome: 'Casimiro',
    squadra: [
      { id: 212, livello: 81 }, { id: 214, livello: 81 }, { id: 348, livello: 82 },
      { id: 31, livello: 82 }, { id: 34, livello: 82 }, { id: 306, livello: 83 },
    ],
    dialogo_prima: 'In questi boschi vivono insetti che non troverai da nessun\'altra parte. E sono temibili!',
    dialogo_dopo: 'La tua squadra ha un\'armonia rara.',
    premio: 3400,
  },

  /* ── IL SOLITARIO — campione leggendario del boschetto (post-Lega).
     Ha un nome vero, Simone (richiesta di Luca, sess. 19 set 2026): l'NPC
     che appare DOPO averlo battuto (dati/npc.js, 'il_solitario_post') lo usa
     già da allora, ma QUESTA entry (la lotta vera) era rimasta indietro —
     corretto il 5 ottobre 2026, stessa richiesta ripetuta da Luca.
     È L'ALLENATORE PIÙ FORTE DEL GIOCO (31 dic 2026, scelta di Luca): nessun
     altro in questo file deve superare il livello del suo Celebi. ── */
  'il_solitario': {
    sprite: 'Simone', ritratto: 'Simone', vista: 1,
    classe: 'Campione', nome: 'Simone',
    squadra: [
      { id: 376, livello: 94, mosse: ['meteor-mash', 'earthquake', 'psychic', 'rock-slide'] },        // Metagross
      { id: 149, livello: 94, mosse: ['dragon-claw', 'extreme-speed', 'earthquake', 'thunder-punch'] }, // Dragonite
      { id: 350, livello: 95, mosse: ['surf', 'ice-beam', 'toxic', 'recover'], prediligeCura: true },  // Milotic
      { id: 248, livello: 96, mosse: ['rock-slide', 'crunch', 'earthquake', 'fire-blast'] },           // Tyranitar
      { id: 373, livello: 96, mosse: ['dragon-claw', 'flamethrower', 'earthquake', 'aerial-ace'] },    // Salamence
      { id: 251, livello: 98, mosse: ['psychic', 'giga-drain', 'ancient-power', 'recover'], prediligeCura: true },  // Celebi (l'asso)
    ],
    oggettiCura: [{ chiave: 'curatotale', quantita: 4 }],
    dialogo_prima: 'Hai attraversato tutto il Tuscolo per arrivare fin qui. Bene. Allora sei pronto.',
    dialogo_dopo: 'Anni di allenamento in silenzio. E tu li hai superati tutti. Questo bosco ha qualcosa di speciale. Ora puoi sentirlo anche tu.',
    premio: 0,
  },

  /* ── RIVALI IN GIRO PER IL MONDO (sess. 28 set 2026) ── Luca ha piazzato
     ENTRAMBI i rivali (Green/uomo, Blue/donna) su più mappe lungo il path, ognuno
     con la propria sequenza di "tappa" (1=primo incontro, 2=secondo, …) —
     restano tutti e due sfidabili per tutta la partita, non solo quello scelto
     come difficoltà nel laboratorio. Niente `sprite`/`nome`/`classe` fissi qui:
     arrivano da soli dall'oggetto Tiled (ev.props.sprite = "RIVALE_UOMO"/
     "RIVALE_DONNA", tradotto in RIVALE_1/Rivale_2 da ALIAS_SPRITE) e vengono
     risolti a runtime da rivaleDaSprite() (js/app.js) — vedi _avviaLottaTrainer
     in js/map.js. `rivale:true` fa costruire la squadra da costruisciSquadraRivale
     in base alla `tappa` letta dall'oggetto Tiled; `squadra` qui sotto è solo il
     fallback se un oggetto viene piazzato senza quella proprietà. */
  'rivale_percorso_1': {
    vista: 6,
    rivale: true,
    flagVittoria: 'rivale_percorso_1_battuto',
    dialogo_prima: 'Ehi, fermo lì! Pensavi di lasciarmi indietro così facilmente?',
    dialogo_dopo: 'Uffa! Va bene, va bene… ci riprovo più avanti.',
    squadra: [
      { id: 16, livello: 14 },   // Pidgey
    ],
    premio: 500,
  },

  // Percorso 1b (biforcazione di Percorso 1, mappa rigenerata da Luca il 6
  // ott 2026 — oggetto Tiled type "trainer" id "rivale_percorso1b", tappa 1
  // già impostata sull'oggetto). Stesso schema di rivale_percorso_1.
  'rivale_percorso1b': {
    vista: 6,
    rivale: true,
    flagVittoria: 'rivale_percorso1b_battuto',
    dialogo_prima: 'Ah, sei passato per di qua! Pensavi di evitarmi prendendo questa strada?',
    dialogo_dopo: 'Mh! Va bene, per questa volta passa. Alla prossima sarò pronto.',
    squadra: [
      { id: 16, livello: 14 },   // Pidgey (fallback se manca "tappa" sull'oggetto)
    ],
    premio: 500,
  },

  // Sess. 1 ott 2026: prima qui c'era un oggetto trigger_rivale rotto (senza
  // "id" proprio, puntava di default al rivale di fine gioco Tuscolo, livello
  // 60, alla 2ª palestra) — Luca l'aveva cancellato. Ricreato con dati propri.
  'rivale_grottaferrata': {
    vista: 6,
    rivale: true,
    flagVittoria: 'rivale_grottaferrata_battuto',
    dialogo_prima: 'Ti stavo aspettando all\'Abbazia. Vediamo se la prima Medaglia ti ha dato alla testa!',
    dialogo_dopo: 'Mh. Fortuna che ci sono altre palestre per rifarmi.',
    squadra: [
      { id: 16, livello: 22 },
    ],
    premio: 700,
  },

  'rivale_monteporzio': {
    vista: 6,
    rivale: true,
    flagVittoria: 'rivale_monteporzio_battuto',
    dialogo_prima: 'Ti stavo aspettando qui a Monte Porzio. Vediamo se hai imparato qualcosa lungo la strada!',
    dialogo_dopo: 'Bah. Va bene così, ma non pensare sia finita qui.',
    squadra: [
      { id: 17, livello: 34 },
      { id: 261, livello: 34 },
    ],
    premio: 1100,
  },

  "rivale_LAGO DI ALBANO": {
    vista: 6,
    rivale: true,
    flagVittoria: 'rivale_lago_albano_battuto',
    dialogo_prima: 'Che vista, eh? Peccato che tra un attimo penserai solo a difenderti.',
    dialogo_dopo: 'Il lago ti ha ammorbidito il cervello? Ci risentiamo.',
    squadra: [
      { id: 17, livello: 46 },
      { id: 262, livello: 46 },
      { id: 64,  livello: 46 },
    ],
    premio: 1400,
  },

  'rivale_ALBANO': {
    vista: 6,
    rivale: true,
    flagVittoria: 'rivale_albano_battuto',
    dialogo_prima: 'Albano, eh? Bel posto per un\'altra batosta.',
    dialogo_dopo: 'Cresci in fretta, lo ammetto. Ma io pure.',
    squadra: [
      { id: 17, livello: 42 },
      { id: 262, livello: 42 },
      { id: 64,  livello: 42 },
    ],
    premio: 1400,
  },

  'rivale_ARICCIA_DONNA': {
    vista: 6,
    rivale: true,
    flagVittoria: 'rivale_ariccia_battuto',
    dialogo_prima: 'Con la Sagra in corso nessuno mi guarda due volte… tranne te, a quanto pare.',
    dialogo_dopo: 'Vai pure. Ma a Colonna non sarò così clemente.',
    squadra: [
      { id: 18,  livello: 61 },
      { id: 262, livello: 61 },
      { id: 65,  livello: 61 },
      { id: 282, livello: 61 },
    ],
    premio: 1700,
  },

  /* ── RIVALE (Tuscolo) — trainer visibile con linea visiva ──
     In Tiled: oggetto type "trainer" id "rivale_tuscolo" (oppure "trigger_rivale",
     che il motore converte). Con "vista" scatta appena incroci il suo sguardo. */
  'rivale_tuscolo': {
    vista: 5,
    rivale: true,               // squadra dinamica per "tappa" (l'asso è lo starter)
    flagVittoria: 'rivale_tuscolo_battuto',
    dialogo_prima: 'Eh, ti ho beccato! Pensavi di attraversare il MIO Tuscolo senza salutarmi? Forza, fammi vedere quanto vali!',
    squadra: [                  // fallback se manca la prop "tappa"
      { id: 16,  livello: 36 },   // Pidgey
      { id: 261, livello: 36 },   // Poochyena
      { id: 19,  livello: 37 },   // Rattata
    ],
    dialogo_dopo: 'Ma daiii! Possibile?! …Vabbè, ci rivediamo più avanti. E sarò più forte!',
    premio: 1000,
  },

  /* ── PERCORSO 2 — castagneti collinari (Frascati Est → Grottaferrata), Lv 15-19 (richiesta Luca 9 ott 2026: livelli tra Donnie e Igino) ── */

  'all-p2-1': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 4,
    classe: 'Coleotterista', nome: 'Tonino',
    squadra: [ { id: 13, livello: 17 }, { id: 10, livello: 18 } ],
    dialogo_prima: 'Tra \'sti castagni ce stanno certi insetti! Guarda che ho acchiappato!',
    dialogo_dopo: 'Eh, i miei so\' ancora piccoletti.',
    premio: 280,
  },
  'all-p2-2': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 5,
    classe: 'Bambina', nome: 'Rosa',
    squadra: [ { id: 16, livello: 18 }, { id: 183, livello: 19 } ],
    dialogo_prima: 'Vengo qui a raccogliere le castagne con i miei Pokémon! Giochi con noi?',
    dialogo_dopo: 'Uffa, hai vinto. Però le castagne le tengo io!',
    premio: 320,
  },
  'all-p2-3': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 4,
    classe: 'Pivello', nome: 'Saverio',
    squadra: [ { id: 19, livello: 19 }, { id: 32, livello: 19 } ],
    dialogo_prima: 'Sto sentiero porta a Grottaferrata, ma prima passi da me!',
    dialogo_dopo: 'E mo\' che faccio, ci ripenso a tutto.',
    premio: 360,
  },
  'all-p2-4': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 5,
    classe: 'Pic-nic', nome: 'Carla',
    squadra: [ { id: 29, livello: 19 }, { id: 43, livello: 20 }, { id: 187, livello: 20 } ],
    dialogo_prima: 'Che bel posto per un pranzo all\'aperto! Ma prima... una sfida!',
    dialogo_dopo: 'Vabbè, almeno il panino me lo godo.',
    premio: 400,
  },
  'all-p2-5': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Montanaro', nome: 'Peppe',
    squadra: [ { id: 74, livello: 20 }, { id: 179, livello: 21 } ],
    dialogo_prima: 'Queste colline le conosco a memoria. E i miei Pokémon pure!',
    dialogo_dopo: 'Forte \'sto ragazzino. Buona salita!',
    premio: 440,
  },
  'all-p2-6': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 5,
    classe: 'Esploratore', nome: 'Furio',
    squadra: [ { id: 261, livello: 20 }, { id: 273, livello: 21 }, { id: 16, livello: 21 } ],
    dialogo_prima: 'Ultimo prima di Grottaferrata! Se mi batti, sei pronto per la palestra Psico.',
    dialogo_dopo: 'Battuto in piena regola. Vai pure, il capopalestra ti aspetta!',
    premio: 480,
  },

  /* ── PERCORSO 2 — Via Frascati → Grottaferrata, Lv 15-19 (sess. 29 set 2026, livelli aggiornati 9 ott 2026) ──
     6 allenatori GIÀ piazzati su Tiled (percorso_2.tmj, id "all-fg-1".."all-fg-6")
     ma SENZA nessuna voce qui: DATI_TRAINER[id] tornava undefined e
     _avviaLottaTrainer li saltava in silenzio — presenti sulla mappa ma
     impossibili da sfidare. Dati/dialoghi recuperati dal vecchio elenco
     lat/lon in js/data.js (RIVALE_TAPPE ecc., pre-Tiled, mai più letto dal
     motore) e riportati qui in formato vero. */
  'all-fg-1': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 4,
    classe: 'Escursionista', nome: 'Graziano',
    squadra: [{ id: 16, livello: 12 }, { id: 19, livello: 14 }],
    dialogo_prima: 'Scendo da Frascati a Grottaferrata a piedi ogni giorno. Tu fai lo stesso? Allora sfida!',
    dialogo_dopo: 'Sentiero libero.',
    premio: 380,
  },
  'all-fg-2': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 5,
    classe: 'Raccoglitrice', nome: 'Iva',
    squadra: [{ id: 43, livello: 14 }, { id: 187, livello: 14 }],
    dialogo_prima: 'Raccolgo olive e castagne su questa collina. E alleno Pokémon Erba tra un raccolto e l\'altro!',
    dialogo_dopo: 'Raccolta magra.',
    premio: 400,
  },
  'all-fg-3': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 15,
    classe: 'Paesaggista', nome: 'Erminio',
    squadra: [{ id: 163, livello: 15 }, { id: 69, livello: 15 }],
    dialogo_prima: 'Dipingo i paesaggi dei Castelli. Questo tratto è bellissimo. Tu invece sei un ostacolo!',
    dialogo_dopo: 'Aggiunto alla tela come vincitore.',
    premio: 420,
  },
  'all-fg-4': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 5,
    classe: 'Ciclista', nome: 'Pio',
    squadra: [{ id: 163, livello: 16 }, { id: 16, livello: 16 }],
    dialogo_prima: 'Scendo in bici! Non frenare, sfida!',
    dialogo_dopo: 'Frenata d\'emergenza.',
    premio: 440,
  },
  'all-fg-5': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 4,
    classe: 'Contadina', nome: 'Assuntina',
    squadra: [{ id: 43, livello: 16 }, { id: 44, livello: 17 }],
    dialogo_prima: 'Coltivo questo terreno da una vita. E alleno Pokémon Erba come coltivo: con amore e forza!',
    dialogo_dopo: 'Il campo cede.',
    premio: 460,
  },
  'all-fg-6': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 5,
    classe: 'Turista con mappa', nome: 'Rudolf',
    squadra: [{ id: 161, livello: 17 }, { id: 263, livello: 17 }],
    dialogo_prima: 'Sto cercando l\'Abbazia di San Nilo sulla mappa. Mentre aspetto ti sfido!',
    dialogo_dopo: 'Almeno ho trovato un\'altra cosa.',
    premio: 480,
  },
  // 7° allenatore aggiunto da Luca più avanti sul percorso (sess. 14 ott
  // 2026): l'oggetto Tiled era un copia-incolla di "all-fg-1" con l'id MAI
  // aggiornato (stesso tipo di bug già capitato più volte questa sessione:
  // due allenatori diversi che condividevano id → stato/visibilità
  // mischiati) — corretto in "all-fg-7" sull'oggetto Tiled, voce nuova qui.
  'all-fg-7': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 4,
    classe: 'Escursionista', nome: 'Romildo',
    squadra: [{ id: 19, livello: 17 }, { id: 16, livello: 19 }],
    dialogo_prima: 'Quasi a Grottaferrata! Un\'ultima sfida prima di arrivare?',
    dialogo_dopo: 'Ci vediamo in città, allora.',
    premio: 480,
  },

  /* ── PERCORSO 3 — campagna verso il lago (Grottaferrata → Marino), Lv 9-14 ──
     8 allenatori sul tracciato + 2 nella zona laterale sbloccabile con MN Forza
     (all-gm-extra-1/2). Squadre e livelli da PROMPT_CLAUDE_CODE_aggiornamenti (Mod 2A). */
  /* ── Da Grottaferrata a Marino: quattro in più (1 gen 2027), per arrivare pronti a Matilde ── */
  'all-p3-6': {
    sprite: 'trainer_AROMALADY', ritratto: 'AROMALADY', vista: 5,
    classe: 'Fioraia', nome: 'Iolanda',
    squadra: [ { id: 315, livello: 22 }, { id: 44, livello: 22 } ],
    dialogo_prima: 'Questi fiori li porto a Marino, per la fontana. Tu che passi di corsa: fermati e annusa la mia squadra!',
    dialogo_dopo: 'Mi hai sfiorito il mazzo. Vabbè, l\'acqua della palestra lo rimette in piedi.',
    premio: 350,
  },
  'all-p3-7': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Oreste',
    squadra: [ { id: 58, livello: 23 }, { id: 261, livello: 24 } ],
    dialogo_prima: 'Dormo in tenda qui da tre notti, per allenarmi prima di Matilde. Mi fai da ripasso?',
    dialogo_dopo: 'Altre tre notti in tenda, mi sa.',
    premio: 380,
  },
  'marino-strada-1': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 3,
    classe: 'Vignaiolo', nome: 'Ottavio',
    squadra: [ { id: 213, livello: 25 }, { id: 70, livello: 25 } ],
    dialogo_prima: 'Il mio Shuckle fa fermentare le bacche nel guscio. Annata ottima! Ti va un assaggio di lotta?',
    dialogo_dopo: 'Sapeva di tappo. Capita anche alle cantine migliori.',
    premio: 420,
  },
  'marino-strada-2': {
    sprite: 'trainer_FISHERMAN', ritratto: 'FISHERMAN', vista: 4,
    classe: 'Pescatore', nome: 'Nazzareno',
    squadra: [ { id: 98, livello: 24 }, { id: 222, livello: 25 } ],
    dialogo_prima: 'Matilde usa l\'Acqua, e pure io. Se affoghi con me, in palestra non ci entrare proprio!',
    dialogo_dopo: 'Nuoti bene! Allora vai: lassù l\'acqua è più alta.',
    premio: 420,
  },
  'all-gm-1': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 4,
    classe: 'Pivello', nome: 'Bruno',
    squadra: [ { id: 19, livello: 20 }, { id: 16, livello: 21 } ],
    dialogo_prima: 'Ao, mica te ne vai a Marino senza passà da me! Levati dalla strada... dopo che t\'ho battuto!',
    dialogo_dopo: 'E mo\' la bici me la tengo. Tu però sei forte, ammazza.',
    premio: 320,
  },
  'all-gm-2': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 5,
    classe: 'Bambina', nome: 'Nives',
    squadra: [ { id: 35, livello: 22 }, { id: 39, livello: 23 } ],
    dialogo_prima: 'I miei Pokémon so\' tutti morbidosi! Ma non per questo perdono!',
    dialogo_dopo: 'Uffa, coccoloni ma sconfitti.',
    premio: 360,
  },
  // Livelli ricalibrati 6 ott 2026 (richiesta di Luca): Castel Gandolfo sta
  // tra la 3ª (Marino, cap 31) e la 4ª palestra (Monte Porzio, cap 38) — chi
  // è piazzato più vicino al Lago di Albano (coordinate reali sulla mappa)
  // è più forte. Prima erano rimasti ai livelli 10-13 del tutorial.
  'all-gm-3': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 4,
    classe: 'Coleotterista', nome: 'Pino',
    squadra: [ { id: 13, livello: 39 }, { id: 11, livello: 41 } ],
    dialogo_prima: 'Faccio avanti e indietro tutto il giorno a cercà bachi! Tu fermati a lottà!',
    dialogo_dopo: 'Torno a cercà i miei insetti...',
    premio: 200,
  },
  'all-gm-4': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 5,
    classe: 'Pivello', nome: 'Tonino',
    squadra: [ { id: 23, livello: 35 }, { id: 27, livello: 36 } ],
    dialogo_prima: 'Verso il lago ci stanno i Pokémon d\'acqua! Ma prima rispondi a me!',
    dialogo_dopo: 'Eh, c\'avevo i miei serpentelli pronti...',
    premio: 240,
  },
  'all-gm-5': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 5,
    classe: 'Ornitologo', nome: 'Aldo',
    squadra: [ { id: 16, livello: 37 }, { id: 41, livello: 38 } ],
    dialogo_prima: 'I miei uccelli volteggiano su tutta la valle! Vediamo se li acchiappi!',
    dialogo_dopo: 'Hanno volato basso oggi, eh.',
    premio: 260,
  },
  // Percorso 3 (1 gen 2027): prima qui c'erano gli stessi id di Castel Gandolfo
  // (all-gm-3/4/5), e quando quelli sono saliti a Lv 35-41 sono saliti anche qui.
  'all-p3-3': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 5,
    classe: 'Coleotterista', nome: 'Ennio',
    squadra: [ { id: 11, livello: 21 }, { id: 14, livello: 21 } ],
    dialogo_prima: 'Tra questi filari i bozzoli li conto io, uno per uno. Pure quella Ball laggiù è sotto sorveglianza!',
    dialogo_dopo: 'E va bene, prendi la Ball. Ma i bozzoli non me li svegliare.',
    premio: 330,
  },
  'all-p3-4': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 4,
    classe: 'Pivello', nome: 'Manlio',
    squadra: [ { id: 23, livello: 21 }, { id: 27, livello: 22 } ],
    dialogo_prima: 'Dal parcheggione escono tutti da qui, convinti d\'aver trovato la scorciatoia. La scorciatoia ha un pedaggio: me!',
    dialogo_dopo: 'Passa pure. Comunque non era una scorciatoia.',
    premio: 340,
  },
  'all-p3-5': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 5,
    classe: 'Ornitologo', nome: 'Fausto',
    squadra: [ { id: 16, livello: 22 }, { id: 21, livello: 22 } ],
    dialogo_prima: 'Dove si incontrano due strade passano tutti: uccelli, ciclisti e sfidanti. Tu a occhio sei del terzo tipo!',
    dialogo_dopo: 'Hanno volato basso oggi, eh.',
    premio: 350,
  },
  'all-gm-6': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 4,
    classe: 'Bambina', nome: 'Gilda',
    squadra: [ { id: 52, livello: 22 }, { id: 54, livello: 23 } ],
    dialogo_prima: 'Il mio gattino e il mio papero ti faranno vedere i sorci verdi!',
    dialogo_dopo: 'Vabbè, hai vinto. Ma sono carini lo stesso!',
    premio: 360,
  },
  'all-gm-7': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 5,
    classe: 'Pivello', nome: 'Saro',
    squadra: [ { id: 60, livello: 23 }, { id: 118, livello: 24 } ],
    dialogo_prima: 'Già che siamo vicino all\'acqua, t\'ammollo con i miei!',
    dialogo_dopo: 'M\'hai asciugato l\'entusiasmo.',
    premio: 380,
  },
  'all-gm-8': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 5,
    classe: 'Ornitologo', nome: 'Romeo',
    squadra: [ { id: 41, livello: 23 }, { id: 42, livello: 24 } ],
    dialogo_prima: 'L\'ultimo prima di Marino! Se passi me, sei pronto per la Fontana!',
    dialogo_dopo: 'Battuto. Vai, a Marino t\'aspetta il capopalestra Matilde.',
    premio: 380,
  },
  // Zona laterale — sbloccabile con MN Forza (oltre il masso 'masso_p3_1')
  'all-gm-extra-1': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 4,
    classe: 'Pivello', nome: 'Cesare',
    squadra: [ { id: 74, livello: 40 }, { id: 75, livello: 41 } ],
    dialogo_prima: 'Hai spostato il masso?! Bravo! Allora sei abbastanza tosto per me!',
    dialogo_dopo: 'Forte come \'na roccia, sei.',
    premio: 780,
  },
  'all-gm-extra-2': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 8,
    classe: 'Bambina', nome: 'Loredana',
    squadra: [ { id: 183, livello: 41 }, { id: 184, livello: 42 } ],
    dialogo_prima: 'Pochi arrivano fin qua! Ti meriti una sfida vera!',
    dialogo_dopo: 'Complimenti, te lo sei guadagnato l\'angolino segreto.',
    premio: 800,
  },

  /* ── VIA DEI LAGHI — la strada che collega Castel Gandolfo, Lago Albano,
     Lago di Nemi, Percorso 4/5 e l'Osservatorio. 23 allenatori in tutto:
     gli 8 già piazzati sulla mappa (via_laghi_trainer_1..8, senza dati fino
     ad ora) + 15 nuovi (via_laghi_trainer_9..23, oggetti aggiunti nel .tmj
     ridistribuiti il 1 gen 2027 con la mappa nuova: sette fanno la guardia a un
     oggetto, gli altri hanno un posto legato a quello che dicono). ── */
  'via_laghi_trainer_1': {
    sprite: 'trainer_SAILOR', ritratto: 'SAILOR', vista: 6,
    classe: 'Marinaio', nome: 'Raul',
    squadra: [ { id: 54, livello: 28 }, { id: 118, livello: 30 }, { id: 61, livello: 32 } ],
    dialogo_prima: 'Laggiù c\'è il Lago Albano, qui c\'è la Via dei Laghi. Io so\' marinaio pure in salita: fammi vede\' come tieni er timone!',
    dialogo_dopo: 'M\'hai mannato a fondo. Occhio più avanti: dal bivio in poi la strada se fa seria.',
    premio: 780,
  },
  'via_laghi_trainer_2': {
    sprite: 'trainer_FISHERMAN', ritratto: 'FISHERMAN', vista: 5,
    classe: 'Pescatore', nome: 'Nevio',
    squadra: [ { id: 129, livello: 36 }, { id: 98, livello: 38 }, { id: 341, livello: 41 } ],
    dialogo_prima: 'Shhh! Ce metto \'na vita a trovà \'n laghetto che nun conosce nessuno... e quello lì nell\'erba è mio, l\'ho visto prima io!',
    dialogo_dopo: 'E va bene, pijatelo. Ma \'sto posto nun lo di\' a nessuno, eh?',
    premio: 720,
  },
  'via_laghi_trainer_3': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Ferruccio',
    squadra: [ { id: 74, livello: 36 }, { id: 66, livello: 38 }, { id: 95, livello: 41 } ],
    dialogo_prima: 'Fermati un attimo e guarda: a destra Nemi, a sinistra Albano. Visto? Bene. Adesso lotta!',
    dialogo_dopo: 'Chi cammina piano arriva lontano. Chi lotta come te arriva pure prima.',
    premio: 780,
  },
  'via_laghi_trainer_4': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 6,
    classe: 'Motociclista', nome: 'Italo',
    squadra: [ { id: 109, livello: 34 }, { id: 88, livello: 36 }, { id: 100, livello: 38 } ],
    dialogo_prima: 'Qua so\' tutte curve e io vado dritto! Se voi passà, prima me devi sorpassà!',
    dialogo_dopo: 'Ho preso la curva larga. Succede pure ai mejo.',
    premio: 780,
  },
  'via_laghi_trainer_5': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Renzo',
    squadra: [ { id: 19, livello: 32 }, { id: 27, livello: 35 }, { id: 263, livello: 37 } ],
    dialogo_prima: 'Altolà! Dietro de me c\'è la scorta der campeggio. La notte qua girano certi Pokémon affamati...',
    dialogo_dopo: 'Ho capito, ho capito. Quello che sta tra i sassi te lo sei guadagnato.',
    premio: 660,
  },
  'via_laghi_trainer_6': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 4,
    classe: 'Escursionista', nome: 'Ines',
    squadra: [ { id: 43, livello: 34 }, { id: 69, livello: 36 }, { id: 273, livello: 38 } ],
    dialogo_prima: 'Stavo a apparecchià pe\' due e sei arrivato te! La sorpresa è dietro ai sassi, ma prima se combatte, poi se magna.',
    dialogo_dopo: 'Hai vinto te. Pija la sorpresa... la porchetta però resta mia!',
    premio: 660,
  },
  'via_laghi_trainer_7': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 8,
    classe: 'Ornitologo', nome: 'Amleto',
    squadra: [ { id: 16, livello: 34 }, { id: 84, livello: 36 }, { id: 276, livello: 38 } ],
    dialogo_prima: 'Zitto e guarda su! Hai fatto scappà uno Swablu che aspettavo da stamattina. Me devi \'na lotta!',
    dialogo_dopo: 'Lo Swablu è tornato... pe\' vede\' te che vincevi. Ingrato!',
    premio: 780,
  },
  'via_laghi_trainer_8': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Signora', nome: 'Pierina',
    squadra: [ { id: 35, livello: 36 }, { id: 39, livello: 38 }, { id: 300, livello: 41 } ],
    dialogo_prima: 'Io vengo ogni giorno a piedi da Nemi, con le scarpe buone. Una signora non si fa mica superare così!',
    dialogo_dopo: 'Che eleganza in lotta! Se passi da Nemi, assaggia le fragoline.',
    premio: 720,
  },
  'via_laghi_trainer_9': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 5,
    classe: 'Gentiluomo', nome: 'Egisto',
    squadra: [ { id: 53, livello: 36 }, { id: 58, livello: 38 }, { id: 52, livello: 41 } ],
    dialogo_prima: 'Il tavolo al Ristorante dei Laghi è per le otto. Ho giusto il tempo per una sfida come si deve.',
    dialogo_dopo: 'Ottimo aperitivo. Il conto di questa lotta lo pago io.',
    premio: 840,
  },
  'via_laghi_trainer_10': {
    sprite: 'trainer_AROMALADY', ritratto: 'AROMALADY', vista: 5,
    classe: 'Aromatica', nome: 'Rosalba',
    squadra: [ { id: 45, livello: 29 }, { id: 315, livello: 31 }, { id: 182, livello: 34 } ],
    dialogo_prima: 'Alt! Sotto i castagni ho lasciato una pietra che profuma di foglie. Se la vuoi, passa dai miei fiori!',
    dialogo_dopo: 'Hai buon naso e buona mano. La Pietrafoglia è lì, tra i sassi.',
    premio: 840,
  },
  'via_laghi_trainer_11': {
    sprite: 'trainer_SWIMMER_M', ritratto: 'SWIMMER_M', vista: 6,
    classe: 'Nuotatore', nome: 'Ubaldo',
    squadra: [ { id: 116, livello: 31 }, { id: 86, livello: 34 }, { id: 8, livello: 36 } ],
    dialogo_prima: 'Io sorveglio da \'sta parte, Wanda dall\'altra. De qua nun passa nessuno senza fa\' \'na gara co\' noi!',
    dialogo_dopo: 'Battuto all\'asciutto! In acqua sarebbe stata n\'altra storia.',
    premio: 840,
  },
  'via_laghi_trainer_12': {
    sprite: 'trainer_SWIMMER_F', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Nuotatrice', nome: 'Wanda',
    squadra: [ { id: 90, livello: 29 }, { id: 120, livello: 31 }, { id: 183, livello: 34 } ],
    dialogo_prima: 'Ubaldo fa er bagnino, io faccio sul serio. Pronto pe\' \'n tuffo?',
    dialogo_dopo: 'Ubaldo, la prossima volta er riscaldamento lo famo davvero!',
    premio: 840,
  },
  'via_laghi_trainer_13': {
    sprite: 'trainer_SWIMMER2_M', ritratto: 'SWIMMER2_M', vista: 6,
    classe: 'Nuotatore Esperto', nome: 'Aldo',
    squadra: [ { id: 117, livello: 29 }, { id: 61, livello: 31 }, { id: 79, livello: 34 } ],
    dialogo_prima: 'Qui il lago è fondo e nessuno ti sente. Ci hai messo tanto a nuotare fino a me: vediamo se hai ancora fiato!',
    dialogo_dopo: 'Senza fiato ci sono rimasto io.',
    premio: 900,
  },
  'via_laghi_trainer_14': {
    sprite: 'trainer_SWIMMER2_F', ritratto: 'SWIMMER2_F', vista: 6,
    classe: 'Nuotatrice Esperta', nome: 'Elvira',
    squadra: [ { id: 55, livello: 30 }, { id: 87, livello: 32 }, { id: 184, livello: 35 } ],
    dialogo_prima: 'L\'isoletta è il mio posto per asciugarmi. Chi approda paga il pedaggio: una lotta!',
    dialogo_dopo: 'Pedaggio pagato. Guarda bene sulla sabbia, prima di andare via.',
    premio: 900,
  },
  'via_laghi_trainer_15': {
    sprite: 'trainer_PSYCHIC_M', ritratto: 'PSYCHIC_M', vista: 7,
    classe: 'Sensitivo', nome: 'Fioravante',
    squadra: [ { id: 63, livello: 31 }, { id: 96, livello: 34 }, { id: 177, livello: 36 } ],
    dialogo_prima: 'Sapevo che saresti venuto per quello che c\'è nella roccia. So anche che non te lo lascerò prendere.',
    dialogo_dopo: 'Avevo previsto tutto... tranne la parte in cui perdevo.',
    premio: 840,
  },
  'via_laghi_trainer_16': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 7,
    classe: 'Sensitiva', nome: 'Ottavia',
    squadra: [ { id: 280, livello: 34 }, { id: 64, livello: 36 }, { id: 196, livello: 38 } ],
    dialogo_prima: 'Questo bosco ascolta. Mi ha detto che hai fretta: un errore, tra queste curve.',
    dialogo_dopo: 'Il bosco adesso parla di te. Dice: «Attento all\'ultima curva».',
    premio: 900,
  },
  'via_laghi_trainer_17': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Cinturanera', nome: 'Anselmo',
    squadra: [ { id: 67, livello: 35 }, { id: 106, livello: 37 }, { id: 296, livello: 39 } ],
    dialogo_prima: 'Ogni mattina salgo e scendo \'ste colline cento volte. Er corpo è pronto. Er tuo?',
    dialogo_dopo: 'Centouno, da domani. Grazie della lezione.',
    premio: 900,
  },
  'via_laghi_trainer_18': {
    sprite: 'trainer_ENGINEER', ritratto: 'ENGINEER', vista: 5,
    classe: 'Tecnico', nome: 'Bruno',
    squadra: [ { id: 81, livello: 36 }, { id: 100, livello: 38 }, { id: 309, livello: 41 } ],
    dialogo_prima: 'La grotta quassù manda segnali strani: gli strumenti impazziscono. Finché non capisco, di qui si passa solo lottando!',
    dialogo_dopo: 'Hai fuso i circuiti a me e ai miei Pokémon. Fai attenzione, lassù.',
    premio: 840,
  },
  'via_laghi_trainer_19': {
    sprite: 'trainer_SCIENTIST', ritratto: 'SCIENTIST', vista: 5,
    classe: 'Scienziato', nome: 'Sante',
    squadra: [ { id: 88, livello: 36 }, { id: 101, livello: 38 }, { id: 82, livello: 41 } ],
    dialogo_prima: 'Due laghi, due crateri, un solo vulcano che dorme. Sai cosa succede se si sveglia? Te lo mostro!',
    dialogo_dopo: 'Dato interessante: il vulcano dorme, ma tu no.',
    premio: 900,
  },
  'via_laghi_trainer_20': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 4,
    classe: 'Insettista', nome: 'Palmiro',
    squadra: [ { id: 10, livello: 36 }, { id: 13, livello: 38 }, { id: 265, livello: 41 } ],
    dialogo_prima: 'Fermo! Nell\'erba ce sta \'na Ball che ho puntato da ieri. L\'ho vista prima io e i mii insetti!',
    dialogo_dopo: 'Uffa... Vabbè, pijala. Ma se ce acchiappi \'n coleottero me lo fai vede\'!',
    premio: 660,
  },
  'via_laghi_trainer_21': {
    sprite: 'trainer_TAMER', ritratto: 'TAMER', vista: 5,
    classe: 'Buttero', nome: 'Gelsomino',
    squadra: [ { id: 58, livello: 37 }, { id: 128, livello: 39 }, { id: 77, livello: 42 } ],
    pokemonFianco: true,   // il suo Ponyta gli sta accanto nel campo
    dialogo_prima: 'Benvenuto al maneggio! Qui comando io, e Ponyta lo sa. Se vuoi entrare in campo, vediamo se reggi il galoppo!',
    dialogo_dopo: 'Ti ha disarcionato... anzi no, ha disarcionato me. Torna quando vuoi: il campo è tuo.',
    premio: 840,
  },
  'via_laghi_trainer_22': {
    sprite: 'trainer_POKEMONBREEDER', ritratto: 'POKEMONBREEDER', vista: 5,
    classe: 'Allevatrice', nome: 'Iole',
    squadra: [ { id: 133, livello: 35 }, { id: 300, livello: 37 }, { id: 174, livello: 39 } ],
    dialogo_prima: 'Quello vicino al fieno è per i cuccioli del maneggio! Li ho cresciuti uno per uno, non passi così facilmente!',
    dialogo_dopo: 'Chi lotta così tratta bene i suoi Pokémon. Prendilo pure, te lo meriti.',
    premio: 780,
  },
  'via_laghi_trainer_23': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Ottone',
    squadra: [ { id: 75, livello: 32 }, { id: 111, livello: 35 }, { id: 185, livello: 37 } ],
    dialogo_prima: 'Il Tunnel Roccioso è qui davanti: buio, umido, pieno di gente tosta. Meglio se ti provo io, prima!',
    dialogo_dopo: 'Sei pronto. Portati qualche Pozione: là sotto non c\'è dove riposare.',
    premio: 960,
  },

  /* ── TUNNEL ROCCIOSO — dungeon 4 piani, Via dei Laghi → Monte Porzio, tra
     3ª (Marino, cap28) e 4ª palestra (Monte Porzio, cap34), Lv 29-33.
     2 allenatori per piano, id 'tunnel-Nf-1/2', posizioni segnaposto in
     Tunnel_roccioso_Nf.tmj/.tmx — l'utente li sposta in Tiled. ── */
  'tunnel-1f-1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Speleologo', nome: 'Ilario',
    squadra: [ { id: 74, livello: 30 }, { id: 41, livello: 31 } ],
    dialogo_prima: 'Chi entra nel Tunnel Roccioso senza torcia so\' guai! Ma prima, lottamo.',
    dialogo_dopo: 'Va bene, va bene, passa pure.',
    premio: 580,
  },
  'tunnel-1f-2': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Domizio',
    squadra: [ { id: 66, livello: 31 } ],
    dialogo_prima: 'Ce campo qua dentro da tre giorni. Provaci, si ce la fai.',
    dialogo_dopo: 'Ammazza, m\'hai steso.',
    premio: 400,
  },

  /* ── Tunnel Roccioso 1F — altri allenatori aggiunti dall'utente in Tiled
     (sessione 6 agosto, terza parte): stesso problema di 2F/3F, tutti
     duplicati con id 'tunnel-1f-2' — rinominati 'tunnel-1f-3..10'. ── */
  'tunnel-1f-3': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Nazareno',
    squadra: [ { id: 41, livello: 30 } ],
    dialogo_prima: 'Al primo piano ce stanno un sacco de pipistrelli. E pure li allenatori.',
    dialogo_dopo: 'Ao, m\'hai fatto vedè le stelle.',
    premio: 380,
  },
  'tunnel-1f-4': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Escursionista', nome: 'Ademaro',
    squadra: [ { id: 74, livello: 30 } ],
    dialogo_prima: 'Prima tappa der tunnel, ma nun me sottovalutà.',
    dialogo_dopo: 'Sottovalutato e sconfitto. Complimenti.',
    premio: 380,
  },
  'tunnel-1f-5': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Speleologo', nome: 'Fioravante',
    squadra: [ { id: 50, livello: 29 }, { id: 104, livello: 30 } ],
    dialogo_prima: 'Diglett e Cubone so\' piccoli, ma tosti. Provaci.',
    dialogo_dopo: 'Piccoli ma nun t\'hanno fatto vincè.',
    premio: 420,
  },
  'tunnel-1f-6': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Minatore', nome: 'Terenzio',
    squadra: [ { id: 66, livello: 30 } ],
    dialogo_prima: 'Piccone in spalla e Pokémon pronto. Fatte sotto.',
    dialogo_dopo: 'Manco er piccone t\'ha fermato.',
    premio: 380,
  },
  'tunnel-1f-7': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Ansaldo',
    squadra: [ { id: 218, livello: 29 }, { id: 41, livello: 30 } ],
    dialogo_prima: 'Slugma e Zubat, la coppia perfetta pe\' un tunnel. Lottamo!',
    dialogo_dopo: 'La coppia perfetta ha perso stavolta.',
    premio: 420,
  },
  'tunnel-1f-8': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Escursionista', nome: 'Zenone',
    squadra: [ { id: 104, livello: 31 } ],
    dialogo_prima: 'Er mio Cubone porta l\'osso pure quando dorme. Provaci.',
    dialogo_dopo: 'L\'osso nun je serve a difenne più de tanto, eh.',
    premio: 400,
  },
  'tunnel-1f-9': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 5,
    classe: 'Guida', nome: 'Rufo',
    squadra: [ { id: 74, livello: 31 }, { id: 50, livello: 30 } ],
    dialogo_prima: 'Faccio da guida al primo piano. Ma prima, na lotta veloce.',
    dialogo_dopo: 'Va bene, sei tu che guidi mo\'.',
    premio: 440,
  },
  'tunnel-1f-10': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Duro', nome: 'Girolamo',
    squadra: [ { id: 51, livello: 31 } ],
    dialogo_prima: 'L\'ultimo del primo piano so\' io. Vediamo se sei pronto pe\' scennere sotto.',
    dialogo_dopo: 'Bravo, continua pure verso il secondo piano.',
    premio: 460,
  },

  'tunnel-2f-1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Minatore', nome: 'Ranieri',
    squadra: [ { id: 95, livello: 31 }, { id: 74, livello: 32 } ],
    dialogo_prima: 'Al secondo piano l\'aria se fa più densa. E pure la lotta.',
    dialogo_dopo: 'Bella roccia, ma tu sei più duro.',
    premio: 600,
  },
  'tunnel-2f-2': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Speleologo', nome: 'Fabrizio',
    squadra: [ { id: 67, livello: 32 } ],
    dialogo_prima: 'Mi alleno qua dentro, al buio, così divento più forte.',
    dialogo_dopo: 'Nemmeno il buio m\'ha aiutato stavolta.',
    premio: 420,
  },
  'tunnel-3f-1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Esploratore', nome: 'Amerigo',
    squadra: [ { id: 105, livello: 32 }, { id: 95, livello: 34 } ],
    dialogo_prima: 'Al terzo piano ce se perde facile. Ma io la strada la conosco. Lottamo!',
    dialogo_dopo: 'Uffa, e mo\' come esco?',
    premio: 620,
  },
  'tunnel-3f-2': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Guida', nome: 'Cesarino',
    squadra: [ { id: 74, livello: 34 } ],
    dialogo_prima: 'Faccio da guida a chi se perde qua sotto. Ma prima na lotta.',
    dialogo_dopo: 'Vabbè, sei tu che guidi mo\'.',
    premio: 440,
  },
  'tunnel-4f-1': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Duro', nome: 'Sabatino',
    squadra: [ { id: 111, livello: 35 }, { id: 67, livello: 35 } ],
    dialogo_prima: 'Il quarto piano è il più duro. Come me. Fatte sotto!',
    dialogo_dopo: 'Mecojoni, m\'hai stracciato pure tu.',
    premio: 660,
  },
  'tunnel-4f-2': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Veterano', nome: 'Anselmo',
    squadra: [ { id: 95, livello: 36 }, { id: 74, livello: 35 } ],
    dialogo_prima: 'L\'ultimo prima dell\'uscita a Monte Porzio. Vediamo si sei pronto.',
    dialogo_dopo: 'Complimenti, sei pronto per la 4ª palestra.',
    premio: 700,
  },

  /* ── Tunnel Roccioso 2F — allenatori aggiunti dall'utente in Tiled
     (sessione 6 agosto, seconda parte): erano tutti duplicati con lo stesso
     id 'tunnel-2f-1' (copia-incolla in Tiled non incrementa l'id custom),
     rinominati 'tunnel-2f-3..9' sia in Tunnel_roccioso_2f.tmx che qui. ── */
  'tunnel-2f-3': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Minatore', nome: 'Baldassarre',
    squadra: [ { id: 28, livello: 31 } ],
    dialogo_prima: 'Coi guanti da minatore nun me fa male gnente. Manco le tue mosse!',
    dialogo_dopo: 'Ahia, quello sì che m\'ha fatto male.',
    premio: 440,
  },
  'tunnel-2f-4': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Ivo',
    squadra: [ { id: 228, livello: 31 }, { id: 105, livello: 32 } ],
    dialogo_prima: 'Campeggio qua dentro co\' la torcia frontale. Lottamo?',
    dialogo_dopo: 'Manco la torcia m\'ha illuminato la strategia giusta.',
    premio: 600,
  },
  'tunnel-2f-5': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Speleologo', nome: 'Silvano',
    squadra: [ { id: 74, livello: 32 } ],
    dialogo_prima: 'Sto tunnel lo conosco a memoria, casella per casella.',
    dialogo_dopo: 'E mo\' me tocca ristudià la mappa.',
    premio: 460,
  },
  'tunnel-2f-6': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Ottorino',
    squadra: [ { id: 41, livello: 31 }, { id: 66, livello: 32 } ],
    dialogo_prima: 'Tra pipistrelli e macigni, ce sto benissimo qua sotto!',
    dialogo_dopo: 'Ao, m\'hai steso pure i macigni.',
    premio: 620,
  },
  'tunnel-2f-7': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Duro', nome: 'Bonifacio',
    squadra: [ { id: 105, livello: 34 } ],
    dialogo_prima: 'L\'osso in mano nun è pe\' fa\' scena. Fatte sotto.',
    dialogo_dopo: 'Vabbè, l\'osso lo rimetto a posto.',
    premio: 480,
  },
  'tunnel-2f-8': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Minatore', nome: 'Erminio',
    squadra: [ { id: 95, livello: 32 }, { id: 28, livello: 34 } ],
    dialogo_prima: 'Piccone e pala nun bastano, quaggiù serveno pure li Pokémon tosti.',
    dialogo_dopo: 'Ammazza che botta, mi hai frantumato.',
    premio: 640,
  },
  'tunnel-2f-9': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Guida', nome: 'Vito',
    squadra: [ { id: 329, livello: 34 } ],
    dialogo_prima: 'Sono la guida ufficiale del secondo piano. Ma prima, lotta.',
    dialogo_dopo: 'Va bene, sei tu che guidi da qui in poi.',
    premio: 500,
  },

  /* ── Tunnel Roccioso 3F — allenatori aggiunti dall'utente in Tiled
     (sessione 6 agosto, seconda parte): stesso problema del 2F (id duplicati
     'tunnel-3f-2'), più due oggetti finiti qui per sbaglio con gli id di 4F
     ('tunnel-4f-1'/'tunnel-4f-2') — rinominati 'tunnel-3f-9'/'tunnel-3f-10'
     con dati propri tarati sul livello del 3F, non del 4F. ── */
  'tunnel-3f-3': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Esploratore', nome: 'Rolando',
    squadra: [ { id: 354, livello: 32 } ],
    dialogo_prima: 'Al terzo piano se sente robba strana nell\'ombra. Provaci pure.',
    dialogo_dopo: 'Ammazza, sei più tosto der buio stesso.',
    premio: 500,
  },
  'tunnel-3f-4': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Speleologo', nome: 'Ubaldo',
    squadra: [ { id: 247, livello: 34 } ],
    dialogo_prima: 'Il mio Pupitar sta a metà evoluzione, ma è già tosto forte.',
    dialogo_dopo: 'Cresce ancora, ma intanto ha perso.',
    premio: 520,
  },
  'tunnel-3f-5': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Duro', nome: 'Adalberto',
    squadra: [ { id: 105, livello: 32 }, { id: 67, livello: 34 } ],
    dialogo_prima: 'Osso e pugno, questa è la mia filosofia. Fatte sotto!',
    dialogo_dopo: 'Filosofia sconfitta, complimenti.',
    premio: 640,
  },
  'tunnel-3f-6': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Minatore', nome: 'Firmino',
    squadra: [ { id: 95, livello: 34 } ],
    dialogo_prima: 'Al terzo piano la roccia è più dura. Come la mia difesa.',
    dialogo_dopo: 'Manco la roccia più dura t\'ha fermato.',
    premio: 500,
  },
  'tunnel-3f-7': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Guida', nome: 'Egisto',
    squadra: [ { id: 74, livello: 34 }, { id: 41, livello: 32 } ],
    dialogo_prima: 'Faccio da guida a chi se perde al terzo piano. Ma prima, lotta.',
    dialogo_dopo: 'Va bene, sei tu che guidi mo\'.',
    premio: 660,
  },
  'tunnel-3f-8': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Veterano', nome: 'Prospero',
    squadra: [ { id: 306, livello: 35 } ],
    dialogo_prima: 'Il mio Aggron è una corazza vivente. Vediamo se la sfondi.',
    dialogo_dopo: 'Corazza sfondata. Rispetto.',
    premio: 560,
  },
  'tunnel-3f-9': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Veterano', nome: 'Anacleto',
    squadra: [ { id: 95, livello: 35 }, { id: 74, livello: 34 } ],
    dialogo_prima: 'Manco a metà del tunnel e già t\'ho trovato. Lottamo!',
    dialogo_dopo: 'Complimenti, continua pure verso il quarto piano.',
    premio: 680,
  },
  'tunnel-3f-10': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Duro', nome: 'Bartolomeo',
    squadra: [ { id: 111, livello: 34 }, { id: 67, livello: 35 } ],
    dialogo_prima: 'Duro fuori, duro dentro. Fatte sotto, se hai coraggio!',
    dialogo_dopo: 'Mecojoni, m\'hai steso pure tu.',
    premio: 680,
  },

  /* ── PERCORSO 7 — Rocca di Papa → Albano Laziale, Lv 38-44 (world Castelli_lasthree) ──
     8 allenatori sul tracciato + 2 nella zona laterale (all-p7-extra-1/2).
     PRIMA erano piazzati su Tiled con gli id 'all-gm-*', duplicati con quelli
     di Percorso 3 (bug trovato sessione 6 agosto): rinominati 'all-p7-*' sia
     qui sia in percorso_7.tmj/.tmx, con dati e livelli propri. */
  'all-p7-1': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 3,
    classe: 'Ciclista', nome: 'Renato',
    squadra: [ { id: 75, livello: 42 }, { id: 67, livello: 43 } ],
    dialogo_prima: 'Vuoi fottermi la bici? No? E allora che te guardi? Scenno da Rocca de Papa senza freni: prova a fermamme!',
    dialogo_dopo: 'Foratura. De gomma e d\'orgoglio. Dritto pe\' de qua trovi il 7b e la spiaggia.',
    premio: 900,
  },
  'all-p7-2': {
    sprite: 'trainer_PSYCHIC_M', ritratto: 'PSYCHIC_M', vista: 3,
    classe: 'Medium', nome: 'Silvio',
    squadra: [ { id: 64, livello: 42 }, { id: 61, livello: 44 } ],
    dialogo_prima: 'Sssh. L\'acqua de la cisterna me sta a parlà... dice che arriva uno che me batte. Vediamo se mente.',
    dialogo_dopo: 'Nun mente mai, \'sta cisterna. Domani je chiedo li numeri del lotto.',
    premio: 920,
  },
  'all-p7-3': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 4,
    classe: 'Bambina', nome: 'Adele',
    squadra: [ { id: 93, livello: 43 }, { id: 70, livello: 44 } ],
    dialogo_prima: 'Da \'sta terrazza vedo tutti quelli che scendono, e nessuno passa senza salutà Haunter!',
    dialogo_dopo: 'Haunter s\'è nascosto dietro de me. Dice che je fai paura.',
    premio: 920,
  },
  'all-p7-4': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 4,
    classe: 'Coleotterista', nome: 'Tosco',
    squadra: [ { id: 42, livello: 44 }, { id: 47, livello: 45 } ],
    dialogo_prima: 'Fermo lì! In fondo a \'sto vicolo ce sta roba mia. Cioè... l\'ho vista prima io!',
    dialogo_dopo: 'Vabbè, pijatela. Tanto a me servivano solo li coleotteri.',
    premio: 940,
  },
  'all-p7-5': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Rocciatore', nome: 'Publio',
    squadra: [ { id: 111, livello: 45 }, { id: 95, livello: 46 } ],
    dialogo_prima: 'Hai scelto la strada alta? Bravo. Peccato che qui sotto al pianoro ce stamo io e Onix!',
    dialogo_dopo: 'Rotolati giù come sassi. Da la strada bassa c\'era il ponte, eh. Te lo dico mo.',
    premio: 960,
  },
  'all-p7-6': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 4,
    classe: 'Bambina', nome: 'Fosca',
    squadra: [ { id: 38, livello: 46 } ],
    dialogo_prima: 'Il ponte l\'ha fatto mio nonno! Chi passa paga, oppure lotta con Ninetales.',
    dialogo_dopo: 'Passa, passa. Però cammina piano, che le assi so\' de nonno.',
    premio: 700,
  },
  'all-p7-7': {
    sprite: 'trainer_ENGINEER', ritratto: 'ENGINEER', vista: 4,
    classe: 'Elettricista', nome: 'Genesio',
    squadra: [ { id: 101, livello: 46 }, { id: 82, livello: 47 } ],
    dialogo_prima: 'Ad Albano è saltata la luce e chiamano me. Prima però provo l\'impianto su di te!',
    dialogo_dopo: 'Corto circuito. Mo chi je lo dice al sindaco?',
    premio: 980,
  },
  'all-p7-8': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Guida', nome: 'Sante',
    squadra: [ { id: 67, livello: 47 }, { id: 64, livello: 48 } ],
    dialogo_prima: 'Albano è lì, la vedi? Ma ce se arriva preparati: in palestra Giorgia picchia come \'na frana!',
    dialogo_dopo: 'Sei pronto. Giorgia usa la Roccia: portati Acqua e Erba, e salutamela.',
    premio: 1000,
  },
  // Albano città: era piazzato sulla mappa ma senza scheda, quindi non lottava mai.
  'trainer albano 1': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Cintura Nera', nome: 'Massenzio',
    squadra: [{ id: 67, livello: 46 }, { id: 75, livello: 46 }, { id: 57, livello: 47 }],
    dialogo_prima: 'Mi scaldo qui fuori prima della palestra di Giorgia. Tu sei il riscaldamento!',
    dialogo_dopo: 'Ecco, adesso sono scaldato. Forse troppo.',
    premio: 940,
  },
  'all-p7-extra-1': {
    sprite: 'trainer_RUINMANIAC', ritratto: 'RUINMANIAC', vista: 5,
    classe: 'Archeologo', nome: 'Guerrino',
    squadra: [ { id: 105, livello: 47 }, { id: 348, livello: 49 } ],
    dialogo_prima: 'Chi sale su \'sta pedana accetta la sfida: funzionava così già duemila anni fa. Io difendo la pietra qui dietro!',
    dialogo_dopo: 'Hai vinto come si vinceva una volta. La pietra è tua: trattala bene, è più vecchia de tutti e due.',
    premio: 1020,
  },
  'all-p7-extra-2': {
    sprite: 'trainer_AROMALADY', ritratto: 'AROMALADY', vista: 4,
    classe: 'Erborista', nome: 'Malva',
    squadra: [ { id: 45, livello: 48 }, { id: 62, livello: 49 } ],
    dialogo_prima: 'Le erbe intorno alla cisterna le curo io, e quella pietra azzurra tiene l\'acqua pulita. Non si tocca!',
    dialogo_dopo: 'Hai le mani leggere. Prendila: la cisterna se la caverà, ha resistito a cose peggiori.',
    premio: 1040,
  },

  /* ── PERCORSO 7B — la vigna sopra la Spiaggia di Albano, Lv 43-46 (1 gen 2027) ── */
  'all-p7b-1': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 4,
    classe: 'Vignaiolo', nome: 'Ovidio',
    squadra: [ { id: 44, livello: 43 }, { id: 71, livello: 45 } ],
    dialogo_prima: 'Alt! L\'uva si guarda e non si tocca. E dietro al casale men che meno: ci tengo la pietra che fa maturare la vigna!',
    dialogo_dopo: 'E va bene, il sole quest\'anno c\'è stato. La pietra prendila, l\'uva lasciamela.',
    premio: 900,
  },
  'all-p7b-2': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 4,
    classe: 'Ornitologa', nome: 'Smeralda',
    squadra: [ { id: 22, livello: 44 }, { id: 164, livello: 45 } ],
    dialogo_prima: 'Da quassù i miei uccelli sentono l\'aria del lago. Adesso vogliono sentire te!',
    dialogo_dopo: 'Sono tornati a casa da soli. Almeno la strada la sanno.',
    premio: 880,
  },
  'all-p7b-3': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Armando',
    squadra: [ { id: 28, livello: 44 }, { id: 264, livello: 45 } ],
    dialogo_prima: 'Ho piantato la tenda in tre posti e ogni volta passa qualcuno. Stavolta non passi gratis!',
    dialogo_dopo: 'Mi sa che la pianto in spiaggia. Là al massimo passa l\'onda.',
    premio: 860,
  },
  'all-p7b-4': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 4,
    classe: 'Castagnara', nome: 'Fabrizia',
    squadra: [ { id: 204, livello: 43 }, { id: 205, livello: 46 } ],
    dialogo_prima: 'Occhio ai ricci! Quello lì in fondo non è una castagna: è Forretress, e fa la guardia al mio cestino!',
    dialogo_dopo: 'Ti sei punto? No? Allora il cestino te lo sei meritato.',
    premio: 900,
  },

  /* ── PERCORSO 8 — Albano Laziale → Ariccia, Lv 46-49 (world Castelli_lasthree) ── */
  'all-p8-1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Duilio',
    squadra: [ { id: 76, livello: 50 }, { id: 112, livello: 51 } ],
    dialogo_prima: 'Il bosco l\'hanno chiuso i principi per tenersi gli alberi. Io l\'angolino in fondo l\'ho chiuso per tenermi le pozioni!',
    dialogo_dopo: 'M\'hai fatto rotolare giù dalla collina. Le pozioni prendile, io cerco il cappello.',
    premio: 940,
  },
  'all-p8-2': {
    sprite: 'trainer_FISHERMAN', ritratto: 'FISHERMAN', vista: 4,
    classe: 'Pescatore', nome: 'Sandro',
    squadra: [ { id: 130, livello: 51 }, { id: 230, livello: 51 } ],
    dialogo_prima: 'Shh! In questo stagno c\'è un pesce solo e sono tre anni che ci guardiamo. Se me lo spaventi, lotti con me!',
    dialogo_dopo: 'È andato via ridendo. Il pesce, dico.',
    premio: 960,
  },
  'all-p8-3': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 4,
    classe: 'Campeggiatrice', nome: 'Mirella',
    squadra: [ { id: 217, livello: 51 }, { id: 59, livello: 52 } ],
    dialogo_prima: 'Alt! Dietro quella colonna c\'è una cosa che ho trovato io, e la grotta non si guarda gratis. Prima si lotta!',
    dialogo_dopo: 'Va bene, hai la luce giusta negli occhi. Quello che c\'è dietro la colonna è tuo.',
    premio: 970,
  },
  'all-p8-4': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 4,
    classe: 'Dama', nome: 'Ippolita',
    squadra: [ { id: 350, livello: 52 }, { id: 282, livello: 52 } ],
    dialogo_prima: 'Passeggio nel Parco Chigi ogni giorno alle cinque. Lei è in ritardo sulla mia sfida, si accomodi!',
    dialogo_dopo: 'Che modi. Però che squadra: domani alle cinque torni pure.',
    premio: 980,
  },
  'all-p8-5': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 4,
    classe: 'Motociclista', nome: 'Danilo',
    squadra: [ { id: 229, livello: 52 }, { id: 319, livello: 53 } ],
    dialogo_prima: 'Porchetta a destra, porchetta a sinistra, e tu in mezzo alla strada. O lotti o passi il pane!',
    dialogo_dopo: 'Ho perso e ho pure fame. Giornata completa.',
    premio: 1000,
  },

  /* ── PERCORSO 9 — sale verso Ariccia, Lv 48-52 (world Castelli_lasthree) ── */
  'all-p9-1': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 5,
    classe: 'Pivello', nome: 'Emidio',
    squadra: [ { id: 134, livello: 52 }, { id: 135, livello: 52 } ],
    dialogo_prima: 'Il percorso è lungo, ma i miei Eon so\' più veloci!',
    dialogo_dopo: 'Nun ce posso crede, m\'hai asciugato le pile.',
    premio: 980,
  },
  'all-p9-2': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 5,
    classe: 'Bambina', nome: 'Sonia',
    squadra: [ { id: 197, livello: 52 }, { id: 196, livello: 53 } ],
    dialogo_prima: 'Giorno o notte, i miei Pokémon so\' sempre pronti!',
    dialogo_dopo: 'Vabbè, oggi era giorno storto.',
    premio: 990,
  },
  'all-p9-3': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Cintura Nera', nome: 'Omero',
    squadra: [ { id: 68, livello: 53 }, { id: 107, livello: 53 } ],
    dialogo_prima: 'Pugno secco e via! Provaci!',
    dialogo_dopo: 'Bella botta, complimenti.',
    premio: 1000,
  },
  'all-p9-4': {
    sprite: 'trainer_SCIENTIST', ritratto: 'SCIENTIST', vista: 6,
    classe: 'Scienziato', nome: 'Delio',
    squadra: [ { id: 375, livello: 53 }, { id: 344, livello: 54 } ],
    dialogo_prima: 'I miei esperimenti psichici te sorprenderanno!',
    dialogo_dopo: 'Dati... inconcludenti. Hai vinto tu.',
    premio: 1020,
  },
  'all-p9-5': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 6,
    classe: 'Motociclista', nome: 'Furio',
    squadra: [ { id: 342, livello: 54 }, { id: 323, livello: 54 } ],
    dialogo_prima: 'Motore acceso, squadra pronta!',
    dialogo_dopo: 'Ao, m\'hai bucato le gomme.',
    premio: 1040,
  },
  'all-p9-6': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Vittorio',
    squadra: [ { id: 208, livello: 54 }, { id: 227, livello: 55 } ],
    dialogo_prima: 'Sto percorso lo conosco a memoria. E pure le mosse dei miei!',
    dialogo_dopo: 'Duri come la roccia, ma stavolta ho perso.',
    premio: 1060,
  },
  'all-p9-7': {
    sprite: 'trainer_BEAUTY', ritratto: 'BEAUTY', vista: 5,
    classe: 'Dama', nome: 'Aurelia',
    squadra: [ { id: 282, livello: 55 }, { id: 350, livello: 55 } ],
    dialogo_prima: 'Anche la bellezza sa lottare, sai?',
    dialogo_dopo: 'Uffa, mi hai spettinata.',
    premio: 1080,
  },
  'all-p9-8': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 6,
    classe: 'Gentiluomo', nome: 'Amedeo',
    squadra: [ { id: 289, livello: 55 }, { id: 295, livello: 56 } ],
    dialogo_prima: 'Che gran fatica... ma per un buon combattimento vale sempre la pena!',
    dialogo_dopo: 'Bella lotta, davvero. Complimenti.',
    premio: 1100,
  },
  'all-p9-9': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 6,
    classe: 'Duro', nome: 'Lauro',
    squadra: [ { id: 354, livello: 56 }, { id: 302, livello: 56 } ],
    dialogo_prima: 'L\'ultimo prima di Ariccia! Se passi me, sei pronto pe\' Isa!',
    dialogo_dopo: 'Battuto. Isa t\'aspetta, e coi Buio nun scherza.',
    premio: 1150,
  },

  /* ── ARICCIA — città, Lv 49-52 (7ª città, Palestra Buio, Capopalestra Isa) ──
     NUOVA (sessione 6 agosto): la città aveva solo NPC/dialogo (+ la Sfida dei
     Porchettari), nessun allenatore vero. 5 allenatori generici, tema Buio in
     avvicinamento alla palestra, posizioni segnaposto in Ariccia.tmj/.tmx
     (id 'all-ariccia-1..5'), l'utente li sposta in Tiled. */
  'all-ariccia-1': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 6,
    classe: 'Motociclista', nome: 'Vasco',
    squadra: [ { id: 42, livello: 53 }, { id: 215, livello: 54 } ],
    dialogo_prima: 'Prima de entrà in paese, te fermi da me! Così se fa ad Ariccia!',
    dialogo_dopo: 'Vabbè, oggi hai vinto tu. Va\', la porchetta t\'aspetta.',
    premio: 1100,
  },
  'all-ariccia-2': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 5,
    classe: 'Sensitiva', nome: 'Palmira',
    squadra: [ { id: 64, livello: 53 }, { id: 200, livello: 54 } ],
    dialogo_prima: 'A Ariccia, tra l\'ombre der ponte, se sente robba strana. Provaci pure tu.',
    dialogo_dopo: 'Le vibrazioni dicevano che avrei vinto io. Boh.',
    premio: 1110,
  },
  'all-ariccia-3': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 6,
    classe: 'Cacciatore Notturno', nome: 'Rutilio',
    squadra: [ { id: 228, livello: 54 }, { id: 198, livello: 55 } ],
    dialogo_prima: 'Solo de notte se vedeno i mii Pokémon veri. Ma mo\' te lotto lo stesso!',
    dialogo_dopo: 'Ammazza, m\'hai spento tutti.',
    premio: 1130,
  },
  'all-ariccia-4': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 5,
    classe: 'Cercatrice', nome: 'Selvaggia',
    squadra: [ { id: 164, livello: 54 }, { id: 359, livello: 55 } ],
    dialogo_prima: 'Vado in giro pe\' boschi e ponti a cercà Pokémon rari. Uno l\'ho trovato: tocca affrontamme!',
    dialogo_dopo: 'Bravo, davvero. Isa t\'aspetta, ma preparate bene.',
    premio: 1140,
  },
  'all-ariccia-5': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 6,
    classe: 'Veterano dell\'Ombra', nome: 'Ottavio',
    squadra: [ { id: 355, livello: 55 }, { id: 353, livello: 56 } ],
    dialogo_prima: 'L\'ultimo prima de Isa so\' io. Se me passi, sei davero pronto pe\' la Medaglia Fraschetta.',
    dialogo_dopo: 'Battuto in piena regola. Vai pure, la palestra è quella davanti.',
    premio: 1200,
  },

  /* ── Percorso 10 (Ariccia → Genzano, world Castelli_lasthree) — sessione
     8 agosto: la mappa aveva un trainer segnaposto con id 'all-ariccia-2'
     duplicato (copiato per errore dal trainer reale di Ariccia, stesso id
     usato su due mappe). Rinominato in Tiled a 'all-p10-1', dati propri
     nuovi qui. Aggiunto anche 'all-p10-2' per dare un minimo di percorso
     prima di Genzano (cap 58). Posizioni segnaposto, Luca le sposta. ── */
  'all-p10-1': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 3,
    classe: 'Sensitiva', nome: 'Fiorenza',
    squadra: [ { id: 65, livello: 57 }, { id: 196, livello: 57 } ],
    dialogo_prima: 'Ti ho visto sbagliare strada tre volte prima ancora che entrassi. La pietra accanto alla fontana però non te l\'avevo vista prendere.',
    dialogo_dopo: 'Nella visione vincevo io. Era specchiata, che sciocca. Prendi la pietra.',
    premio: 1250,
  },
  'all-p10-2': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 4,
    classe: 'Gentiluomo', nome: 'Ermenegildo',
    squadra: [ { id: 358, livello: 57 }, { id: 306, livello: 58 } ],
    dialogo_prima: 'Piano con le scarpe! Questa piazza è un quadro. Se vuole calpestarla, se la guadagni.',
    dialogo_dopo: 'Cammini pure, ma in punta di piedi. Il blu è venuto male già così.',
    premio: 1300,
  },

  // 10 nuovi allenatori (richiesta di Luca, 6 ott 2026): posizioni
  // segnaposto in Tiled, Luca le sposta. Livelli 53-58, tra la 7ª (Ariccia,
  // cap 56) e l'8ª palestra (Genzano, cap 59).
  'all-p10-3': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Secondo',
    squadra: [ { id: 95, livello: 57 }, { id: 76, livello: 57 } ],
    dialogo_prima: 'Il tempietto nel bosco lo spazzo io, e l\'offerta accanto non si tocca. A meno che non mi fai sudare davvero!',
    dialogo_dopo: 'Ho sudato. L\'offerta è tua, lo scopettone resta a me.',
    premio: 1260,
  },
  'all-p10-4': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 4,
    classe: 'Pivella', nome: 'Carmela',
    squadra: [ { id: 300, livello: 57 }, { id: 182, livello: 57 } ],
    dialogo_prima: 'Ferma quei piedi, qui ci sono seimila semi! E in fondo al filare tengo la roba per i fiori che svengono.',
    dialogo_dopo: 'Uno svenuto oggi c\'è stato, ed ero io. Prendi pure quello che c\'è in fondo.',
    premio: 1240,
  },
  'all-p10-5': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Zeno',
    squadra: [ { id: 322, livello: 57 }, { id: 323, livello: 58 } ],
    dialogo_prima: 'Ho piantato la tenda in un vivaio. La mattina mi annaffiano. Sono nervoso, lottiamo!',
    dialogo_dopo: 'Mi sono sfogato. Domani però mi sveglio prima degli annaffiatoi.',
    premio: 1280,
  },
  'all-p10-6': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 4,
    classe: 'Motociclista', nome: 'Rocco',
    squadra: [ { id: 319, livello: 58 }, { id: 342, livello: 58 } ],
    dialogo_prima: 'Viale dritto, fiori ai lati e niente semafori: questa è la mia pista. Tu sei la curva!',
    dialogo_dopo: 'E alla curva sono uscito di strada. Vai, è libero.',
    premio: 1320,
  },
  'all-p10-7': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 4,
    classe: 'Picnic', nome: 'Assunta',
    squadra: [ { id: 286, livello: 57 }, { id: 285, livello: 58 } ],
    dialogo_prima: 'Il panino è pronto, lo stagno è tranquillo, manca solo lo spettacolo. Fai tu?',
    dialogo_dopo: 'Spettacolo bello, finale triste. Almeno il panino è rimasto intero.',
    premio: 1300,
  },
  'all-p10-8': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Cinturanera', nome: 'Oreste',
    squadra: [ { id: 296, livello: 58 }, { id: 237, livello: 58 } ],
    dialogo_prima: 'Cento pugni a ogni pino, ogni mattina. I pini hanno iniziato a schivare. Vediamo te!',
    dialogo_dopo: 'Nemmeno i pini mi avevano mai steso così.',
    premio: 1340,
  },
  'all-p10-9': {
    sprite: 'trainer_SCIENTIST', ritratto: 'SCIENTIST', vista: 4,
    classe: 'Scienziato', nome: 'Nunzio',
    squadra: [ { id: 343, livello: 58 }, { id: 344, livello: 58 } ],
    dialogo_prima: 'Da qui calcolo quanti petali servono per una Poké Ball perfetta. Mi hai fatto perdere il conto!',
    dialogo_dopo: 'Duemila e uno. Anzi, duemila: uno ce l\'hai sotto la scarpa.',
    premio: 1350,
  },
  'all-p10-10': {
    sprite: 'trainer_SWIMMER_F', ritratto: 'SWIMMER_F', vista: 4,
    classe: 'Nuotatrice', nome: 'Delia',
    squadra: [ { id: 130, livello: 58 }, { id: 350, livello: 59 } ],
    dialogo_prima: 'Lo stagno è troppo piccolo per nuotare. Giro in tondo da stamattina e ho voglia di menare le mani!',
    dialogo_dopo: 'Mi gira la testa. Saranno i giri, non la sconfitta.',
    premio: 1380,
  },
  'all-p10-11': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Settimio',
    squadra: [ { id: 75, livello: 58 }, { id: 306, livello: 59 } ],
    dialogo_prima: 'Finisce il sentiero, finisce la pazienza. Chi arriva fin qui o ha perso la strada o cerca rogne!',
    dialogo_dopo: 'Avevi perso la strada, vero? Allora l\'hai ritrovata bene.',
    premio: 1400,
  },
  'all-p10-12': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 4,
    classe: 'Gentiluomo', nome: 'Alcide',
    squadra: [ { id: 219, livello: 59 }, { id: 324, livello: 59 } ],
    dialogo_prima: 'In fondo a questo prato c\'è un signore che sa risalire le cascate. Non riceve chiunque: prima c\'è il sottoscritto.',
    dialogo_dopo: 'Può passare. Gli dica che la manda Alcide, e che mi deve ancora un caffè.',
    premio: 1420,
  },

  /* ── Percorso_11 (Grottaferrata → Rocca di Papa, bivio Monte Cavo) — sessione
     documentazione 5 agosto: 2 allenatori generici "di passaggio", livelli
     provvisori intorno al cap di Monte Porzio (34). Posizione sulla mappa
     ancora da sistemare (Luca sposta gli oggetti Tiled). ── */
  // all-p11-1/2/3/5: lato VICINO a Grottaferrata, prima del cancello_medaglia
  // — tarati come se fossero tra la 1ª e la 2ª palestra (richiesta esplicita
  // di Luca, 1 ott 2026: la scorciatoia verso Rocca di Papa è percorribile
  // presto, questi 4 allenatori quindi NON possono essere al livello di
  // Monte Porzio). all-p11-4/6 restano invece al livello "vero" (oltre il
  // cancello, lato Rocca di Papa) — vedi sotto.
  // Livelli alzati al tier "tra 1ª e 2ª palestra" (cap14-21) su richiesta
  // esplicita di Luca (5 ott 2026): erano rimasti al tier cap14 (pre-1ª).
  'all-p11-1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Aldo',
    squadra: [ { id: 74, livello: 36 }, { id: 66, livello: 37 } ],
    dialogo_prima: 'Sto sentiero porta su, verso Rocca di Papa. Occhio ar fiato!',
    dialogo_dopo: 'Eh, mo\' me sò stancato pure de perde\'.',
    premio: 540,
  },
  'all-p11-2': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Scalatore', nome: 'Igor',
    squadra: [ { id: 95, livello: 36 }, { id: 75, livello: 37 } ],
    dialogo_prima: 'Sti Pokémon de roccia so\' cresciuti tra sti sassi, mica pe\' gioco!',
    dialogo_dopo: 'Duri come er Monte Cavo, ma stavolta hai vinto tu.',
    premio: 560,
  },
  // all-p11-3..6: erano 4 copie duplicate dello stesso trainer 'all-p11-2'
  // piazzate da Luca in Tiled (stesso id, mai risolto nel motore) — rinominate
  // e con dati propri, sessione 8 agosto.
  'all-p11-3': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 5,
    classe: 'Campeggiatore', nome: 'Ottaviano',
    squadra: [ { id: 231, livello: 37 }, { id: 111, livello: 38 } ],
    dialogo_prima: 'Sto campeggiando qui da giorni. Vediamo se i miei Pokémon sono arrugginiti.',
    dialogo_dopo: 'Bella lotta, torno alla tenda.',
    premio: 550,
  },
  // all-p11-4: lato LONTANO (oltre il cancello_medaglia, verso Rocca di
  // Papa) — livello alzato al tier "tra 4ª e 5ª palestra" (cap34-40),
  // richiesta esplicita di Luca (5 ott 2026).
  'all-p11-4': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Girolamo',
    squadra: [ { id: 74, livello: 39 }, { id: 111, livello: 41 } ],
    dialogo_prima: 'Il sentiero verso Monte Cavo è ripido. Sei sicuro di essere pronto?',
    dialogo_dopo: 'Ok, ok. Sei forte quanto la montagna.',
    premio: 650,
  },
  'all-p11-5': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 5,
    classe: 'Escursionista', nome: 'Genoveffa',
    squadra: [ { id: 187, livello: 37 }, { id: 209, livello: 38 } ],
    dialogo_prima: 'Facevo un picnic tranquillo... ma una sfida non si rifiuta mai!',
    dialogo_dopo: 'Che peccato, si era freddato pure il panino.',
    premio: 540,
  },
  // all-p11-6: era l'ultimo hiker "Learco" prima di Rocca di Papa — diventa
  // il grunt CoTrAL di guardia al cancello (richiesta esplicita di Luca,
  // 1 ott 2026: coerente con la trama, è la stessa zona dove Baso insegue
  // il Team CoTrAL — vedi docs/CUTSCENE-ROCCA-PAPA-MONTECAVO.md). Squadra e
  // livello (Monte Porzio) invariati, solo identità/sprite/dialoghi cambiati.
  'all-p11-6': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 95, livello: 37 }, { id: 111, livello: 38 } ],
    dialogo_prima: 'Zona sotto controllo CoTrAL. Ultima prova prima di Rocca di Papa: io.',
    dialogo_dopo: 'Bah... passa pure, tanto il capo lo sa già che sei qui.',
    premio: 1400,
  },

  /* ── Team CoTrAL — grunt fuori dal covo (collegamento_Cotral.tmx), sessione
     documentazione 5 agosto. Sprite riservato COTRAL_GRUNT_SPRITE (NPC 24,
     vedi js/map.js) — stesso trattamento del Team GdF. Livelli provvisori,
     posizione da sistemare. ── */
  'cotral_grunt_collegamento_1': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'Grunt_Cotral_uomo', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 100, livello: 36 }, { id: 109, livello: 37 } ],
    dialogo_prima: 'Zona di servizio CoTrAL. Non è posto per turisti.',
    dialogo_dopo: 'Bah... di\' pure in giro quello che hai visto, tanto non cambia niente.',
    premio: 1360,
  },
  'cotral_grunt_collegamento_2': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'Grunt_Cotral_donna', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetta',
    squadra: [ { id: 81, livello: 37 }, { id: 88, livello: 38 } ],
    dialogo_prima: 'Il capo non vuole occhi indiscreti da queste parti.',
    dialogo_dopo: 'Va bene, va bene. Non ho visto niente neanche io, chiaro?',
    premio: 1400,
  },

  /* ── Team CoTrAL — Rifugio di Rocca di Papa (Rifugio_cotral_rocca.tmj,
     sess. 8-12 set 2026): il covo vero, oltre il presidio di
     collegamento_Cotral. 6 grunt "normali" (già combattibili in giro per la
     grotta, sotto) + Marcello, ammiraglio/luogotenente CoTrAL di tipo Terra
     (nome scelto da Luca, sostituisce il precedente "Tarcisio" — "non si può
     sentire") — primo vero boss del Team CoTrAL. Cutscene con Baso (sess. 12
     set 2026): 2 grunt "forti" dedicati (sotto, cotral_grunt_forte_1/2) +
     Marcello stesso vengono affrontati in doppia con Baso come alleato — vedi
     _cutsceneBasoCotralRocca in js/map.js.
     Identità/nomi ancora provvisori vista la nota "Team CoTrAL da rifare". ── */
  'cotral_grunt_rocca_1': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 74, livello: 39 }, { id: 27, livello: 41 } ],
    dialogo_prima: 'Sei entrato più a fondo di quanto dovresti. Fatti sotto, allora.',
    dialogo_dopo: 'Bah... Marcello non sarà contento di questa falla nella sicurezza.',
    premio: 1440,
  },
  'cotral_grunt_rocca_2': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetta',
    squadra: [ { id: 41, livello: 39 }, { id: 218, livello: 41 } ],
    dialogo_prima: 'Il rifugio è sorvegliato a vista. Non farai un altro passo.',
    dialogo_dopo: 'Va bene... ma il grosso della squadra è ancora davanti a te.',
    premio: 1440,
  },
  'cotral_grunt_rocca_3': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 76, livello: 41 }, { id: 111, livello: 42 } ],
    dialogo_prima: 'Qua sotto la montagna nessuno ci trova. O almeno, così credevamo.',
    dialogo_dopo: 'Uffa... vabbè, tienitelo per te quello che hai visto.',
    premio: 1480,
  },
  'cotral_grunt_rocca_4': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetta',
    squadra: [ { id: 218, livello: 41 }, { id: 74, livello: 42 } ],
    dialogo_prima: 'Marcello ci ha ordinato di non far passare nessuno. Nessuno.',
    dialogo_dopo: 'Mo\' come glielo dico che sei passato lo stesso...',
    premio: 1480,
  },
  'cotral_grunt_rocca_5': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 111, livello: 42 }, { id: 76, livello: 43 } ],
    dialogo_prima: 'Un altro? Ma quanti siete lassù a Rocca di Papa?',
    dialogo_dopo: 'Vai pure avanti... Marcello ti aspetta comunque.',
    premio: 1520,
  },
  'cotral_grunt_rocca_6': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetta',
    squadra: [ { id: 27, livello: 42 }, { id: 41, livello: 43 } ],
    dialogo_prima: 'Ultima linea di difesa prima della sala di comando. Fatte sotto.',
    dialogo_dopo: 'Ao, sei tosto... ma con Marcello è un\'altra storia.',
    premio: 1520,
  },
  // I 2 grunt "forti" della cutscene con Baso (sess. 12 set 2026): più tosti
  // dei 6 normali sopra, affrontati in doppia (Baso alleato + tu) subito
  // dopo che Baso ti chiede aiuto. Mai raggiungibili come lotta singola
  // normale — solo tramite _cutsceneBasoCotralRocca (js/map.js).
  'cotral_grunt_forte_1': {
    nome: 'Addetto Scelto',
    squadra: [ { id: 51, livello: 44 } ],  // Dugtrio
    premio: 1800,
  },
  'cotral_grunt_forte_2': {
    nome: 'Addetta Scelta',
    squadra: [ { id: 31, livello: 44 } ],  // Nidoqueen
    premio: 1800,
  },
  // Squadra a 6 (sess. 12 set 2026, cutscene Baso/Rifugio Rocca): nello
  // scontro finale in doppia Marcello ne schiera 2 alla volta (uno dei due
  // "lati" del motore lotta-doppio, vedi js/map.js _cutsceneBasoCotralRocca),
  // gli altri 4 restano di riserva e scendono in campo mano a mano — asso
  // (Flygon) per ultimo. Squadra divisa in due metà da 3 per quello scontro;
  // se in futuro serve anche un 1v1 "normale" contro di lui, questa stessa
  // squadra intera resta comunque utilizzabile.
  'cotral_marcello_rocca': {
    sprite: 'Luogotenente_Cotral_rifugio_Rocca_di_papa', ritratto: 'trainer_SCIENTIST', vista: 5,
    classe: 'Ammiraglio CoTrAL', nome: 'Marcello',
    squadra: [
      { id: 75,  livello: 44 },  // Graveler
      { id: 112, livello: 45 },  // Rhydon
      { id: 34,  livello: 45 },  // Nidoking
      { id: 105, livello: 44 },  // Marowak
      { id: 208, livello: 45 },  // Steelix
      { id: 330, livello: 46 },  // Flygon (asso, per ultimo)
    ],
    dialogo_prima: 'Sei arrivato fin qui dentro la montagna? Impressionante, per un ragazzino. Ma qui comando io, e la terra risponde solo a me.',
    dialogo_dopo: 'Impossibile... nemmeno la roccia più dura regge per sempre, a quanto pare. Vai pure avanti, ragazzino. Ma non è finita qui.',
    premio: 3000,
  },

  /* ── Sfida dei Porchettari (Ariccia, 23:00-02:00) — 5 lotte di fila,
     orchestrate da GameMap.avviaSfidaPorchettari (js/map.js), innescate da
     'ariccia_sfida_porchettari' (dati/npc.js → sfidaPorchettari in app.js).
     Non sono trainer piazzati su Tiled: la squadra/livello/dialoghi si
     leggono da qui, ma appaiono solo durante la sequenza. ── */
  'porchettaro_sfida_1': {
    sprite: 'NPC 26', nome: 'Terzo',
    squadra: [ { id: 128, livello: 50 }, { id: 59, livello: 50 } ],
    dialogo_prima: 'Sono il numero 1! Vediamo se hai fame di lotta quanto noi de porchetta!',
    dialogo_dopo: 'Bella lotta! Ma nun è mica finita qui...',
    premio: 900,
  },
  'porchettaro_sfida_2': {
    sprite: 'NPC 26', nome: 'Ruggero',
    squadra: [ { id: 241, livello: 51 }, { id: 217, livello: 51 } ],
    dialogo_prima: 'So\' io mo\'! Speriamo che hai riscaldato bene i muscoli.',
    dialogo_dopo: 'Uffa. Vai pure avanti, tocca ar prossimo mo\'.',
    premio: 940,
  },
  'porchettaro_sfida_3': {
    sprite: 'NPC 26', nome: 'Amleto',
    squadra: [ { id: 297, livello: 52 }, { id: 317, livello: 52 } ],
    dialogo_prima: 'Terzo giro, e nun me pare che stai a rallentà!',
    dialogo_dopo: 'Bòna lotta davvero. Mo\' viè er bello però.',
    premio: 980,
  },
  'porchettaro_sfida_4': {
    sprite: 'NPC 26', nome: 'Dionigi',
    squadra: [ { id: 264, livello: 53 }, { id: 289, livello: 53 } ],
    dialogo_prima: 'Quarto! Sei ancora in piedi? Bravo, ma io nun so\' mica facile.',
    dialogo_dopo: 'Nun ce posso crede\'... Vabbè, l\'ùrtimo t\'aspetta.',
    premio: 1020,
  },
  'porchettaro_sfida_5': {
    sprite: 'NPC 26', nome: 'Anselmo',
    squadra: [ { id: 143, livello: 54 }, { id: 210, livello: 54 } ],
    dialogo_prima: 'So\' l\'urtimo, e so\' er più tosto! Fatte sotto, si ce la fai!',
    dialogo_dopo: 'Cinque su cinque contro te... nessuno c\'era mai riuscito. Rispetto.',
    premio: 1100,
  },

  /* ── Sfida dei Parenti di Baso (Via dei Laghi) — 5 lotte di fila, stesso
     schema dei Porchettari (GameMap.avviaSfidaParentiRocco). Squadre Roccia/
     Terra: un hobby di famiglia legato al Monte Cavo, indipendente dal fatto
     che Baso stesso alleni Lotta in palestra. Livelli sotto il suo (30-38)
     per restare credibili come "parenti", non come lui in persona. Chiavi
     tecniche (rocco_parente_sfida_N) lasciate invariate per non rompere i
     riferimenti incrociati in js/map.js/app.js. ── */
  'rocco_parente_sfida_1': {
    sprite: 'NPC 20', nome: 'Ilario',
    squadra: [ { id: 74, livello: 32 }, { id: 111, livello: 34 } ],
    dialogo_prima: 'Songo er cuggino de Baso. Puro io so\' duro come \'na roccia!',
    dialogo_dopo: 'Azz... m\'hai fatto a pezzi come \'no sasso sotto er martello.',
    premio: 780,
  },
  'rocco_parente_sfida_2': {
    sprite: 'NPC 20', nome: 'Demostene',
    squadra: [ { id: 75, livello: 34 }, { id: 299, livello: 35 } ],
    dialogo_prima: 'So\' er fratello più grosso. Baso m\'ha insegnato tutto quello che so.',
    dialogo_dopo: 'Vabbè... mica potevo esse\' tosto quanto lui.',
    premio: 820,
  },
  'rocco_parente_sfida_3': {
    sprite: 'trainer_HIKER', nome: 'Zio Learco',
    squadra: [ { id: 95, livello: 36 }, { id: 185, livello: 36 } ],
    dialogo_prima: 'So\' lo zio de Baso: co\' le rocce ce so\' cresciuto, mica come lui che l\'ha imparato dòppo.',
    dialogo_dopo: 'Eh, l\'esperienza nun basta sempre. Bravo davero.',
    premio: 860,
  },
  'rocco_parente_sfida_4': {
    sprite: 'NPC 20', nome: 'Cesira',
    squadra: [ { id: 112, livello: 37 }, { id: 337, livello: 38 } ],
    dialogo_prima: 'So\' la sorella de Baso. Nun me sottovalutà solo perché so\' \'na donna, eh!',
    dialogo_dopo: 'Bella lotta! Mo\' però c\'è l\'ùrtimo, e è tosto pure più de Baso.',
    premio: 900,
  },
  'rocco_parente_sfida_5': {
    sprite: 'NPC 20', nome: 'Nonno Ezechiele',
    squadra: [ { id: 306, livello: 39 }, { id: 76, livello: 41 }, { id: 305, livello: 42 } ],
    dialogo_prima: 'So\' er nonno. Prima de Baso, la palestra la teneva \'n mano io.',
    dialogo_dopo: 'Cinque su cinque contro tutta la famija... Baso sarà fiero de te, ragazzo\'.',
    premio: 1200,
  },

  /* ── Percorso 12 (Via dei Laghi ↔ Genzano, gated a 8 Medaglie) — 12
     allenatori richiesti da Luca, sessione 8 agosto (seconda parte). Livelli
     58-63: si accede solo dopo l'8ª medaglia, coerente col cap finale (58) e
     l'avvicinamento a Via Vittoria/Lega (60-66). Posizioni segnaposto lungo
     la mappa, Luca le sposta. ── */
  'all-p12-1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Veterano', nome: 'Serafino',
    squadra: [ { id: 306, livello: 59 }, { id: 330, livello: 60 } ],
    dialogo_prima: 'Questa è la Via Sacra. I Romani ci salivano a chiedere una vittoria. Tu da chi vieni a chiederla?',
    dialogo_dopo: 'Te la sei presa senza chiedere. Gli antichi avrebbero applaudito.',
    premio: 1450,
  },
  'all-p12-2': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 5,
    classe: 'Sensitiva', nome: 'Perpetua',
    squadra: [ { id: 65, livello: 59 }, { id: 282, livello: 60 } ],
    dialogo_prima: 'Hai rotto la roccia e spinto il masso. Sento che adesso vuoi spostare pure me.',
    dialogo_dopo: 'Spostata. L\'avevo sentito, ma speravo di sbagliarmi.',
    premio: 1450,
  },
  'all-p12-3': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Duro', nome: 'Fortunato',
    squadra: [ { id: 107, livello: 60 }, { id: 68, livello: 60 } ],
    dialogo_prima: 'La scala del santuario la sorveglio io. Otto medaglie? Bene: mostrale ai miei pugni!',
    dialogo_dopo: 'Sali. Lassù il silenzio è più forte di me, trattalo bene.',
    premio: 1500,
  },
  'all-p12-4': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 5,
    classe: 'Veterana', nome: 'Isolina',
    squadra: [ { id: 362, livello: 59 }, { id: 124, livello: 60 } ],
    dialogo_prima: 'In questo canalone l\'eco ripete tutto due volte. Anche le sconfitte! Anche le sconfitte!',
    dialogo_dopo: 'Ho perso... ho perso. Ecco, l\'hai sentita anche tu.',
    premio: 1450,
  },
  'all-p12-5': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 4,
    classe: 'Gentiluomo', nome: 'Aristide',
    squadra: [ { id: 306, livello: 60 }, { id: 289, livello: 60 } ],
    dialogo_prima: 'La dea Diana veniva qui a specchiarsi. Io vengo a pettinarmi. Un duello, mentre si asciuga il gel?',
    dialogo_dopo: 'Mi si è mosso un capello. Non mi succedeva dal 1998.',
    premio: 1500,
  },
  'all-p12-6': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Scalatore', nome: 'Rodolfo',
    squadra: [ { id: 95, livello: 60 }, { id: 76, livello: 60 } ],
    dialogo_prima: 'Quelle rocce laggiù le ho provate a spingere tutte. Non si passa se non sai romperle. E tu, ti rompi?',
    dialogo_dopo: 'Duro come il sasso giusto. Ricordati: prima la roccia, poi il masso.',
    premio: 1500,
  },
  'all-p12-7': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 4,
    classe: 'Motociclista', nome: 'Fabrizio',
    squadra: [ { id: 42, livello: 60 }, { id: 169, livello: 60 } ],
    dialogo_prima: 'Strada romana, duemila anni di buche. La mia schiena le conosce tutte per nome!',
    dialogo_dopo: 'Questa la chiamo "buca della sconfitta". È nuova.',
    premio: 1500,
  },
  'all-p12-8': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 4,
    classe: 'Escursionista', nome: 'Genoveffa',
    squadra: [ { id: 322, livello: 59 }, { id: 323, livello: 60 } ],
    dialogo_prima: 'Mani in tasca! Qui dietro non ci sono solo fragole, e l\'ultimo cestino me l\'ha svuotato un Linoone.',
    dialogo_dopo: 'Almeno tu hai chiesto prima. Cioè, hai lottato. Prendi quello che c\'è in fondo al filare.',
    premio: 1450,
  },
  'all-p12-9': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 4,
    classe: 'Gentiluomo', nome: 'Celestino',
    squadra: [ { id: 233, livello: 60 }, { id: 260, livello: 61 } ],
    dialogo_prima: 'Benvenuto alla Sosta dei Pellegrini. Ci si riposa, si beve e si perde contro di me. Di solito.',
    dialogo_dopo: 'Oggi il pellegrino stanco sono io. Mi siedo un attimo tra le colonne.',
    premio: 1550,
  },
  'all-p12-10': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 4,
    classe: 'Campeggiatore', nome: 'Torquato',
    squadra: [ { id: 359, livello: 60 } ],
    dialogo_prima: 'Ho portato un Pokémon solo. Gli altri avevano paura dei ricci di castagna. Lui fa paura ai ricci.',
    dialogo_dopo: 'Non è bastato. Torniamo a casa, tanto la strada la sente lui.',
    premio: 1400,
  },
  'all-p12-11': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Duro', nome: 'Anacleto',
    squadra: [ { id: 237, livello: 61 }, { id: 106, livello: 61 } ],
    dialogo_prima: 'Ogni curva di questa via ha un guardiano. Questa è la mia, e le curve larghe non mi piacciono!',
    dialogo_dopo: 'Sei passato all\'interno. Da manuale.',
    premio: 1600,
  },
  /* ── 4 allenatori aggiunti il 25 ott 2026: Luca aveva piazzato 4 copie
     identiche di "all-p12-2" (stesso sprite, stesso id) sdoppiando
     l'oggetto in Tiled — rinominate con sprite/squadra/dialoghi propri. ── */
  'all-p12-16': {
    sprite: 'trainer_ROCKER', ritratto: 'ROCKER', vista: 4,
    classe: 'Rocker', nome: 'Argante',
    squadra: [ { id: 101, livello: 60 }, { id: 82, livello: 59 } ],
    dialogo_prima: 'Terrazza di roccia, pubblico di sassi, acustica perfetta. Ti dedico il pezzo: si chiama "Scossa"!',
    dialogo_dopo: 'I sassi hanno applaudito te. Pubblico difficile.',
    premio: 1480,
  },
  'all-p12-17': {
    sprite: 'trainer_SUPERNERD', ritratto: 'SUPERNERD', vista: 4,
    classe: 'Supernerd', nome: 'Berengario',
    squadra: [ { id: 375, livello: 60 } ],
    dialogo_prima: 'Una scala sola, larga un passo. Ho calcolato che prima o poi saresti passato di qui. Ecco: adesso.',
    dialogo_dopo: 'Avevo calcolato anche la vittoria. La scala invece era giusta.',
    premio: 1500,
  },
  'all-p12-18': {
    sprite: 'trainer_ENGINEER', ritratto: 'ENGINEER', vista: 5,
    classe: 'Ingegnere', nome: 'Eliseo',
    squadra: [ { id: 208, livello: 60 } ],
    dialogo_prima: 'Sto misurando quei massi per farci un ponte. Mi serve un collaudo. Ti va di fare il carico?',
    dialogo_dopo: 'Collaudo superato. Da te, non dal ponte.',
    premio: 1550,
  },
  'all-p12-19': {
    sprite: 'trainer_CHANNELER', ritratto: 'CHANNELER', vista: 4,
    classe: 'Channeler', nome: 'Fulgenzia',
    squadra: [ { id: 200, livello: 59 }, { id: 94, livello: 60 } ],
    dialogo_prima: 'Il santuario parla solo a chi sta zitto. Gli spiriti dicono che tu hai le scarpe rumorose.',
    dialogo_dopo: 'Adesso tacciono anche loro. Ti hanno preso in simpatia, credo.',
    premio: 1500,
  },
  /* ── Monte Cavo — miniboss davanti ad Articuno (sessione 8 agosto, seconda
     parte). Squadra Ghiaccio/Fuoco/Roccia, livello medio tra il cap di Monte
     Porzio (34) e quello di Rocca di Papa (40) ≈ 37, come richiesto.
     speciale:true + curaDopoLotta:true sull'oggetto Tiled (js/map.js). ── */
  /* ── Monte Cavo — 5 allenatori "di guardia" (sessione 8 agosto, seconda
     parte, richiesti dopo il miniboss). Zona gated a 8 Medaglie, livelli
     58-63 come Percorso 12. Posizioni segnaposto lungo la salita verso
     Articuno, Luca le sposta. ── */
  'monte_cavo_1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Alpinista', nome: 'Bonifacio',
    squadra: [ { id: 306, livello: 59 }, { id: 344, livello: 60 } ],
    dialogo_prima: 'Quassù solo i più tosti arrivano. Vediamo se sei uno di quelli.',
    dialogo_dopo: 'Il freddo mi ha rallentato, ecco cos\'è stato.',
    premio: 1450,
  },
  'monte_cavo_2': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 5,
    classe: 'Escursionista', nome: 'Wanda',
    squadra: [ { id: 361, livello: 59 }, { id: 362, livello: 60 } ],
    dialogo_prima: 'La neve qui non si scioglie mai. Come i miei Pokémon Ghiaccio, che non mollano mai.',
    dialogo_dopo: 'Complimenti, non capita spesso di perdere quassù.',
    premio: 1450,
  },
  'monte_cavo_3': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Duro', nome: 'Erminio',
    squadra: [ { id: 95, livello: 60 }, { id: 76, livello: 60 } ],
    dialogo_prima: 'Mi alleno qui apposta: aria sottile, terreno duro. Fatte sotto.',
    dialogo_dopo: 'Va bene, va bene. Hai vinto tu stavolta.',
    premio: 1500,
  },
  'monte_cavo_4': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 5,
    classe: 'Gentiluomo', nome: 'Casimiro',
    squadra: [ { id: 124, livello: 60 }, { id: 221, livello: 60 } ],
    dialogo_prima: 'Un duello con vista sul cratere. Non capita tutti i giorni, non trova?',
    dialogo_dopo: 'Sconfitta elegante quanto il panorama. Complimenti.',
    premio: 1550,
  },
  'monte_cavo_5': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Veterano', nome: 'Ruggiero',
    squadra: [ { id: 78, livello: 60 }, { id: 219, livello: 61 }, { id: 137, livello: 61 } ],
    dialogo_prima: 'L\'ultimo prima della cima sono io. Articuno può aspettare ancora un minuto.',
    dialogo_dopo: 'Vai pure. Lassù ti aspetta la vera sfida.',
    premio: 1650,
  },

  'monte_cavo_miniboss': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Cercatore di Destino', nome: 'Ottaviano',
    squadra: [
      { id: 78,  livello: 39 },  // Rapidash (Fuoco)
      { id: 75,  livello: 41 },  // Graveler (Roccia/Terra)
      { id: 219, livello: 42 },  // Magcargo (Fuoco/Roccia)
      { id: 221, livello: 41 },  // Piloswine (Ghiaccio/Terra)
      { id: 124, livello: 43 },  // Jynx (Ghiaccio/Psico, l'asso)
    ],
    dialogo_prima: 'Fermo lì, cosa credi di fare? Sto aspettando da anni questo momento, questo Pokémon è mio, è il mio destino.',
    dialogo_dopo: 'Evidentemente \'sto destino è una cagata.',
    premio: 2500,
  },

  'all-p12-12': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Veterano', nome: 'Ambrogio',
    squadra: [ { id: 306, livello: 61 }, { id: 330, livello: 61 }, { id: 344, livello: 61 } ],
    dialogo_prima: 'Casello da una parte, Via Sacra dall\'altra. Il pedaggio però lo riscuoto io, e non do il resto!',
    dialogo_dopo: 'Hai pagato con gli interessi. Alla Lega ti aspetta gente che non fa sconti.',
    premio: 1700,
  },

  // Nati da un ID duplicato trovato su Percorso 12 (due oggetti Tiled con lo
  // stesso "all-p12-10/11/12", 6 ott 2026): la seconda posizione è diventata
  // un allenatore vero invece di un doppione morto. Stessi livelli (58-62).
  'all-p12-13': {
    sprite: 'trainer_SWIMMER_M', ritratto: 'SWIMMER_M', vista: 4,
    classe: 'Nuotatore', nome: 'Nereo',
    squadra: [ { id: 130, livello: 61 }, { id: 319, livello: 61 } ],
    dialogo_prima: 'Mi hanno detto "vai allo specchio d\'acqua". Era l\'altro. Qui l\'acqua mi arriva al ginocchio!',
    dialogo_dopo: 'Ho perso all\'asciutto. In mare era un\'altra storia, lo giuro.',
    premio: 1600,
  },
  'all-p12-14': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 4,
    classe: 'Entomologo', nome: 'Ferruccio',
    squadra: [ { id: 267, livello: 60 }, { id: 269, livello: 61 } ],
    dialogo_prima: 'Zitto e fermo! Su quel pino c\'è una cosa con sei zampe che in città non avete mai visto.',
    dialogo_dopo: 'È volata via. Però nel taccuino ci metto te, sotto "predatori".',
    premio: 1550,
  },
  'all-p12-15': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 4,
    classe: 'Sensitiva', nome: 'Odalys',
    squadra: [ { id: 302, livello: 61 }, { id: 358, livello: 61 } ],
    dialogo_prima: 'Oltre la siepe c\'è un giardino che nessuno apre da anni. Io so perché. Vuoi saperlo? Vinci.',
    dialogo_dopo: 'Nessuno lo apre perché nessuno ha Taglio. Tutto qui. I misteri deludono sempre.',
    premio: 1650,
  },

  /* ── VIA VITTORIA — dungeon finale pre-Lega, 12 allenatori + 2 rivali
     (13 agosto). Livelli 55-63, coerenti col cap 60 e coi livelli 60-66
     della Lega. Piazzati in Tiled come oggetti type "trainer" sui piani
     1f-5f (vedi sprites/maps_tiled/via vittoria_Nf.tmj, layer "eventi"). ── */

  'via_vittoria_1': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Cinturanera', nome: 'Ennio',
    squadra: [ { id: 67, livello: 63 }, { id: 296, livello: 64 } ],
    dialogo_prima: 'Prima della Lega, un ultimo allenamento. Tu vai bene.',
    dialogo_dopo: 'Il corpo regge, ma la tecnica va affinata. Complimenti.',
    premio: 1680,
  },
  'via_vittoria_2': {
    sprite: 'trainer_COOLTRAINER_F', ritratto: 'COOLTRAINER_F', vista: 6,
    classe: 'Fuoriclasse', nome: 'Iris',
    squadra: [ { id: 302, livello: 63 }, { id: 353, livello: 64 }, { id: 200, livello: 65 } ],
    dialogo_prima: 'Chi arriva fin qui merita una sfida vera. Cominciamo.',
    dialogo_dopo: 'Notevole. Alla Lega ti staranno aspettando.',
    premio: 1740,
  },
  'via_vittoria_3': {
    sprite: 'trainer_POKEMANIAC', ritratto: 'POKEMANIAC', vista: 5,
    classe: 'Maniaco', nome: 'Sisto',
    squadra: [ { id: 95, livello: 64 }, { id: 246, livello: 65 } ],
    dialogo_prima: 'Ho scavato qui dentro per settimane. Guarda cosa ho trovato!',
    dialogo_dopo: 'Vabbè, torno a scavare.',
    premio: 1710,
  },
  'via_vittoria_4': {
    sprite: 'trainer_SWIMMER_M', ritratto: 'SWIMMER_M', vista: 5,
    classe: 'Nuotatore', nome: 'Dante',
    squadra: [ { id: 117, livello: 63 }, { id: 130, livello: 65 } ],
    dialogo_prima: 'Pure qui sott\'acqua, e mo\' che famo?',
    dialogo_dopo: 'Bella lotta, davero.',
    premio: 1660,
  },
  'via_vittoria_5': {
    sprite: 'trainer_SWIMMER2_F', ritratto: 'SWIMMER2_F', vista: 5,
    classe: 'Nuotatrice', nome: 'Ottavia',
    squadra: [ { id: 363, livello: 64 }, { id: 184, livello: 65 } ],
    dialogo_prima: 'L\'acqua qua dentro è gelida, ma io so\' allenata.',
    dialogo_dopo: 'Freddo o no, hai vinto tu.',
    premio: 1690,
  },
  'via_vittoria_6': {
    sprite: 'trainer_GAMBLER', ritratto: 'GAMBLER', vista: 5,
    classe: 'Scommettitore', nome: 'Furio',
    squadra: [ { id: 119, livello: 64 }, { id: 116, livello: 63 }, { id: 129, livello: 65 } ],
    dialogo_prima: 'Scommetto tutto su questa lotta. Che vinca il migliore.',
    dialogo_dopo: 'Ho perso la scommessa, ma è stato divertente.',
    premio: 1720,
  },
  'via_vittoria_7': {
    sprite: 'trainer_JUGGLER', ritratto: 'JUGGLER', vista: 5,
    classe: 'Giocoliere', nome: 'Ezio',
    squadra: [ { id: 356, livello: 65 }, { id: 42, livello: 66 } ],
    dialogo_prima: 'Un po\' di magia oscura per accompagnarti, che dici?',
    dialogo_dopo: 'Il trucco non ha funzionato, sei stato più bravo tu.',
    premio: 1750,
  },
  // Anselmo (3F) e Curzio (4F), 1 gen 2027: prima lì c'erano due copie di Furio
  // (via_vittoria_6) e battendone uno sparivano tutti e tre.
  'via_vittoria_8': {
    sprite: 'trainer_SUPERNERD', ritratto: 'SUPERNERD', vista: 5,
    classe: 'Secchione', nome: 'Anselmo',
    squadra: [ { id: 82, livello: 64 }, { id: 359, livello: 66 } ],
    dialogo_prima: 'Ho calcolato tutto: passi, mosse, probabilità. Hai il 12 per cento di uscire da qui. Arrotondato per eccesso.',
    dialogo_dopo: 'Ho dimenticato di portare l\'uno. Succede anche ai migliori.',
    premio: 1800,
  },
  'via_vittoria_9': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Alpinista', nome: 'Curzio',
    squadra: [ { id: 305, livello: 65 }, { id: 306, livello: 66 } ],
    dialogo_prima: 'Monte Cavo, il Tuscolo, il Vulcano: li ho scalati tutti. Mi manca solo un avversario che non si fermi a metà salita!',
    dialogo_dopo: 'Stavolta la cima è tua. Goditi la vista... cioè, la grotta.',
    premio: 1760,
  },
  'via_vittoria_10': {
    sprite: 'trainer_BEAUTY', ritratto: 'BEAUTY', vista: 5,
    classe: 'Modella', nome: 'Fiorenza',
    squadra: [ { id: 231, livello: 59 }, { id: 232, livello: 60 } ],
    dialogo_prima: 'Che posto orribile per il trucco, ma la lotta è lotta.',
    dialogo_dopo: 'Hai rovinato la messa in piega. Ben fatto comunque.',
    premio: 1740,
  },
  'via_vittoria_11': {
    sprite: 'trainer_RUINMANIAC', ritratto: 'RUINMANIAC', vista: 5,
    classe: 'Archeologo', nome: 'Delfo',
    squadra: [ { id: 337, livello: 60 }, { id: 338, livello: 60 } ],
    dialogo_prima: 'Queste rovine nascondono segreti antichi. E pure una bella lotta.',
    dialogo_dopo: 'I segreti restano tuoi stavolta.',
    premio: 1770,
  },
  'via_vittoria_12': {
    sprite: 'trainer_CUEBALL', ritratto: 'CUEBALL', vista: 6,
    classe: 'Duro', nome: 'Genesio',
    squadra: [ { id: 328, livello: 65 }, { id: 329, livello: 67 }, { id: 227, livello: 68 } ],
    dialogo_prima: 'Ultima fatica prima della Lega. Dacce dentro.',
    dialogo_dopo: 'Va bene così, tocca a te ora.',
    premio: 1790,
  },

  /* ── 15 allenatori aggiunti il 25 ott 2026 (richiesta esplicita di Luca):
     Luca aveva piazzato 18 copie identiche di "via_vittoria_6" sparse tra
     2F/3F/4F (stesso id, stesso sprite — bug di "tutti uguali" + lo
     stesso id condiviso li avrebbe segnati tutti sconfitti insieme non
     appena ne battevi uno). Rinominate le 15 copie IN PIÙ (oltre alle 3
     originali già distinte su ciascun piano) con sprite/squadra/dialoghi
     propri, tutte con movimento:random sull'oggetto Tiled. ── */
  'via_vittoria_13': {
    sprite: 'trainer_BEAUTY', ritratto: 'BEAUTY', vista: 5,
    classe: 'Bellezza', nome: 'Clelia',
    squadra: [ { id: 350, livello: 65 } ],
    dialogo_prima: 'Non è un posto per una come me, lo so. Ma sono qui per restarci.',
    dialogo_dopo: 'Che peccato, mi ero vestita così bene per l\'occasione.',
    premio: 1700,
  },
  'via_vittoria_14': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Gentildonna', nome: 'Dafne',
    squadra: [ { id: 210, livello: 64 } ],
    dialogo_prima: 'Mio padre dice che la Lega non è un posto per signorine. Gli farò vedere.',
    dialogo_dopo: 'Forse aveva ragione lui... ma non lo ammetterò mai.',
    premio: 1700,
  },
  'via_vittoria_15': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Duro', nome: 'Emiliano',
    squadra: [ { id: 297, livello: 65 }, { id: 237, livello: 64 } ],
    dialogo_prima: 'Pugno e mente, in equilibrio. Vediamo se tu hai lo stesso controllo.',
    dialogo_dopo: 'Equilibrio rispettato. Sei forte.',
    premio: 1740,
  },
  'via_vittoria_16': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 5,
    classe: 'Campeggiatore', nome: 'Lazzaro',
    squadra: [ { id: 217, livello: 65 } ],
    dialogo_prima: 'Ho piantato la tenda proprio qui, in mezzo al percorso. Scomodo per te, comodo per me.',
    dialogo_dopo: 'Smonto le tende e ti lascio passare.',
    premio: 1700,
  },
  'via_vittoria_17': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 5,
    classe: 'Gentiluomo', nome: 'Aldobrando',
    squadra: [ { id: 148, livello: 64 } ],
    dialogo_prima: 'Permetta che mi presenti prima di sfidarla, è solo educazione.',
    dialogo_dopo: 'Che modi squisiti, anche in battaglia.',
    premio: 1720,
  },
  'via_vittoria_18': {
    sprite: 'trainer_SAILOR', ritratto: 'SAILOR', vista: 5,
    classe: 'Marinaio', nome: 'Brunello',
    squadra: [ { id: 130, livello: 66 } ],
    dialogo_prima: 'Ho navigato acque peggiori di questo corridoio, fidati.',
    dialogo_dopo: 'Bella tempesta, questa lotta.',
    premio: 1750,
  },
  'via_vittoria_19': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 5,
    classe: 'Addestratore', nome: 'Eustachio',
    squadra: [ { id: 22, livello: 63 }, { id: 227, livello: 65 } ],
    dialogo_prima: 'I miei uccelli volano più in alto di qualsiasi tuo sogno di Lega.',
    dialogo_dopo: 'Atterrati, stavolta. Ben fatto.',
    premio: 1710,
  },
  'via_vittoria_20': {
    sprite: 'trainer_FISHERMAN', ritratto: 'FISHERMAN', vista: 5,
    classe: 'Pescatore', nome: 'Ildebrando',
    squadra: [ { id: 99, livello: 64 }, { id: 342, livello: 65 } ],
    dialogo_prima: 'Qui non si pesca, ma io la mia lotta la tiro su comunque.',
    dialogo_dopo: 'Pesce grosso scappato stavolta, eh?',
    premio: 1710,
  },
  'via_vittoria_21': {
    sprite: 'trainer_BURGLAR', ritratto: 'BURGLAR', vista: 5,
    classe: 'Incendiario', nome: 'Gaudenzio',
    squadra: [ { id: 323, livello: 65 } ],
    dialogo_prima: 'Fuoco e cenere, questo è il mio stile. Scottati pure.',
    dialogo_dopo: 'Mi hai spento sul serio, complimenti.',
    premio: 1730,
  },
  'via_vittoria_22': {
    sprite: 'trainer_POKEMONRANGER_F', ritratto: 'POKEMONRANGER_F', vista: 5,
    classe: 'Ranger', nome: 'Ippolita',
    squadra: [ { id: 288, livello: 63 }, { id: 289, livello: 67 } ],
    dialogo_prima: 'Proteggo questo percorso come proteggerei una riserva naturale. Con tutto quello che ho.',
    dialogo_dopo: 'Hai superato la riserva. Complimenti davvero.',
    premio: 1760,
  },
  'via_vittoria_23': {
    sprite: 'trainer_TAMER', ritratto: 'TAMER', vista: 5,
    classe: 'Domatore', nome: 'Quirino',
    squadra: [ { id: 208, livello: 65 } ],
    dialogo_prima: 'Ho domato bestie ben peggiori del tuo Pokémon. Vediamo.',
    dialogo_dopo: 'Domato io, stavolta. Rispetto.',
    premio: 1730,
  },
  'via_vittoria_24': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 5,
    classe: 'Motociclista', nome: 'Romolo',
    squadra: [ { id: 89, livello: 64 }, { id: 110, livello: 64 } ],
    dialogo_prima: 'Vengo a tutta velocità, verso la Lega. Nessuno mi ferma, nemmeno tu.',
    dialogo_dopo: 'Frenata brusca. Hai vinto tu.',
    premio: 1710,
  },
  'via_vittoria_25': {
    sprite: 'trainer_RUINMANIAC', ritratto: 'RUINMANIAC', vista: 5,
    classe: 'Archeologo', nome: 'Tarquinio',
    squadra: [ { id: 76, livello: 65 } ],
    dialogo_prima: 'Ho studiato rovine antiche quanto questa Via. Ora studio te.',
    dialogo_dopo: 'Scoperta interessante, la tua forza.',
    premio: 1720,
  },
  'via_vittoria_26': {
    sprite: 'trainer_POKEMANIAC', ritratto: 'POKEMANIAC', vista: 5,
    classe: 'Fanatico', nome: 'Zenone',
    squadra: [ { id: 295, livello: 65 } ],
    dialogo_prima: 'Conosco ogni specie fino al numero 386. E il tuo, lo conosco già.',
    dialogo_dopo: 'Studio aggiornato: sei più forte di quanto pensassi.',
    premio: 1730,
  },
  'via_vittoria_27': {
    sprite: 'trainer_COOLTRAINER_M', ritratto: 'COOLTRAINER_M', vista: 5,
    classe: 'Fuoriclasse', nome: 'Ciriaco',
    squadra: [ { id: 65, livello: 65 }, { id: 68, livello: 66 } ],
    dialogo_prima: 'L\'ultimo gradino prima della Lega merita un avversario serio. Eccomi.',
    dialogo_dopo: 'Serio e sconfitto. Complimenti vivissimi.',
    premio: 1780,
  },

  /* ── Rivale REMO — ricompare a Via Vittoria, ultima tappa prima della
     Lega (stesso pattern "tappa" di rivale_tuscolo: in Tiled si passa
     tappa/asso_livello sull'oggetto e la squadra si scala in automatico,
     vedi costruisciSquadraRivale in js/map.js). Flag di vittoria dedicato
     e diverso da rivale_tuscolo_battuto: è un incontro distinto. ── */
  'rivale_via_vittoria': {
    sprite: 'RIVALE_1', ritratto: 'POKEMONTRAINER_Brendan', vista: 6,
    classe: 'Rivale', nome: 'Green',
    rivale: true,
    flagVittoria: 'rivale_via_vittoria_battuto',
    squadra: [                  // fallback se manca la prop "tappa"
      { id: 262, livello: 65 },
      { id: 289, livello: 65 },
      { id: 18,  livello: 66 },
    ],
    dialogo_prima: 'Eccoci, l\'ultima volta prima della Lega. Dopo questa, ci si rivede sul trono.',
    dialogo_dopo: 'Ancora tu... Vabbè, ci si rivede a Colonna. Preparati sul serio.',
    premio: 3000,
  },

  /* ── Secondo rivale — RISOLTO (richiesta esplicita di Luca, 10 ott
     2026, D13 chiusa): non è un terzo personaggio, è l'ALTRO rivale
     scelto al laboratorio (Green o Blue) che qui NON hai affrontato —
     stesso identico meccanismo di rivale_via_vittoria, risolto
     dinamicamente via altroRivale()/rivaleDinamico nella cutscene
     'via_vittoria_due_rivali_facile'/'_difficile' (dati/cutscene.js).
     nome/squadra qui sotto sono solo fallback se mai venisse combattuto
     FUORI dalla cutscene (oggi non succede). ── */
  'rivale2_via_vittoria': {
    sprite: 'Rivale_2', ritratto: 'trainer_rivale_2', vista: 6,
    classe: 'Rivale', nome: 'Blue', rivale: true,
    // rivaleAltro (22 ott 2026, bug trovato: questo trainer risolveva SEMPRE
    // su stato.rivale come rivale_via_vittoria, mostrando la stessa identità/
    // squadra per entrambi): dice al motore che QUESTO è sempre l'ALTRO
    // rivale (quello NON scelto al laboratorio), non il tuo — vedi
    // risolviRivaleGiusto in js/map.js.
    rivaleAltro: true,
    flagVittoria: 'rivale2_via_vittoria_battuto',
    squadra: [ { id: 302, livello: 65 }, { id: 359, livello: 66 }, { id: 248, livello: 67 } ],
    dialogo_prima: 'Allora, ci risentiamo prima della Lega. Non pensare che sia finita qui.',
    dialogo_dopo: 'Forte. Davvero forte. Ci vediamo a Colonna.',
    premio: 2200,
  },

  /* ── Lega Pokémon di Colonna (sess. 5 set 2026): un membro del
     Superquattro/Campione per piano (1f-4f Superquattro, 5f Campione).
     Il campo "squadra" qui NON viene mai letto per loro: _avviaLottaTrainer
     in js/map.js vede "superquattro"/"campione" e pesca la squadra vera dal
     pool con estraiTeamSuperquattro()/estraiTeamRemo() (js/app.js, sistema
     già scritto — SUPERQUATTRO/REMO_LEGA in js/data.js, 5 random + core più
     forte sempre per ultimo, come da CLAUDE.md). "squadra" resta solo come
     fallback di sicurezza se quelle funzioni non fossero disponibili. ── */
  'sq_captain': {
    sprite: 'Capitano', ritratto: 'ELITEFOUR_Bruno', vista: 5,
    classe: 'Superquattro', nome: 'Captain',
    superquattro: 'sq-captain',
    pokemonFianco: true,   // richiesta Luca 20 ott 2026: anche Superquattro/Campione
    flagVittoria: 'sq_captain_battuto',
    squadra: [ { id: 248, livello: 71 } ],   // fallback: solo il core (Tyranitar)
    // Dialoghi epici (22 ott 2026, richiesta esplicita di Luca): 2-3 battute
    // pre e post, non più una riga sola — array di stringhe, mostrate in
    // sequenza da mostraDialogo/di (vedi righeDialogo in js/map.js).
    dialogo_prima: [
      'Fin qui sei arrivato camminando sulle ossa di chi ha fallito prima di te.',
      'Io sono la roccia su cui si spezzano. Lotta, Roccia, Buio, Terra: la forza bruta della terra stessa.',
      'Mostrami se sei fatto della stessa pietra, o se ti sbricioli come tutti gli altri.',
    ],
    dialogo_dopo: [
      'Impressionante. La pietra si è incrinata, per la prima volta in anni.',
      'Ma non illuderti: io ero solo la prima sala. Le prossime sono ancora più dure.',
      'Vai. Te lo sei guadagnato.',
    ],
    premio: 12000,
    oggettiCura: [{ chiave: 'curatotale', quantita: 3 }],   // richiesta Luca 20 ott 2026
  },
  'sq_pres': {
    sprite: 'Er_pres_superquattro', ritratto: 'ELITEFOUR_Lance', vista: 5,
    classe: 'Superquattro', nome: 'Pres',
    superquattro: 'sq-pres',
    pokemonFianco: true,   // richiesta Luca 20 ott 2026: anche Superquattro/Campione
    flagVittoria: 'sq_pres_battuto',
    squadra: [ { id: 149, livello: 72 } ],   // fallback: solo il core (Dragonite)
    dialogo_prima: [
      'Benvenuto nella sala del tuono e delle scaglie di drago.',
      'Ho visto tempeste che hanno spazzato via intere squadre in un amen. Io sono la tempesta.',
      'Elettro, Drago, Acqua: tre forze che non perdonano un passo falso. Dimostrami il tuo.',
    ],
    dialogo_dopo: [
      'Il tuono si è placato... e per la prima volta, non per mano mia.',
      'Hai cavalcato la tempesta invece di esserne travolto. Raro.',
      'Vai avanti, hai guadagnato il diritto di continuare.',
    ],
    premio: 13000,
    oggettiCura: [{ chiave: 'curatotale', quantita: 3 }],   // richiesta Luca 20 ott 2026
  },
  'sq_dema': {
    sprite: 'Dema_superquattro', ritratto: 'ELITEFOUR_Lorelei', vista: 5,
    classe: 'Superquattro', nome: 'Dema',
    superquattro: 'sq-dema',
    pokemonFianco: true,   // richiesta Luca 20 ott 2026: anche Superquattro/Campione
    flagVittoria: 'sq_dema_battuto',
    squadra: [ { id: 282, livello: 72 } ],   // fallback: solo il core (Gardevoir)
    dialogo_prima: [
      'Folletto, Volante, Psico: la mente, il cuore, il cielo. Tre modi di spezzare la volontà altrui.',
      'Ho già visto come finisce questa lotta, nella tua mente, prima ancora che inizi.',
      'Vediamo se il destino che ho letto è davvero quello che si realizzerà.',
    ],
    dialogo_dopo: [
      'La tua mente è più forte della mia magia. Non lo avevo previsto.',
      'Per la prima volta, il futuro che ho visto non si è avverato: il tuo.',
      'Avanti, campione di domani.',
    ],
    premio: 13000,
    oggettiCura: [{ chiave: 'curatotale', quantita: 3 }],   // richiesta Luca 20 ott 2026
  },
  'sq_marcuois': {
    sprite: 'Marcus_superquattro', ritratto: 'ELITEFOUR_Agatha', vista: 5,
    classe: 'Superquattro', nome: 'Marcuois',
    superquattro: 'sq-marcuois',
    pokemonFianco: true,   // richiesta Luca 20 ott 2026: anche Superquattro/Campione
    flagVittoria: 'sq_marcuois_battuto',
    squadra: [ { id: 376, livello: 73 } ],   // fallback: solo il core (Metagross)
    dialogo_prima: [
      'L\'ultima sala prima del Campione. Acciaio, Acqua, Psico: corazza impenetrabile e mente di ferro.',
      'Chi arriva fin qui ha già vinto tre volte. Ma questa non è una formalità.',
      'Il mio Metagross calcola mille mosse al secondo. Vediamo quante ne basteranno a fermarti.',
    ],
    dialogo_dopo: [
      'Acciaio spezzato. Non credevo fosse possibile.',
      'Nemmeno un calcolo da mille mosse al secondo ha previsto questo.',
      'Vai dal Campione. Ha aspettato a lungo qualcuno come te.',
    ],
    premio: 14000,
    oggettiCura: [{ chiave: 'curatotale', quantita: 3 }],   // richiesta Luca 20 ott 2026
  },
  /* ── Grotta Perduta di Deoxys (22 ott 2026, richiesta esplicita di Luca):
     "alcuni sono esploratori che ti sfidano se ci parli perché hanno saputo
     di questo meteorite" — 2 escursionisti indipendenti (niente a che fare
     coi team) e 3 Grunt CoTrAL (stesso principio del resto della sotto-trama
     CoTrAL: vogliono il minerale per i loro scopi). Livelli in linea con gli
     altri contenuti post-Lega (vedi gdf_grotta_vulcano_1f_* sopra, Lv.71). ── */
  'deoxys_grotta_escursionista1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Fulvio',
    squadra: [{ id: 112, livello: 76 }, { id: 208, livello: 76 }],
    dialogo_prima: 'Ho sentito dire che in fondo a questa grotta c\'è un minerale mai visto prima. Lo trovo io prima di te!',
    dialogo_dopo: 'Vabbè... tienitelo pure, il minerale. Io levo le tende.',
    premio: 1400,
  },
  'deoxys_grotta_escursionista2': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 5,
    classe: 'Escursionista', nome: 'Flaminia',
    squadra: [{ id: 286, livello: 76 }, { id: 272, livello: 76 }],
    dialogo_prima: 'Pure tu sei venuta per il minerale "caduto dal cielo"? La fila la faccio io.',
    dialogo_dopo: 'Mizzeca... va bene, passa. Ma dimmi almeno com\'è fatto, quando lo trovi!',
    premio: 1400,
  },
  'deoxys_grotta_cotral1': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [{ id: 89, livello: 76 }, { id: 82, livello: 77 }],
    dialogo_prima: 'Il CoTrAL ha fiutato quel minerale prima della concorrenza. Non passerai.',
    dialogo_dopo: 'Riferirò tutto. Stavolta hai vinto tu, ma il Comandante lo saprà.',
    premio: 1600,
  },
  'deoxys_grotta_cotral2': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetta',
    squadra: [{ id: 65, livello: 77 }, { id: 178, livello: 76 }],
    dialogo_prima: 'Un minerale caduto dal cielo... immagina cosa potremmo farne noi. Fatti da parte.',
    dialogo_dopo: 'Tsk. Il Progetto dovrà aspettare, allora.',
    premio: 1600,
  },
  'deoxys_grotta_cotral3': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [{ id: 229, livello: 77 }, { id: 354, livello: 76 }],
    dialogo_prima: 'Siamo in tre qui dentro, e tu da solo. Fai due conti.',
    dialogo_dopo: 'I conti non tornano mai come vorrei, con te in giro.',
    premio: 1600,
  },
  'deoxys_grotta_scienziato': {
    sprite: 'trainer_SCIENTIST', ritratto: 'SCIENTIST', vista: 5,
    classe: 'Scienziato', nome: 'Dottor Mancini',
    squadra: [{ id: 101, livello: 77 }, { id: 375, livello: 77 }],
    dialogo_prima: 'Studio quel minerale da anni sulla carta. Vediamo se so difenderlo anche sul campo.',
    dialogo_dopo: 'Interessante... la mia teoria sulla sua composizione andrà rivista. E anche la mia squadra, a quanto pare.',
    premio: 1700,
  },

  'campione_remo': {
    // Stesso sprite del Remo "rivale" (rivale_via_vittoria sopra): è lo
    // stesso personaggio, non un allenatore generico — deve sembrare lui.
    sprite: 'RIVALE_1', ritratto: 'POKEMONTRAINER_Brendan', vista: 5,
    classe: 'Campione', nome: 'Green',
    campioneLega: true,
    pokemonFianco: true,   // richiesta Luca 20 ott 2026: anche Superquattro/Campione
    flagVittoria: 'campione_remo_battuto',
    squadra: [ { id: 6, livello: 75 } ],     // fallback: solo un core plausibile
    // Dialogo pre-lotta allungato (richiesta esplicita di Luca, 25 ott
    // 2026: "fagli dire qualcosa un po' allungato", {nome} sostituito dal
    // motore in righeDialogo, js/map.js).
    dialogo_prima: [
      '{nome}... ce siamo. Non pensavo che sarei arrivato fin qui a aspettatte proprio io.',
      'Da quando ci siamo sfidati la prima volta, al laboratorio, so\' cambiato tanto — e penso sia successo pure a te.',
      'Ho visto ogni medaglia che hai preso, ogni palestra, ogni dungeon. Non sei più quello che è partito da Borgata Tuscolana.',
      'Ma io sono il Campione dei Castelli Romani per un motivo, {nome}. Qui non si passa per fortuna.',
      'Dammi il tuo meglio. Io te do\' il mio!',
    ],
    dialogo_dopo: 'Hai vinto. Sei tu il nuovo Campione dei Castelli Romani.',
    premio: 20000,
    oggettiCura: [{ chiave: 'curatotale', quantita: 4 }],   // richiesta Luca 20 ott 2026 (4 per il Campione)
  },

  /* ── Osservatorio CoTrAL (sess. 15 set 2026, ridisegnato dopo il primo
     giro — coppie "in scatola" bocciate da Luca): ogni grunt è SOLO, libera
     di girare per il piano (movimento:'random' sull'oggetto Tiled), con una
     squadra da 4-6 Pokémon per reggere da solo un 2 CONTRO 1 (tu + Camilla
     alleata contro di lui — Battle.avviaDoppia opzioni.alleato, vedi
     js/map.js _checkOsservatorioGruntTrigger). Il Boss del 2F resta
     deferito a una sessione dedicata (solo trigger/cutscene, nessuna
     squadra qui). ── */
  // Progressione di livello/squadra RIVISTA (sess. 17 set 2026, richiesta
  // esplicita di Luca: "i grunt non possono avere lo stesso team del
  // luogotenente, devono essere un pochino più scarsi"). Prima tutti i
  // grunt (esterni + 3 piani) e il Luogotenente pescavano dalla STESSA
  // manciata di specie Roccia/Terra/Acciaio a livelli quasi identici
  // (54-58 i grunt, 57-60 il Luogotenente): nessuna vera scalata di
  // difficoltà. Ora: Flygon e Steelix sono ESCLUSIVI del Luogotenente
  // (nessun grunt li usa), e i livelli salgono per davvero via via che si
  // sale nell'edificio (45 esterni → 48-50 1F → 51-53 2F → 53-55 3F → 57-60
  // Luogotenente), così il salto di forza all'ultimo piano si sente.
  'cotral_osservatorio_grunt_ext_1': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 0,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 74, livello: 49 } ],   // Geodude
    dialogo_prima: 'Qui non si passa, ficcanaso. Ordini dall\'alto.',
    dialogo_dopo: 'Impossibile... richiamo rinforzi.',
    premio: 1800,
  },
  'cotral_osservatorio_grunt_ext_2': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 0,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 27, livello: 49 } ],   // Sandshrew
    dialogo_prima: 'La Capopalestra ha già dato fastidio abbastanza. Tu non ti aggiungere.',
    dialogo_dopo: 'Non... non doveva andare così.',
    premio: 1800,
  },
  'cotral_osservatorio_1f_a': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 0,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [
      { id: 75,  livello: 52 },   // Graveler
      { id: 105, livello: 52 },   // Marowak
      { id: 28,  livello: 53 },   // Sandslash
    ],
    dialogo_prima: 'Il rifugio è scoperto, tanto vale sporcarsi le mani.',
    premio: 2600,
  },
  'cotral_osservatorio_1f_b': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 0,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [
      { id: 34,  livello: 52 },   // Nidoking
      { id: 31,  livello: 52 },   // Nidoqueen
      { id: 51,  livello: 53 },   // Dugtrio
    ],
    dialogo_prima: 'Non dovevi vedere niente di tutto questo.',
    premio: 2600,
  },
  'cotral_osservatorio_1f_c': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 0,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [
      { id: 112, livello: 53 },   // Rhydon
      { id: 75,  livello: 53 },   // Graveler
      { id: 31,  livello: 54 },   // Nidoqueen
    ],
    dialogo_prima: 'Qui dentro comandiamo noi, ricordatelo.',
    premio: 2800,
  },
  'cotral_osservatorio_2f_a': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 0,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [
      { id: 51,  livello: 55 },   // Dugtrio
      { id: 105, livello: 55 },   // Marowak
      { id: 34,  livello: 56 },   // Nidoking
      { id: 75,  livello: 56 },   // Graveler
    ],
    dialogo_prima: 'Sei arrivato più a fondo di chiunque altro. Fin qui, però.',
    premio: 3200,
  },
  'cotral_osservatorio_2f_b': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 0,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [
      { id: 112, livello: 55 },   // Rhydon
      { id: 28,  livello: 56 },   // Sandslash
      { id: 31,  livello: 56 },   // Nidoqueen
      { id: 105, livello: 57 },   // Marowak
    ],
    dialogo_prima: 'La statua non è un semplice ornamento, sai? Ma questo non ti riguarda.',
    premio: 3200,
  },
  'cotral_osservatorio_3f_a': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 0,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [
      { id: 34,  livello: 57 },   // Nidoking
      { id: 51,  livello: 57 },   // Dugtrio
      { id: 112, livello: 57 },   // Rhydon
      { id: 75,  livello: 57 },   // Graveler
      { id: 105, livello: 58 },   // Marowak
    ],
    dialogo_prima: 'Ultimo piano, ultima possibilità di andartene.',
    premio: 3600,
  },
  // Luogotenente CoTrAL (3F, SOLO — nessuna guardia): sconfitto, lascia la
  // Chiave Segreta. Squadra da 6, tenore boss di piano: Flygon e Steelix
  // sono SOLO suoi (nessun grunt li schiera), livelli 57-60 chiaramente
  // sopra tutto il resto del roster CoTrAL dell'Osservatorio. Nome
  // "Francesca" assegnato il 13 ott 2026 (prima era senza nome).
  'cotral_osservatorio_luogotenente': {
    sprite: 'Luogotenente_Cotral_Osservatorio', ritratto: 'trainer_CoTral_F', vista: 0,
    classe: 'Luogotenente CoTrAL', nome: 'Francesca',
    squadra: [
      { id: 75,  livello: 59 },   // Graveler
      { id: 105, livello: 59 },   // Marowak
      { id: 31,  livello: 59 },   // Nidoqueen
      { id: 330, livello: 59 },   // Flygon (esclusivo)
      { id: 208, livello: 60 },   // Steelix (esclusivo)
      { id: 112, livello: 60 },   // Rhydon (asso)
    ],
    dialogo_prima: 'Tu... non dovresti essere qui. Nessuno arriva così lontano senza essere fermato prima.',
    dialogo_dopo: 'Va bene, va bene! Tieni questa maledetta chiave, e sparisci da qui prima che arrivi il Comandante.',
    premio: 4500,
  },
  // Comandante CoTrAL "Tom" (nome assegnato da Luca il 6 ott 2026) — boss
  // finale della cutscene del 2F (sess. 18 set 2026). Lotta 1 CONTRO 1
  // (Camilla si tira indietro apposta, "andiamo uno alla volta"), gestita
  // per intero da _cutsceneBossFinaleOsservatorio in map.js (dialoghi/
  // animazioni prima e dopo, non passa da _avviaLottaTrainer).
  // Squadra scelta con Luca: Zapdos e Jirachi sono ESPLICITAMENTE suoi (il
  // "controllo dei pokémon necessari" di cui parla nel dialogo), + 4 forti
  // non leggendari di taglia pseudo-leggendaria per reggere il ruolo di
  // vero boss dell'intero dungeon — nessuno nel resto dell'Osservatorio
  // arriva a questo livello.
  // Corretto il 6 ott 2026 (richiesta esplicita di Luca): Tom NON ha
  // Zapdos in squadra qui — quello vero compare solo con Maso nella
  // battaglia finale post-Lega su Percorso Monte Po 3, catturabile solo
  // dopo averlo battuto. Sostituito con Ampharos (stesso tema "energia
  // elettrica" dell'esperimento, senza essere il leggendario vero).
  // Sprite di Tom allineato a Maso: entrambi "cloni", stesso trainer_RIVAL.
  'cotral_boss_osservatorio': {
    sprite: 'trainer_RIVAL', ritratto: 'trainer_ROCKETBOSS', vista: 0,
    classe: 'Comandante CoTrAL', nome: 'Tom',
    squadra: [
      { id: 181, livello: 59 },   // Ampharos
      { id: 385, livello: 59 },   // Jirachi
      { id: 306, livello: 60 },   // Aggron
      { id: 350, livello: 60 },   // Milotic
      { id: 373, livello: 60 },   // Salamence
      { id: 376, livello: 61 },   // Metagross (asso)
    ],
    premio: 6000,
  },

  // ── Grunt CoTrAL del Bunkerino 0F (richiesta esplicita di Luca, 12 ott
  //    2026): post-Lega, sorveglianza del piano superiore. Sprite/ritratto
  //    stesso trattamento Osservatorio (Grunt_Cotral_uomo/donna). ──
  'cotral_bunkerino_0f_1': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 248, livello: 78 } ],
    dialogo_prima: 'Questo piano è sorvegliato. Fermati dove sei.',
    dialogo_dopo: 'Impossibile... richiamo rinforzi.',
    premio: 2300,
  },
  'cotral_bunkerino_0f_2': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 229, livello: 79 } ],
    dialogo_prima: 'Nessuno doveva arrivare fin qui dopo la Lega. Pazienza, tanto peggio per te.',
    dialogo_dopo: 'Vai pure avanti. Ma non sarà facile come con me.',
    premio: 2400,
  },
  'cotral_bunkerino_0f_3': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 89, livello: 79 } ],
    dialogo_prima: 'Il progetto 150 non riguarda i curiosi come te.',
    dialogo_dopo: 'Mo\' je lo dico al capo che sei passato.',
    premio: 2500,
  },
  'cotral_bunkerino_0f_4': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 248, livello: 78 } ],
    dialogo_prima: 'Qui sotto non c\'è niente da vedere. Tornatene da dove sei venuto.',
    dialogo_dopo: 'Tsk. Non era questo il piano.',
    premio: 2600,
  },
  'cotral_bunkerino_0f_5': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 76, livello: 78 } ],
    dialogo_prima: 'Ordini dall\'alto: nessun passaggio senza autorizzazione.',
    dialogo_dopo: 'Fin qui ci sei arrivato. Vediamo più avanti.',
    premio: 2700,
  },
  'cotral_bunkerino_0f_6': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 68, livello: 79 }, { id: 208, livello: 79 } ],
    dialogo_prima: 'Non dovevi trovare l\'entrata. Ora è un problema mio.',
    dialogo_dopo: 'Il laboratorio ti aspetta. Se ci arrivi.',
    premio: 2800,
  },
  'cotral_bunkerino_0f_7': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 248, livello: 79 }, { id: 229, livello: 79 } ],
    dialogo_prima: 'Pensavi che finisse con la Lega? Ingenuo.',
    dialogo_dopo: 'Bella lotta. Ma qui sotto ce ne sono altri come me.',
    premio: 2900,
  },
  'cotral_bunkerino_0f_8': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 306, livello: 78 }, { id: 248, livello: 78 } ],
    dialogo_prima: 'Daje, famo veloce: io vinco e te ne vai.',
    dialogo_dopo: 'Va bene, va bene... passa.',
    premio: 3000,
  },
  'cotral_bunkerino_0f_9': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 359, livello: 78 }, { id: 94, livello: 79 } ],
    dialogo_prima: 'Sei bravo ad arrivare fin qui. Vediamo se sei bravo pure a lottare.',
    dialogo_dopo: 'Non dire a nessuno che hai battuto anche me.',
    premio: 3100,
  },
  'cotral_bunkerino_0f_10': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 262, livello: 79 }, { id: 227, livello: 79 } ],
    dialogo_prima: 'Anche dopo la Lega, il Bunkerino resta cosa nostra.',
    dialogo_dopo: 'Il Progetto 150 non si ferma per una sconfitta.',
    premio: 3200,
  },

  // ── Grunt CoTrAL del Bunkerino 1F (richiesta esplicita di Luca, 12 ott
  //    2026): sorveglianza rinforzata, livello sopra quelli del 0F. ──
  'cotral_bunkerino_1f_1': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 110, livello: 79 }, { id: 89, livello: 80 } ],
    dialogo_prima: 'Secondo piano, sorveglianza rinforzata. Non passi senza lottare.',
    dialogo_dopo: 'Rinforzi inutili. Vai, ma stai attento oltre questa porta.',
    premio: 3100,
  },
  'cotral_bunkerino_1f_2': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 94, livello: 80 }, { id: 65, livello: 80 } ],
    dialogo_prima: 'Chi ti ha fatto entrare quaggiù? Non importa, esci lottando.',
    dialogo_dopo: 'Tsk. Nemmeno io sono riuscito a fermarti.',
    premio: 3200,
  },
  'cotral_bunkerino_1f_3': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 68, livello: 80 }, { id: 302, livello: 80 } ],
    dialogo_prima: 'Qui si avvicina al nucleo del Progetto 150. Fermo.',
    dialogo_dopo: 'Il nucleo centrale ti aspetta. Buona fortuna, ne avrai bisogno.',
    premio: 3300,
  },
  'cotral_bunkerino_1f_4': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 332, livello: 79 }, { id: 89, livello: 79 } ],
    dialogo_prima: 'Pensavi che il primo piano fosse l\'ultimo ostacolo?',
    dialogo_dopo: 'Hai superato la sorveglianza rinforzata. Non succederà di nuovo.',
    premio: 3400,
  },
  'cotral_bunkerino_1f_5': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 359, livello: 79 }, { id: 65, livello: 80 } ],
    dialogo_prima: 'Mo\' basta curiosità: o lotti o te ne vai.',
    dialogo_dopo: 'Vai. Ma quello che c\'è oltre non lo batti con un indovinello.',
    premio: 3500,
  },
  'cotral_bunkerino_1f_6': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 376, livello: 80 }, { id: 248, livello: 80 } ],
    dialogo_prima: 'Il livello di sicurezza qui è doppio. Scoprirai perché.',
    dialogo_dopo: 'Impressionante. Ma qui sotto siamo tanti.',
    premio: 3600,
  },
  'cotral_bunkerino_1f_7': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 376, livello: 80 }, { id: 359, livello: 80 } ],
    dialogo_prima: 'Nemmeno il Campione della Lega è mai arrivato fin qui.',
    dialogo_dopo: 'Mo\' lo dico al comando che sei passato pure da me.',
    premio: 3700,
  },
  'cotral_bunkerino_1f_8': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 227, livello: 79 }, { id: 68, livello: 79 } ],
    dialogo_prima: 'Fermo. Da qui in poi si lotta sul serio.',
    dialogo_dopo: 'Va bene, va bene! Passa, ma stai in guardia.',
    premio: 3800,
  },
  'cotral_bunkerino_1f_9': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 197, livello: 79 }, { id: 262, livello: 80 } ],
    dialogo_prima: 'Gli indovinelli non bastano, qui ci vuole anche la forza.',
    dialogo_dopo: 'Nessuno mi aveva mai battuto su questo piano.',
    premio: 3900,
  },
  'cotral_bunkerino_1f_10': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 76, livello: 80 }, { id: 89, livello: 80 } ],
    dialogo_prima: 'Sei arrivato al piano sbagliato per fare il turista.',
    dialogo_dopo: 'Il Progetto 150 ha riserve che non hai ancora visto.',
    premio: 4000,
  },
  'cotral_bunkerino_1f_11': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 82, livello: 80 }, { id: 376, livello: 80 } ],
    dialogo_prima: 'Il nucleo centrale è vicino. Non un passo di più.',
    dialogo_dopo: 'Vai avanti. Il resto non dipende più da me.',
    premio: 4100,
  },
  'cotral_bunkerino_1f_12': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 227, livello: 79 }, { id: 212, livello: 79 } ],
    dialogo_prima: 'Resisti qui fino a quando non arrivano i rinforzi veri.',
    dialogo_dopo: 'Bella lotta davvero. Ma non è ancora finita.',
    premio: 4200,
  },
  'cotral_bunkerino_1f_13': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 76, livello: 79 }, { id: 208, livello: 79 }, { id: 65, livello: 80 } ],
    dialogo_prima: 'Pensavo fossi solo un\'altra guardia distratta. Mi sbagliavo su di te.',
    dialogo_dopo: 'Tornerò più forte. Il bunkerino non si arrende così.',
    premio: 4300,
  },
  'cotral_bunkerino_1f_14': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 212, livello: 80 }, { id: 229, livello: 80 }, { id: 94, livello: 80 } ],
    dialogo_prima: 'Hai risolto gli indovinelli? Bravo. Ma la guardia non si supera con la logica.',
    dialogo_dopo: 'Hai vinto. Resta solo il nucleo, ora.',
    premio: 4400,
  },
  'cotral_bunkerino_1f_15': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 205, livello: 80 }, { id: 229, livello: 80 }, { id: 168, livello: 80 } ],
    dialogo_prima: 'Qui dentro si decide chi può vedere Mewtwo. E non sei tu.',
    dialogo_dopo: 'Mo\' vai, prima che cambi idea.',
    premio: 4500,
  },
  'cotral_bunkerino_1f_16': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 168, livello: 79 }, { id: 332, livello: 79 }, { id: 76, livello: 79 } ],
    dialogo_prima: 'Il secondo piano non perdona gli intrusi.',
    dialogo_dopo: 'La sorveglianza fallisce. Il nucleo no.',
    premio: 4600,
  },
  'cotral_bunkerino_1f_17': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 110, livello: 79 }, { id: 248, livello: 79 }, { id: 197, livello: 80 } ],
    dialogo_prima: 'Vai avanti se vuoi, ma prima passa su di me.',
    dialogo_dopo: 'Passa. Ma guardati le spalle oltre questa porta.',
    premio: 4700,
  },
  'cotral_bunkerino_1f_18': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 359, livello: 80 }, { id: 229, livello: 80 }, { id: 205, livello: 80 } ],
    dialogo_prima: 'Mo\' vediamo di che pasta sei fatto davvero.',
    dialogo_dopo: 'Impossibile... nemmeno la mia squadra è bastata.',
    premio: 4800,
  },

  /* ── BUNKERINO 2F — 20 Addetti CoTrAL (sess. 13 ott 2026): prima erano 20
     oggetti Tiled che riusavano tutti per errore l'id di cotral_bunkerino_1f_4
     (segnalato da Luca) — ognuno ha ora il suo id dedicato e la sua squadra,
     livelli un gradino sopra il 1F (64-68) per restare in scala verso il 3F.
     vista:5 come gli altri piani (ripristinato 30 ott 2026: non erano loro il
     problema delle "5 lotte in fila", era npc_bunkerino_direttore su 1F — vedi
     dati/npc.js). ── */

  'cotral_bunkerino_2f_1': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 94, livello: 80 }, { id: 376, livello: 80 } ],
    dialogo_prima: 'Terzo piano, massima sorveglianza. Nessun passaggio gratis.',
    dialogo_dopo: 'Impossibile... segnalo tutto ai superiori.',
    premio: 3300,
  },
  'cotral_bunkerino_2f_2': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 68, livello: 80 }, { id: 212, livello: 80 } ],
    dialogo_prima: 'Non dovevi arrivare così lontano.',
    dialogo_dopo: 'Avanti così... ma non durerà.',
    premio: 3300,
  },
  'cotral_bunkerino_2f_3': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 197, livello: 80 }, { id: 262, livello: 80 }, { id: 76, livello: 80 } ],
    dialogo_prima: 'Qui si allenano i migliori. Fatti onore, se riesci.',
    dialogo_dopo: 'Tre contro uno e hai vinto comunque... complimenti.',
    premio: 3450,
  },
  'cotral_bunkerino_2f_4': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 208, livello: 80 }, { id: 227, livello: 80 } ],
    dialogo_prima: 'Acciaio contro carne e ossa. Indovina chi vince di solito.',
    dialogo_dopo: 'Oggi no, a quanto pare.',
    premio: 3350,
  },
  'cotral_bunkerino_2f_5': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 302, livello: 80 }, { id: 65, livello: 80 } ],
    dialogo_prima: 'Il Capo non vuole visite. Fermati qui.',
    dialogo_dopo: 'Passa pure... ma sei avvisato, più avanti è peggio.',
    premio: 3300,
  },
  'cotral_bunkerino_2f_6': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 332, livello: 80 }, { id: 168, livello: 80 }, { id: 89, livello: 80 } ],
    dialogo_prima: 'Spine e veleno, un bel biglietto da visita.',
    dialogo_dopo: 'Che squadra... va bene, va bene.',
    premio: 3450,
  },
  'cotral_bunkerino_2f_7': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 248, livello: 80 }, { id: 376, livello: 80 } ],
    dialogo_prima: 'Dinosauro contro robot, scegli tu chi affrontare prima.',
    dialogo_dopo: 'Non me l\'aspettavo. Rispetto.',
    premio: 3400,
  },
  'cotral_bunkerino_2f_8': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 82, livello: 80 }, { id: 229, livello: 80 } ],
    dialogo_prima: 'Qui dentro ci alleniamo sul serio, non è un gioco.',
    dialogo_dopo: 'Sul serio... lo dicevo sul serio.',
    premio: 3400,
  },
  'cotral_bunkerino_2f_9': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 359, livello: 80 }, { id: 110, livello: 80 }, { id: 65, livello: 80 } ],
    dialogo_prima: 'Non ti conviene proseguire. Ma fai come vuoi.',
    dialogo_dopo: 'Vai avanti. Se ce la fai, almeno.',
    premio: 3500,
  },
  'cotral_bunkerino_2f_10': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 94, livello: 80 }, { id: 68, livello: 80 } ],
    dialogo_prima: 'Ombre e pugni, una combinazione che non perdona.',
    dialogo_dopo: 'Mi hai sorpreso, non capita spesso.',
    premio: 3400,
  },
  'cotral_bunkerino_2f_11': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 212, livello: 80 }, { id: 208, livello: 80 } ],
    dialogo_prima: 'Metallo su metallo, vediamo se resisti.',
    dialogo_dopo: 'Resistito eccome. Vai.',
    premio: 3450,
  },
  'cotral_bunkerino_2f_12': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 227, livello: 80 }, { id: 262, livello: 80 }, { id: 76, livello: 80 } ],
    dialogo_prima: 'Acciaio, zanne e roccia: scegli con cura la tua prossima mossa.',
    dialogo_dopo: 'Scelta azzeccata, a quanto pare.',
    premio: 3550,
  },
  'cotral_bunkerino_2f_13': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 197, livello: 80 }, { id: 376, livello: 81 } ],
    dialogo_prima: 'Siamo quasi in cima. Ma non con te in squadra, pare.',
    dialogo_dopo: 'Quasi in cima... togliti tu, piuttosto.',
    premio: 3500,
  },
  'cotral_bunkerino_2f_14': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 302, livello: 80 }, { id: 229, livello: 81 } ],
    dialogo_prima: 'Fantasmi e fuoco infernale. Spaventato?',
    dialogo_dopo: 'Macché spaventato... bella lotta però.',
    premio: 3500,
  },
  'cotral_bunkerino_2f_15': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 89, livello: 80 }, { id: 332, livello: 80 }, { id: 168, livello: 81 } ],
    dialogo_prima: 'Veleno su veleno, non è un bel biglietto di ritorno.',
    dialogo_dopo: 'Il mio biglietto di ritorno è timbrato "sconfitta".',
    premio: 3600,
  },
  'cotral_bunkerino_2f_16': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 248, livello: 80 }, { id: 65, livello: 81 } ],
    dialogo_prima: 'Qui sotto il Capo non vuole sorprese. Tu sei una sorpresa.',
    dialogo_dopo: 'Sorpresa riuscita, direi.',
    premio: 3550,
  },
  'cotral_bunkerino_2f_17': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 82, livello: 80 }, { id: 212, livello: 81 } ],
    dialogo_prima: 'Siamo gli ultimi prima delle scale per il 3° piano.',
    dialogo_dopo: 'Ultimi... e battuti. Vai, ti aspettano sopra.',
    premio: 3600,
  },
  'cotral_bunkerino_2f_18': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 359, livello: 81 }, { id: 227, livello: 81 }, { id: 205, livello: 81 } ],
    dialogo_prima: 'Dopo di me solo le scale, e non è un bel posto.',
    dialogo_dopo: 'Vai pure... ma quello che trovi sopra è peggio di me.',
    premio: 3700,
  },
  'cotral_bunkerino_2f_19': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Addetta CoTrAL', nome: 'Addetta CoTrAL',
    squadra: [ { id: 376, livello: 81 }, { id: 94, livello: 81 } ],
    dialogo_prima: 'Il Capo sa che sei arrivato fin qui. Non sarà contento.',
    dialogo_dopo: 'Il Capo saprà anche questo, fidati.',
    premio: 3700,
  },
  'cotral_bunkerino_2f_20': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Addetto CoTrAL', nome: 'Addetto CoTrAL',
    squadra: [ { id: 68, livello: 81 }, { id: 208, livello: 81 }, { id: 376, livello: 81 } ],
    dialogo_prima: 'Ultima guardia prima delle scale. Qui finisce la fortuna.',
    dialogo_dopo: 'La fortuna non c\'entrava, eri davvero preparato.',
    premio: 3800,
  },

  /* ── Grande Magazzino (ex CeladonCity_DepartmentStore, estratto da
     FireRed il 5 ott 2026) — 3 allenatori al 3°F, 2 sul tetto. Livelli
     generici medio-alti: Luca deciderà in quale punto del percorso
     inserire l'edificio e potrà ritararli. ── */
  'all-dept-1': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 5,
    classe: 'Ragazzino', nome: 'Pietro',
    squadra: [ { id: 19, livello: 70 }, { id: 109, livello: 70 } ],
    dialogo_prima: 'Al 3° piano trovi i giocattoli, ma io sono qui per allenarmi!',
    dialogo_dopo: 'Vabbè, tornerò più forte.',
    premio: 620,
  },
  'all-dept-2': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 5,
    classe: 'Ragazzino', nome: 'Walter',
    squadra: [ { id: 100, livello: 70 }, { id: 81, livello: 70 } ],
    dialogo_prima: 'Scommetto che non hai mai affrontato un elettrico qui dentro!',
    dialogo_dopo: 'Accidenti, speravo di stupirti.',
    premio: 620,
  },
  'all-dept-3': {
    sprite: 'trainer_YOUNGSTER', ritratto: 'YOUNGSTER', vista: 5,
    classe: 'Ragazzino', nome: 'Ermanno',
    squadra: [ { id: 56, livello: 70 }, { id: 66, livello: 70 }, { id: 29, livello: 70 } ],
    dialogo_prima: 'Tre contro una, ma tranquillo, giochiamo pulito!',
    dialogo_dopo: 'Che batosta. Il negozio consola, almeno.',
    premio: 680,
  },
  'all-dept-roof-1': {
    sprite: 'trainer_COOLTRAINER_M', ritratto: 'COOLTRAINER_M', vista: 6,
    classe: 'Fuoriclasse', nome: 'Elio',
    squadra: [ { id: 130, livello: 71 }, { id: 65, livello: 71 } ],
    dialogo_prima: 'Vengo sempre qui sul tetto per allenarmi con vista panoramica.',
    dialogo_dopo: 'Bella lotta, complimenti davvero.',
    premio: 700,
  },
  'all-dept-roof-2': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 6,
    classe: 'Damerina', nome: 'Benedetta',
    squadra: [ { id: 35, livello: 70 }, { id: 113, livello: 71 } ],
    dialogo_prima: 'Shopping e battaglie, la combinazione perfetta!',
    dialogo_dopo: 'Mi hai rovinato la giornata di shopping...',
    premio: 660,
  },

  /* ── Grunt CoTrAL — gate di Percorso Monte Po 3 (sess. 6 ott 2026,
     Victory_Path.world): sfidabile solo dopo la Lega (condizione
     'grunt_gate_montepo3_attivo', impostata alla vittoria sul Campione),
     "speciale" così sparisce da solo una volta battuto e libera il
     passaggio verso nord (dove si trova Maso con Zapdos). Molto forte
     come richiesto da Luca: livello post-Lega. ── */
  'grunt_gate_montepo3': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Sentinella',
    squadra: [
      { id: 208, livello: 79 },   // Steelix
      { id: 94, livello: 79 },    // Gengar
      { id: 169, livello: 79 },   // Crobat
      { id: 373, livello: 80 },   // Salamence
    ],
    dialogo_prima: 'Ah, sei tu. Ora che la Lega è alle spalle possiamo giocare a carte scoperte. Fatti sotto, se vuoi passare.',
    dialogo_dopo: '...Va bene, hai vinto. Passa pure, tanto ormai non importa più niente.',
    premio: 2600,
  },

  /* ── MEWTWO — scontro finale del Bunkerino (3F), richiesta esplicita di
     Luca, 12 ott 2026. Non compare come "leggendario" classico: è un
     trainer vero, gestito dalla cutscene 'bunkerino_finale_mewtwo' (dati/
     cutscene.js) — sprite/nome/squadra qui sotto valgono SOLO per la
     lotta (il travestimento da "Grunt CoTrAL" prima della rivelazione è
     puramente visivo, gestito dal passo 'cambia_sprite' della cutscene,
     non da questa voce). "squadra" resta vuota qui: viene SEMPRE
     ricalcolata al volo da costruisciSquadraMewtwoFinale() (js/app.js,
     stesso schema di costruisciSquadraMaso) subito prima della battaglia,
     perché dipende dalla tua squadra attuale e dalla scelta Mew sì/no. ── */
  'mewtwo_bunkerino_finale': {
    // sprite = il travestimento INIZIALE (Grunt CoTrAL): è quello che si
    // vede entrando nella stanza, prima che la cutscene lo cambi in
    // Mewtwo vero con 'cambia_sprite'. Non è un errore.
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 0,
    classe: 'Leggendario', nome: 'Mewtwo',
    squadra: [],
    dialogo_dopo: 'Impossibile... la mia stessa creazione, sconfitta da una creatura imperfetta come te.',
    premio: 25000,
  },

  /* ── Maso — battaglia finale post-Lega (Percorso Monte Po 3, sess. 6 ott
     2026). Squadra VERA calcolata a runtime da costruisciSquadraMaso()
     (Zapdos + fino a 5 cloni della squadra del giocatore, vedi app.js) —
     "squadra: []" qui è solo un placeholder, _cutsceneMasoMontepo3 in
     map.js la sostituisce prima di Battle.avvia(). switchIntelligente +
     oggettiCura (4 Cura Totale) sono il "hack dedicato" richiesto da Luca,
     vedi battle.js (_provaSwitchNemico/_provaCuraNemico esteso). ── */
  'maso_montepo3_finale': {
    sprite: 'trainer_RIVAL', ritratto: 'trainer_CoTral_M', vista: 0,
    classe: 'CoTrAL', nome: 'Maso',
    squadra: [],
    switchIntelligente: true,
    oggettiCura: [{ chiave: 'curatotale', quantita: 4 }],
    flagVittoria: 'maso_montepo3_sconfitto',   // sblocca anche la cattura di Zapdos
    dialogo_prima: 'Ahahah, troppo tardi pivello, adesso fatti sotto.',
    dialogo_dopo: 'Com\'è possibile che tu abbia questo culo... forse sto sbagliando qualcosa, chissà.',
    premio: 8000,
  },

  /* ── Grunt CoTrAL di pattuglia su Percorso Monte Po 1 (sess. 6 ott 2026,
     Victory_Path.world) — piazzati da Luca senza dettagli, squadre generiche
     coerenti con la zona (vicino a Via Vittoria, cap60). ── */
  'grunt_montepo1_1': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 42, livello: 60 }, { id: 169, livello: 61 } ],
    dialogo_prima: 'Zona di pattuglia. Non dovresti essere qui.',
    dialogo_dopo: 'Vabbè, passa pure.',
    premio: 1100,
  },
  'grunt_montepo1_2': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetta',
    squadra: [ { id: 330, livello: 60 }, { id: 376, livello: 61 } ],
    dialogo_prima: 'Non hai niente da fare qui intorno!',
    dialogo_dopo: 'Figurati se mi fermi davvero...',
    premio: 1100,
  },
  'grunt_montepo1_3': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 306, livello: 61 }, { id: 232, livello: 61 } ],
    dialogo_prima: 'Fuori dai piedi, è zona nostra.',
    dialogo_dopo: 'Avviserò gli altri...',
    premio: 1150,
  },
  'grunt_montepo1_4': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetta',
    squadra: [ { id: 319, livello: 61 }, { id: 365, livello: 69 } ],
    dialogo_prima: 'Dovevi fermarti al cancello, sai?',
    dialogo_dopo: 'Mmh, forte più di quanto pensassi.',
    premio: 1150,
  },
  'grunt_montepo1_5': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 248, livello: 69 }, { id: 373, livello: 70 } ],
    dialogo_prima: 'Siamo in tanti qui intorno. Hai sbagliato strada.',
    dialogo_dopo: 'Tiè, passa, ma stai attento.',
    premio: 1200,
  },
  'grunt_montepo1_6': {
    sprite: 'Grunt_Cotral_donna', ritratto: 'trainer_CoTral_F', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetta',
    squadra: [ { id: 350, livello: 70 }, { id: 303, livello: 71 } ],
    dialogo_prima: 'Maso è proprio lì avanti, non ti conviene continuare.',
    dialogo_dopo: 'Fai come vuoi, sono solo io.',
    premio: 1200,
  },
  'grunt_montepo1_7': {
    sprite: 'Grunt_Cotral_uomo', ritratto: 'trainer_CoTral_M', vista: 5,
    classe: 'Recluta CoTrAL', nome: 'Addetto',
    squadra: [ { id: 149, livello: 71 }, { id: 230, livello: 72 } ],
    dialogo_prima: 'Ultimo avviso: torna indietro finché sei in tempo.',
    dialogo_dopo: 'Vai pure, ma non dire che non ti avevo avvisato.',
    premio: 1250,
  },

  /* ── Trainer di Percorso Monte Po 3 (sess. 6 ott 2026, Victory_Path.world)
     — livello "dopo l'ottava palestra" (cap58-60, verso Via Vittoria),
     richiesta esplicita di Luca. Sprite poliziotto/security dell'originale
     FireRed, qui diventano guardie della zona. ── */
  'trainer_montepo3_1': {
    sprite: 'NPC 01', ritratto: 'trainer_COOLTRAINER_M', vista: 5,
    classe: 'Guardia', nome: 'Vigilante',
    squadra: [ { id: 248, livello: 59 }, { id: 376, livello: 60 } ],
    dialogo_prima: 'Qui si passa solo se sei abbastanza forte.',
    dialogo_dopo: 'Complimenti, sei davvero in forma.',
    premio: 1300,
  },
  'trainer_montepo3_2': {
    sprite: 'NPC 01', ritratto: 'trainer_COOLTRAINER_F', vista: 5,
    classe: 'Guardia', nome: 'Vigilante',
    squadra: [ { id: 373, livello: 59 }, { id: 350, livello: 60 } ],
    dialogo_prima: 'Via Vittoria è proprio più avanti. Pronto a tutto?',
    dialogo_dopo: 'Forse ce la farai davvero, lassù.',
    premio: 1300,
  },
  'trainer_montepo3_3': {
    sprite: 'NPC 01', ritratto: 'trainer_COOLTRAINER_M', vista: 5,
    classe: 'Guardia', nome: 'Vigilante',
    squadra: [ { id: 306, livello: 60 }, { id: 365, livello: 60 } ],
    dialogo_prima: 'Non lasciamo passare chiunque da queste parti.',
    dialogo_dopo: 'Vai pure, te lo sei guadagnato.',
    premio: 1350,
  },
  'trainer_montepo3_4': {
    sprite: 'NPC 01', ritratto: 'trainer_COOLTRAINER_F', vista: 5,
    classe: 'Guardia', nome: 'Vigilante',
    squadra: [ { id: 149, livello: 60 }, { id: 230, livello: 60 } ],
    dialogo_prima: 'Pensavo fossi un turista. Mi sa che mi sbagliavo.',
    dialogo_dopo: 'Rispetto. Prosegui pure.',
    premio: 1350,
  },
  'trainer_montepo3_5': {
    sprite: 'NPC 01', ritratto: 'trainer_COOLTRAINER_M', vista: 5,
    classe: 'Guardia', nome: 'Vigilante',
    squadra: [ { id: 303, livello: 60 }, { id: 319, livello: 60 } ],
    dialogo_prima: 'Siamo quasi a Via Vittoria. L\'aria qui è diversa, lo senti?',
    dialogo_dopo: 'In bocca al lupo per quello che ti aspetta.',
    premio: 1400,
  },
  'trainer_montepo3_6': {
    sprite: 'NPC 01', ritratto: 'trainer_COOLTRAINER_F', vista: 5,
    classe: 'Guardia', nome: 'Vigilante',
    squadra: [ { id: 330, livello: 60 }, { id: 232, livello: 60 } ],
    dialogo_prima: 'Ultimo tratto prima della salita vera. Dimostrami che puoi farcela.',
    dialogo_dopo: 'Ok, sei pronto per quello che viene dopo.',
    premio: 1400,
  },
  'trainer_montepo3_7': {
    sprite: 'NPC 01', ritratto: 'trainer_COOLTRAINER_M', vista: 5,
    classe: 'Guardia', nome: 'Vigilante',
    squadra: [ { id: 376, livello: 60 }, { id: 373, livello: 60 } ],
    dialogo_prima: 'L\'ultima guardia prima di Via Vittoria. Fatti onore.',
    dialogo_dopo: 'Vai. Non lascerò passare nessun altro oggi.',
    premio: 1450,
  },

  /* ── Dojo di Saffron (estratto da pret/pokefirered, collegato a Percorso
     9, sess. 5 ott 2026): 5 allenatori, tutti squadre di tipo Lotta. I
     primi 4 sotto il cap della 6ª palestra (Albano, cap 46); il "maestro"
     poco sotto il cap della 7ª (Ariccia, cap 52). ── */
  'saffroncity_dojo_1': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Allievo del Dojo', nome: 'Toshi',
    squadra: [ { id: 67, livello: 45 }, { id: 57, livello: 46 } ],   // Machoke, Primeape
    dialogo_prima: 'Qui dentro ci si allena sul serio. Mostrami quanto vali.',
    dialogo_dopo: 'Mmh. Hai ancora molto da imparare, ma non sei male.',
    premio: 820,
  },
  'saffroncity_dojo_2': {
    sprite: 'trainer_CRUSHGIRL', ritratto: 'CRUSHGIRL', vista: 5,
    classe: 'Allieva del Dojo', nome: 'Mai',
    squadra: [ { id: 106, livello: 46 }, { id: 296, livello: 44 } ],   // Hitmonlee, Makuhita
    dialogo_prima: 'Il corpo e la mente devono essere una cosa sola. Vediamo il tuo equilibrio.',
    dialogo_dopo: 'Un buon combattimento. Torna ad allenarti.',
    premio: 840,
  },
  'saffroncity_dojo_3': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Allievo del Dojo', nome: 'Kenji',
    squadra: [ { id: 107, livello: 47 }, { id: 308, livello: 45 } ],   // Hitmonchan, Medicham
    dialogo_prima: 'Colpisci prima che pensino di colpire te. Questa è la regola.',
    dialogo_dopo: 'Hai riflessi niente male, lo ammetto.',
    premio: 860,
  },
  'saffroncity_dojo_4': {
    sprite: 'trainer_CRUSHGIRL', ritratto: 'CRUSHGIRL', vista: 5,
    classe: 'Allieva del Dojo', nome: 'Sora',
    squadra: [ { id: 297, livello: 48 }, { id: 214, livello: 47 } ],   // Hariyama, Heracross
    dialogo_prima: 'Sono l\'ultima prima del Maestro. Non pensare che sia una passeggiata.',
    dialogo_dopo: 'Il Maestro ti aspetta. Buona fortuna, ne avrai bisogno.',
    premio: 900,
  },
  'saffroncity_dojo_maestro': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 5,
    classe: 'Maestro del Dojo', nome: 'Ryota',
    squadra: [ { id: 237, livello: 52 }, { id: 62, livello: 53 }, { id: 68, livello: 54 } ],   // Hitmontop, Poliwrath, Machamp
    dialogo_prima: 'Sono il Maestro di questo Dojo da vent\'anni. Vediamo se riesci a smuovermi.',
    dialogo_dopo: 'Incredibile... non perdevo da anni. Sei forte davvero. Scegli il tuo premio.',
    premio: 2200,
    flagVittoria: 'dojoMaestroSconfitto',
    // Scelta tra Hitmonchan(107) e Hitmonlee(106), Lv45, richiesta di Luca.
    scelteVittoriaPokemon: [107, 106],
    livelloVittoriaPokemon: 45,
  },

  /* ── VILLA TORLONIA (Frascati Est, interno) — sess. 13 ott 2026, richiesta
     esplicita di Luca: dungeon post-1ª palestra (gate a medaglia:frascati),
     solo allenatori con Pokémon di tipo Fuoco, livelli tarati sul level cap
     della 2ª palestra (Grottaferrata, cap 21) — 3 al piano terra (p0), 3 al
     primo piano (p1). Oggetti Tiled da piazzare: Luca li sposta lui
     ("mettili poi li sposto io"), le chiavi sotto sono gli id da usare. ── */

  'villa_torlonia_1': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 4,
    classe: 'Villeggiante', nome: 'Celeste',
    squadra: [ { id: 58, livello: 17 }, { id: 37, livello: 18 } ],   // Growlithe, Vulpix
    dialogo_prima: 'Il Signor Torlonia ci lascia allenare qui nei giardini. Dai, proviamo le fiamme!',
    dialogo_dopo: 'Che caldo... in tutti i sensi.',
    premio: 320,
  },
  'villa_torlonia_2': {
    sprite: 'trainer_AROMALADY', ritratto: 'AROMALADY', vista: 4,
    classe: 'Giardiniera', nome: 'Fiammetta',
    squadra: [ { id: 218, livello: 18 }, { id: 37, livello: 19 } ],   // Slugma, Vulpix
    dialogo_prima: 'Cura le piante della villa chi vuole, io curo questi carboni ardenti.',
    dialogo_dopo: 'Il mio Slugma lascia sempre un filo di lava sui sentieri, scusa il disordine.',
    premio: 340,
  },
  'villa_torlonia_3': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 5,
    classe: 'Gentiluomo', nome: 'Alessandro',
    squadra: [ { id: 77, livello: 19 }, { id: 58, livello: 19 } ],   // Ponyta, Growlithe
    dialogo_prima: 'Ospite della villa, al Signor Torlonia piace vedere chi si allena sul serio.',
    dialogo_dopo: 'Elegante sconfitta, devo ammetterlo.',
    premio: 360,
  },
  'villa_torlonia_4': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Nobildonna', nome: 'Beatrice',
    squadra: [ { id: 240, livello: 20 }, { id: 77, livello: 21 } ],   // Magby, Ponyta
    dialogo_prima: 'Al primo piano si allenano solo gli ospiti più... appassionati.',
    dialogo_dopo: 'Non è da tutti reggere il calore di Villa Torlonia.',
    premio: 400,
  },
  'villa_torlonia_5': {
    sprite: 'trainer_COOLTRAINER_M', ritratto: 'COOLTRAINER_M', vista: 5,
    classe: 'Fuoriclasse', nome: 'Edoardo',
    squadra: [ { id: 228, livello: 20 }, { id: 322, livello: 21 }, { id: 58, livello: 21 } ],   // Houndour, Numel, Growlithe
    dialogo_prima: 'Se vuoi arrivare al Signor Torlonia, prima passi da me.',
    dialogo_dopo: 'Tre contro una squadra ben allenata: non facile, eh?',
    premio: 440,
  },
  'villa_torlonia_6': {
    sprite: 'trainer_BEAUTY', ritratto: 'BEAUTY', vista: 5,
    classe: 'Elegante', nome: 'Serena',
    squadra: [ { id: 37, livello: 22 }, { id: 77, livello: 22 } ],   // Vulpix, Ponyta
    dialogo_prima: 'L\'ultima prima del Signor Torlonia. Non deluderlo, ma nemmeno me.',
    dialogo_dopo: 'Vai, ti aspetta in fondo alla sala.',
    premio: 460,
  },

  /* ── I Castagnoli di Rocca di Papa (sess. 14 ott 2026, piazzati da Luca
     su rocca_di_papa.tmj): 5 raccoglitori + il capo organizzatore della
     Sagra delle Castagne, tipi diversi (Terra/Erba/Volante/Lotta/Coleottero).
     Sconfiggerli tutti è una delle 3 condizioni per lo sblocco del consiglio
     di Baso su Monte Cavo (vedi interagisciBaso, js/app.js). ── */
  'Rocca_di_papa_1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Castagnolo', nome: 'Castagnolo',
    squadra: [ { id: 75, livello: 37 }, { id: 31, livello: 38 } ],   // Graveler, Nidoqueen
    dialogo_prima: 'Raccogliere castagne sulla Rocca non è mica una passeggiata, con questi sentieri di pietra!',
    dialogo_dopo: 'Alla Sagra ci sarà anche un angolo caldarroste, non mancare.',
    premio: 340,
  },
  'Rocca_di_papa_2': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 4,
    classe: 'Castagnola', nome: 'Castagnola',
    squadra: [ { id: 71, livello: 37 }, { id: 357, livello: 38 } ],   // Victreebel, Tropius
    dialogo_prima: 'Ogni castagno qui è segnato con un nastro colorato: così sappiamo di chi è il raccolto.',
    dialogo_dopo: 'La Sagra delle Castagne è la festa più sentita di Rocca di Papa, lo sai?',
    premio: 340,
  },
  'Rocca_di_papa_3': {
    sprite: 'trainer_BIRDKEEPER', ritratto: 'BIRDKEEPER', vista: 5,
    classe: 'Castagnolo', nome: 'Castagnolo',
    squadra: [ { id: 22, livello: 37 }, { id: 277, livello: 38 } ],   // Fearow, Swellow
    dialogo_prima: 'I miei Pokémon volano in cima ai castagni più alti, dove nessuno arriva a mano.',
    dialogo_dopo: 'Quest\'anno il raccolto è buono, ma non basterà mai per la richiesta di Baso!',
    premio: 340,
  },
  'Rocca_di_papa_4': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Castagnolo', nome: 'Castagnolo',
    squadra: [ { id: 237, livello: 37 }, { id: 67, livello: 38 } ],   // Hitmontop, Machoke
    dialogo_prima: 'Spacco i ricci con un calcio solo, niente guanti. Mani d\'acciaio, come Baso.',
    dialogo_dopo: 'Devi allenarti tanto per fare questo lavoro, credimi.',
    premio: 340,
  },
  'Rocca_di_papa_5': {
    sprite: 'trainer_BUGCATCHER', ritratto: 'BUGCATCHER', vista: 4,
    classe: 'Castagnolo', nome: 'Castagnolo',
    squadra: [ { id: 123, livello: 37 }, { id: 214, livello: 38 } ],   // Scyther, Heracross
    dialogo_prima: 'Tra i ricci ci vivono un sacco di insetti: i miei Pokémon li tengono alla larga mentre raccolgo.',
    dialogo_dopo: 'Occhio ai ricci, pungono più dei miei Pokémon!',
    premio: 340,
  },
  'Rocca_di_papa_capo': {
    sprite: 'trainer_PROFESSOR', ritratto: 'CAMPER', vista: 5,
    classe: 'Organizzatore', nome: 'Castagnolo Capo',
    squadra: [ { id: 232, livello: 39 }, { id: 286, livello: 41 }, { id: 277, livello: 41 } ],   // Donphan, Breloom, Swellow
    dialogo_prima: 'Sono io che organizzo la Sagra delle Castagne ogni anno. Vediamo se sai apprezzarla come si deve!',
    dialogo_dopo: 'Complimenti! Sai, ogni anno dobbiamo raccogliere MIGLIAIA di chili di castagne solo per sfamare Baso durante l\'inverno. Quell\'uomo ha un appetito da Capopalestra vero! Perchè non torni a parlare con lui di tanto in tanto è generoso e fa regali importanti!!',
    premio: 600,
  },

  /* ── ANTRO KYOGRE (Lago di Albano profondo → 9 piani + entrata, sess. 14
     ott 2026): ogni NPC piazzato da Luca sulle mappe estratte diventa un
     allenatore vero, mix 70/30 Grunt CoTrAL/GdF Grunt (richiesta esplicita).
     Livelli alti, POST ottava palestra (Genzano, cap 58) — ancora più avanti
     dei grunt del Rifugio di Marino (post-settima, 60-61): qui 61-65,
     crescenti scendendo verso il piano 9, appena sotto la Lega (64-66). Id
     = esattamente il nome dell'oggetto Tiled (vedi "npc_antro_kyogre_*" nei
     .tmj) così non serve toccare altro lato motore. Il piano 9 ospita anche
     la cutscene con Matilde/Isa e "boss gdf" (Lorenzo) — vedi
     'antro_kyogre_9_matilde_isa' in dati/cutscene.js: quei tre NON sono in
     questo elenco, sono NPC di scena (dati/npc.js), non allenatori. ── */
  'npc_antro_kyogre_entrance_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 42, livello: 61 }, { id: 41, livello: 61 } ],
    dialogo_prima: 'L\'Antro Kyogre è zona di ricerca der GdF. Fermati lì.',
    dialogo_dopo: 'Bah... passa, tanto il grosso del lavoro è più sotto.',
    premio: 2440,
  },
  'npc_antro_kyogre_1_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 73, livello: 61 }, { id: 170, livello: 61 } ],
    dialogo_prima: 'Qui sotto l\'acqua nasconde più cose di quello che pensi.',
    dialogo_dopo: 'Vabbè, hai vinto. Ma il re del lago non lo svegli mica tu.',
    premio: 2440,
  },
  'npc_antro_kyogre_1_2': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 195, livello: 61 }, { id: 341, livello: 61 } ],
    dialogo_prima: 'Er Comandante nun vo\' visite da ste parti.',
    dialogo_dopo: 'Mo\' te lascio passà, ma nun dì che t\'ho aiutato io.',
    premio: 2440,
  },
  'npc_antro_kyogre_1_3': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 171, livello: 61 }, { id: 339, livello: 61 } ],
    dialogo_prima: 'Zona di campionamento. Non è posto per turisti.',
    dialogo_dopo: 'Va bene, va bene. Non ho visto niente neanche io.',
    premio: 2440,
  },
  'npc_antro_kyogre_1_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 318, livello: 61 }, { id: 319, livello: 61 } ],
    dialogo_prima: 'Qua sotto c\'è una corrente che manco t\'immagini.',
    dialogo_dopo: 'Uffa, passa pure. Occhio alle rocce, però.',
    premio: 2440,
  },
  'npc_antro_kyogre_1_5': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 208, livello: 61 }, { id: 74, livello: 61 } ],
    dialogo_prima: 'Fermo lì. Er Capo sta a preparà qualcosa de grosso.',
    dialogo_dopo: 'Ao, sei forte... ma qui il piano va avanti uguale.',
    premio: 2440,
  },
  'npc_antro_kyogre_2_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 340, livello: 61 }, { id: 339, livello: 69 } ],
    dialogo_prima: 'Secondo piano, zona a rischio frana. Non passi.',
    dialogo_dopo: 'Bah... di\' pure in giro quello che hai visto.',
    premio: 2480,
  },
  'npc_antro_kyogre_2_3': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 342, livello: 61 }, { id: 341, livello: 69 } ],
    dialogo_prima: 'Il Comandante non vuole occhi indiscreti qui dentro.',
    dialogo_dopo: 'Va bene... non ho visto niente neanche io, chiaro?',
    premio: 2480,
  },
  'npc_antro_kyogre_2_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 76, livello: 61 }, { id: 74, livello: 69 } ],
    dialogo_prima: 'Quest\'antro è roba nostra. Nun se tocca!',
    dialogo_dopo: 'E vabbè, so\' cose che càpitano...',
    premio: 2480,
  },
  'npc_antro_kyogre_2_8': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 369, livello: 61 }, { id: 170, livello: 69 } ],
    dialogo_prima: 'Sei entrato più a fondo di quanto dovresti.',
    dialogo_dopo: 'Il Comandante non sarà contento di questa falla.',
    premio: 2480,
  },
  'npc_antro_kyogre_3_2': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 134, livello: 61 }, { id: 73, livello: 69 } ],
    dialogo_prima: 'Terzo piano, sorvegliato a vista. Non un altro passo.',
    dialogo_dopo: 'Va bene... ma il grosso della squadra è più sotto.',
    premio: 2480,
  },
  'npc_antro_kyogre_3_3': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 41, livello: 61 }, { id: 42, livello: 69 } ],
    dialogo_prima: 'Come hai fatto ad entrà? Sto posto è blindato!',
    dialogo_dopo: 'Ao, sei pure forte... ma er piano va avanti uguale.',
    premio: 2480,
  },
  'npc_antro_kyogre_3_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 319, livello: 61 }, { id: 318, livello: 69 } ],
    dialogo_prima: 'Qua sotto la montagna nessuno ci trova. O credevamo.',
    dialogo_dopo: 'Uffa... vabbè, tienitelo per te quello che hai visto.',
    premio: 2480,
  },
  'npc_antro_kyogre_3_5': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 365, livello: 61 }, { id: 171, livello: 69 } ],
    dialogo_prima: 'Un altro? Ma quanti siete venuti fin qui sotto?',
    dialogo_dopo: 'Vai pure avanti... il Comandante ti aspetta comunque.',
    premio: 2480,
  },
  'npc_antro_kyogre_4_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 346, livello: 69 }, { id: 195, livello: 70 } ],
    dialogo_prima: 'Quarto piano. Qui le correnti nun perdonano, e manco noi.',
    dialogo_dopo: 'Passa, ma stacce attento ar dislivello più avanti.',
    premio: 2520,
  },
  'npc_antro_kyogre_4_2': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 347, livello: 69 }, { id: 342, livello: 70 } ],
    dialogo_prima: 'Zona instabile. Da qui si passa solo in una direzione.',
    dialogo_dopo: 'Occhio al dislivello: da sotto non si torna su facile.',
    premio: 2520,
  },
  'npc_antro_kyogre_5_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 230, livello: 69 }, { id: 340, livello: 70 } ],
    dialogo_prima: 'Quinto piano. L\'acqua qui canta diverso, lo senti?',
    dialogo_dopo: 'Bah... passa. Il Comandante ti aspetta più giù.',
    premio: 2520,
  },
  'npc_antro_kyogre_5_4': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 208, livello: 69 }, { id: 369, livello: 70 } ],
    dialogo_prima: 'Fermo lì. Da qui in giù è tutto territorio sorvegliato.',
    dialogo_dopo: 'Vabbè, passa pure. Tanto nun cambia niente mo\'.',
    premio: 2520,
  },
  'npc_antro_kyogre_9_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 319, livello: 70 }, { id: 365, livello: 71 } ],
    dialogo_prima: 'Ultimo piano. Il Comandante sta per risvegliarlo davvero.',
    dialogo_dopo: 'Bah... non arriverai comunque in tempo.',
    premio: 2600,
  },
  'npc_antro_kyogre_9_2': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 73, livello: 70 }, { id: 134, livello: 71 } ],
    dialogo_prima: 'Non puoi fermare quello che sta per succedere qui.',
    dialogo_dopo: 'Vai pure avanti... tanto è troppo tardi.',
    premio: 2600,
  },
  'npc_antro_kyogre_9_4': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    vista: 5,
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [ { id: 76, livello: 70 }, { id: 346, livello: 71 } ],
    dialogo_prima: 'Er Comandante è qui davanti. Nun te ce fo passà.',
    dialogo_dopo: 'Mo\' fa quello che vuoi, tanto ormai è fatta.',
    premio: 2600,
  },

  /* ── ABBAZIA DI SAN NILO (Interno_San_Nilo.tmj, sess. 14 ott 2026) ──
     3ª e ultima password del Rifugio GdF di Marino. Accessibile solo dopo
     la 7ª palestra (Ariccia). 14 grunt + Ginevra (capped all'ottava
     palestra/Genzano, 58 — più debole del capo di Marino, 60-61, richiesta
     esplicita di Luca). Igino (il monaco) e il "grunt_traditore" sono
     type:'npc' (dati/npc.js): nessuno dei due si combatte davvero, vedi
     cutscene 'abbazia_sannilo_ginevra_igino' in dati/cutscene.js. Trovati e
     corretti 2 giri di id duplicati su questa mappa (Igino condivideva
     l'id con Ginevra; 8 grunt diversi condividevano tutti "gdf_sannilo_1") —
     stesso tipo di bug copia-incolla già visto più volte questa sessione. */
  'gdf_sannilo_1': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 57 }, { id: 89, livello: 58 }],
    dialogo_prima: 'Nessuno disturba Ginevra durante il rito. Fatti sotto.',
    dialogo_dopo: 'Vabbè... tanto qui dentro è tutto blindato lo stesso.',
    premio: 2160,
  },
  'gdf_sannilo_2': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 57 }, { id: 110, livello: 58 }],
    dialogo_prima: 'L\'Abbazia è sacra, dici? Mo\' lo è ancora de più pe\' noi.',
    dialogo_dopo: 'Mo\' te lascio passà, ma nun dì che t\'ho aiutato io.',
    premio: 2160,
  },
  'gdf_sannilo_3': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 72, livello: 57 }, { id: 31, livello: 58 }],
    dialogo_prima: 'Ginevra ha detto de nun fa passà nessuno. Nessuno!',
    dialogo_dopo: 'Va be\', hai vinto. Ma lei te sta già a aspettà.',
    premio: 2160,
  },
  'gdf_sannilo_4': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 95, livello: 57 }, { id: 111, livello: 58 }],
    dialogo_prima: 'St\'abbazia nasconde più segreti de quello che pensi.',
    dialogo_dopo: 'Uffa, passa pure. Tanto qui nun cambia niente.',
    premio: 2160,
  },
  'gdf_sannilo_5': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 100, livello: 57 }, { id: 109, livello: 58 } ],
    dialogo_prima: 'Fermo lì. Er rito de Ginevra nun se interrompe.',
    dialogo_dopo: 'E vabbè, so\' cose che càpitano...',
    premio: 2160,
  },
  'gdf_sannilo_6': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 81, livello: 58 }, { id: 74, livello: 58 } ],
    dialogo_prima: 'Un\'altra monaca curiosa? Nun me pare proprio.',
    dialogo_dopo: 'Bah... Ginevra nun sarà contenta de sta falla.',
    premio: 2200,
  },
  'gdf_sannilo_7': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 27, livello: 58 }, { id: 41, livello: 58 } ],
    dialogo_prima: 'Nun se passa senza la benedizione der Comandante.',
    dialogo_dopo: 'Mo\' però sei stato proprio bravo, eh.',
    premio: 2200,
  },
  'gdf_sannilo_8': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 218, livello: 58 }, { id: 76, livello: 58 } ],
    dialogo_prima: 'Quest\'abbazia è la nostra, ormai. Levate dai piedi!',
    dialogo_dopo: 'Va bene... ma Ginevra nun molla facile.',
    premio: 2200,
  },
  'gdf_sannilo_9': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 42, livello: 58 }, { id: 88, livello: 58 } ],
    dialogo_prima: 'Un altro? Ma quanti siete venuti fin qua sopra?',
    dialogo_dopo: 'Vai pure avanti... Ginevra t\'aspetta comunque.',
    premio: 2200,
  },
  'gdf_sannilo_10': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 24, livello: 58 }, { id: 110, livello: 58 } ],
    dialogo_prima: 'Er chiostro è sorvegliato a vista. Nun fai un passo de più.',
    dialogo_dopo: 'Bah... il grosso della squadra è ancora davanti a te.',
    premio: 2200,
  },
  'gdf_sannilo_11': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 72, livello: 58 }, { id: 31, livello: 59 } ],
    dialogo_prima: 'Quasi alla sala del rito. Ultima prova prima de Ginevra: io.',
    dialogo_dopo: 'Passa pure, tanto er Comandante lo sa già che sei qui.',
    premio: 2240,
  },
  'gdf_sannilo_12': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 95, livello: 58 }, { id: 111, livello: 59 } ],
    dialogo_prima: 'Siamo in tanti, eh? Ginevra ce tiene proprio a st\'abbazia.',
    dialogo_dopo: 'Vabbè... sei tosto, ma lei è un\'altra storia.',
    premio: 2240,
  },
  'gdf_sannilo_13': {
    sprite: 'GdF_grunt_uomo', ritratto: 'GdF_grunt_uomo',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 100, livello: 58 }, { id: 109, livello: 59 } ],
    dialogo_prima: 'Qua dentro nessuno ci trova. O almeno, così credevamo.',
    dialogo_dopo: 'Uffa... vabbè, tienitelo per te quello che hai visto.',
    premio: 2240,
  },
  'gdf_sannilo_14': {
    sprite: 'GdF_grunt_donna', ritratto: 'GdF_grunt_donna',
    classe: 'Recluta GdF', nome: 'Grunt',
    squadra: [{ id: 81, livello: 58 }, { id: 74, livello: 59 } ],
    dialogo_prima: 'Ultima linea prima della sala del rito. Fatte sotto.',
    dialogo_dopo: 'Ao, sei tosto... ma Ginevra è un\'altra storia.',
    premio: 2240,
  },
  // Boss della scena: squadra Psico/Spettro (richiesta esplicita di Luca),
  // capped all'ottava palestra (58) ma un po' più debole del capo di Marino
  // (60-61) — vedi dati/cutscene.js 'abbazia_sannilo_ginevra_igino' per la
  // lotta vera, che parte da sola alla fine del faccia a faccia con Igino.
  'gdf_sannilo_ginevra': {
    sprite: 'Luogotenente_GdF_3', ritratto: 'Luogotenente_GdF_3', vista: 0,
    classe: 'Luogotenente GdF', nome: 'Ginevra',
    squadra: [
      { id: 200, livello: 58 },  // Misdreavus
      { id: 65,  livello: 58 },  // Alakazam
      { id: 94,  livello: 59 },  // Gengar
      { id: 282, livello: 59 },  // Gardevoir (l'asso)
    ],
    dialogo_prima: 'Vieni pure, provaci a fermarmi.',
    dialogo_dopo: 'Impossibile... va bene, va bene! Lasciami andare, ti prego...',
    premio: 5600,
  },

  /* ── Bosco del Signor Tuscolo (Monte Porzio — 19 ott 2026, richiesta
     esplicita di Luca): dungeon opzionale, livelli SOPRA il cap della 5ª
     palestra (Rocca di Papa, 40) e SOTTO quello della 6ª (Albano, 46) —
     41-45. Solo Elettro/Terra. Niente ricompensa (senzaExp:true, premio:0,
     vedi _avviaLottaTrainer in js/map.js e nemicoSconfitto in js/battle.js)
     — sono qui solo per bloccare la strada verso il Signor Tuscolo, non
     per far guadagnare nulla. Posizioni piazzate a caso su caselle libere
     (script su griglia collisioni, mai visto il labirinto a schermo) —
     Luca le aggiusta a vista in Tiled secondo il percorso giusto/sbagliato. ── */
  'bosco_tuscolo_1': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Minatore', nome: 'Pino',
    squadra: [ { id: 51, livello: 46 }, { id: 105, livello: 47 } ],
    dialogo_prima: 'Qui sotto il bosco è tutto gallerie. Fermo, prima mi devi affrontà.',
    dialogo_dopo: 'Vabbè, passa. Ma stacce attento alle gallerie false.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_2': {
    sprite: 'trainer_ENGINEER', ritratto: 'ENGINEER', vista: 5,
    classe: 'Elettricista', nome: 'Ettore',
    squadra: [ { id: 82, livello: 46 }, { id: 125, livello: 47 } ],
    dialogo_prima: 'Sto a controllà i cavi del bosco. Me distrai un attimo con una lotta?',
    dialogo_dopo: 'Corrente a posto. E pure la lotta, eh.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_3': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Severino',
    squadra: [ { id: 95, livello: 45 }, { id: 111, livello: 46 } ],
    dialogo_prima: 'Sto sentiero lo conosco a menadito. Dimostrami che meriti de continuà.',
    dialogo_dopo: 'Mo\' sì che hai guadagnato er passaggio.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_4': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 6,
    classe: 'Campeggiatrice', nome: 'Mafalda',
    squadra: [ { id: 26, livello: 47 }, { id: 101, livello: 48 } ],
    dialogo_prima: 'Ho piantato la tenda proprio qui in mezzo al bosco. Famo \'na lotta?',
    dialogo_dopo: 'E mo\' torno alla tenda, grazie.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_5': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 5,
    classe: 'Picnic', nome: 'Concetta',
    squadra: [ { id: 231, livello: 45 }, { id: 232, livello: 48 } ],
    dialogo_prima: 'Stavo a fa\' merenda qui nel bosco. Una lotta veloce prima del panino?',
    dialogo_dopo: 'Mo\' sì che me lo so\' guadagnato, quer panino.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_6': {
    sprite: 'trainer_SCIENTIST', ritratto: 'SCIENTIST', vista: 5,
    classe: 'Scienziato', nome: 'Gualberto',
    squadra: [ { id: 179, livello: 45 }, { id: 181, livello: 49 } ],
    dialogo_prima: 'Sto a studià le correnti elettriche naturali del bosco. Me presti un attimo i Pokémon pe\' un test?',
    dialogo_dopo: 'Dati raccolti. Grazie der contributo scientifico.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_7': {
    sprite: 'trainer_BIKER', ritratto: 'BIKER', vista: 7,
    classe: 'Motociclista', nome: 'Tarquinio',
    squadra: [ { id: 328, livello: 45 }, { id: 329, livello: 47 } ],
    dialogo_prima: 'Frena un attimo! Prima de passà da qui, me devi affrontà.',
    dialogo_dopo: 'Mo\' sì che puoi passà.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_8': {
    sprite: 'trainer_LASS', ritratto: 'LASS', vista: 5,
    classe: 'Pivella', nome: 'Faustina',
    squadra: [ { id: 309, livello: 45 }, { id: 310, livello: 48 } ],
    dialogo_prima: 'Scusa, stavo a cercà funghi... ma mo\' me so\' ricordata che so\' pure allenatrice!',
    dialogo_dopo: 'Vabbè, i funghi li cerco dopo.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_9': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 6,
    classe: 'Cinturanera', nome: 'Rolando',
    squadra: [ { id: 343, livello: 45 }, { id: 344, livello: 48 } ],
    dialogo_prima: 'Lo spirito de combattimento nun se riposa mai, manco in mezzo al bosco.',
    dialogo_dopo: 'Hai un bello spirito pure tu.',
    premio: 0, senzaExp: true,
  },
  'bosco_tuscolo_10': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 7,
    classe: 'Gentildonna', nome: 'Serafina',
    squadra: [ { id: 311, livello: 46 }, { id: 312, livello: 46 } ],
    dialogo_prima: 'L\'ultima radura prima del Signor Tuscolo. Me concede l\'onore di una lotta?',
    dialogo_dopo: 'Che eleganza, davvero. Avanti pure, ti aspetta.',
    premio: 0, senzaExp: true,
  },

  /* ── Lugia Ruin Valley — "scampagnata" (24 ott 2026, post-Lega, richiesta
     esplicita di Luca): escursionisti forti che corrono a prendersi il
     posto migliore per il barbecue, e finiscono per sfidarti. ── */
  'npc_lugia_ruinvalley_2': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Walterio',
    squadra: [{ id: 76, livello: 60 }, { id: 208, livello: 59 }],
    dialogo_prima: 'Il posto vicino al laghetto è MIO! Ma prima togliti dai piedi, se ci riesci.',
    dialogo_dopo: 'Vabbè, il posto resta tuo. Però la griglia la porto io, eh.',
    premio: 1800,
  },
  'npc_lugia_ruinvalley_3': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Gualtiero',
    squadra: [{ id: 306, livello: 60 }, { id: 112, livello: 59 }],
    dialogo_prima: 'Ogni anno la stessa storia: chi arriva primo si prende l\'ombra buona. Stavolta tocca a me.',
    dialogo_dopo: 'Non me l\'aspettavo... va bene, l\'ombra è tua.',
    premio: 1800,
  },
  'npc_lugia_ruinvalley_4': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Fulgenzio',
    squadra: [{ id: 95, livello: 58 }, { id: 75, livello: 58 }, { id: 105, livello: 60 }],
    dialogo_prima: 'Ruin Valley non è una gita per tutti. Dimostrami che puoi starci, qui dentro.',
    dialogo_dopo: 'Ok, hai la mia stima. Buona scampagnata, forestiero.',
    premio: 1900,
  },
  'npc_lugia_ruinvalley_5': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 5,
    classe: 'Escursionista', nome: 'Pancrazio',
    squadra: [{ id: 299, livello: 58 }, { id: 324, livello: 59 }, { id: 232, livello: 60 }],
    dialogo_prima: 'Ultimo arrivato, ultimo servito! A meno che tu non mi convinca a cederti il passo.',
    dialogo_dopo: 'D\'accordo, passa pure. Occhio ai sassi che rotolano, qui dentro.',
    premio: 1900,
  },

  /* ── Jirachi, Cave of Origin (24 ott 2026, post-Lega, richiesta esplicita
     di Luca): "cercatori" che vogliono arrivare a Jirachi prima di te. ── */
  'npc_jirachi_cercatore_1': {
    sprite: 'trainer_PSYCHIC_M', ritratto: 'PSYCHIC_M', vista: 4,
    classe: 'Sensitivo', nome: 'Edmondo',
    squadra: [{ id: 65, livello: 60 }],
    dialogo_prima: 'Sento che il Pokémon dei desideri è qui vicino. E lo sento MIO.',
    dialogo_dopo: 'Il destino ha parlato chiaro, a quanto pare. Passa.',
    premio: 1800,
  },
  'npc_jirachi_cercatore_2': {
    sprite: 'trainer_PSYCHIC_M', ritratto: 'PSYCHIC_M', vista: 4,
    classe: 'Sensitivo', nome: 'Palmiro',
    squadra: [{ id: 94, livello: 60 }],
    dialogo_prima: 'Un desiderio solo basta e avanza, se è quello giusto. Fatti da parte.',
    dialogo_dopo: 'Mmh. Forse il desiderio giusto era un altro.',
    premio: 1800,
  },
  'npc_jirachi_cercatore_3': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Cirillo',
    squadra: [{ id: 330, livello: 60 }, { id: 376, livello: 61 }],
    dialogo_prima: 'Ho scavato per settimane in questa grotta. Non mi freghi all\'ultimo metro.',
    dialogo_dopo: 'Settimane buttate... ma almeno la lotta è stata bella.',
    premio: 1900,
  },
  'npc_jirachi_cercatore_4': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 4,
    classe: 'Gentildonna', nome: 'Iginia',
    squadra: [{ id: 350, livello: 60 }],
    dialogo_prima: 'Un desiderio di bellezza eterna, ecco cosa chiederò. Non puoi capire.',
    dialogo_dopo: 'Vabbè, la bellezza passa comunque. Vai.',
    premio: 1800,
  },
  'npc_jirachi_cercatore_5': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Escursionista', nome: 'Teobaldo',
    squadra: [{ id: 359, livello: 59 }, { id: 362, livello: 59 }],
    dialogo_prima: 'Non sei il primo a provarci. Ma sarai l\'ultimo, se perdi.',
    dialogo_dopo: 'Rispetto. Non capita spesso, qui dentro.',
    premio: 1900,
  },
  'npc_jirachi_cercatore_6': {
    sprite: 'trainer_SWIMMER_F', ritratto: 'SWIMMER_F', vista: 4,
    classe: 'Nuotatrice', nome: 'Clotilde',
    squadra: [{ id: 365, livello: 60 }],
    dialogo_prima: 'Dicono che Jirachi dorma solo mille anni ogni volta. Non perdo questa occasione.',
    dialogo_dopo: 'Avrò un\'altra occasione... tra mille anni, magari.',
    premio: 1800,
  },

  /* ── VILLA ALDOBRANDINI, sfide al "tasto" sulle scale (richiesta esplicita
     di Luca, 4 nov 2026): su ogni piano un pulsante (trigger_cutscene in
     dati/cutscene.js, cutscene 'villa_aldobrandini_1f_sfida'/'_2f_sfida')
     chiede conferma e poi fa partire questa lotta fissa contro Teodolinda,
     la Guardiana della Villa — stessa persona sui due piani, squadra più
     forte al 2F. Vincere imposta il flag che sblocca il warp vero verso il
     piano successivo (senza passare dal tasto, il warp resta bloccato). ── */
  'villa_aldobrandini_1f_boss': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Guardiana della Villa', nome: 'Teodolinda',
    squadra: [
      { id: 230, livello: 82, mosse: ['surf', 'dragon-pulse', 'ice-beam', 'rain-dance'] },    // Kingdra
      { id: 350, livello: 82, mosse: ['surf', 'ice-beam', 'recover', 'dragon-tail'] },         // Milotic
      { id: 130, livello: 82, mosse: ['waterfall', 'earthquake', 'dragon-dance', 'ice-fang'] }, // Gyarados
      { id: 365, livello: 82, mosse: ['surf', 'blizzard', 'earthquake', 'protect'] },          // Walrein
      { id: 144, livello: 82, mosse: ['ice-beam', 'hurricane', 'roost', 'tailwind'] },         // Articuno
      { id: 249, livello: 85, mosse: ['aeroblast', 'hydro-pump', 'recover', 'calm-mind'] },    // Lugia
    ],
    dialogo_prima: 'Hai premuto il tasto: ora non puoi più tirarti indietro.',
    dialogo_dopo: 'Hai dimostrato il tuo valore. La scala per il piano successivo è libera.',
    premio: 6000,
  },
  'villa_aldobrandini_2f_boss': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Guardiana della Villa', nome: 'Teodolinda',
    squadra: [
      { id: 248, livello: 84, mosse: ['rock-slide', 'crunch', 'earthquake', 'fire-blast'] },     // Tyranitar
      { id: 94,  livello: 84, mosse: ['dark-pulse', 'shadow-ball', 'psychic', 'sludge-bomb'] },  // Gengar
      { id: 257, livello: 84, mosse: ['flare-blitz', 'close-combat', 'stone-edge', 'thunder-punch'] }, // Blaziken
      { id: 229, livello: 84, mosse: ['fire-blast', 'dark-pulse', 'crunch', 'sludge-bomb'] },    // Houndoom
      { id: 146, livello: 87, mosse: ['fire-blast', 'hurricane', 'roost', 'ancient-power'] },    // Moltres
      { id: 383, livello: 87, mosse: ['earthquake', 'fire-blast', 'rock-slide', 'solar-beam'] }, // Groudon
    ],
    dialogo_prima: 'Qui la mia squadra è al completo. Non sarà come al piano di sotto.',
    dialogo_dopo: 'Anche il prato è tuo. Ma la torre è alta sei piani, e di sopra il pavimento brucia. Ti aspetto lassù.',
    premio: 8000,
  },

  /* ── VILLA ALDOBRANDINI, 1F (richiesta esplicita di Luca, 4 nov 2026) ──
     11 allenatori che prima erano tutti copie di 'all-lago-4' (Ilaria,
     spiaggia del Lago Albano) con lo stesso id ripetuto — risolto dando a
     ognuno un id, nome e squadra propri. Sprite comune a tutti: il
     "nuotatore immerso" (solo testa fuori dall'acqua), mai usato prima come
     sprite di un allenatore vero — vedi NPC_SPRITE_INDEX in js/map.js
     ('nuotatore_dentro_acqua(solo testa)'). Squadre di tipo Acqua/Terra/
     Veleno, livello post-Mewtwo (stessa fascia del Bunkerino, 70-74). ── */
  'villa_aldobrandini_nuotatore_1': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Nuotatrice', nome: 'Ornella',
    squadra: [{ id: 134, livello: 76 }, { id: 121, livello: 77 }],
    dialogo_prima: 'Pure dentro la fontana della Villa, nessuno mi batte a nuoto!',
    dialogo_dopo: 'Bella lotta, davero. Mo\' torno sott\'acqua.',
    premio: 1750,
  },
  'villa_aldobrandini_nuotatore_2': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_M', vista: 6,
    classe: 'Nuotatore', nome: 'Isidoro',
    squadra: [{ id: 260, livello: 77 }, { id: 195, livello: 76 }],
    dialogo_prima: 'Fango e acqua, questa è la mia zona. Vediamo si tieni botta.',
    dialogo_dopo: 'Nfatti, manco il fango m\'ha salvato stavolta.',
    premio: 1800,
  },
  'villa_aldobrandini_nuotatore_3': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Sommozzatrice', nome: 'Ermelinda',
    squadra: [{ id: 73, livello: 76 }, { id: 89, livello: 77 }],
    dialogo_prima: 'Chi tocca l\'acqua della Villa s\'intossica, pure coi Pokémon!',
    dialogo_dopo: 'Mo\' me ritiro, prima che peggiori.',
    premio: 1800,
  },
  'villa_aldobrandini_nuotatore_4': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_M', vista: 6,
    classe: 'Nuotatore', nome: 'Egisto',
    squadra: [{ id: 91, livello: 76 }, { id: 62, livello: 77 }],
    dialogo_prima: 'So\' stato giorni intrufolato dentro queste vasche, mo\' pago pegno a chi me batte!',
    dialogo_dopo: 'Accidenti, mo\' sì che devo uscì dall\'acqua.',
    premio: 1750,
  },
  'villa_aldobrandini_nuotatore_5': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Nuotatrice', nome: 'Dorotea',
    squadra: [{ id: 130, livello: 77 }, { id: 99, livello: 76 }],
    dialogo_prima: 'Er mio Gyarados sta aspettando solo de famme vedè quanto vale!',
    dialogo_dopo: 'Mai vista una lotta così, davero. Complimenti.',
    premio: 1850,
  },
  'villa_aldobrandini_nuotatore_6': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_M', vista: 6,
    classe: 'Palombaro', nome: 'Pierino',
    squadra: [{ id: 76, livello: 77 }, { id: 105, livello: 78 }],
    dialogo_prima: 'Sotto queste vasche c\'è più roccia che acqua, lo sai?',
    dialogo_dopo: 'Mo\' torno a scavà, che è mejo.',
    premio: 1850,
  },
  'villa_aldobrandini_nuotatore_7': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Sommozzatrice', nome: 'Addolorata',
    squadra: [{ id: 350, livello: 78 }, { id: 119, livello: 77 }],
    dialogo_prima: 'Er mio Milotic è er più bello de tutta la Villa. Guardalo bene, prima de perde.',
    dialogo_dopo: 'Vabbè, la bellezza non basta sempre.',
    premio: 1900,
  },
  'villa_aldobrandini_nuotatore_8': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Nuotatrice', nome: 'Benvenuta',
    squadra: [{ id: 110, livello: 76 }, { id: 71, livello: 77 }],
    dialogo_prima: 'L\'odore de sti fiori velenosi me piace assai. A te invece, chissà.',
    dialogo_dopo: 'Mo\' chiudo bene er barattolo, và.',
    premio: 1800,
  },
  'villa_aldobrandini_nuotatore_9': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Sommozzatrice', nome: 'Rosalba',
    squadra: [{ id: 31, livello: 77 }, { id: 168, livello: 78 }],
    dialogo_prima: 'Tra terra e veleno, nun c\'è partita pe\' chi s\'azzarda.',
    dialogo_dopo: 'Embè, m\'hai azzardato tu, stavolta.',
    premio: 1900,
  },
  'villa_aldobrandini_nuotatore_10': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_M', vista: 6,
    classe: 'Nuotatore Esperto', nome: 'Firmino',
    squadra: [{ id: 34, livello: 78 }, { id: 195, livello: 78 }, { id: 169, livello: 79 }],
    dialogo_prima: 'Acqua, fango, veleno: la mia squadra je dà fastidio a chiunque.',
    dialogo_dopo: 'Bella lotta davero, nun me capita spesso.',
    premio: 2000,
  },
  'villa_aldobrandini_nuotatore_11': {
    sprite: 'nuotatore_dentro_acqua(solo testa)', ritratto: 'SWIMMER_F', vista: 6,
    classe: 'Nuotatrice Esperta', nome: 'Clelia',
    squadra: [{ id: 365, livello: 79 }, { id: 230, livello: 80 }, { id: 319, livello: 80 }],
    dialogo_prima: 'So\' l\'ultima vasca prima d\'arrivà in fondo alla Villa. Nun è un caso.',
    dialogo_dopo: 'Mo\' sì che la Villa è tutta tua. Complimenti davero.',
    premio: 2100,
  },

  /* ══ NEMI (allenatori del paese, sess. 6 dic 2026) ══ */
  'all_nemi_1': {
    sprite: 'trainer_PICNICKER', ritratto: 'PICNICKER', vista: 4,
    classe: 'Gitante', nome: 'Fragolina',
    squadra: [ { id: 43, livello: 29 }, { id: 69, livello: 30 }, { id: 114, livello: 32 } ],
    dialogo_prima: 'Le fragole de Nemi so\' pe\' chi ce sa fa! Famo \'na lotta, daje!',
    dialogo_dopo: 'Eh vabbè, mo\' me tocca raccogliene altre.',
    premio: 700,
  },
  'all_nemi_2': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 5,
    classe: 'Gentiluomo', nome: 'Arnaldo',
    squadra: [ { id: 58, livello: 31 }, { id: 77, livello: 32 }, { id: 228, livello: 34 } ],
    dialogo_prima: 'Er mio casato sta a Nemi da generazioni. Vediamo se er tuo Pokémon è all\'altezza.',
    dialogo_dopo: 'Complimenti. La nobiltà se vede dalla sconfitta serena.',
    premio: 940,
  },
  'all_nemi_3': {
    sprite: 'trainer_CHANNELER', ritratto: 'CHANNELER', vista: 3,
    classe: 'Sensitiva', nome: 'Diana',
    squadra: [ { id: 92, livello: 30 }, { id: 93, livello: 32 }, { id: 200, livello: 34 } ],
    dialogo_prima: 'Sento gli spiriti der tempio… e m\'hanno detto che sei qui per sfidarmi.',
    dialogo_dopo: 'Gli spiriti se so\' calmati. Anche stavolta hai vinto tu.',
    premio: 620,
  },
  'all_nemi_4': {
    sprite: 'trainer_CAMPER', ritratto: 'CAMPER', vista: 3,
    classe: 'Campeggiatore', nome: 'Mauro',
    squadra: [ { id: 165, livello: 29 }, { id: 167, livello: 30 }, { id: 204, livello: 32 } ],
    dialogo_prima: 'Scalinate, boschi e insetti: io de questo vivo! Pronto?',
    dialogo_dopo: 'Nun è giornata, nemmeno pe\' gli insetti.',
    premio: 600,
  },


  /* ══ NEMI — Tempio di Diana (allenatori dentro il tempio) ══ */
  'all_nemi_tempio_1': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 4,
    classe: 'Sacerdotessa', nome: 'Livia',
    squadra: [ { id: 177, livello: 31 }, { id: 64, livello: 34 }, { id: 122, livello: 35 } ],
    dialogo_prima: 'Chi entra nel tempio de Diana deve prima superà la prova de la luna!',
    dialogo_dopo: 'La dea ha deciso: puoi proseguì. Ma rispetta er silenzio.',
    premio: 760,
  },
  'all_nemi_tempio_2': {
    sprite: 'trainer_RUINMANIAC', ritratto: 'RUINMANIAC', vista: 4,
    classe: 'Archeologo', nome: 'Cesare',
    squadra: [ { id: 28, livello: 32 }, { id: 75, livello: 34 }, { id: 95, livello: 35 } ],
    dialogo_prima: 'Er tempio è del 400 avanti Cristo e nun me lo tocca nessuno! Prima pero\' battete!',
    dialogo_dopo: 'Hai ragione tu. Io co\' le rovine ce campo, ma co\' le lotte meno.',
    premio: 800,
  },
  'all_nemi_tempio_3': {
    sprite: 'trainer_CHANNELER', ritratto: 'CHANNELER', vista: 3,
    classe: 'Sensitiva', nome: 'Ottavia',
    squadra: [ { id: 93, livello: 32 }, { id: 200, livello: 34 }, { id: 354, livello: 36 } ],
    dialogo_prima: 'Le ombre der tempio me sussurrano che sei tu er prescelto… o er prossimo da spaventà.',
    dialogo_dopo: 'Le ombre ridono. A me me tocca stà zitta.',
    premio: 660,
  },

  /* ── VILLA ALDOBRANDINI, piani 3-5 (31 dic 2026) ── Teodolinda cambia squadra
     a ogni piano; gli allenatori normali sono fermi al loro posto (`fermo` in
     Tiled) perché sul ghiaccio fanno da appoggio per scivolare. ── */
  'villa_aldobrandini_3f_boss': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Guardiana della Villa', nome: 'Teodolinda',
    squadra: [
      { id: 6, livello: 86, mosse: ['flamethrower', 'dragon-claw', 'air-slash', 'earthquake'] }, // Charizard
      { id: 59, livello: 86, mosse: ['flare-blitz', 'extreme-speed', 'crunch', 'thunder-fang'] }, // Arcanine
      { id: 323, livello: 86, mosse: ['earthquake', 'fire-blast', 'rock-slide', 'amnesia'] }, // Camerupt
      { id: 306, livello: 87, mosse: ['iron-head', 'earthquake', 'stone-edge', 'dragon-claw'] }, // Aggron
      { id: 208, livello: 87, mosse: ['iron-tail', 'earthquake', 'rock-slide', 'crunch'] }, // Steelix
      { id: 244, livello: 89, mosse: ['flare-blitz', 'stone-edge', 'extreme-speed', 'crunch'] }, // Entei
    ],
    oggettiCura: [{ chiave: 'curatotale', quantita: 1 }],
    dialogo_prima: 'I ponti dietro di te sono cenere. Si va solo avanti.',
    dialogo_dopo: 'La lava si calma, i ponti tornano interi. Copriti bene: sopra fa freddo.',
    premio: 9000,
  },
  'villa_aldobrandini_4f_boss': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Guardiana della Villa', nome: 'Teodolinda',
    squadra: [
      { id: 131, livello: 88, mosse: ['ice-beam', 'surf', 'thunderbolt', 'body-slam'] }, // Lapras
      { id: 124, livello: 88, mosse: ['ice-beam', 'psychic', 'lovely-kiss', 'shadow-ball'] }, // Jynx
      { id: 362, livello: 88, mosse: ['ice-beam', 'crunch', 'earthquake', 'explosion'] }, // Glalie
      { id: 221, livello: 89, mosse: ['earthquake', 'icicle-crash', 'rock-slide', 'ice-shard'] }, // Piloswine
      { id: 378, livello: 89, mosse: ['ice-beam', 'thunderbolt', 'amnesia', 'hyper-beam'] }, // Regice
      { id: 245, livello: 91, mosse: ['surf', 'ice-beam', 'calm-mind', 'rest'] }, // Suicune
    ],
    oggettiCura: [{ chiave: 'curatotale', quantita: 2 }],
    dialogo_prima: 'Non sei scivolato via. Vediamo se resti in piedi anche adesso.',
    dialogo_dopo: 'Neanche il ghiaccio ti ha fermato. Al prossimo piano non fidarti dei tuoi occhi.',
    premio: 10000,
  },
  'villa_aldobrandini_5f_boss': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Guardiana della Villa', nome: 'Teodolinda',
    squadra: [
      { id: 65, livello: 90, mosse: ['psychic', 'shadow-ball', 'focus-blast', 'calm-mind'] }, // Alakazam
      { id: 282, livello: 90, mosse: ['psychic', 'moonblast', 'thunderbolt', 'calm-mind'] }, // Gardevoir
      { id: 196, livello: 90, mosse: ['psychic', 'shadow-ball', 'calm-mind', 'morning-sun'] }, // Espeon
      { id: 289, livello: 91, mosse: ['body-slam', 'earthquake', 'shadow-claw', 'slack-off'] }, // Slaking
      { id: 381, livello: 92, mosse: ['luster-purge', 'dragon-claw', 'ice-beam', 'recover'] }, // Latios
      { id: 384, livello: 93, mosse: ['outrage', 'extreme-speed', 'earthquake', 'air-slash'] }, // Rayquaza
    ],
    oggettiCura: [{ chiave: 'curatotale', quantita: 3 }],
    dialogo_prima: 'Questa è la mia squadra migliore. Dopo di me c\'è solo il giardino.',
    dialogo_dopo: 'Il sogno finisce qui. Sali piano: lassù c\'è qualcuno che non ama il rumore.',
    premio: 12000,
  },
  // Squadra vera da villaSquadraDitto() (js/villa.js): questa è solo la riserva
  'villa_aldobrandini_5f_ditto': {
    sprite: 'trainer_LADY', ritratto: 'LADY', vista: 5,
    classe: 'Falsa Guardiana', nome: 'Teodolinda?',
    squadra: [{ id: 132, livello: 85 }],
    dialogo_prima: 'Ditto?',
    dialogo_dopo: 'Il Ditto si scioglie e scappa via.',
    premio: 1500,
  },
  'villa_aldobrandini_3f_1': {
    sprite: 'trainer_BURGLAR', ritratto: 'BURGLAR', vista: 4,
    classe: 'Ladro', nome: 'Ettore',
    squadra: [{ id: 229, livello: 79 }, { id: 126, livello: 80 }],
    dialogo_prima: 'Volevo rubare l\'argenteria. Poi il ponte è bruciato.',
    dialogo_dopo: 'Guarda bene i ponti prima di correre: uno sbagliato e resti qui con me.',
    premio: 2600,
  },
  'villa_aldobrandini_3f_2': {
    sprite: 'trainer_HIKER', ritratto: 'HIKER', vista: 4,
    classe: 'Montanaro', nome: 'Sante',
    squadra: [{ id: 76, livello: 79 }, { id: 208, livello: 79 }, { id: 232, livello: 80 }],
    dialogo_prima: 'In montagna la roccia almeno non cola!',
    dialogo_dopo: 'Le leve sono tre: in basso a destra, e le due in alto ai lati.',
    premio: 2600,
  },
  'villa_aldobrandini_3f_3': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Cintura Nera', nome: 'Ivano',
    squadra: [{ id: 68, livello: 80 }, { id: 237, livello: 80 }],
    dialogo_prima: 'Mi alleno a cinquanta gradi. Tu?',
    dialogo_dopo: 'Uff. Vado a cercare un po\' d\'acqua.',
    premio: 2600,
  },
  'villa_aldobrandini_3f_4': {
    sprite: 'trainer_BURGLAR', ritratto: 'BURGLAR', vista: 4,
    classe: 'Ladro', nome: 'Rocco',
    squadra: [{ id: 59, livello: 80 }, { id: 110, livello: 81 }],
    dialogo_prima: 'L\'isola di mezzo è mia!',
    dialogo_dopo: 'Prendila, prendila. Tanto scotta.',
    premio: 2600,
  },
  'villa_aldobrandini_3f_5': {
    sprite: 'trainer_RUINMANIAC', ritratto: 'RUINMANIAC', vista: 4,
    classe: 'Archeologo', nome: 'Ulisse',
    squadra: [{ id: 323, livello: 80 }, { id: 324, livello: 81 }, { id: 105, livello: 80 }],
    dialogo_prima: 'Queste leve hanno quattrocento anni. Non toccarle!',
    dialogo_dopo: 'E va bene, toccala. Ma piano.',
    premio: 2600,
  },
  'villa_aldobrandini_3f_6': {
    sprite: 'trainer_BLACKBELT', ritratto: 'BLACKBELT', vista: 4,
    classe: 'Cintura Nera', nome: 'Dario',
    squadra: [{ id: 62, livello: 80 }, { id: 297, livello: 81 }],
    dialogo_prima: 'Chi passa di qui passa da me.',
    dialogo_dopo: 'Passa, passa.',
    premio: 2600,
  },
  'villa_aldobrandini_4f_1': {
    sprite: 'trainer_COOLTRAINER_M', ritratto: 'COOLTRAINER_M', vista: 4,
    classe: 'Fantallenatore', nome: 'Leandro',
    squadra: [{ id: 215, livello: 82 }, { id: 221, livello: 82 }, { id: 131, livello: 83 }],
    dialogo_prima: 'Fermo dove sei! Tanto sul ghiaccio non puoi fare altro.',
    dialogo_dopo: 'Io da qui non mi muovo: se ti serve un appoggio, usami pure.',
    premio: 2800,
  },
  'villa_aldobrandini_4f_2': {
    sprite: 'trainer_COOLTRAINER_F', ritratto: 'COOLTRAINER_F', vista: 4,
    classe: 'Fantallenatrice', nome: 'Isotta',
    squadra: [{ id: 124, livello: 82 }, { id: 87, livello: 83 }],
    dialogo_prima: 'Hai le scarpe sbagliate per questo piano.',
    dialogo_dopo: 'Quando ti fermi sulla neve, pensa bene a dove andare.',
    premio: 2800,
  },
  'villa_aldobrandini_4f_3': {
    sprite: 'trainer_POKEMONRANGER_F', ritratto: 'POKEMONRANGER_F', vista: 4,
    classe: 'Ranger', nome: 'Neve',
    squadra: [{ id: 362, livello: 83 }, { id: 365, livello: 83 }],
    dialogo_prima: 'Mi chiamo Neve. No, non è uno scherzo.',
    dialogo_dopo: 'I buchi riportano all\'ingresso. Io ne ho provati undici.',
    premio: 2800,
  },
  'villa_aldobrandini_4f_4': {
    sprite: 'trainer_POKEMONRANGER_M', ritratto: 'POKEMONRANGER_M', vista: 4,
    classe: 'Ranger', nome: 'Corrado',
    squadra: [{ id: 91, livello: 82 }, { id: 362, livello: 82 }, { id: 230, livello: 83 }],
    dialogo_prima: 'Ti sei fermato proprio davanti a me. Che mira!',
    dialogo_dopo: 'Mi si sono gelati anche i baffi.',
    premio: 2800,
  },
  'villa_aldobrandini_5f_1': {
    sprite: 'trainer_PSYCHIC_M', ritratto: 'PSYCHIC_M', vista: 4,
    classe: 'Sensitivo', nome: 'Morfeo',
    squadra: [{ id: 65, livello: 84 }, { id: 196, livello: 84 }],
    dialogo_prima: 'Stai dormendo. O sto dormendo io?',
    dialogo_dopo: 'Da qui il sogno continua nella gemma VIOLA.',
    premio: 3000,
  },
  'villa_aldobrandini_5f_2': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 4,
    classe: 'Sensitiva', nome: 'Selene',
    squadra: [{ id: 282, livello: 84 }, { id: 178, livello: 84 }],
    dialogo_prima: 'Ti ho già visto in un sogno. Perdevi.',
    dialogo_dopo: 'Allora era un altro sogno... La gemma giusta qui è la ROSSA.',
    premio: 3000,
  },
  'villa_aldobrandini_5f_3': {
    sprite: 'trainer_JUGGLER', ritratto: 'JUGGLER', vista: 4,
    classe: 'Giocoliere', nome: 'Fosco',
    squadra: [{ id: 122, livello: 84 }, { id: 97, livello: 84 }, { id: 202, livello: 84 }],
    dialogo_prima: 'Una gemma, due gemme, tre gemme! Quale sarà?',
    dialogo_dopo: 'Bravo! Da qui si va avanti con la AZZURRA.',
    premio: 3000,
  },
  'villa_aldobrandini_5f_4': {
    sprite: 'trainer_GENTLEMAN', ritratto: 'GENTLEMAN', vista: 4,
    classe: 'Gentiluomo', nome: 'Ottavio',
    squadra: [{ id: 289, livello: 85 }, { id: 143, livello: 84 }],
    dialogo_prima: 'Mi sono addormentato nel 1598. Che ore sono?',
    dialogo_dopo: 'Prenda la VIOLA, e mi svegli quando esce.',
    premio: 3000,
  },
  'villa_aldobrandini_5f_5': {
    sprite: 'trainer_PSYCHIC_F', ritratto: 'PSYCHIC_F', vista: 4,
    classe: 'Sensitiva', nome: 'Iride',
    squadra: [{ id: 344, livello: 84 }, { id: 356, livello: 85 }],
    dialogo_prima: 'Il buio ti segue. Io no.',
    dialogo_dopo: 'La gemma ROSSA. Sembra un pericolo, invece è la strada.',
    premio: 3000,
  },
  'villa_aldobrandini_5f_6': {
    sprite: 'trainer_PSYCHIC_M', ritratto: 'PSYCHIC_M', vista: 4,
    classe: 'Sensitivo', nome: 'Aurelio',
    squadra: [{ id: 376, livello: 84 }, { id: 65, livello: 85 }],
    dialogo_prima: 'Sei a un passo dalla cima. È qui che si sbaglia.',
    dialogo_dopo: 'La AZZURRA porta in cima. Lassù quattro volti uguali: chi sbaglia un ricordo della scalata non è lei.',
    premio: 3000,
  },

};
