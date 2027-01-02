/* dati/npc.js — Dati NPC dalle mappe Tiled
   Ogni chiave = id dell'oggetto nel layer "eventi" del .tmj
   sprite: nome file in sprites/npc e trainer/{Civili,Trainer,Gdf & Cotral,Unici}/ (senza estensione)
   direzione: nord | sud | est | ovest
   movimento: fisso | random
   dialogo: array di righe
   azione: stringa opzionale — se presente, chiama la funzione globale corrispondente
           invece di mostrare il dialogo generico
   cutscene: stringa opzionale — id di dati/cutscene.js: se presente ha la precedenza
             su azione/dialogo, si gioca una volta sola (poi mostra dialogo_dopo se
             c'è). Per farla ripetere ogni volta: cutsceneUnaTantum: false
*/

// Sprite (provvisorio) di Cenciarels, curatrice del Museo delle Navi: cambia SOLO qui.
const SPRITE_CENCIARELS = 'Scenziato_donna';

const DATI_NPC = {

  /* ── Scavi del GdF a Frascati Nord (2 gen 2027): il Team chiude il Tuscolo col
     cordone rosso. Dalla 4ª medaglia parte la scena 'scavi_frascati'
     (dati/cutscene.js): vinta la lotta, flag gdf_scavi_battuti e si passa. ── */
  'cordone_scavi': {
    sprite: 'Cordone_rosso', nome: 'Cartello', direzione: 'sud', movimento: 'fisso',
    dialogo: ['SCAVI IN CORSO. Vietato l\'accesso. Vietato chiedere perché.'],
  },
  'scavi_gdf_capo': {
    sprite: 'GdF_grunt_uomo', nome: 'Caposquadra GdF', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Il Tuscolo è chiuso. Scavi archeologici. Siamo archeologi, non si vede?',
      'Vuoi passare? Ah ah! Sei troppo debole, non mi alzo nemmeno dalla sedia. Torna più avanti.',
    ],
  },
  'scavi_gdf_a': {
    sprite: 'GdF_grunt_uomo', nome: 'Recluta GdF', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il caposquadra fa passare solo chi lo batte. Con te non perde nemmeno tempo: sei ancora troppo debole.'],
  },
  'scavi_gdf_b': {
    sprite: 'GdF_grunt_donna', nome: 'Recluta GdF', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Tre settimane che scaviamo lassù. Ho trovato due monete, una scarpa e un mal di schiena.'],
  },

  /* ── Il GdF davanti alla Villa del Papa, a Castel Gandolfo (2 gen 2027): restano
     finché non hai battuto Fernando al murales del Tuscolo E hai 5 medaglie: allora la
     scena 'villa_papa_cordone' alza il flag villa_papa_aperta. ── */
  'cordone_villa': {
    sprite: 'Cordone_rosso', nome: 'Cartello', direzione: 'sud', movimento: 'fisso',
    dialogo: ['VILLA CHIUSA PER LAVORI. I lavori non si vedono perché sono segreti.'],
  },
  'villa_gdf_fernando': {
    sprite: 'Luogotenente_GdF_1', nome: 'Fernando', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Non ho tempo. Devo leggere.'],
  },
  'villa_gdf_a': {
    sprite: 'GdF_grunt_uomo', nome: 'Recluta GdF', direzione: 'sud', movimento: 'fisso',
    dialoghiCondizionali: [
      { condizione: 'tuscolo_fernando_sconfitto', dialogo: [
        'Fernando è dentro che cerca un registro, e non vuole disturbi.',
        'E poi guardati: per la gente che c\'è là dentro sei ancora troppo debole. Torna più avanti.',
      ] },
      { condizione: 'cg_fernando_partito', dialogo: [
        'Fernando è andato agli scavi del Tuscolo, sopra Frascati. Finché non torna, da qui non passa nessuno.',
        'Sì, lo so che non dovevo dirtelo.',
      ] },
    ],
    dialogo: ['Circolare. Il luogotenente sta leggendo.'],
  },
  'villa_gdf_b': {
    sprite: 'GdF_grunt_donna', nome: 'Recluta GdF', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Dentro ci sono due preti che ci offrono il tè ogni mezz\'ora. È una tattica, ne sono sicura.'],
  },
  'cg_npc_7': {
    sprite: 'NPC 20_guards', nome: 'Custode della Villa', direzione: 'nord', movimento: 'fisso',
    dialoghiCondizionali: [
      { condizione: 'documentoVillaOttenuto', dialogo: ['La Villa è di nuovo aperta. Entra pure: mosaici, statue e due preti che non vedono l\'ora di raccontarti tutto.'] },
      { condizione: 'villa_papa_aperta', dialogo: ['Ti hanno tolto il cordone da soli! Cercano un registro in archivio, al piano di sopra.', 'Se vuoi fermarli, adesso la porta è libera.'] },
      { condizione: 'tuscolo_fernando_sconfitto', dialogo: ['Sono entrati tutti di corsa, con Fernando in testa! Cercano un registro in archivio, al piano di sopra.', 'Quei due fanno i duri, ma ti tengono d\'occhio. Fai crescere ancora la squadra, e vedrai che si spostano da soli.'] },
    ],
    dialogo: ['Mi hanno tolto le chiavi. Trent\'anni di servizio, e mi hanno lasciato solo il berretto.'],
  },

  /* ── Dentro la Villa del Papa (2 gen 2027) ── */
  'villa_papa_monsignore': {
    sprite: 'Prete_anziano', nome: 'Monsignor Ilario', direzione: 'ovest', movimento: 'fisso',
    dialoghiCondizionali: [
      { condizione: 'legaCompletata', dialogo: [
        '{Campione|Campionessa}! Adesso che capisci il latino, torna al Tuscolo e rileggi le iscrizioni.',
        'Io le ho studiate quarant\'anni. Tu ci metterai un minuto. Non dirmi niente, ti prego.',
      ] },
      { condizione: 'documentoVillaOttenuto', dialogo: [
        'Se ne sono andati, e hanno persino rimesso a posto le sedie. Grazie, {figliolo|figliola}.',
        'Il registro parla chiaro: le due pietre salvate dall\'incendio sono al Museo delle Navi, sul Lago di Nemi. Vacci ben {preparato|preparata}: là comanda una certa Michela.',
      ] },
    ],
    dialogo: [
      'Sono entrati senza salutare. In quarant\'anni non era mai successo, e qui sono passati anche i giornalisti.',
      'Cercano il registro del 1944. È di sopra, in archivio. Fai piano sulla scala: è più vecchia di me.',
    ],
  },
  'villa_papa_don': {
    sprite: 'Prete_giovane', nome: 'Don Agostino', direzione: 'ovest', movimento: 'fisso',
    dialoghiCondizionali: [{ condizione: 'documentoVillaOttenuto', dialogo: [
      'Ho pregato perché vincessi tu. Anche il mio Chansey, che di solito prega solo per la merenda.',
      'In biblioteca puoi girare quanto vuoi. I libri non mordono. Quello in fondo a sinistra sì: dentro ci dorme un Rattata.',
    ] }],
    dialogo: [
      'Ho offerto il tè a tutti per farli rallentare. Fernando ne ha bevuti quattro.',
      'È all\'archivio, dietro gli scaffali. Lo riconosci: è l\'unico che legge muovendo le labbra.',
    ],
  },

  /* ── Tuscolo, davanti al murales (2 gen 2027) ── */
  'tusc_fernando': {
    sprite: 'Luogotenente_GdF_1', nome: 'Fernando', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Ancora tu?'],
  },
  'tusc_grunt_a': {
    sprite: 'GdF_grunt_uomo', nome: 'Recluta GdF', direzione: 'est', movimento: 'fisso',
    dialogo: ['Zitto, il luogotenente sta guardando le figure.'],
  },
  'tusc_grunt_b': {
    sprite: 'GdF_grunt_donna', nome: 'Recluta GdF', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['A me il drago in mezzo fa paura. Ma nessuno mi ascolta.'],
  },
  'tusc_archeologa': {
    sprite: 'trainer_POKEMONRANGER_F', nome: 'Dottoressa Ottilia', direzione: 'nord', movimento: 'fisso',
    dialoghiCondizionali: [
      { condizione: 'legaCompletata', dialogo: [
        'Ora capisci il latino? Allora leggi la scritta accanto al busto, qui a sinistra. Io ci ho perso il sonno.',
        'E le tre porte in fondo? Ognuna vuole tre Pokémon dello stesso tipo. Le iscrizioni ti dicono quale.',
      ] },
      { condizione: 'documentoVillaOttenuto', dialogo: [
        'Le pietre sono a Nemi? Allora sono al sicuro... no, aspetta: ci sono già quelli del GdF. Io resto qui: duemila anni di polvere non si spazzano da soli.',
      ] },
    ],
    dialogo: [
      'Fernando cerca il registro delle navi, alla Villa del Papa di Castel Gandolfo.',
      'I suoi uomini là dentro sono i più forti che ha. Prima di andarci, fai crescere la squadra: il registro è enorme, non lo leggono in un giorno.',
    ],
  },

  /* ── Indizio su Villa Aldobrandini (richiesta esplicita di Luca, 4 nov
     2026): compare solo dopo la Lega (stesso flag che apre il cancello
     della Villa, vedi "villa aldobrandini" su frascati_centro.tmj), vicino
     all'ingresso. Anticipa la regola vera applicata in js/battle.js
     (_superEfficaciNegateAlGiocatore): dentro la Villa le mosse super
     efficaci non funzionano PER IL GIOCATORE, ma funzionano normalmente
     per gli avversari. ── */
  'npc_villa_aldobrandini_indizio': {
    nome: 'Passante', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      'Qui dentro succedono cose strane, a quanto pare le super efficaci non funzionano.',
    ],
  },

  /* ── NPC "da smarrimento" (3 nov 2026, richiesta esplicita di Luca): i
     suoi amici che testavano il gioco non sapevano dove andare dopo una
     palestra — vedi docs-nogithub/RIASSUNTO_STORIA_PER_NPC.md per il
     riepilogo completo su cui si basano questi indizi. Dialoghi brevi,
     senza spoiler sulla trama, solo indicazioni pratiche su dove andare.
     Richiesta successiva (3 nov 2026): uno solo per zona è troppo facile
     da perdere — ogni indizio ora lo ripetono almeno 2 NPC diversi, in
     mappe diverse, con parole diverse ma lo stesso contenuto. ── */
  'npc_hint_frascati1': {
    nome: 'Passante', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Dopo Frascati la strada porta dritta a Grottaferrata.',
      'Il Tuscolo, qui a nord, è chiuso: gente in divisa ha messo un cordone rosso e dice di fare scavi. Chi non è abbastanza forte lo rimandano indietro ridendo.',
    ],
  },
  // Duplicato del precedente (richiesta 3 nov 2026), più avanti sulla
  // stessa strada: riusa l'orfano 'p2_npc3' già presente su percorso_2.tmj.
  'p2_npc3': {
    nome: 'Passante', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Questa strada va dritta a Grottaferrata, non c\'è da sbagliare.',
      'Il Tuscolo è là a nord, ma adesso è pieno di tizi del GdF che scavano. Vacci quando la tua squadra sarà bella tosta.',
    ],
  },
  'npc_hint_marino1': {
    nome: 'Passante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Le rocce che sbarrano la strada si spaccano. A Castel Gandolfo c\'è chi insegna come, ma solo a chi è già bello forte.', 'Cerchi il Tunnel Roccioso? È a nord-est, sopra la strada per Genzano: lo chiamano Via dei Laghi.'],
  },
  // Duplicati del precedente (richiesta 3 nov 2026): due passanti diversi,
  // uno dentro Marino e uno a Castel Gandolfo stessa, riusano orfani già
  // presenti sui rispettivi .tmj (npc_9/npc_13 su marino, npc_1/npc_5 su
  // castel_gandolfo — mai assegnati a nessuno finora).
  'npc_hint_castelgandolfo1': {
    nome: 'Passante', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Vedi la casa col piccone sul tetto? Lì insegnano a spaccare le rocce, ma i deboli li rimandano a casa.',
      'Il Tunnel Roccioso che si apre con quella mossa è su, verso Via dei Laghi.',
    ],
  },
  // Duplicato del precedente (richiesta 3 nov 2026): riusa 'npc_4', unico
  // id generico libero su castel_gandolfo.tmj che NON collide con quelli
  // (anch'essi "npc_N") già usati sopra su marino.tmj.

  /* ── NPC all'ingresso di ogni palestra (richiesta esplicita di Luca,
     10 ott 2026): spiega il tipo della palestra (NON le superefficacie,
     solo il tipo), racconta qualcosa sul Capopalestra in italiano corretto
     (non in dialetto) e spiega la regola della palestra quando ce n'è una.
     Posizionati provvisoriamente vicino all'ingresso — Luca li sposta lui
     dove preferisce in Tiled. ── */
  'npc_spiega_palestra_frascati': {
    sprite: 'NPC 14', nome: 'Guida', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta}! Questa palestra usa Pokémon di tipo Erba.',
      'Donnie coltiva vigne e pescheti da una vita: dicono che parli ai suoi Pokémon come parla alle sue vigne.',
      'Vedi la botte in fondo? Chiude la strada per Donnie. Si sposta solo se la riempi con tre grappoli buoni.',
      'Leggi il cartello e guarda bene dove crescono le viti. Se ne raccogli uno acerbo, ricominci da capo!',
    ],
  },
  'npc_spiega_palestra_grottaferrata': {
    sprite: 'NPC 14', nome: 'Guida', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta}! Questa palestra usa Pokémon di tipo Psico.',
      'Igino medita ogni alba tra questi chiostri: dice che una mente calma vince più lotte dei pugni.',
      'Qui non ci sono porte: si passa solo sulle piastre, che ti spostano con la forza del pensiero.',
      'In ogni stanza c\'è una domanda. Sali sulla piastra della risposta giusta. Se sbagli finisci nella Stanza del Dubbio!',
    ],
  },
  'npc_spiega_palestra_marino': {
    sprite: 'NPC 14', nome: 'Guida', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta}! Questa palestra usa Pokémon di tipo Acqua.',
      'Matilde adora la fontana dei Quattro Mori: dice che alla Sagra dell\'Uva versa vino, ma i suoi Pokémon bevono solo acqua di sorgente.',
      'I volantini rossi riempiono e svuotano la vasca. Vuota, cammini sulle colonne di pietra. Piena, cammini sulle botti che galleggiano.',
      'Se ti sembra di non poter andare avanti, prova a girare un volantino. E occhio: c\'è chi attacca in coppia!',
    ],
  },
  'npc_spiega_palestra_monteporzio': {
    sprite: 'NPC 14', nome: 'Guida', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta}! Questa palestra usa Pokémon di tipo Elettro.',
      'Biretta passa le notti all\'Osservatorio: dice che l\'energia dei telescopi e quella dei suoi Pokémon vengono dalla stessa fonte.',
      'I raggi bloccano la strada. Ogni leva inverte TUTTI i raggi del suo colore: quelli accesi si spengono, quelli spenti si accendono.',
      'Ne apri uno e ne chiudi un altro: pensa prima di tirare. E davanti a Biretta ti aspettano in due!',
    ],
  },
  'npc_spiega_palestra_roccadipapa': {
    sprite: 'NPC 14', nome: 'Guida', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta}! Questa palestra usa Pokémon di tipo Lotta.',
      'Baso si allena spostando i massi della Rocca: i suoi pugni sono duri come il peperino.',
      'In ogni stanza spingi i massi sulle piastre con Forza: quando sono tutte coperte, le sbarre si aprono.',
      'Un masso si spinge ma non si tira! Se resta incastrato, suona il gong: tornano tutti al loro posto.',
    ],
  },
  'npc_spiega_palestra_albano': {
    sprite: 'NPC 14', nome: 'Guida', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta}! Questa palestra usa Pokémon di tipo Roccia.',
      'Giorgia custodisce i Castra Albana, l\'accampamento dei legionari: qui si passa solo usando la testa.',
      'Spingi una colonna e cade dritta davanti a te, lunga due caselle. Sul fosso fa da ponte, sul pavimento lascia un muro di macerie.',
      'Se sbagli, suona il corno del centurione: le colonne di quel cortile tornano in piedi. E occhio alla domanda delle tre porte. Ave!',
    ],
  },
  'npc_spiega_palestra_ariccia': {
    sprite: 'NPC 14', nome: 'Guida', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta}! Questa palestra usa Pokémon di tipo Buio.',
      'Isa esce solo quando le fraschette si svuotano e il ponte resta deserto: la notte è il suo regno.',
      'La tua lanterna illumina due passi, non di più. Gli occhi gialli nel buio? Sono allenatori che ti aspettano.',
      'Sulle lastre segui la luna: nuova, crescente, piena, calante, e poi da capo. Sull\'ultimo pezzo il vento spegne la lanterna: corri da un lume viola all\'altro.',
      'Se cadi non ti fai male: riparti dall\'inizio di quel pezzo.',
    ],
  },
  'npc_spiega_palestra_genzano': {
    sprite: 'NPC 14', nome: 'Guida', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta}! Questa palestra usa Pokémon di tipo Fuoco.',
      'Camilla cura l\'Infiorata ogni giugno: dice che senza il calore del vulcano laziale i suoi fiori non sboccerebbero così belli.',
      'I tappeti di petali stanno sospesi sulla lava. Ogni petalo regge un passo solo, poi brucia: devi calpestarli TUTTI, una volta sola.',
      'Se resti senza strada i petali ricrescono e riparti dall\'inizio del tappeto. Sei all\'ultima palestra dei Castelli: in bocca al lupo!',
    ],
  },

  /* ── Casa del giocatore e casa del/della rivale, Borgata Tuscolana
     (sess. 2 ott 2026, richiesta di Luca) ── */
  // npc_casamia_1f_1 era "Mamma" (sess. 2 ott): Luca ha chiesto di
  // trasformarla in "Sorella" e aggiungere una vera Mamma a parte (sprite
  // Leader Misty) — vedi npc_casamia_1f_mamma sotto.
  'npc_casamia_1f_1': {
    sprite: 'trainer_TWINS', nome: 'Sorella', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ci siamo trasferiti qui a Via Gasperina da poco, lo sai no?', 'È comoda vicino alla metro.'],
  },
  // 24 ott 2026, richiesta esplicita di Luca: dopo la Lega, la Mamma dà il
  // via alla "scampagnata" di Lugia (biglietto per il treno di Ariccia).
  // cutsceneUnaTantum:false perché gli stadi interni (vedi
  // 'lugia_madre_scampagnata' in dati/cutscene.js) si aprono/chiudono da
  // soli coi flag, stesso pattern del Capitano di Deoxys.
  'npc_casamia_1f_mamma': {
    sprite: 'trainer_LEADER_Misty', nome: 'Mamma', direzione: 'sud', movimento: 'fisso',
    cutscene: 'lugia_madre_scampagnata',
    cutsceneUnaTantum: false,
  },
  'npc_casamia_1f_5': {
    sprite: 'trainer_LEADER_Koga', nome: 'Papà', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Io dico che va bene qui: tranquillo, ma non troppo. Giusto compromesso!'],
  },
  // I due fratelli (i rivali veri) NON abitano più qui: stanno dal
  // professore (richiesta di Luca, 2 ott 2026) — tolti da questa casa.
  'npc_casarivale_1f_mamma': {
    sprite: 'trainer_PSYCHIC_F', nome: 'Mamma', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Qui non si impara a scuola.', 'Un bambino deve uscire e provvedere da solo, prima o poi.'],
  },
  'npc_casarivale_1f_papa': {
    sprite: 'trainer_SAILOR', nome: 'Papà', direzione: 'sud', movimento: 'fisso',
    dialogo: ['I nostri due sono dal professore, a imparare sul serio.', 'Meglio il mondo vero di un libro.'],
  },

  /* ── Rocca di Papa (5ª città — Palestra Lotta, Baso) ──
     rocca_npc1: riferimento della cutscene "Baso è via" (sessione 8 agosto).
     Prima parte (npc1 nota il giocatore e lo raggiunge) è in
     dati/cutscene.js ('rocca_papa_baso_via'), innescata da
     _checkRoccaBasoTrigger. Qui gestiamo SOLO l'interazione [A]: prima del
     trigger niente di speciale, subito dopo racconta il rapimento e dona la
     MN Forza (una tantum), dopo ancora resta un dialogo di attesa. ── */
  'rocca_npc1': {
    sprite: 'trainer_HIKER', nome: 'Escursionista', direzione: 'nord', movimento: 'fisso',
    azione: 'interagisciRoccaNpc1',
  },

  // Museo delle Navi di Nemi — 2 ostaggi del Team GdF (sessione 12 agosto).
  // Dialogo diverso prima/dopo la sconfitta del capo (stato.flags.museoLiberato).
  'ostaggio_museo_1': {
    sprite: 'NPC 21', nome: 'Custode del Museo',
    direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciOstaggioMuseo1',
  },
  'ostaggio_museo_2': {
    sprite: 'NPC 27', nome: 'Visitatore spaventato',
    direzione: 'nord', movimento: 'fisso',
    azione: 'interagisciOstaggioMuseo2',
  },

  /* ── Museo delle Navi di Nemi, 2F — scena del Capo GdF (22 set 2026, vedi
     dati/cutscene.js 'museo_navi_intro'). I personaggi della scena sono NPC
     Tiled (layer eventi di Museo_navi_2f) con gate sui flag della scena.
     Ostaggi: due versioni per personaggio, "prigioniero" (sparisce a
     museoLiberato) e "liberato" (compare a museoLiberato). Sprite provvisori
     (filler): li cambia Luca — Cenciarels in UN solo punto, qui sotto. ── */
  'museo_boss': {
    sprite: 'trainer_ROCKETBOSS', nome: 'Capo GdF',   // filler: sprite definitivo da decidere
    direzione: 'est', movimento: 'fisso', dialogo: [],
  },
  'museo_luogotenente': {
    sprite: 'Luogotenente_GdF_2', nome: 'Michela',
    direzione: 'nord', movimento: 'fisso', dialogo: [],
  },
  'museo_grunt_a': { sprite: 'GdF_grunt_uomo', nome: 'Recluta GdF', direzione: 'sud', movimento: 'fisso', dialogo: [] },
  'museo_grunt_b': { sprite: 'GdF_grunt_uomo', nome: 'Recluta GdF', direzione: 'sud', movimento: 'fisso', dialogo: [] },

  // Sess. 18 ott 2026 (bug segnalato da Luca): "museo_cenciarels" qui sotto
  // (quella con le missioni) non ha MAI avuto un oggetto Tiled corrispondente
  // sulla mappa — un NPC scritto ma mai piazzato, quindi irraggiungibile.
  // Invece di aggiungerne uno nuovo, questa stessa prigioniera ora smista da
  // sola (interagisciCenciarelsCuratrice, js/app.js): prigioniera finché il
  // museo non è liberato, poi le missioni. Un solo oggetto sulla mappa, un
  // solo personaggio — non due sprite sovrapposti.
  'museo_cenciarels_prigioniera': {
    sprite: SPRITE_CENCIARELS, nome: 'Cenciarels',
    direzione: 'ovest', movimento: 'fisso',
    azione: 'interagisciCenciarelsCuratrice',
  },
  // Entry mantenuta per compatibilità (altri riferimenti nel codice usavano
  // già questo id in passato), ma orfana: nessun oggetto Tiled la usa più,
  // tutto passa dalla prigioniera qui sopra.
  'museo_cenciarels': {
    sprite: SPRITE_CENCIARELS, nome: 'Cenciarels',
    direzione: 'sud', movimento: 'fisso', dialogo: [],
    azione: 'interagisciCenciarels',
  },
  'museo_scienziato_1_prig': {
    sprite: 'trainer_LEADER_Sabrina', nome: 'Scienziata rapita',
    direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Ci hanno rapiti per avere le due pietre!', 'Se non vi sbrigate, le rubano davvero!'],
  },
  'museo_scienziato_1_lib': {
    sprite: 'trainer_LEADER_Sabrina', nome: 'Scienziata',
    direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ancora non ci credo, siamo liberi.', 'Le pietre però sono in pericolo. Sto cercando di capire cosa possiamo fare.'],
  },
  'museo_scienziato_2_prig': {
    sprite: 'trainer_SCIENTIST', nome: 'Scienziato rapito',
    direzione: 'est', movimento: 'fisso',
    dialogo: ['Il GdF ci tiene qui per le pietre... hanno detto che le porteranno via.', 'Ti prego, non farli scappare!'],
  },
  'museo_scienziato_2_lib': {
    sprite: 'trainer_SCIENTIST', nome: 'Scienziato',
    direzione: 'sud', movimento: 'fisso',
    dialogo: ['Grazie a te siamo salvi.', 'Se Cenciarels ti ha dato un fossile, trattalo bene: sono reperti rarissimi.'],
  },

  // Laboratorio del Prof. Castagno (Borgata Tuscolana) — 2 assistenti,
  // sessione 12 agosto. Il primo regala una Pozione una tantum.
  'scienziato_lab_1': {
    sprite: 'trainer_SCIENTIST', nome: 'Assistente del professore',
    direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciScienziatoLab1',
  },
  'scienziato_lab_2': {
    sprite: 'Scenziato_donna', nome: 'Assistente del professore',
    direzione: 'nord', movimento: 'fisso',
    dialogo: [
      'Il professor Castagno sta preparando qualcosa di grosso nel retro del laboratorio.',
      'Non toccare le provette, per favore!',
      "Se hai un dubbio premi START e apri la Guida: il Professore ci ha scritto tutto, pure come capire i Pokémon più forti."],
  },
  'rocca_npc2': {
    sprite: 'NPC 03', nome: 'Romolo', direzione: 'ovest', movimento: 'fisso',
    dialogo: ["Maschio delle Faete, Monte Cavo… i due giganti. Da ragazzo ci salivo a piedi. Mo' ce mando il Pokémon."],
  },
  // Gate GdF davanti alla Grotta del Vulcano (Atto 6, STORIA_COMPLETA): sparisce
  // Sess. 1 ott 2026: la condizione sull'oggetto Tiled puntava a 'gdf_sconfitto',
  // un flag MAI impostato da nessuna parte (residuo della vecchia narrativa
  // pre-riscrittura dell'8 settembre) — il gate restava bloccato per sempre.
  // Corretto in 'pietra_zaffiro_ottenuta' (Atto 7 di STORIA_COMPLETA.md: si
  // sblocca quando ottieni la Pietra Zaffiro da Giovanni al Rifugio di
  // Marino — NON quando sconfiggi il grunt qui, che resta liberamente
  // battibile ma non apre nulla da solo, vedi "Prima visita" in quel file).
  'gdf_gate_grotta_vulcano': {
    sprite: 'GdF_grunt_donna', nome: 'Recluta GdF', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Fermo lì. I piani interni restano sigillati finché il Comandante non viene fermato per davvero.'],
  },
  // Infiltrato dentro la Grotta del Vulcano (grotta_vulcano_1f.tmj, sess. 7
  // set 2026): travestito da grunt GdF per non farsi scoprire (stesso sprite
  // dei nemici). Primo dialogo: solo la battuta di presentazione. Da lì in
  // poi, ogni volta che gli riparli, cura la squadra come un Centro Pokémon
  // improvvisato — vedi curaSquadraGrottaVulcano() in js/app.js.
  'gdf_infiltrato_grotta_vulcano': {
    sprite: 'GdF_grunt_uomo', nome: 'Recluta GdF', direzione: 'sud', movimento: 'fisso',
    azione: 'curaSquadraGrottaVulcano',
  },
  // Scienziato tenuto prigioniero dal GdF (3° piano, sess. 8 set 2026):
  // SEMPRE visibile fin dall'inizio (è lì, prigioniero, si vede — richiesta
  // esplicita di Luca), ma prima della sconfitta del boss non gli si può
  // parlare per davvero (azione condizionale, vedi parlaScienziatoGrottaVulcano
  // in js/app.js). Il vero "grazie, ecco la Pietra Rubino" parte da solo
  // appena il boss cade (CUTSCENE['grotta_vulcano_boss_dopo']) — l'azione
  // qui è solo per chi prova a parlargli PRIMA di allora, o dopo che se n'è
  // già andato (caso limite, comunque gestito).
  'gdf_scienziato_grotta_vulcano': {
    sprite: 'trainer_SUPERNERD', nome: 'Professor Anselmi', direzione: 'sud', movimento: 'fisso',
    azione: 'parlaScienziatoGrottaVulcano',
  },
  // Direttore Lucio del Bunkerino: SCOLLEGATO il 30 ott 2026 (richiesta
  // esplicita di Luca: "5 incontri in fila e poi sfidi Mewtwo, da togliere").
  // azione:'interagisciBunkerino' richiamava js/app.js interagisciBunkerino(),
  // un gauntlet LEGACY pre-Tiled (4 guardie ALLENATORI + boss + un Mewtwo
  // catturabile "a parte", completamente separato dal vero scontro finale a
  // scripted/cutscene di bunkerino_3f.tmj con la rivelazione di Mew) rimasto
  // vivo per errore dopo la migrazione — bastava parlargli UNA volta per
  // scatenare tutta la catena in sequenza. interagisciBunkerino()/
  // avviaGauntletBunkerino()/triggeraMewtwo() restano in js/app.js (dead
  // code, non richiamate da nessun'altra parte) ma non più raggiungibili.
  // Ora è un NPC normale: dialogo di avvertimento, nessuna lotta scriptata —
  // i veri trainer del piano (ora tutti a vista) e Mewtwo al 3F restano
  // raggiungibili esplorando normalmente.
  'npc_bunkerino_direttore': {
    sprite: 'trainer_SUPERNERD', nome: 'Direttore Lucio', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Sei valido, vai avanti. Ma attento: non è quello che sembra.',
      'Io non ho potuto oppormi...',
    ],
  },
  // ── Scena finale Bunkerino 3F (richiesta esplicita di Luca, 12 ott 2026):
  // Tom e Maso NON si lottano qui (già battuti altrove, Osservatorio/
  // Percorso Monte Po 3) — compaiono solo per essere rimproverati da
  // Mewtwo, poi si fanno da parte. Tipo "npc" apposta: niente combattimento
  // possibile premendo [A] su di loro, prima o dopo la cutscene. Stesso
  // sprite "clone" già usato per entrambi altrove (trainer_RIVAL).
  'capo_cotral_tom_cameo': {
    sprite: 'trainer_RIVAL', nome: 'Tom', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Tom è troppo scosso per parlare con te ora.'],
  },
  'capo_cotral_maso_cameo': {
    sprite: 'trainer_RIVAL', nome: 'Maso', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Maso evita il tuo sguardo.'],
  },
  // Mewtwo PRIMA della rivelazione: travestito da semplice Addetto CoTrAL
  // (tipo "npc", non "trainer" — niente lotta possibile interagendo a
  // caso; la lotta vera parte SOLO dal passo 'battaglia' della cutscene,
  // che pesca direttamente da DATI_TRAINER['mewtwo_bunkerino_finale']
  // indipendentemente da questo). Sprite/nome/direzione iniziali: cambiano
  // dal vivo coi passi 'cambia_sprite'/'guarda' della cutscene.
  'mewtwo_bunkerino_finale_npc': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'nord', movimento: 'fisso',
    dialogo: ['...'],
  },
  // Mew: invisibile finché non scatta la cutscene (condizione sull'oggetto
  // Tiled), poi rivelato con 'rigenera_npc' + 'cambia_sprite'. Non è
  // catturabile/combattibile qui: Mew si incontra per davvero solo dopo,
  // a Villa Aldobrandini (vedi CLAUDE.md) — qui è solo un attore scriptato,
  // "tipo" apposta npc e non leggendario per evitare che resti un wild
  // encounter interagibile a fine scena.
  'mew_bunkerino_finale': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Mew', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['...'],
  },

  // I 10 Grunt CoTrAL di scenografia intorno alla stanza finale del
  // Bunkerino 3F (richiesta esplicita di Luca, 12 ott 2026): SOLO
  // scenografia, non si lottano — rendono piena/minacciosa la stanza
  // durante il rimprovero e lo scontro, fermi sull'attenti.
  'bunkerino_3f_guardia_1': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud', movimento: 'fisso', dialogo: ['L\'addetto resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_2': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'sud', movimento: 'fisso', dialogo: ['L\'addetta resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_3': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud', movimento: 'fisso', dialogo: ['L\'addetto resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_4': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'sud', movimento: 'fisso', dialogo: ['L\'addetta resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_5': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'est', movimento: 'fisso', dialogo: ['L\'addetto resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_6': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'est', movimento: 'fisso', dialogo: ['L\'addetta resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_7': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'est', movimento: 'fisso', dialogo: ['L\'addetto resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_8': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'ovest', movimento: 'fisso', dialogo: ['L\'addetta resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_9': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'ovest', movimento: 'fisso', dialogo: ['L\'addetto resta immobile, sull\'attenti.'] },
  'bunkerino_3f_guardia_10': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'ovest', movimento: 'fisso', dialogo: ['L\'addetta resta immobile, sull\'attenti.'] },

  // Grunt CoTrAL infiltrato al 0F (richiesta esplicita di Luca, 12 ott 2026):
  // NON si lotta — è una "talpa" che aiuta il giocatore spiegando che ogni
  // stanza/piano del Bunkerino ha le sue regole (indovinelli al 1F, guardie
  // sparse, ecc.), senza svelare troppo.
  'cotral_bunkerino_infiltrato': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Psst. Non dirlo a nessuno, ma non sono tutti come credi, qui dentro.',
      'Ogni stanza del Bunkerino ha le sue regole. Al piano di sopra, per esempio, certe porte si aprono solo rispondendo bene a una domanda.',
      'Occhi aperti. E buona fortuna.',
    ],
  },
  // Lorenzo (prima "Giovanni", rinominato su richiesta esplicita di Luca,
  // 13 ott 2026 — ha ora un suo sprite dedicato, "Lorenzo") è FISICAMENTE
  // già nella stanza fin dall'inizio (come lo scienziato) — non compare
  // dal nulla dopo la lotta con Ginevra, ci sta già, fermo, in disparte
  // (richiesta esplicita di Luca: "non è che deve comparire, deve stare
  // già lì"). Cammina verso il giocatore solo dopo che Ginevra è stata
  // sconfitta — vedi _arrivoGiovanniGrottaVulcano in js/map.js (nome
  // interno della funzione invariato), che lo pesca da npcStato per id,
  // esattamente come qualunque altro NPC già piazzato su Tiled.
  'gdf_grotta_vulcano_giovanni': {
    sprite: 'Lorenzo', nome: 'Lorenzo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Lorenzo non sembra ancora essersi accorto di te.'],
  },
  // Gate palestra Rocca di Papa: sparisce quando stato.flags.baso_tornato è
  // vero (sessione 8 agosto, cutscene "Baso è via").
  // Palestra di Albano chiusa finché il GdF tiene la Villa del Papa (2 gen 2027): sparisce
  // col flag albano_palestra_aperta (vittoria su Fernando alla Villa, js/map.js).
  'gate_palestra_albano': {
    sprite: 'trainer_BLACKBELT', nome: 'Allievo di Giorgia', direzione: 'sud', movimento: 'fisso',
    dialoghiCondizionali: [
      { condizione: 'tuscolo_fernando_sconfitto', dialogo: ['Il GdF si è chiuso dentro la Villa del Papa, a Castel Gandolfo. Finché stanno là, Giorgia non lascia le mura.', 'Se qualcuno li manda via, lei torna subito. Io non posso muovermi: reggo la porta.'] },
    ],
    dialogo: [
      'Palestra chiusa. Il GdF sta davanti alla Villa del Papa, a Castel Gandolfo, e Giorgia ci ha messi tutti di guardia alle mura.',
      'Quei tizi cercano qualcosa al Tuscolo, sopra Frascati. Se scopri che cosa, forse riusciamo a mandarli via.',
    ],
  },
  'cordone_museo': {
    sprite: 'Cordone_rosso', nome: 'Cartello', direzione: 'sud', movimento: 'fisso',
    dialogo: ['MUSEO CHIUSO PER INVENTARIO. Due navi: contate. Ora contiamo i chiodi.'],
  },
  'gate_palestra_baso': {
    sprite: 'NPC 17', nome: 'Celso', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Baso non c\'è, non vedi che sta succedendo?'],
  },
  // Gate davanti a casa di Gianluca (operatore funivia, rapito dal CoTrAL):
  // stessa condizione, stesso momento in cui sparisce il gate della palestra.
  'gate_gianluca_casa': {
    sprite: 'NPC 08', nome: 'Fiorella', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Qui non c\'è più nessuno per far funzionare questo aggeggio.'],
  },
  // Gianluca, liberato: appare SOLO quando stato.flags.baso_tornato è vero
  // (stessa condizione del gate). Primo dialogo una tantum, poi ripetibile
  // con scelta Sì/No per salire a Monte Cavo (interagisciGianluca, app.js).
  'gianluca_liberato': {
    sprite: 'Gianluca Funivia', nome: 'Gianluca', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciGianluca',
  },

  // Casa di Policarpo, in fondo alla Zona Safari (2 gen 2027): Pidgeot sta davanti alla porta col
  // fumetto delle ali finché non hai la MN Volo. Policarpo è in dati/trainer.js: si vince battendolo.
  'pidgeot_policarpo': {
    pokemon: 'pidgeot', nome: 'Pidgeot', direzione: 'sud', movimento: 'fisso', dona: 'mn-volo',
    dialogo: ['Pidgeot apre un\'ala, controlla il vento e la richiude. Poi guarda la porta: il suo allenatore è dentro.'],
  },
  'casa_volo_pidgey': {
    pokemon: 'pidgey', nome: 'Pidgey', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Pidgey si aggrappa al trespolo e sbatte le ali. Non si stacca di un centimetro, ma ci crede moltissimo.'],
  },
  'casa_volo_hoothoot': {
    pokemon: 'hoothoot', nome: 'Hoothoot', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Hoothoot dorme su una zampa sola. Apre un occhio, ti giudica, lo richiude.'],
  },

  // Nonna Assunta: dona la MN Surf dopo la vittoria sulla palestra di Monte
  // Porzio E dopo aver battuto suo nipote (trainerRichiesto, vedi
  // DONATORI_MN in data.js, id 'mn-surf'). Sess. 2 ott 2026: spostata
  // dentro casa_sul_lago (prima era all'aperto al Lago di Albano).
  'mn-surf': {
    sprite: 'NPC 11', nome: 'Nonna Assunta', direzione: 'sud', movimento: 'fisso',
    dialogo: [],
    azione: 'interagisciDonatoreSurf', dona: 'mn-surf',
  },

  /* ── Lago di Albano — spiaggia ── */
  'lago_albano_npc1': {
    sprite: 'Nuotatore_spiaggia_fuori_acqua', nome: 'Dante', direzione: 'sud', movimento: 'random',
    dialogo: ["D'estate qui è pieno de gente. La domenica non trovi manco un asciugamano libero!"],
  },
  // Vive in una casa sul lago (l'utente costruirà l'interno più avanti).
  'lago_albano_npc2': {
    sprite: 'NPC 14', nome: 'Pierina', direzione: 'ovest', movimento: 'fisso',
    dialogo: ["Abito qui sul lago da sempre, in quella casetta. La sera, quando è tutto calmo, senti dei rumori strani venì dall'acqua…"],
  },

  // Il Marchese (richiesta di Luca, 1 gen 2027): ti dà il benvenuto la prima
  // volta che esci di casa (cutscene 'benvenuto_marchese').
  'pallet_oldman': {
    sprite: 'Marchese', nome: 'Marchese',
    direzione: 'sud',
    movimento: 'random',
    dialogo: [
      'Allora, ti stai divertendo? Questo gioco l\'ho voluto proprio per quello.',
      'Se hai un dubbio consulta la Guida: START, poi Guida. C\'è scritto tutto.',
      'E quando torni da \'ste parti portami un fiasco di vino buono, mi raccomando!',
    ],
  },

  'pallet_girl': {
    sprite: 'NPC 04', nome: 'Italia',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: ['L\'hai preso il Pokémon, sì? Tienitelo stretto, che in Borgata sparisce pure l\'ombra.',
      "E controlla la Guida, nel menu START: lì te dice come se cattura e chi è forte contro chi."],
  },

  'pallet_man': {
    sprite: 'NPC 18', nome: 'Alcide',
    direzione: 'ovest',
    movimento: 'fisso',
    dialogo: ['Quella è la casa del nipote del Professore. Dicono che non sia proprio in regola: io fossi in te non entrerei.'],
  },

  // Gate a nord di Borgata Tuscolana (sess. 29 set 2026, richiesta esplicita
  // di Luca): 5 NPC in fila nel varco tra i due edifici, sotto il cartello
  // "Percorso 1 - Frascati" — impediscono di lasciare la città prima di aver
  // scelto lo starter dal Professore. Spariscono da soli (gate:true,
  // condizione:starterScelto) appena lo scegli.
  'gate_borgata_nord_1': { sprite: 'NPC 28', nome: 'Palmira', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Aspetta! Non puoi andartene senza un Pokémon al tuo fianco.', 'Vai prima dal Professor Castagno, nel laboratorio qui in paese.'] },
  'gate_borgata_nord_2': { sprite: 'NPC 03', nome: 'Ezio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['I Castelli sono pericolosi per chi viaggia da solo, senza un Pokémon!'] },
  'gate_borgata_nord_3': { sprite: 'NPC 22', nome: 'Iole', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il laboratorio è qui in paese: il Professore ti aspetta.'] },
  'gate_borgata_nord_4': { sprite: 'NPC 17', nome: 'Oreste', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Torna indietro: prima lo starter, poi il viaggio!'] },
  'gate_borgata_nord_5': { sprite: 'NPC 26', nome: 'Zaira', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Nessuno passa di qui senza un Pokémon al fianco.'] },

  'prof_castagno': {
    sprite: 'Nuovo_professor_oak', nome: 'Prof. Castagno',   // sprite dedicato (prima era uno swap sul vecchio "npc Rivale")
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [],
    azione: 'interagisciLaboratorio',
  },

  // DUE rivali nel laboratorio (sess. 22 set 2026): destra = uomo/Green,
  // starter DEBOLE contro il tuo → sfidarlo imposta la modalità FACILE.
  // Sinistra = donna/Blue, starter FORTE contro il tuo → modalità DIFFICILE.
  // dialogo:[] perché tutto il testo lo gestisce l'azione (spiegazione +
  // doppia conferma Sì/No + lotta), non un semplice saluto fisso. Il campo
  // "nome" qui sotto non è mai mostrato a schermo (l'azione usa sempre
  // stato.duoRivali[chi].nome, cioè RIVALE_NOME/RIVALE_NOME_FORTE in
  // js/data.js) — lasciato comunque coerente per chi legge il file.
  'rivale_debole': {
    sprite: 'RIVALE_1', nome: 'Green',   // il rivale debole (Green) è Brendan
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [],
    azione: 'interagisciRivaleDebole',
  },

  'rivale_forte': {
    sprite: 'Rivale_2', nome: 'Blue',   // il rivale forte (Blue) è May
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [],
    azione: 'interagisciRivaleForte',
  },

  // Niente "dialogo" qui: interagisciCentroTiled() mostra già il suo saluto
  // completo (benvenuto + cura). Con dialogo+azione insieme, _interagisci
  // li metteva in sequenza mostrando il benvenuto DUE VOLTE (segnalato da
  // Luca, 1 ott 2026).
  'npc_joy': {
    sprite: 'npc joy', nome: 'Coco',
    direzione: 'sud',
    movimento: 'fisso',
    azione: 'interagisciCentroTiled',
  },

  /* ── Mercante degli Scambi (Centri Pokémon da Marino in poi): id generico,
     riusabile identico in ogni Centro, gestisce da solo il proprio dialogo. ── */
  'mercante_scambi': {
    sprite: 'NPC 07', nome: 'Mercante degli Scambi', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciMercanteScambi',
  },

  /* ── Stampino Centro Pokémon (tutte le città, sess. 1 ott 2026): id
     condivisi per gli elementi sempre identici dello stampino. ── */
  'npc_cantiere_scale_pokecenter': {
    sprite: 'NPC 15', nome: 'Operaio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il piano di sopra è ancora in ristrutturazione, torna più avanti!'],
  },
  'pokecenter cliente 1': {
    sprite: 'NPC 26', nome: 'Visitatrice', direzione: 'sud', movimento: 'random',
    dialogo: ['Sto aspettando che curino il mio Pokémon.',
      "Intanto leggo la Guida, nel menu START: spiega come capire quali Pokémon sono più forti. Si chiama Potenza, o BST."],
  },
  'pokecenter cliente 2': {
    sprite: 'NPC 03', nome: 'Visitatore', direzione: 'sud', movimento: 'random',
    dialogo: ['Qui al Centro Pokémon ci si riposa sempre bene.',
      'Lo sai che puoi "Dormi fino alle..." dal PC o dall\'infermiera? Scegli tu l\'ora con le freccette, come un orologio vero — comodo per saltare dritti alla notte!'],
  },
  'pokecenter cliente 3': {
    sprite: 'NPC 04', nome: 'Visitatrice', direzione: 'sud', movimento: 'random',
    dialogo: ['Di passaggio anche tu? Buon viaggio per i Castelli!',
      "Il mio Pokémon non evolveva mai... poi ho letto la Guida nel menu START: gli serviva una pietra!"],
  },

  /* ── Frascati Sud ── */
  'fra_sud_npc1': {
    sprite: 'NPC 06', nome: 'Anselmo', direzione: 'sud', movimento: 'random',
    dialogo: ['{Benvenuto|Benvenuta} a Frascati! Qui se cerchi le vigne sei nel posto giusto.'],
  },
  'fra_sud_npc2': {
    sprite: 'NPC 28', nome: 'Nerina', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['L\'ospedale è laggiù. Ma per i Pokémon meglio il Centro!'],
  },
  'fra_sud_npc3': {
    sprite: 'NPC 03', nome: 'Ampelio', direzione: 'est', movimento: 'random',
    dialogo: ['Dicono che in cima alla collina, alla Villa, ci sia qualcosa di speciale...',
              'Ma i cancelli sono sempre chiusi.'],
  },
  'fra_sud_npc4': {
    sprite: 'NPC 04', nome: 'Marta', direzione: 'sud', movimento: 'fisso',
    dialogo: ['La palestra di Frascati è del tipo Erba. Donnie non perdona!'],
  },

  /* ── Frascati Centro ── */
  'fra_centro_npc1': {
    sprite: 'NPC 05', nome: 'Libero', direzione: 'sud', movimento: 'fisso',
    dialogo: ['La fontana di Piazza San Rocco è bellissima, vero?'],
  },
  'fra_centro_npc2': {
    sprite: 'NPC 28', nome: 'Argia', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Un buon allenatore passa sempre dal Market prima di un viaggio.'],
  },
  // Davanti alla bottega col tetto verde. dona = fumetto sopra la testa quando la MN è pronta (js/map.js).
  'fra_centro_npc3': {
    sprite: 'Fra_Potatore', nome: 'Fra\' Potatore', direzione: 'sud', movimento: 'fisso',
    dialogo: [],
    azione: 'donaTaglioFrascati', dona: 'mn-taglio',
  },
  'fra_centro_npc4': {
    sprite: 'NPC 21', nome: 'Attilio', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Hai già visitato la Villa Aldobrandini? Si dice apra solo ai Campioni...'],
  },

  /* ── Frascati Est (verso Villa Torlonia e il Percorso 2) ── */
  'fra_est_npc1': {
    sprite: 'NPC 30', nome: 'Diomira', direzione: 'sud', movimento: 'random',
    dialogo: ['Villa Torlonia è qui vicino: è lì che si trova la Palestra di Frascati!'],
  },
  'fra_est_npc2': {
    sprite: 'NPC 18', nome: 'Ilario', direzione: 'nord', movimento: 'fisso',
    dialogo: ['A est si va verso Grottaferrata. Ma prima conviene battere Donnie.'],
  },
  'fra_est_npc3': {
    sprite: 'NPC 04', nome: 'Bruna', direzione: 'est', movimento: 'fisso',
    dialogo: ['I Pokémon Erba sono forti contro Acqua e Terra, ma occhio al Fuoco!'],
  },
  'fra_est_npc4': {
    sprite: 'NPC 03', nome: 'Primo', direzione: 'ovest', movimento: 'random',
    dialogo: ['Riposati al Centro Pokémon prima di sfidare la Palestra.'],
  },

  /* ── Frascati Nord (verso i Boschi del Tuscolo) ── */
  'fra_nord_npc1': {
    sprite: 'NPC 08', nome: 'Adalgisa', direzione: 'sud', movimento: 'fisso',
    dialogo: ['I Boschi del Tuscolo, a nord, sono pieni di Pokémon. Vacci preparato!'],
  },
  'fra_nord_npc2': {
    sprite: 'NPC 10', nome: 'Ottone', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Dicono che tra le rovine antiche si nasconda un Pokémon misterioso...'],
  },
  'fra_nord_npc3': {
    sprite: 'NPC 19', nome: 'Everardo', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Questa è la parte alta di Frascati. Che aria fresca!'],
  },
  'fra_nord_npc4': {
    sprite: 'NPC 12', nome: 'Serafino', direzione: 'est', movimento: 'fisso',
    dialogo: ['Un Antidoto fa sempre comodo nei boschi: i Pokémon velenosi non mancano.'],
  },

  /* ── Frascati Ovest (Piazza San Rocco) ── */
  'fra_ovest_npc1': {
    sprite: 'NPC 11', nome: 'Elvira', direzione: 'est', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} in Piazza San Rocco, il cuore storico di Frascati.'],
  },
  'fra_ovest_npc2': {
    sprite: 'NPC 10', nome: 'Amleto', direzione: 'nord', movimento: 'random',
    dialogo: ['Quella fontana è bellissima... ma a volte sembra quasi viva.'],
  },
  'fra_ovest_npc3': {
    sprite: 'NPC 26', nome: 'Corinna', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Mio nonno racconta storie strane su questa piazza. Leggende, dice lui.'],
  },
  'fra_ovest_npc4': {
    sprite: 'NPC 12', nome: 'Baldovino', direzione: 'sud', movimento: 'random',
    dialogo: ['Un buon allenatore conosce i tipi dei Pokémon a memoria!'],
  },

  /* ── Tuscolo Ingresso (verso i Boschi del Tuscolo) ── */
  'tusc_ing_npc1': {
    sprite: 'NPC 28', nome: 'Fosca', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Oltre questi alberi iniziano i Boschi del Tuscolo. Tieni gli occhi aperti!'],
  },
  'tusc_ing_npc2': {
    sprite: 'NPC 13', nome: 'Egidio', direzione: 'nord', movimento: 'random',
    dialogo: ['Gli allenatori qui ti sfidano appena ti vedono: non passano oltre!'],
  },
  'tusc_ing_npc3': {
    sprite: 'NPC 22', nome: 'Clorinda', direzione: 'est', movimento: 'fisso',
    dialogo: ['Dicono che tra le antiche rovine del Tuscolo si nasconda qualcosa di raro...'],
  },
  'tusc_ing_npc4': {
    sprite: 'NPC 15', nome: 'Fabrizio', direzione: 'ovest', movimento: 'fisso',  // NPC 30 non esiste: uso NPC 26
    dialogo: ['Con la MN Taglio puoi farti strada tra gli alberi. L\'hai presa a Frascati?'],
  },

  /* ── Venditore del Poké Market di Frascati ── */
  'pokemon market venditore': {
    sprite: 'NPC 21', nome: 'Commesso', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market! Cosa ti serve?'],
    azione: 'apriMarketFrascati',
  },

  /* ── Venditore del Poké Market dentro l'Entrata della Lega Pokémon
     (ex IndigoPlateau_PokemonCenter_1F, estratta da FireRed il 5 ott 2026). ── */
  'pokemon market venditore lega': {
    sprite: 'NPC 21', nome: 'Commesso', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta}! Qui trovi solo l\'occorrente per l\'ultima sfida: la Lega Pokémon.'],
    azione: 'apriMarketLega',
  },

  /* ── NPC random dell'Entrata della Lega: parlano dei Superquattro e delle
     loro squadre estratte a sorte (sistema a pool, vedi data.js/battle.js) —
     nessuno sa mai in anticipo chi affronterà davvero. ── */
  'npc_lega_entrata_superquattro_3': {
    sprite: 'trainer_COOLTRAINER_M', nome: 'Allenatore', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Il Superquattro non ha una squadra fissa: ogni sfida pescano 6 Pokémon da un pool più ampio. Non puoi prepararti del tutto!'],
  },
  'npc_lega_entrata_superquattro_4': {
    sprite: 'trainer_COOLTRAINER_F', nome: 'Allenatrice', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho sentito che ognuno dei Superquattro ha un "Core": il Pokémon più forte del suo pool, esce sempre per ultimo.'],
  },
  'npc_lega_entrata_superquattro_5': {
    sprite: 'trainer_BLACKBELT', nome: 'Lottatore', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Io punto tutto sui tipi: Lotta, Roccia, Buio e Terra per il primo. Ma la squadra cambia ogni volta, quindi occhio.'],
  },
  'npc_lega_entrata_superquattro_6': {
    sprite: 'NPC 18', nome: 'Visitatore', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il Campione è l\'unico che non cambia mai: è il tuo rivale di sempre, quello che hai scelto al laboratorio. Buona fortuna, ne avrai bisogno.'],
  },
  'npc_lega_entrata_superquattro_7': {
    sprite: 'trainer_GENTLEMAN', nome: 'Allenatore', direzione: 'est', movimento: 'fisso',
    dialogo: ['Niente leggendari nei pool del Superquattro, almeno quello è garantito.'],
  },
  'npc_lega_entrata_superquattro_8': {
    sprite: 'NPC 28', nome: 'Allenatrice', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Cura bene la squadra prima di entrare: una volta dentro la Lega non si torna indietro facilmente.'],
  },

  /* ── Venditori del Grande Magazzino (ex CeladonCity_DepartmentStore,
     estratto da FireRed il 5 ott 2026) — un negozio per piano (2F-5F,
     il 5F ne ha due). ── */
  'pokemon market venditore dept 2f': {
    sprite: 'NPC 21', nome: 'Commesso', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al 2° piano! Qui trovi Poké Ball di ogni tipo.'],
    azione: 'apriMarketDept2f',
  },
  'pokemon market venditore dept 3f': {
    sprite: 'NPC 30', nome: 'Commessa', direzione: 'sud', movimento: 'fisso',
    dialogo: ['3° piano: oggetti curativi e accessori per l\'allenamento.'],
    azione: 'apriMarketDept3f',
  },
  'pokemon market venditore dept 4f': {
    sprite: 'NPC 21', nome: 'Commesso', direzione: 'sud', movimento: 'fisso',
    dialogo: ['4° piano: MT ed evolutivi, se li trovi li porti a casa.'],
    azione: 'apriMarketDept4f',
  },
  'pokemon market venditore dept 5f': {
    sprite: 'NPC 04', nome: 'Commessa', direzione: 'sud', movimento: 'fisso',
    dialogo: ['5° piano, reparto oggetti rari!'],
    azione: 'apriMarketDept5f',
  },
  'pokemon market venditore dept 5f b': {
    sprite: 'NPC 06', nome: 'Commesso', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Io vendo le chicche più particolari del magazzino.'],
    azione: 'apriMarketDept5fB',
  },

  /* ── NPC random del Grande Magazzino: chiacchiere da centro commerciale,
     ogni piano il suo. ── */
  'npc_dept_random_1': {
    sprite: 'NPC 18', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Questo negozio ha di tutto, potrei passarci la giornata!'],
  },
  'npc_dept_random_2': {
    sprite: 'NPC 15', nome: 'Inserviente', direzione: 'sud', movimento: 'random',
    dialogo: ['{Benvenuto|Benvenuta} al Grande Magazzino! Sei al piano terra.'],
  },
  'npc_dept_random_3': {
    sprite: 'NPC 19', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Le Poké Ball qui costano un po\' care, ma valgono il prezzo.'],
  },
  'npc_dept_random_4': {
    sprite: 'NPC 10', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Dopo lo shopping vado dritto alla Zona Safari, qui vicino.'],
  },
  'npc_dept_random_5': {
    sprite: 'NPC 13', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Sto cercando un regalo per il mio Pokémon preferito.'],
  },
  'npc_dept_random_6': {
    sprite: 'NPC 25', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Le MT qui sopra sono utilissime per completare la squadra.'],
  },
  'npc_dept_random_7': {
    sprite: 'NPC 11', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Certe pietre evolutive si trovano solo qui, lo sapevi?'],
  },
  'npc_dept_random_8': {
    sprite: 'NPC 12', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Ho comprato le Safari Ball proprio qui, per andare nella Zona Safari.'],
  },
  'npc_dept_random_9': {
    sprite: 'NPC 14', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Che vista dall\'ultimo piano, si vede tutta la città!'],
  },

  /* ── NPC random del Condominio (ex CeladonCity_Condominiums, estratto da
     FireRed il 5 ott 2026): chiacchiere da palazzo residenziale, uno per
     piano come richiesto, nessun venditore/trainer qui. ── */
  'npc_condominio_random_1': {
    sprite: 'NPC 18', nome: 'Inquilino', direzione: 'sud', movimento: 'random',
    dialogo: ['Questo condominio è tranquillo, mi piace abitarci.'],
  },
  'npc_condominio_random_2': {
    sprite: 'NPC 08', nome: 'Inquilina', direzione: 'sud', movimento: 'random',
    dialogo: ['Il mio Pokémon adora passeggiare per i corridoi.'],
  },
  'npc_condominio_random_3': {
    sprite: 'NPC 10', nome: 'Vicino', direzione: 'sud', movimento: 'random',
    dialogo: ['Al piano sopra abita un allenatore piuttosto famoso, dicono.'],
  },
  'npc_condominio_random_4': {
    sprite: 'NPC 11', nome: 'Vicina', direzione: 'sud', movimento: 'random',
    dialogo: ['Le scale sono tante, ma la vista dal tetto vale la salita.'],
  },
  'npc_condominio_random_5': {
    sprite: 'NPC 17', nome: 'Inquilino', direzione: 'sud', movimento: 'random',
    dialogo: ['Ho appena traslocato qui, ancora mi perdo tra i piani.'],
  },
  'npc_condominio_random_6': {
    sprite: 'NPC 11', nome: 'Inquilina', direzione: 'sud', movimento: 'random',
    dialogo: ['Qui si sta benissimo, peccato per le scale senza ascensore.'],
  },
  'npc_condominio_random_7': {
    sprite: 'NPC 12', nome: 'Vicino', direzione: 'sud', movimento: 'random',
    dialogo: ['Mio nonno abita a questo piano da una vita.'],
  },
  'npc_condominio_random_8': {
    sprite: 'NPC 14', nome: 'Vicina', direzione: 'sud', movimento: 'random',
    dialogo: ['Certe sere si sentono rumori strani dal tetto...'],
  },
  'npc_condominio_random_9': {
    sprite: 'NPC 15', nome: 'Inquilino', direzione: 'sud', movimento: 'random',
    dialogo: ['Sto innaffiando le piante sul balcone, torna più tardi se vuoi parlare.'],
  },
  'npc_condominio_random_10': {
    sprite: 'NPC 14', nome: 'Inquilina', direzione: 'sud', movimento: 'random',
    dialogo: ['Ho sentito dire che in cima al palazzo c\'è una stanza segreta.'],
  },
  'npc_condominio_random_11': {
    sprite: 'NPC 19', nome: 'Vicino', direzione: 'sud', movimento: 'random',
    dialogo: ['Siamo arrivati in cima! Che vista magnifica da qui.'],
  },
  'npc_condominio_random_12': {
    sprite: 'NPC 16', nome: 'Vicina', direzione: 'sud', movimento: 'random',
    dialogo: ['Questa stanzetta sul tetto è il mio posto preferito di tutto il palazzo.'],
  },

  /* ── Nonna del Centro Allevamento di Nemi (ex Route117_PokemonDayCare di
     Smeraldo, 5 ott 2026): solo mappa+dialogo placeholder, la meccanica di
     allevamento/uova non esiste ancora nel motore. ── */
  // Pensione Pokémon di Nemi (F9.3, cablata davvero il 6 ott 2026): prima
  // questo NPC aveva solo un dialogo placeholder, la logica vera esisteva
  // già in js/app.js (interagisciPensione) ma era attaccata a un NPC
  // "pensione_nemi" mai piazzato su nessuna mappa — quindi non funzionava.
  'npc_nemi_daycare_nonna': {
    // Sprite 'npc joy' tolto (19 ott 2026, richiesta Luca): riservato
    // SOLO all'infermiera dei Centri Pokémon, non va condiviso con altri NPC.
    sprite: 'NPC 11', nome: 'Nonna dell\'Asilo', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciPensione',
  },

  /* -- NPC delle case Genzano/Albano estratte da FireRed (sess. 5 ott
     2026, batch_case2.py): un abitante per casa, chiacchiere locali. -- */
  'npc_genzano_casa7_1_1': {
    sprite: 'NPC 10', nome: 'Amedeo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Prima di cambiare squadra a ogni sconfitta, prova a cambiare idea. Costa meno.'],
  },
  'npc_genzano_casa7_1_2': {
    sprite: 'NPC 03', nome: 'Dino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Da grande voglio fare il Capopalestra! Tipo Fuoco, come Camilla. Mamma ha già nascosto i fiammiferi.'],
  },
  'npc_genzano_casa8_1_1': {
    sprite: 'NPC 04', nome: 'Rosina', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il gatto e il Vulpix si contendono lo stesso cuscino. Per ora vince il cuscino.'],
  },
  // Spunto "da smarrimento" (3 nov 2026, richiesta esplicita di Luca):
  // Monte Porzio, vicino alla palestra — dove andare dopo Biretta.
  'npc_hint_monteporzio1': {
    nome: 'Ricercatrice', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'A Castel Gandolfo c\'è un gruppo che insegna a spaccare le rocce. Cercano gente forte: facci un salto.',
      'Cerchi il Museo delle Navi? È sopra il Lago di Nemi.',
      'Dicono pure che nel deserto qui intorno ci sia qualcosa di raro... ma sai come sono le leggende metropolitane.',
    ],
  },
  // Duplicati del precedente (richiesta 3 nov 2026), spalmati sul percorso
  // che porta a Monte Porzio: riusano due orfani già presenti e liberi su
  // percorso_montepo_2.tmj.
  'npc_percorso_montepo_2_1': {
    nome: 'Passante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho visto il Museo delle Navi, sopra il Lago di Nemi. Due navi grandi come palazzi, per una gita in barca di Caligola!', 'E tu, quando la tua squadra sarà cresciuta, passa da Castel Gandolfo: lì insegnano a spaccare le rocce.'],
  },
  'npc_percorso_montepo_2_3': { sprite: 'NPC 28',
    nome: 'Passante', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Qui intorno al deserto girano voci su qualcosa di raro... chissà se è vero o solo una leggenda.'],
  },
  // Spunto "da smarrimento": dice dove trovare chi dona la MN Volo (Policarpo, 'npc_safarizone_secrethouse_1' in dati/trainer.js).
  'albano_npc2': {
    nome: 'Passante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ti piacerebbe volare? Cerca Policarpo: ha la casa con le ali sull\'insegna, in fondo in fondo alla Zona Safari.'],
  },
  // Duplicato del precedente (richiesta 3 nov 2026): stesso indizio detto
  // da un secondo NPC già dentro la Zona Safari, riusa l'orfano libero
  // 'npc_safarizone_center_1' su safarizone_center.tmj.
  'npc_safarizone_center_1': { sprite: 'trainer_POKEMONRANGER_M',
    nome: 'Guardiano', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Qui dentro c\'è chi dà il permesso di Volo. Ma lo dà solo agli Allenatori che se lo meritano.'],
  },
  'npc_albano_casadoppia_luxury_1_1': {
    sprite: 'NPC 22', nome: 'Samanta', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il Fan Club dei Pokémon mi ha rifiutata. Dicono che parlo troppo del mio Clefairy. Ti ho parlato del mio Clefairy?'],
  },
  'npc_albano_casadoppia_luxury_1_2': {
    sprite: 'NPC 02', nome: 'Marietto', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il mio gatto non va d\'accordo con i Pokémon di casa. Che muso!'],
  },
  'npc_albano_casadoppia_luxury_1_3': {
    sprite: 'trainer_GENTLEMAN', nome: 'Il Barone', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Un tempo ero un allenatore temuto. Oggi mi temono solo i camerieri.'],
  },
  'npc_albano_casadoppia_luxury_1_4': {
    sprite: 'NPC 11', nome: 'Signora Pina', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Questa casa l\'ho fatta costruire io. Bella, eh? Le fondamenta sono romane: gratis.'],
  },
  'npc_albano_casadoppia_luxury_1_5': {
    sprite: 'trainer_ROCKER', nome: 'Er Metallaro', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Provo con la band in cantina. I vicini hanno mandato un Loudred a lamentarsi. L\'abbiamo preso come cantante.'],
  },
  'npc_albano_casadoppia_luxury_1_6': {
    sprite: 'NPC 28', nome: 'Donatella', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Musica a tutto volume e Pokémon Roccia: tremano solo i bicchieri.'],
  },
  'npc_albano_casadoppia_luxury_1_7': {
    sprite: 'NPC 21', nome: 'Maestro Nazzareno', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Insegno pianoforte. Il mio allievo migliore è un Mr. Mime, ma suona solo pianoforti invisibili.'],
  },
  'npc_albano_casadoppia_luxury_1_8': {
    sprite: 'NPC 12', nome: 'Passante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ogni mattina venti flessioni. Il Machop ne fa duecento, ma con meno stile.'],
  },
  'npc_albano_casadoppia_luxury_1_9': {
    sprite: 'NPC 27', nome: 'Vicino di casa', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Abito alla porta accanto. Ufficialmente sono venuto a chiedere il sale. Tre ore fa.'],
  },
  'npc_albano_casadoppia_luxury_1_10': {
    sprite: 'NPC 30', nome: 'Jessica', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho perso un orecchino nella Zona Safari. Adesso lo porta un Paras, e gli sta pure bene.'],
  },
  'npc_albano_casadoppia_luxury_2_1': {
    sprite: 'NPC 30', nome: 'Carmelina', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Se vai alla Zona Safari, muoviti piano e porta pazienza. Io ho portato i tacchi: un errore.'],
  },
  'npc_albano_casadoppia_luxury_2_2': {
    sprite: 'NPC 02', nome: 'Sandrino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Giochiamo a nascondino? Conta tu! Io mi nascondo dietro la tenda. ...Non dovevo dirlo.'],
  },
  'npc_albano_casadoppia_luxury_2_3': {
    sprite: 'trainer_GENTLEMAN', nome: 'Don Ferrante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il tuo sguardo mi piace, {ragazzo|ragazza}. Ricorda: si perde quando si smette di imparare.'],
  },
  'npc_albano_casadoppia_luxury_2_4': {
    sprite: 'NPC 04', nome: 'Signora Elsa', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il comfort prima di tutto: poltrona, tisana e uno Skitty sulle ginocchia.'],
  },
  'npc_albano_casadoppia_luxury_2_5': {
    sprite: 'NPC 03', nome: 'Robbo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Conosco tutte le fraschette da qui ad Ariccia. Le ho studiate a fondo. Al dolce mi fermo sempre.'],
  },
  'npc_albano_casadoppia_luxury_2_6': {
    sprite: 'NPC 08', nome: 'Greta', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Giorgia una volta mi ha regalato un sasso. Era un Geodude. È stata una sorpresa per tutti e tre.'],
  },
  'npc_albano_casadoppia_luxury_2_7': {
    sprite: 'trainer_BLACKBELT', nome: 'Sensei Taro', direzione: 'sud', movimento: 'fisso',
    dialogo: ['La roccia non si vince con la forza. Si vince con l\'acqua. E con l\'erba. Insomma, con i tipi giusti.'],
  },
  'npc_albano_casadoppia_luxury_2_8': {
    sprite: 'NPC 12', nome: 'Curiosone', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Chi abita qui? Quanto costa l\'affitto? È vero il lampadario? Scusa, sono curioso.'],
  },
  'npc_albano_casadoppia_luxury_2_9': {
    sprite: 'NPC 17', nome: 'Fortunato', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho vinto un Porygon alla lotteria. Non so ancora da che parte si guarda.'],
  },
  'npc_albano_casadoppia_luxury_2_10': {
    sprite: 'NPC 07', nome: 'Toto', direzione: 'sud', movimento: 'fisso',
    dialogo: ['La Zona Safari? Dietro il paese. Serve il biglietto, ma il divertimento è compreso.'],
  },
  'npc_albano_casa7_1_1': {
    sprite: 'NPC 10', nome: 'Remigio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il mio primo Pokémon era un Poliwag del lago. Il secondo pure. Il terzo indovina.'],
  },
  'npc_albano_casa7_1_2': {
    sprite: 'NPC 03', nome: 'Peppino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Nonno conosce solo i Poliwag. Io però gli ho fatto vedere un Aron, e ha detto: «Bel Poliwag».'],
  },
  'npc_albano_casa7_2_1': {
    sprite: 'NPC 19', nome: 'Sid', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Dal balcone vedo la Via Appia. Duemila anni e ancora c\'è traffico.'],
  },
  'npc_albano_casa7_2_2': {
    sprite: 'NPC 10', nome: 'Sor Augusto', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Qui sotto ci sono le cisterne dei legionari. Tengono ancora l\'acqua. Il mio rubinetto no.'],
  },
  'npc_albano_casa7_3_1': {
    sprite: 'NPC 18', nome: 'Sor Italo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Avevo un orto con vista lago. Poi è arrivato un Tangela, e adesso ho un Tangela con vista lago.'],
  },
  'npc_albano_casa7_3_2': {
    sprite: 'NPC 13', nome: 'Vinicio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Mi alleno nella palestra di Giorgia. Prima lezione: spostare un masso. Seconda lezione: rimetterlo a posto.'],
  },
  'npc_albano_casa5_1_1': {
    sprite: 'NPC 11', nome: 'Graziella', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Stamattina è partita una comitiva per la Zona Safari. Cappelli, binocoli e nemmeno un panino. Dilettanti.'],
  },
  'npc_albano_casa5_1_2': {
    sprite: 'NPC 14', nome: 'Lucilla', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Faccio il pane con le noci. Se avanza, lo porto agli Zigzagoon. Non avanza mai: agli Zigzagoon ci pensano loro.'],
  },
  'npc_albano_casa5_2_1': {
    sprite: 'NPC 28', nome: 'Morena', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il tramonto, da Albano, cade dritto in mare. Ci si fidanza tutti qui, è inevitabile.'],
  },
  'npc_albano_casa5_2_2': {
    sprite: 'NPC 13', nome: 'Lallo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ci siamo fidanzati guardando il tramonto. Pioveva, ma lei racconta la versione bella.'],
  },
  'npc_albano_casa5_3_1': {
    sprite: 'NPC 10', nome: 'Cavalier Osvaldo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Le Terme di Caracalla? Quelle di Cellomaio sono più comode: ci arrivo in pantofole.'],
  },
  'npc_albano_casa5_3_2': {
    sprite: 'NPC 22', nome: 'Signora Iole', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Osvaldo esce in pantofole. Io faccio finta di non conoscerlo.'],
  },
  'npc_albano_casa6_1_1': {
    sprite: 'NPC 21', nome: 'Maestro Attilio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Insegno storia alla scuola del paese. La Seconda Legione Partica si accampò proprio qui, con tanto di elefanti... Donphan, dico io.'],
  },
  'npc_albano_casa6_2_1': {
    sprite: 'NPC 11', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Lo zerbino dice «Benvenuti». L\'ha scritto mio marito, io non ero d\'accordo.'],
  },
  'npc_albano_casa6_3_1': {
    sprite: 'NPC 11', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Prendi una caramella. No, non una Rara: di quelle all\'anice.'],
  },

  /* -- NPC del Condominio x2 di Albano (clone di celadon_condominio,
     sess. 5 ott 2026): parlano della Zona Safari come richiesto. -- */
  'npc_albano_condominio_a_random_1': {
    sprite: 'NPC 03', nome: 'Ferdinando', direzione: 'sud', movimento: 'random',
    dialogo: ['L\'ascensore è rotto dal \'98. L\'amministratore dice che è questione di giorni.'],
  },
  'npc_albano_condominio_a_random_2': {
    sprite: 'NPC 04', nome: 'Wanda', direzione: 'sud', movimento: 'random',
    dialogo: ['Nella Zona Safari ci sono Pokémon che altrove non trovi. Mia figlia ha riportato un Pinsir. In salotto.'],
  },
  'npc_albano_condominio_a_random_3': {
    sprite: 'NPC 05', nome: 'Lamberto', direzione: 'sud', movimento: 'random',
    dialogo: ['Il mio vicino fa la guida alla Zona Safari. La sera racconta tutto, soprattutto le parti con le corna.'],
  },
  'npc_albano_condominio_a_random_4': {
    sprite: 'NPC 26', nome: 'Fernanda', direzione: 'sud', movimento: 'random',
    dialogo: ['Stendo i panni e il Taillow del terzo piano si porta via le mollette. Ne ho contate quaranta.'],
  },
  'npc_albano_condominio_a_random_5': {
    sprite: 'NPC 07', nome: 'Guglielmo', direzione: 'sud', movimento: 'random',
    dialogo: ['Là dentro, al Safari, le tue Ball non valgono: ti danno quelle loro. Trenta, contate.'],
  },
  'npc_albano_condominio_a_random_6': {
    sprite: 'NPC 08', nome: 'Ines', direzione: 'sud', movimento: 'random',
    dialogo: ['Al secondo piano il wi-fi non prende. In compenso prende benissimo il mio Magnemite.'],
  },
  'npc_albano_condominio_a_random_7': {
    sprite: 'NPC 19', nome: 'Dario', direzione: 'sud', movimento: 'random',
    dialogo: ['Il palazzo trema ogni volta che Giorgia si allena. Ormai ci regolo l\'orologio.'],
  },
  'npc_albano_condominio_a_random_8': {
    sprite: 'NPC 28', nome: 'Concetta', direzione: 'sud', movimento: 'random',
    dialogo: ['Nel sugo ci va l\'alloro, non il Chikorita. L\'ho dovuto spiegare a mio nipote.'],
  },
  'npc_albano_condominio_a_random_9': {
    sprite: 'NPC 10', nome: 'Aldo', direzione: 'sud', movimento: 'random',
    dialogo: ['Tre piani a piedi, due volte al giorno. Ecco perché sono ancora così in forma.'],
  },
  'npc_albano_condominio_a_random_10': {
    sprite: 'NPC 30', nome: 'Clara', direzione: 'sud', movimento: 'random',
    dialogo: ['La sera, dalla mia finestra, i Volbeat del Safari sembrano le luci di Natale.'],
  },
  'npc_albano_condominio_a_random_11': {
    sprite: 'NPC 13', nome: 'Bruno', direzione: 'sud', movimento: 'random',
    dialogo: ['Vieni su al tetto anche tu per stare in pace? Allora stiamo in pace insieme.'],
  },
  'npc_albano_condominio_a_random_12': {
    sprite: 'NPC 14', nome: 'Adele', direzione: 'sud', movimento: 'random',
    dialogo: ['Albano e tranquilla, a parte il viavai per la Zona Safari.'],
  },
  /* -- Scienziato del Laboratorio Rianimazione Fossili di Genzano (sess. 5
     ott 2026): consegna un fossile + 5000, aspetta un giorno, il Pokemon
     arriva direttamente nel Box. Vedi interagisciRianimaFossiliGenzano. -- */
  'npc_rianima_fossili_genzano': {
    sprite: 'trainer_SCIENTIST', nome: 'Scienziato', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciRianimaFossiliGenzano',
  },

  /* -- Scuola di Albano (ex ViridianCity_School, 5 ott 2026): i due anziani
     Ricorda Mosse ed Elimina Mosse. Vedi interagisciRicordaMosse/
     interagisciEliminaMosse in app.js. -- */
  'npc_albano_ricorda_mosse': {
    sprite: 'NPC 10', nome: 'Anziano', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciRicordaMosse',
  },
  'npc_albano_elimina_mosse': {
    sprite: 'NPC 11', nome: 'Vecchietta', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciEliminaMosse',
  },

  /* -- Negozio di bici di Albano (negozio_di_bici.tmj, sess. 5 ott 2026):
     Gino scambia il "buono bici" con la bicicletta vera (interagisciNegozioBici
     in app.js). Mancava la registrazione qui: l'NPC sulla mappa non faceva
     nulla. Il secondo NPC è un cliente di contorno, solo dialogo. -- */
  'npc_negozio_di_bici_1': {
    sprite: 'NPC 05', nome: 'Gino', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciNegozioBici',
  },
  'npc_negozio_di_bici_2': {
    sprite: 'NPC 18', nome: 'Cliente', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Qui a Albano siamo tutti appassionati di bici. Belle, vero?'],
  },

  /* -- Maso (CoTrAL), 1a apparizione: Osservatorio_2f.tmj, sess. 6 ott
     2026. Appare solo DENTRO la cutscene (condizione: maso_osservatorio_
     attivo, impostata/tolta da _cutsceneBossFinaleOsservatorio in map.js),
     niente azione: lo script lo pilota direttamente via npcStato. -- */
  'maso_cotral_osservatorio_2f': {
    sprite: 'trainer_RIVAL', nome: 'Maso', direzione: 'est', movimento: 'fisso',
  },

  /* -- Grunt CoTrAL che blocca Percorso Monte Po 3 (sess. 6 ott 2026,
     Victory_Path.world): finche' non hai completato la Lega blocca il
     passaggio solo a parole (questo NPC-gate). Dopo la Lega sparisce,
     sostituito dal trainer vero 'grunt_gate_montepo3' (dati/trainer.js). -- */
  'npc_gate_montepo3_pre': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Grunt CoTrAL', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Zona sotto controllo CoTrAL. Non si passa.',
      'Il Capo è impegnato in questo momento. E non crediate che le vostre azioni all\'Osservatorio abbiano portato a qualcosa.',
      'Tra poco vedrete di cosa è capace il nostro piano!',
    ],
  },

  /* ── Cliente generico dentro i Poké Market: id condiviso identico in
     ogni città (stesso oggetto Tiled ripetuto 3 volte nello stampino) —
     una sola voce basta per tutte le istanze. ── */
  'dentro il market cliente 1': {
    sprite: 'NPC 18', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Le nuove Poké Ball sono formidabili, dovresti provarle!',
      "Non sai quale Ball comprare? Nella Guida, sotto START, c'è scritto qual è la più forte."],
  },
  'dentro il market cliente 2': {
    sprite: 'NPC 22', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Quelle pozioni ti salvano contro i trainer più forti.'],
  },
  'dentro il market cliente 3': {
    sprite: 'NPC 13', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Gli status vanno sempre curati, procurati l\'oggetto giusto!',
      "E prima di comprare una pietra evolutiva controlla la Guida: START, Guida, \"Pietre: chi evolve\". Costano un occhio!"],
  },

  /* ── Market di Grottaferrata (mappa dedicata, sessione 8 agosto — prima
     riusava il file/venditore di Frascati) ── */
  'pokemon market venditore grottaferrata': {
    sprite: 'NPC 04', nome: 'Sidonia', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Grottaferrata! Cosa ti serve?'],
    azione: 'apriMarketGrottaferrata',
  },

  /* ── Avventori di contorno nei Centri Pokémon (solo due chiacchiere,
     nessuna azione) — sessione 8 agosto, "variare" i Pokécenter. ── */
  'npc_pokecenter_grottaferrata_1': {
    sprite: 'NPC 08', nome: 'Dorotea', direzione: 'sud', movimento: 'random',
    dialogo: ["L'Abbazia di San Nilo è proprio lì fuori. Ci ho lasciato il mio Abra in custodia, per dire."],
  },
  'npc_pokecenter_marino_1': {
    sprite: 'NPC 12', nome: 'Clodoveo', direzione: 'sud', movimento: 'random',
    dialogo: ['Ho fatto surf tutto il giorno sul lago. I miei Pokémon acqua sono distrutti quanto me.',
      "Ah, qui a fianco c'è il Mercante degli Scambi. Se non sai a che serve, leggi la Guida nel menu START."],
  },
  'npc_pokecenter_rocca_di_papa_1': {
    sprite: 'NPC 11', nome: 'Isolina', direzione: 'sud', movimento: 'random',
    dialogo: ["Qui l'aria di montagna fa bene, ma i miei Pokémon Roccia non hanno mai freddo comunque.",
      "Vuoi una squadra più forte? Controlla la Potenza nel Pokédex. La Guida, in START, ti spiega come si legge."],
  },
  'npc_pokecenter_genzano_1': {
    sprite: 'NPC 10', nome: 'Baldassarre', direzione: 'sud', movimento: 'random',
    dialogo: ["Sei {arrivato|arrivata} apposta per l'Infiorata? È lo spettacolo dell'anno, qui a Genzano."],
  },

  /* ── Market di Marino (mappa dedicata) ── */
  'pokemon market venditore marino': {
    sprite: 'NPC 21', nome: 'Fioravante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Marino! Cosa ti serve?'],
    azione: 'apriMarketMarino',
  },
  'venditore speciale marino': {
    sprite: 'NPC 14', nome: 'Serafina', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Io vendo solo roba rara: pietre evolutive e oggetti da scambio. Dacci un\'occhiata.'],
    azione: 'apriVenditoreSpecialeMarino',
  },

  /* ── Marino: Snorlax addormentato + guardia con parola d'ordine (sess. 37).
     Posizioni segnaposto nel .tmj, l'utente le sposta dove preferisce.
     npc_flauto_marino RIMOSSO (9 ott 2026, richiesta di Luca): dava un
     secondo Flauto duplicato — l'unica fonte canonica resta il funivista
     liberato a Rocca di Papa (vedi CLAUDE.md, arco Team CoTrAL). L'oggetto
     Tiled era già stato tolto dal .tmj di Marino da Luca stesso (restava
     solo nel .tmx non sincronizzato, ora pulito anche lì). ── */
  'npc_password_marino': {
    sprite: 'NPC 16', nome: 'Comare Ersilia', direzione: 'est', movimento: 'fisso',
    azione: 'rivelaParolaMarino',
  },
  'guardia_marino': {
    sprite: 'NPC 11', nome: 'Guardia', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Alt! Non ti fo passà se non conosci la parola d\'ordine.'],
  },

  /* ── Via dei Laghi — gate verso Percorso 7 (narrativa sessione 41: la Spiaggia di
     Albano/MN Surf si sblocca solo dopo Rocca di Papa). Property Tiled: gate:true,
     condizione:"medaglie >= 5" (soglia scelta di default: 5ª medaglia = Rocca di
     Papa, coerente con "vincendo Rocca di Papa si sblocca l'accesso al Percorso 7 e
     la Spiaggia di Albano" — da confermare/aggiustare con Luca). */
  'guardia_via_dei_laghi_p7': {
    sprite: 'trainer_POKEMONRANGER_M', nome: 'Guardia forestale', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Da qui in poi il sentiero è franoso, nun se passa senza esperienza.',
      'E tu sei ancora troppo debole: torna più avanti, quanno la squadra sarà cresciuta.',
    ],
  },

  /* ── Market di Castel Gandolfo (mappa dedicata) ── */
  'pokemon market venditore castel gandolfo': {
    sprite: 'NPC 21', nome: 'Amilcare', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Castel Gandolfo! Cosa ti serve?'],
    azione: 'apriMarketCastelGandolfo',
  },
  'venditore speciale castel gandolfo': {
    sprite: 'NPC 22', nome: 'Bibiana', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Roba di importazione, dritta dalla Villa Pontificia. Oggetti evolutivi introvabili altrove.'],
    azione: 'apriVenditoreSpecialeCastelGandolfo',
  },

  /* ── Market di Albano Laziale (mappa dedicata) ── */
  'pokemon market venditore albano': {
    sprite: 'NPC 26', nome: 'Cesarina', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Albano! Cosa ti serve?'],
    azione: 'apriMarketAlbano',
  },
  'venditore speciale albano': {
    sprite: 'NPC 07', nome: 'Gervasio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Pietre evolutive e oggetti da scambio, roba per chi fa sul serio. Costano care, però.'],
    azione: 'apriVenditoreSpecialeAlbano',
  },

  /* ── Market di Genzano (mappa dedicata, solo warp+market questa sessione,
     nessuna palestra) ── */
  'pokemon market venditore genzano': {
    sprite: 'NPC 28', nome: 'Fioralba', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Genzano! Cosa ti serve?'],
    azione: 'apriMarketGenzano',
  },
  /* ── Gate lato Via dei Laghi verso Percorso 12 (sessione 8 agosto, seconda
     parte) — blocca il passaggio, nessuna condizione: rimuoverlo/aggiungere
     una condizione quando Percorso 12 sarà davvero pronto. ── */
  'npc_gate_percorso_12': {
    sprite: 'NPC 30', nome: 'Venanzia', direzione: 'sud', movimento: 'fisso',
    dialogo: ['🚧 Lavori in corso, non si passa! Prova a tornare più avanti.'],
  },

  /* ── Villa Torlonia (Frascati Est) — sess. 13 ott 2026, richiesta esplicita
     di Luca. Gate NPC: su Tiled va piazzato con le proprietà "gate":true e
     "condizione":"medaglia:frascati" (nuovo token di verificaCondizione) —
     sparisce da solo appena hai la Medaglia Vigna, nessun codice ulteriore. */
  'villa_torlonia_guardiano': {
    sprite: 'NPC 20_guards', nome: 'Custode', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Villa Torlonia è riservata a chi ha già dimostrato il proprio valore. Tu sei ancora alle prime armi: torna più avanti.'],
  },

  /* Il Signor Torlonia in persona, in fondo al primo piano (villa_torlonia_p1):
     NON è un allenatore (nessuna lotta) — tutta la logica (verifica dei 6
     allenatori battuti, stadio evolutivo dello starter, regalo condizionato)
     è in interagisciSignorTorlonia(), js/app.js. Su Tiled: type "npc",
     azione "interagisciSignorTorlonia", NESSUN campo "dialogo" qui (la
     funzione mostra lei stessa tutti i messaggi, condizione per condizione). */
  'signor_torlonia': {
    sprite: 'trainer_PROFESSOR', nome: 'Signor Torlonia', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciSignorTorlonia',
  },

  'venditore speciale genzano': {
    sprite: 'NPC 07', nome: 'Evelino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Pietre evolutive, qui a due passi dall\'Infiorata. Prezzi da vera fiera, eh.'],
    azione: 'apriVenditoreSpecialeGenzano',
  },

  /* ── Market di Monte Porzio Catone (mappa dedicata) ── */
  'pokemon market venditore monteporzio': {
    sprite: 'NPC 21', nome: 'Ubaldo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Monte Porzio! Cosa ti serve?'],
    azione: 'apriMarketMonteporzio',
  },
  'venditore speciale monteporzio': {
    sprite: 'NPC 04', nome: 'Ludmilla', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Qui all\'Osservatorio ci arrivano cose rare da tutta Italia. Pietre evolutive, a prezzo giusto per la qualità.'],
    azione: 'apriVenditoreSpecialeMonteporzio',
  },

  /* ── Market di Rocca di Papa (mappa dedicata) ── */
  'pokemon market venditore rocca di papa': {
    sprite: 'NPC 21', nome: 'Sabino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Rocca di Papa! Cosa ti serve?'],
    azione: 'apriMarketRoccaDiPapa',
  },
  'venditore speciale rocca di papa': {
    sprite: 'NPC 08', nome: 'Ermelinda', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Vieni dal cratere, eh? Allora ti servirà qualche pietra evolutiva. Ce l\'ho, ma non regalo niente.'],
    azione: 'apriVenditoreSpecialeRoccaDiPapa',
  },

  /* ── Market di Ariccia (mappa dedicata, sessione 6 agosto) ── */
  'pokemon market venditore ariccia': {
    sprite: 'NPC 21', nome: 'Adalgiso', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Ariccia! Cosa ti serve?'],
    azione: 'apriMarketAriccia',
  },
  'venditore speciale ariccia': {
    sprite: 'NPC 11', nome: 'Sora Lalla', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Qui ad Ariccia le pietre le teniamo all\'ombra, così durano di più. Cosa ti serve?'],
    azione: 'apriVenditoreSpecialeAriccia',
  },

  /* ── BOSCHETTO SEGRETO (post-Lega) ── */
  // Guardiano: blocca il sentiero finché non hai completato la Lega (gate nel TMJ).
  // Compare SOLO finché la condizione "post_lega" è falsa (lo gestisce map.js).
  'bosch_guardiano': {
    sprite: 'trainer_POKEMONRANGER_M', nome: 'Filiberto', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Ehi, aspetta.',
      'Questo sentiero porta a qualcuno che non incontra chiunque.',
      'Prima dimostra il tuo valore: sconfiggi la Lega di Colonna.',
      'Poi torna qui.',
    ],
  },

  // NPC che appare DOPO aver sconfitto Il Solitario (condizione: il_solitario_sconfitto).
  'il_solitario_post': {
    // "Il Solitario" ha un nome vero: Simone (richiesta esplicita di Luca,
    // sess. 19 set 2026, sprite dedicato).
    sprite: 'Simone', nome: 'Simone', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Celebi vive in questo bosco da prima che esistesse Tuscolo.',
      'Non si mostra a chiunque. Ma ora che mi hai battuto...',
      '...forse ti considera degno.',
      'Cammina nell\'erba alta del Tuscolo. Ha una piccola probabilità di apparire ad ogni passo.',
      'Non usare repellenti. E abbi pazienza.',
    ],
  },

  /* ── Percorso 2 (castagneti collinari) ── */
  'p2_npc1': {
    sprite: 'NPC 14', nome: 'Ortensia',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [
      'I castagni dei Castelli so\' famosi! D\'autunno qui è tutto un profumo.',
      'Dicono che nel laghetto laggiù ci stiano Pokémon grossi... ma senza saper nuotare non ci arrivi.',
    ],
  },
  'p2_npc2': {
    sprite: 'NPC 12', nome: 'Gaudenzio',
    direzione: 'ovest',
    movimento: 'fisso',
    dialogo: [
      'Stai andando a Grottaferrata? La palestra lì è di tipo Psico.',
      'Tieni a mente: contro gli Psico, i tipi Buio e Coleottero danno filo da torcere.',
    ],
  },

  /* ── Percorso 3 (campagna verso il lago, Grottaferrata → Marino) ──
     Sprite NPC_65/66/67 non ancora in sprites/: il motore assegna un filler
     stabile per id finché non aggiungi i file. */
  'p3_npc1': {
    sprite: 'NPC_65', nome: 'Armida',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [
      'Continui a scendere e arrivi a Marino. Famosa per la Sagra dell\'Uva, sai?',
      'La palestra di Marino è di tipo Acqua. Porta qualcosa di tipo Erba o Elettro.',
    ],
  },
  'p3_npc2': {
    sprite: 'NPC_66', nome: 'Teofilo',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [
      'Questo è solo lo stagno. Ma da qui, nelle giornate limpide, si vede luccicare il lago Albano.',
      'Ma per arrivarci sull\'acqua serve la MN Surf... e quella la trovi più avanti.',
    ],
  },
  'p3_npc3': {
    sprite: 'NPC_67', nome: 'Rosalba',
    direzione: 'ovest',
    movimento: 'fisso',
    dialogo: [
      'Quel masso laggiù non lo sposta nessuno a mani nude.',
      'Dicono che serva un Pokémon con la MN Forza per toglierlo di mezzo.',
    ],
  },

  'p3_ambulante': {
    sprite: 'NPC 18', nome: 'Sor Gino',
    direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Porchetta, pane e un bicchiere di quello buono! Vabbè, a te una gazzosa.',
      'Vado alla Sagra dell\'Uva di Marino. Lì dalla fontana esce il vino, qui dal rubinetto manco l\'acqua.',
    ],
  },

  /* ── Casa vicino al parcheggione di Grottaferrata (1 gen 2027, richiesta di
     Luca): un maestro di scherma e il suo Farfetch'd regalano la MT Fendifoglia.
     Dialoghi prima/dopo in interagisciMaestroScherma (js/app.js). ── */
  'grotta_maestro_scherma': {
    sprite: 'trainer_BLACKBELT', nome: 'Maestro Ottavio',
    direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciMaestroScherma',
  },
  'grotta_farfetchd': {
    pokemon: 'farfetchd', nome: 'Durlindana', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Durlindana rotea il porro, saluta con un inchino e si rimette in guardia. Il porro non si tocca.'],
  },
  'grotta_allieva_scherma': {
    sprite: 'trainer_CRUSHGIRL', nome: 'Ludovica',
    direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Studio scherma da sei mesi. Per ora ho imparato a cadere.',
      'Il maestro dice che il porro va impugnato con leggerezza. Il mio però è finito nel minestrone.',
    ],
  },

  /* ── Grottaferrata (Abbazia di San Nilo) ──
     grotta_npc1 ha già il dialogo inline nel .tmj. Qui gli altri. */
  'grotta_npc2': {
    sprite: 'NPC_51', nome: 'Giacinto',
    direzione: 'est',
    movimento: 'random',
    dialogo: [
      'Igino, il Capopalestra, medita all\'alba. Non sottovalutarlo: la sua mente è affilata.',
      'Contro gli Psico, porta Pokémon Buio o Coleottero, se sei furbo.',
    ],
  },
  'grotta_npc3': {
    sprite: 'NPC 14', nome: 'Eufemia',
    direzione: 'est',
    movimento: 'fisso',
    dialogo: ['L\'Abbazia di San Nilo è qui dal 1004. Mille anni di silenzio... e di Pokémon Psico.'],
  },
  'grotta_npc4': {
    sprite: 'NPC 17', nome: 'Celestino',
    direzione: 'sud',
    movimento: 'random',
    dialogo: [
      'Quei tizi in divisa vicino all\'abbazia non mi piacciono per niente. Dicono di essere della "GdF"...',
    ],
  },
  'parcheggio_npc5': {
    sprite: 'NPC 26', nome: 'Marianna',
    direzione: 'ovest',
    movimento: 'fisso',
    dialogo: [
      'Di notte, al parcheggione, si vedono luci strane in cielo.',
      'Mio cugino giura di aver visto una stella... cadere proprio lì dietro.',
    ],
  },
  'monaco_abbazia': {
    sprite: 'NPC 18', nome: 'Terzilio',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [
      'Pace a te, pellegrino. Questa è l\'Abbazia di San Nilo.',
      'La quiete della mente è la vera forza. Igino te lo mostrerà.',
    ],
  },
  // Porta dell'Abbazia presidiata dal Team GdF: BLOCCO che sparisce con 7 Medaglie
  // (gate + condizione "medaglie>=7"). Finché è lì, sbarra l'ingresso all'Abbazia.
  'gdf_porta_abbazia': {
    sprite: 'GdF_grunt_donna', nome: 'Gelsomina',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [
      'Ehi, tu! Qui non si entra. Ordini del Comandante.',
      'L\'Abbazia è... chiusa per "manutenzione". Torna quando sarai qualcuno. Adesso sei troppo debole pure per bussare.',
    ],
  },
  // Sess. 1 ott 2026: prima aveva lo stesso id/dialogo di gdf_porta_abbazia
  // (copia-incolla in Tiled) — era lo stesso identico sbarramento su due
  // mappe diverse. Separato con id e battute proprie: questo è il cancello
  // del "parcheggione" di Grottaferrata (base di lancio, arruolamento
  // astronauti post-Lega, vedi CLAUDE.md — Deoxys).
  'guardia_parcheggione': {
    sprite: 'GDF_GRUNT_SPRITE', nome: 'Benvenuto',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [
      'Area riservata. Accesso solo al personale della base di lancio.',
      'Le selezioni per il programma spaziale sono chiuse a chi non ha ancora vinto la Lega Pokémon. Mi spiace.',
    ],
  },

  /* ── Lago di Nemi — Museo delle Navi chiuso dal GdF ──
     Dal 2 gen 2027 (richiesta di Luca) Assuntina c'è DALL'INIZIO, col cordone
     davanti all'ingresso: prima il museo era aperto a chiunque. Con il registro
     della Villa e 6 medaglie parte la scena 'gdf_gate_nemi_passa' (dati/cutscene.js), flag
     nemi_museo_aperto. Sparisce con gli altri quando il museo è liberato. */
  'gdf_gate_nemi': {
    sprite: 'GdF_grunt_donna', nome: 'Assuntina',
    direzione: 'sud',
    movimento: 'fisso',
    dialoghiCondizionali: [
      { condizione: 'nemi_museo_aperto', dialogo: ['Passa, và. Ma Michela lo viene a sapé...'] },
      { condizione: 'documentoVillaOttenuto', dialogo: [
        'Er registro della Villa? Bello. Ma nun me freghi: {uno|una} de noi nun cià quella faccia da {pulcino|pulcina}.',
        'Sei troppo debole, lassa perde. Torna più avanti.',
      ] },
    ],
    dialogo: [
      'Fermo lì! Il Museo è "chiuso per inventario". Ordini della Michela.',
      'Le navi de Nemi nasconnono quarcosa che ce serve. Nun te fa i cazzi tua e vattene.',
    ],
  },

  /* ── Castel Gandolfo (angolo nord-est, davanti alla Villa Pontificia occupata dal GdF) ── */
  'cg_villa_custode': {
    sprite: 'NPC 07', nome: 'Romualdo',
    direzione: 'nord',
    movimento: 'fisso',
    dialogo: [
      'Quei soldati... hanno preso il controllo della Villa da un giorno all\'altro.',
      'Ho visto un documento con disegni antichi: mostri dell\'acqua e della terra.',
      'Se vuoi passare, io ci penserei due volte. Sono armati fino ai denti coi Pokémon.',
    ],
  },

  /* ── Monte Porzio Catone (4ª città, Osservatorio INAF) ── */
  'monteporzio_npc2': {
    sprite: 'NPC_51',
    nome: 'Adelaide',
    direzione: 'est',
    movimento: 'random',
    dialoghiCondizionali: [
      // 4 dic 2026 (richiesta di Luca): solo dopo aver battuto Mewtwo al
      // Bunkerino si parla di Zapdos, che appare sul Percorso Monte Po 1.
      { condizione: 'bunkerino_mewtwo_sconfitto', dialogo: [
        "Hai sentito? Da qualche giorno sul Percorso Monte Po 1 cadono fulmini anche col cielo sereno.",
        "Mio nonno diceva che è il segno di Zapdos. Io da lì sopra ci starei alla larga!",
      ] },
    ],
    dialogo: [
      'Qui a Monte Porzio si vede tutto il Tuscolo, se non c\'è foschia.',
      'Biretta, la Capopalestra, si allena all\'Osservatorio: dice che i lampi le danno la carica.',
    ],
  },
  'monteporzio_npc3': {
    sprite: 'NPC_52',
    nome: 'Ottavio',
    direzione: 'est',
    movimento: 'fisso',
    dialoghiCondizionali: [
      // 4 dic 2026 (richiesta di Luca): solo dopo aver battuto Mewtwo al
      // Bunkerino si parla di Zapdos, che appare sul Percorso Monte Po 1.
      { condizione: 'bunkerino_mewtwo_sconfitto', dialogo: [
        "Stanotte dal telescopio dell'Osservatorio hanno visto una sagoma gialla tra i lampi, sopra il Percorso Monte Po 1.",
        "Dicono che sia Zapdos. Prima non si era mai fatto vedere da queste parti.",
      ] },
    ],
    dialogo: [
      'L\'Osservatorio studia il cielo sopra i Castelli da generazioni.',
      'Con gli Elettro serve prontezza: colpiscono per primi, quasi sempre.',
    ],
  },
  'monteporzio_npc4': {
    sprite: 'NPC_53',
    nome: 'Ersilia',
    direzione: 'sud',
    movimento: 'random',
    dialogo: [
      'Da qualche settimana girano tizi con la divisa di una cooperativa di trasporti, la "CoTrAL".',
      'Dicono che facciano ricerca... ma non li ho mai visti caricare un solo pacco.',
    ],
  },
  'monteporzio_ruggero': {
    sprite: 'NPC 07',
    nome: 'Ruggero',
    direzione: 'est',
    movimento: 'fisso',
    dialoghiCondizionali: [
      // 4 dic 2026 (richiesta di Luca): solo dopo aver battuto Mewtwo al
      // Bunkerino si parla di Zapdos, che appare sul Percorso Monte Po 1.
      { condizione: 'bunkerino_mewtwo_sconfitto', dialogo: [
        "Ruggero, meteorologo: da quando è finita la storia del Bunkerino, il cielo sopra il Percorso Monte Po 1 è impazzito.",
        "Fulmini che cadono sempre nello stesso punto, nuvole cariche anche col sole... Non è un temporale normale.",
        "Secondo me lassù c'è ZAPDOS, l'uccello del tuono. Se hai coraggio, vai a vedere con i tuoi occhi.",
      ] },
    ],
    dialogo: [
      'Ruggero, meteorologo: studio i temporali sul colle da vent\'anni.',
      'L\'ultima tempesta è stata... strana. Lampi che non finivano mai, tutti nello stesso punto.',
    ],
  },
  // Gate all'Osservatorio: sparisce a 4 medaglie
  'scienziato osservatorio': {
    sprite: 'trainer_SCIENTIST',
    nome: 'Dott. Ansuini',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [
      'Alt! L\'Osservatorio è chiuso al pubblico per la manutenzione degli strumenti.',
      'Torna più avanti: adesso sei troppo {inesperto|inesperta} per stare in mezzo a questi strumenti.',
    ],
  },
  // Gate verso Via Vittoria: sparisce a 8 medaglie
  'controllore': {
    sprite: 'NPC 20_guards',
    nome: 'Genoveffo',
    direzione: 'sud',
    movimento: 'fisso',
    dialogo: [
      'Da qui si sale a Via Vittoria, e ci salgono solo i più forti dei Castelli.',
      'Tu sei ancora troppo debole. Torna più avanti: quando sarai {pronto|pronta}, me ne accorgo da solo.',
    ],
  },

  /* ── Albano Laziale (6ª città — Palestra Roccia, Giorgia, cap 46) ──
     albano_npc1/2 già esistenti nel .tmj (mai cablati finora — albano_npc2
     resta libero). albano_npc3..6 sono nuovi (world Castelli_lasthree). ── */
  // Riapprendi mosse (Move Relearner, sessione 31 agosto): riusa il dot
  // "albano_npc1" già presente su albano.tmj, mai assegnato a nessuno prima.
  'albano_npc1': {
    sprite: 'NPC 09', nome: 'Maestro delle Mosse', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciRiapprendiMosse',
  },
  'albano_npc3': {
    sprite: 'NPC 14', nome: 'Perpetua', direzione: 'sud', movimento: 'random',
    dialogo: ['Albano Laziale, Palestra Roccia! Giorgia non fa sconti a nessuno.'],
  },
  'albano_npc4': {
    sprite: 'NPC 21', nome: 'Clemente', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Il Lago Albano è proprio qui vicino. Con la MN Surf ce fai il giro completo.'],
  },
  'albano_npc5': {
    sprite: 'NPC 22', nome: 'Addolorata', direzione: 'est', movimento: 'random',
    dialogo: ["Medaglia Scudo, la chiamano. Giorgia l'ha vinta a suon di pietra contro pietra."],
  },
  'albano_npc6': {
    sprite: 'NPC 17', nome: 'Romolo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Da qui se parte verso Ariccia. Dicono che pure lì c\'è \'na palestra tosta.'],
  },

  /* ── Percorso 8 (Albano → Ariccia): Porchettari, allusione alla Sagra e alla
     Piuma Iridescente di Ho-Oh (STORIA_COMPLETA, catena post-lega). Solo
     dialogo per ora, nessuna meccanica attiva. ── */
  'porchettaro_p8_1': {
    sprite: 'NPC 26', nome: 'Concetta', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Ariccia? Ah, la Sagra della Porchetta! Quest\'anno se dice che sarà \'na cosa grossa...',
      'Pare che pure quelli der CoTrAL se so\' fatti vedè da quelle parti. Boh, io penso solo a la porchetta.',
    ],
  },
  'porchettaro_p8_2': {
    sprite: 'NPC 13', nome: 'Romeo', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'Se vai ad Ariccia, cerca Adriano: fa la porchetta più bona de tutto er Lazio.',
      'Dicono che sa cose strane... roba vista sur Ponte, all\'alba. Ma io nun me impiccio.',
    ],
  },

  /* ── Ariccia (7ª città — Palestra Buio, Isa, cap 52) ──
     Adriano il Porchettaro e i suoi colleghi alludono alla catena Ho-Oh
     (4 grunt CoTrAL → Piuma Iridescente, STORIA_COMPLETA): per ora solo
     dialogo, la meccanica dei grunt/quest arriverà con F10/F11. ── */
  'ariccia_npc1': {
    sprite: 'NPC 28', nome: 'Letizia', direzione: 'sud', movimento: 'random',
    dialogo: ["Ariccia è famosa pe' le fraschette e la porchetta! Ma occhio a Isa, la capopalestra: i su' Pokémon Buio non se vedono arrivà."],
  },
  'ariccia_npc2': {
    sprite: 'NPC 21', nome: 'Raniero', direzione: 'est', movimento: 'fisso',
    dialogo: ['Er Ponte de Ariccia è \'na meraviglia, lo vedi da ogni angolo della città. Dicono pure che de notte è meglio non passacce...'],
  },
  'ariccia_npc3': {
    sprite: 'NPC 30', nome: 'Pasqualina', direzione: 'ovest', movimento: 'random',
    dialogo: ["Medaglia Fraschetta, se chiama. Buffo, no? Ma i lottatori de tipo Buio nun so' mica da ride."],
  },
  'ariccia_npc4': {
    sprite: 'NPC 17', nome: 'Severino', direzione: 'sud', movimento: 'fisso',
    dialogo: ["Ho visto certi tipi strani girà co' furgoni CoTrAL dalle parti der locale d'Adriano. A me nun me piace pe' niente."],
  },
  'ariccia_npc5': {
    sprite: 'NPC 04', nome: 'Imelda', direzione: 'nord', movimento: 'random',
    dialogo: ['Da piccolo mi dicevano che sur Ponte, all\'alba, se po\' vedè \'na cosa che brilla. Leggende, dice mi padre.'],
  },
  'adriano_porchettaro': {
    sprite: 'NPC 15', nome: 'Adriano', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Ehi, viaggiatore! Io so\' Adriano, faccio la porchetta più bona de li Castelli.',
      'Da \'ste parti girano de quei tipacci co\' la divisa CoTrAL. Nun me piaceno pe\' gnente.',
      'Quarcuno l\'ha vista pure sur Ponte, all\'alba... \'na piuma che brillava. Ma chi ce crede.',
    ],
  },
  'porchettaro_ar_1': {
    sprite: 'NPC 17', nome: 'Costantino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Preparativi pe\' la Sagra! Quest\'anno ce sarà \'na sorpresa, dice Adriano.'],
  },
  'porchettaro_ar_2': {
    sprite: 'NPC 08', nome: 'Rosaria', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Se sconfiggi quei tipacci der CoTrAL che infastidiscono Adriano, quello se ricorda de te, fidete.'],
  },
  'porchettaro_ar_3': {
    sprite: 'NPC 18', nome: 'Calisto', direzione: 'est', movimento: 'fisso',
    dialogo: ['All\'Infiorata de Genzano c\'hanno i fiori, qui ad Ariccia c\'avemo la porchetta! Ognuno cor su\' vanto.'],
  },

  // Sfida dei Porchettari (sessione 5 agosto): solo tra le 23:00 e le 02:00,
  // 5 lotte di fila con cameo tra una e l'altra, premio la Piuma. Vedi
  // sfidaPorchettari() in js/app.js e GameMap.avviaSfidaPorchettari in js/map.js.
  'ariccia_sfida_porchettari': {
    sprite: 'NPC 15', nome: 'Learco', direzione: 'sud', movimento: 'fisso',
    azione: 'sfidaPorchettari',
  },

  // 3 NPC "pubblicitari" sparsi ad Ariccia (richiesta 10 ott 2026): fanno
  // capire al giocatore, in 3 modi diversi, che deve tornare alle 23:00 a
  // parlare con Learco per la Sfida dei Porchettari — nessuno dice l'ora
  // in modo diretto come fa Learco stesso (quello resta il messaggio
  // "ufficiale"), questi sono solo chiacchiere di paese.
  'ariccia_learco_pubb1': {
    sprite: 'NPC 10', nome: 'Oreste', direzione: 'sud', movimento: 'random',
    dialogo: ["La Sfida dei Porchettari? Organizza tutto Learco, lui solo. Vallo a trovà verso le undici de sera, se vedi tutto."],
  },
  'ariccia_learco_pubb2': {
    sprite: 'NPC 11', nome: 'Mafalda', direzione: 'ovest', movimento: 'fisso',
    dialogo: ["Ah, i Porchettari! Pe' quello devi parlà con Learco, è lui che tiene le fila de tutto. Ma solo a notte fonda, eh, prima nun te fa manco entrà."],
  },
  'ariccia_learco_pubb3': {
    sprite: 'NPC 19', nome: 'Celestino', direzione: 'est', movimento: 'random',
    dialogo: ["Vedi quello là? È Learco, organizza tutto lui pe' la sfida de stanotte. Prima de le 23 però è inutile che ce vai, te manda via."],
  },

  // Sfida dei Parenti di Baso (Via dei Laghi): 5 lotte di fila, stesso
  // schema dei Porchettari ma senza finestra oraria. Vittoria a tutte e 5 →
  // stato.flags.famiglia_rocco_battuta e compare 'via_laghi_infermiera'
  // (condizione, vedi sotto) che cura la squadra ogni volta che le parli.
  // (nomi tecnici flag/azione/chiave lasciati invariati, invisibili al giocatore)
  'via_laghi_sfida_rocco': {
    sprite: 'NPC 07', nome: 'Ilario', direzione: 'sud', movimento: 'fisso',
    azione: 'sfidaParentiRocco',
  },
  // Guaritore vicino al motel di Lilycove su Via dei Laghi: dà il "buono
  // bici" dopo la catena famiglia_laghi_1→4 (vedi interagisciGuaritoreLaghi
  // in js/app.js). Mancava qui — l'NPC sulla mappa non faceva nulla.
  'guaritore_laghi': {
    sprite: 'NPC 15', nome: 'Guaritore dei Laghi', direzione: 'ovest', movimento: 'fisso',
    azione: 'interagisciGuaritoreLaghi',
  },

  /* -- Gli Spaccatori di Castel Gandolfo (rifatti il 2 gen 2027): lo Spaccatore
     sta FUORI, accanto alla casa col piccone sul tetto, e dà la MN (vedi
     DONATORI_MN['mn-spaccaroccia'] in js/data.js). Dentro ci sono gli allievi. -- */
  'spaccatore_gandolfo': {
    sprite: 'Spaccatore', nome: 'Spaccatore', direzione: 'est', movimento: 'fisso',
    dialogo: [],
    azione: 'interagisciDonatoreSpaccaroccia', dona: 'mn-spaccaroccia',
  },
  'npc_castel_gandolfo_casa4_1_1': {
    sprite: 'trainer_HIKER', nome: 'Reclutatore', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta} alla scuola degli Spaccatori! Dura disciplina, ma ne vale la pena.',
      'La mossa la insegna il maestro: sta qui fuori, accanto ai massi. Se ha un piccone in mano, è lui.',
    ],
  },
  'npc_castel_gandolfo_casa4_1_2': {
    sprite: 'trainer_BLACKBELT', nome: 'Tonino', direzione: 'est', movimento: 'fisso',
    dialogo: ['Terzo mese di corso. Il masso sta benissimo, la mano un po\' meno.'],
  },
  'npc_castel_gandolfo_casa4_1_3': {
    sprite: 'trainer_CRUSHGIRL', nome: 'Rina', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Cerca la crepa, respira, colpisci. Oppure fallo fare al tuo Pokémon, che è meglio.'],
  },
  'via_laghi_infermiera': {
    // Cesira è la mamma di Baso (richiesta esplicita di Luca, sess. 19 set
    // 2026, sprite dedicato "Mamma_Baso" — la rivelazione narrativa, non
    // solo un cambio di grafica).
    sprite: 'Mamma_Baso', nome: 'Cesira', direzione: 'sud', movimento: 'fisso',
    condizione: 'famiglia_rocco_battuta',
    azione: 'curaSquadraViaLaghi',
  },

  /* ── Tunnel Roccioso 4F — scena Latios/Latias (sessione 6 agosto) ── */
  'npc_latios_latias_tunnel': {
    sprite: 'NPC 09', nome: 'Eusebio', direzione: 'sud', movimento: 'fisso',
    azione: 'avviaLatiosLatiasScena',
  },
  'ariccia_sagra_1': {
    sprite: 'NPC 08', nome: 'Agnese', direzione: 'ovest', movimento: 'fisso',
    dialogo: ["Stasera se beve e se magna fino a spaccà! Vieni pe' la Sagra, nun te ne pentirai!"],
  },
  'ariccia_sagra_2': {
    sprite: 'NPC 13', nome: 'Evaristo', direzione: 'est', movimento: 'fisso',
    dialogo: ["Hai sentito? Dicono che stanotte i Porchettari cercano uno sfidante vero. Io nun me ce butterei, eh."],
  },

  /* -- 8 NPC dentro le 6 case generiche nuove di Ariccia (5 ott 2026,
     richiesta esplicita di Luca): parlano tutti di Ariccia/Sagra/GdF che
     blocca il passaggio "per la porchetta" in questo periodo — stesso tono
     romanesco scherzoso degli altri NPC della Sagra qui sopra. -- */
  'npc_ariccia_casa1_1_1': {
    sprite: 'NPC 14', nome: 'Sora Nena', direzione: 'sud', movimento: 'fisso',
    dialogo: ["Pure li grunt der GdF stanno giù a bloccà la strada pe' Genzano... embè, famo a capisse, è periodo de Sagra, se vonno beve 'no spritz pure loro!"],
  },
  'npc_ariccia_casa1_2_1': {
    sprite: 'NPC 09', nome: 'Sor Mario', direzione: 'sud', movimento: 'fisso',
    dialogo: ["Io nun ciò gnente contro li grunt, basta che me portano 'na fetta de porchetta pure a me quanno torneno de guardia."],
  },
  'npc_ariccia_casa5_1_1': {
    sprite: 'NPC 12', nome: 'Capitan Nando', direzione: 'sud', movimento: 'fisso',
    dialogo: ["Ogni anno è a stessa storia: finché c'è a Sagra, quelli der GdF nun se move da davanti ar barile. Mejo così, va'."],
  },
  'npc_ariccia_casa5_1_2': {
    sprite: 'NPC 14', nome: 'Nunzia', direzione: 'sud', movimento: 'fisso',
    dialogo: ["Ho visto du' grunt litigà pe' l'urtima fetta de porchetta. Manco fossero in missione segreta, questi."],
  },
  'npc_ariccia_casa5_2_1': {
    sprite: 'NPC 10', nome: 'Nonno Righetto', direzione: 'sud', movimento: 'fisso',
    dialogo: ["A Sagra è l'unica cosa che mette d'accordo tutti quanti, pure chi dovrebbe blocca' a strada."],
  },
  'npc_ariccia_casa5_2_2': {
    sprite: 'NPC 14', nome: 'Ortensia', direzione: 'sud', movimento: 'fisso',
    dialogo: ["Fino a che nun finisce a Sagra, qui nun se passa manco pagando. Io però nun me lamento, c'è er vino bono."],
  },
  'npc_ariccia_casa6_1_1': {
    sprite: 'NPC 08', nome: 'Flavia', direzione: 'sud', movimento: 'fisso',
    dialogo: ["Pure li grunt tengheno sete come tutti quanti, nun je se po' da' torto in periodo de Sagra."],
  },
  'npc_ariccia_casa6_2_1': {
    sprite: 'NPC 13', nome: 'Otello', direzione: 'sud', movimento: 'fisso',
    dialogo: ["Me sa che a strada pe' Genzano resta chiusa finché nun finisce er vino. E qui er vino nun finisce mai."],
  },

  // NPC "chiacchiera" a Castel Gandolfo e Via dei Laghi (sess. 28 set 2026,
  // richiesta esplicita di Luca): spiegano perché Monte Porzio si raggiunge
  // solo passando dal Tunnel Roccioso — un enorme Pokémon addormentato
  // blocca la strada diretta (il nuovo Snorlax che Luca ha spostato sul
  // Percorso 5). Posizionati vicino a punti di passaggio reali (lo spawn che
  // arriva dal Percorso 5 a Castel Gandolfo, l'ingresso del Tunnel Roccioso
  // a Via dei Laghi) — posizione da verificare/aggiustare in Tiled se non
  // torna esattamente sul sentiero.
  'npc_gigante_dormiente_gandolfo': {
    sprite: 'NPC 05', nome: 'Viandante', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Se stai andando a Monte Porzio, scordati la strada diretta.',
      'C\'è un Pokémon enorme addormentato in mezzo al Percorso 5: nessuno riesce a smuoverlo, russa che sembra un tuono.',
      'Devi passare dal Tunnel Roccioso, oltre Via dei Laghi. Più lungo, ma almeno ci si passa.',
    ],
  },
  // Maneggio dei Pratoni (Via dei Laghi, 1 gen 2027). `pokemon` = l'abitante è un
  // Pokémon: si disegna con il suo sprite di sprites/follower.
  // ── Percorso 7 e 7b (1 gen 2027) — id propri: prima usavano quelli del Percorso 3 ──
  'p7_casellante': {
    sprite: 'NPC 24', nome: 'Casellante', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'Giù per le scale trovi il bivio: a sinistra si va alla Spiaggia di Albano, a destra ad Albano Laziale.',
      'Dalla spiaggia non tornare a mani vuote: laggiù c\'è quello che serve per andare sull\'acqua.',
    ],
  },
  'p7_archeologa': {
    sprite: 'Scenziato_donna', nome: 'Archeologa', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      'Queste colonne erano qui prima dei Castelli. Secondo me ci si sfidava già allora.',
      'Il mio collega sulla pedana ha preso la cosa troppo sul serio: sono tre giorni che non scende.',
    ],
  },
  'p7_teofilo': {
    sprite: 'NPC 10', nome: 'Vecchio Camillo', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'Vengo qui perché non ci viene nessuno. Poi sei {arrivato|arrivata} tu.',
      'Nella cisterna ci si specchiavano le legioni. Adesso ci si specchia Silvio, quello che parla con l\'acqua.',
    ],
  },
  'p7b_contadina': {
    sprite: 'NPC 14', nome: 'Sora Agnese', direzione: 'est', movimento: 'fisso',
    dialogo: [
      'Mio marito Ovidio fa il cattivo, ma se lo batti diventa un agnellino.',
      'Strada alta o strada bassa, alla spiaggia ci arrivi lo stesso. Quella bassa ha più erba... e più zanne.',
    ],
  },
  'p7b_pescatore': {
    sprite: 'trainer_FISHERMAN', nome: 'Pescatore', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'La canna ce l\'hai nella Borsa. Guarda verso l\'acqua e usala, oppure assegnala a SELECT. Quando vedi il "!", premi A e tira!',
      'Da qui il lago sembra fermo. Poi ci metti la lenza e capisci chi comanda.',
      'In fondo alle scale c\'è la Spiaggia di Albano. Porta un costume e qualche Pozione.',
    ],
  },
  /* ── Percorsi 2, 4, 5 e Frascati Nord rifatti (1 gen 2027) ── */
  'p2_vignaiolo': {
    sprite: 'NPC 25', nome: 'Sor Righetto', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Queste vigne le piantò mio nonno. Il vino lo faccio io, i danni li fanno gli Oddish.',
      'Da qui hai due strade: su dritto per i campi, oppure a destra, girando attorno alle colline. Arrivano tutte e due a Grottaferrata.',
    ],
  },
  'p4_scalpellino': {
    sprite: 'NPC 27', nome: 'Mastro Ilario', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Peperino! Pietra di vulcano, grigia come il mio umore il lunedì. Mezza Marino è uscita da questa cava.',
      'Le due guglie non le tocco: le ha lasciate mio padre, per far vedere quanto era alta la collina prima di noi.',
    ],
  },
  'p4_fungarola': {
    sprite: 'NPC 14', nome: 'Nunziata', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'Cerco porcini. Finora ho trovato due Shroomish e un ombrello.',
      'Giù in fondo al sentiero c\'è una radura tranquilla. Tranquilla finché non ci arriva quello con la bici.',
    ],
  },
  'p5_astronoma': {
    sprite: 'NPC_RAGAZZA', nome: 'Stella', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Hai visto i fiori? I rossi sono sette, messi proprio come l\'Orsa Maggiore. Li ho piantati io, una primavera alla volta.',
      'Di notte li guardo da lassù, dall\'Osservatorio. Coi telescopi veri guardano il cielo. Io guardo il prato.',
    ],
  },
  'p5_vignaiola': {
    sprite: 'NPC 26', nome: 'Sora Agnese', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Uva di Monte Porzio, l\'ultima della stagione! Assaggiane una, offre la casa.',
      'Più giù c\'è un recinto con lo stagno. Lo teniamo aperto: ai Pokémon selvatici piace bere in compagnia.',
    ],
  },
  'fra_nord_giardiniere': {
    sprite: 'NPC 24', nome: 'Giardiniere', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Giardino all\'italiana: vuol dire che ogni siepe è dritta e la mia schiena no.',
      'Al centro c\'è un angolo tutto chiuso. Si entra da sotto, non saltare le siepi che poi le ripoto io.',
    ],
  },
  /* ── Percorsi 8, 10 e 12 rifatti (1 gen 2027) ── */
  'p8_ostessa': {
    sprite: 'NPC 14', nome: 'Sora Marisa', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Accomodati! Pane casereccio, porchetta calda e vino per chi ha l\'età. Per i Pokémon le briciole.',
      'Nelle valli sotto il ponte si scende dalle scale. A sinistra c\'è la grotta, a destra il bosco. I golosi restano qui.',
    ],
  },
  'p8_guardiaparco': {
    sprite: 'NPC 20_guards', nome: 'Guardiaparco', direzione: 'est', movimento: 'fisso',
    dialogo: [
      'Parco Chigi. Gli alberi più vecchi erano già vecchi quando mio nonno era giovane.',
      'In fondo al bosco c\'è un escursionista che fa la guardia a un angolo. Non è autorizzato, ma picchia duro.',
    ],
  },
  'p8_muratore': {
    sprite: 'NPC 12', nome: 'Muratore', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      'Tre ordini di archi, e in guerra l\'hanno buttato giù. L\'hanno rifatto uguale, sasso su sasso.',
      'Sotto passa il fiume, sopra passi tu. Con un Pokémon che sa usare Surf puoi fare tutte e due.',
    ],
  },
  'p10_maestro': {
    sprite: 'NPC 10', nome: 'Maestro infioratore', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'A giugno, a Genzano, la strada diventa un tappeto di petali. Questa piazza è la prova generale.',
      'Se vuoi vedere il pezzo grosso, prendi la scala accanto al labirinto: di lassù si vede una Poké Ball intera.',
    ],
  },
  'p10_giardiniere': {
    sprite: 'NPC 17', nome: 'Giardiniere', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Ho potato queste siepi io. Sono entrato a marzo e sono uscito ad aprile.',
      'Un consiglio: se ti senti vicino alla fontana, probabilmente devi tornare indietro.',
    ],
  },
  'p10_fioraia': {
    sprite: 'NPC 26', nome: 'Fioraia', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      'I rossi vogliono sole, i bianchi vogliono pazienza. I Pokémon Erba vogliono tutti e due.',
      'Carmela sta al filare qui a sinistra. Non farti ingannare dal cestino: lotta come una tempesta.',
    ],
  },
  'p10_bambina': {
    sprite: 'NPC 02', nome: 'Nina', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'Da quassù si capisce che è una Poké Ball! Dal basso sembrava un pasticcio.',
      'Il professore conta i petali uno per uno. Io ogni tanto ne sposto uno.',
    ],
  },
  'p12_fragolaio': {
    sprite: 'NPC 09', nome: 'Fragolaio', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Fragole di Nemi, piccole così e buone il doppio. Il segreto è la terra del vulcano.',
      'Mia moglie Genoveffa sta di guardia in mezzo ai campi. Se ti chiede delle fragole mancanti, tu non sai niente.',
    ],
  },
  'p12_archeologa': {
    sprite: 'Scenziato_donna', nome: 'Archeologa', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Questa è la strada che portava al tempio sul monte. Le pietre sono ancora quelle.',
      'I pellegrini si fermavano qui a metà salita. Anche noi, ma noi lo chiamiamo "scavo".',
    ],
  },
  'p12_pellegrina': {
    sprite: 'NPC 08', nome: 'Pellegrina', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      'Sono partita dal casello stamattina. Il santuario è in cima: da qui sembra vicino, ed è una bugia.',
      'Lo Specchio di Diana dicono che mostri la verità. A me ha mostrato che mi serve un paio di scarpe.',
    ],
  },
  'p12_cavatore': {
    sprite: 'NPC 15', nome: 'Cavatore', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'Vedi quei sassi? Vanno presi nell\'ordine giusto: prima rompi la roccia, poi spingi il masso con Forza.',
      'Dietro c\'è un prato dove non va mai nessuno. E quando non va mai nessuno, qualcosa resta per terra.',
    ],
  },
  'npc_maneggio_stalliere': {
    sprite: 'NPC 24', nome: 'Stalliere', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'Questo è il Maneggio dei Pratoni. I Ponyta galoppano qui da quando mio nonno era ragazzo.',
      'La criniera scotta solo chi non gli piace. Avvicinati piano e fatti annusare.',
      'Gelsomino, là in mezzo, sfida chiunque entri in campo. E Iole, su al fienile, non fa toccare niente a nessuno.',
    ],
  },
  'npc_maneggio_bambina': {
    sprite: 'NPC 02', nome: 'Nina', direzione: 'ovest', movimento: 'fisso',
    dialogo: [
      'Guarda come corrono! Quello a sinistra si chiama Fulmine, quello a destra Pagnotta.',
      'Pagnotta una volta ha mangiato il mio panino. Ma l\'ho perdonato.',
    ],
  },
  'npc_maneggio_ponyta_1': {
    pokemon: 'ponyta', nome: 'Fulmine', direzione: 'est', movimento: 'random',
    dialogo: ['Fulmine scuote la criniera di fuoco e scalpita: vorrebbe correre fino al lago!'],
  },
  'npc_maneggio_ponyta_2': {
    pokemon: 'ponyta', nome: 'Pagnotta', direzione: 'ovest', movimento: 'random',
    dialogo: ['Pagnotta ti annusa lo zaino. Forse cerca un panino.'],
  },
  'npc_gigante_dormiente_laghi': {
    sprite: 'trainer_HIKER', nome: 'Escursionista', direzione: 'nord', movimento: 'fisso',
    dialogo: [
      'Il Tunnel Roccioso, proprio qui davanti, è l\'unica strada rimasta per Monte Porzio.',
      'Quella sul Percorso 5 è bloccata da un colosso che dorme della grossa: nessuno ha il coraggio di svegliarlo.',
      'Dicono che serva qualcosa di speciale per farlo alzare. Io intanto vado di qua.',
    ],
  },
  // Terzo cartello vivente (richiesta esplicita di Luca, 10 ott 2026):
  // mancava a Marino, l'altra città che confina col Percorso 5.
  'npc_gigante_dormiente_marino': {
    sprite: 'NPC 21', nome: 'Pescatore', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Se vai verso Monte Porzio, lascia perdere il Percorso 5.',
      'C\'è un Pokémon enorme che dorme in mezzo alla strada — nessuno è mai riuscito a svegliarlo.',
      'Passa dal Tunnel Roccioso, oltre Via dei Laghi: più lungo, ma almeno ci arrivi.',
    ],
  },

  // Blocco stradale del Team GdF verso Genzano (sess. 28 set 2026, richiesta
  // esplicita di Luca): tre grunt in fila bloccano il passaggio "per la Sagra
  // della Porchetta" — la scusa vera è guadagnare tempo. Spariscono da soli
  // (gate:true, condizione:sagra_ariccia_finita) appena vinci l'8ª... anzi la
  // 7ª palestra (Ariccia stessa): il gioco non lo dice mai esplicitamente,
  // il giocatore lo scopre solo continuando ad avanzare.
  'grunt_sagra_1': {
    sprite: 'GdF_grunt_donna', nome: 'Marcellina', direzione: 'est', movimento: 'fisso',
    dialogo: ['Alt! Nessuno passa: prima la Sagra della Porchetta, poi tutto il resto.'],
  },
  'grunt_sagra_2': {
    sprite: 'GdF_grunt_uomo', nome: 'Aristide', direzione: 'est', movimento: 'fisso',
    dialogo: ['Hai sentito il collega? La porchetta viene prima di tutto. Levate!'],
  },
  'grunt_sagra_3': {
    sprite: 'GdF_grunt_donna', nome: 'Veronica', direzione: 'est', movimento: 'fisso',
    dialogo: ['Genzano può aspettare. Qui si mangia.'],
  },

  /* ── Zona Safari — ingresso a pagamento (world Castelli_lasthree) ──
     npc_ingresso_safari fa pagare il biglietto (pagaIngressoSafari, app.js) e
     setta stato.flags.safari_pagato; guardia_safari (gate:true su Tiled,
     condizione:"safari_pagato") blocca il varco finché non è pagato. ── */
  'npc_ingresso_safari': {
    sprite: 'NPC 15', nome: 'Custode della Riserva', direzione: 'sud', movimento: 'fisso',
    azione: 'pagaIngressoSafari',
  },
  'guardia_safari': {
    sprite: 'NPC 11', nome: 'Guardia', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Alt! Prima devi pagare il biglietto d\'ingresso al custode.'],
  },

  /* ── Rifugio CoTrAL di Rocca di Papa — cutscene con Baso (sess. 12 set
     2026): tutti questi marcatori sono type:'npc' (non 'trainer'), anche
     Marcello e i 2 grunt "forti", apposta — un oggetto 'trainer' normale
     sarebbe sfidabile a sé stante premendo [A] (bypassando la doppia con
     Baso), quindi qui restano solo decorativi/dialogo: la VERA lotta parte
     solo da _cutsceneBasoCotralRocca (js/map.js), che legge le squadre da
     DATI_TRAINER direttamente, senza passare da _avviaLottaTrainer. ── */
  // Prima della cutscene è irraggiungibile (movimento bloccato); dopo la
  // vittoria (cotral_rocca_boss_sconfitto) resta qui, interagibile con un
  // semplice promemoria — la scena vera parte parlando con GIANLUCA, non con
  // lui (vedi gianluca_cotral_rocca sotto + interagisciGianlucaCotralRocca in
  // app.js). Sparisce insieme a Gianluca solo a epilogo concluso
  // (cotral_rocca_finale — narrativamente riaccompagna Gianluca a casa).
  // ATTENZIONE: gate/condizione/noTestBypass per QUESTI NPC vivono sulle
  // proprietà dell'oggetto Tiled (Rifugio_cotral_rocca.tmj/.tmx), non qui —
  // _creaNpcStato() legge ev.props, mai i campi di dati/npc.js. Metterli qui
  // (errore commesso e corretto sess. 12 set 2026: "schermo nero ma non
  // sparisce nessuno") non ha ALCUN effetto sulla visibilità.
  'baso_rocca_cutscene': {
    sprite: 'trainer_ELITEFOUR_Bruno', nome: 'Baso', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciBasoCotralRocca',
  },
  'cotral_marcello_rocca_npc': {
    sprite: 'Luogotenente_Cotral_Osservatorio', nome: 'Marcello', direzione: 'sud', movimento: 'fisso',
    dialogo: ['(Marcello è troppo preso dalla discussione con Baso per notarti.)'],
  },
  'cotral_grunt_forte_1_npc': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Addetto Scelto', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Non è ancora il momento. Aspetta il tuo turno.'],
  },
  'cotral_grunt_forte_2_npc': {
    sprite: 'Grunt_Cotral_donna', nome: 'Addetta Scelta', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Non è ancora il momento. Aspetta il tuo turno.'],
  },
  // Grunt decorativi (solo scenografia, "tutta la gente è lì" — richiesta di
  // Luca): spariscono insieme al resto quando la cutscene finisce.
  'cotral_grunt_deco_1': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Olimpio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Non hai visto niente.'],
  },
  'cotral_grunt_deco_2': {
    sprite: 'Grunt_Cotral_donna', nome: 'Desolina', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Non hai visto niente.'],
  },
  'cotral_grunt_deco_3': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Erminio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Non hai visto niente.'],
  },
  // Visibile fin dall'inizio (ostaggio, parte della scenografia della
  // cutscene — "c'è anche Gianluca" nella specifica di Luca), RESTA visibile
  // anche dopo la vittoria (a differenza di Marcello/grunt, che spariscono
  // subito): parlargli è ciò che fa scattare l'epilogo vero (Baso si avvicina
  // e ringrazia, vedi _epilogoBasoCotralRocca in js/map.js). Sparisce insieme
  // a Baso solo a epilogo concluso (cotral_rocca_finale).
  'gianluca_cotral_rocca': {
    sprite: 'Gianluca Funivia', nome: 'Gianluca', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciGianlucaCotralRocca',
  },

  /* ── Colonna (città finale, post-Lega — sess. 14 set 2026) ── */

  // Gate: bloccano il passaggio finché non si è finita la Lega ("Colle
  // Sant'Andrea bloccato per la partita di calcio", richiesta di Luca —
  // condizione condivisa con tutto il resto del post-game). Nessun
  // noTestBypass: sono gate "mondani", non fanno parte di una scena da
  // testare — MODALITA_TEST li salta come tutti gli altri gate semplici.
  'gate_colonna_calcio_1': {
    sprite: 'NPC 22', nome: 'Candida', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Non si passa: il Colle Sant\'Andrea è bloccato per la partita di calcio!', 'Torna dopo aver finito la Lega, magari le cose si saranno calmate.'],
    gate: true, condizione: 'legaCompletata',
  },
  'gate_colonna_calcio_2': {
    sprite: 'NPC 24', nome: 'Venceslao', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Anche da qui è bloccato, eh! Il Colle Sant\'Andrea è tutto occupato per la partita.', 'Prova a tornare quando avrai finito con la Lega.'],
    gate: true, condizione: 'legaCompletata',
  },

  // Market e Erborista (dentro pokemon-castelli-poke_market_colonna.tmj).
  'pokemon market venditore colonna': {
    sprite: 'NPC 26', nome: 'Marzia', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market di Colonna! Qui trovi solo roba seria, da fine avventura.'],
    azione: 'apriMarketColonna',
  },
  'erborista colonna': {
    sprite: 'Erborista_colonna', nome: 'Erborista', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Niente batte i vecchi rimedi di una volta: amari, ma funzionano sempre.'],
    azione: 'apriErboristaColonna',
  },
  // Mercante delle MT (2 dic 2026, richiesta esplicita di Luca; dal 3 dic
  // 2026 sta al Grande Magazzino, 4° piano, non più nel market di Colonna —
  // l'id 'mercante mt colonna' è rimasto per non rompere i riferimenti): un NPC
  // dedicato che vende SEMPRE E SOLO MT, tutte le 56 del gioco in un unico
  // posto, a prezzo pieno (10.000₽ l'una — vedi js/data.js mk-colonna-mt).
  // Le MT restano comunque anche nel market normale (mk-colonna) per chi
  // le trova lì per caso, ma qui c'è la selezione completa garantita.
  'mercante mt colonna': {
    sprite: 'NPC 24', nome: 'Collezionista di MT', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Qui dentro ho ogni Mossa Tecnica esistente, non me ne manca una. Certo, non le regalo!'],
    azione: 'apriMercanteMTColonna',
  },

  /* ── Gate di Colonna 2 (19 ott 2026, richiesta esplicita di Luca): 4 NPC
     piazzati da Luca lungo il bordo nord, condividevano per errore l'id
     del "Tifoso della Lega" generico (npc.js sotto) — ora 4 id propri.
     NON dicono il motivo vero del blocco (voluto): solo "non si può
     passare". Si tolgono da soli (gate:true) quando TUTTE le condizioni
     sono vere insieme: Kyogre E Groudon catturati (Pokédex, molto più
     semplice da controllare che "hai fatto l'episodio X") + la cutscene
     di Maso/Zapdos a Percorso Monte Po 3 completata. ── */
  // Non sono più gate (richiesta esplicita di Luca, 25 ott 2026: "là non mi
  // servono", convertiti in gente comune che chiacchiera o regala oggetti).
  'colonna2_gate_1': {
    sprite: 'NPC 28', nome: 'Signora', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Colonna è tranquilla, sai? Dopo tutto quel trambusto con la Lega, finalmente si respira.'],
  },
  'colonna2_gate_2': {
    sprite: 'NPC 30', nome: 'Passante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Nun ce crederai, ma quelli der CoTrAL se so\' fatti vedè puro da queste parti...', 'Mah, so\' solo voci, eh.'],
  },
  'colonna2_gate_3': {
    sprite: 'NPC 19', nome: 'Signore', direzione: 'sud', movimento: 'fisso',
    azione: 'regaloColonna2Gate3',
    dialogo: ['Tiè, pija questa, che te po\' sempre servì!'],
  },
  'colonna2_gate_4': {
    sprite: 'NPC 10', nome: 'Anziano', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ar me tempo, Colonna era solo quattro case e un campo.', 'Mo guarda che è diventata, co\' tutti sti allenatori in giro!'],
  },

  // NPC che parlano della Lega (semplice colore, sess. 14 set 2026).
  'colonna_npc_lega_1': {
    sprite: 'NPC 12', nome: 'Tifoso della Lega', direzione: 'sud', movimento: 'random',
    dialogo: ['Siamo arrivati fin qui! Si sente l\'energia nell\'aria, la Lega è proprio dietro l\'angolo.'],
  },
  'colonna_npc_lega_2': {
    sprite: 'NPC 18', nome: 'Anziano di Colonna', direzione: 'sud', movimento: 'random',
    dialogo: ['Il Campione è imbattuto da anni, dicono. Ci vuole una squadra fortissima per sfidarlo.'],
  },

  // NPC che, uno alla volta, rivelano il mistero della statua CoTrAL in
  // piazza (richiesta esplicita di Luca: "a pezzi da più npc" — il
  // giocatore deve parlarci con 4/5 per farsi un'idea completa).
  'colonna_npc_cotral_lore_1': {
    sprite: 'NPC 17', nome: 'Abitante', direzione: 'sud', movimento: 'random',
    dialogo: ['Hai visto quella statua enorme in piazza? Il Team CoTrAL l\'ha tirata su dal nulla, in una notte.'],
  },
  'colonna_npc_cotral_lore_2': {
    sprite: 'NPC 04', nome: 'Abitante', direzione: 'sud', movimento: 'random',
    dialogo: ['Dicono che la salutano ogni mattina all\'alba, tutti in fila. Strano, per gente che dovrebbe occuparsi di autobus.'],
  },
  'colonna_npc_cotral_lore_3': {
    sprite: 'NPC 05', nome: 'Abitante', direzione: 'sud', movimento: 'random',
    dialogo: ['Ho sentito dire che vogliono controllare il meteo... ma che c\'entra una statua con la pioggia?'],
  },
  'colonna_npc_cotral_lore_4': {
    sprite: 'NPC 21', nome: 'Abitante', direzione: 'sud', movimento: 'random',
    dialogo: ['Prima erano solo tizi con la tuta arancione, ora si comportano come una setta. Io la piazza la evito, di sera.'],
  },
  'colonna_npc_cotral_lore_5': {
    sprite: 'NPC 14', nome: 'Abitante', direzione: 'sud', movimento: 'random',
    dialogo: ['Qualcuno dice che la statua raffigura un Pokémon leggendario. Io non ci ho mai creduto ai leggendari... ma dopo quella cosa lì, chissà.'],
  },

  /* ══════ 5 case di Colonna (19 ott 2026, richiesta esplicita di Luca):
     2 cloni di casa2 + 3 di casadoppia_luxury. NPC che parlano della Lega/
     di Colonna/"Città dei Campioni" — un NPC per casa regala un oggetto
     one-shot (ricariche totali o una MT) e alcuni danno indizi velati sui
     tipi del Superquattro, in base ai Pokémon che "possiedono" (nella
     finzione). Porte/spawn sono solo punti in Colonna_2.tmj — nessuna
     grafica disegnata da Claude, Luca posiziona lui le entrate. ══════ */

  // ── Casa piccola 1: colore puro, nessun indizio (famiglia di Colonna) ──
  'npc_colonna_casa2_1_1': {
    sprite: 'NPC 11', nome: 'Anziana', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho visto nascere questa città, prima qui c\'era solo un casale. Poi è arrivata la Lega e tutto è cambiato.'],
  },
  'npc_colonna_casa2_1_2': {
    sprite: 'NPC 19', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['A Colonna ci chiamano tutti "la Città dei Campioni", ma io un campione vero l\'ho visto solo una volta, da lontano.'],
  },
  'npc_colonna_casa2_1_5': {
    sprite: 'NPC 02', nome: 'Bambino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Da grande voglio sfidare la Lega! Ora vado a letto presto per crescere forte come i Pokémon del Superquattro.'],
  },
  'npc_colonna_casa2_1_6': {
    sprite: 'NPC 22', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Quelli della Lega non si fanno mai vedere in giro. Vivono tutti dentro, dicono, non si sa manco come sono messi di persona.'],
  },
  'npc_colonna_casa2_1_7': {
    sprite: 'NPC 22', nome: 'Signora', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Prima di sfidare la Lega, prendi un po\' di roba: non si torna indietro una volta entrati!'],
    azione: 'interagisciDonoColonnaCasa2_1',
  },

  // ── Casa piccola 2: colore + indizio velato sul tipo di "Pres" (2ª sala:
  // Drago/Elettro/Acqua) + ricompensa MT Fulmine ──
  'npc_colonna_casa2_2_1': {
    sprite: 'trainer_FISHERMAN', nome: 'Pescatore', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho sentito dire che nella 2ª sala della Lega si sente odore di salmastro, anche se siamo lontani dal mare. Boh, voci.'],
  },
  'npc_colonna_casa2_2_2': {
    sprite: 'NPC 08', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Un turista mi ha detto che ha sentito un ruggito e poi un tuono fortissimo, dalla 2ª sala. Chissà che roba tengono lì.'],
  },
  'npc_colonna_casa2_2_5': {
    sprite: 'NPC 18', nome: 'Pensionato', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ai miei tempi la Lega manco esisteva. Ora i ragazzi non pensano ad altro.'],
  },
  'npc_colonna_casa2_2_6': {
    sprite: 'NPC 19', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Dicono che il secondo della Lega abbia un Pokémon che vola e sputa fulmini insieme. Io non ci credo, ma mai dire mai.'],
  },
  'npc_colonna_casa2_2_7': {
    sprite: 'trainer_ENGINEER', nome: 'Elettricista', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Tieni, questa MT l\'ho vinta a una fiera e non mi serve. Magari a te sì, specie contro chi nuota.'],
    azione: 'interagisciDonoColonnaCasa2_2',
  },

  // ── Casadoppia Luxury 1: indizio velato su "Dema" (3ª sala: Folletto/
  // Volante/Psico) + ricompensa MT Psichico ──
  'npc_colonna_casadoppia_luxury_1_1': {
    sprite: 'trainer_GENTLEMAN', nome: 'Gentiluomo', direzione: 'sud', movimento: 'random',
    dialogo: ['Questa casa l\'ho comprata col premio della prima sfida alla Lega. Non l\'ho mai più rivinto, eh eh.'],
  },
  'npc_colonna_casadoppia_luxury_1_2': {
    sprite: 'trainer_LADY', nome: 'Dama', direzione: 'sud', movimento: 'random',
    dialogo: ['La terza sala della Lega ha un\'aria strana, quasi fatata. Ho sentito dire che chi ci entra si sente osservato dalla mente.'],
  },
  'npc_colonna_casadoppia_luxury_1_3': {
    sprite: 'NPC 17', nome: 'Collezionista', direzione: 'sud', movimento: 'random',
    dialogo: ['Il terzo membro ama i Pokémon leggeri come piume. Ne ho visto uno volare senza muovere le ali, in una foto rubata.'],
    azione: 'interagisciDonoColonnaLuxury1',
  },

  // ── Casadoppia Luxury 2: indizio velato su "Marcuois" (4ª sala: Acqua/
  // Acciaio/Psico) + ricompensa MT Palla Ombra ──
  'npc_colonna_casadoppia_luxury_2_1': {
    sprite: 'NPC 14', nome: 'Signora', direzione: 'sud', movimento: 'random',
    dialogo: ['Il quarto della Lega si veste sempre di metallo, anche fuori dalle lotte. Un tipo strano.'],
  },
  'npc_colonna_casadoppia_luxury_2_2': {
    sprite: 'NPC 10', nome: 'Pensionato', direzione: 'sud', movimento: 'random',
    dialogo: ['Dicono che l\'ultima sala prima del Campione luccichi come se fosse sott\'acqua, ma è tutta corazzata di acciaio. Strano combinato.'],
  },
  'npc_colonna_casadoppia_luxury_2_3': {
    sprite: 'NPC 21', nome: 'Antiquario', direzione: 'sud', movimento: 'random',
    dialogo: ['Qui vendo solo cose rare, ma questa te la regalo: una Palla Ombra può servire contro chi si crede invincibile.'],
    azione: 'interagisciDonoColonnaLuxury2',
  },

  // ── Casadoppia Luxury 3: indizio velato su "Captain" (1ª sala: Lotta/
  // Roccia/Buio/Terra) + ricompensa MT Gelo Raggio (per bilanciare, non per
  // coprire il tipo) ──
  'npc_colonna_casadoppia_luxury_3_1': {
    sprite: 'trainer_COOLTRAINER_M', nome: 'Allenatore', direzione: 'sud', movimento: 'random',
    dialogo: ['Il primo della Lega mena duro e non parla tanto. Un suo Pokémon pesa più di un camioncino, giuro.'],
  },
  'npc_colonna_casadoppia_luxury_3_2': {
    sprite: 'trainer_HIKER', nome: 'Minatore in pensione', direzione: 'sud', movimento: 'random',
    dialogo: ['Ho lavorato nelle cave vicino alla prima sala per anni. Si sentivano ruggiti nel buio, mai capito da dove venissero davvero.'],
  },
  'npc_colonna_casadoppia_luxury_3_3': {
    sprite: 'trainer_PICNICKER', nome: 'Viaggiatrice', direzione: 'sud', movimento: 'random',
    dialogo: ['Prima di partire per la Via Vittoria, prendi questa: il ghiaccio fa sempre comodo, pure coi caldi di agosto.'],
    azione: 'interagisciDonoColonnaLuxury3',
  },

  // NPC col look del Team CoTrAL: NON sono allenatori (type 'npc', non
  // 'trainer' — niente sfida), solo scontrosi, e camminano in giro per la
  // piazza (movimento:'random', già supportato dal motore). Richiesta
  // esplicita di Luca.
  'colonna_cotral_npc_1': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud', movimento: 'random',
    dialogo: ['Non hai niente di meglio da fare che disturbarmi?'],
  },
  'colonna_cotral_npc_2': {
    sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'sud', movimento: 'random',
    dialogo: ['Togliti dai piedi. Non abbiamo tempo per i turisti.'],
  },

  /* ── Osservatorio CoTrAL (sess. 15 set 2026) — gate/condizione vivono
     SEMPRE sulle proprietà dell'oggetto Tiled (Osservatorio_*f.tmj), MAI
     qui (lezione della sessione scorsa: "schermo nero ma non sparisce
     nessuno" — qui sotto solo sprite/dialogo/azione). ── */

  'camilla_uscita_genzano': {
    sprite: 'trainer_LEADER_Camilla', nome: 'Camilla', direzione: 'sud', movimento: 'fisso',
    dialogo: ['(Camilla sembra volerti dire qualcosa.)'],
  },
  'camilla_confronto_osservatorio': {
    sprite: 'trainer_LEADER_Camilla', nome: 'Camilla', direzione: 'sud', movimento: 'fisso',
    dialogo: ['(Camilla sta discutendo animatamente con due addetti CoTrAL.)'],
  },
  'cotral_osservatorio_grunt_ext_1': {
    sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Fermo lì. Zona non autorizzata.'],
  },
  'cotral_osservatorio_grunt_ext_2': {
    sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Non è un buon momento per fare domande.'],
  },

  // Receptionist 1F: visibile SOLO prima della rivelazione, poi sparisce e
  // basta (non "diventa" un grunt come gli altri — richiesta esplicita).
  'osservatorio_receptionist': {
    sprite: 'NPC 04', nome: 'Receptionist', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} all\'Osservatorio! Studiamo il clima dei Castelli Romani, prego, faccia pure un giro.'],
  },

  // Ricercatori "di copertura" (visibili SOLO prima della rivelazione) — 7
  // in tutto sui 3 piani, uno per ogni grunt in cui "si trasformano". Ora
  // liberi di girare (movimento:'random', bocciate le coppie ferme in
  // scatola) — stesso raggio dell'oggetto Tiled gemello.
  // I due ricercatori sotto NON sono CoTrAL (a differenza di quasi tutti gli
  // altri qui dentro): civili veri, mai coinvolti nel complotto — servono a
  // seminare il dubbio sui leggendari-uccello e il meteo (richiesta esplicita
  // di Luca, sess. 28 set 2026: "iniziamo a mettere il dubbio").
  'osservatorio_ricercatore_1f_a': { sprite: 'trainer_SCIENTIST', nome: 'Ricercatore', direzione: 'sud', movimento: 'random', dialogo: [
    'Stiamo analizzando le anomalie di temperatura di quest\'anno. Dati interessanti, devo dire.',
    'Sa una cosa strana? Studiando i leggendari abbiamo capito che alcuni uccelli influenzano il meteo. Zapdos, per dirne uno, si aggira spesso qui intorno a Monte Porzio.',
    'Se qualcuno riuscisse a "convincerlo" a restare... potrebbe pilotare il tempo a piacimento. Per fortuna è solo teoria, eh.',
  ] },
  'osservatorio_ricercatore_1f_b': { sprite: 'Scenziato_donna', nome: 'Ricercatrice', direzione: 'sud', movimento: 'random', dialogo: ['Abbiamo installato nuovi sensori pluviometrici. Presto sapremo di più.'] },
  'osservatorio_ricercatore_1f_c': { sprite: 'trainer_SUPERNERD', nome: 'Ricercatore', direzione: 'sud', movimento: 'random', dialogo: ['Il direttore è molto impegnato ultimamente. Riunioni su riunioni.'] },
  'osservatorio_ricercatore_2f_a': { sprite: 'Scenziato_donna', nome: 'Ricercatrice', direzione: 'sud', movimento: 'random', dialogo: [
    'Il secondo piano è dedicato all\'analisi dei dati satellitari.',
    'Tra noi ricercatori è quasi una leggenda: certi uccelli leggendari — mica solo Zapdos — sembrano legati a pioggia, sole e temporali.',
    'Chissà chi, prima o poi, ci proverà davvero a sfruttarlo. Sarebbe una follia. Ma anche un\'occasione enorme.',
  ] },
  'osservatorio_ricercatore_2f_b': { sprite: 'trainer_SCIENTIST', nome: 'Ricercatore', direzione: 'sud', movimento: 'random', dialogo: ['Quelle statue? Un regalo del direttore. Un po\' stravagante, lo ammetto.'] },
  'osservatorio_ricercatore_3f_a': { sprite: 'Scenziato_donna', nome: 'Ricercatrice', direzione: 'sud', movimento: 'random', dialogo: ['Quassù teniamo gli strumenti più sensibili. Non tocchi nulla, per favore.'] },
  'osservatorio_ricercatore_luogotenente': { sprite: 'NPC 28', nome: 'Direttrice', direzione: 'sud', movimento: 'random', dialogo: ['Sono la responsabile di questo piano. Se ha domande sul clima, chieda pure pubblicazioni ufficiali.'] },

  // Grunt CoTrAL "veri" (visibili SOLO dopo la rivelazione, finché non
  // vengono battuti — vedi _checkOsservatorioGruntTrigger, ora 2 CONTRO 1
  // con Camilla alleata, ognuno solo e libero di girare).
  'cotral_osservatorio_1f_a': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud', movimento: 'random', dialogo: ['Il rifugio è scoperto. Fatti sotto, se hai il coraggio.'] },
  'cotral_osservatorio_1f_b': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'sud', movimento: 'random', dialogo: ['Non dovevi vedere niente di tutto questo.'] },
  'cotral_osservatorio_1f_c': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud', movimento: 'random', dialogo: ['Qui dentro comandiamo noi, ricordatelo.'] },
  'cotral_osservatorio_2f_a': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'sud', movimento: 'random', dialogo: ['Sei {arrivato|arrivata} più a fondo di chiunque altro. Fin qui, però.'] },
  'cotral_osservatorio_2f_b': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud', movimento: 'random', dialogo: ['La statua non è un semplice ornamento, sai? Ma questo non ti riguarda.'] },
  'cotral_osservatorio_3f_a': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'sud', movimento: 'random', dialogo: ['Ultimo piano, ultima possibilità di andartene.'] },
  // Fermo immobile: si parla con lui per iniziare la lotta (azione), NON ha
  // un dialogo di saluto separato — dati.dialogo_prima (DATI_TRAINER) è già
  // la battuta pre-lotta, mostrarne un'altra qui la duplicherebbe.
  // Bug segnalato da Luca (19 ott 2026): sprite invisibile sulla mappa.
  // 'Capo_Cotral.png' esiste solo nella vecchia cartella 'OW_Trainer_sprite/'
  // (mai migrata, non indicizzata in NPC_SPRITE_INDEX) — il motore non lo
  // trovava mai. Sostituito con lo stesso sprite già usato per lei in
  // combattimento (dati/trainer.js, 'Luogotenente_Cotral_Osservatorio'),
  // già al posto giusto e indicizzato.
  'cotral_osservatorio_luogotenente': { sprite: 'Luogotenente_Cotral_Osservatorio', nome: 'Francesca', direzione: 'sud', movimento: 'fisso', azione: 'interagisciLuogotenenteOsservatorio' },

  // Ricercatori "ignari" (sess. 15 set 2026): NON diventano mai grunt,
  // sempre presenti (nessun gate), solo la battuta cambia dopo la
  // rivelazione — vedi interagisciRicercatoreIgnaro1f/2f/3f in app.js.
  'osservatorio_ricercatore_ignaro_1f': { sprite: 'trainer_SCIENTIST', nome: 'Ricercatore', direzione: 'sud', movimento: 'random', azione: 'interagisciRicercatoreIgnaro1f' },
  'osservatorio_ricercatore_ignaro_2f': { sprite: 'Scenziato_donna', nome: 'Ricercatrice', direzione: 'sud', movimento: 'random', azione: 'interagisciRicercatoreIgnaro2f' },
  'osservatorio_ricercatore_ignaro_3f': { sprite: 'trainer_SUPERNERD', nome: 'Ricercatore', direzione: 'sud', movimento: 'random', azione: 'interagisciRicercatoreIgnaro3f' },

  // Boss CoTrAL (2F): la battuta minacciosa a distanza (_checkOsservatorioBossTrigger)
  // resta come primo assaggio; la lotta finale vera è una cutscene a parte
  // (_cutsceneBossFinaleOsservatorio in map.js, sess. 18 set 2026), niente
  // azione qui — il boss non si interagisce col tasto [A], parte tutto dal
  // rettangolo trigger piazzato da Luca su Osservatorio_2f.tmj.
  // Sprite/nome corretti il 6 ott 2026: l'oggetto Tiled su Osservatorio_2f
  // è type:'npc' (non 'trainer'), quindi lo sprite in battaglia usa QUESTA
  // voce (DATI_NPC), non dati/trainer.js — prima la modifica a trainer.js
  // non aveva alcun effetto visibile sulla mappa.
  'cotral_boss_osservatorio': {
    sprite: 'trainer_RIVAL', nome: 'Tom', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Non hai idea di cosa stiamo per scatenare. Ma questo... è un discorso per un\'altra volta.'],
  },
  // Comparse della cutscene finale del boss (sess. 18 set 2026): 3 ricercatori
  // + 2 grunt che ascoltano il Comandante mentre spiega il piano meteo, tutti
  // fissi, nessuna azione/dialogo proprio — sono scenografia della cutscene,
  // non NPC interagibili. Compaiono/spariscono insieme al boss stesso (stesso
  // flag sintetico 'osservatorio_boss_area_attiva', vedi map.js).
  'osservatorio_boss_ricercatore_1': { sprite: 'trainer_SCIENTIST', nome: 'Ricercatore', direzione: 'sud' },
  'osservatorio_boss_ricercatore_2': { sprite: 'Scenziato_donna', nome: 'Ricercatrice', direzione: 'sud' },
  'osservatorio_boss_ricercatore_3': { sprite: 'trainer_SUPERNERD', nome: 'Ricercatore', direzione: 'sud' },
  'osservatorio_boss_grunt_1': { sprite: 'Grunt_Cotral_uomo', nome: 'Addetto CoTrAL', direzione: 'sud' },
  'osservatorio_boss_grunt_2': { sprite: 'Grunt_Cotral_donna', nome: 'Addetta CoTrAL', direzione: 'sud' },

  /* -- Ristorante dei Laghi (ex "Motel Cove Lily", estratto da pret/pokeemerald,
     rinominato 6 ott 2026 su richiesta di Luca), collegato a Via dei Laghi:
     1 receptionist al piano terra + 7 ospiti al piano di sopra (locande sopra
     il ristorante), solo chiacchiere, nessuna azione speciale. -- */
  'npc_ristorante_laghi_1f_1': {
    sprite: 'NPC 06', nome: 'Oste', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Ristorante dei Laghi! Le camere sono di sopra, fai pure con comodo.'],
  },
  'npc_ristorante_laghi_2f_1': {
    sprite: 'NPC 17', nome: 'Ospite', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Che pace qui vicino al lago... torno sempre volentieri in questo motel.'],
  },
  'npc_ristorante_laghi_2f_2': {
    sprite: 'NPC 12', nome: 'Ospite', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Domani vorrei fare un giro sul lago, se il tempo regge.'],
  },
  'npc_ristorante_laghi_2f_3': {
    sprite: 'NPC 14', nome: 'Ospite', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Le lenzuola qui sono morbidissime, dormirei una settimana.'],
  },
  'npc_ristorante_laghi_2f_4': {
    sprite: 'NPC 21', nome: 'Ospite', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Sto scrivendo delle cartoline... non so ancora a chi mandarle.'],
  },
  'npc_ristorante_laghi_2f_5': {
    sprite: 'NPC 21', nome: 'Ospite', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho sentito dire che qui vicino si possono incontrare Pokémon rari. Sarà vero?'],
  },
  'npc_ristorante_laghi_2f_6': {
    sprite: 'NPC 08', nome: 'Ospite', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Viaggio sempre con la mia squadra al completo, non si sa mai.'],
  },
  'npc_ristorante_laghi_2f_7': {
    sprite: 'NPC 13', nome: 'Ospite', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il check-out è a mezzogiorno, ma per fortuna ho ancora un po\' di tempo.'],
  },

  /* -- Erboristeria di Lavaridge (estratta da pret/pokeemerald, collegata a
     Percorso 9, sess. 5 ott 2026): 2 avventori + 1 erborista dietro il
     bancone (market vero, mk-herbshop in js/data.js). -- */
  'npc_lavaridgetown_herbshop_1': {
    sprite: 'NPC 28', nome: 'Erborista', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta}! Qui trovi le cure migliori e qualche oggetto raro per i tuoi Pokémon... a un prezzo adeguato, eh.'],
    azione: 'apriMarketErboristeria',
  },
  'npc_lavaridgetown_herbshop_2': {
    sprite: 'NPC 11', nome: 'Avventrice', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Le erbe di qui costano un occhio della testa, ma funzionano meglio di qualunque pozione da discount.'],
  },
  'npc_lavaridgetown_herbshop_3': {
    sprite: 'NPC 19', nome: 'Avventore', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho sentito che certi oggetti qui dentro potenziano le mosse di un tipo preciso. Costano una fortuna, però.'],
  },

  /* -- Dojo di Saffron: 2 oggetti Tiled originariamente "a terra" (item
     ball) lasciati come semplici cartelli/decorazione, non collegati a
     nessun oggetto vero per ora. -- */
  'npc_saffroncity_dojo_6': {
    sprite: 'NPC 08', nome: '', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Un vecchio trofeo del Dojo, pieno di polvere.'],
  },
  'npc_saffroncity_dojo_7': {
    sprite: 'NPC 08', nome: '', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Un altro trofeo, ancora più vecchio.'],
  },

  /* ── NPC case generiche Marino/Percorso 5 (sess. 5 ott 2026): tutti nominano Matilde, figura nota del paese ── */
  'npc_marino_casa1_1_1': {
    sprite: 'NPC 03', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Matilde ha previsto la pioggia guardando le anatre. Adesso le guardo pure io, ma a me dicono solo «qua».'],
  },
  'npc_marino_casa2_4_1': {
    sprite: 'NPC 05', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho pescato un Magikarp. L\'ho ributtato. L\'ho ripescato. Ormai ci salutiamo.'],
  },
  'npc_marino_casa3_4_1': {
    sprite: 'NPC 03', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Cerco casa a mio cugino, ma con vista lago. Lui soffre il mare. Gliel\'ho detto che è un lago.'],
  },
  'npc_marino_casa4_3_1': {
    sprite: 'NPC 04', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['La sera chiudo le persiane presto. Da quando girano quelli in divisa non mi sento tranquilla.'],
  },
  'npc_marino_casa5_1_1': {
    sprite: 'NPC 05', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Matilde, da ragazza, giura di aver visto qualcosa di enorme uscire dal lago. E lei non è una che giura.'],
  },
  'npc_marino_casa6_1_1': {
    sprite: 'NPC 06', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Stasera spaghetti alla marinara. Marinara, Marino... no? Vabbè, a casa mia ridono.'],
  },
  'npc_marino_casa7_1_1': {
    sprite: 'NPC 07', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ho scavato in cantina per allargarla e ho trovato un tempio antico. Adesso non ho più la cantina.'],
  },
  'npc_marino_casa8_1_1': {
    sprite: 'NPC 08', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Studio per diventare Capopalestra. Per ora so benissimo la parte in cui si consegna la medaglia.'],
  },
  'npc_marino_casapiccola_3_1': {
    sprite: 'NPC 22', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['La casa è piccola, ma ci stiamo in due: io e uno Snubbull che russa per quattro.'],
  },
  'npc_marino_casa2_5_1': {
    sprite: 'NPC 10', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Vedi quel grappolo sullo stemma del paese? Il modello era di mio nonno. Il grappolo, dico.'],
  },
  'npc_marino_casa5_2_1': {
    sprite: 'NPC 11', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Un Pokémon capisce subito chi gli vuole bene. I mariti, invece, ci mettono di più.'],
  },
  'npc_percorso_5_casa2_1_1': {
    sprite: 'NPC 12', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Faccio il bagnino al lago. D\'inverno sorveglio la vasca di casa: tutto tranquillo.'],
  },
  'npc_percorso_5_casa7_1_1': {
    sprite: 'NPC 13', nome: 'Abitante', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Sono uscito a correre e ho sbattuto contro uno Snorlax. Lui non se n\'è nemmeno accorto.'],
  },

  /* ── 3 case di Rocca di Papa (sess. 14 ott 2026, richiesta esplicita di
     Luca): 7 NPC su leggendario di ghiaccio/Baso e Gianluca/scavatori
     sospetti — vedi MAPPE in js/map.js per le 3 mappe clonate. ── */
  'npc_rocca_di_papa_casa2_1_1': {
    sprite: 'NPC 08', nome: 'Mariuccia', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Di notte, in cima alla Rocca, a volte si vede un\'ombra bianco-azzurra sfiorare le nuvole.',
      'I vecchi dicono che è un guardiano di ghiaccio che veglia su questo posto da sempre.',
    ],
  },
  'npc_rocca_di_papa_casa2_1_2': {
    sprite: 'NPC 10', nome: 'Nonno Beppe', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il Capopalestra Baso allena i ragazzi del paese gratis, la domenica. Un pezzo d\'uomo, altro che Medaglia.'],
  },
  'npc_rocca_di_papa_casa2_2_1': {
    sprite: 'NPC 07', nome: 'Guido', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Gianluca è tornato a far funzionare la funivia, finalmente. Dopo quello che gli è successo, ci voleva coraggio.'],
  },
  'npc_rocca_di_papa_casa2_2_2': {
    sprite: 'NPC 19', nome: 'Amerigo', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Da qualche settimana si sentono rumori strani di notte, dalla montagna. Scavi, pare.',
      'Ho visto tipi con tute mimetiche salire verso la Grotta del Vulcano. Non mi è piaciuto per niente.',
    ],
  },
  'npc_rocca_di_papa_casadoppia_luxury_1_1': {
    sprite: 'NPC 14', nome: 'Ottavia', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Mio nonno giurava di aver visto un uccello di ghiaccio sopra il lago gelato della funivia. Nessuno gli ha mai creduto.'],
  },
  'npc_rocca_di_papa_casadoppia_luxury_1_2': {
    sprite: 'NPC 12', nome: 'Ingegner Volpi', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Chiunque stia scavando nella montagna, non lo fa per hobby. Troppi camion, troppo silenzio su cosa trasportano.',
      'Se fossi in te, starei alla larga da certe zone finché non si capisce di cosa si tratta.',
    ],
  },
  'npc_rocca_di_papa_casadoppia_luxury_1_3': {
    sprite: 'NPC 11', nome: 'Nonna Settimia', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Baso e Gianluca si conoscono da quando erano bambini. Quando uno dei due è nei guai, l\'altro non lo lascia mai solo.'],
  },

  // Baso "fuori dal ring" (sess. 14 ott 2026, richiesta esplicita di Luca):
  // NPC a sé, separato dal trainer della palestra — consiglio su Monte Cavo
  // + secondo regalo starter, tutta la logica in interagisciBaso (js/app.js).
  // Piazzalo vicino alla palestra di Rocca di Papa (fuori o nell'atrio).
  'baso_consiglio': {
    sprite: 'trainer_ELITEFOUR_Bruno', nome: 'Baso', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciBaso',
  },

  // I 3 luogotenenti in cameo al Rifugio di Marino (sess. 14 ott 2026,
  // cutscene 'rifugio_marino_boss_intro'): qui NON si combattono, hanno già
  // le loro lotte vere altrove in città (Castel Gandolfo/Museo di Nemi/
  // Abbazia di San Nilo) — type:'npc' apposta, non 'trainer'. Spariscono
  // insieme a Lorenzo e ai Grunt a fine scena (gate su gdf_marino_boss_sconfitto).
  'Luogotenente Ginevra': {
    sprite: 'Luogotenente_GdF_3', nome: 'Ginevra', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Il Capo è impegnato in questo momento.'],
  },
  'Luogotenente Fernando': {
    sprite: 'Luogotenente_GdF_1', nome: 'Fernando', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Il Capo è impegnato in questo momento.'],
  },
  'Luogotenente Michela': {
    sprite: 'Luogotenente_GdF_2', nome: 'Michela', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Il Capo è impegnato in questo momento.'],
  },

  // Piano 9 di Antro Kyogre (sess. 14 ott 2026): Matilde e Isa (già
  // Capopalestra altrove, qui solo cameo — stessi sprite dei loro
  // trainer_id 'gym_leader_palestra marino'/'gym_leader_palestra ariccia')
  // discutono col giocatore mentre il Comandante GdF ("boss gdf" = Lorenzo,
  // stesso sprite del suo trainer_id 'gdf_capo_marino'/'gdf_boss_grotta_
  // vulcano') ruba Kyogre con una Masterball — vedi cutscene
  // 'antro_kyogre_9_matilde_isa' in dati/cutscene.js. Tutti e tre type:'npc'
  // apposta (nessuna lotta in questa scena, solo dialogo).
  'npc_antro_kyogre_9_5': {
    sprite: 'Capopalestra_Marino_Matilde', nome: 'Matilde', direzione: 'est', movimento: 'fisso',
    dialogo: [
      'Kyogre dorme, e finché dorme è al sicuro. Solo la Pietra Zaffiro può svegliarlo.',
      'Quella pietra ce l\'ha il Team GdF, nel rifugio sotto Marino. Toglila a Lorenzo e poi torna da noi.',
    ],
  },
  'npc_antro_kyogre_9_6': {
    sprite: 'Capopalestra_Ariccia', nome: 'Isa', direzione: 'est', movimento: 'fisso',
    dialogo: ['Noi restiamo di guardia a Kyogre. Tu pensa alla Pietra Zaffiro: è al Rifugio GdF di Marino.'],
  },
  // BUG VERO trovato 27 ott 2026 (segnalato da Luca: "Lorenzo post cutscene
  // ancora visibile" + "posso catturare Kyogre di nuovo"): gate/condizione
  // scritti QUI (dati/npc.js) non vengono MAI letti dal motore per decidere
  // se un NPC compare sulla mappa — _creaNpcStato() (js/map.js) legge SOLO
  // ev.props.condizione/ev.props.gate, cioè le proprietà sull'OGGETTO TILED
  // vero e proprio (stesso campo che su "gdf_gate_nemi"/Lago di Nemi.tmj è
  // scritto correttamente lì). L'oggetto "npc_antro_kyogre_9_3" su
  // antro_kyogre_9.tmj non aveva NESSUNA proprietà condizione/gate: Lorenzo
  // restava quindi SEMPRE visibile, qualunque fosse il flag
  // antro9_kyogre_rapito — il "fix" del 19 ott 2026 scritto qui sotto non
  // ha MAI funzionato per questo motivo. Corretto aggiungendo condizione/
  // gate/noTestBypass direttamente sull'oggetto Tiled (vedi
  // antro_kyogre_9.tmj). I campi sotto restano solo per sprite/dialogo di
  // fallback (quelli SÌ letti da qui), non più per la visibilità.
  'boss gdf': {
    sprite: 'Lorenzo', nome: 'Lorenzo', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Tutto come previsto.'],
  },

  // Abbazia di San Nilo (sess. 14 ott 2026, staging di Luca): Igino, il
  // monaco che ha allevato Ginevra come sua migliore allieva prima che si
  // schierasse col GdF — vedi cutscene 'abbazia_sannilo_ginevra_igino' in
  // dati/cutscene.js. Dialogo_dopo generico, la vera scena parte una sola
  // volta dal trigger "inizio cutscene".
  'gdf_sannilo_igino': {
    sprite: 'Igino_Grottaferrata', nome: 'Igino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Fai buon uso di quella password. Fermiamoli, prima che sia troppo tardi.'],
  },
  // Il grunt che tradisce il GdF a fine scena: era anche lui un allievo di
  // Igino, non riconosce più il Team. Invisibile finché la cutscene non lo
  // mostra (mostra_npc), sparisce per sempre subito dopo aver parlato.
  'gdf_sannilo_traditore': {
    sprite: 'GdF_grunt_uomo', nome: '???', direzione: 'est', movimento: 'fisso',
    dialogo: ['...'],
  },

  /* ── Bosco del Signor Tuscolo (Monte Porzio — 19 ott 2026, richiesta
     esplicita di Luca) ── */
  'npc_bosco_tuscolo_hiker': {
    sprite: 'trainer_HIKER', nome: 'Escursionista', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Qui dentro non funzionano i repellenti, non so cosa succede!'],
  },
  // Stesso sprite del Signor Torlonia (richiesta esplicita di Luca).
  // Logica vera in interagisciSignorTuscolo (js/app.js): dopo i 10
  // allenatori del bosco, regala uno starter a scelta tra quelli che il
  // giocatore non ha ancora, da qualunque delle 3 generazioni.
  'signor_tuscolo': {
    sprite: 'trainer_PROFESSOR', nome: 'Signor Tuscolo', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciSignorTuscolo',
  },

  /* ── Percorso 10, donatore MN Cascata (19 ott 2026, richiesta esplicita
     di Luca) — sprite riciclato del Prof. Castagno, ma è un personaggio
     diverso: un ex Campione in pensione, in cerca di chi erediti la sua
     "legacy". Logica vera in interagisciDonatoreCascata (js/app.js). ── */
  'donatore_cascata': {
    sprite: 'Severo', nome: 'Severo', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciDonatoreCascata', dona: 'mn-cascata',
  },
  // Dentro la casa di Severo.
  'casa_severo_livia': {
    sprite: 'NPC 14', nome: 'Livia', direzione: 'est', movimento: 'fisso',
    dialogo: [
      'Nonno è qui fuori, che guarda passare gli allenatori. Dice che li riconosce dal passo.',
      'Ha vinto la Lega tanti anni fa. Ne parla solo con chi c\'è {stato|stata} anche lui.',
    ],
  },
  'casa_severo_vaporeon': {
    pokemon: 'vaporeon', nome: 'Vaporeon', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Vaporeon ha qualche ruga e nessuna fretta. Su questo tappeto ha dormito dopo ogni vittoria.'],
  },

  /* ── Guardia di Borgata Tuscolana (19 ott 2026, richiesta esplicita di
     Luca): presente dall'inizio del gioco con una battuta qualsiasi,
     ottiene la battuta speciale dopo aver vinto la Lega (vedi
     interagisciGuardiaBorgata in js/app.js). ── */
  'guardia_borgata': {
    sprite: 'NPC 19', nome: 'Claudio', direzione: 'sud', movimento: 'fisso',
    azione: 'interagisciGuardiaBorgata',
  },

  /* ── Base di lancio di Deoxys (22 ott 2026, post-Lega — richiesta
     esplicita di Luca): raggiungibile da Grottaferrata (warp ex
     "grotta_meteora") solo dopo aver battuto la Lega. 'deoxys_baselancio_entrata'
     è la sala d'accoglienza (receptionist + scienziato, solo battute di
     benvenuto), 'deoxys_baselancio_ufficio' è l'ufficio del Capitano, dove
     parte tutta la missione del carburante — vedi 'deoxys_capitano_ufficio'
     in dati/cutscene.js per i 3 stadi della storia. ── */
  'npc_deoxys_baselancio_entrata_1': {
    sprite: 'NPC 04', nome: 'Addetta', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      '{Benvenuto|Benvenuta} alla base! Sei la nuova recluta che aspettavamo?',
      'Il Capitano è nell\'ufficio in fondo, ti sta aspettando.',
    ],
  },
  'deoxys_scienziato_entrata': {
    sprite: 'trainer_SCIENTIST', nome: 'Dottor Fenaroli', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Programma spaziale dei Castelli Romani... top secret, naturalmente.',
      'Se la gente sapesse quanto costa tutto questo, ci taglierebbero i fondi all\'istante.',
      'Vai, il Capitano non ama aspettare.',
    ],
  },
  'npc_deoxys_baselancio_ufficio_1': {
    sprite: 'trainer_SCIENTIST', nome: 'Capitano Aldani', direzione: 'sud', movimento: 'fisso',
    cutscene: 'deoxys_capitano_ufficio',
    cutsceneUnaTantum: false,   // la scena si rigioca ad ogni visita, i blocchi interni si aprono/chiudono da soli coi flag
  },
  // Stesso Capitano, "salito con te" su Birth Island (vedi passo
  // 'deoxys_capitano_ufficio' → cambia_mappa): parlargli di nuovo qui chiede
  // se tornare indietro — stessa logica "a stadi" dell'ufficio.
  'deoxys_capitano_birthisland': {
    sprite: 'trainer_SCIENTIST', nome: 'Capitano Aldani', direzione: 'sud', movimento: 'fisso',
    cutscene: 'deoxys_birthisland_ritorno',
    cutsceneUnaTantum: false,
  },

  /* ── Lugia (24 ott 2026, post-Lega, richiesta esplicita di Luca): stazione
     di Ariccia (Percorso 9) → Lugia Ruin Valley → Icefall Cave. ── */
  'npc_lugia_capotreno': {
    sprite: 'trainer_SCIENTIST', nome: 'Capotreno Bramanti', direzione: 'sud', movimento: 'fisso',
    cutscene: 'lugia_capotreno_biglietto',
    cutsceneUnaTantum: false,
  },
  'npc_lugia_battlepikelobby_stazione_ariccia_2': {
    sprite: 'trainer_HIKER', nome: 'Viaggiatore', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Dicono che non si trovano più biglietti per la scampagnata...', 'Tutti pazzi per andare a Ruin Valley quest\'anno!'],
  },
  'npc_lugia_battlepikelobby_stazione_ariccia_3': {
    sprite: 'trainer_TWINS', nome: 'Gemelle', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Noi un biglietto non lo troviamo manco a pagarlo oro!', 'Chissà chi se lo accaparra stavolta...'],
  },
  'npc_lugia_battlepikelobby_stazione_ariccia_4': {
    sprite: 'trainer_BEAUTY', nome: 'Signora', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il Capotreno Bramanti non fa passare nessuno senza biglietto.', 'E quest\'anno sono introvabili, che peccato.'],
  },
  // Scienziata "da campo": cura la squadra come un Centro Pokémon
  // improvvisato (curaSquadraLugiaRuinValley, js/app.js) e accenna
  // all'attività cosmica strana rilevata nella valle (presagio di Lugia).
  'npc_lugia_scenziato_curatore': {
    sprite: 'trainer_SCIENTIST', nome: 'Dott.ssa Ferrante', direzione: 'sud', movimento: 'fisso',
    azione: 'curaSquadraLugiaRuinValley',
  },

  /* ── Rayquaza, Artisan Cave B1F (24 ott 2026, richiesta esplicita di
     Luca): spiega perché l'ultima uscita non si apre senza Kyogre e
     Groudon davvero in squadra (nessun gate NPC, il warp ha la sua stessa
     condizione — vedi MAPPE['rayquaza_artisancave_b1f'], js/map.js). ── */
  'npc_rayquaza_artisancave_scienziato': {
    sprite: 'trainer_SCIENTIST', nome: 'Scienziato', direzione: 'sud', movimento: 'fisso',
    dialogo: [
      'Studiamo questa grotta da anni: l\'energia che sentiamo oltre quella parete è immensa.',
      'Le nostre misurazioni dicono una cosa precisa: serve la forza del mare E della terra insieme.',
      'In parole semplici: ti servono sia Kyogre che Groudon, entrambi al tuo fianco in squadra. Non in Box: in squadra.',
      'Solo allora quel passaggio si aprirà da solo.',
    ],
  },

  /* ══ NEMI (paese sul lago, mappa a parte — sess. 6 dic 2026) ══ */
  // ── all'aperto ──
  'nemi_fragolaia_piazza': {
    sprite: 'NPC 28', nome: 'Rosa la fragolara', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Fragoline de Nemi, le più piccole e le più bone!',
      'Una pe\' te, una pe\' me, una… ndo\' è finita? L\'ha presa er Pokémon.',
      'Se vòi vedè i fragoleti vai a nord-ovest: la casa mia è quella co\' le piante davanti.'],
  },
  'nemi_vecchio_navi': {
    sprite: 'NPC 18', nome: 'Vecchio di Nemi', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Le navi de Caligola stavano qua sotto, nel lago. Du\' navi grosse come palazzi.',
      'Le tirarono fuori ner \'28. Poi il museo… vabbè, ora a guardalle ce se ritrova gente strana.',
      'Io dico solo: der lago nun te fidà mai, specie de notte.'],
  },
  'nemi_bimba_scalinata': {
    sprite: 'trainer_TWINS', nome: 'Bimba', direzione: 'ovest', movimento: 'random',
    dialogo: ['Io a Nemi faccio le scale tutti i giorni. So\' tantissime!',
      'In fondo c\'è un bar nel bosco. Mi hanno detto che fanno la crema de fragole. Io je l\'ho solo odorata.'],
  },
  'nemi_barista': {
    sprite: 'NPC 24', nome: 'Aldo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Sto pijando aria prima del turno de sera.',
      'Er bar è de mi\' cognato, ma il caffè lo faccio io. Entra, che te scaldi.'],
  },
  'nemi_boscaiolo': {
    sprite: 'trainer_HIKER', nome: 'Boscaiolo', direzione: 'nord', movimento: 'fisso',
    dialogo: ['Quell\'albero là in fondo me tocca tajallo da du\' settimane, ma nun c\'ho l\'attrezzo giusto.',
      'Chi sa usà Taglio, passa. Dietro quell\'albero c\'è la strada per il tempio.',
      'Er tempio de Diana nun è più quello de na vorta, ma l\'erba lì intorno è piena de Pokémon.'],
  },
  'nemi_turista': {
    sprite: 'NPC 19', nome: 'Turista', direzione: 'nord', movimento: 'random',
    dialogo: ['Che panorama! Er lago sembra uno specchio.',
      'Dicono che qui ce fosse un santuario dedicato a una dea che aveva un re-sacerdote… e che er re lo diventavi ammazzando er precedente.',
      'Tranquillo, adesso se fa solo a chi vende più fragole.'],
  },
  'nemi_oste': {
    sprite: 'NPC 09', nome: 'Oste', direzione: 'ovest', movimento: 'fisso',
    dialogo: ['Du\' passi più giù c\'è la trattoria mia, \'Lo Specchio de Diana\'.',
      'Porchetta no, qua se magna fettuccine e fragole. Pe\' dessert pure er sorbetto.'],
  },
  // ── Centro Pokémon e Market ──
  'pokemon market venditore nemi': {
    sprite: 'NPC 21', nome: 'Gino', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Poké Market de Nemi! Prodotti de montagna e de lago.'],
    azione: 'apriMarketNemi',
  },
  'venditore speciale nemi': {
    sprite: 'NPC 22', nome: 'Fiammetta', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Pezzi rari dal Museo delle Navi… e dalle bancarelle de Nemi. Guarda pure.'],
    azione: 'apriVenditoreSpecialeNemi',
  },
  // ── Palazzo Ruspoli ──
  'nemi_ruspoli_principe': {
    sprite: 'trainer_GENTLEMAN', nome: 'Principe Ruspoli', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} a Palazzo Ruspoli. Il castello medievale è il simbolo de Nemi.',
      'Le mura risalgono al Medioevo; la torre cilindrica sta qua da prima che i tuoi nonni nascessero.',
      'Da quassù si vede tutto il lago. Ma attento: i miei Pokémon sono più antichi del tuo Pokédex.'],
  },
  'nemi_ruspoli_contessa': {
    sprite: 'trainer_LADY', nome: 'Contessa', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Ah, un visitatore! Gradisce un tè? No? Peccato.',
      'Mio marito racconta sempre della dea Diana e del suo bosco. Io preferisco le fragole.'],
  },
  'nemi_ruspoli_paggio': {
    sprite: 'NPC 05', nome: 'Paggio', direzione: 'sud', movimento: 'random',
    dialogo: ['Pulisco i tappeti da stamattina. Se ce cammini sopra cò le scarpe fangose te sguinzaglio i Houndour.'],
  },
  'nemi_ruspoli_guardia': {
    sprite: 'NPC 20_guards', nome: 'Guardia', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Il piano di sopra è riservato alla famiglia. Qui puoi restare quanto vòi, ma non toccà gnente.'],
  },
  // ── Casa della fragolaia ──
  'nemi_fragolaia_casa': {
    sprite: 'NPC 11', nome: 'Nonna Teresa', direzione: 'sud', movimento: 'random',
    dialogo: ['Qua se coltivano fragoline da cent\'anni. Le fanno crescere piccole piccole, ma de un sapore…',
      'Er segreto? Acqua der lago e er lavoro de li Pokémon Erba. Quelli der giardino lavorano gratis.'],
  },
  'nemi_fragolaia_nonno': {
    sprite: 'NPC 10', nome: 'Nonno Adelmo', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Mia moje dice che le fragole fanno bene. Io dico che fa bene tutto, basta che sia de Nemi.'],
  },
  'nemi_fragolaia_bimbo': {
    sprite: 'NPC 02', nome: 'Nipotino', direzione: 'sud', movimento: 'random',
    dialogo: ['Ne ho mangiate trentadue stamattina. Nonna dice che so\' troppe. Io dico: se contano pure quelle piccole, so\' sedici.'],
  },
  // ── Case ──
  'nemi_casa1_a': {
    sprite: 'NPC 04', nome: 'Signora Lidia', direzione: 'sud', movimento: 'random',
    dialogo: ['Da casa mia se vede er lago ogni mattina. Nun me stufo mai.',
      'Er Surf pe\' arrivà ar museo? Non lo so, io er lago lo guardo solo.'],
  },
  'nemi_casa1_b': {
    sprite: 'NPC 14', nome: 'Signora Clara', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Er tempio de Diana? C\'ero stata pure io, da regazzina. C\'è un custode strambo, ma gentile.'],
  },
  'nemi_casa1_c': {
    sprite: 'NPC 02', nome: 'Bimbo', direzione: 'sud', movimento: 'random',
    dialogo: ['Mamma dice che nun devo avvicinarme ar lago. Io je dico che c\'ho un Pokémon Acqua. Lei dice che nun cambia.'],
  },
  'nemi_casa2_a': {
    sprite: 'NPC 22', nome: 'Signora Palma', direzione: 'sud', movimento: 'random',
    dialogo: ['Il mio Pokémon dorme tutto er giorno su quer divano. Io lo capisco.'],
  },
  'nemi_casa2_b': {
    sprite: 'NPC 02', nome: 'Gemelli', direzione: 'sud', movimento: 'random',
    dialogo: ['Sai che c\'è un posto ndo\' er Pokémon più forte è quello più piccolo? Io dico che è la mia fragola.'],
  },
  'nemi_casa2_c': {
    sprite: 'NPC 03', nome: 'Studente', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Sto a studià la storia de Nemi pe\' l\'esame.',
      'Dice che Diana veniva chiamata \'Diana Nemorense\' e che er suo bosco era sacro: nessuno poteva tajà un albero.',
      'Eppure er boscaiolo giù in piazza ce prova ogni giorno. Mah.'],
  },
  'nemi_casa3_a': {
    sprite: 'NPC 11', nome: 'Signora Giulia', direzione: 'sud', movimento: 'random',
    dialogo: ['Pe\' fa la marmellata de fragole ce vole un mestolo de pazienza. Io ce n\'ho un barile.'],
  },
  'nemi_casa3_b': {
    sprite: 'NPC 06', nome: 'Marco', direzione: 'sud', movimento: 'fisso',
    dialogo: ['Pensa che er lago è un cratere de vulcano. Er Pokémon più forte de Nemi è pure vulcanologo? Boh.'],
  },
  'nemi_casa4_a': {
    sprite: 'NPC 14', nome: 'Signora Pia', direzione: 'sud', movimento: 'random',
    dialogo: ['Ar piano de sopra ce sta mi\' marito. Ar piano de sotto ce sto io. Ar centro der lago ce sta er silenzio.'],
  },
  'nemi_casa4_b': {
    sprite: 'NPC 18', nome: 'Pensionato', direzione: 'sud', movimento: 'fisso',
    dialogo: ['La via più veloce pe\' scendè ar lago? Er sentiero a sud. Ma te consiglio le scale, che er sentiero è pieno de allenatori.'],
  },
  // ── Trattoria e bar ──
  'nemi_trattoria_cliente': {
    sprite: 'NPC 07', nome: 'Cliente', direzione: 'sud', movimento: 'random',
    dialogo: ['Fettuccine ai funghi e fragole de bosco. Cucina povera? Er sapore è ricchissimo.',
      'Er lago da qui sembra un\'altra cosa. Specie de sera.'],
  },
  'nemi_bar_barista': {
    sprite: 'NPC 24', nome: 'Barista', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} a \'Il Bosco de Diana\'! Offre la casa: crema de fragole.',
      'I Pokémon er caffè nun lo bevono, ma la crema je piace. Occhio che se ne affezzionano.'],
  },
  // ── Tempio di Diana ──
  'nemi_tempio_custode': {
    sprite: 'NPC 21', nome: 'Custode del Tempio', direzione: 'sud', movimento: 'fisso',
    dialogo: ['{Benvenuto|Benvenuta} al Tempio de Diana Nemorense. Qui se venerava la dea der bosco e della luna.',
      'Dicono che quando la luna è piena er lago riflette il volto de Diana. Io, de notte, nun ce passo.',
      'Il re del bosco, er \'Rex Nemorensis\', doveva custodì un albero sacro. Chi voleva er posto doveva staccà un ramo e batte er re.',
      'Una brutta tradizione. Oggi ce se limita a battagliare coi Pokémon, per fortuna.'],
  },

  // ── VILLA ALDOBRANDINI, piani 3-5: Teodolinda accanto al suo tasto ──
  'villa_teodolinda_3f': {
    sprite: 'trainer_LADY', ritratto: 'LADY', nome: 'Teodolinda', direzione: 'sud', movimento: 'fisso',
    dialoghiCondizionali: [{ condizione: 'villa3f_boss_sconfitto', righe: ['I ponti sono di nuovo interi. La scala è alle mie spalle.'] }],
    dialogo: ['Ogni ponte ti regge una volta sola, poi brucia.', 'Attiva le 3 leve sulle isole e torna qui a premere il tasto.'],
  },
  'villa_teodolinda_4f': {
    sprite: 'trainer_LADY', ritratto: 'LADY', nome: 'Teodolinda', direzione: 'sud', movimento: 'fisso',
    dialoghiCondizionali: [{ condizione: 'villa4f_boss_sconfitto', righe: ['Di sopra comincia il sogno. Tieni a mente i piani che hai scalato.'] }],
    dialogo: ['Sul ghiaccio si scivola fino al primo ostacolo. Sulla neve ci si ferma.', 'Hai trovato la strada: ora premi il tasto.'],
  },
  'villa_teodolinda_5f_1': { sprite: 'trainer_LADY', ritratto: 'LADY', nome: 'Teodolinda?', direzione: 'sud', movimento: 'fisso', azione: 'villaTeodolinda1' },
  'villa_teodolinda_5f_2': { sprite: 'trainer_LADY', ritratto: 'LADY', nome: 'Teodolinda?', direzione: 'sud', movimento: 'fisso', azione: 'villaTeodolinda2' },
  'villa_teodolinda_5f_3': { sprite: 'trainer_LADY', ritratto: 'LADY', nome: 'Teodolinda?', direzione: 'sud', movimento: 'fisso', azione: 'villaTeodolinda3' },
  'villa_teodolinda_5f_4': { sprite: 'trainer_LADY', ritratto: 'LADY', nome: 'Teodolinda?', direzione: 'sud', movimento: 'fisso', azione: 'villaTeodolinda4' },

};
