/* ============================================================
   data.js — Dati statici del gioco
   Palestre (8), Lega Pokémon, colori/nomi dei tipi, costanti.
   Coordinate verificate su OpenStreetMap/Nominatim (giugno 2026).
   ============================================================ */

// Posizione iniziale del giocatore (nuove partite): la città di partenza,
// un quartiere alla periferia di Roma sulla Via Tuscolana (stile Biancavilla).
const POSIZIONE_INIZIALE = { lat: 41.8421, lon: 12.6158 };

/* ----------------------------------------------------------
   ⚠️ MODALITÀ TEST — protetta da password quando il gioco gira online ⚠️
   Con true: 999 Caramelle Rara nello zaino a ogni avvio, oggetti/bottoni di
   debug visibili, gate che non bloccano più il passaggio.
   In locale (localhost/127.0.0.1/file://) si attiva DA SOLA come sempre,
   nessun cambiamento per Luca. Online (GitHub Pages o altro host) resta
   spenta finché non si chiama dalla console `attivaModalitaTest('password')`
   con la password giusta — vedi funzione più sotto in questo file.
   ---------------------------------------------------------- */
let MODALITA_TEST = false;

// SHA-256 della password di sblocco online (mai la password in chiaro nel
// codice pubblico). La password vera la conosce solo Luca.
const _HASH_PASSWORD_TEST = 'b74e0bc290cde0e6a8ccfff1124d7e69cded735995a70e797199deb884ed8bea';

(function _autoModalitaTestLocale() {
  const h = (typeof location !== 'undefined') ? location.hostname : '';
  const eLocale = h === 'localhost' || h === '127.0.0.1' || h === '' || h === '0.0.0.0';
  if (eLocale) MODALITA_TEST = true;
})();

// Da console (F12), solo online: attivaModalitaTest('la-password-giusta')
async function attivaModalitaTest(password) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(password)));
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  if (hex === _HASH_PASSWORD_TEST) {
    MODALITA_TEST = true;
    console.log('%c✅ Modalità test attivata.', 'color:lime;font-weight:bold');
    return true;
  }
  console.log('%c❌ Password sbagliata.', 'color:red;font-weight:bold');
  return false;
}

function disattivaModalitaTest() {
  MODALITA_TEST = false;
  console.log('%cModalità test disattivata.', 'color:orange');
}

/* ----------------------------------------------------------
   CITTÀ DI PARTENZA + LABORATORIO DEL PROFESSORE (F7)
   ---------------------------------------------------------- */
const CITTA_PARTENZA = {
  id: 'citta-partenza',
  nome: 'Quartiere Tuscolano',
  lat: 41.8420, lon: 12.6150,
};

const PROFESSORE_NOME = 'Prof. Castagno'; // come i castagni di Rocca di Papa!

const LABORATORIO = {
  id: 'laboratorio',
  nome: 'Laboratorio del Prof. Castagno',
  lat: 41.8425, lon: 12.6165,
};

// Starter per generazione (il gioco usa SOLO le Gen 1-3):
// il giocatore sceglie prima la generazione, poi uno dei suoi tre starter.
const STARTER_PER_GEN = {
  1: [
    { id: 1,   nome: 'Bulbasaur',  tipo: 'grass' },
    { id: 4,   nome: 'Charmander', tipo: 'fire'  },
    { id: 7,   nome: 'Squirtle',   tipo: 'water' },
  ],
  2: [
    { id: 152, nome: 'Chikorita',  tipo: 'grass' },
    { id: 155, nome: 'Cyndaquil',  tipo: 'fire'  },
    { id: 158, nome: 'Totodile',   tipo: 'water' },
  ],
  3: [
    { id: 252, nome: 'Treecko',    tipo: 'grass' },
    { id: 255, nome: 'Torchic',    tipo: 'fire'  },
    { id: 258, nome: 'Mudkip',     tipo: 'water' },
  ],
};
const GEN_NOMI = { 1: 'Generazione I — Kanto', 2: 'Generazione II — Johto', 3: 'Generazione III — Hoenn' };
const LIVELLO_STARTER = 5;

// Tutte le 27 specie delle linee starter (base + 2 evoluzioni ciascuna),
// usate per la Missione 5 di Cenciarels ("squadra pulita" — niente starter
// in squadra). Costruito dalle basi di STARTER_PER_GEN (id, id+1, id+2).
const STARTER_IDS = new Set(
  Object.values(STARTER_PER_GEN).flat().flatMap(s => [s.id, s.id + 1, s.id + 2])
);

// DUE rivali nel laboratorio (richiesta esplicita di Luca, sess. 22 set
// 2026): uno a destra (uomo, RIVALE_NOME, starter DEBOLE contro il tuo —
// modalità FACILE se lo sfidi), uno a sinistra (donna, RIVALE_NOME_FORTE,
// starter FORTE contro il tuo — modalità DIFFICILE). Nomi in inglese, come
// nei giochi originali, poi rinominati su richiesta di Luca (12 ott 2026):
// Green a destra (uomo), Blue a sinistra (donna).
const RIVALE_NOME = 'Green';      // uomo, a destra, starter debole → modalità facile
const RIVALE_NOME_FORTE = 'Blue'; // donna, a sinistra, starter forte → modalità difficile
const CONTRO_TIPO = { grass: 'fire', fire: 'water', water: 'grass' };
// Inverso di CONTRO_TIPO: il tipo che IL TUO starter batte (Erba→lui Acqua,
// Fuoco→lui Erba, Acqua→lui Fuoco) — usato per il rivale "debole" a destra.
const DEBOLE_TIPO = { grass: 'water', fire: 'grass', water: 'fire' };

// Vista iniziale della mappa
const CENTRO_MAPPA = { lat: 41.76, lon: 12.69, zoom: 13 };

// Nomi dei due Team antagonisti (costanti separate, sostituibili)
const TEAM_GDF_NOME    = 'Team GdF';    // pre-Lega, meteo & business
const TEAM_COTRAL_NOME = 'Team CoTrAL'; // post-Lega, scienza & clonazione

/* ----------------------------------------------------------
   ECONOMIA (F9.2)
   La valuta del gioco sono i Pokéyen (simbolo ₽).
   ---------------------------------------------------------- */
const SOLDI_INIZIALI = 3000;  // gruzzolo di partenza di ogni nuova partita
const RAGGIO_MARKET  = 150;   // distanza max (m) per usare un Poké Market

/* ----------------------------------------------------------
   8 PALESTRE — ordine del path (progressione geografica)
   levelCap: il livello massimo dei Pokémon del giocatore
             prima di battere questa palestra.
   ---------------------------------------------------------- */
const PALESTRE = [
  {
    id: 'frascati',
    ordine: 1,
    comune: 'Frascati',
    luogo: 'Villa Torlonia',
    lat: 41.8036, lon: 12.6796,
    tipo: 'Erba',
    levelCap: 16,
    descrizione: 'Tra i giardini e le vigne tuscolane, il Capopalestra coltiva Pokémon di tipo Erba.',
    medaglia: 'Medaglia Vigna',
    mtDonata: 'mt01',
    capopalestra: {
      nome: 'Donnie',
      premioSoldi: 1400,  // ricompensa in Pokéyen alla sconfitta
      // L'asso (Roselia) è al livello del level cap pre-palestra: 14
      squadra: [
        { id: 43,  livello: 15 },  // Oddish
        { id: 285, livello: 16 },  // Shroomish
        { id: 44,  livello: 17 },  // Gloom (già evoluto: BST 395)
        { id: 315, livello: 18 },  // Roselia (l'asso, BST 400)
      ],
      dialogoIntro: [
        'Benvenuto a Villa Torlonia, giovane sfidante!',
        'Sono Donnie, Capopalestra di Frascati. Mio padre coltiva vigne e pescheti qui da una vita: io ci sono cresciuto in mezzo, tra pesche e uva.',
        'Ho allenato i miei Pokémon Erba con quella stessa terra — e sì, ogni tanto un\'erba l\'ho pure assaggiata, tanto per capire cosa mangiano.',
        'Una cosa però non la digerisco: il Team GdF. Quei parassiti in giacca vogliono le nostre vigne per i loro traffici, e io non gliele do.',
        'Come un buon Frascati DOC, la mia squadra ha carattere. Vediamo se reggi il confronto!'
      ],
      dialogoSconfitta: 'Che lotta! Hai la stoffa di un vino d\'annata. La Medaglia Vigna è tua, te la sei meritata!',
      // Detto subito dopo la medaglia, finché la MN non ce l'hai (vinciPalestra, js/app.js).
      indizioMN: { mn: 'taglio', testo: [
        'Adesso passa da Fra\' Potatore: ha la bottega col tetto verde, qui a Frascati, vicino al Centro Pokémon.',
        'Ti insegna a tagliare gli alberelli che chiudono le strade.'
      ] }
    },
    gregari: [
      { id: 'greg-frasc-1', classe: 'Vendemmiatore', nome: 'Aldo',
        squadra: [{ id: 43, livello: 10 }, { id: 69, livello: 11 }],
        premioSoldi: 200,
        dialogoIntro: ['Tra questi filari ho allenato i miei Pokémon Erba fin da quando erano semini. Guarda che radici!'],
        dialogoSconfitta: 'Annata storta per me.',
        dialogoDopo: ['Il Capopalestra è ancora più forte, sappilo.'] },
      { id: 'greg-frasc-2', classe: 'Botanica', nome: 'Fiamma',
        squadra: [{ id: 187, livello: 12 }, { id: 285, livello: 14 }],
        premioSoldi: 240,
        dialogoIntro: ['Studio le piante di Villa Torlonia da anni. I miei Pokémon assorbono la luce come le vigne!'],
        dialogoSconfitta: 'Ci vuole ancora un po\' di sole.',
        dialogoDopo: ['Le vigne in autunno sono bellissime. Torna a vederle.'] },
      { id: 'greg-frasc-3', classe: 'Orticoltore', nome: 'Bruno',
        squadra: [{ id: 44, livello: 14 }, { id: 69, livello: 15 }],
        premioSoldi: 280,
        dialogoIntro: ['Servo la palestra di Donnie da tre stagioni. Vedrai, il Capopalestra ha radici più profonde delle mie!'],
        dialogoSconfitta: 'La mia vigna ha bisogno di cure.',
        dialogoDopo: ['Donnie ti sta aspettando. In gamba!'] },
    ]
  },
  {
    id: 'grottaferrata',
    ordine: 2,
    comune: 'Grottaferrata',
    luogo: 'Abbazia di San Nilo',
    lat: 41.7858, lon: 12.6668,
    tipo: 'Psico',
    levelCap: 23,
    descrizione: "Nell'antica abbazia millenaria, la meditazione potenzia i Pokémon di tipo Psico.",
    medaglia: 'Medaglia Icona',
    mtDonata: 'mt02',
    capopalestra: {
      nome: 'Igino',
      premioSoldi: 2100,
      squadra: [
        { id: 177, livello: 22 },  // Natu
        { id: 325, livello: 23 },  // Spoink
        { id: 64,  livello: 24 },  // Kadabra (BST 400)
        { id: 97,  livello: 25 },  // Hypno (BST 483)
        { id: 326, livello: 26 },  // Grumpig (l'asso, BST 470)
      ],
      dialogoIntro: [
        'Benvenuto all\'Abbazia di San Nilo, pellegrino.',
        'Sono Igino: tra questi chiostri millenari ho imparato che la vera forza nasce dalla quiete della mente.',
        'I miei Pokémon Psico e io meditiamo insieme ogni alba. Mostrami la disciplina del tuo spirito!'
      ],
      dialogoSconfitta: 'La tua mente è limpida come l\'acqua della Marana. La Medaglia Icona è tua.'
    },
    gregari: [
      { id: 'greg-grott-1', classe: 'Monaco', nome: "Fra' Matteo",
        squadra: [{ id: 177, livello: 17 }, { id: 96, livello: 18 }],
        premioSoldi: 300,
        dialogoIntro: ['La pace della mente non è debolezza. È la forza che non si vede. Ora dimostramelo!'],
        dialogoSconfitta: 'La tua determinazione è forte. Medita su questo.',
        dialogoDopo: ['La quiete è ancora qui. Torna quando hai bisogno di silenzio.'] },
      { id: 'greg-grott-2', classe: 'Studioso', nome: 'Renato',
        squadra: [{ id: 63, livello: 19 }, { id: 177, livello: 19 }],
        premioSoldi: 340,
        dialogoIntro: ['Analizzo le strategie di battaglia come i testi antichi. La tua è già esposta!'],
        dialogoSconfitta: 'Ho sottovalutato le variabili.',
        dialogoDopo: ['Studio ancora. Tu pure non smettere.'] },
      { id: 'greg-grott-3', classe: 'Meditante', nome: 'Chiara',
        squadra: [{ id: 325, livello: 19 }, { id: 280, livello: 20 }],
        premioSoldi: 360,
        dialogoIntro: ['Nei miei Pokémon riverso ogni ora di meditazione. Sentirai il peso della mente!'],
        dialogoSconfitta: 'Devo approfondire la mia pratica.',
        dialogoDopo: ['Sei concentrato. È una qualità rara.'] },
      { id: 'greg-grott-4', classe: 'Allievo', nome: 'Dario',
        squadra: [{ id: 64, livello: 20 }, { id: 325, livello: 21 }],
        premioSoldi: 400,
        dialogoIntro: ['Sono l\'allievo avanzato di Igino. Prima di parlare col maestro, rispondi a me!'],
        dialogoSconfitta: 'Il maestro avrà da ridire.',
        dialogoDopo: ['Igino è dentro. Buona fortuna, ne avrai bisogno.'] },
    ]
  },
  {
    id: 'marino',
    ordine: 3,
    comune: 'Marino',
    luogo: 'Fontana dei Quattro Mori',
    lat: 41.7686, lon: 12.6624,
    tipo: 'Acqua',
    levelCap: 30,
    descrizione: "Dalla fontana che alla Sagra dell'Uva versa vino, sgorgano Pokémon di tipo Acqua.",
    medaglia: 'Medaglia Fontana',
    mtDonata: 'mt03',
    capopalestra: {
      nome: 'Matilde',
      premioSoldi: 2800,
      squadra: [
        { id: 279, livello: 30 },  // Pelipper (BST 440)
        { id: 119, livello: 31 },  // Seaking (BST 450)
        { id: 195, livello: 31 },  // Quagsire (BST 430)
        { id: 184, livello: 32 },  // Azumarill (BST 420)
        { id: 130, livello: 34 },  // Gyarados (l'asso, BST 540!)
      ],
      dialogoIntro: [
        'Ehilà! Sono Matilde, come i Quattro Mori della nostra fontana!',
        'Lo sai che alla Sagra dell\'Uva la fontana versa vino invece dell\'acqua? Ma per i miei Pokémon solo acqua di sorgente, eh!',
        'Vediamo se sai navigare in acque agitate!'
      ],
      dialogoSconfitta: 'Mi hai travolto come una piena! Quest\'anno alla Sagra la fontana verserà in tuo onore. Ecco la Medaglia Fontana!'
    },
    gregari: [
      { id: 'greg-marino-1', classe: 'Pescatore', nome: 'Lello',
        squadra: [{ id: 60, livello: 24 }, { id: 118, livello: 25 }],
        premioSoldi: 400,
        dialogoIntro: ['Pesco da trent\'anni nel lago. I miei Pokémon Acqua sanno come si combatte in acqua alta!'],
        dialogoSconfitta: 'Stavolta il pesce grosso sei tu.',
        dialogoDopo: ['Matilde ama il Gyarados. Attento alle onde alte.'] },
      { id: 'greg-marino-2', classe: 'Nuotatrice', nome: 'Giada',
        squadra: [{ id: 72, livello: 25 }, { id: 183, livello: 26 }],
        premioSoldi: 420,
        dialogoIntro: ['Nuoto nel Lago Albano ogni mattina. I miei Pokémon Acqua hanno resistenza da vendere!'],
        dialogoSconfitta: 'Corrente troppo forte, stavolta.',
        dialogoDopo: ['Il lago in estate è bellissimo. Torna con il Surf!'] },
      { id: 'greg-marino-3', classe: 'Bagnino', nome: 'Marco',
        squadra: [{ id: 60, livello: 26 }, { id: 54, livello: 27 }],
        premioSoldi: 440,
        dialogoIntro: ['Salvo i bagnanti dal mare. Salverò pure me da questa sconfitta!'],
        dialogoSconfitta: 'SOS: ho bisogno di aiuto.',
        dialogoDopo: ['Occhio al Gyarados di Matilde: è la prima a uscire.'] },
      { id: 'greg-marino-4', classe: 'Sommozzatore', nome: 'Enzo',
        squadra: [{ id: 86, livello: 27 }, { id: 116, livello: 28 }],
        premioSoldi: 460,
        dialogoIntro: ['Ho esplorato il fondo del lago. Laggiù ci sono cose che non si possono dire. E Pokémon fortissimi!'],
        dialogoSconfitta: 'Risalgo a fare pratica.',
        dialogoDopo: ['Sotto il lago Albano… ci dorme qualcosa. Non è un Pokémon qualunque.'] },
      { id: 'greg-marino-5', classe: 'Velista', nome: 'Corinna',
        squadra: [{ id: 279, livello: 27 }, { id: 183, livello: 28 }],
        premioSoldi: 480,
        dialogoIntro: ['Vado a vela sul lago da vent\'anni. Il vento è con me, oggi!'],
        dialogoSconfitta: 'Vento contrario.',
        dialogoDopo: ['Matilde ti aspetta. È tosto, ma simpatico.'] },
    ]
  },
  {
    id: 'monte-porzio',
    ordine: 4,
    comune: 'Monte Porzio Catone',
    luogo: "Centro storico (Osservatorio)",
    lat: 41.8164, lon: 12.7153,
    tipo: 'Elettro',
    levelCap: 37,
    descrizione: "L'osservatorio astronomico sul colle alimenta Pokémon di tipo Elettro.",
    medaglia: 'Medaglia Stella',
    mtDonata: 'mt04',
    capopalestra: {
      nome: 'Biretta',
      premioSoldi: 3400,
      squadra: [
        { id: 26,  livello: 38 },  // Raichu (BST 485)
        { id: 101, livello: 39 },  // Electrode (BST 490)
        { id: 82,  livello: 39 },  // Magneton (BST 465)
        { id: 310, livello: 41 },  // Manectric (BST 475)
        { id: 181, livello: 42 },  // Ampharos (l'asso, BST 510)
      ],
      dialogoIntro: [
        'Ciao! Sono Biretta, astronoma dell\'Osservatorio di Monte Porzio.',
        'Ogni notte studio le stelle… e i miei Pokémon Elettro generano l\'energia dei telescopi!',
        'Preparati: la mia squadra colpisce alla velocità della luce!'
      ],
      dialogoSconfitta: 'Brilli più di una supernova! La Medaglia Stella è tua: portala in alto!',
      indizioMN: { mn: 'spaccaroccia', testo: [
        'Dal telescopio vedo tutti i Castelli. A Castel Gandolfo, accanto al Market, c\'è una casa col piccone sul tetto.',
        'È la scuola degli Spaccatori: adesso ti insegneranno a rompere le rocce crepate.'
      ] }
    },
    gregari: [
      { id: 'greg-mporzio-1', classe: 'Tecnico', nome: 'Fausto',
        squadra: [{ id: 81, livello: 30 }, { id: 100, livello: 31 }],
        premioSoldi: 500,
        dialogoIntro: ['Mantengo i telescopi dell\'osservatorio. I miei Pokémon Elettro alimentano tutto!'],
        dialogoSconfitta: 'Cortocircuito.',
        dialogoDopo: ['Biretta ha Ampharos. Quella coda brilla forte.'] },
      { id: 'greg-mporzio-2', classe: 'Astrofila', nome: 'Dora',
        squadra: [{ id: 25, livello: 31 }, { id: 170, livello: 32 }],
        premioSoldi: 520,
        dialogoIntro: ['Studio le stelle dall\'osservatorio. L\'elettricità dei miei Pokémon accende i sogni!'],
        dialogoSconfitta: 'La mia stella ha perso luminosità.',
        dialogoDopo: ['Nei giorni di temporale qui l\'elettricità nell\'aria è palpabile.'] },
      { id: 'greg-mporzio-3', classe: 'Meteorologa', nome: 'Ines',
        squadra: [{ id: 311, livello: 32 }, { id: 312, livello: 34 }],
        premioSoldi: 540,
        dialogoIntro: ['Prevedo i temporali. Oggi prevedo anche la tua sconfitta!'],
        dialogoSconfitta: 'Previsione errata.',
        dialogoDopo: ['Tra qualche giorno forse piove. E quando piove qui…'] },
      { id: 'greg-mporzio-4', classe: 'Fisico', nome: 'Aurelio',
        squadra: [{ id: 82, livello: 34 }, { id: 101, livello: 35 }],
        premioSoldi: 560,
        dialogoIntro: ['La fisica quantistica dice che hai il 30% di probabilità di vincere. Oggi.'],
        dialogoSconfitta: 'Il 30% ha vinto. Interessante.',
        dialogoDopo: ['Biretta è brava con le equazioni. E con i Pokémon.'] },
      { id: 'greg-mporzio-5', classe: 'Ingegnere', nome: 'Livio',
        squadra: [{ id: 100, livello: 34 }, { id: 180, livello: 35 }],
        premioSoldi: 560,
        dialogoIntro: ['Ho progettato il sistema elettrico di questo osservatorio. E la mia squadra!'],
        dialogoSconfitta: 'Sistema in sovraccarico.',
        dialogoDopo: ['L\'Ampharos di Biretta ha la coda che illumina la notte intera.'] },
      { id: 'greg-mporzio-6', classe: 'Ricercatrice', nome: 'Nadia',
        squadra: [{ id: 309, livello: 35 }, { id: 82, livello: 36 }],
        premioSoldi: 580,
        dialogoIntro: ['Sono la ricercatrice senior di questo osservatorio. Superare me non è dato a tutti!'],
        dialogoSconfitta: 'Devo riscrivere i dati.',
        dialogoDopo: ['Biretta ti aspetta nella sala principale. In bocca al lupo.'] },
    ]
  },
  {
    id: 'rocca-di-papa',
    ordine: 5,
    comune: 'Rocca di Papa',
    luogo: 'Centro storico (sotto Monte Cavo)',
    lat: 41.7608, lon: 12.7096,
    tipo: 'Lotta',
    levelCap: 44,
    descrizione: 'Sul fianco del vulcano laziale, chi si allena scalando la roccia viva diventa duro di corpo: Baso ne ha fatto una palestra di tipo Lotta.',
    medaglia: 'Medaglia Pigna',
    mtDonata: 'mt06',
    capopalestra: {
      nome: 'Baso',
      premioSoldi: 4000,
      squadra: [
        { id: 107, livello: 44 },  // Hitmonchan (BST 455)
        { id: 106, livello: 45 },  // Hitmonlee (BST 455)
        { id: 286, livello: 46 },  // Breloom (BST 460)
        { id: 308, livello: 47 },  // Medicham (BST 410)
        { id: 68,  livello: 48 },  // Machamp (l'asso, BST 505)
      ],
      dialogoIntro: [
        'Fermo lì! Sono Baso di Rocca di Papa, e qui ci si allena scalando la pietra viva del Vulcano Laziale!',
        'Il Monte Cavo ci guarda: i miei Pokémon hanno i pugni duri come il peperino su cui mi alleno.',
        'Spero che tu non sia di quelli che si sgretolano al primo colpo!'
      ],
      dialogoSconfitta: 'Mi hai frantumato le certezze! Sei duro come il peperino. Prendi la Medaglia Pigna!'
    },
    gregari: [
      { id: 'greg-rocca-1', classe: 'Speleologo', nome: 'Dante',
        squadra: [{ id: 66, livello: 37 }, { id: 67, livello: 38 }],
        premioSoldi: 700,
        dialogoIntro: ['Ho esplorato le grotte del Vulcano Laziale. Duro come la roccia che scalo, sono!'],
        dialogoSconfitta: 'La presa cede, stavolta.',
        dialogoDopo: ['Baso ama i Pokémon che colpiscono come macigni.'] },
      { id: 'greg-rocca-2', comune: 'Rocca di Papa', classe: 'Gestore', nome: 'Ubaldo',
        squadra: [{ id: 56, livello: 38 }, { id: 57, livello: 38 }],
        premioSoldi: 720,
        dialogoIntro: ['Gestisco l\'accesso alla palestra. Nessuno passa senza una buona lotta!'],
        dialogoSconfitta: 'Accesso concesso.',
        dialogoDopo: ['Avanti, ma attento: Baso è un\'altra storia.'] },
      { id: 'greg-rocca-3', classe: 'Rocciatore', nome: 'Emilio',
        squadra: [{ id: 236, livello: 38 }, { id: 66, livello: 39 }],
        premioSoldi: 740,
        dialogoIntro: ['Scalo le pareti del vulcano per allenamento. I miei Pokémon Lotta sono come me: inscalfibili!'],
        dialogoSconfitta: 'Scivolato.',
        dialogoDopo: ['Tyrogue punta sempre in alto. Orientati e prosegui.'] },
      { id: 'greg-rocca-4', classe: 'Minatore', nome: 'Siro',
        squadra: [{ id: 296, livello: 39 }, { id: 67, livello: 41 }],
        premioSoldi: 760,
        dialogoIntro: ['Scavo nel ventre del vulcano. La mia squadra colpisce più duro del peperino!'],
        dialogoSconfitta: 'Il filone era più sottile del previsto.',
        dialogoDopo: ['Il Machamp di Baso è massiccio. Preparati.'] },
      { id: 'greg-rocca-5', classe: 'Arrampicatrice', nome: 'Mirta',
        squadra: [{ id: 307, livello: 41 }, { id: 237, livello: 42 }],
        premioSoldi: 780,
        dialogoIntro: ['Scalo senza corda ogni mattina. I miei Pokémon hanno l\'agilità della roccia!'],
        dialogoSconfitta: 'Mi sono calata troppo in basso.',
        dialogoDopo: ['Brava arrampicata! Baso ti vede già.'] },
      { id: 'greg-rocca-6', classe: 'Guida', nome: 'Arnaldo',
        squadra: [{ id: 297, livello: 42 }, { id: 57, livello: 42 }],
        premioSoldi: 800,
        dialogoIntro: ['Porto i turisti sul Monte Cavo. Ma gli sfidanti della palestra li fermo io!'],
        dialogoSconfitta: 'Itinerario imprevisto.',
        dialogoDopo: ['La Via Sacra è bellissima. Se hai tempo, fai un giro.'] },
      { id: 'greg-rocca-7', classe: 'Vulcanologo', nome: 'Furio',
        squadra: [{ id: 67, livello: 42 }, { id: 296, livello: 43 }],
        premioSoldi: 820,
        dialogoIntro: ['Studio l\'attività vulcanica del Lazio. Eruzioni come queste non si vedono tutti i giorni!'],
        dialogoSconfitta: 'Eruzione inaspettata.',
        dialogoDopo: ['Baso è avanti. Sei arrivato fin qui: ce la puoi fare.'] },
    ]
  },
  {
    id: 'albano',
    ordine: 6,
    comune: 'Albano Laziale',
    luogo: 'Piazza Mazzini',
    lat: 41.7310, lon: 12.6560,
    tipo: 'Roccia',
    levelCap: 50,
    descrizione: "Le mura dei Castra Albana sono scavate nella pietra viva: Giorgia ne ha fatto una palestra di tipo Roccia.",
    medaglia: 'Medaglia Scudo',
    mtDonata: 'mt05',
    capopalestra: {
      nome: 'Giorgia',
      premioSoldi: 4600,
      squadra: [
        { id: 28,  livello: 50 },  // Sandslash (BST 450)
        { id: 305, livello: 51 },  // Lairon (BST 430)
        { id: 76,  livello: 52 },  // Golem (BST 495)
        { id: 112, livello: 53 },  // Rhydon (BST 485)
        { id: 306, livello: 54 },  // Aggron (l'asso, BST 530)
      ],
      dialogoIntro: [
        'ALT! Chi entra nei Castra Albana deve dimostrare il proprio valore!',
        'Sono Giorgia: queste mura sono di pietra viva da duemila anni, e la mia palestra ne custodisce la durezza.',
        'Niente trucchi, niente scuse: solo pietra contro pietra. AVE!'
      ],
      dialogoSconfitta: 'Per Giove! Sei duro come queste mura. La Medaglia Scudo è tua, ad maiora!'
    },
    gregari: [
      { id: 'greg-albano-1', classe: 'Legionario', nome: 'Decio',
        squadra: [{ id: 74, livello: 44 }, { id: 95, livello: 45 }],
        premioSoldi: 900,
        dialogoIntro: ['AVE! Primo ostacolo: il legionario Decio. Nessuno passa senza combattere!'],
        dialogoSconfitta: 'Ritirata tattica.',
        dialogoDopo: ['Hai il ritmo del legionario. Avanza!'] },
      { id: 'greg-albano-2', classe: 'Gladiatrice', nome: 'Fulva',
        squadra: [{ id: 75, livello: 45 }, { id: 185, livello: 45 }],
        premioSoldi: 920,
        dialogoIntro: ['Nell\'arena non si danno sconti. Manco qui!'],
        dialogoSconfitta: 'Pollice verso. Hai vinto.',
        dialogoDopo: ['I Castra Albana non perdonano i deboli.'] },
      { id: 'greg-albano-3', classe: 'Centurione', nome: 'Marco',
        squadra: [{ id: 95, livello: 46 }, { id: 299, livello: 46 }],
        premioSoldi: 940,
        dialogoIntro: ['Comando la terza coorte di questa palestra. A me si risponde con la forza della pietra!'],
        dialogoSconfitta: 'La coorte si ritira.',
        dialogoDopo: ['Avanti verso il tribuno. Il peggio deve ancora venire.'] },
      { id: 'greg-albano-4', classe: 'Veterana', nome: 'Cesira',
        squadra: [{ id: 74, livello: 47 }, { id: 213, livello: 47 }],
        premioSoldi: 960,
        dialogoIntro: ['Vent\'anni di servizio nei Castra Albana. Sfida ogni legionario che trova!'],
        dialogoSconfitta: 'Rispetto per il vincitore.',
        dialogoDopo: ['Giorgia ha cinque Pokémon. Sii pronto a tutto.'] },
      { id: 'greg-albano-5', classe: 'Campione', nome: 'Tertio',
        squadra: [{ id: 222, livello: 47 }, { id: 347, livello: 47 }],
        premioSoldi: 960,
        dialogoIntro: ['Sono il campione dei giochi gladiatori di Albano. Preparati a difenderti!'],
        dialogoSconfitta: 'Sconfitta onorevole.',
        dialogoDopo: ['I tuoi Pokémon combattono con onore. Vai avanti.'] },
      { id: 'greg-albano-6', classe: 'Tribuno', nome: 'Vibio',
        squadra: [{ id: 185, livello: 48 }, { id: 348, livello: 48 }],
        premioSoldi: 980,
        dialogoIntro: ['Come tribuno mi spetta l\'ultima parola prima del Capopalestra. Dimostrami di valere!'],
        dialogoSconfitta: 'Parola data: passi.',
        dialogoDopo: ['Giorgia è avanti. AVE!'] },
      { id: 'greg-albano-7', classe: 'Optio', nome: 'Lucio',
        squadra: [{ id: 299, livello: 48 }, { id: 75, livello: 49 }],
        premioSoldi: 1000,
        dialogoIntro: ['L\'optio è il braccio destro del centurione. Io sono il braccio destro di Giorgia!'],
        dialogoSconfitta: 'Il braccio ha ceduto.',
        dialogoDopo: ["L'Aggron di Giorgia è massiccio. Preparati."] },
      { id: 'greg-albano-8', classe: 'Pretoriano', nome: 'Pio',
        squadra: [{ id: 348, livello: 49 }, { id: 213, livello: 49 }],
        premioSoldi: 1020,
        dialogoIntro: ['Proteggo il Capopalestra. Nessuno entra senza battere me. NESSUNO!'],
        dialogoSconfitta: 'La guardia è caduta.',
        dialogoDopo: ['Sei l\'unico che mi ha battuto quest\'anno. Giorgia ti aspetta. AVE!'] },
    ]
  },
  {
    id: 'ariccia',
    ordine: 7,
    comune: 'Ariccia',
    luogo: 'Piazza di Corte',
    lat: 41.7212, lon: 12.6720,
    tipo: 'Buio',
    levelCap: 56,
    descrizione: 'Tra le fraschette di notte e il viadotto misterioso, dominano i Pokémon di tipo Buio.',
    medaglia: 'Medaglia Fraschetta',
    mtDonata: 'mt07',
    // MN Cascata: permesso concesso direttamente da questa palestra (sessione 12
    // agosto). L'oggetto sul campo resta da assegnare (ancora da decidere dove).
    mnDonata: 'cascata',
    capopalestra: {
      nome: 'Isa',
      premioSoldi: 5200,
      squadra: [
        { id: 262, livello: 56 },  // Mightyena (BST 420)
        { id: 319, livello: 57 },  // Sharpedo (BST 460)
        { id: 275, livello: 57 },  // Shiftry (BST 480)
        { id: 342, livello: 57 },  // Crawdaunt (BST 468)
        { id: 359, livello: 58 },  // Absol (BST 465)
        { id: 229, livello: 58 },  // Houndoom (l'asso, BST 500)
      ],
      dialogoIntro: [
        'Shhh… benvenuto ad Ariccia, dove la notte è padrona.',
        'Sono Isa. Quando le fraschette si svuotano e il ponte resta solo, i miei Pokémon Buio escono a giocare.',
        'Porchetta e vino li lascio agli altri: io mi nutro delle paure degli sfidanti. Fammi vedere le tue!'
      ],
      dialogoSconfitta: 'Hai acceso una luce nel mio buio… La Medaglia Fraschetta è tua. Ora brindiamo, va\'!'
    },
    gregari: [
      { id: 'greg-ariccia-1', classe: 'Oste notturno', nome: 'Tonino',
        squadra: [{ id: 261, livello: 50 }, { id: 198, livello: 51 }],
        premioSoldi: 1100,
        dialogoIntro: ['La fraschetta di notte è un altro mondo. I miei Pokémon Buio si sentono a casa!'],
        dialogoSconfitta: 'Luci accese per te, stanotte.',
        dialogoDopo: ['Isa ti aspetta al buio. Portati una torcia... no, anzi, non farlo.'] },
      { id: 'greg-ariccia-2', classe: 'Porchettaro', nome: 'Sergio',
        squadra: [{ id: 262, livello: 51 }, { id: 228, livello: 51 }],
        premioSoldi: 1120,
        dialogoIntro: ['Porchetta e Pokémon Buio: la mia vita. E ora te li metto in campo entrambi!'],
        dialogoSconfitta: 'Porchetta amara, stavolta.',
        dialogoDopo: ['Il Houndoom di Isa ama il fumo della porchetta. Occhio.'] },
      { id: 'greg-ariccia-3', classe: 'Ombra', nome: 'Nera',
        squadra: [{ id: 302, livello: 52 }, { id: 215, livello: 52 }],
        premioSoldi: 1140,
        dialogoIntro: ['Sono l\'ombra che si muove senza fare rumore. E i miei Pokémon pure!'],
        dialogoSconfitta: 'L\'ombra svanisce.',
        dialogoDopo: ['Di notte sul ponte le ombre si muovono davvero. Non fare il coraggioso.'] },
      { id: 'greg-ariccia-4', classe: 'Fantasma', nome: 'Fantasio',
        squadra: [{ id: 261, livello: 52 }, { id: 359, livello: 53 }],
        premioSoldi: 1160,
        dialogoIntro: ['Vengo dal passato di questo ponte. E il mio Absol porta notizie oscure!'],
        dialogoSconfitta: 'Sparisco nella nebbia.',
        dialogoDopo: ['L\'Absol porta sfortuna? No, porta notizie. Ascoltalo.'] },
      { id: 'greg-ariccia-5', classe: 'Vedetta del ponte', nome: 'Carla',
        squadra: [{ id: 262, livello: 53 }, { id: 228, livello: 53 }],
        premioSoldi: 1180,
        dialogoIntro: ['Guardo il ponte giorno e notte. Di notte ci sono cose che è meglio non vedere… e tu sei una di quelle!'],
        dialogoSconfitta: 'Non lo vedo più arrivare nessuno.',
        dialogoDopo: ['Il ponte di notte è spettacolare. E inquietante.'] },
      { id: 'greg-ariccia-6', classe: 'Noctambulo', nome: 'Orfeo',
        squadra: [{ id: 198, livello: 53 }, { id: 229, livello: 54 }],
        premioSoldi: 1180,
        dialogoIntro: ['Vivo di notte. I miei Pokémon Buio sbocciano sotto la luna!'],
        dialogoSconfitta: 'Il sole sorge anche per me.',
        dialogoDopo: ['Houndoom e la luna piena: bello e terribile.'] },
      { id: 'greg-ariccia-7', classe: 'Spettro', nome: 'Omberto',
        squadra: [{ id: 302, livello: 54 }, { id: 262, livello: 54 }],
        premioSoldi: 1200,
        dialogoIntro: ['Non mi vedi finché non voglio. E quando voglio, è troppo tardi!'],
        dialogoSconfitta: 'Mi hai visto davvero.',
        dialogoDopo: ['Isa si nasconde tra le ombre. Avanza piano.'] },
      { id: 'greg-ariccia-8', classe: 'Ombra', nome: 'Marina',
        squadra: [{ id: 319, livello: 54 }, { id: 228, livello: 55 }],
        premioSoldi: 1210,
        dialogoIntro: ['I Pokémon Buio che allevo sono affilati come lame. Provami!'],
        dialogoSconfitta: 'La lama si è spuntata.',
        dialogoDopo: ['Sei quasi arrivato. Isa è li.'] },
      { id: 'greg-ariccia-9', classe: 'Notturno', nome: 'Giorgione',
        squadra: [{ id: 229, livello: 55 }, { id: 359, livello: 55 }],
        premioSoldi: 1220,
        dialogoIntro: ['Ultimo ostacolo prima di Isa. Supera me se ne sei capace!'],
        dialogoSconfitta: 'La notte ti appartiene.',
        dialogoDopo: ['Isa dietro quella porta. In bocca al lupo nel buio.'] },
    ]
  },
  {
    id: 'genzano',
    ordine: 8,
    comune: 'Genzano di Roma',
    luogo: 'Centro storico (Infiorata)',
    lat: 41.7068, lon: 12.6898,
    tipo: 'Fuoco',
    levelCap: 62,  // ritarato 14 dic 2026: capopalestra = cap+5..+7 in difficile (vedi livelloPalestraDifficile, app.js)
    descrizione: "Sulla via dell'Infiorata, il calore che sale dal sottosuolo vulcanico fa sbocciare i fiori migliori: Camilla coltiva anche Pokémon di tipo Fuoco.",
    medaglia: 'Medaglia Lava',
    mtDonata: 'mt08',
    // MN Sub: permesso concesso direttamente da questa palestra (sessione 12
    // agosto). L'oggetto sul campo resta da assegnare (ancora da decidere dove).
    mnDonata: 'sub',
    capopalestra: {
      nome: 'Camilla',
      premioSoldi: 5800,
      squadra: [
        { id: 38,  livello: 58 },  // Ninetales (BST 505)
        { id: 126, livello: 58 },  // Magmar (BST 495)
        { id: 323, livello: 58 },  // Camerupt (BST 460)
        { id: 324, livello: 59 },  // Torkoal (BST 470)
        { id: 136, livello: 59 },  // Flareon (BST 525)
        { id: 59,  livello: 60 },  // Arcanine (l'asso, BST 555)
      ],
      dialogoIntro: [
        'Benvenuto a Genzano, dove ogni giugno la via si copre di petali per l\'Infiorata!',
        'Sono Camilla, l\'ultima Capopalestra dei Castelli. Sotto questi fiori scorre il calore del vulcano laziale: senza quel fuoco, l\'Infiorata non fiorirebbe così bella.',
        'I miei Pokémon di tipo Fuoco sono la stessa fiamma che nutre i miei fiori. Sei l\'ultimo quadro della mia Infiorata: vediamo di che colori sei fatto!'
      ],
      dialogoSconfitta: 'Splendido… un capolavoro degno dell\'Infiorata! La Medaglia Lava è tua: ora la Via Vittoria e la Lega di Colonna ti aspettano!'
    },
    gregari: [
      { id: 'greg-genz-1', classe: 'Fioraio', nome: 'Petalino',
        squadra: [{ id: 4, livello: 56 }, { id: 5, livello: 57 }],
        premioSoldi: 1300,
        dialogoIntro: ['I fiori parlano a chi sa ascoltare. E i miei Pokémon di Fuoco li scaldano dalle radici!'],
        dialogoSconfitta: 'Un petalo caduto.',
        dialogoDopo: ['Camilla ama i fiori più dei Pokémon. Quasi.'] },
      { id: 'greg-genz-2', classe: 'Artista', nome: 'Fiamma',
        squadra: [{ id: 37, livello: 57 }, { id: 58, livello: 57 }],
        premioSoldi: 1320,
        dialogoIntro: ['Dipingo per l\'Infiorata ogni anno. E i miei Pokémon sono il mio capolavoro vivente!'],
        dialogoSconfitta: 'Un quadro incompiuto.',
        dialogoDopo: ['I Pokémon di Camilla sembrano fatti di brace sotto i petali. Occhio: scottano.'] },
      { id: 'greg-genz-3', classe: 'Giardiniera', nome: 'Rosa',
        squadra: [{ id: 77, livello: 57 }, { id: 218, livello: 57 }],
        premioSoldi: 1340,
        dialogoIntro: ['Ho piantato ogni fiore di questa palestra. E allevo i Pokémon di Fuoco come li coltivo: con pazienza!'],
        dialogoSconfitta: 'Il gelo ha preso il giardino.',
        dialogoDopo: ['Slugma sembra pigro. Invece scioglie qualunque avversario. Quasi.'] },
      { id: 'greg-genz-4', classe: 'Pittrice dei fiori', nome: 'Elisa',
        squadra: [{ id: 155, livello: 57 }, { id: 255, livello: 58 }],
        premioSoldi: 1360,
        dialogoIntro: ['Ogni Infiorata è un capolavoro effimero. Come questa lotta: la perderai in un attimo!'],
        dialogoSconfitta: 'Il capolavoro è tuo.',
        dialogoDopo: ['Torchic zampetta sempre in cerchio qui dentro. È di buon auspicio.'] },
      { id: 'greg-genz-5', classe: 'Infioritrice', nome: 'Elena',
        squadra: [{ id: 156, livello: 58 }, { id: 219, livello: 58 }],
        premioSoldi: 1380,
        dialogoIntro: ['Conosco ogni tecnica dell\'Infiorata. E dei Pokémon di Fuoco pure!'],
        dialogoSconfitta: 'I petali si disperdono.',
        dialogoDopo: ['Quilava scalda la terra intorno. Tienila d\'occhio.'] },
      { id: 'greg-genz-6', classe: 'Custode del braciere', nome: 'Dino',
        squadra: [{ id: 78, livello: 58 }, { id: 256, livello: 58 }],
        premioSoldi: 1380,
        dialogoIntro: ['Tengo in ordine questa palestra. E tengo in ordine anche i rivali scomodi!'],
        dialogoSconfitta: 'Disordine.',
        dialogoDopo: ['Combusken scalcia. Sembrano mosse di danza ma fanno male.'] },
      { id: 'greg-genz-7', classe: 'Fatina della brace', nome: 'Titania',
        squadra: [{ id: 219, livello: 58 }, { id: 322, livello: 58 }],
        premioSoldi: 1400,
        dialogoIntro: ['I miei Pokémon di Fuoco sono benedetti dal calore dell\'Infiorata. Non hai scampo!'],
        dialogoSconfitta: 'La magia si è infranta.',
        dialogoDopo: ['Camerupt porta il vulcano sulla schiena. Doppio pericolo.'] },
      { id: 'greg-genz-8', classe: 'Custode delle Fiamme', nome: 'Mirko',
        squadra: [{ id: 218, livello: 58 }, { id: 156, livello: 59 }],
        premioSoldi: 1420,
        dialogoIntro: ['Conosco l\'arte antica del fuoco che nutre. La imparo dai vecchi libri dell\'Infiorata!'],
        dialogoSconfitta: 'L\'incantesimo si è rotto.',
        dialogoDopo: ['Quilava è quasi pronta per evolvere in Typhlosion. È terrificante.'] },
      { id: 'greg-genz-9', classe: 'Cantastorie', nome: 'Orazio',
        squadra: [{ id: 126, livello: 59 }, { id: 324, livello: 59 }],
        premioSoldi: 1440,
        dialogoIntro: ['Racconto le leggende dell\'Infiorata ai bambini. Ma stasera racconto la tua sconfitta!'],
        dialogoSconfitta: 'Questa storia non me la aspettavo.',
        dialogoDopo: ['Magmar e Torkoal: la coppia più strana e più forte. Poi c\'è Camilla.'] },
      { id: 'greg-genz-10', classe: 'Gran Maga della Brace', nome: 'Ninfa',
        squadra: [{ id: 59, livello: 59 }, { id: 38, livello: 59 }],
        premioSoldi: 1460,
        dialogoIntro: ['Sono la custode dei segreti dell\'Infiorata. L\'ultima porta prima di Camilla: aprila solo se sei pronto!'],
        dialogoSconfitta: 'Il segreto è tuo ora.',
        dialogoDopo: ['Camilla ti aspetta. Ha Arcanine come asso. Vai. Sei pronto.'] },
    ]
  },
];

/* ----------------------------------------------------------
   RIVINCITE DEL RIVALE (F8) — Remo intercetta il giocatore
   davanti ad alcune palestre. 'starter1'/'starter2' = prima/
   seconda evoluzione del suo starter (id base +1 / +2).
   ---------------------------------------------------------- */
const RIVALE_TAPPE = [
  {
    flag: 'remoRivincita1',
    primaDiOrdine: 3, // davanti alla palestra di Marino (cap 28)
    premioSoldi: 2800,
    squadra: [
      { id: 17,  livello: 27 },         // Pidgeotto (BST 349)
      { id: 262, livello: 28 },         // Mightyena (BST 420)
      { id: 64,  livello: 28 },         // Kadabra (BST 400)
      { id: 'starter1', livello: 30 },  // starter evoluto (l'asso, al cap!)
    ],
    dialogoIntro: [
      'Ehi ehi, guarda chi si rivede! Ti stavo aspettando davanti alla fontana!',
      'Mentre tu giocavi col Pokédex, io ho messo insieme una VERA squadra. E il mio starter si è già evoluto!',
      'Vediamo se da quella lotta nel laboratorio sei migliorato… ne dubito!'
    ],
    dialogoSconfittaRemo: 'Ma daiii! Di nuovo?!',
    dialogoDopoVittoria: [
      'Uffa! Sei migliorato sul serio…',
      'Vabbè, la palestra di Marino te la lascio. Ma a sud ci rivedremo, promesso!'
    ],
    dialogoDopoSconfitta: [
      'Ahah! Visto? Io mi alleno mica per finta!',
      'Cura i tuoi Pokémon e riprova, va\'. Ti aspetto qui!'
    ]
  },
  {
    flag: 'remoRivincita2',
    primaDiOrdine: 6, // davanti alla palestra di Albano (cap 46)
    premioSoldi: 4600,
    squadra: [
      { id: 18,  livello: 47 },         // Pidgeot (BST 479)
      { id: 65,  livello: 47 },         // Alakazam (BST 500)
      { id: 262, livello: 48 },         // Mightyena
      { id: 330, livello: 48 },         // Flygon (BST 520)
      { id: 'starter2', livello: 50 },  // starter forma finale (l'asso, al cap!)
    ],
    dialogoIntro: [
      'Fermo lì! Pensavi di sfidare la Legione senza prima passare su di me?',
      'Cinque Pokémon, tutti allenati duramente. E il mio starter ha raggiunto la FORMA FINALE.',
      'Stavolta non hai speranze!'
    ],
    dialogoSconfittaRemo: 'Impossibile! Ero più forte!',
    dialogoDopoVittoria: [
      'Ok, ok… lo ammetto: sei più forte di me. Per ORA.',
      'Vai pure da Giorgia. Ma non rilassarti: prima di Genzano mi ritroverai!'
    ],
    dialogoDopoSconfitta: [
      'Te l\'avevo detto! La forma finale non perdona!',
      'Riposati al Centro Pokémon e riprova quando sei pronto.'
    ]
  },
  {
    flag: 'remoRivincita3',
    primaDiOrdine: 8, // davanti alla palestra di Genzano (cap 58)
    premioSoldi: 5800,
    squadra: [
      { id: 18,  livello: 57 },         // Pidgeot
      { id: 65,  livello: 58 },         // Alakazam
      { id: 359, livello: 58 },         // Absol (BST 465)
      { id: 330, livello: 58 },         // Flygon
      { id: 143, livello: 58 },         // Snorlax (BST 540)
      { id: 'starter2', livello: 59 },  // starter forma finale (l'asso, al cap!)
    ],
    dialogoIntro: [
      'Eccoci all\'ultima palestra… e all\'ultima occasione per fermarti!',
      'Squadra completa, sei contro sei. Ho allenato ogni singolo Pokémon pensando a questo momento.',
      'Se vuoi l\'Infiorata di Camilla, dovrai passare sul mio Snorlax!'
    ],
    dialogoSconfittaRemo: 'No… NO! La mia squadra perfetta!',
    dialogoDopoVittoria: [
      'Sei contro sei, e hai vinto lo stesso…',
      'Va bene, hai vinto TU il diritto di arrivare primo alla Lega. Ma io sarò lì ad aspettarti, a Colonna. È una promessa!'
    ],
    dialogoDopoSconfitta: [
      'SÌ! Questa è la squadra che porterò alla Lega!',
      'Curati e riprova pure… tanto il risultato non cambia!'
    ]
  },
];

/* ----------------------------------------------------------
   CENTRI POKÉMON — uno per comune, vicino al centro storico.
   Avvicinandosi (entro RAGGIO_CURA metri) si può curare
   gratuitamente la squadra cliccando il marker sulla mappa.
   ---------------------------------------------------------- */
const RAGGIO_CURA = 150; // distanza massima in metri per usare il Centro

const CENTRI_POKEMON = [
  { id: 'cp-borgata',       comune: 'Borgata Tuscolana',   lat: 41.8423, lon: 12.6158 }, // necessario per tutorial "Dormi"
  { id: 'cp-frascati',      comune: 'Frascati',            lat: 41.8066, lon: 12.6818 },
  { id: 'cp-grottaferrata', comune: 'Grottaferrata',       lat: 41.7873, lon: 12.6692 },
  { id: 'cp-marino',        comune: 'Marino',              lat: 41.7700, lon: 12.6645 },
  { id: 'cp-monte-porzio',  comune: 'Monte Porzio Catone', lat: 41.8150, lon: 12.7170 },
  { id: 'cp-rocca-di-papa', comune: 'Rocca di Papa',       lat: 41.7620, lon: 12.7110 },
  { id: 'cp-albano',        comune: 'Albano Laziale',      lat: 41.7295, lon: 12.6580 },
  { id: 'cp-ariccia',       comune: 'Ariccia',             lat: 41.7200, lon: 12.6738 },
  { id: 'cp-genzano',       comune: 'Genzano di Roma',     lat: 41.7080, lon: 12.6912 },
  { id: 'cp-castel-gandolfo', comune: 'Castel Gandolfo',   lat: 41.7476, lon: 12.6500 },
  { id: 'cp-nemi',          comune: 'Nemi',                lat: 41.7203, lon: 12.7186 },
  { id: 'cp-colonna',       comune: 'Colonna',             lat: 41.8337, lon: 12.7532 },
];

/* ----------------------------------------------------------
   ABITANTI DELLE CITTÀ (F9) — un marker 💬 per comune.
   Parlandoci esce una battuta a caso tra quelle del paese
   (colore locale + mezzi indizi). Testi da docs/DIALOGHI-NPC.md.
   ---------------------------------------------------------- */
const ABITANTI = [
  { id: 'ab-borgata', comune: 'Borgata Tuscolana', lat: 41.8415, lon: 12.6140, battute: [
    { nome: 'Sora Pina', testo: "A regà, ma 'ndo vai co' quel bestione? Ai miei tempi se usciva co' 'na fionda e bastava!" },
    { nome: 'Ragazzino', testo: "Mio cugino dice che il suo Rattata è il più forte de tutto er quartiere. Secondo me dice fregnacce." },
    { nome: 'Pensionato', testo: "Una volta qui era tutta campagna. Mo' è tutto un Pidgey che te ruba la merenda." },
    { nome: 'Tizio del GRA', testo: "Esci dar raccordo? Prima volta? In bocca ar lupo… ai Castelli mangiano li romani. (ride da solo)" },
    { nome: 'Signora con la borsa', testo: "Se vai dal Professore digli che me deve ancora ridà la teglia. Trent'anni che aspetto." },
  ]},
  { id: 'ab-frascati', comune: 'Frascati', lat: 41.8030, lon: 12.6785, battute: [
    { nome: 'Settimio il cantiniere', testo: "Sai qual è il segreto del Frascati DOC? L'uva. E un Oddish che tiene lontane le lumache. Genio mio." },
    { nome: 'Turista perso', testo: "Scusa, la Villa Aldobrandini? Cammino da un'ora e trovo solo Pidgey che ridono." },
    { nome: 'Oste', testo: "Qui se beve bene e se lotta meglio. Donnie? Quello te frega co' le piante, attento." },
    { nome: "Ragazza con l'ombrellino", testo: "Dicono che di notte, alle fontane di Villa Aldobrandini, si vede 'na cosa rosa che svolazza. Sarà er vino, mah." },
    { nome: 'Vecchietto', testo: "Ai miei tempi se lottava co' le bocce, mica coi Pokémon. E se vinceva pure." },
  ]},
  { id: 'ab-grottaferrata', comune: 'Grottaferrata', lat: 41.7852, lon: 12.6658, battute: [
    { nome: 'Cesare il fornaio', testo: "Pizza bianca appena sfornata! Manco il tuo Pokémon resiste all'odore. Anvedi come drizza le orecchie." },
    { nome: "Fra' Bartolo", testo: "Pace a te, viandante. E pure al tuo… come si chiama? Ah, un Pokémon. Bene, anche lui è creatura." },
    { nome: 'Anselmo il rigattiere', testo: "Roba usata, roba bona! C'ho pure 'na Poké Ball mezza ammaccata, te la do a metà prezzo." },
    { nome: 'Studentessa', testo: "Studio l'abbazia da tre mesi. I monaci coi Pokémon Psico so' più tranquilli de me prima de 'n esame." },
    { nome: 'Tizio col cane', testo: "No, 'sto qua è un cane normale eh. Non tutto quello che cammina è un Pokémon, oh." },
  ]},
  { id: 'ab-marino', comune: 'Marino', lat: 41.7692, lon: 12.6635, battute: [
    { nome: 'Nello il vignarolo', testo: "Alla Sagra dell'Uva dalla fontana esce VINO. Giuro! L'anno scorso un Magikarp c'è cascato dentro e è uscito allegro." },
    { nome: 'Pina della Sagra', testo: "Te la prepari la cesta pe' la Sagra? Porta un Pokémon Acqua, che se la fontana s'intasa serve." },
    { nome: 'Bambino bagnato', testo: "So' caduto nella fontana. Matilde ha riso. Pure il suo Gyarados ha riso." },
    { nome: 'Pescatore annoiato', testo: "Pesco da stamattina. Solo Magikarp. Sempre Magikarp. UN Magikarp lo vòi?" },
    { nome: 'Signora', testo: "Marino è la città del vino. E del traffico. Soprattutto del traffico." },
  ]},
  { id: 'ab-monte-porzio', comune: 'Monte Porzio Catone', lat: 41.8158, lon: 12.7143, battute: [
    { nome: 'Ruggero il meteorologo', testo: "Tra qualche giorno piove. E quando piove qui, sull'osservatorio, i fulmini fanno cose strane. Tiè, segnatelo." },
    { nome: "Aldo l'astrofilo", testo: "La notte, nei giorni dispari, col telescopio si vedono cose… Una volta ho visto 'na stella che s'è mossa. O era 'n moscerino." },
    { nome: 'Studente di astronomia', testo: "Biretta è la Capopalestra più sveglia dei Castelli. Letteralmente: non dorme mai, guarda le stelle." },
    { nome: 'Vecchietto col cappello', testo: "Lassù all'osservatorio fanno la scienza. Io guardo le stelle dalla finestra e mi basta." },
    { nome: 'Ragazza', testo: "C'ho un Magnemite che si attacca alla calamita del frigo. Comodo, ma poi non se stacca più." },
  ]},
  { id: 'ab-rocca-di-papa', comune: 'Rocca di Papa', lat: 41.7614, lon: 12.7086, battute: [
    { nome: 'Bruno la guida', testo: "La Via Sacra la fecero i romani, basolo su basolo. Quassù i Pokémon Roccia so' duri come 'sti sassi." },
    { nome: 'Anziano del Carpino', testo: "Maschio delle Faete, Monte Cavo… i due giganti. Da ragazzo ci salivo a piedi. Mo' ce mando il Pokémon." },
    { nome: 'Signora col cane', testo: "Il mio Growlithe non vole più camminà in salita. Pure lui s'è romanizzato." },
    { nome: 'Ragazzino', testo: "Ho sentito un BOOM sotto terra ieri notte. Papà dice è il vulcano. Mamma dice è papà dopo i fagioli." },
  ]},
  { id: 'ab-albano', comune: 'Albano Laziale', lat: 41.7318, lon: 12.6570, battute: [
    { nome: 'Settimio il legionario', testo: "AVE! Qui stanziava la Seconda Legione Partica. Giorgia tiene viva la disciplina. E le sue pietre menano pure forte." },
    { nome: 'Storico', testo: "I Castra Albana, l'accampamento, le terme di Cellomaio… Albano è Roma in piccolo. Coi Pokémon in più." },
    { nome: 'Bambino con la spada di legno', testo: "Da grande faccio la Capopalestra de Roccia come Giorgia! Intanto meno mi' sorella. Per allenarmi." },
    { nome: 'Tizio sospettoso', testo: "Hai visto pure tu quelli vestiti di grigioverde gironzolà vicino al lago? Non me piaceno per niente." },
  ]},
  { id: 'ab-ariccia', comune: 'Ariccia', lat: 41.7218, lon: 12.6710, battute: [
    { nome: 'Sora Nunzia della fraschetta', testo: "Porchetta e vino, fijo! Mangia, che pure il tuo Pokémon c'ha 'na faccia smunta. Tiè, 'na fetta pure a lui." },
    { nome: 'Peppe er porchettaro', testo: "Porchetta de Ariccia IGP, mica pizza e fichi! L'aroma fa svenì pure gli Houndoom de Isa." },
    { nome: 'Il vecchio del ponte', testo: "Di giorno è solo un ponte. Di notte… guarda mejo le ombre. A volte te guardano indietro." },
    { nome: 'Musicista', testo: "Suono nelle fraschette. Di notte qui i Pokémon Buio escono a sentì la musica. Pubblico strano, ma applaude." },
    { nome: 'Turista', testo: "Sono venuto pe' la porchetta. So' rimasto pe' la porchetta. Domani? Ancora porchetta." },
  ]},
  { id: 'ab-genzano', comune: 'Genzano di Roma', lat: 41.7074, lon: 12.6888, battute: [
    { nome: 'Romolo il panettiere', testo: "Pane de Genzano IGP, fijo! Crosta che canta. Ce reggi sopra pure un Snorlax e non se rompe." },
    { nome: "Iolanda dell'Infiorata", testo: "Ogni giugno copriamo la via di petali. Un anno feci un Gyarados tutto de fiori. Venne 'na meraviglia." },
    { nome: 'Bambina', testo: "Camilla è bravissima coi fiori. Ma se la fai arrabbià, i suoi Folletto te le sòneno. Delicati de fuori, cattivelli de dentro." },
    { nome: 'Fioraio', testo: "Petali a tonnellate per l'Infiorata. E un Bellsprout che me li sceglie pe' colore. Dipendente modello." },
    { nome: 'Vecchietto', testo: "Dopo Genzano c'è la Via Vittoria. Robba seria. Curate bene, e non te fa' fregà dal panorama." },
  ]},
  { id: 'ab-castel-gandolfo', comune: 'Castel Gandolfo', lat: 41.7476, lon: 12.6500, battute: [
    { nome: 'Guardia', testo: "La residenza è zona riservata. No, non puoi entrà. No, nemmeno col Pokédex." },
    { nome: 'Tonino il barcaiolo', testo: "Giro sul lago? Co' 'sto Surf che ce vòi a remà. Dicono che giù in fondo dorme qualcosa de grosso… io non scendo." },
    { nome: 'Signora buffa', testo: "Il Papa c'ha un Pokémon? Dicono de sì. Dicono che è un… Slowpoke. Ce sta tutto, no?" },
  ]},
  { id: 'ab-nemi', comune: 'Nemi', lat: 41.7200, lon: 12.7180, battute: [
    { nome: 'Rosa la fragolara', testo: "Fragoline de Nemi, le più piccole e le più bone! Una pe' te, una pe' me, una… ndo' è finita? L'ha presa er Pokémon." },
    { nome: 'Custode del Museo delle Navi', testo: "Qui c'erano le navi di Caligola. E dicono… altre cose, custodite. Roba antica. Roba che è mejo non svejà." },
    { nome: 'Pescatore', testo: "Lo specchio de Diana, lo chiamano. La notte è tutta un'altra storia. C'è chi giura d'aver visto correre 'na cosa sull'acqua." },
  ]},
  { id: 'ab-colonna', comune: 'Colonna', lat: 41.8340, lon: 12.7540, battute: [
    { nome: 'Anziano', testo: "Qui c'è la Lega. Solo i mejo ce arrivano. Tu… mah, vedremo." },
    { nome: 'Tizio davanti al Bunkerino', testo: "Quella cantina laggiù? Strana. Entra gente in camice, esce gente che non parla. Io me faccio li fatti mia." },
    { nome: 'Ragazzo', testo: "Hai battuto tutte e otto le palestre? E mo' viene il difficile. In bocca ar lupo, campione." },
  ]},
];

/* ----------------------------------------------------------
   DONATORI DELLE MN (F9) — NPC che regalano le MN.
   Si sbloccano con un numero minimo di Medaglie.
   mn: chiave in stato.mn ('taglio' | 'surf' | 'volo').
   ---------------------------------------------------------- */
const DONATORI_MN = [
  {
    // Davanti alla sua bottega, a Frascati centro (2 gen 2027): fermo, col fumetto delle forbici.
    id: 'mn-taglio', mn: 'taglio', nomeMN: 'MN Taglio',
    nome: "Fra' Potatore", comune: 'Frascati',
    lat: 41.8067, lon: 12.6806,
    palestraRichiesta: 'frascati',
    medaglieMin: 1,   // fallback documentativo, la vera condizione è palestraRichiesta
    dialogoPrima: [
      'Pace e bene! Sono Fra\' Potatore: viti, siepi e alberelli dei Castelli passano tutti dalle mie forbici.',
      'Ti insegnerei volentieri il mestiere, ma sei ancora troppo debole. Torna più avanti!'
    ],
    dialogoDono: [
      'Pace e bene! Sono Fra\' Potatore. E tu sei {cresciuto|cresciuta} in fretta, si vede da come ti guardano i tuoi Pokémon.',
      'Allora ti affido la MN TAGLIO. Insegnala a uno di loro!',
      'Quando un alberello chiude la strada, mettiti davanti e premi A. Un colpo netto, e si passa.'
    ],
    dialogoDopo: [
      'Un taglio fatto bene non fa male alla pianta: le fa spazio.',
      'Se trovi un alberello in mezzo alla strada, mettiti davanti e premi A.'
    ]
  },
  {
    id: 'mn-surf', mn: 'surf', nomeMN: 'MN Surf',
    nome: 'Nonna Assunta', comune: 'Lago di Albano',
    lat: 41.7420, lon: 12.6580,
    palestraRichiesta: 'monte-porzio',   // si sblocca sconfiggendo la palestra di Monte Porzio
    medaglieMin: 4,   // fallback documentativo, la vera condizione è palestraRichiesta
    // Sess. 2 ott 2026 (richiesta di Luca): Nonna Assunta si è spostata
    // dentro la casa sul lago, custodita dal nipote (trainer forte,
    // id 'npc_casa_sul_lago_1' in dati/trainer.js) — finché non lo batti
    // non ti fa nemmeno avvicinare alla nonna per il discorso della MN.
    trainerRichiesto: 'npc_casa_sul_lago_1',
    dialogoPrima: [
      'Fijo, quella canna vale più de te. Ma prima fatti le ossa.',
      'Adesso sei troppo debole, er lago te se magna. Torna più avanti, e t\'imparo a nuotà.'
    ],
    // Mostrato quando la palestra è già fatta ma il nipote non è ancora battuto.
    dialogoPrimaNipote: [
      'Fijo mio nipote te vole mette alla prova prima. È protettivo, embè!',
      'Battilo e po\' torna da me, che t\'imparo a nuotà coi Pokémon.'
    ],
    dialogoDono: [
      'Bravo regazzino, hai pure convinto mio nipote! Come promesso, t\'imparo a nuotà coi Pokémon.',
      'Tieni la MN SURF!',
      'Mo\' puoi solcà il Lago Albano e il Lago di Nemi. Ma occhio a quello che dorme là sotto…'
    ],
    dialogoDopo: ['Vai a nuotà, fijo, che l\'acqua è bona! E saluta li pesci da parte mia.']
  },
  {
    id: 'mn-volo', mn: 'volo', nomeMN: 'MN Volo',
    nome: 'Faustino il funicolarista', comune: 'Rocca di Papa',
    lat: 41.7625, lon: 12.7100,
    palestraRichiesta: 'albano',   // sessione 12 agosto: permesso dopo la palestra di Albano, non a medaglie
    medaglieMin: 6,   // fallback documentativo, la vera condizione è palestraRichiesta
    dialogoPrima: [
      'La funicolare risale dar \'32! Ma in cima ce porto solo i campioni veri.',
      'Tu sei ancora troppo debole pe\' quell\'aria fina. Torna più avanti, e te faccio vedè er mondo dall\'alto.'
    ],
    dialogoDono: [
      'Sei salito fin quassù? Bravo. Da Monte Cavo se vede tutto er Lazio.',
      'Da quassù i Pokémon imparano a guardà er mondo dall\'alto. Tieni la MN VOLO!',
      'Mo\' co\' un Pokémon che la sa usà voli in un lampo verso le città che hai già visitato. Usa il pulsante ✈️!'
    ],
    dialogoDopo: ['Vòi un altro giro in cima? Quando vòi. L\'aria fina fa bene ar Pokédex.']
  },
  {
    // MN Spaccaroccia (richiesta di Luca, 6 ott 2026): un tizio dentro una
    // casa di Castel Gandolfo, sbloccato dopo la Medaglia Stella (Biretta,
    // Monte Porzio, P4) — non dopo Marino come scritto in CLAUDE.md v1,
    // scelta esplicita rifatta in questa sessione.
    id: 'mn-spaccaroccia', mn: 'spaccaroccia', nomeMN: 'MN Spaccaroccia',
    nome: 'Spaccatore', comune: 'Castel Gandolfo',
    lat: 41.7503, lon: 12.6525,
    palestraRichiesta: 'monte-porzio',
    medaglieMin: 4,   // fallback documentativo, la vera condizione è palestraRichiesta
    dialogoPrima: [
      'Cerco gente forte, per spaccare i massi. E tu non sei ancora all\'altezza.',
      'Torna più avanti, quando la tua squadra sarà cresciuta.'
    ],
    dialogoDono: [
      'Guarda che squadra! Adesso sì che sei {pronto|pronta}.',
      'Tieni la MN SPACCAROCCIA: con questa i tuoi Pokémon sbriciolano i massi che bloccano certi sentieri.'
    ],
    dialogoDopo: ['Un colpo solo, ma nel punto giusto. Trova una roccia crepata, mettiti davanti e premi A.']
  },
];

/* ----------------------------------------------------------
   ALLENATORI DI PERCORSO E DUNGEON (F9)
   Marker ⚔️ sulla mappa; si sfidano UNA VOLTA (poi danno solo una
   battuta). Squadre coerenti col livello della zona, premio in
   Pokéyen alla vittoria. Tutti gli ID ≤ 386.
   ---------------------------------------------------------- */
const ALLENATORI = [
  // ── Percorso Tuscolana (tutorial, Lv 4-7) ──
  {
    id: 'all-tusc-1', classe: 'Pivello', nome: 'Gino', zona: 'Percorso Tuscolana',
    lat: 41.8300, lon: 12.6420, premioSoldi: 300,
    squadra: [{ id: 19, livello: 5 }, { id: 16, livello: 5 }], // Rattata, Pidgey
    dialogoIntro: ['Ao! Primo giorno da allenatore pure per te? Vediamo chi ha studiato meglio!'],
    dialogoSconfitta: 'E vabbè, tanto stavo a giocà.',
    dialogoDopo: ['La prossima volta me alleno de più, giuro.']
  },
  {
    id: 'all-tusc-2', classe: 'Esploratrice', nome: 'Lia', zona: 'Percorso Tuscolana',
    lat: 41.8150, lon: 12.6600, premioSoldi: 360,
    squadra: [{ id: 161, livello: 6 }, { id: 16, livello: 6 }, { id: 19, livello: 7 }], // Sentret, Pidgey, Rattata
    dialogoIntro: ['Sto mappando la Via Tuscolana coi miei Pokémon. Tu mi sembri un buon ostacolo da studiare!'],
    dialogoSconfitta: 'Dati raccolti: sei più forte di me.',
    dialogoDopo: ['Verso Frascati la strada è in salita. In bocca al lupo!']
  },

  // ── Vigne di Frascati (Lv 6-9, Erba) ──
  {
    id: 'all-frasc-1', classe: 'Vendemmiatore', nome: 'Bacco', zona: 'Vigne di Frascati',
    lat: 41.8000, lon: 12.6940, premioSoldi: 480,
    squadra: [{ id: 43, livello: 7 }, { id: 69, livello: 9 }], // Oddish, Bellsprout
    dialogoIntro: ['Tra un filare e l\'altro alleno Pokémon Erba. Come il Frascati, prima t\'inganno e poi te frego!'],
    dialogoSconfitta: 'Annata storta, questa.',
    dialogoDopo: ['Assaggia un acino, va\', che te lo meriti.']
  },
  {
    id: 'all-frasc-2', classe: 'Contadina', nome: 'Rosa', zona: 'Vigne di Frascati',
    lat: 41.8045, lon: 12.6985, premioSoldi: 540,
    squadra: [{ id: 187, livello: 9 }, { id: 43, livello: 10 }], // Hoppip, Oddish
    dialogoIntro: ['I miei Pokémon crescono col sole dei Castelli. Forti e testardi, come me!'],
    dialogoSconfitta: 'Mannaggia ar trattore.',
    dialogoDopo: ['Le vigne le curo io, mica i turisti!']
  },

  // ── Boschi del Tuscolo (DUNGEON, Lv 8-12, coleottero/erba/rovine) ──
  {
    id: 'all-bosco-1', classe: 'Coleotterista', nome: 'Bruco', zona: 'Boschi del Tuscolo',
    lat: 41.7920, lon: 12.7350, premioSoldi: 540,
    squadra: [{ id: 10, livello: 9 }, { id: 11, livello: 10 }, { id: 14, livello: 10 }], // Caterpie, Metapod, Kakuna
    dialogoIntro: ['Shhh! Stavo osservando un Metapod. Ma una bella lotta non si rifiuta mai!'],
    dialogoSconfitta: 'I miei insetti hanno ancora da crescere.',
    dialogoDopo: ['Nel bosco i coleotteri si nascondono tra le foglie. Cercali!']
  },
  {
    id: 'all-bosco-2', classe: 'Scout', nome: 'Tito', zona: 'Boschi del Tuscolo',
    lat: 41.7900, lon: 12.7395, premioSoldi: 600,
    squadra: [{ id: 13, livello: 10 }, { id: 14, livello: 11 }, { id: 69, livello: 11 }], // Weedle, Kakuna, Bellsprout
    dialogoIntro: ['Conosco ogni sentiero di questo bosco. E ogni allenatore che ci passa lo sfido!'],
    dialogoSconfitta: 'Mi sono perso... nella tua strategia.',
    dialogoDopo: ['Le rovine del Tuscolo sono da quella parte. Roba antica.']
  },
  {
    id: 'all-bosco-3', classe: 'Archeologa', nome: 'Livia', zona: 'Boschi del Tuscolo',
    lat: 41.7945, lon: 12.7360, premioSoldi: 660,
    squadra: [{ id: 74, livello: 11 }, { id: 46, livello: 12 }], // Geodude, Paras
    dialogoIntro: ['Scavo tra i ruderi del Tuscolo. Sotto la terra dei Castelli c\'è di tutto… anche guai!'],
    dialogoSconfitta: 'Reperti intatti, orgoglio in frantumi.',
    dialogoDopo: ['Dicono che tra queste rovine appaia un Pokémon verde, ogni tanto…']
  },
  {
    id: 'all-bosco-4', classe: 'Eremita', nome: 'Silvio', zona: 'Boschi del Tuscolo',
    lat: 41.7905, lon: 12.7330, premioSoldi: 720,
    squadra: [{ id: 43, livello: 11 }, { id: 69, livello: 12 }, { id: 44, livello: 14 }], // Oddish, Bellsprout, Gloom
    dialogoIntro: ['Vivo nel bosco da anni. I miei Pokémon Erba sono la mia famiglia. Mostrami rispetto… in battaglia!'],
    dialogoSconfitta: 'La natura sceglie il più forte. Oggi sei tu.',
    dialogoDopo: ['Il silenzio del bosco insegna più di mille palestre.']
  },

  // ── Vigne di Marino (Lv 7-10) ──
  {
    id: 'all-marino-1', classe: 'Sommelier', nome: 'Otello', zona: 'Vigne di Marino',
    lat: 41.7560, lon: 12.6710, premioSoldi: 600,
    squadra: [{ id: 43, livello: 10 }, { id: 44, livello: 11 }], // Oddish, Gloom
    dialogoIntro: ['Riconosco un\'annata da un sorso e un allenatore da uno sguardo. Tu sei… ancora acerbo!'],
    dialogoSconfitta: 'Retrogusto amaro, questa sconfitta.',
    dialogoDopo: ['Alla Sagra dell\'Uva la fontana versa vino. Giuro!']
  },
  {
    id: 'all-marino-2', classe: 'Monello', nome: 'Ciccio', zona: 'Vigne di Marino',
    lat: 41.7588, lon: 12.6748, premioSoldi: 480,
    squadra: [{ id: 165, livello: 9 }, { id: 10, livello: 10 }], // Ledyba, Caterpie
    dialogoIntro: ['Ho trovato una coccinella gigante tra le viti! Te la faccio assaggià!'],
    dialogoSconfitta: 'Uffa, ho perso pure oggi.',
    dialogoDopo: ['Mamma dice che devo studià invece de lottà. Bah.']
  },

  // ── Boschetto Segreto (post-Taglio, Lv 12-15) ──
  {
    id: 'all-boschetto-1', classe: 'Boscaiolo', nome: 'Silvano', zona: 'Boschetto Segreto',
    lat: 41.7832, lon: 12.6758, premioSoldi: 840,
    squadra: [{ id: 44, livello: 15 }, { id: 70, livello: 15 }, { id: 114, livello: 16 }], // Gloom, Weepinbell, Tangela
    dialogoIntro: ['Sei riuscito a tagliare l\'alberello, eh? Allora sei degno di sfidarmi qui dentro!'],
    dialogoSconfitta: 'Hai la stoffa del taglialegna.',
    dialogoDopo: ['Pochi conoscono questo boschetto. Tienilo per te.']
  },

  // ── Grotta del Vulcano (DUNGEON, Lv 16-22, roccia/terra/fuoco) ──
  {
    id: 'all-grotta-1', classe: 'Speleologo', nome: 'Igor', zona: 'Grotta del Vulcano',
    lat: 41.7490, lon: 12.7150, premioSoldi: 1020,
    squadra: [{ id: 41, livello: 19 }, { id: 74, livello: 20 }, { id: 66, livello: 20 }], // Zubat, Geodude, Machop
    dialogoIntro: ['Esploro le viscere del Vulcano Laziale. Qui sotto fa caldo… e si lotta forte!'],
    dialogoSconfitta: 'Mi hai mandato al tappeto, nel buio.',
    dialogoDopo: ['Più giù dicono che dorma qualcosa di enorme. Non scendo da solo.']
  },
  {
    id: 'all-grotta-2', classe: 'Minatore', nome: 'Pino', zona: 'Grotta del Vulcano',
    lat: 41.7478, lon: 12.7128, premioSoldi: 1200,
    squadra: [{ id: 74, livello: 21 }, { id: 75, livello: 22 }, { id: 95, livello: 22 }], // Geodude, Graveler, Onix
    dialogoIntro: ['Picconata dopo picconata, i miei Pokémon Roccia sono diventati duri come il peperino!'],
    dialogoSconfitta: 'Hai sfondato la mia parete.',
    dialogoDopo: ['Occhio ai massi: certi si muovono da soli, quaggiù.']
  },
  {
    id: 'all-grotta-3', classe: 'Piromane', nome: 'Cenere', zona: 'Grotta del Vulcano',
    lat: 41.7502, lon: 12.7126, premioSoldi: 1200,
    squadra: [{ id: 218, livello: 21 }, { id: 322, livello: 22 }], // Slugma, Numel
    dialogoIntro: ['Il calore del vulcano è il mio elemento. I miei Pokémon di Fuoco ti inceneriranno!'],
    dialogoSconfitta: 'La mia fiamma… si è spenta.',
    dialogoDopo: ['Quel bagliore rosso in fondo alla grotta… meglio non avvicinarsi.']
  },

  // ── Monte Cavo (pre-Lega, Lv 40-44, roccia/volante/lotta) ──
  {
    id: 'all-cavo-1', classe: 'Alpinista', nome: 'Vetta', zona: 'Monte Cavo',
    lat: 41.7400, lon: 12.7050, premioSoldi: 2520,
    squadra: [{ id: 67, livello: 44 }, { id: 75, livello: 45 }, { id: 227, livello: 46 }], // Machoke, Graveler, Skarmory
    dialogoIntro: ['Sono salito fin quassù a piedi. Chi non regge l\'altura, non regge la mia squadra!'],
    dialogoSconfitta: 'In cima ci arrivi davvero. Complimenti.',
    dialogoDopo: ['Da quassù la Lega di Colonna sembra vicina. Ma è dura.']
  },
  {
    id: 'all-cavo-2', classe: 'Veterano', nome: 'Aquilio', zona: 'Monte Cavo',
    lat: 41.7555, lon: 12.7000, premioSoldi: 2640,
    squadra: [{ id: 22, livello: 46 }, { id: 76, livello: 47 }, { id: 112, livello: 48 }], // Fearow, Golem, Rhydon
    dialogoIntro: ['Ne ho viste di battaglie su queste cime. Tu sei solo l\'ultima. Fammi divertire!'],
    dialogoSconfitta: 'Una nuova generazione avanza. Bene così.',
    dialogoDopo: ['Allenati ancora: alla Via Vittoria non si fanno sconti.']
  },

  // ── Percorso Tuscolana — altri allenatori (auto-trigger entro 80 m) ──
  {
    id: 'all-tusc-3', classe: 'Scolaretto', nome: 'Memmo', zona: 'Percorso Tuscolana',
    lat: 41.8380, lon: 12.6330, premioSoldi: 360,
    squadra: [{ id: 261, livello: 5 }, { id: 263, livello: 6 }], // Poochyena, Zigzagoon
    dialogoIntro: ['Oggi la maestra non c\'è! Lotto con te invece de fa\' i compiti!'],
    dialogoSconfitta: 'Uffa, e mo\' che je dico a casa?',
    dialogoDopo: ['Dopo \'sta lotta i compiti me sembrano facili!']
  },
  {
    id: 'all-tusc-4', classe: 'Ciclista', nome: 'Dario', zona: 'Percorso Tuscolana',
    lat: 41.8120, lon: 12.6580, premioSoldi: 420,
    squadra: [{ id: 16, livello: 6 }, { id: 161, livello: 7 }, { id: 19, livello: 7 }], // Pidgey, Sentret, Rattata
    dialogoIntro: ['Scendo dalla Tuscolana a tutta velocità! Tieni il passo, se ci riesci!'],
    dialogoSconfitta: 'Frenata d\'emergenza. Hai vinto tu.',
    dialogoDopo: ['Sali a Frascati: la salita è dura ma il panorama vale.']
  },

  // ── Vigne di Frascati — altro allenatore ──
  {
    id: 'all-frasc-3', classe: 'Giardiniera', nome: 'Iride', zona: 'Vigne di Frascati',
    lat: 41.8035, lon: 12.6975, premioSoldi: 540,
    squadra: [{ id: 69, livello: 9 }, { id: 187, livello: 9 }, { id: 43, livello: 10 }], // Bellsprout, Hoppip, Oddish
    dialogoIntro: ['Curo i giardini di Villa Aldobrandini. I miei Pokémon Erba sono fioriti apposta per te!'],
    dialogoSconfitta: 'Hai colto la vittoria come un fiore.',
    dialogoDopo: ['Di notte, tra le fontane, dicono si veda qualcosa di rosa…']
  },

  // ── Vigne di Marino — altro allenatore ──
  {
    id: 'all-marino-3', classe: 'Allevatrice', nome: 'Lina', zona: 'Vigne di Marino',
    lat: 41.7565, lon: 12.6745, premioSoldi: 600,
    squadra: [{ id: 183, livello: 10 }, { id: 270, livello: 11 }], // Marill, Lotad
    dialogoIntro: ['Cresco i miei Pokémon con l\'acqua di sorgente di Marino. Sani e forti!'],
    dialogoSconfitta: 'Bravo, li hai cresciuti meglio tu.',
    dialogoDopo: ['Alla Sagra dell\'Uva torna: si fa festa per tutti!']
  },

  // ── Campagna tra Ariccia e Genzano (tratta tardo-gioco, Lv 30-40) ──
  {
    id: 'all-camp-1', classe: 'Ranger', nome: 'Albio', zona: 'Campagna dei Castelli',
    lat: 41.7270, lon: 12.6640, premioSoldi: 1860,
    squadra: [{ id: 262, livello: 32 }, { id: 264, livello: 34 }, { id: 277, livello: 34 }], // Mightyena, Linoone, Swellow
    dialogoIntro: ['Pattuglio la campagna dei Castelli. Da qui in poi i Pokémon selvatici non scherzano: e nemmeno io!'],
    dialogoSconfitta: 'Territorio tuo, ormai. Passa pure.',
    dialogoDopo: ['Verso Genzano la strada sale di livello. Occhio.']
  },
  {
    id: 'all-camp-2', classe: 'Domatrice', nome: 'Clelia', zona: 'Campagna dei Castelli',
    lat: 41.7180, lon: 12.6800, premioSoldi: 2040,
    squadra: [{ id: 59, livello: 36 }, { id: 128, livello: 37 }], // Arcanine, Tauros
    dialogoIntro: ['I miei Pokémon sono bestioni veri, non peluche. Pronto a domarli?'],
    dialogoSconfitta: 'Hai polso. Mi sa che sei tu il domatore.',
    dialogoDopo: ['Un Tauros imbizzarrito vale più di mille parole.']
  },
  {
    id: 'all-camp-3', classe: 'Lottatore', nome: 'Brenno', zona: 'Campagna dei Castelli',
    lat: 41.7120, lon: 12.6850, premioSoldi: 2280,
    squadra: [{ id: 57, livello: 41 }, { id: 67, livello: 41 }, { id: 128, livello: 42 }], // Primeape, Machoke, Tauros
    dialogoIntro: ['Mi alleno per la Lega da anni. Considerami il tuo riscaldamento prima di Colonna!'],
    dialogoSconfitta: 'Sei pronto per la Via Vittoria, lo vedo.',
    dialogoDopo: ['Alla Lega ci vediamo… se ci arrivi!']
  },
  {
    id: 'all-camp-4', classe: 'Asso', nome: 'Furio', zona: 'Campagna dei Castelli',
    lat: 41.7030, lon: 12.6980, premioSoldi: 2400,
    squadra: [{ id: 18, livello: 43 }, { id: 59, livello: 44 }, { id: 330, livello: 44 }], // Pidgeot, Arcanine, Flygon
    dialogoIntro: ['Ultimo ostacolo prima di Genzano e della Via Vittoria. Dimostra di valere il viaggio!'],
    dialogoSconfitta: 'Niente male! La Lega ti aspetta.',
    dialogoDopo: ['Cura la squadra a Genzano prima della Via Vittoria.']
  },

  // ── Campagna Ariccia→Genzano — espansione (Lv 38-44) ──
  {
    id: 'all-camp-5', classe: 'Veterana', nome: 'Selene', zona: 'Campagna dei Castelli',
    lat: 41.7240, lon: 12.6720, premioSoldi: 2160,
    squadra: [{ id: 197, livello: 42 }, { id: 228, livello: 42 }], // Umbreon, Houndour
    dialogoIntro: ['Questa campagna la percorro al tramonto ogni giorno. Il buio mi appartiene!'],
    dialogoSconfitta: 'Tramonto amaro.',
    dialogoDopo: ['Verso Genzano i sentieri si fanno fiocosi. Attento ai petali.']
  },
  {
    id: 'all-camp-6', classe: 'Pastore', nome: 'Ottavio', zona: 'Campagna dei Castelli',
    lat: 41.7180, lon: 12.6760, premioSoldi: 2220,
    squadra: [{ id: 128, livello: 43 }, { id: 111, livello: 44 }], // Tauros, Rhyhorn
    dialogoIntro: ['Porto le greggi ai pascoli ogni mattina. I miei Pokémon sono bestioni veri!'],
    dialogoSconfitta: 'Le greggi si sono disperse.',
    dialogoDopo: ['La campagna dei Castelli è selvaggia. Rispettala.']
  },
  {
    id: 'all-camp-7', classe: 'Cacciatore', nome: 'Nestore', zona: 'Campagna dei Castelli',
    lat: 41.7140, lon: 12.6810, premioSoldi: 2340,
    squadra: [{ id: 22, livello: 45 }, { id: 262, livello: 46 }], // Fearow, Mightyena
    dialogoIntro: ['Caccio in questa campagna da vent\'anni. Oggi la preda sei tu!'],
    dialogoSconfitta: 'Mi sono perso il colpo.',
    dialogoDopo: ['Genzano è vicina. Attento ai Pokémon di Fuoco di Camilla: sembrano fiori, scottano forte.']
  },
  {
    id: 'all-camp-8', classe: 'Contadino', nome: 'Ercolino', zona: 'Campagna dei Castelli',
    lat: 41.7090, lon: 12.6870, premioSoldi: 2400,
    squadra: [{ id: 59, livello: 46 }, { id: 76, livello: 46 }], // Arcanine, Golem
    dialogoIntro: ['Lavoro questa terra da quarant\'anni. E nessun allenatore mi batte sul campo!'],
    dialogoSconfitta: 'Il campo mi è stato arato da te.',
    dialogoDopo: ['Genzano in vista. Poi la Via Vittoria. Sei sicuro di essere pronto?']
  },

  // ── Percorso Tuscolana — espansione (Lv 4-8) ──
  {
    id: 'all-tusc-5', classe: 'Corriere', nome: 'Adelmo', zona: 'Percorso Tuscolana',
    lat: 41.8360, lon: 12.6280, premioSoldi: 340,
    squadra: [{ id: 19, livello: 4 }, { id: 161, livello: 5 }], // Rattata, Sentret
    dialogoIntro: ['Faccio consegne sulla Tuscolana da anni. E ogni tanto sfido chi trovo!'],
    dialogoSconfitta: 'Consegna persa.',
    dialogoDopo: ['La strada per Frascati sale. Mettiti il cuore in pace.']
  },
  {
    id: 'all-tusc-6', classe: 'Bambina', nome: 'Mimosa', zona: 'Percorso Tuscolana',
    lat: 41.8320, lon: 12.6320, premioSoldi: 280,
    squadra: [{ id: 163, livello: 4 }, { id: 16, livello: 5 }], // Hoothoot, Pidgey
    dialogoIntro: ['Mio fratello dice che non vinco mai. Oggi gli dimostro che sbaglia!'],
    dialogoSconfitta: 'Mannaggia. Lui aveva ragione.',
    dialogoDopo: ['Ma riprovo! Un giorno vinco, giuro.']
  },
  {
    id: 'all-tusc-7', classe: 'Jogger', nome: 'Furio', zona: 'Percorso Tuscolana',
    lat: 41.8250, lon: 12.6400, premioSoldi: 360,
    squadra: [{ id: 263, livello: 5 }, { id: 16, livello: 6 }], // Zigzagoon, Pidgey
    dialogoIntro: ['Faccio jogging sulla Tuscolana ogni mattina. Anche lottare fa parte della routine!'],
    dialogoSconfitta: 'Crampi.',
    dialogoDopo: ['Frascati è su, a destra dopo la salita. Ce la fai.']
  },
  {
    id: 'all-tusc-8', classe: 'Zingaro', nome: 'Calogero', zona: 'Percorso Tuscolana',
    lat: 41.8195, lon: 12.6460, premioSoldi: 400,
    squadra: [{ id: 261, livello: 6 }, { id: 19, livello: 7 }, { id: 163, livello: 7 }], // Poochyena, Rattata, Hoothoot
    dialogoIntro: ['Giro il mondo con i miei Pokémon. La Tuscolana è solo tappa!'],
    dialogoSconfitta: 'Il mondo gira anche per me.',
    dialogoDopo: ['Vai. La strada è tua.']
  },

  // ── Via Frascati → Grottaferrata (Lv 7-11, prato/colline) ──
  {
    id: 'all-fg-1', classe: 'Escursionista', nome: 'Graziella', zona: 'Via Frascati-Grottaferrata',
    lat: 41.8000, lon: 12.6785, premioSoldi: 380,
    squadra: [{ id: 16, livello: 7 }, { id: 19, livello: 9 }], // Pidgey, Rattata
    dialogoIntro: ['Scendo da Frascati a Grottaferrata a piedi ogni giorno. Tu fai lo stesso? Allora sfida!'],
    dialogoSconfitta: 'Sentiero libero.',
    dialogoDopo: ['Grottaferrata è vicina. L\'abbazia è bellissima.']
  },
  {
    id: 'all-fg-2', classe: 'Raccoglitrice', nome: 'Iva', zona: 'Via Frascati-Grottaferrata',
    lat: 41.7975, lon: 12.6768, premioSoldi: 400,
    squadra: [{ id: 43, livello: 9 }, { id: 187, livello: 9 }], // Oddish, Hoppip
    dialogoIntro: ['Raccolgo olive e castagne su questa collina. E alleno Pokémon Erba tra un raccolto e l\'altro!'],
    dialogoSconfitta: 'Raccolta magra.',
    dialogoDopo: ['I Boschi del Tuscolo sono lì a est. Ci si perde facilmente.']
  },
  {
    id: 'all-fg-3', classe: 'Paesaggista', nome: 'Erminio', zona: 'Via Frascati-Grottaferrata',
    lat: 41.7950, lon: 12.6740, premioSoldi: 420,
    squadra: [{ id: 163, livello: 10 }, { id: 69, livello: 10 }], // Hoothoot, Bellsprout
    dialogoIntro: ['Dipingo i paesaggi dei Castelli. Questo tratto è bellissimo. Tu invece sei un ostacolo!'],
    dialogoSconfitta: 'Aggiunto alla tela come vincitore.',
    dialogoDopo: ['Il panorama da qui è stupendo. Alzati gli occhi ogni tanto.']
  },
  {
    id: 'all-fg-4', classe: 'Ciclista', nome: 'Pia', zona: 'Via Frascati-Grottaferrata',
    lat: 41.7920, lon: 12.6715, premioSoldi: 440,
    squadra: [{ id: 163, livello: 11 }, { id: 16, livello: 11 }], // Hoothoot, Pidgey
    dialogoIntro: ['Scendo in bici! Non frenare, sfida!'],
    dialogoSconfitta: 'Frenata d\'emergenza.',
    dialogoDopo: ['In discesa si va forte. Attento alle curve.']
  },
  {
    id: 'all-fg-5', classe: 'Contadina', nome: 'Assuntina', zona: 'Via Frascati-Grottaferrata',
    lat: 41.7895, lon: 12.6695, premioSoldi: 460,
    squadra: [{ id: 43, livello: 11 }, { id: 44, livello: 12 }], // Oddish, Gloom
    dialogoIntro: ['Coltivo questo terreno da una vita. E alleno Pokémon Erba come coltivo: con amore e forza!'],
    dialogoSconfitta: 'Il campo cede.',
    dialogoDopo: ['Grottaferrata è quassù a sinistra. L\'abbazia si vede da lontano.']
  },
  {
    id: 'all-fg-6', classe: 'Turista con mappa', nome: 'Rudolf', zona: 'Via Frascati-Grottaferrata',
    lat: 41.7875, lon: 12.6677, premioSoldi: 480,
    squadra: [{ id: 161, livello: 12 }, { id: 263, livello: 12 }], // Sentret, Zigzagoon
    dialogoIntro: ['Sto cercando l\'Abbazia di San Nilo sulla mappa. Mentre aspetto ti sfido!'],
    dialogoSconfitta: 'Almeno ho trovato un\'altra cosa.',
    dialogoDopo: ['L\'abbazia è quella là. Finalmente.']
  },

  // ── Vigne di Frascati — espansione (Lv 7-10) ──
  {
    id: 'all-frasc-4', classe: 'Potatore', nome: 'Quintilio', zona: 'Vigne di Frascati',
    lat: 41.8050, lon: 12.7000, premioSoldi: 520,
    squadra: [{ id: 285, livello: 9 }, { id: 43, livello: 10 }], // Shroomish, Oddish
    dialogoIntro: ['Potato le viti ogni primavera. I miei Pokémon crescono come i tralci: lenti ma inesorabili!'],
    dialogoSconfitta: 'Taglio mal riuscito.',
    dialogoDopo: ['Il Frascati DOC viene da qui. Annata ottima.']
  },
  {
    id: 'all-frasc-5', classe: 'Enologa', nome: 'Chiara', zona: 'Vigne di Frascati',
    lat: 41.8060, lon: 12.6980, premioSoldi: 540,
    squadra: [{ id: 187, livello: 10 }, { id: 44, livello: 10 }], // Hoppip, Gloom
    dialogoIntro: ['Analizzare i vini e gli avversari: la stessa cosa. Già vedo i tuoi punti deboli!'],
    dialogoSconfitta: 'Analisi sbagliata.',
    dialogoDopo: ['Il Frascati Cannellino è il più pregiato. Come Donnie.']
  },
  {
    id: 'all-frasc-6', classe: 'Fattore', nome: 'Aurelio', zona: 'Vigne di Frascati',
    lat: 41.8030, lon: 12.6970, premioSoldi: 540,
    squadra: [{ id: 69, livello: 10 }, { id: 187, livello: 11 }], // Bellsprout, Hoppip
    dialogoIntro: ['Gestisco questa tenuta per la famiglia Torlonia. E difendo il territorio!'],
    dialogoSconfitta: 'Il territorio è tuo.',
    dialogoDopo: ['Donnie ti aspetta alla Villa. Sei pronto per i suoi Pokémon Erba?']
  },

  // ── Boschi del Tuscolo — espansione DUNGEON GROSSO (Lv 9-12) ──
  {
    id: 'all-bosco-5', classe: 'Botanico', nome: 'Fabio', zona: 'Boschi del Tuscolo',
    lat: 41.7930, lon: 12.7380, premioSoldi: 580,
    squadra: [{ id: 10, livello: 10 }, { id: 46, livello: 11 }], // Caterpie, Paras
    dialogoIntro: ['Catalogo le piante di questi boschi. E i Pokémon che ci vivono!'],
    dialogoSconfitta: 'Nuova voce nel catalogo: ho perso.',
    dialogoDopo: ['Le rovine di Tuscolo sono al centro del bosco. Roba antica.']
  },
  {
    id: 'all-bosco-6', classe: 'Ranger del parco', nome: 'Saveria', zona: 'Boschi del Tuscolo',
    lat: 41.7940, lon: 12.7390, premioSoldi: 600,
    squadra: [{ id: 13, livello: 11 }, { id: 285, livello: 11 }], // Weedle, Shroomish
    dialogoIntro: ['Proteggo questo bosco come parte del Parco Regionale. Ogni visitatore viene "testato"!'],
    dialogoSconfitta: 'Il test l\'hai superato.',
    dialogoDopo: ['Rispetta il bosco e il bosco ti rispetta. Vale anche coi Pokémon.']
  },
  {
    id: 'all-bosco-7', classe: 'Lumacaio', nome: 'Gelsomino', zona: 'Boschi del Tuscolo',
    lat: 41.7950, lon: 12.7370, premioSoldi: 600,
    squadra: [{ id: 43, livello: 11 }, { id: 13, livello: 12 }], // Oddish, Weedle
    dialogoIntro: ['Colleziono lumache e Pokémon lenti ma potenti!'],
    dialogoSconfitta: 'Sono rimasto indietro.',
    dialogoDopo: ['Lento ma determinato, come una lumaca che sale.']
  },
  {
    id: 'all-bosco-8', classe: 'Studente di storia', nome: 'Agostino', zona: 'Boschi del Tuscolo',
    lat: 41.7960, lon: 12.7360, premioSoldi: 620,
    squadra: [{ id: 74, livello: 11 }, { id: 10, livello: 12 }], // Geodude, Caterpie
    dialogoIntro: ['Studio le rovine di Tuscolo per la mia tesi. Ogni pietra ha una storia… come questa lotta!'],
    dialogoSconfitta: 'Capitolo difficile.',
    dialogoDopo: ['Il teatro romano è ancora visibile. Tremila anni di storia.']
  },
  {
    id: 'all-bosco-9', classe: 'Apicoltore', nome: 'Ciro', zona: 'Boschi del Tuscolo',
    lat: 41.7930, lon: 12.7360, premioSoldi: 640,
    squadra: [{ id: 13, livello: 11 }, { id: 14, livello: 12 }, { id: 10, livello: 12 }], // Weedle, Kakuna, Caterpie
    dialogoIntro: ['Le mie api raccolgono il polline in questi boschi. I miei Pokémon Coleottero sono altrettanto laboriosi!'],
    dialogoSconfitta: 'Le api sono tornate senza miele.',
    dialogoDopo: ['Il miele del Tuscolo è speciale. Le erbe antiche lo profumano.']
  },
  {
    id: 'all-bosco-10', classe: 'Naturalista', nome: 'Palma', zona: 'Boschi del Tuscolo',
    lat: 41.7915, lon: 12.7380, premioSoldi: 640,
    squadra: [{ id: 285, livello: 12 }, { id: 46, livello: 12 }], // Shroomish, Paras
    dialogoIntro: ['Studio l\'ecosistema dei boschi tuscolani da cinque anni. I Pokémon funghi sono i miei preferiti!'],
    dialogoSconfitta: 'L\'equilibrio si è rotto.',
    dialogoDopo: ['I funghi qui crescono enorimi. Merito dei Paras selvatici.']
  },
  {
    id: 'all-bosco-11', classe: 'Gitante domenicale', nome: 'Ermete', zona: 'Boschi del Tuscolo',
    lat: 41.7910, lon: 12.7345, premioSoldi: 660,
    squadra: [{ id: 43, livello: 12 }, { id: 161, livello: 12 }], // Oddish, Sentret
    dialogoIntro: ['Ogni domenica vengo qui a passeggiare. E ogni domenica sfido chi trovo!'],
    dialogoSconfitta: 'Domenica storta.',
    dialogoDopo: ['Le rovine sono a 10 minuti di cammino. Vai.']
  },
  {
    id: 'all-bosco-12', classe: 'Cercatore di funghi', nome: 'Oreste', zona: 'Boschi del Tuscolo',
    lat: 41.7925, lon: 12.7340, premioSoldi: 680,
    squadra: [{ id: 46, livello: 12 }, { id: 285, livello: 14 }], // Paras, Shroomish
    dialogoIntro: ['I funghi più rari crescono vicino ai Pokémon. E io li trovo tutti!'],
    dialogoSconfitta: 'Fungo avvelenato.',
    dialogoDopo: ['Sotto le radici di quella quercia c\'è un Paras enorme. Non disturbarla.']
  },
  {
    id: 'all-bosco-13', classe: 'Arrampicatore di rovine', nome: 'Ezio', zona: 'Boschi del Tuscolo',
    lat: 41.7935, lon: 12.7395, premioSoldi: 680,
    squadra: [{ id: 74, livello: 12 }, { id: 13, livello: 14 }], // Geodude, Weedle
    dialogoIntro: ['Salgo sulle mura del teatro romano ogni giorno. Sono il re di queste rovine!'],
    dialogoSconfitta: 'Sono caduto.',
    dialogoDopo: ['Il teatro romano ha ancora la scena in piedi. Incredibile.']
  },
  {
    id: 'all-bosco-14', classe: 'Fotografa naturalistica', nome: 'Serafina', zona: 'Boschi del Tuscolo',
    lat: 41.7945, lon: 12.7385, premioSoldi: 700,
    squadra: [{ id: 10, livello: 14 }, { id: 11, livello: 14 }], // Caterpie, Metapod
    dialogoIntro: ['Fotografo i Pokémon selvatici di questo bosco. E quando non trovo soggetti, sfido gli allenatori!'],
    dialogoSconfitta: 'Foto mossa.',
    dialogoDopo: ['Ho visto un Pokémon verde tra le rovine. Non era un selvatico normale.']
  },
  {
    id: 'all-bosco-15', classe: 'Studente universitario', nome: 'Viterbese',
    zona: 'Boschi del Tuscolo',
    lat: 41.7960, lon: 12.7375, premioSoldi: 700,
    squadra: [{ id: 43, livello: 14 }, { id: 187, livello: 14 }], // Oddish, Hoppip
    dialogoIntro: ['Faccio tesi sulle rovine del Tuscolo. Ho scoperto che alcuni Pokémon vivono nelle rovine stesse!'],
    dialogoSconfitta: 'La tesi si complica.',
    dialogoDopo: ['Le mura del foro romano ospitano famiglie di Geodude. Tremila anni di pace.']
  },
  {
    id: 'all-bosco-16', classe: 'Guardia del parco', nome: 'Timoteo', zona: 'Boschi del Tuscolo',
    lat: 41.7920, lon: 12.7395, premioSoldi: 720,
    squadra: [{ id: 74, livello: 12 }, { id: 46, livello: 14 }, { id: 13, livello: 14 }], // Geodude, Paras, Weedle
    dialogoIntro: ['Sorvegliate! Questo bosco è protetto. E i Pokémon che vivono qui pure!'],
    dialogoSconfitta: 'Il parco è tuo ora.',
    dialogoDopo: ['Tratta bene i Pokémon selvatici. Sono parte dell\'ecosistema.']
  },
  {
    id: 'all-bosco-17', classe: 'Avventuriero', nome: 'Brenno', zona: 'Boschi del Tuscolo',
    lat: 41.7905, lon: 12.7355, premioSoldi: 720,
    squadra: [{ id: 44, livello: 14 }, { id: 11, livello: 14 }], // Gloom, Metapod
    dialogoIntro: ['Esploro questi boschi in cerca di segreti. E ogni tanto trovo un allenatore valido!'],
    dialogoSconfitta: 'Il segreto oggi eri tu.',
    dialogoDopo: ['C\'è una radura nascosta tra le rovine. Se la trovi, capisci perché.']
  },
  {
    id: 'all-bosco-18', classe: 'Druida', nome: 'Quirino', zona: 'Boschi del Tuscolo',
    lat: 41.7895, lon: 12.7340, premioSoldi: 740,
    squadra: [{ id: 46, livello: 14 }, { id: 44, livello: 14 }, { id: 285, livello: 14 }], // Paras, Gloom, Shroomish
    dialogoIntro: ['Questi boschi sono sacri. Sono il guardiano delle rovine del Tuscolo. Dovrai superare me!'],
    dialogoSconfitta: 'Le rovine ti riconoscono.',
    dialogoDopo: ['Va\'. Il Tuscolo ha visto i suoi eroi. Forse sei uno di loro.']
  },

  // ── Via Grottaferrata → Marino (Lv 9-14, vigne e campagna) ──
  {
    id: 'all-gm-1', classe: 'Ciclista', nome: 'Pasquale', zona: 'Via Grottaferrata-Marino',
    lat: 41.7830, lon: 12.6650, premioSoldi: 480,
    squadra: [{ id: 43, livello: 10 }, { id: 16, livello: 11 }], // Oddish, Pidgey
    dialogoIntro: ['Scendo da Grottaferrata a Marino ogni sera. Velocità e forza!'],
    dialogoSconfitta: 'In discesa si va più veloci.',
    dialogoDopo: ['Marino è in fondo alla discesa. Matilde ti aspetta alla fontana.']
  },
  {
    id: 'all-gm-2', classe: 'Agricoltore', nome: 'Egidio', zona: 'Via Grottaferrata-Marino',
    lat: 41.7800, lon: 12.6635, premioSoldi: 500,
    squadra: [{ id: 69, livello: 11 }, { id: 43, livello: 12 }], // Bellsprout, Oddish
    dialogoIntro: ['Coltivo i campi tra i due paesi. E alleno i miei Pokémon tra un solco e l\'altro!'],
    dialogoSconfitta: 'Il raccolto va male.',
    dialogoDopo: ['A Marino la fontana versa VINO alla Sagra. Giuro.']
  },
  {
    id: 'all-gm-3', classe: 'Camminatore', nome: 'Renata', zona: 'Via Grottaferrata-Marino',
    lat: 41.7770, lon: 12.6618, premioSoldi: 520,
    squadra: [{ id: 161, livello: 12 }, { id: 187, livello: 12 }], // Sentret, Hoppip
    dialogoIntro: ['Cammino su e giù per questi sentieri tutta la giornata. Le gambe son forti e i Pokémon pure!'],
    dialogoSconfitta: 'Un passo falso.',
    dialogoDopo: ['Il panorama tra i due paesi è bellissimo. Goditi la camminata.']
  },
  {
    id: 'all-gm-4', classe: 'Venditore ambulante', nome: 'Carmine', zona: 'Via Grottaferrata-Marino',
    lat: 41.7742, lon: 12.6603, premioSoldi: 540,
    squadra: [{ id: 70, livello: 14 }, { id: 44, livello: 14 }], // Weepinbell, Gloom
    dialogoIntro: ['Vendo verdure tra Grottaferrata e Marino. E regalo qualche lotta!'],
    dialogoSconfitta: 'Merce persa.',
    dialogoDopo: ['A Marino si trova di tutto al mercato. E alla fontana si beve gratis.']
  },
  {
    id: 'all-gm-5', classe: 'Veterana', nome: 'Amelia', zona: 'Via Grottaferrata-Marino',
    lat: 41.7715, lon: 12.6588, premioSoldi: 560,
    squadra: [{ id: 44, livello: 15 }, { id: 187, livello: 15 }], // Gloom, Hoppip
    dialogoIntro: ['Alleno da vent\'anni su questa strada. Ogni allenatore che passa è un test!'],
    dialogoSconfitta: 'Il test l\'hai passato.',
    dialogoDopo: ['Marino è a un chilometro. Stai attento all\'Acqua di Matilde.']
  },

  // ── Vigne di Marino — espansione (Lv 7-10) ──
  {
    id: 'all-marino-4', classe: 'Vendemmiatore', nome: 'Ovidio', zona: 'Vigne di Marino',
    lat: 41.7540, lon: 12.6730, premioSoldi: 560,
    squadra: [{ id: 69, livello: 9 }, { id: 43, livello: 10 }], // Bellsprout, Oddish
    dialogoIntro: ['Le vigne di Marino sono le più ricche dei Castelli. E i miei Pokémon pure!'],
    dialogoSconfitta: 'Vendemmia anticipata.',
    dialogoDopo: ['Questa uva finirà alla Sagra. Fontana di vino, capisci?']
  },
  {
    id: 'all-marino-5', classe: 'Giardiniera', nome: 'Simonetta', zona: 'Vigne di Marino',
    lat: 41.7520, lon: 12.6750, premioSoldi: 580,
    squadra: [{ id: 270, livello: 10 }, { id: 43, livello: 10 }], // Lotad, Oddish
    dialogoIntro: ['Curo le siepi tra i filari. Tutto deve essere perfetto come il vino!'],
    dialogoSconfitta: 'Una siepe tagliata male.',
    dialogoDopo: ['Il Lotad cresce vicino all\'acqua. Qualcosa di umido sta sotto queste vigne.']
  },
  {
    id: 'all-marino-6', classe: 'Trattorista', nome: 'Memmo', zona: 'Vigne di Marino',
    lat: 41.7550, lon: 12.6770, premioSoldi: 580,
    squadra: [{ id: 188, livello: 11 }, { id: 165, livello: 11 }], // Skiploom, Ledyba
    dialogoIntro: ['Passo con il trattore e spazzo via gli avversari. Vieni!'],
    dialogoSconfitta: 'Il trattore è andato a vuoto.',
    dialogoDopo: ['Le vigne di Marino producono il vino della Sagra. Assaggialo se ci vai.']
  },

  // ── Boschetto Segreto — espansione (post-Taglio, Lv 12-15) ──
  {
    id: 'all-bosch-2', classe: 'Botanica', nome: 'Artemide', zona: 'Boschetto Segreto',
    lat: 41.7840, lon: 12.6760, premioSoldi: 880,
    squadra: [{ id: 70, livello: 15 }, { id: 188, livello: 15 }], // Weepinbell, Skiploom
    dialogoIntro: ['Finalmente qualcuno con la MN Taglio! Ero sola qui da settimane.'],
    dialogoSconfitta: 'Bene! Ci sarà compagnia qui!',
    dialogoDopo: ['Il boschetto cresce indisturbato. I Pokémon qui sono rari.']
  },
  {
    id: 'all-bosch-3', classe: 'Avventrice', nome: 'Lavinia', zona: 'Boschetto Segreto',
    lat: 41.7850, lon: 12.6775, premioSoldi: 900,
    squadra: [{ id: 102, livello: 16 }, { id: 234, livello: 16 }], // Exeggcute, Stantler
    dialogoIntro: ['Ho sentito che qui ci sono specie rare. E nel frattempo sfido chi trova!'],
    dialogoSconfitta: 'Specie rara: il vincitore.',
    dialogoDopo: ['Ho visto uno Stantler tra le felci. Bellissimo.']
  },
  {
    id: 'all-bosch-4', classe: 'Esperto di piante', nome: 'Lamberto', zona: 'Boschetto Segreto',
    lat: 41.7835, lon: 12.6770, premioSoldi: 920,
    squadra: [{ id: 114, livello: 16 }, { id: 48, livello: 17 }], // Tangela, Venonat
    dialogoIntro: ['La vegetazione qui è diversa da tutto il resto. Come i miei Pokémon!'],
    dialogoSconfitta: 'La vegetazione mi ha sorpreso.',
    dialogoDopo: ['Più in fondo c\'è una radura strana. Luci che cambiano colore.']
  },

  // ── Via Marino → Monte Porzio (Lv 12-17, zona agricola in salita) ──
  {
    id: 'all-mmp-1', classe: 'Ciclista', nome: 'Oronzo', zona: 'Via Marino-Monte Porzio',
    lat: 41.7760, lon: 12.6720, premioSoldi: 620,
    squadra: [{ id: 17, livello: 14 }, { id: 161, livello: 15 }], // Pidgeotto, Sentret
    dialogoIntro: ['Salgo verso Monte Porzio in bici ogni mattina. In salita alleno la forza!'],
    dialogoSconfitta: 'In salita si fa più fatica.',
    dialogoDopo: ['Monte Porzio è lassù. Biretta studia le stelle di notte e vince di giorno.']
  },
  {
    id: 'all-mmp-2', classe: 'Tecnico del gas', nome: 'Ferrucci', zona: 'Via Marino-Monte Porzio',
    lat: 41.7830, lon: 12.6830, premioSoldi: 660,
    squadra: [{ id: 81, livello: 16 }, { id: 100, livello: 16 }], // Magnemite, Voltorb
    dialogoIntro: ['Controllo i contatori lungo questo percorso. E ogni tanto trovo l\'energia giusta per una lotta!'],
    dialogoSconfitta: 'Corrente interrotta.',
    dialogoDopo: ['L\'osservatorio usa molta corrente. Tutta dagli Elettro.']
  },
  {
    id: 'all-mmp-3', classe: 'Giovane allenatore', nome: 'Amerigo', zona: 'Via Marino-Monte Porzio',
    lat: 41.7900, lon: 12.6930, premioSoldi: 700,
    squadra: [{ id: 100, livello: 17 }, { id: 170, livello: 17 }], // Voltorb, Chinchou
    dialogoIntro: ['Mi alleno verso l\'osservatorio ogni giorno. Biretta mi ha detto: "Prima vinci i percorsi, poi sfida me!"'],
    dialogoSconfitta: 'Esercizio utile.',
    dialogoDopo: ['L\'osservatorio è in vista. Ma Biretta è tosta, preparati bene.']
  },
  {
    id: 'all-mmp-4', classe: 'Insegnante', nome: 'Agnese', zona: 'Via Marino-Monte Porzio',
    lat: 41.7990, lon: 12.7000, premioSoldi: 740,
    squadra: [{ id: 25, livello: 18 }, { id: 81, livello: 18 }], // Pikachu, Magnemite
    dialogoIntro: ['Insegno scienze al liceo di Monte Porzio. E uso Pokémon Elettro come esempio in classe!'],
    dialogoSconfitta: 'Lezione di umiltà.',
    dialogoDopo: ['A scuola spiego i tipi Elettro. Biretta è la mia ispirazione.']
  },
  {
    id: 'all-mmp-5', classe: 'Astrofilo', nome: 'Reginaldo', zona: 'Via Marino-Monte Porzio',
    lat: 41.8070, lon: 12.7095, premioSoldi: 780,
    squadra: [{ id: 82, livello: 19 }, { id: 311, livello: 19 }], // Magneton, Plusle
    dialogoIntro: ['Studio le stelle dal mio terrazzo vicino all\'osservatorio. E studia anche i miei avversari!'],
    dialogoSconfitta: 'Galassia scoperta: la mia sconfitta.',
    dialogoDopo: ['L\'osservatorio INAF è lassù. Biretta lavora là ogni notte.']
  },

  // ── Via Monte Porzio → Rocca di Papa (Lv 17-23, versante vulcanico) ──
  {
    id: 'all-mpr-1', classe: 'Geologo', nome: 'Teodosio', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.8110, lon: 12.7160, premioSoldi: 860,
    squadra: [{ id: 74, livello: 19 }, { id: 95, livello: 20 }], // Geodude, Onix
    dialogoIntro: ['Studio la geologia del Vulcano Laziale. E ogni campione di roccia mi ha insegnato a combattere!'],
    dialogoSconfitta: 'Faglia imprevista.',
    dialogoDopo: ['Il peperino di questi monti dura millenni. Chiedi alla famiglia di Baso: ci scalano sopra da generazioni.']
  },
  {
    id: 'all-mpr-2', classe: 'Escursionista', nome: 'Matilde', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.8030, lon: 12.7140, premioSoldi: 900,
    squadra: [{ id: 111, livello: 21 }, { id: 74, livello: 21 }], // Rhyhorn, Geodude
    dialogoIntro: ['Percorro questo sentiero ogni sabato. È impervio come i miei Pokémon Roccia!'],
    dialogoSconfitta: 'Sentiero troppo ripido.',
    dialogoDopo: ['Rocca di Papa è in vista. Il paese è arroccato sulla roccia, come dice il nome.']
  },
  {
    id: 'all-mpr-3', classe: 'Alpinista junior', nome: 'Bartolo', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7950, lon: 12.7130, premioSoldi: 940,
    squadra: [{ id: 246, livello: 22 }, { id: 75, livello: 22 }], // Larvitar, Graveler
    dialogoIntro: ['Mi alleno per scalare il Monte Cavo. Per ora mi basta scalare questa classifica!'],
    dialogoSconfitta: 'Quota raggiunta: la mia sconfitta.',
    dialogoDopo: ['Il Larvitar un giorno diventerà Tyranitar. Poi rido io.']
  },

  // ── FAMIGLIA VINCI (Monte Porzio→Rocca, Lv 22-27) ──
  {
    id: 'all-vinci-nonno', classe: 'Nonno Vinci', nome: 'Aniceto', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7920, lon: 12.7143, premioSoldi: 960,
    squadra: [{ id: 55, livello: 26 }, { id: 28, livello: 27 }], // Golduck, Sandslash
    dialogoIntro: ['Sono il capofamiglia Vinci! Nessuno batte la nostra famiglia in battaglia!'],
    dialogoSconfitta: 'La famiglia Vinci si inchina.',
    dialogoDopo: ['Beh. La famiglia ha parlato. Sei degno di sfidare gli altri Vinci!']
  },
  {
    id: 'all-vinci-nonna', classe: 'Nonna Vinci', nome: 'Pia', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7910, lon: 12.7135, premioSoldi: 880,
    squadra: [{ id: 36, livello: 25 }], // Clefable
    dialogoIntro: ['Faccio i cannelloni meglio di tutti e vinco le lotte meglio di tutti!'],
    dialogoSconfitta: 'Mio nipote aveva ragione. Sei forte.',
    dialogoDopo: ['Sei forte come i cannelloni della nonna. Questo è il massimo dei complimenti.']
  },
  {
    id: 'all-vinci-papa', classe: 'Papà Vinci', nome: 'Reginaldo', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7902, lon: 12.7128, premioSoldi: 1020,
    squadra: [{ id: 59, livello: 28 }, { id: 76, livello: 28 }], // Arcanine, Golem
    dialogoIntro: ['Papà Vinci protegge la famiglia! Devi battere me prima degli altri!'],
    dialogoSconfitta: 'Figlio mio, guarda questo ragazzo!',
    dialogoDopo: ['La famiglia Vinci si batteva per il Re di Roma. Oggi ci battiamo per il divertimento.']
  },
  {
    id: 'all-vinci-mamma', classe: 'Mamma Vinci', nome: 'Rossana', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7895, lon: 12.7122, premioSoldi: 980,
    squadra: [{ id: 197, livello: 26 }, { id: 184, livello: 27 }], // Umbreon, Azumarill
    dialogoIntro: ['Allevo i miei Pokémon come allevo i figli: con amore e disciplina!'],
    dialogoSconfitta: 'Bravo! Vieni a cena. Ho fatto l\'amatriciana.',
    dialogoDopo: ['I figli Vinci sono li. Preparati.']
  },
  {
    id: 'all-vinci-figlio', classe: 'Figlio Vinci', nome: 'Romoletto', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7888, lon: 12.7115, premioSoldi: 900,
    squadra: [{ id: 26, livello: 24 }, { id: 57, livello: 25 }], // Raichu, Primeape
    dialogoIntro: ['Sono Romoletto Vinci! Papà dice che sono il più forte della famiglia. Proviamolo!'],
    dialogoSconfitta: 'Papà aveva torto.',
    dialogoDopo: ['Mia sorella è peggio. Attento.']
  },
  {
    id: 'all-vinci-figlia', classe: 'Figlia Vinci', nome: 'Romolina', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7882, lon: 12.7108, premioSoldi: 940,
    squadra: [{ id: 282, livello: 24 }, { id: 59, livello: 26 }], // Gardevoir, Arcanine
    dialogoIntro: ['Romolina Vinci, la migliore della famiglia! Non mio fratello: IO!'],
    dialogoSconfitta: 'Ok ok, forse non la migliore.',
    dialogoDopo: ['La famiglia ti ha valutato. Sei approvato. Ora vai a Rocca.']
  },

  // ── Via Monte Porzio → Rocca di Papa — altri (Lv 20-23) ──
  {
    id: 'all-mpr-4', classe: 'Camionista', nome: 'Ubaldo', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7850, lon: 12.7117, premioSoldi: 980,
    squadra: [{ id: 95, livello: 23 }, { id: 111, livello: 24 }], // Onix, Rhyhorn
    dialogoIntro: ['Porto materiali da costruzione su questa strada ogni giorno. E non mi fermo mai!'],
    dialogoSconfitta: 'Stop forzato.',
    dialogoDopo: ['Rocca di Papa è quasi sopra. È un borgo arroccato sulla roccia, letteralmente.']
  },
  {
    id: 'all-mpr-5', classe: 'Guardia forestale', nome: 'Settimia', zona: 'Via Monte Porzio-Rocca di Papa',
    lat: 41.7808, lon: 12.7112, premioSoldi: 1020,
    squadra: [{ id: 22, livello: 24 }, { id: 246, livello: 25 }], // Fearow, Larvitar
    dialogoIntro: ['Sorvegliente questo bosco sul versante del vulcano. Nessuno passa senza il mio controllo!'],
    dialogoSconfitta: 'Il bosco ti appartiene.',
    dialogoDopo: ['Rocca di Papa è a 200 metri. L\'ingresso alla palestra è al centro del borgo.']
  },

  // ── Grotta del Vulcano — DUNGEON GROSSO espansione (Lv 19-25) ──
  {
    id: 'all-grotta-4', classe: 'Volcanista', nome: 'Flaminia', zona: 'Grotta del Vulcano',
    lat: 41.7480, lon: 12.7140, premioSoldi: 1100,
    squadra: [{ id: 218, livello: 21 }, { id: 41, livello: 22 }], // Slugma, Zubat
    dialogoIntro: ['Studio le lave solidificate di questi cunicoli. I miei Pokémon di Fuoco li illuminano!'],
    dialogoSconfitta: 'La lava si è raffreddata.',
    dialogoDopo: ['Più in profondità fa caldissimo. Porta acqua.']
  },
  {
    id: 'all-grotta-5', classe: 'Speleologo jr', nome: 'Fabrizio', zona: 'Grotta del Vulcano',
    lat: 41.7490, lon: 12.7155, premioSoldi: 1140,
    squadra: [{ id: 74, livello: 22 }, { id: 50, livello: 22 }], // Geodude, Diglett
    dialogoIntro: ['Prima grotta da solo! Sono emozionato. E anche un po\' aggressivo.'],
    dialogoSconfitta: 'Esperienza guadagnata.',
    dialogoDopo: ['Non andare oltre il terzo cunicolo da solo. Dico sul serio.']
  },
  {
    id: 'all-grotta-6', classe: 'Cercatore di cristalli', nome: 'Osvalda', zona: 'Grotta del Vulcano',
    lat: 41.7500, lon: 12.7160, premioSoldi: 1160,
    squadra: [{ id: 95, livello: 22 }, { id: 75, livello: 23 }], // Onix, Graveler
    dialogoIntro: ['Cerco cristalli vulcanici in questa grotta. E ogni tanto trovo avversari preziosi!'],
    dialogoSconfitta: 'Trovata la gemma più preziosa: la sconfitta.',
    dialogoDopo: ['I cristalli qui brillano come Electrode. Ma sono più stabili.']
  },
  {
    id: 'all-grotta-7', classe: 'Tecnico minerario', nome: 'Alvaro', zona: 'Grotta del Vulcano',
    lat: 41.7510, lon: 12.7158, premioSoldi: 1180,
    squadra: [{ id: 322, livello: 23 }, { id: 218, livello: 24 }], // Numel, Slugma
    dialogoIntro: ['Cartografo delle gallerie vulcaniche. Ogni curva la conosco a memoria. E ogni avversario pure!'],
    dialogoSconfitta: 'Curva imprevista.',
    dialogoDopo: ['C\'è una camera più in basso dove il calore diventa insopportabile. Vai se hai coraggio.']
  },
  {
    id: 'all-grotta-8', classe: 'Ingegnere minerario', nome: 'Desiderio', zona: 'Grotta del Vulcano',
    lat: 41.7482, lon: 12.7135, premioSoldi: 1200,
    squadra: [{ id: 41, livello: 23 }, { id: 74, livello: 24 }, { id: 50, livello: 24 }], // Zubat, Geodude, Diglett
    dialogoIntro: ['Ho costruito le gallerie di accesso. Nessuno conosce questo posto come me!'],
    dialogoSconfitta: 'Struttura portante: te.',
    dialogoDopo: ['Le gallerie più profonde portano a una stanza rossa. Non è il tramonto.']
  },
  {
    id: 'all-grotta-9', classe: 'Speleologa', nome: 'Eleonora', zona: 'Grotta del Vulcano',
    lat: 41.7475, lon: 12.7128, premioSoldi: 1220,
    squadra: [{ id: 75, livello: 24 }, { id: 42, livello: 24 }], // Graveler, Golbat
    dialogoIntro: ['Ho mappato metà di questa grotta. L\'altra metà mi spaventa ancora. Ma tu no!'],
    dialogoSconfitta: 'Aggiunto alla mappa.',
    dialogoDopo: ['I Golbat qui sono enormi. Qualcosa li ha fatti crescere.']
  },
  {
    id: 'all-grotta-10', classe: 'Vulcanologo senior', nome: 'Tiberio', zona: 'Grotta del Vulcano',
    lat: 41.7468, lon: 12.7140, premioSoldi: 1260,
    squadra: [{ id: 323, livello: 25 }, { id: 95, livello: 25 }], // Camerupt, Onix
    dialogoIntro: ['Vent\'anni di vulcanologia. Il Vulcano Laziale mi ha riservato ancora sorprese. Come te!'],
    dialogoSconfitta: 'Eruzione imprevedibile.',
    dialogoDopo: ['Il Camerupt è caldo. Letteralmente. Non toccarlo.']
  },
  {
    id: 'all-grotta-11', classe: 'Minatore esperto', nome: 'Gesualdo', zona: 'Grotta del Vulcano',
    lat: 41.7472, lon: 12.7152, premioSoldi: 1280,
    squadra: [{ id: 76, livello: 25 }, { id: 75, livello: 26 }], // Golem, Graveler
    dialogoIntro: ['Cinquant\'anni di piccone. I miei Pokémon Roccia sono vecchi come me e forti il doppio!'],
    dialogoSconfitta: 'Il più vecchio ha imparato qualcosa di nuovo.',
    dialogoDopo: ['La roccia qua in fondo è diversa. Quasi… si muove.']
  },
  {
    id: 'all-grotta-12', classe: 'Guardiano del nucleo', nome: 'Incendio', zona: 'Grotta del Vulcano',
    lat: 41.7485, lon: 12.7165, premioSoldi: 1300,
    squadra: [{ id: 323, livello: 26 }, { id: 218, livello: 26 }], // Camerupt, Slugma
    dialogoIntro: ['Il nucleo del vulcano è protetto. Da me. E dai miei Pokémon di Fuoco!'],
    dialogoSconfitta: 'Il nucleo si raffredda.',
    dialogoDopo: ['Laggiù in fondo… sento la terra che respira. Qualcosa dorme là.']
  },
  {
    id: 'all-grotta-13', classe: 'Ricercatore del calore', nome: 'Fiamma', zona: 'Grotta del Vulcano',
    lat: 41.7498, lon: 12.7168, premioSoldi: 1320,
    squadra: [{ id: 126, livello: 26 }, { id: 322, livello: 27 }], // Magmar, Numel
    dialogoIntro: ['Il calore di questa grotta è energia pura. I miei Pokémon lo assorbono!'],
    dialogoSconfitta: 'Energia dispersa.',
    dialogoDopo: ['Il Groudon dorme in fondo. Lo sentono solo i sensitivi.']
  },
  {
    id: 'all-grotta-14', classe: 'Speleologa veterana', nome: 'Margherita', zona: 'Grotta del Vulcano',
    lat: 41.7505, lon: 12.7162, premioSoldi: 1340,
    squadra: [{ id: 42, livello: 27 }, { id: 76, livello: 27 }], // Golbat, Golem
    dialogoIntro: ['Ho esplorato le grotte di tutta Italia. Questa è la più strana e la più bella!'],
    dialogoSconfitta: 'La grotta più bella, anche nella sconfitta.',
    dialogoDopo: ['C\'è un corridoio segnato in rosso sulla mia mappa. Non so cosa c\'è oltre.']
  },
  {
    id: 'all-grotta-15', classe: 'Piromane evoluto', nome: 'Ardea', zona: 'Grotta del Vulcano',
    lat: 41.7512, lon: 12.7148, premioSoldi: 1360,
    squadra: [{ id: 219, livello: 27 }, { id: 323, livello: 27 }], // Magcargo, Camerupt
    dialogoIntro: ['Ah, finalmente qualcuno che arriva fin qui! Ora vediamo se meriti di restare!'],
    dialogoSconfitta: 'Meriti di stare qui. Va\' oltre.',
    dialogoDopo: ['Il bagliore rosso in fondo non è lava. È qualcosa di antico.']
  },
  {
    id: 'all-grotta-16', classe: 'Custode delle profondità', nome: 'Vulcano', zona: 'Grotta del Vulcano',
    lat: 41.7495, lon: 12.7142, premioSoldi: 1380,
    squadra: [{ id: 126, livello: 26 }, { id: 76, livello: 27 }, { id: 219, livello: 27 }], // Magmar, Golem, Magcargo
    dialogoIntro: ['Sei arrivato al centro della grotta. Meraviglia. E terrore. Puoi andare oltre solo se batti me!'],
    dialogoSconfitta: 'Il centro è tuo.',
    dialogoDopo: ['Là in fondo, oltre la lava… la terra trema ogni tanto. Non svegliarlo.']
  },

  // ── Monte Cavo — espansione (Lv 38-46) ──
  {
    id: 'all-cavo-3', classe: 'Corridore in quota', nome: 'Telesforo', zona: 'Monte Cavo',
    lat: 41.7450, lon: 12.7060, premioSoldi: 2280,
    squadra: [{ id: 227, livello: 44 }, { id: 22, livello: 45 }], // Skarmory, Fearow
    dialogoIntro: ['Corro in quota ogni mattina. A 949 metri sul mare si respira diverso e si lotta diverso!'],
    dialogoSconfitta: 'Respiro corto.',
    dialogoDopo: ['Lugia vola su queste cime. Se sei fortunato, lo vedi da qui.']
  },
  {
    id: 'all-cavo-4', classe: 'Pellegrino della Via Sacra', nome: 'Arsenio', zona: 'Monte Cavo',
    lat: 41.7480, lon: 12.7070, premioSoldi: 2340,
    squadra: [{ id: 76, livello: 45 }, { id: 208, livello: 46 }], // Golem, Steelix
    dialogoIntro: ['Cammino sulla Via Sacra come i romani. E loro non si fermavano davanti a nessuno!'],
    dialogoSconfitta: 'La Via Sacra ha molte strade.',
    dialogoDopo: ['La Via Sacra portava al tempio di Giove in cima. Ora porta alla Lega.']
  },
  {
    id: 'all-cavo-5', classe: 'Cacciatore di nuvole', nome: 'Celeste', zona: 'Monte Cavo',
    lat: 41.7510, lon: 12.7080, premioSoldi: 2400,
    squadra: [{ id: 22, livello: 47 }, { id: 227, livello: 47 }], // Fearow, Skarmory
    dialogoIntro: ['In quota le nuvole le tocchi con mano. E i Pokémon Volante sono nel loro elemento!'],
    dialogoSconfitta: 'Nuvola persa.',
    dialogoDopo: ['Ho visto qualcosa di enorme volare di notte. Non era un Fearow.']
  },
  {
    id: 'all-cavo-6', classe: 'Escursionista esperto', nome: 'Cosimo', zona: 'Monte Cavo',
    lat: 41.7540, lon: 12.7090, premioSoldi: 2460,
    squadra: [{ id: 112, livello: 48 }, { id: 22, livello: 48 }], // Rhydon, Fearow
    dialogoIntro: ['Ho percorso ogni sentiero del Monte Cavo. Questo è il più bello e il più difficile!'],
    dialogoSconfitta: 'Un sentiero nuovo.',
    dialogoDopo: ['Dalla cima si vede Roma. E la Lega di Colonna, lontana ma vicina.']
  },
  {
    id: 'all-cavo-7', classe: 'Guardiano della cima', nome: 'Dionisio', zona: 'Monte Cavo',
    lat: 41.7560, lon: 12.7010, premioSoldi: 2520,
    squadra: [{ id: 208, livello: 48 }, { id: 112, livello: 49 }, { id: 227, livello: 49 }], // Steelix, Rhydon, Skarmory
    dialogoIntro: ['Presidio la cima del Monte Cavo da anni. Chi vuole passare, lotta!'],
    dialogoSconfitta: 'La cima è tua.',
    dialogoDopo: ['Sei il primo ad arrivare quassù questo mese. Il vento porta notizie strane. Vai a Colonna.']
  },

  // ── Via Rocca di Papa → Albano (Lv 27-35) ──
  {
    id: 'all-rpa-1', classe: 'Camminatore di montagna', nome: 'Anacleto', zona: 'Via Rocca-Albano',
    lat: 41.7580, lon: 12.7060, premioSoldi: 1080,
    squadra: [{ id: 56, livello: 29 }, { id: 74, livello: 30 }], // Mankey, Geodude
    dialogoIntro: ['Scendo dalla Rocca verso Albano ogni mattina. E sfido ogni allenatore sulla via!'],
    dialogoSconfitta: 'In discesa sono più veloce.',
    dialogoDopo: ['Albano è in vista. Giorgia e i suoi legionari aspettano.']
  },
  {
    id: 'all-rpa-2', classe: 'Mugnaio', nome: 'Terenzio', zona: 'Via Rocca-Albano',
    lat: 41.7530, lon: 12.7000, premioSoldi: 1140,
    squadra: [{ id: 57, livello: 31 }, { id: 111, livello: 32 }], // Primeape, Rhyhorn
    dialogoIntro: ['Macino il grano qui vicino. La forza che ci vuole è la stessa che uso in lotta!'],
    dialogoSconfitta: 'Macinato.',
    dialogoDopo: ['La strada per Albano passa per i Castelli Romani. Bellissima ma impegnativa.']
  },
  {
    id: 'all-rpa-3', classe: 'Soldato in congedo', nome: 'Asterio', zona: 'Via Rocca-Albano',
    lat: 41.7480, lon: 12.6940, premioSoldi: 1200,
    squadra: [{ id: 67, livello: 34 }, { id: 57, livello: 35 }], // Machoke, Primeape
    dialogoIntro: ['Ho servito nella Seconda Legione come Giorgia. Ora sono in congedo ma combatto ancora!'],
    dialogoSconfitta: 'Il veterano è battuto.',
    dialogoDopo: ['Giorgia è la degna erede della tradizione legionaria. Rispettala.']
  },
  {
    id: 'all-rpa-4', classe: 'Guida storica', nome: 'Leopoldina', zona: 'Via Rocca-Albano',
    lat: 41.7430, lon: 12.6870, premioSoldi: 1260,
    squadra: [{ id: 297, livello: 36 }, { id: 307, livello: 36 }], // Hariyama, Meditite
    dialogoIntro: ['Porto i turisti ai Castra Albana. E li preparo anche per la palestra!'],
    dialogoSconfitta: 'Tour inaspettato.',
    dialogoDopo: ['I Castra Albana ospitavano diecimila legionari. Giorgia ne ha cinque Pokémon. Abbastanza.']
  },
  {
    id: 'all-rpa-5', classe: 'Lottatore', nome: 'Brutus', zona: 'Via Rocca-Albano',
    lat: 41.7380, lon: 12.6800, premioSoldi: 1320,
    squadra: [{ id: 68, livello: 37 }, { id: 308, livello: 38 }], // Machamp, Medicham
    dialogoIntro: ['Bruto è il mio nome. E bruto è il mio stile di lotta. Attento!'],
    dialogoSconfitta: 'Il bruto battuto.',
    dialogoDopo: ['Albano è avanti. Giorgia aspetta. "AVE!", come diciamo noi.']
  },

  // ── Lab CoTrAL #1 (periferia Marino, Lv 22-30, scienziati/ricercatori) ──
  {
    id: 'all-lab1-1', classe: 'Ricercatore', nome: 'Edoardo', zona: 'Lab CoTrAL #1',
    lat: 41.7720, lon: 12.6550, premioSoldi: 960,
    squadra: [{ id: 81, livello: 24 }, { id: 100, livello: 24 }], // Magnemite, Voltorb
    dialogoIntro: ['Lavoro in questo laboratorio per il progetto di ricerca. Non sono abituato agli intrusi!'],
    dialogoSconfitta: 'Dati anomali rilevati.',
    dialogoDopo: ['Questo è solo un laboratorio di ricerca. Non c\'è niente da vedere qui.']
  },
  {
    id: 'all-lab1-2', classe: 'Tecnica', nome: 'Floriana', zona: 'Lab CoTrAL #1',
    lat: 41.7730, lon: 12.6558, premioSoldi: 980,
    squadra: [{ id: 100, livello: 25 }, { id: 82, livello: 25 }], // Voltorb, Magneton
    dialogoIntro: ['Mantengo in funzione i macchinari del lab. E mantengo lontani gli intrusi!'],
    dialogoSconfitta: 'Macchinario in errore.',
    dialogoDopo: ['Non so cosa faccio qui. Solo che mi pagano bene.']
  },
  {
    id: 'all-lab1-3', classe: 'Assistente di ricerca', nome: 'Massimiliano', zona: 'Lab CoTrAL #1',
    lat: 41.7740, lon: 12.6558, premioSoldi: 1000,
    squadra: [{ id: 64, livello: 26 }, { id: 81, livello: 26 }], // Kadabra, Magnemite
    dialogoIntro: ['Sono l\'assistente del responsabile. Non posso far passare nessuno!'],
    dialogoSconfitta: 'Il responsabile non sarà contento.',
    dialogoDopo: ['Il progetto vero è al piano di sotto. Non ci sono mai sceso.']
  },
  {
    id: 'all-lab1-4', classe: 'Ingegnere di sistema', nome: 'Cornelio', zona: 'Lab CoTrAL #1',
    lat: 41.7730, lon: 12.6563, premioSoldi: 1020,
    squadra: [{ id: 101, livello: 26 }, { id: 64, livello: 27 }], // Electrode, Kadabra
    dialogoIntro: ['I sistemi di sicurezza li ho progettati io. Ma non ho previsto te.'],
    dialogoSconfitta: 'Sistema in crash.',
    dialogoDopo: ['C\'è una stanza sigillata qui. La chiave ce l\'ha solo il direttore.']
  },
  {
    id: 'all-lab1-5', classe: 'Biologa', nome: 'Cristiana', zona: 'Lab CoTrAL #1',
    lat: 41.7720, lon: 12.6568, premioSoldi: 1040,
    squadra: [{ id: 97, livello: 27 }, { id: 100, livello: 27 }], // Hypno, Voltorb
    dialogoIntro: ['Studio il DNA dei Pokémon. Un lavoro nobile. E intimo. Vattene!'],
    dialogoSconfitta: 'Campione inutilizzabile.',
    dialogoDopo: ['Ho visto dati strani. Sequenze che non tornano. Come se stessero cercando qualcosa di specifico.']
  },
  {
    id: 'all-lab1-6', classe: 'Guardia notturna', nome: 'Ortensio', zona: 'Lab CoTrAL #1',
    lat: 41.7710, lon: 12.6565, premioSoldi: 1060,
    squadra: [{ id: 198, livello: 27 }, { id: 197, livello: 27 }], // Murkrow, Umbreon
    dialogoIntro: ['Faccio la guardia di notte. E di giorno pure. Non dormo mai.'],
    dialogoSconfitta: 'Sonnambulo.',
    dialogoDopo: ['Di notte arrivano dei furgoni. Non hanno logo. Non hanno targa.']
  },
  {
    id: 'all-lab1-7', classe: 'Chimico', nome: 'Vespasiano', zona: 'Lab CoTrAL #1',
    lat: 41.7735, lon: 12.6555, premioSoldi: 1080,
    squadra: [{ id: 101, livello: 28 }, { id: 82, livello: 28 }], // Electrode, Magneton
    dialogoIntro: ['Analizzo le sostanze estratte dai Pokémon. Lavoro delicatissimo e pericolosissimo!'],
    dialogoSconfitta: 'Reazione inattesa.',
    dialogoDopo: ['Ho sentito che stanno cercando un Pokémon leggendario. Non so quale. Spero sia solo una voce.']
  },
  {
    id: 'all-lab1-8', classe: 'Ricercatrice senior', nome: 'Brunella', zona: 'Lab CoTrAL #1',
    lat: 41.7725, lon: 12.6555, premioSoldi: 1100,
    squadra: [{ id: 65, livello: 29 }, { id: 101, livello: 29 }], // Alakazam, Electrode
    dialogoIntro: ['Dieci anni di ricerca qui. Non ho mai perso contro un intruso. Fino a oggi, forse.'],
    dialogoSconfitta: 'Una prima volta per tutto.',
    dialogoDopo: ['Il direttore parla spesso di "acqua" e "terra". Non mi ha mai spiegato cosa intende.']
  },
  {
    id: 'all-lab1-9', classe: 'Tecnico di laboratorio', nome: 'Patrizio', zona: 'Lab CoTrAL #1',
    lat: 41.7715, lon: 12.6560, premioSoldi: 1120,
    squadra: [{ id: 64, livello: 29 }, { id: 196, livello: 30 }], // Kadabra, Espeon
    dialogoIntro: ['Lavoro qui da sei mesi. Ancora non capisco cosa produciamo, ma si paga bene!'],
    dialogoSconfitta: 'Cambio di carriera in arrivo.',
    dialogoDopo: ['Ho visto dei dati su "Kyogre" e "Groudon". Sono Pokémon leggendari, vero?']
  },
  {
    id: 'all-lab1-10', classe: 'Direttore aggiunto', nome: 'Crasso jr', zona: 'Lab CoTrAL #1',
    lat: 41.7705, lon: 12.6555, premioSoldi: 1200,
    squadra: [{ id: 55, livello: 30 }, { id: 65, livello: 31 }], // Golduck, Alakazam
    dialogoIntro: ['Sono il direttore aggiunto di questo laboratorio. Non sei autorizzato ad essere qui!'],
    dialogoSconfitta: 'Autorizzo il tuo passaggio.',
    dialogoDopo: ['Il progetto vero è altrove. Questo è solo un avamposto. Vai.']
  },
  {
    id: 'all-lab1-11', classe: 'Guardia armata', nome: 'Sesto', zona: 'Lab CoTrAL #1',
    lat: 41.7722, lon: 12.6545, premioSoldi: 1140,
    squadra: [{ id: 262, livello: 30 }, { id: 101, livello: 30 }], // Mightyena, Electrode
    dialogoIntro: ['Sono la sicurezza di questo laboratorio. E non sono qui per scherzare!'],
    dialogoSconfitta: 'Sicurezza compromessa.',
    dialogoDopo: ['Non so chi sei o cosa vuoi. Ma gli ordini vengono dall\'alto. E dall\'alto arrivano cose strane.']
  },
  {
    id: 'all-lab1-12', classe: 'Ricercatore di campo', nome: 'Galeazzo', zona: 'Lab CoTrAL #1',
    lat: 41.7732, lon: 12.6545, premioSoldi: 1160,
    squadra: [{ id: 55, livello: 31 }, { id: 82, livello: 31 }], // Golduck, Magneton
    dialogoIntro: ['Raccolgo campioni sul territorio. E difendo il laboratorio dagli intrusi!'],
    dialogoSconfitta: 'Campione difettoso.',
    dialogoDopo: ['Ho trovato tracce strane vicino al lago. Come se qualcosa si fosse mosso in profondità.']
  },
  {
    id: 'all-lab1-13', classe: 'Scienziata psicotica', nome: 'Lucrezia', zona: 'Lab CoTrAL #1',
    lat: 41.7742, lon: 12.6550, premioSoldi: 1180,
    squadra: [{ id: 97, livello: 31 }, { id: 65, livello: 31 }], // Hypno, Alakazam
    dialogoIntro: ['La scienza richiede sacrifici. E io sono disposta a tutto! ANCHE A BUTTARTI FUORI!'],
    dialogoSconfitta: 'Esperimento fallito.',
    dialogoDopo: ['Il progetto è avanzato. Sento vibrazioni sotto i piedi. Non è il trattore.']
  },
  {
    id: 'all-lab1-14', classe: 'Capo della sicurezza', nome: 'Settimio', zona: 'Lab CoTrAL #1',
    lat: 41.7712, lon: 12.6548, premioSoldi: 1220,
    squadra: [{ id: 229, livello: 32 }, { id: 262, livello: 32 }], // Houndoom, Mightyena
    dialogoIntro: ['Ho gestito la sicurezza di tre laboratori. Non ho mai avuto violazioni. FINO A ORA.'],
    dialogoSconfitta: 'Prima violazione in carriera.',
    dialogoDopo: ['Non so cosa cercate qui. Ma se avete trovato qualcosa, scappate prima che arrivi il Comandante.']
  },
  {
    id: 'all-lab1-15', classe: 'Responsabile progetto', nome: 'Admin Fulvia', zona: 'Lab CoTrAL #1',
    lat: 41.7700, lon: 12.6550, premioSoldi: 1400,
    squadra: [{ id: 130, livello: 32 }, { id: 55, livello: 31 }, { id: 65, livello: 32 }], // Gyarados, Golduck, Alakazam
    dialogoIntro: ['Io sono Fulvia. L\'acqua è il mio elemento. E questo laboratorio è il mio territorio!'],
    dialogoSconfitta: 'L\'acqua ritratta.',
    dialogoDopo: ['Il Comandante Crasso non sarà contento. Ma noi siamo già un passo avanti. Kyogre ci aspetta.']
  },

  // ── Via Albano → Ariccia (Lv 36-42, pre-Buio) ──
  {
    id: 'all-aa-1', classe: 'Runner notturno', nome: 'Callisto', zona: 'Via Albano-Ariccia',
    lat: 41.7290, lon: 12.6620, premioSoldi: 1560,
    squadra: [{ id: 228, livello: 39 }, { id: 261, livello: 41 }], // Houndour, Poochyena
    dialogoIntro: ['Corro di notte su questa strada. Il buio è il mio habitat!'],
    dialogoSconfitta: 'Notte fonda.',
    dialogoDopo: ['Ariccia di sera è magia. Il ponte è inquietante. Ma bellissimo.']
  },
  {
    id: 'all-aa-2', classe: 'Custode del Ponte', nome: 'Orfeo', zona: 'Via Albano-Ariccia',
    lat: 41.7260, lon: 12.6640, premioSoldi: 1620,
    squadra: [{ id: 262, livello: 42 }, { id: 302, livello: 42 }], // Mightyena, Sableye
    dialogoIntro: ['Guardo il Ponte di Ariccia da anni. Di notte non si passa senza lottare!'],
    dialogoSconfitta: 'Il ponte ti appartiene.',
    dialogoDopo: ['Di notte le ombre del ponte sembrano muoversi. Non sono solo effetti visivi.']
  },
  {
    id: 'all-aa-3', classe: 'Contrabbandiere', nome: 'Oreste', zona: 'Via Albano-Ariccia',
    lat: 41.7240, lon: 12.6660, premioSoldi: 1680,
    squadra: [{ id: 215, livello: 43 }, { id: 229, livello: 43 }], // Sneasel, Houndoom
    dialogoIntro: ['Passo di qui di notte con i miei carichi. E non ti faccio domande se non me le fai!'],
    dialogoSconfitta: 'Carico perso.',
    dialogoDopo: ['Tieni gli occhi aperti sul ponte. Non tutto quello che si vede è reale. E non tutto quello che è reale si vede.']
  },
  {
    id: 'all-aa-4', classe: 'Turista avventuroso', nome: 'Franz', zona: 'Via Albano-Ariccia',
    lat: 41.7225, lon: 12.6690, premioSoldi: 1720,
    squadra: [{ id: 197, livello: 44 }, { id: 261, livello: 44 }], // Umbreon, Poochyena
    dialogoIntro: ['Ho attraversato i boschi di notte in Germania, in Scozia… ora Ariccia. Magnifico!'],
    dialogoSconfitta: 'La migliore avventura fin qui.',
    dialogoDopo: ['Il ponte monumentale di Ariccia è del 1847. I Pokémon Buio ci abitano da più tempo.']
  },
  {
    id: 'all-aa-5', classe: 'Fotografo notturno', nome: 'Corrado', zona: 'Via Albano-Ariccia',
    lat: 41.7215, lon: 12.6710, premioSoldi: 1780,
    squadra: [{ id: 262, livello: 45 }, { id: 359, livello: 46 }], // Mightyena, Absol
    dialogoIntro: ['Fotografo i Pokémon di notte. Sul ponte di Ariccia si vedono cose bellissime e inquietanti!'],
    dialogoSconfitta: 'Scatto perfetto: la mia sconfitta.',
    dialogoDopo: ['Ho fotografato un Absol sul ponte. Poi mi è venuta la rogna per tre giorni. Coincidenza, forse.']
  },

  // ── Lab CoTrAL #2 (periferia Albano, Lv 40-50, scienziati avanzati) ──
  {
    id: 'all-lab2-1', classe: 'Tecnico senior', nome: 'Teodoro', zona: 'Lab CoTrAL #2',
    lat: 41.7350, lon: 12.6490, premioSoldi: 1800,
    squadra: [{ id: 82, livello: 44 }, { id: 101, livello: 45 }], // Magneton, Electrode
    dialogoIntro: ['Laboratorio di secondo livello. Sicurezza massima. Devi andartene subito!'],
    dialogoSconfitta: 'Sicurezza perforata.',
    dialogoDopo: ['Non avrei dovuto farti passare. Ma ti sei guadagnato il diritto.']
  },
  {
    id: 'all-lab2-2', classe: 'Scienziata', nome: 'Lavinia', zona: 'Lab CoTrAL #2',
    lat: 41.7360, lon: 12.6500, premioSoldi: 1840,
    squadra: [{ id: 65, livello: 45 }, { id: 103, livello: 46 }], // Alakazam, Exeggutor
    dialogoIntro: ['Studio i Pokémon psichici per estrarne le capacità genetiche. Vattene prima che ti studii!'],
    dialogoSconfitta: 'Soggetto inatteso.',
    dialogoDopo: ['Il "Progetto 150" non è quello che sembra. È più grande. E più pericoloso.']
  },
  {
    id: 'all-lab2-3', classe: 'Guardia d\'élite', nome: 'Caio', zona: 'Lab CoTrAL #2',
    lat: 41.7345, lon: 12.6505, premioSoldi: 1880,
    squadra: [{ id: 229, livello: 46 }, { id: 330, livello: 46 }], // Houndoom, Flygon
    dialogoIntro: ['Guardia d\'élite: i migliori Pokémon, i migliori riflessi, nessuna pietà!'],
    dialogoSconfitta: 'Élite sconfitta.',
    dialogoDopo: ['Non entri nei laboratori profondi. Ma hai già visto troppo.']
  },
  {
    id: 'all-lab2-4', classe: 'Ricercatore di genetica', nome: 'Publio', zona: 'Lab CoTrAL #2',
    lat: 41.7335, lon: 12.6498, premioSoldi: 1920,
    squadra: [{ id: 201, livello: 47 }, { id: 65, livello: 47 }], // Unown, Alakazam
    dialogoIntro: ['Leggo la sequenza genetica dei Pokémon come un libro. Il tuo parla di potere!'],
    dialogoSconfitta: 'Capitolo inatteso.',
    dialogoDopo: ['Gli Unown custodiscono segreti antichi. Li usiamo per decodificare i geni dei leggendari.']
  },
  {
    id: 'all-lab2-5', classe: 'Chimico organico', nome: 'Arnoldo', zona: 'Lab CoTrAL #2',
    lat: 41.7340, lon: 12.6510, premioSoldi: 1960,
    squadra: [{ id: 101, livello: 47 }, { id: 82, livello: 48 }], // Electrode, Magneton
    dialogoIntro: ['Sintetizzo sostanze che amplificano i poteri dei Pokémon. Attento: esplodono.'],
    dialogoSconfitta: 'Reazione esplosiva imprevista.',
    dialogoDopo: ['Hai resistito all\'esplosione. Sei più resistente di quanto pensassi.']
  },
  {
    id: 'all-lab2-6', classe: 'Progettista di laboratorio', nome: 'Tito', zona: 'Lab CoTrAL #2',
    lat: 41.7355, lon: 12.6508, premioSoldi: 2000,
    squadra: [{ id: 55, livello: 48 }, { id: 120, livello: 49 }], // Golduck, Staryu
    dialogoIntro: ['Ho progettato questo laboratorio per essere impenetrabile. E quasi ci sono riuscito!'],
    dialogoSconfitta: 'Un difetto nel progetto.',
    dialogoDopo: ['Sotto questo laboratorio c\'è un\'altra struttura. Non l\'ho progettata io.']
  },
  {
    id: 'all-lab2-7', classe: 'Neuroscienziata', nome: 'Filomena', zona: 'Lab CoTrAL #2',
    lat: 41.7365, lon: 12.6512, premioSoldi: 2040,
    squadra: [{ id: 97, livello: 48 }, { id: 199, livello: 49 }], // Hypno, Slowking
    dialogoIntro: ['Studio i pattern cerebrali dei Pokémon Psico per replicarli. La mente è il confine!'],
    dialogoSconfitta: 'Pattern anomalo rilevato: te.',
    dialogoDopo: ['Il "soggetto 150" ha un pattern che non riusciamo a replicare. Come se fosse… impossibile.']
  },
  {
    id: 'all-lab2-8', classe: 'Soldato CoTrAL', nome: 'Aculeo', zona: 'Lab CoTrAL #2',
    lat: 41.7328, lon: 12.6502, premioSoldi: 2080,
    squadra: [{ id: 262, livello: 49 }, { id: 359, livello: 49 }], // Mightyena, Absol
    dialogoIntro: ['Il Team CoTrAL protegge il futuro. E il futuro non include te!'],
    dialogoSconfitta: 'Il futuro è incerto.',
    dialogoDopo: ['Siamo una cooperativa di trasporti. Fermamente. Non fare domande.']
  },
  {
    id: 'all-lab2-9', classe: 'Ingegnere genetica', nome: 'Servilia', zona: 'Lab CoTrAL #2',
    lat: 41.7372, lon: 12.6495, premioSoldi: 2120,
    squadra: [{ id: 103, livello: 50 }, { id: 65, livello: 50 }], // Exeggutor, Alakazam
    dialogoIntro: ['Modifico la sequenza genetica dei Pokémon per potenziarli. E potenzio anche la mia lotta!'],
    dialogoSconfitta: 'Sequenza modificata dalla sconfitta.',
    dialogoDopo: ['Il "Progetto 150" usa DNA di un Pokémon… non so quale. Ma so che è leggendario.']
  },
  {
    id: 'all-lab2-10', classe: 'Supervisore di reparto', nome: 'Marcello', zona: 'Lab CoTrAL #2',
    lat: 41.7338, lon: 12.6512, premioSoldi: 2160,
    squadra: [{ id: 310, livello: 50 }, { id: 101, livello: 51 }], // Manectric, Electrode
    dialogoIntro: ['Supervisionò tre reparti simultaneamente. E combatto su tre fronti!'],
    dialogoSconfitta: 'Un fronte ceduto.',
    dialogoDopo: ['I reparti profondi sono blindati. Solo i vertici entrano. Il direttore non vedo da settimane.']
  },
  {
    id: 'all-lab2-11', classe: 'Veterana del progetto', nome: 'Violante', zona: 'Lab CoTrAL #2',
    lat: 41.7362, lon: 12.6500, premioSoldi: 2200,
    squadra: [{ id: 229, livello: 51 }, { id: 55, livello: 51 }], // Houndoom, Golduck
    dialogoIntro: ['Lavoro al Progetto 150 dall\'inizio. Ho visto cose che non posso raccontare. Ma posso lottare!'],
    dialogoSconfitta: 'Una cosa in più che non posso raccontare.',
    dialogoDopo: ['Il soggetto al piano più basso è… cambiato. Non risponde più agli ordini. Scappate.']
  },
  {
    id: 'all-lab2-12', classe: 'Tecnico di sicurezza', nome: 'Brennio', zona: 'Lab CoTrAL #2',
    lat: 41.7330, lon: 12.6506, premioSoldi: 2240,
    squadra: [{ id: 302, livello: 51 }, { id: 262, livello: 52 }], // Sableye, Mightyena
    dialogoIntro: ['Sistemi di sicurezza al massimo. Non si passa!'],
    dialogoSconfitta: 'Override del sistema.',
    dialogoDopo: ['Sei il primo a sfondare la sicurezza. Forse sei abbastanza forte per capire cosa c\'è là in fondo.']
  },
  {
    id: 'all-lab2-13', classe: 'Dottoressa', nome: 'Sempronia', zona: 'Lab CoTrAL #2',
    lat: 41.7370, lon: 12.6504, premioSoldi: 2280,
    squadra: [{ id: 65, livello: 52 }, { id: 103, livello: 52 }], // Alakazam, Exeggutor
    dialogoIntro: ['Dottorata in biologia dei Pokémon Psico. Il mio curriculum vale più della tua avventura!'],
    dialogoSconfitta: 'Il curriculum si aggiorna.',
    dialogoDopo: ['Ho estratto DNA da un Pokémon che non esiste in natura. Il Progetto 150 è avanzato troppo.']
  },
  {
    id: 'all-lab2-14', classe: 'Admin Tarcisio', nome: 'Tarcisio', zona: 'Lab CoTrAL #2',
    lat: 41.7320, lon: 12.6498, premioSoldi: 2400,
    squadra: [{ id: 383, livello: 53 }, { id: 323, livello: 52 }, { id: 76, livello: 52 }], // Groudon, Camerupt, Golem
    dialogoIntro: ['Io sono Tarcisio, Admin del Team GdF! La terra è il mio potere! NON PUOI VINCERE!'],
    dialogoSconfitta: 'La terra cede.',
    dialogoDopo: ['Crasso… Crasso non si aspettava di essere fermato. Troverai le Sfere. Vai.']
  },
  {
    id: 'all-lab2-15', classe: 'Comandante GdF', nome: 'Crasso', zona: 'Lab CoTrAL #2',
    lat: 41.7315, lon: 12.6494, premioSoldi: 2800,
    squadra: [{ id: 130, livello: 54 }, { id: 383, livello: 54 }, { id: 65, livello: 53 }], // Gyarados, Groudon, Alakazam
    dialogoIntro: [
      'Comandante Crasso del Team GdF. Kyogre e Groudon risponderanno a ME.',
      'Ho le Sfere di Nemi. Ho i laboratori. Ho gli Admin. Tu cosa hai?',
      'Niente potrà fermare il nostro piano!',
    ],
    dialogoSconfitta: 'Il Comandante… arrestato.',
    dialogoDopo: ['L\'ambizione era grande. Ma la terra e l\'acqua non si controllano con la forza. Hai vinto, ragazzo.'],
    // Segnala la fine del GdF: app.js legge questo campo dopo la vittoria
    flagVittoria: 'gdFSconfitto',
    dialogoVittoriaPost: [
      '🔷 Il Team GdF è sconfitto!',
      'Le forze dell\'ordine hanno arrestato il Comandante Crasso.',
      'Le Sfere del Museo di Nemi sono state recuperate.',
      'Kyogre e Groudon dormono nei loro anfratti… per ora.',
      'Ma qualcuno ha parlato di un\'altra organizzazione nell\'ombra. Si chiama CoTrAL.',
    ],
  },
  {
    id: 'all-lab2-16', classe: 'Guardia residua', nome: 'Terzo', zona: 'Lab CoTrAL #2',
    lat: 41.7342, lon: 12.6518, premioSoldi: 2000,
    squadra: [{ id: 229, livello: 52 }, { id: 262, livello: 52 }], // Houndoom, Mightyena
    dialogoIntro: ['Anche se il Comandante è caduto, io resto al mio posto!'],
    dialogoSconfitta: 'La fedeltà ha un limite.',
    dialogoDopo: ['Il Lab è sgomberato. Ma il vero pericolo era altrove. E forse è ancora là.']
  },
  {
    id: 'all-lab2-17', classe: 'Agente GdF', nome: 'Quarto', zona: 'Lab CoTrAL #2',
    lat: 41.7335, lon: 12.6520, premioSoldi: 2100,
    squadra: [{ id: 310, livello: 51 }, { id: 229, livello: 52 }], // Manectric, Houndoom
    dialogoIntro: ['I resti del Team GdF non si arrendono facilmente!'],
    dialogoSconfitta: 'Resa.',
    dialogoDopo: ['Il GdF è finito. Ma c\'è un\'altra organizzazione nell\'ombra. Si chiama CoTrAL.']
  },

  // ── Sentiero Innevato verso Articuno (locked-funivia, Lv 36-44) ──
  {
    id: 'all-neve-1', classe: 'Alpinista invernale', nome: 'Gelindo', zona: 'Sentiero Innevato',
    lat: 41.7470, lon: 12.7120, premioSoldi: 1800,
    squadra: [{ id: 86, livello: 39 }, { id: 220, livello: 41 }], // Seel, Swinub
    dialogoIntro: ['Scala quassù in inverno fa un freddo da morire. I miei Pokémon di Ghiaccio si sentono a casa!'],
    dialogoSconfitta: 'Freddo pungente.',
    dialogoDopo: ['Più su fa ancora più freddo. Porta un cappotto.']
  },
  {
    id: 'all-neve-2', classe: 'Sciatore', nome: 'Olimpia', zona: 'Sentiero Innevato',
    lat: 41.7480, lon: 12.7135, premioSoldi: 1860,
    squadra: [{ id: 87, livello: 42 }, { id: 124, livello: 42 }], // Dewgong, Jynx
    dialogoIntro: ['Scio su questi pendii d\'estate! Con i Pokémon Ghiaccio, naturalmente.'],
    dialogoSconfitta: 'Fuoripista.',
    dialogoDopo: ['Jynx porta il gelo. E il gelo porta Articuno, dice la leggenda.']
  },
  {
    id: 'all-neve-3', classe: 'Ricercatore glaciale', nome: 'Oreste', zona: 'Sentiero Innevato',
    lat: 41.7490, lon: 12.7148, premioSoldi: 1940,
    squadra: [{ id: 215, livello: 43 }, { id: 87, livello: 44 }], // Sneasel, Dewgong
    dialogoIntro: ['Studio i ghiacciai del Maschio delle Faete. Incredibile trovarne uno in Lazio!'],
    dialogoSconfitta: 'Campione scivolato.',
    dialogoDopo: ['Il gelo qui è artificiale. Come se qualcosa di potente lo generasse.']
  },
  {
    id: 'all-neve-4', classe: 'Guida montana', nome: 'Annibale', zona: 'Sentiero Innevato',
    lat: 41.7505, lon: 12.7155, premioSoldi: 2020,
    squadra: [{ id: 220, livello: 44 }, { id: 215, livello: 45 }], // Swinub, Sneasel
    dialogoIntro: ['Porto le escursioni in quota. E chiunque supera il passo, lotta con me!'],
    dialogoSconfitta: 'Il passo è aperto.',
    dialogoDopo: ['In cima il cielo è cristallino. E di notte si sente un vento che non sembra naturale.']
  },
  {
    id: 'all-neve-5', classe: 'Esploratore polare', nome: 'Sigfrido', zona: 'Sentiero Innevato',
    lat: 41.7520, lon: 12.7158, premioSoldi: 2120,
    squadra: [{ id: 225, livello: 45 }, { id: 87, livello: 46 }], // Delibird, Dewgong
    dialogoIntro: ['Ho esplorato l\'Antartide. Questo è troppo piccolo per me. Ma i Pokémon sono forti!'],
    dialogoSconfitta: 'Piccolo ma potente.',
    dialogoDopo: ['Lassù in cima vive qualcosa di antico. Porta una Poké Ball di Alta qualità.']
  },
  {
    id: 'all-neve-6', classe: 'Custode del gelo', nome: 'Isolde', zona: 'Sentiero Innevato',
    lat: 41.7535, lon: 12.7165, premioSoldi: 2260,
    squadra: [{ id: 124, livello: 46 }, { id: 225, livello: 47 }, { id: 86, livello: 47 }], // Jynx, Delibird, Seel
    dialogoIntro: ['Custodisco questo sentiero innevato. Chi vuole raggiungere la cima, supera me!'],
    dialogoSconfitta: 'Il gelo ti appartiene.',
    dialogoDopo: ['Articuno vive in cima. Non disturbarla se non sei pronto. E non portare Pokémon di Fuoco: è scortese.']
  },

  // ── GdF Grunts — pattuglie sul territorio dopo il furto al Museo (F10) ──
  {
    id: 'gdf-grunt-1', classe: 'Agente GdF', nome: 'Verdi', zona: 'Sentiero verso Nemi',
    lat: 41.7238, lon: 12.7074, premioSoldi: 1200,
    squadra: [{ id: 130, livello: 26 }, { id: 60, livello: 25 }], // Gyarados, Poliwag
    dialogoIntro: [
      'Alto là! Zona di sicurezza del Team GdF!',
      'Le Sfere sono in mani sicure. Muoviti.',
    ],
    dialogoSconfitta: 'Il perimetro è violato.',
    dialogoDopo: ['Il Comandante Crasso non la prenderà bene. Ma tu hai già vinto: vai avanti se osi.'],
  },
  {
    id: 'gdf-grunt-2', classe: 'Agente GdF', nome: 'Rossi', zona: 'Nei pressi del Lago di Nemi',
    lat: 41.7180, lon: 12.7150, premioSoldi: 1240,
    squadra: [{ id: 55, livello: 27 }, { id: 271, livello: 26 }], // Golduck, Lombre
    dialogoIntro: [
      'Il Lago di Nemi è proprietà del Team GdF!',
      'Le Sfere che stavano nel Museo sono al sicuro con noi.',
    ],
    dialogoSconfitta: 'Rientro al base.',
    dialogoDopo: ['Il piano di Crasso è semplice: le Sfere svegliano i leggendari, i leggendari controllano il meteo, il meteo controlla l\'economia. Un bel piano, se non fossi qui a rovinarlo.'],
  },
  {
    id: 'gdf-grunt-3', classe: 'Operativa GdF', nome: 'Bianchi', zona: 'Campagna verso Marino',
    lat: 41.7456, lon: 12.6784, premioSoldi: 1280,
    squadra: [{ id: 55, livello: 28 }, { id: 61, livello: 29 }], // Golduck, Poliwhirl
    dialogoIntro: [
      'L\'Admin Fulvia mi ha ordinato di presidiare questo percorso.',
      'Nessuno entra al laboratorio senza passare per me!',
    ],
    dialogoSconfitta: 'L\'Admin non sarà contenta.',
    dialogoDopo: ['Il Lab #1 è laggiù. Fulvia comanda lì. Ma tu ormai hai già capito tutto.'],
  },
  {
    id: 'gdf-grunt-4', classe: 'Agente GdF', nome: 'Neri', zona: 'Strada Albano-Lab',
    lat: 41.7400, lon: 12.6620, premioSoldi: 1560,
    squadra: [{ id: 130, livello: 37 }, { id: 95, livello: 38 }], // Gyarados, Onix
    dialogoIntro: [
      'L\'Admin Tarcisio ha detto di non far passare nessuno!',
      'Le Sfere vengono attivate tra poco. Kyogre e Groudon si sveglieranno.',
    ],
    dialogoSconfitta: 'La terra ha tremato in modo sbagliato.',
    dialogoDopo: ['Tarcisio è al Lab #2. È più duro di me. Molto più duro.'],
  },
  {
    id: 'gdf-grunt-5', classe: 'Cecchino GdF', nome: 'Marino', zona: 'Avamposto GdF — Genzano',
    lat: 41.7068, lon: 12.6930, premioSoldi: 1800,
    squadra: [{ id: 229, livello: 42 }, { id: 197, livello: 42 }], // Houndoom, Umbreon
    dialogoIntro: [
      'Il Comandante Crasso ha stabilito un avamposto qui a Genzano.',
      'Il piano meteo è quasi completo. Tu non puoi fermarlo!',
    ],
    dialogoSconfitta: 'Avamposto perso.',
    dialogoDopo: ['Crasso è al Lab #2. Vicino ad Albano. Ma stai attento — là dentro ci sono cose che non dimentichi.'],
  },

  // ── VIA VITTORIA — 15 allenatori forti (Lv 55-60) ──────────
  {
    id: 'all-vv-1', classe: 'Guardia d\'élite', nome: 'Manlio', zona: 'Via Vittoria',
    lat: 41.7962, lon: 12.7558, premioSoldi: 5500,
    squadra: [{ id: 93, livello: 58 }, { id: 94, livello: 58 }], // Haunter, Gengar
    dialogoIntro: ['Chi entra nella Via Vittoria sfida il limite. Io sono quel limite.'],
    dialogoSconfitta: 'Il limite è stato superato.',
    dialogoDopo: ['Vai avanti. Gli altri ti aspettano.'],
  },
  {
    id: 'all-vv-2', classe: 'Speleologo esperto', nome: 'Calepodio', zona: 'Via Vittoria',
    lat: 41.7977, lon: 12.7572, premioSoldi: 5600,
    squadra: [{ id: 208, livello: 58 }, { id: 42, livello: 58 }, { id: 75, livello: 58 }], // Steelix, Golbat, Graveler
    dialogoIntro: ['Ho mappato ogni galleria di questa Via. E ogni avversario che ci è entrato.'],
    dialogoSconfitta: 'Punto cieco sulla mappa.',
    dialogoDopo: ['La Via si restringe più avanti. Occhio alla testa.'],
  },
  {
    id: 'all-vv-3', classe: 'Guerriera', nome: 'Claudia', zona: 'Via Vittoria',
    lat: 41.7990, lon: 12.7585, premioSoldi: 5700,
    squadra: [{ id: 68, livello: 58 }, { id: 76, livello: 58 }], // Machamp, Golem
    dialogoIntro: ['Ho sconfitto chiunque abbia provato a passare. Tu sei il prossimo.'],
    dialogoSconfitta: 'Forza riconosciuta.',
    dialogoDopo: ['La forza bruta non basta qui. Ma la tua è qualcosa di più.'],
  },
  {
    id: 'all-vv-4', classe: 'Ranger della Via', nome: 'Vipsania', zona: 'Via Vittoria',
    lat: 41.8000, lon: 12.7600, premioSoldi: 5800,
    squadra: [{ id: 59, livello: 59 }, { id: 78, livello: 58 }], // Arcanine, Rapidash
    dialogoIntro: ['Pattuglio questa Via da anni. Conosco ogni curva e ogni pericolo.'],
    dialogoSconfitta: 'Pattuglia fallita.',
    dialogoDopo: ['Troverai Golbat enormi più avanti. Portati gli Antidoti.'],
  },
  {
    id: 'all-vv-5', classe: 'Tecnico del vuoto', nome: 'Orazio', zona: 'Via Vittoria',
    lat: 41.8010, lon: 12.7612, premioSoldi: 5900,
    squadra: [{ id: 121, livello: 59 }, { id: 101, livello: 58 }, { id: 82, livello: 58 }], // Starmie, Electrode, Magneton
    dialogoIntro: ['Energia elettrica e acqua: i miei elementi. In questa pietraia li amplifico.'],
    dialogoSconfitta: 'Cortocircuito.',
    dialogoDopo: ['Le pareti della Via sono conduttive. Forse è per questo che la pioggia qui dà i brividi.'],
  },
  {
    id: 'all-vv-6', classe: 'Maga dei cristalli', nome: 'Elfrida', zona: 'Via Vittoria',
    lat: 41.8022, lon: 12.7622, premioSoldi: 6000,
    squadra: [{ id: 65, livello: 59 }, { id: 282, livello: 59 }], // Alakazam, Gardevoir
    dialogoIntro: ['In questi cunicoli la mente vaga. La mia è invece ferma come l\'acciaio.'],
    dialogoSconfitta: 'Cristallo infranto.',
    dialogoDopo: ['Una mente limpida è l\'arma migliore contro la Lega.'],
  },
  {
    id: 'all-vv-7', classe: 'Lottatore veterano', nome: 'Trasimeno', zona: 'Via Vittoria',
    lat: 41.8032, lon: 12.7636, premioSoldi: 6100,
    squadra: [{ id: 68, livello: 59 }, { id: 76, livello: 59 }, { id: 130, livello: 59 }], // Machamp, Golem, Gyarados
    dialogoIntro: ['Trent\'anni di lotta. Non ho ancora incontrato nessuno in grado di battermi.'],
    dialogoSconfitta: 'Prima volta. Me lo ricorderò.',
    dialogoDopo: ['Sei il primo. Meriti di arrivare in fondo.'],
  },
  {
    id: 'all-vv-8', classe: 'Dominatore', nome: 'Cesare', zona: 'Via Vittoria',
    lat: 41.8015, lon: 12.7648, premioSoldi: 6200,
    squadra: [{ id: 248, livello: 59 }, { id: 59, livello: 59 }], // Tyranitar, Arcanine
    dialogoIntro: ['Veni, vidi, vici — ma non con te. Questa volta devo davvero combattere.'],
    dialogoSconfitta: 'Vici — tu.',
    dialogoDopo: ['I Superquattro ti faranno a pezzi se non sei concentrato. Io li ho visti.'],
  },
  {
    id: 'all-vv-9', classe: 'Campionessa regionale', nome: 'Galla', zona: 'Via Vittoria',
    lat: 41.8002, lon: 12.7642, premioSoldi: 6300,
    squadra: [{ id: 149, livello: 59 }, { id: 121, livello: 60 }, { id: 101, livello: 59 }], // Dragonite, Starmie, Electrode
    dialogoIntro: ['Sono la campionessa in carica dei Castelli del Nord. Qui nella Via decido chi merita di andare oltre.'],
    dialogoSconfitta: 'Decido: tu meriti.',
    dialogoDopo: ['Tieni squadra curata. La Lega non dà respiri.'],
  },
  {
    id: 'all-vv-10', classe: 'Veterano dei Castelli', nome: 'Romolo', zona: 'Via Vittoria',
    lat: 41.7988, lon: 12.7630, premioSoldi: 6400,
    squadra: [{ id: 112, livello: 60 }, { id: 59, livello: 60 }, { id: 130, livello: 60 }], // Rhydon, Arcanine, Gyarados
    dialogoIntro: ['Mio nonno ha costruito parte di questa Via. Io la difendo. Tu devi guadagnartela.'],
    dialogoSconfitta: 'Il lascito si trasferisce.',
    dialogoDopo: ['La Lega di Colonna è stata fondata sessant\'anni fa. Non è mai stata battuta da qualcuno solo.'],
  },
  {
    id: 'all-vv-11', classe: 'Mago del tempo', nome: 'Ortensia', zona: 'Via Vittoria',
    lat: 41.7970, lon: 12.7618, premioSoldi: 6500,
    squadra: [{ id: 94, livello: 60 }, { id: 65, livello: 60 }, { id: 121, livello: 60 }], // Gengar, Alakazam, Starmie
    dialogoIntro: ['In questa Via il tempo scorre diverso. Ho aspettato un avversario come te per anni.'],
    dialogoSconfitta: 'Il tempo era dalla tua parte oggi.',
    dialogoDopo: ['L\'uscita è in fondo. E poi... Colonna.'],
  },
  {
    id: 'all-vv-12', classe: 'Campionessa dell\'arena', nome: 'Valeria', zona: 'Via Vittoria',
    lat: 41.7955, lon: 12.7608, premioSoldi: 6600,
    squadra: [{ id: 149, livello: 60 }, { id: 68, livello: 60 }, { id: 128, livello: 60 }], // Dragonite, Machamp, Tauros
    dialogoIntro: ['Ho vinto trecento incontri consecutivi nell\'arena. Qui è il trecentounesiomo.'],
    dialogoSconfitta: 'Trecentouno sconfitte. Perfetto.',
    dialogoDopo: ['Dragonite è il più forte che abbia mai allenato. Il tuo rivale ne ha uno pure lui.'],
  },
  {
    id: 'all-vv-13', classe: 'Duellante', nome: 'Lucrezio', zona: 'Via Vittoria',
    lat: 41.7972, lon: 12.7636, premioSoldi: 6700,
    squadra: [{ id: 76, livello: 60 }, { id: 130, livello: 60 }, { id: 59, livello: 60 }], // Golem, Gyarados, Arcanine
    dialogoIntro: ['Il duello è la forma più alta di rispetto. Iniziamo.'],
    dialogoSconfitta: 'Rispetto massimo.',
    dialogoDopo: ['Non c\'è più niente che ti fermi, ormai.'],
  },
  {
    id: 'all-vv-14', classe: 'Guardiano segreto', nome: 'Gaio', zona: 'Via Vittoria',
    lat: 41.7998, lon: 12.7657, premioSoldi: 6800,
    squadra: [{ id: 94, livello: 60 }, { id: 65, livello: 60 }, { id: 121, livello: 60 }], // Gengar, Alakazam, Starmie
    dialogoIntro: ['Il penultimo ostacolo. Sono qui dal primo giorno della Lega. Pochi arrivano fin qui.'],
    dialogoSconfitta: 'Tu sì che sei arrivato.',
    dialogoDopo: ['L\'uscita è lì. Poi la Lega. Poi il Campione.'],
  },
  {
    id: 'all-vv-15', classe: 'Custode della Via', nome: 'Tullio', zona: 'Via Vittoria',
    lat: 41.8028, lon: 12.7656, premioSoldi: 7000,
    squadra: [{ id: 248, livello: 60 }, { id: 76, livello: 60 }, { id: 94, livello: 60 }, { id: 121, livello: 60 }], // Tyranitar, Golem, Gengar, Starmie
    dialogoIntro: [
      'Io sono l\'ultimo guardiano della Via Vittoria.',
      'Ho visto allenatori venire qui per vent\'anni. I più forti della regione.',
      'Nessuno ha mai passato questa porta senza prima passare attraverso me.',
      'Dimostrami che sei diverso da tutti gli altri.'
    ],
    dialogoSconfitta: 'Sei diverso. Vai. La Lega ti aspetta.',
    dialogoDopo: ['Buona fortuna, Campione. Farai la storia dei Castelli Romani.'],
  },

  // ── CoTrAL Agenti ad Ariccia (post-Lega, catena Piuma Sacra → Ho-Oh) ──
  {
    id: 'cotral-ariccia-1', classe: 'Agente CoTrAL', nome: 'Flavia', zona: 'Campagna Ariccia-Genzano',
    lat: 41.7212, lon: 12.6620, premioSoldi: 2400,
    squadra: [{ id: 229, livello: 54 }, { id: 262, livello: 55 }],
    dialogoIntro: ['La Sagra della Porchetta è la copertura perfetta per le nostre operazioni. Non intralciare!'],
    dialogoSconfitta: 'Il piano è compromesso!',
    dialogoDopo: ['Maledetto. Ma siamo in tanti. Vedrai.']
  },
  {
    id: 'cotral-ariccia-2', classe: 'Agente CoTrAL', nome: 'Brenno', zona: 'Campagna Ariccia-Genzano',
    lat: 41.7225, lon: 12.6698, premioSoldi: 2440,
    squadra: [{ id: 197, livello: 55 }, { id: 302, livello: 55 }],
    dialogoIntro: ['Il Ponte di Ariccia è il nostro punto di controllo. Non andare oltre!'],
    dialogoSconfitta: 'Il ponte è libero. Per ora.',
    dialogoDopo: ['Ci vediamo al Bunkerino. Se ci arrivi.']
  },
  {
    id: 'cotral-ariccia-3', classe: 'Ricercatrice CoTrAL', nome: 'Ersilia', zona: 'Campagna Ariccia-Genzano',
    lat: 41.7198, lon: 12.6712, premioSoldi: 2480,
    squadra: [{ id: 65, livello: 56 }, { id: 103, livello: 56 }],
    dialogoIntro: ['Studio i DNA dei Pokémon leggendari per il Progetto 150. Vattene!'],
    dialogoSconfitta: 'Il Progetto è a rischio!',
    dialogoDopo: ['Avete interrotto mesi di lavoro. Non è finita.']
  },
  {
    id: 'cotral-ariccia-4', classe: 'Comandante locale', nome: 'Spurinna', zona: 'Campagna Ariccia-Genzano',
    lat: 41.7188, lon: 12.6655, premioSoldi: 2600,
    squadra: [{ id: 229, livello: 57 }, { id: 330, livello: 57 }, { id: 359, livello: 57 }],
    dialogoIntro: ['Sono il comandante di questa cellula. Non passerete!'],
    dialogoSconfitta: 'La cellula di Ariccia è perduta. Ma il Bunkerino vi aspetta…',
    dialogoDopo: ['Il Bunkerino di Colonna. È lì che tutto finisce.'],
    flagVittoria: 'cotralAricciaDebellata',
  },

  // ── Bunkerino di Colonna (CoTrAL post-Lega, Lv 58-65) ──
  {
    id: 'bunkerino-grunt-1', classe: 'Guardiano CoTrAL', nome: 'Numerio', zona: 'Bunkerino',
    lat: 41.8302, lon: 12.7542, premioSoldi: 3000,
    squadra: [{ id: 262, livello: 59 }, { id: 229, livello: 60 }],
    dialogoIntro: ['Chi entra nel Bunkerino non ne esce. È una promessa!'],
    dialogoSconfitta: 'Promessa infranta.',
    dialogoDopo: ['Il laboratorio è più in fondo. Non so cosa troverai.']
  },
  {
    id: 'bunkerino-grunt-2', classe: 'Scienziato CoTrAL', nome: 'Demetrio', zona: 'Bunkerino',
    lat: 41.8298, lon: 12.7548, premioSoldi: 3200,
    squadra: [{ id: 103, livello: 60 }, { id: 65, livello: 60 }],
    dialogoIntro: ['Il Progetto 150 è quasi completato. Non puoi fermarlo ora!'],
    dialogoSconfitta: 'Non è possibile…',
    dialogoDopo: ['Il soggetto è al piano di sotto, davanti al camino. E non obbedisce più a nessuno.']
  },
  {
    id: 'bunkerino-grunt-3', classe: 'Tecnico élite', nome: 'Vibio', zona: 'Bunkerino',
    lat: 41.8295, lon: 12.7544, premioSoldi: 3400,
    squadra: [{ id: 82, livello: 60 }, { id: 101, livello: 61 }],
    dialogoIntro: ['Difendo l\'ultimo esperimento del CoTrAL!'],
    dialogoSconfitta: 'Il Bunkerino è perduto.',
    dialogoDopo: ['Il soggetto ci ha già sopraffatti tutti. Ha poteri inimmaginabili.']
  },
  {
    id: 'bunkerino-grunt-4', classe: 'Élite CoTrAL', nome: 'Faustina', zona: 'Bunkerino',
    lat: 41.8305, lon: 12.7555, premioSoldi: 3600,
    squadra: [{ id: 330, livello: 61 }, { id: 359, livello: 61 }, { id: 197, livello: 61 }],
    dialogoIntro: ['L\'élite di CoTrAL non si arrende mai!'],
    dialogoSconfitta: 'L\'élite ha ceduto.',
    dialogoDopo: ['Scappa. Davanti a quel camino c\'è qualcosa che non ho parole per descrivere.']
  },
  {
    id: 'bunkerino-boss', classe: 'Direttore Scientifico', nome: 'Lucio', zona: 'Bunkerino',
    lat: 41.8308, lon: 12.7552, premioSoldi: 5000,
    squadra: [{ id: 65, livello: 69 }, { id: 199, livello: 69 }, { id: 103, livello: 69 }, { id: 229, livello: 71 }],
    dialogoIntro: [
      'Sono il Direttore Lucio. Vent\'anni di vita al Progetto 150.',
      'Da DNA di Mew abbiamo creato la vita perfetta. Un Pokémon senza eguali.',
      'Il soggetto non risponde più agli ordini. Ci ha già sopraffatti. Eppure tu sei qui…',
      'Forse sei abbastanza forte da fermarlo. Ma prima devi passare da me!'
    ],
    dialogoSconfitta: 'Hai vinto. Il Progetto è fallito. Forse era giusto così.',
    dialogoDopo: [
      'Dietro quel camino c\'è Mewtwo. Nato da DNA di Mew, clonato in segreto.',
      'Ha già superato ogni nostro limite. Ci ha cacciati. Comanda il Bunkerino.',
      'È potentissimo. E arrabbiato. Forse solo un vero Campione può fermarlo.',
    ],
    flagVittoria: 'bunkerinoDebellato',
  },
];

/* Nota: qui sotto vengono aggiunti i gregari di palestra (dal gauntlet),
   non elencati in ALLENATORI perché non compaiono come marker sulla mappa. */

/* ----------------------------------------------------------
   MUSEO DELLE NAVI ROMANE DI NEMI (evento F10 — Team GdF)
   Marker evento: il GdF ruba le Sfere davanti al giocatore.
   ---------------------------------------------------------- */
const MUSEO_NAVI = {
  id: 'museo-navi-nemi',
  nome: 'Museo delle Navi Romane',
  luogo: 'Via Diana 13-15, Nemi',
  lat: 41.7196, lon: 12.7018,
  raggioInterazione: 150,
};

/* ----------------------------------------------------------
   LUOGHI LEGGENDARI (F11)
   ---------------------------------------------------------- */

// Funivia di Rocca di Papa — gate narrativo verso il Sentiero Innevato (Articuno)
const FUNIVIA_ROCCA = {
  id: 'funivia-rocca',
  nome: 'Funivia di Rocca di Papa',
  luogo: 'Stazione a valle, Via dei Laghi',
  lat: 41.7617, lon: 12.7125,
  raggioInterazione: 120,
  medaglieMin: 5,
};

// Meteorologo NPC a Monte Porzio Catone — annuncia il giorno del temporale (→ Zapdos)
const METEOROLOGO = {
  id: 'meteorologo-ruggero',
  nome: 'Ruggero il meteorologo',
  comune: 'Monte Porzio Catone',
  lat: 41.8162, lon: 12.7148,
  raggioInterazione: 120,
};

// Tre anfratti del Tuscolo — Trio Regi (enigmi in latino)
const ANFRATTI_REGI = [
  {
    id: 'anfratto-regirock',
    nomeAnfratto: 'Antro del Foro',
    legId: 377,
    livello: 49,
    tipoRichiesto: 'ground',
    tipoNome: 'Terra',
    iscrizione: 'TERRA FUNDAMENTUM OMNIUM.',
    lat: 41.7930, lon: 12.7340,
    raggioInterazione: 80,
  },
  {
    id: 'anfratto-registeel',
    nomeAnfratto: 'Antro del Teatro',
    legId: 379,
    livello: 49,
    tipoRichiesto: 'flying',
    tipoNome: 'Volante',
    iscrizione: 'QUI CAELUM TANGIT INTRAT.',
    lat: 41.7950, lon: 12.7395,
    raggioInterazione: 80,
  },
  {
    id: 'anfratto-regice',
    nomeAnfratto: "Antro dell'Anfiteatro",
    legId: 378,
    livello: 49,
    tipoRichiesto: 'dark',
    tipoNome: 'Buio',
    iscrizione: 'UMBRA OMNIA TEGIT.',
    lat: 41.7910, lon: 12.7415,
    raggioInterazione: 80,
  },
];

/* ----------------------------------------------------------
   VILLA ALDOBRANDINI (post-Lega) — Mew (151) dopo sconfitta Mewtwo
   ---------------------------------------------------------- */
const VILLA_ALDOBRANDINI = {
  id: 'villa-aldobrandini',
  nome: 'Villa Aldobrandini',
  luogo: 'Via Cardinale Massaia, Frascati',
  lat: 41.8043, lon: 12.6820,
  raggioInterazione: 100,
};

/* ----------------------------------------------------------
   PRATONI DEL VIVARO — evento Lugia (post-Lega + Braciere di Nemi)
   ---------------------------------------------------------- */
const PRATONI_VIVARO = {
  id: 'pratoni-vivaro-marker',
  nome: 'Pratoni del Vivaro',
  luogo: 'Altopiano del Vivaro, Rocca di Papa',
  lat: 41.7280, lon: 12.7220,
  raggioInterazione: 150,
};

/* ----------------------------------------------------------
   PONTE DI ARICCIA — evento Ho-Oh (Sagra della Porchetta + alba + Piuma)
   ---------------------------------------------------------- */
const PONTE_ARICCIA = {
  id: 'ponte-ariccia',
  nome: 'Ponte di Ariccia',
  luogo: 'Viadotto Monumentale di Ariccia',
  lat: 41.7195, lon: 12.6660,
  raggioInterazione: 150,
};

/* ----------------------------------------------------------
   PARCHEGGIONE DI GROTTAFERRATA — base di lancio Deoxys (F12b)
   ---------------------------------------------------------- */
const PARCHEGGIONE = {
  id: 'parcheggione-grottaferrata',
  nome: 'Parcheggione di Grottaferrata',
  luogo: 'Parcheggio Via Anagnina — "Stazione Spaziale dei Castelli"',
  lat: 41.7900, lon: 12.6620,
  raggioInterazione: 120,
};

/* ----------------------------------------------------------
   BUNKERINO DI COLONNA (F12b) — dungeon CoTrAL post-Lega.
   Una cantina-laboratorio dove il Team CoTrAL ha creato Mewtwo.
   ---------------------------------------------------------- */
const BUNKERINO = {
  id: 'bunkerino-colonna',
  nome: 'Bunkerino di Colonna',
  luogo: 'Cantina sotterranea — base segreta Team CoTrAL',
  lat: 41.8320, lon: 12.7528,
  raggioInterazione: 120,
};

/* ----------------------------------------------------------
   PORCHETTARO DI ARICCIA (F12b) — NPC chain per la Piuma Sacra.
   Dà la Piuma dopo aver sconfitto i 4 agenti CoTrAL ad Ariccia.
   ---------------------------------------------------------- */
const PORCHETTARO = {
  id: 'porchettaro-ariccia',
  nome: 'Adriano il Porchettaro',
  luogo: 'Piazza di Corte, Ariccia',
  lat: 41.7208, lon: 12.6670,
  raggioInterazione: 100,
};

/* ----------------------------------------------------------
   F12 — VIA VITTORIA (gate d'accesso alla Lega)
   ---------------------------------------------------------- */
const VIA_VITTORIA_PORTA = {
  id: 'via-vittoria-porta',
  nome: 'Via Vittoria',
  lat: 41.7970, lon: 12.7470,
  raggioInterazione: 200,
};

/* ----------------------------------------------------------
   F12 — LEGA POKÉMON DI COLONNA
   Quattro Superquattro + Campione (il rivale scelto al laboratorio — non
   esiste nessun "Remo", vedi REGOLA CAMPIONE in CLAUDE.md).
   Sistema a pool: ogni membro ha 10 specie; a ogni sfida si
   estraggono 6 (5 casuali + coreId sempre per ultimo).
   coreId = specie con BST più alta nel pool.
   ---------------------------------------------------------- */
const SUPERQUATTRO = [
  {
    id: 'sq-captain',
    nome: 'Captain',
    classe: 'Superquattro',
    livMin: 70, livMax: 72,
    premioSoldi: 12000,
    // Tipi: Lotta / Roccia / Buio / Terra
    // Pool aggiornato 20 ott 2026 (modifiche dirette di Luca su
    // SQUADRE-SUPERQUATTRO.md): Machamp, Heracross, Golem, Umbreon, Aggron,
    // Houndoom, Absol, Nidoking, Swampert + Tyranitar (asso fisso).
    pool:   [68, 214, 76, 197, 306, 229, 359, 34, 260, 248],
    coreId: 248, // Tyranitar BST 600
    // Moveset fisso per specie (20 ott 2026): tradotto dall'italiano allo
    // slug inglese PokéAPI verificato via API, non a memoria.
    mosse: {
      68:  ['recover', 'cross-chop', 'earthquake', 'dynamic-punch'],      // Machamp
      214: ['counter', 'take-down', 'reversal', 'megahorn'],              // Heracross
      76:  ['rock-blast', 'earthquake', 'dig', 'double-edge'],            // Golem
      197: ['pursuit', 'crunch', 'screech', 'recover'],                  // Umbreon
      306: ['take-down', 'iron-tail', 'protect', 'earthquake'],          // Aggron
      229: ['leaf-blade', 'feint-attack', 'flamethrower', 'crunch'],     // Houndoom
      359: ['double-team', 'slash', 'future-sight', 'swords-dance'],     // Absol
      34:  ['earthquake', 'surf', 'cross-chop', 'thrash'],               // Nidoking
      260: ['surf', 'earthquake', 'bulk-up', 'recover'],                 // Swampert
      248: ['thunderbolt', 'surf', 'crunch', 'earthquake'],              // Tyranitar
    },
    // Umbreon: usa Ripresa appena scende sotto il 40% HP se la conosce
    // (stesso meccanismo dell'Umbreon di Ariccia — richiesta Luca 20 ott 2026).
    prediligeCura: { 197: true },
    dialogoIntro: [
      'Benvenuto nella prima sala della Lega di Colonna.',
      'Mi chiamano Captain. Ho combattuto in cento arene, sui Castelli e fuori.',
      'I miei Pokémon sono roccia, ombra e terra — come queste colline.',
      'Non passerai senza guadagnartelo.'
    ],
    dialogoSconfitta: 'Impressionante. Ma le prossime sale sono ancora più dure.',
  },
  {
    id: 'sq-pres',
    nome: 'Pres',
    classe: 'Superquattro',
    livMin: 71, livMax: 73,
    premioSoldi: 13000,
    // Tipi: Drago / Elettro / Acqua
    // Pool aggiornato 20 ott 2026: Salamence, Altaria, Ampharos, Jolteon,
    // Gyarados, Milotic, Starmie, Kingdra, Flygon + Dragonite (asso fisso).
    pool:   [373, 334, 181, 135, 130, 350, 121, 230, 330, 149],
    coreId: 149, // Dragonite BST 600
    mosse: {
      373: ['dragon-breath', 'flamethrower', 'fly', 'crunch'],           // Salamence
      334: ['dragon-dance', 'extreme-speed', 'fly', 'sky-attack'],       // Altaria
      181: ['cotton-spore', 'thunder-punch', 'light-screen', 'thunder'], // Ampharos
      135: ['pin-missile', 'thunder-wave', 'agility', 'thunder'],        // Jolteon
      130: ['hydro-pump', 'sky-attack', 'dragon-dance', 'crunch'],       // Gyarados
      350: ['ice-beam', 'hydro-pump', 'surf', 'calm-mind'],             // Milotic
      121: ['recover', 'swift', 'psychic', 'confuse-ray'],              // Starmie
      230: ['dragon-breath', 'surf', 'earthquake', 'calm-mind'],         // Kingdra
      330: ['crunch', 'dragon-breath', 'dragon-dance', 'earthquake'],    // Flygon
      149: ['extreme-speed', 'thunderbolt', 'wing-attack', 'outrage'],   // Dragonite
    },
    dialogoIntro: [
      'Seconda sala. Io sono Pres.',
      'Tempeste, maree e draghi — ecco la mia filosofia.',
      'I Castelli sono circondati dall\'acqua e dai fulmini dei temporali estivi.',
      'Vediamo se riesci a resistere alla mia corrente.'
    ],
    dialogoSconfitta: 'Il tuono si è placato. Vai avanti, hai guadagnato il diritto.',
  },
  {
    id: 'sq-dema',
    nome: 'Dema',
    classe: 'Superquattro',
    livMin: 71, livMax: 73,
    premioSoldi: 13000,
    // Tipi: Folletto / Volante / Psico
    // Pool aggiornato 20 ott 2026: Alakazam, Espeon, Gengar, Mr. Mime, Crobat,
    // Aerodactyl, Charizard, Meganium, Typhlosion + Gardevoir (asso fisso).
    pool:   [65, 196, 94, 122, 169, 142, 6, 154, 157, 282],
    coreId: 282, // Gardevoir BST 518
    mosse: {
      65:  ['future-sight', 'calm-mind', 'psychic', 'shadow-ball'],      // Alakazam
      196: ['psybeam', 'shadow-ball', 'psychic', 'morning-sun'],         // Espeon
      94:  ['psychic', 'shadow-ball', 'calm-mind', 'fire-punch'],        // Gengar
      122: ['psychic', 'calm-mind', 'reflect', 'recover'],               // Mr. Mime
      169: ['fly', 'sludge-bomb', 'crunch', 'earthquake'],               // Crobat
      142: ['ancient-power', 'ice-beam', 'fly', 'crunch'],               // Aerodactyl
      6:   ['flamethrower', 'fly', 'crunch', 'calm-mind'],               // Charizard
      154: ['solar-beam', 'recover', 'growth', 'dig'],                  // Meganium
      157: ['fire-fang', 'fire-blast', 'sunny-day', 'brick-break'],      // Typhlosion
      282: ['shadow-ball', 'future-sight', 'psychic', 'recover'],        // Gardevoir
    },
    dialogoIntro: [
      'Terza sala. Sono Dema.',
      'La mente, il vento, l\'incanto — queste sono le mie armi.',
      'Nelle ville dei Castelli ci sono giardini dove la logica non vale.',
      'Lasciati trascinare… o perdi.'
    ],
    dialogoSconfitta: 'La tua mente è più forte della mia magia. Avanti.',
  },
  {
    id: 'sq-marcuois',
    nome: 'Marcuois',
    classe: 'Superquattro',
    livMin: 72, livMax: 74,
    premioSoldi: 14000,
    // Tipi: Acqua / Acciaio / Psico
    // Pool aggiornato 20 ott 2026: Venusaur, Scizor, Lapras, Blastoise,
    // Vaporeon, Exeggutor, Kingdra, Starmie + Metagross (asso fisso).
    // Pool da 8 (non 9): richiesta esplicita di Luca ("non c'è problema,
    // basta che insomma c'è il pool e l'asso fisso").
    pool:   [3, 212, 131, 9, 134, 103, 230, 121, 376],
    coreId: 376, // Metagross BST 600
    mosse: {
      3:   ['leaf-blade', 'iron-tail', 'crunch', 'calm-mind'],           // Venusaur
      212: ['slash', 'swords-dance', 'iron-tail', 'brick-break'],        // Scizor
      131: ['recover', 'surf', 'hydro-pump', 'ice-beam'],               // Lapras
      9:   ['hydro-cannon', 'ice-beam', 'calm-mind', 'surf'],            // Blastoise
      134: ['aurora-beam', 'earthquake', 'dive', 'rain-dance'],          // Vaporeon
      103: ['psychic', 'calm-mind', 'leaf-blade', 'rain-dance'],         // Exeggutor
      230: ['rock-tomb', 'agility', 'hydro-pump', 'dragon-dance'],       // Kingdra
      121: ['recover', 'swift', 'rapid-spin', 'confuse-ray'],           // Starmie
      376: ['recover', 'psychic', 'calm-mind', 'meteor-mash'],          // Metagross
    },
    // Metagross: usa Ripresa appena scende sotto il 40% HP (richiesta Luca 20 ott 2026).
    prediligeCura: { 376: true },
    dialogoIntro: [
      'Quarta sala. Marcuois.',
      'Acciaio forgiato nell\'acqua, mente fredda come un\'incudine.',
      'Ho aspettato ogni allenatore che è arrivato qui. Pochi hanno passato questa porta.',
      'Sei il prossimo a provarci. Non il prossimo a riuscirci — almeno non ancora.'
    ],
    dialogoSconfitta: 'Acciaio spezzato. Non credevo fosse possibile. Vai dal Campione.',
  },
];

// Starter base → forma finale (per costruire il team di Remo)
const STARTER_FINALE = {
  1: 3,    // Bulbasaur → Venusaur
  4: 6,    // Charmander → Charizard
  7: 9,    // Squirtle → Blastoise
  152: 154, // Chikorita → Meganium
  155: 157, // Cyndaquil → Typhlosion
  158: 160, // Totodile → Feraligatr
  252: 254, // Treecko → Sceptile
  255: 257, // Torchic → Blaziken
  258: 260, // Mudkip → Swampert
};

const REMO_LEGA = {
  id: 'campione-remo',
  nome: 'Green',   // fallback difensivo: il nome VERO è sempre stato.rivale.nome (dinamico)
  classe: 'Campione',
  livMin: 75, livMax: 77,
  premioSoldi: 20000,
  // Pool aggiornato 20 ott 2026 (modifiche dirette di Luca): Pidgeot,
  // Alakazam, Snorlax, Ampharos, Gengar, Salamence, Dragonite, Lapras — 8
  // specie (il coreId è lo starter finale del rivale scelto, calcolato in
  // app.js, non fa parte di questo pool).
  pool: [18, 65, 143, 181, 94, 373, 149, 131],
  // Pidgeot, Alakazam, Snorlax, Ampharos, Gengar, Salamence, Dragonite, Lapras
  mosse: {
    18:  ['drill-peck', 'feather-dance', 'agility', 'fly'],              // Pidgeot
    65:  ['future-sight', 'calm-mind', 'psychic', 'shadow-ball'],        // Alakazam
    143: ['rest', 'earthquake', 'bulk-up', 'hyper-beam'],               // Snorlax
    181: ['earthquake', 'thunder-punch', 'light-screen', 'thunder'],     // Ampharos
    94:  ['psychic', 'shadow-ball', 'calm-mind', 'fire-punch'],          // Gengar
    373: ['dragon-breath', 'scary-face', 'fly', 'crunch'],              // Salamence
    149: ['agility', 'safeguard', 'wing-attack', 'outrage'],            // Dragonite
    131: ['recover', 'ice-beam', 'perish-song', 'surf'],                // Lapras
    // Asso dinamico (starter finale del rivale scelto): mosse per tipo,
    // chiavi = tutte le possibili forme finali in STARTER_FINALE qui sotto.
    3:   ['leaf-blade', 'sludge-bomb', 'growth', 'earthquake'],          // Venusaur (erba)
    6:   ['flamethrower', 'earthquake', 'growth', 'crunch'],            // Charizard (fuoco)
    9:   ['surf', 'ice-beam', 'calm-mind', 'rain-dance'],               // Blastoise (acqua)
    154: ['leaf-blade', 'sludge-bomb', 'growth', 'earthquake'],          // Meganium (erba)
    157: ['flamethrower', 'earthquake', 'growth', 'crunch'],            // Typhlosion (fuoco)
    160: ['surf', 'ice-beam', 'calm-mind', 'rain-dance'],               // Feraligatr (acqua)
    254: ['leaf-blade', 'sludge-bomb', 'growth', 'earthquake'],          // Sceptile (erba)
    257: ['flamethrower', 'earthquake', 'growth', 'crunch'],            // Blaziken (fuoco)
    260: ['surf', 'ice-beam', 'calm-mind', 'rain-dance'],               // Swampert (acqua)
  },
  dialogoIntro: [
    'Eccoti finalmente.',
    'Ho aspettato qui, al trono dei Campioni, dal giorno che ti ho sfidato nel laboratorio.',
    'Ho allenato ogni singolo Pokémon pensando a te. E il mio starter… vedi anche tu com\'è diventato.',
    'Questa è la nostra sfida finale. Non ci sono scuse, non ci sono rivincite.',
    'Mostrami tutto quello che hai imparato da Borgata Tuscolana a qui.'
  ],
  dialogoSconfitta: [
    '…Ho perso.',
    'Non sul serio. Non era possibile.',
    '…',
    'Ok. Hai vinto TU. Sei il nuovo Campione dei Castelli Romani.',
    'Porterò questa sconfitta con me per un bel po\'.',
    '(Il Campione distoglie lo sguardo per un momento, poi ti stringe la mano)',
    'Complimenti, campione. Sul serio.'
  ],
};

/* ----------------------------------------------------------
   COLORI E NOMI ITALIANI DEI TIPI POKÉMON
   Usati nella schermata di incontro e in battaglia (F5).
   ---------------------------------------------------------- */
const TIPO_COLORI = {
  normal:   '#A8A878',
  fire:     '#F08030',
  water:    '#6890F0',
  electric: '#F8D030',
  grass:    '#78C850',
  ice:      '#98D8D8',
  fighting: '#C03028',
  poison:   '#A040A0',
  ground:   '#E0C068',
  flying:   '#A890F0',
  psychic:  '#F85888',
  bug:      '#A8B820',
  rock:     '#B8A038',
  ghost:    '#705898',
  dragon:   '#7038F8',
  dark:     '#705848',
  steel:    '#B8B8D0',
  fairy:    '#EE99AC',
};

const TIPO_NOMI = {
  normal:   'Normale',
  fire:     'Fuoco',
  water:    'Acqua',
  electric: 'Elettro',
  grass:    'Erba',
  ice:      'Ghiaccio',
  fighting: 'Lotta',
  poison:   'Veleno',
  ground:   'Terra',
  flying:   'Volante',
  psychic:  'Psico',
  bug:      'Coleottero',
  rock:     'Roccia',
  ghost:    'Spettro',
  dragon:   'Drago',
  dark:     'Buio',
  steel:    'Acciaio',
  fairy:    'Folletto',
};

// Icone emoji per ogni tipo di terreno (usate nella HUD)
const TERRENO_ICONE = {
  grotta:   '🌋',
  acqua:    '🌊',
  montagna: '⛰️',
  bosco:    '🌲',
  vigne:    '🍇',
  prato:    '🌿',
  urbano:   '🏘️',
  campagna: '🌾',
  neve:     '❄️',
  interno:  '🏭',
};

/* ----------------------------------------------------------
   TABELLA EFFICACIA TIPI (usata in battaglia, F5)
   Lettura: TABELLA_TIPI[tipoMossa][tipoDifensore] = moltiplicatore.
   Se la coppia non è elencata, il moltiplicatore è 1 (danno normale).
   0 = nessun effetto · 0.5 = poco efficace · 2 = superefficace
   ---------------------------------------------------------- */
const TABELLA_TIPI = {
  normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

/* ----------------------------------------------------------
   OGGETTI DELLO ZAINO
   categoria:  'ball'  → cattura (bonus = moltiplicatore)
               'cura'  → recupera HP (cura = HP curati)
               'revive'→ risveglia un Pokémon KO (fuori battaglia)
               'repellente' → niente incontri per N passi (campo "passi")
               'test'  → solo modalità test (Caramella Rara)
   prezzo:     costo in Pokéyen al Poké Market (assente = non vendibile).
   NOTA F9.2: lo stato/avvelenamento non esiste ancora nel motore di
   battaglia, quindi gli oggetti "cura stato" (Antidoto, Antiparalisi…)
   citati nella BIBBIA verranno aggiunti quando ci saranno le alterazioni.
   ---------------------------------------------------------- */
// Cartella con le grafiche reali degli oggetti (Essentials FRLG, un PNG per
// oggetto — nome file = codice inglese maiuscolo, es. POKEBALL.png). Quando
// un oggetto ha "img" usiamo questo file al posto dell'emoji in "icona" (che
// resta come fallback testuale, es. nei toast semplici).
const CARTELLA_ICONE_OGGETTI = 'sprites/Tiles per claude/';

const OGGETTI = {
  // ---- Ball: nei giochi originali ne esistono molte, non solo 3 ----
  pokeball:  { nome: 'Poké Ball',  categoria: 'ball', bonus: 1.0, prezzo: 200,  icona: '🔴', img: 'POKEBALL.png',
               descrizione: 'Cattura i Pokémon selvatici. Funziona meglio se il bersaglio è indebolito.' },
  superball: { nome: 'Superball', categoria: 'ball', bonus: 1.5, prezzo: 600,  icona: '🔵', img: 'GREATBALL.png',
               descrizione: 'Ball di qualità superiore: cattura più facilmente della Poké Ball.' },
  ultraball: { nome: 'Ultra Ball', categoria: 'ball', bonus: 2.0, prezzo: 1200, icona: '🟡', img: 'ULTRABALL.png',
               descrizione: 'Alta probabilità di cattura.' },
  // Prezzo 150000 (prima 0/"non in vendita"): da richiesta di Luca, 6 ott
  // 2026 — unica eccezione, vendute solo da Cenciarels dopo la 5ª missione.
  masterball: { nome: 'Master Ball', categoria: 'ball', bonus: 255, prezzo: 150000, icona: '🟣', img: 'MASTERBALL.png',
               descrizione: 'Cattura qualsiasi Pokémon selvatico senza fallire mai. In vendita solo da Cenciarels, al Museo di Nemi.' },
  premierball: { nome: 'Premier Ball', categoria: 'ball', bonus: 1.0, prezzo: 200, icona: '⚪', img: 'PREMIERBALL.png',
               descrizione: 'Stessa efficacia della Poké Ball, ma bianca e rossa: un ricordo per l\'allenatore.' },
  repeatball: { nome: 'Repeat Ball', categoria: 'ball', bonus: 3.5, prezzo: 1000, icona: '🔴', img: 'REPEATBALL.png',
               descrizione: 'Molto più efficace contro una specie già catturata in precedenza.' },
  netball: { nome: 'Net Ball', categoria: 'ball', bonus: 3.0, prezzo: 1000, icona: '🔵', img: 'NETBALL.png',
               descrizione: 'Molto più efficace contro Pokémon di tipo Acqua o Coleottero.' },
  diveball: { nome: 'Dive Ball', categoria: 'ball', bonus: 3.5, prezzo: 1000, icona: '🔵', img: 'DIVEBALL.png',
               descrizione: 'Molto più efficace contro un Pokémon incontrato mentre si pesca o si è sott\'acqua.' },
  nestball: { nome: 'Nest Ball', categoria: 'ball', bonus: 2.0, prezzo: 1000, icona: '🟢', img: 'NESTBALL.png',
               descrizione: 'Più efficace quanto più basso è il livello del Pokémon selvatico.' },
  timerball: { nome: 'Timer Ball', categoria: 'ball', bonus: 2.5, prezzo: 1000, icona: '⚫', img: 'TIMERBALL.png',
               descrizione: 'Più efficace quanti più turni passano in battaglia.' },
  luxuryball: { nome: 'Luxury Ball', categoria: 'ball', bonus: 1.0, prezzo: 3000, icona: '⚫', img: 'LUXURYBALL.png',
               descrizione: 'Non cattura meglio, ma il Pokémon catturato si affeziona più in fretta.' },
  duskball: { nome: 'Dusk Ball', categoria: 'ball', bonus: 3.5, prezzo: 1000, icona: '⚫', img: 'DUSKBALL.png',
               descrizione: 'Molto più efficace di notte o nelle grotte.' },
  healball: { nome: 'Heal Ball', categoria: 'ball', bonus: 1.0, prezzo: 300, icona: '🩷', img: 'HEALBALL.png',
               descrizione: 'Stessa efficacia della Poké Ball: il Pokémon catturato entra in squadra con HP e PP già al massimo.' },
  safariball: { nome: 'Safari Ball', categoria: 'ball', bonus: 1.5, prezzo: 0, icona: '🟢', img: 'SAFARIBALL.png',
               descrizione: 'La Ball usata solo dentro la Zona Safari.' },

  pozione:      { nome: 'Pozione',      categoria: 'cura', cura: 20,  prezzo: 300,  icona: '🧪', img: 'POTION.png',
               descrizione: 'Fa recuperare 20 HP a un Pokémon della squadra.' },
  superpozione: { nome: 'Superpozione', categoria: 'cura', cura: 50,  prezzo: 700,  icona: '🥤', img: 'SUPERPOTION.png',
               descrizione: 'Fa recuperare 50 HP a un Pokémon della squadra.' },
  iperpozione:  { nome: 'Iperpozione',  categoria: 'cura', cura: 200, prezzo: 1500, icona: '🧴', img: 'HYPERPOTION.png',
               descrizione: 'Fa recuperare 200 HP a un Pokémon della squadra.' },
  maxpozione:  { nome: 'Pozione Massima', categoria: 'cura', cura: 9999, prezzo: 2500, icona: '🧴', img: 'MAXPOTION.png',
               descrizione: 'Fa recuperare tutti gli HP a un Pokémon della squadra.' },
  curatotale:  { nome: 'Cura Totale', categoria: 'curatotale', prezzo: 3000, icona: '✨', img: 'FULLRESTORE.png',
               descrizione: 'Fa recuperare tutti gli HP e guarisce da qualsiasi stato alterato, in un colpo solo.' },
  revitalizzante: { nome: 'Revitalizzante', categoria: 'revive', prezzo: 1500, icona: '💊', img: 'REVIVE.png',
               descrizione: 'Risveglia un Pokémon esausto (KO) con metà degli HP. Si usa dal menu Zaino.' },
  revitalizzantemax: { nome: 'Revitalizzante Max', categoria: 'revive', max: true, prezzo: 4000, icona: '💊', img: 'MAXREVIVE.png',
               descrizione: 'Risveglia un Pokémon esausto (KO) con tutti gli HP.' },

  // ── Erbe medicinali (categoria esistente, effetto meccanico vero — a
  // differenza di vitamine/fossili): venduta dall'Erborista di Colonna,
  // sess. 14 set 2026. Stessi 4 oggetti dell'anziana erborista di Fuchsia/
  // Celadon in FireRed/LeafGreen (Essentials FRLG/PBS/items.txt).
  polvere_energetica: { nome: 'Polvere Energetica', categoria: 'cura', cura: 60, prezzo: 500, icona: '🌿', img: 'ENERGYPOWDER.png',
               descrizione: 'Una polvere medicinale molto amara. Fa recuperare 60 HP a un Pokémon della squadra.' },
  radice_energetica: { nome: 'Radice Energetica', categoria: 'cura', cura: 120, prezzo: 1200, icona: '🌱', img: 'ENERGYROOT.png',
               descrizione: 'Una radice medicinale estremamente amara. Fa recuperare 120 HP a un Pokémon della squadra.' },
  polvere_curativa: { nome: 'Polvere Curativa', categoria: 'curastato', stato: null, prezzo: 300, icona: '🍃', img: 'HEALPOWDER.png',
               descrizione: 'Una polvere medicinale molto amara. Cura qualsiasi stato alterato di un Pokémon.' },
  erba_rediviva: { nome: 'Erba Rediviva', categoria: 'revive', max: true, prezzo: 2800, icona: '🌾', img: 'REVIVALHERB.png',
               descrizione: 'Un\'erba medicinale molto amara. Risveglia un Pokémon esausto (KO) con tutti gli HP.' },
  etere: { nome: 'Etere', categoria: 'pp', prezzo: 1200, icona: '🔵', img: 'ETHER.png',
               descrizione: 'Restituisce i PP a tutte le mosse di un Pokémon della squadra.' },
  elisir: { nome: 'Elisir', categoria: 'pp', max: true, prezzo: 3000, icona: '🟡', img: 'ELIXIR.png',
               descrizione: 'Restituisce tutti i PP a tutte le mosse di un Pokémon della squadra.' },
  superrepellente: { nome: 'Super Repellente', categoria: 'repellente', passi: 200, prezzo: 700, icona: '🚷', img: 'SUPERREPEL.png',
               descrizione: 'Tiene lontani i Pokémon selvatici deboli per 200 passi.' },
  massimorepellente: { nome: 'Massimo Repellente', categoria: 'repellente', passi: 400, prezzo: 900, icona: '🚷', img: 'MAXREPEL.png',
               descrizione: 'Tiene lontani i Pokémon selvatici deboli per 400 passi.' },
  repellente:  { nome: 'Repellente', categoria: 'repellente', passi: 100, prezzo: 400, icona: '🚷', img: 'REPEL.png',
               descrizione: 'Tiene lontani i Pokémon selvatici deboli per 100 passi.' },
  // Fune di Fuga (30 ott 2026, richiesta esplicita di Luca): riporta davanti
  // all'ultimo Centro Pokémon usato (stato.ultimoCentroCura, stesso punto di
  // ritorno della sconfitta in lotta). Monouso. NON usabile nella Palestra di
  // Genzano (8ª) né nell'Osservatorio — controllo in usaFuneDiFuga (app.js).
  fune_di_fuga: { nome: 'Fune di Fuga', categoria: 'fuga', prezzo: 550, icona: '🪢', img: 'ESCAPEROPE.png',
               descrizione: "Ti riporta all'ultimo Centro Pokémon in cui ti sei curato. Si usa una volta sola. Non funziona nella Palestra di Genzano né all'Osservatorio." },
  // Oggetti cura-stato (ora che il motore di battaglia gestisce le alterazioni)
  antidoto:      { nome: 'Antidoto',        categoria: 'curastato', stato: 'veleno',     prezzo: 100,  icona: '🟢', img: 'ANTIDOTE.png',
               descrizione: 'Guarisce un Pokémon avvelenato.' },
  antiparalisi:  { nome: 'Antiparalisi',    categoria: 'curastato', stato: 'paralisi',   prezzo: 200,  icona: '🟡', img: 'PARALYZEHEAL.png',
               descrizione: 'Guarisce un Pokémon paralizzato.' },
  antiscottatura:{ nome: 'Antiscottatura',  categoria: 'curastato', stato: 'scottatura', prezzo: 250,  icona: '🔴', img: 'BURNHEAL.png',
               descrizione: 'Guarisce un Pokémon scottato.' },
  antigelo:      { nome: 'Antigelo',        categoria: 'curastato', stato: 'congelamento', prezzo: 250, icona: '🔵', img: 'ICEHEAL.png',
               descrizione: 'Scongela un Pokémon congelato.' },
  antidototot:   { nome: 'Antidoto totale', categoria: 'curastato', stato: null,         prezzo: 600,  icona: '⭐', img: 'FULLHEAL.png',
               descrizione: 'Cura qualsiasi stato alterato (veleno, paralisi, sonno, scottatura, congelamento).' },
  // Prezzo 15000 aggiunto (6 ott 2026, richiesta di Luca): prima non era
  // mai in vendita, ora la vende solo Cenciarels dopo la 5ª missione.
  rarecandy: { nome: 'Caramella Rara', categoria: 'raracandy', prezzo: 15000, icona: '🍬', img: 'RARECANDY.png',
               descrizione: 'Fa salire di 1 livello un Pokémon della squadra (mai oltre il level cap corrente). In vendita solo da Cenciarels, al Museo di Nemi.' },
  caramellarara: { nome: 'Caramella Rara (test)', categoria: 'test', icona: '🍬',
               descrizione: 'MODALITÀ TEST: +1 livello a un Pokémon (dal menu Squadra, fuori battaglia).' },

  // ── VITAMINE (categoria 'vitamina': alzano un EV, sess. 12 set 2026 —
  // aggiunte su richiesta esplicita di Luca "implementali già di tuo".
  // ATTENZIONE: il sistema EV non esiste ancora nel motore (deciso "ok così,
  // nessuna urgenza" — vedi docs/TODO.md), quindi oggi sono solo oggetti
  // veri, acquistabili/raccoglibili e tenibili nello zaino: usarle non ha
  // ancora un effetto meccanico. Va collegato quando (e se) nascerà un vero
  // sistema EV. ──
  proteina: { nome: 'Proteina', categoria: 'vitamina', prezzo: 10000, icona: '💪', img: 'PROTEIN.png',
               descrizione: 'Bevanda nutriente per Pokémon. Aumenta l\'Attacco base di un singolo Pokémon.' },
  ferro:    { nome: 'Ferro',    categoria: 'vitamina', prezzo: 10000, icona: '🛡️', img: 'IRON.png',
               descrizione: 'Bevanda nutriente per Pokémon. Aumenta la Difesa base di un singolo Pokémon.' },
  calcio:   { nome: 'Calcio',   categoria: 'vitamina', prezzo: 10000, icona: '🧠', img: 'CALCIUM.png',
               descrizione: 'Bevanda nutriente per Pokémon. Aumenta l\'Attacco Speciale base di un singolo Pokémon.' },
  zinco:    { nome: 'Zinco',    categoria: 'vitamina', prezzo: 10000, icona: '🔷', img: 'ZINC.png',
               descrizione: 'Bevanda nutriente per Pokémon. Aumenta la Difesa Speciale base di un singolo Pokémon.' },
  carburante: { nome: 'Carburante', categoria: 'vitamina', prezzo: 10000, icona: '💨', img: 'CARBOS.png',
               descrizione: 'Bevanda nutriente per Pokémon. Aumenta la Velocità base di un singolo Pokémon.' },
  proteine_hp: { nome: 'Proteine PS', categoria: 'vitamina', prezzo: 10000, icona: '❤️', img: 'HPUP.png',
               descrizione: 'Bevanda nutriente per Pokémon. Aumenta i PS base di un singolo Pokémon.' },

  // ── FOSSILI (categoria 'fossile': si rianimano in un laboratorio dedicato,
  // sess. 12 set 2026 — aggiunti su richiesta esplicita di Luca. Il luogo
  // vero e proprio ("mettici un warp a Genzano per un luogo dove rianimare i
  // fossili") non esiste ancora come mappa: per ora sono solo oggetti veri,
  // raccoglibili e tenibili nello zaino, la rianimazione vera va collegata
  // quando quel luogo esisterà. ──
  fossile_elice: { nome: 'Fossile Elice', categoria: 'fossile', prezzo: 7000, icona: '🐚', img: 'HELIXFOSSIL.png',
               descrizione: 'Fossile di un antico Pokémon marino. Sembra parte di una conchiglia a spirale.' },
  fossile_cupola: { nome: 'Fossile Cupola', categoria: 'fossile', prezzo: 7000, icona: '🐚', img: 'DOMEFOSSIL.png',
               descrizione: 'Fossile di un antico Pokémon marino. Sembra parte di un guscio a cupola.' },
  ambra_antica: { nome: 'Ambra Antica', categoria: 'fossile', prezzo: 1000, icona: '🟠', img: 'OLDAMBER.png',
               descrizione: 'Un pezzo d\'ambra che contiene i geni di un antico Pokémon. Trasparente con riflessi rossastri.' },
  fossile_radice: { nome: 'Fossile Radice', categoria: 'fossile', prezzo: 7000, icona: '🌿', img: 'ROOTFOSSIL.png',
               descrizione: 'Fossile di un antico Pokémon marino. Sembra parte di una radice di pianta.' },
  fossile_artiglio: { nome: 'Fossile Artiglio', categoria: 'fossile', prezzo: 7000, icona: '🦴', img: 'CLAWFOSSIL.png',
               descrizione: 'Fossile di un antico Pokémon marino. Sembra parte di un artiglio.' },

  // ── PIETRE EVOLUTIVE (categoria 'pietra': si usano su un Pokémon per evolverlo) ──
  // Prezzi alzati su richiesta di Luca (5 ott 2026): la meno costosa parte da 8000.
  pietra_fuoco:  { nome: 'Pietra Fuoco',  categoria: 'pietra', prezzo: 8000, icona: '🔥',
               descrizione: 'Fa evolvere alcuni Pokémon (Vulpix, Growlithe, Eevee→Flareon).' },
  pietra_acqua:  { nome: 'Pietra Acqua',  categoria: 'pietra', prezzo: 8000, icona: '💧',
               descrizione: 'Fa evolvere alcuni Pokémon (Poliwhirl, Shellder, Staryu, Eevee→Vaporeon, Lombre).' },
  pietra_tuono:  { nome: 'Pietra Tuono',  categoria: 'pietra', prezzo: 8000, icona: '⚡',
               descrizione: 'Fa evolvere Pikachu ed Eevee→Jolteon.' },
  pietra_foglia: { nome: 'Pietra Foglia', categoria: 'pietra', prezzo: 8000, icona: '🍃',
               descrizione: 'Fa evolvere Gloom→Vileplume, Weepinbell, Exeggcute, Nuzleaf.' },
  pietra_luna:   { nome: 'Pietra Luna',   categoria: 'pietra', prezzo: 9000, icona: '🌙',
               descrizione: 'Fa evolvere Nidorina/o, Clefairy, Jigglypuff, Skitty.' },
  pietra_sole:   { nome: 'Pietra Sole',   categoria: 'pietra', prezzo: 9500, icona: '☀️',
               descrizione: 'Fa evolvere Gloom→Bellossom e Sunkern→Sunflora.' },
  // Pietra Amicizia RIMOSSA (richiesta esplicita di Luca, 21 ott 2026): la
  // Caramella Felicità qui sotto la sostituisce. Caramella portata dal 10%
  // al 20% di felicità (felicitaParziale: 51 = 255×0.20) — venduta al
  // negozio di pietre di Ariccia (mk-ariccia-speciale).
  caramella_felicita: { nome: 'Caramella Felicità', categoria: 'felicita', felicitaParziale: 51, prezzo: 15000, icona: '🍬',
               descrizione: 'Aumenta la felicità del Pokémon del 20%. Ripetibile fino al massimo.' },

  // ── OGGETTI DA TENERE PER EVOLUZIONE DA SCAMBIO (categoria 'held': il
  // Pokémon deve TENERLI — Zaino→Oggetti — prima di poter evolvere tramite
  // il Mercante degli Scambi O la Pietra Scambio, esattamente come nei
  // giochi originali. Convertiti da 'evo' a 'held' il 5 ott 2026 su
  // richiesta esplicita di Luca — prima si consegnavano direttamente dallo
  // zaino, ora vanno equipaggiati al Pokémon.) ──
  rivestimetallo:    { nome: 'Rivestimetallo',    categoria: 'held', prezzo: 3000, icona: '🛡️',
               descrizione: 'Da tenere per evolvere con uno scambio: Onix→Steelix, Scyther→Scizor.' },
  patroclo:          { nome: 'Patroclo',          categoria: 'held', prezzo: 3000, icona: '👑',
               descrizione: 'Da tenere per evolvere con uno scambio: Poliwhirl→Politoed, Slowpoke→Slowking.' },
  squamadragone:     { nome: 'Squamadragone',     categoria: 'held', prezzo: 3000, icona: '🐉',
               descrizione: 'Da tenere per evolvere con uno scambio: Seadra→Kingdra.' },
  dente_oscuro:      { nome: 'Dente Oscuro',      categoria: 'held', prezzo: 3000, icona: '🦷',
               descrizione: 'Da tenere per evolvere con uno scambio: Clamperl→Huntail.' },
  conchigliamutante: { nome: 'Conchigliamutante', categoria: 'held', prezzo: 3500, icona: '🐚',
               descrizione: 'Da tenere per evolvere con uno scambio: Clamperl→Gorebyss.' },
  upgrade:           { nome: 'Upgrade',           categoria: 'held', prezzo: 3500, icona: '💾',
               descrizione: 'Da tenere per evolvere con uno scambio: Porygon→Porygon2.' },

  // ── PIETRA SCAMBIO (categoria 'scambio', richiesta esplicita di Luca, 5
  // ott 2026): sostituisce il bisogno di un vero scambio con un altro
  // giocatore. Per Kadabra/Machoke/Graveler/Haunter basta usarla. Per
  // Steelix/Scizor/Kingdra/Politoed/Slowking/Huntail/Gorebyss/Porygon2 il
  // Pokémon deve PRIMA tenere l'oggetto giusto (vedi sopra), POI si usa la
  // pietra — vedi usaOggettoSu() in app.js, categoria 'scambio'. ──
  pietra_scambio: { nome: 'Pietra Scambio', categoria: 'scambio', prezzo: 10000, icona: '🔄',
               descrizione: 'Fa evolvere un Pokémon che normalmente evolverebbe solo con uno scambio. Se serve anche un oggetto da tenere, il Pokémon deve già tenerlo.' },

  // ── MN (categoria 'mn': insegnano la mossa VERA — Taglio/Surf/ecc. — a
  // differenza del permesso stato.mn.<nome> che sblocca solo l'uso FUORI
  // dalla lotta. A differenza delle MT, NON si consumano mai (si possono
  // usare quante volte si vuole): arrivano nello zaino quando si riceve la
  // MN dal donatore (vedi _interagisciDonatoreTiled in app.js). La mossa
  // insegnata è "protetta": non si può far dimenticare al Pokémon tramite
  // un'altra MT/MN, solo l'Elimina Mosse (Scuola di Albano) può farlo —
  // richiesta esplicita di Luca, 5 ott 2026. ──
  mn_taglio: { nome: 'MN Taglio', categoria: 'mn', mossa: 'cut', prezzo: 0, icona: '🌿',
               descrizione: 'Insegna Taglio (Normale). Riutilizzabile all\'infinito.' },
  mn_surf: { nome: 'MN Surf', categoria: 'mn', mossa: 'surf', prezzo: 0, icona: '🌊',
               descrizione: 'Insegna Surf (Acqua, potenza 90). Riutilizzabile all\'infinito.' },
  mn_volo: { nome: 'MN Volo', categoria: 'mn', mossa: 'fly', prezzo: 0, icona: '🕊️',
               descrizione: 'Insegna Volo (Volante, potenza 90). Riutilizzabile all\'infinito.' },
  mn_forza: { nome: 'MN Forza', categoria: 'mn', mossa: 'strength', prezzo: 0, icona: '💪',
               descrizione: 'Insegna Forza (Normale, potenza 80). Riutilizzabile all\'infinito.' },
  mn_cascata: { nome: 'MN Cascata', categoria: 'mn', mossa: 'waterfall', prezzo: 0, icona: '🌊',
               descrizione: 'Insegna Cascata (Acqua, potenza 80). Riutilizzabile all\'infinito.' },
  mn_spaccaroccia: { nome: 'MN Spaccaroccia', categoria: 'mn', mossa: 'rock-smash', prezzo: 0, icona: '🪨',
               descrizione: 'Insegna Spaccaroccia (Lotta, potenza 40). Riutilizzabile all\'infinito.' },
  // Mancava del tutto (bug trovato 26 ott 2026, segnalato da Luca): il
  // PERMESSO stato.mn.sub lo dà già Genzano da tempo, ma l'OGGETTO MN non
  // esisteva in OGGETTI → _concediOggettoMN non trovava nulla da dare e
  // Castagno non regalava mai niente dopo la Lega. Stesso schema delle altre.
  mn_sub: { nome: 'MN Sub', categoria: 'mn', mossa: 'dive', prezzo: 0, icona: '🤿',
               descrizione: 'Insegna Sub (Acqua, potenza 80). Riutilizzabile all\'infinito.' },

  // ── MT (categoria 'mt': si usano su un Pokémon per insegnargli una mossa,
  //    si consumano all'uso — stile Gen 1-3, non riutilizzabili). Il campo
  //    "mossa" è lo slug PokéAPI usato da PokeAPI.getMossa() per scaricare i
  //    dati completi della mossa al momento dell'uso. ──
  mt01: { nome: 'MT01 — Foglielama', categoria: 'mt', mossa: 'razor-leaf', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Foglielama (Erba, potenza 55, alta percentuale di brutti colpi). Dono di Donnie, Palestra di Frascati.' },
  mt02: { nome: 'MT02 — Psiconda', categoria: 'mt', mossa: 'psybeam', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Psiconda (Psico, potenza 65, può confondere). Dono di Igino, Palestra di Grottaferrata.' },
  mt03: { nome: 'MT03 — Idropulsar', categoria: 'mt', mossa: 'water-pulse', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Idropulsar (Acqua, potenza 60, può confondere). Dono di Matilde, Palestra di Marino.' },
  mt04: { nome: 'MT04 — Fulmine', categoria: 'mt', mossa: 'thunderbolt', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Fulmine (Elettro, potenza 90, può paralizzare). Dono di Biretta, Palestra di Monte Porzio.' },
  mt_semitraglia: { nome: 'MT — Semi Mitraglia', categoria: 'mt', mossa: 'bullet-seed', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Semi Mitraglia (Erba, colpisce 2-5 volte). Si trova lungo il Percorso 2.' },
  mt05: { nome: 'MT05 — Slavina', categoria: 'mt', mossa: 'rock-slide', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Slavina (Roccia, potenza 75, può far tentennare). Dono di Giorgia, Palestra di Albano.' },
  mt06: { nome: 'MT06 — Rissa Campale', categoria: 'mt', mossa: 'brick-break', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Rissa Campale (Lotta, potenza 75, abbatte le barriere). Dono di Baso, Palestra di Rocca di Papa.' },
  mt07: { nome: 'MT07 — Buio Pesto', categoria: 'mt', mossa: 'dark-pulse', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Buio Pesto (Buio, potenza 80, può far tentennare). Dono di Isa, Palestra di Ariccia.' },
  mt08: { nome: 'MT08 — Corpopeso', categoria: 'mt', mossa: 'body-slam', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Corpopeso (Normale, potenza 85, può paralizzare). Dono di Camilla, Palestra di Genzano (nonostante il fuoco, un buon corpo a corpo non guasta mai).' },
  mt_scavare: { nome: 'MT — Scavare', categoria: 'mt', mossa: 'dig', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Scavare (Terra, potenza 80, ti nasconde sottoterra per un turno). Si trova nel Tunnel Roccioso.' },
  mt_tomba_di_roccia: { nome: 'MT — Tomba di Roccia', categoria: 'mt', mossa: 'rock-tomb', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Tomba di Roccia (Roccia, potenza 60, riduce la velocità del bersaglio). Si trova nel Tunnel Roccioso.' },
  mt_gelo_raggio: { nome: 'MT — Gelo Raggio', categoria: 'mt', mossa: 'ice-beam', prezzo: 10000, icona: '💿',
               descrizione: 'Insegna Gelo Raggio (Ghiaccio, potenza 90, può congelare). Si trova a Monte Cavo.' },
  pepita: { nome: 'Pepita', categoria: 'tesoro', prezzo: 5000, icona: '🪙',
               descrizione: 'Una pepita d\'oro. Non serve in battaglia, ma vale un sacco di Pokéyen se venduta.' },
  // ── TESORI da vendere (Gen 1-3, da Essentials FRLG/PBS/items.txt —
  //    vedi docs/OGGETTI-GEN1-3-REFERENCE.md): nessun uso in battaglia,
  //    solo da rivendere al Market. Prezzo dimezzato rispetto all'originale
  //    per restare in linea con l'economia già tarata su 'pepita'. ──
  perla:        { nome: 'Perla',            categoria: 'tesoro', prezzo: 1000,  icona: '⚪',
               descrizione: 'Una piccola perla che scintilla d\'argento. Non serve in battaglia, si vende.' },
  perla_grande: { nome: 'Perla Grande',      categoria: 'tesoro', prezzo: 4000,  icona: '⚪',
               descrizione: 'Una grossa perla che scintilla d\'argento. Non serve in battaglia, si vende.' },
  polvere_stelle: { nome: 'Polvere di Stelle', categoria: 'tesoro', prezzo: 1500, icona: '✨',
               descrizione: 'Sabbia rossa e setosa, bellissima. Non serve in battaglia, si vende.' },
  frammento_stella: { nome: 'Frammento di Biretta', categoria: 'tesoro', prezzo: 6000, icona: '⭐',
               descrizione: 'Una scheggia di gemma rossa scintillante. Non serve in battaglia, si vende.' },
  squama_cuore: { nome: 'Squama Cuore', categoria: 'tesoro', prezzo: 50, icona: '💗',
               descrizione: 'Una scaglia rarissima a forma di cuore, cangiante come un arcobaleno. Non serve in battaglia, si vende.' },

  // ── X ITEM (categoria 'xitem'): usabili SOLO dal menu Zaino in battaglia,
  //    alzano di uno stadio (+1) una statistica del Pokémon in campo per la
  //    durata della battaglia — stesso meccanismo delle mosse di stato tipo
  //    Danza Spada (vedi applicaCambiStat in js/battle.js). Si consumano
  //    all'uso. Mordigheria/Alzo Guardia NON ci sono: richiederebbero un
  //    sistema di colpi critici/protezione dai cali di stat che oggi non
  //    esiste (vedi docs/TODO.md). ──
  xattacco:     { nome: 'X Attacco',        categoria: 'xitem', stat: 'attack',           prezzo: 500, icona: '📈',
               descrizione: 'Alza di uno stadio l\'Attacco del Pokémon in campo, solo per questa battaglia.' },
  xdifesa:      { nome: 'X Difesa',         categoria: 'xitem', stat: 'defense',          prezzo: 550, icona: '📈',
               descrizione: 'Alza di uno stadio la Difesa del Pokémon in campo, solo per questa battaglia.' },
  xspatk:       { nome: 'X Att. Speciale',  categoria: 'xitem', stat: 'special-attack',   prezzo: 550, icona: '📈',
               descrizione: 'Alza di uno stadio l\'Attacco Speciale del Pokémon in campo, solo per questa battaglia.' },
  xspdef:       { nome: 'X Dif. Speciale',  categoria: 'xitem', stat: 'special-defense',  prezzo: 550, icona: '📈',
               descrizione: 'Alza di uno stadio la Difesa Speciale del Pokémon in campo, solo per questa battaglia.' },
  xvelocita:    { nome: 'X Velocità',       categoria: 'xitem', stat: 'speed',            prezzo: 550, icona: '📈',
               descrizione: 'Alza di uno stadio la Velocità del Pokémon in campo, solo per questa battaglia.' },
  xprecisione:  { nome: 'X Precisione',     categoria: 'xitem', stat: 'accuracy',         prezzo: 950, icona: '📈',
               descrizione: 'Alza di uno stadio la Precisione del Pokémon in campo, solo per questa battaglia.' },

  // ── OGGETTI DA TENERE (categoria 'held'): si assegnano a un Pokémon della
  //    squadra dal menu Squadra (uno per Pokémon, si può togliere in ogni
  //    momento) e fanno effetto automaticamente in battaglia. Vedi
  //    js/battle.js per l'implementazione di ogni "effetto".
  //    - boostTipo: +20% potenza alle mosse di quel tipo elementale.
  //    - effetto: meccanica speciale (leftovers/quickclaw/focussash/
  //      focusband/brightpowder/amuletcoin), gestita a mano in battle.js. ──
  rimasugli:    { nome: 'Rimasugli', categoria: 'held', effetto: 'leftovers', prezzo: 2000, icona: '🍂',
               descrizione: 'Da tenere. Il portatore recupera 1/16 dei suoi HP massimi a fine di ogni turno.' },
  unghia_veloce:{ nome: 'Unghia Veloce', categoria: 'held', effetto: 'quickclaw', prezzo: 1500, icona: '💅',
               descrizione: 'Da tenere. Una possibilità su 5 di agire per primi, a prescindere dalla Velocità.' },
  cinghia_focus:{ nome: 'Cinghia Focus', categoria: 'held', effetto: 'focussash', prezzo: 1500, icona: '🎗️',
               descrizione: 'Da tenere. Se il portatore ha HP pieni, sopravvive con 1 HP a un colpo che lo metterebbe KO. Si consuma con l\'uso.' },
  benda_focus:  { nome: 'Benda Focus', categoria: 'held', effetto: 'focusband', prezzo: 1500, icona: '🩹',
               descrizione: 'Da tenere. 10% di possibilità di sopravvivere con 1 HP a un colpo che lo metterebbe KO. Non si consuma.' },
  polvere_abbaglio: { nome: 'Polvere Abbaglio', categoria: 'held', effetto: 'brightpowder', prezzo: 1500, icona: '💨',
               descrizione: 'Da tenere. Riduce leggermente la precisione degli attacchi avversari contro il portatore.' },
  amomoneta:    { nome: 'Amomoneta', categoria: 'held', effetto: 'amuletcoin', prezzo: 5000, icona: '🪙',
               descrizione: 'Da tenere. Raddoppia i Pokéyen guadagnati vincendo una battaglia, se il portatore è in campo.' },
  carbonella:      { nome: 'Carbonella',        categoria: 'held', boostTipo: 'fire',     prezzo: 1500, icona: '🔥',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Fuoco del portatore.' },
  acqua_magica:    { nome: 'Acqua Magica',      categoria: 'held', boostTipo: 'water',    prezzo: 1500, icona: '💧',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Acqua del portatore.' },
  magnete:         { nome: 'Magnete',           categoria: 'held', boostTipo: 'electric', prezzo: 1500, icona: '🧲',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Elettro del portatore.' },
  seme_miracolo:   { nome: 'Seme Miracolo',     categoria: 'held', boostTipo: 'grass',    prezzo: 1500, icona: '🌱',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Erba del portatore.' },
  ghiaccio_perenne:{ nome: 'Gelomai',  categoria: 'held', boostTipo: 'ice',      prezzo: 1500, icona: '🧊',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Ghiaccio del portatore. Si trova a Monte Cavo.' },
  cintura_nera:    { nome: 'Cintura Nera',      categoria: 'held', boostTipo: 'fighting', prezzo: 1500, icona: '🥋',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Lotta del portatore.' },
  aculeo_veleno:   { nome: 'Aculeo Veleno',     categoria: 'held', boostTipo: 'poison',   prezzo: 1500, icona: '☠️',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Veleno del portatore.' },
  sabbia_soffice:  { nome: 'Sabbia Soffice',    categoria: 'held', boostTipo: 'ground',   prezzo: 1500, icona: '🏜️',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Terra del portatore.' },
  becco_rigido:    { nome: 'Becco Rigido',      categoria: 'held', boostTipo: 'flying',   prezzo: 1500, icona: '🪶',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Volante del portatore.' },
  cucchiaio_psico: { nome: 'Cucchiaio Psico',   categoria: 'held', boostTipo: 'psychic',  prezzo: 1500, icona: '🥄',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Psico del portatore.' },
  polvere_argento: { nome: 'Polvere d\'Argento',categoria: 'held', boostTipo: 'bug',      prezzo: 1500, icona: '🐛',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Coleottero del portatore.' },
  pietra_dura:     { nome: 'Pietra Dura',       categoria: 'held', boostTipo: 'rock',     prezzo: 1500, icona: '🪨',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Roccia del portatore.' },
  sigillo_ombra:   { nome: 'Sigillo Ombra',     categoria: 'held', boostTipo: 'ghost',    prezzo: 1500, icona: '👻',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Spettro del portatore.' },
  zanna_drago:     { nome: 'Zanna Drago',       categoria: 'held', boostTipo: 'dragon',   prezzo: 1500, icona: '🐉',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Drago del portatore.' },
  lenti_scure:     { nome: 'Lenti Scure',       categoria: 'held', boostTipo: 'dark',     prezzo: 1500, icona: '🕶️',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Buio del portatore.' },
  foulard_seta:    { nome: 'Foulard di Seta',   categoria: 'held', boostTipo: 'normal',   prezzo: 1500, icona: '🧣',
               descrizione: 'Da tenere. Aumenta la potenza delle mosse di tipo Normale del portatore.' },

  // Restata dal rifugio GdF: kept com'è, TM24 è davvero Fulmine nei giochi
  // originali (coincide col Fulmine donato dalla palestra, ma con la
  // numerazione reale — voluto, non un duplicato da correggere).
  mt_24_fulmine: { nome: 'TM24 — Fulmine', categoria: 'mt', mossa: 'thunderbolt', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 90, può paralizzare il bersaglio.' },

  mt_earthquake: { nome: 'TM26 — Terremoto', categoria: 'mt', mossa: 'earthquake', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 100, colpisce tutti i Pokémon vicini eccetto chi sta volando o è sottoterra.' },

  // ---- MT reali (numerazione Smeraldo/Rosso Fuoco, fonte Essentials FRLG/PBS/items.txt) ----
  // Chiavi già coperte da mt_scavare/mt_gelo_raggio/mt_semitraglia/mt03 non ripetute qui.
  mt_focus_punch: { nome: 'TM01 — Braccio Martello', categoria: 'mt', mossa: 'focus-punch', prezzo: 10000, icona: '💿',
               descrizione: 'Un attacco fortissimo (150) che parte per ultimo: se il Pokemon subisce un colpo prima di eseguirlo, fallisce.' },
  mt_dragon_claw: { nome: 'TM02 — Artigli di Drago', categoria: 'mt', mossa: 'dragon-claw', prezzo: 10000, icona: '💿',
               descrizione: 'Attacco Drago di potenza 80, sempre affidabile.' },
  mt_calm_mind: { nome: 'TM04 — Calmezza', categoria: 'mt', mossa: 'calm-mind', prezzo: 10000, icona: '💿',
               descrizione: 'Alza Attacco Speciale e Difesa Speciale di uno stadio. Fuori scala: nessun\'altra mossa fa crescere due statistiche insieme.' },
  mt_roar: { nome: 'TM05 — Ruggito', categoria: 'mt', mossa: 'roar', prezzo: 10000, icona: '💿',
               descrizione: 'Costringe il Pokemon avversario a lasciare il campo.' },
  mt_toxic: { nome: 'TM06 — Tossina', categoria: 'mt', mossa: 'toxic', prezzo: 10000, icona: '💿',
               descrizione: 'Avvelena gravemente il bersaglio: il danno cresce ogni turno.' },
  mt_hail: { nome: 'TM07 — Grandine', categoria: 'mt', mossa: 'hail', prezzo: 10000, icona: '💿',
               descrizione: 'Fa cadere grandine per 5 turni, danneggia chi non è di tipo Ghiaccio.' },
  mt_bulk_up: { nome: 'TM08 — Carica Peso', categoria: 'mt', mossa: 'bulk-up', prezzo: 10000, icona: '💿',
               descrizione: 'Alza Attacco e Difesa di uno stadio.' },
  mt_hidden_power: { nome: 'TM10 — Forza Nascosta', categoria: 'mt', mossa: 'hidden-power', prezzo: 10000, icona: '💿',
               descrizione: 'Il tipo cambia in base al Pokemon che la usa.' },
  mt_sunny_day: { nome: 'TM11 — Giorno di Sole', categoria: 'mt', mossa: 'sunny-day', prezzo: 10000, icona: '💿',
               descrizione: 'Intensifica il sole per 5 turni: potenzia Fuoco, indebolisce Acqua.' },
  mt_taunt: { nome: 'TM12 — Provocazione', categoria: 'mt', mossa: 'taunt', prezzo: 10000, icona: '💿',
               descrizione: 'Il bersaglio può usare solo mosse d\'attacco per un po\'.' },
  mt_blizzard: { nome: 'TM14 — Bora', categoria: 'mt', mossa: 'blizzard', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 110, può congelare. In grandine non fallisce mai.' },
  mt_hyper_beam: { nome: 'TM15 — Iper Raggio', categoria: 'mt', mossa: 'hyper-beam', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 150, ma il turno dopo il Pokemon deve riposare.' },
  mt_light_screen: { nome: 'TM16 — Schermoluce', categoria: 'mt', mossa: 'light-screen', prezzo: 10000, icona: '💿',
               descrizione: 'Riduce per 5 turni il danno delle mosse Speciali subite dalla squadra.' },
  mt_protect: { nome: 'TM17 — Protezione', categoria: 'mt', mossa: 'protect', prezzo: 10000, icona: '💿',
               descrizione: 'Evita completamente l\'attacco avversario in questo turno.' },
  mt_rain_dance: { nome: 'TM18 — Danza della Pioggia', categoria: 'mt', mossa: 'rain-dance', prezzo: 10000, icona: '💿',
               descrizione: 'Fa piovere per 5 turni: potenzia Acqua, indebolisce Fuoco.' },
  mt_giga_drain: { nome: 'TM19 — Giga Prosciuga', categoria: 'mt', mossa: 'giga-drain', prezzo: 10000, icona: '💿',
               descrizione: 'Danno Erba, potenza 75: il Pokemon recupera metà del danno inflitto.' },
  mt_safeguard: { nome: 'TM20 — Salvaguardia', categoria: 'mt', mossa: 'safeguard', prezzo: 10000, icona: '💿',
               descrizione: 'Per 5 turni protegge la squadra da tutte le alterazioni di stato.' },
  mt_frustration: { nome: 'TM21 — Frustrazione', categoria: 'mt', mossa: 'frustration', prezzo: 10000, icona: '💿',
               descrizione: 'Più basso è l\'affetto del Pokemon, più danno fa.' },
  mt_solar_beam: { nome: 'TM22 — Solarraggio', categoria: 'mt', mossa: 'solar-beam', prezzo: 10000, icona: '💿',
               descrizione: 'Carica energia solare un turno, poi colpisce con potenza 120.' },
  mt_iron_tail: { nome: 'TM23 — Coda di Ferro', categoria: 'mt', mossa: 'iron-tail', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 100, può abbassare la Difesa del bersaglio.' },
  mt_thunder: { nome: 'TM25 — Tuono', categoria: 'mt', mossa: 'thunder', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 110, può paralizzare. Non fallisce mai sotto la pioggia.' },
  mt_return: { nome: 'TM27 — Reciprocità', categoria: 'mt', mossa: 'return', prezzo: 10000, icona: '💿',
               descrizione: 'Più alto è l\'affetto del Pokemon, più danno fa.' },
  mt_psychic: { nome: 'TM29 — Psichico', categoria: 'mt', mossa: 'psychic', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 90, può abbassare la Difesa Speciale del bersaglio.' },
  mt_shadow_ball: { nome: 'TM30 — Palla Ombra', categoria: 'mt', mossa: 'shadow-ball', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 80, può abbassare la Difesa Speciale del bersaglio.' },
  mt_double_team: { nome: 'TM32 — Doppia Squadra', categoria: 'mt', mossa: 'double-team', prezzo: 10000, icona: '💿',
               descrizione: 'Alza l\'elusività di uno stadio.' },
  mt_reflect: { nome: 'TM33 — Riflesso', categoria: 'mt', mossa: 'reflect', prezzo: 10000, icona: '💿',
               descrizione: 'Riduce per 5 turni il danno delle mosse Fisiche subite dalla squadra.' },
  mt_shock_wave: { nome: 'TM34 — Onda d\'Urto', categoria: 'mt', mossa: 'shock-wave', prezzo: 10000, icona: '💿',
               descrizione: 'Attacco Elettro che non fallisce mai.' },
  mt_flamethrower: { nome: 'TM35 — Lanciafiamme', categoria: 'mt', mossa: 'flamethrower', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 90, può scottare il bersaglio.' },
  mt_sludge_bomb: { nome: 'TM36 — Bomba Melma', categoria: 'mt', mossa: 'sludge-bomb', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 90, può avvelenare il bersaglio.' },
  mt_sandstorm: { nome: 'TM37 — Sabbia Tempesta', categoria: 'mt', mossa: 'sandstorm', prezzo: 10000, icona: '💿',
               descrizione: 'Fa infuriare una tempesta di sabbia per 5 turni.' },
  mt_fire_blast: { nome: 'TM38 — Fuocobomba', categoria: 'mt', mossa: 'fire-blast', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 110, può scottare.' },
  mt_aerial_ace: { nome: 'TM40 — Asso Aereo', categoria: 'mt', mossa: 'aerial-ace', prezzo: 10000, icona: '💿',
               descrizione: 'Attacco Volante che non fallisce mai.' },
  mt_torment: { nome: 'TM41 — Angheria', categoria: 'mt', mossa: 'torment', prezzo: 10000, icona: '💿',
               descrizione: 'Il bersaglio non può usare due volte di fila la stessa mossa.' },
  mt_facade: { nome: 'TM42 — Facciata', categoria: 'mt', mossa: 'facade', prezzo: 10000, icona: '💿',
               descrizione: 'Raddoppia potenza se il Pokemon è avvelenato, paralizzato o scottato.' },
  mt_secret_power: { nome: 'TM43 — Forza Segreta', categoria: 'mt', mossa: 'secret-power', prezzo: 10000, icona: '💿',
               descrizione: 'L\'effetto aggiuntivo cambia in base al terreno.' },
  mt_rest: { nome: 'TM44 — Riposo', categoria: 'mt', mossa: 'rest', prezzo: 10000, icona: '💿',
               descrizione: 'Il Pokemon dorme due turni ma recupera tutti gli HP e guarisce da ogni stato.' },
  mt_attract: { nome: 'TM45 — Attrazione', categoria: 'mt', mossa: 'attract', prezzo: 10000, icona: '💿',
               descrizione: 'Il bersaglio, se di sesso opposto, potrebbe innamorarsi e non attaccare.' },
  mt_thief: { nome: 'TM46 — Furto', categoria: 'mt', mossa: 'thief', prezzo: 10000, icona: '💿',
               descrizione: 'Danno base e ruba l\'oggetto tenuto dal bersaglio, se il Pokemon non ne tiene già uno.' },
  mt_steel_wing: { nome: 'TM47 — Ala d\'Acciaio', categoria: 'mt', mossa: 'steel-wing', prezzo: 10000, icona: '💿',
               descrizione: 'Può alzare la Difesa dell\'utilizzatore.' },
  mt_skill_swap: { nome: 'TM48 — Cambio Astuzia', categoria: 'mt', mossa: 'skill-swap', prezzo: 10000, icona: '💿',
               descrizione: 'Scambia le abilità di attaccante e bersaglio.' },
  mt_snatch: { nome: 'TM49 — Scippo', categoria: 'mt', mossa: 'snatch', prezzo: 10000, icona: '💿',
               descrizione: 'Ruba l\'effetto della prossima mossa di supporto usata dall\'avversario.' },
  mt_overheat: { nome: 'TM50 — Surriscaldo', categoria: 'mt', mossa: 'overheat', prezzo: 10000, icona: '💿',
               descrizione: 'Potenza 130, ma abbassa di due stadi l\'Attacco Speciale di chi la usa.' },
};

// MT per tutte le mosse del sistema (dati/mt_tutte_mosse.js, generato da
// strumenti/genera_mt_tutte_mosse.py) — aggiunte SOLO se la chiave non esiste
// già qui sopra, così le MT scritte a mano (nome/descrizione in italiano,
// es. mt_semitraglia, mt05, mt_gelo_raggio) restano quelle valide. Non tutte
// verranno piazzate nel mondo, ma esistono già a sistema.
if (typeof MT_TUTTE_LE_MOSSE !== 'undefined') {
  for (const chiave in MT_TUTTE_LE_MOSSE) {
    if (!OGGETTI[chiave]) OGGETTI[chiave] = MT_TUTTE_LE_MOSSE[chiave];
  }
}

/* ----------------------------------------------------------
   POKÉ MARKET — un negozio per comune, vicino al Centro Pokémon.
   La merce cresce lungo il path (base → metà → tardo) come da
   BIBBIA-NARRATIVA.md. Il marker 🛒 sulla mappa apre il market;
   si compra anche dal menu ☰ → 🛒 Market (entro RAGGIO_MARKET m).
   "merce" = elenco di chiavi di OGGETTI in vendita.
   ---------------------------------------------------------- */
const POKE_MARKET = [
  // Borgata Tuscolana (partenza): merce base, per equipaggiarsi subito
  { id: 'mk-borgata', comune: 'Borgata Tuscolana', lat: 41.8418, lon: 12.6150,
    merce: ['pokeball', 'pozione'] },

  // Sess. 1 ott 2026: aggiunte le cure di stato singole + repellente base,
  // su richiesta di Luca (prima mancavano del tutto nelle prime 2 città).
  { id: 'mk-frascati', comune: 'Frascati', lat: 41.8066, lon: 12.6826,
    merce: ['pokeball', 'pozione', 'superpozione', 'antidoto', 'antiparalisi', 'antiscottatura', 'antigelo', 'repellente', 'fune_di_fuga'] },

  { id: 'mk-grottaferrata', comune: 'Grottaferrata', lat: 41.7858, lon: 12.6668,
    merce: ['pokeball', 'superball', 'pozione', 'superpozione', 'antidoto', 'antiparalisi', 'antiscottatura', 'antigelo', 'repellente', 'fune_di_fuga'] },

  { id: 'mk-marino', comune: 'Marino', lat: 41.7700, lon: 12.6653,
    merce: ['pokeball', 'superball', 'pozione', 'superpozione', 'antidoto', 'antiparalisi', 'antiscottatura'] },

  // Venditore speciale del Market di Marino (NPC dedicato, oggetti evo rari)
  { id: 'mk-marino-speciale', comune: 'Marino', lat: 41.7700, lon: 12.6653,
    merce: ['pietra_fuoco', 'pietra_acqua', 'pietra_tuono', 'pietra_foglia', 'pietra_luna', 'pietra_sole', 'patroclo'] },

  { id: 'mk-castel-gandolfo', comune: 'Castel Gandolfo', lat: 41.7476, lon: 12.6500,
    merce: ['pokeball', 'superball', 'pozione', 'superpozione', 'antidoto', 'antiparalisi', 'repellente', 'fune_di_fuga'] },

  // Venditore speciale del Market di Castel Gandolfo (NPC dedicato, oggetti evo rari)
  { id: 'mk-castel-gandolfo-speciale', comune: 'Castel Gandolfo', lat: 41.7476, lon: 12.6500,
    merce: ['rivestimetallo', 'upgrade'] },

  // Market di Nemi (paese sul lago, mappa a parte) + venditore speciale
  { id: 'mk-nemi', comune: 'Nemi', lat: 41.7200, lon: 12.7180,
    merce: ['superball', 'ultraball', 'superpozione', 'iperpozione', 'revitalizzante', 'antidoto', 'antiparalisi', 'repellente', 'fune_di_fuga'] },
  { id: 'mk-nemi-speciale', comune: 'Nemi', lat: 41.7200, lon: 12.7180,
    merce: ['pietra_luna', 'pietra_foglia', 'etere'] },

  { id: 'mk-monte-porzio', comune: 'Monte Porzio Catone', lat: 41.8150, lon: 12.7178,
    merce: ['pokeball', 'superball', 'superpozione', 'iperpozione', 'antidoto', 'antiparalisi', 'antigelo','repellente', 'fune_di_fuga'] },

  // Venditore speciale del Market di Monte Porzio (NPC dedicato, oggetti evo rari)
  { id: 'mk-monte-porzio-speciale', comune: 'Monte Porzio Catone', lat: 41.8150, lon: 12.7178,
    merce: ['pietra_luna', 'pietra_tuono'] },

  { id: 'mk-rocca-di-papa', comune: 'Rocca di Papa', lat: 41.7620, lon: 12.7118,
    merce: ['superball', 'ultraball', 'repeatball', 'netball', 'superpozione', 'iperpozione', 'revitalizzante', 'antidototot',
            'xattacco', 'xdifesa', 'xspatk', 'xspdef', 'xvelocita', 'xprecisione', 'repellente', 'fune_di_fuga'] },

  // Venditore speciale del Market di Rocca di Papa (NPC dedicato, oggetti evo rari)
  { id: 'mk-rocca-di-papa-speciale', comune: 'Rocca di Papa', lat: 41.7620, lon: 12.7118,
    merce: ['pietra_fuoco'] },

  { id: 'mk-albano', comune: 'Albano Laziale', lat: 41.7295, lon: 12.6588,
    merce: ['superball', 'ultraball', 'timerball', 'duskball', 'superpozione', 'iperpozione', 'revitalizzante', 'repellente', 'fune_di_fuga', 'antidototot', 'etere'] },

  // Venditore speciale del Market di Albano (NPC dedicato, oggetti evo rari)
  { id: 'mk-albano-speciale', comune: 'Albano Laziale', lat: 41.7295, lon: 12.6588,
    merce: ['pietra_acqua', 'patroclo'] },

  { id: 'mk-genzano', comune: 'Genzano di Roma', lat: 41.7057, lon: 12.6864,
    merce: ['ultraball', 'luxuryball', 'premierball', 'maxpozione', 'iperpozione', 'revitalizzante', 'massimorepellente', 'antidototot', 'elisir'] },

  // Venditore speciale del Market di Genzano (NPC dedicato, oggetti evo rari)
  { id: 'mk-genzano-speciale', comune: 'Genzano di Roma', lat: 41.7057, lon: 12.6864,
    // 1 gen 2027: Pietra Foglia e Conchigliamutante stavano in un doppione di
    // 'mk-genzano' che il gioco non apriva mai (vale sempre il primo con quell'id).
    merce: ['pietra_luna', 'pietra_foglia', 'patroclo', 'conchigliamutante', 'squamadragone'] },

  { id: 'mk-ariccia', comune: 'Ariccia', lat: 41.7200, lon: 12.6746,
    merce: ['ultraball', 'iperpozione', 'revitalizzante', 'repellente', 'fune_di_fuga', 'antidototot'] },

  // Venditore speciale del Market di Ariccia (NPC dedicato, oggetti evo rari,
  // sessione 6 agosto: era tutto mischiato nel market base, ora split come le
  // altre città da Albano in poi — stesso pattern "doppio NPC").
  { id: 'mk-ariccia-speciale', comune: 'Ariccia', lat: 41.7200, lon: 12.6746,
    // Caramella Felicità aggiunta il 20 ott 2026 (richiesta esplicita di
    // Luca). Pietra Amicizia rimossa il 21 ott 2026 (richiesta esplicita).
    merce: ['pietra_sole', 'dente_oscuro', 'caramella_felicita'] },

  // Bazar oggetti da tenere (NPC dedicato, ultima città del path): tutti gli
  // oggetti 'held' del catalogo (potenziatori di tipo + effetti speciali).
  { id: 'mk-genzano-held', comune: 'Genzano di Roma', lat: 41.7080, lon: 12.6920,
    merce: ['rimasugli', 'unghia_veloce', 'cinghia_focus', 'benda_focus', 'polvere_abbaglio', 'amomoneta',
            'carbonella', 'acqua_magica', 'magnete', 'seme_miracolo', 'ghiaccio_perenne', 'cintura_nera',
            'aculeo_veleno', 'sabbia_soffice', 'becco_rigido', 'cucchiaio_psico', 'polvere_argento',
            'pietra_dura', 'sigillo_ombra', 'zanna_drago', 'lenti_scure', 'foulard_seta'] },

  // Market di Colonna (città finale, post-Lega — sess. 14 set 2026): merce
  // end-game su richiesta esplicita di Luca. Aperto tramite NPC dedicato
  // (apriMarketVenditore('mk-colonna'), non dalla vicinanza GPS — vedi
  // mart_colonna in MAPPE, js/map.js).
  // 22 ott 2026 (richiesta esplicita di Luca, "gli MT li devi mettere
  // TUTTI"): aggiunte qui tutte le 39 MT/TM che esistevano già in OGGETTI
  // (prezzo già impostato, mai aggiunte a NESSUN negozio) — niente rischio
  // di piazzarle a mano sulle mappe Tiled, tutte comprabili in un punto
  // solo. mt03/mt05 avevano prezzo:0 in OGGETTI (probabilmente pensate
  // come trovaglie gratuite, non da vendere) — le ho messe comunque per
  // completezza: dimmi se preferisci dare loro un prezzo vero o toglierle
  // da qui e piazzarle a terra da qualche parte invece.
  // 22 ott 2026 (richiesta esplicita di Luca): aggiunti anche tutti gli
  // oggetti da tenere (categoria 'held', 28 in tutto) e le 3 Ball mai
  // vendute da nessuna parte (Dive/Nest/Heal Ball) — stesso principio
  // delle MT sopra, "negozio unico end-game" invece di cercare un posto a
  // terra per ciascuno.
  // 2 dic 2026 (richiesta esplicita di Luca): le MT sono state spostate da
  // qui al nuovo NPC dedicato "Collezionista di MT" (mk-colonna-mt, qui
  // sotto) — questo market ora vende solo Ball/cure/oggetti da tenere,
  // niente più doppioni fra i due negozi dello stesso edificio.
  { id: 'mk-colonna', comune: 'Colonna', lat: 41.8144, lon: 12.7607,
    merce: ['ultraball', 'massimorepellente', 'elisir', 'maxpozione', 'revitalizzante',
      'diveball', 'nestball', 'healball',
      'rivestimetallo', 'patroclo', 'squamadragone', 'dente_oscuro', 'conchigliamutante',
      'upgrade', 'rimasugli', 'unghia_veloce', 'cinghia_focus', 'benda_focus',
      'polvere_abbaglio', 'amomoneta', 'carbonella', 'acqua_magica', 'magnete',
      'seme_miracolo', 'ghiaccio_perenne', 'cintura_nera', 'aculeo_veleno', 'sabbia_soffice',
      'becco_rigido', 'cucchiaio_psico', 'polvere_argento', 'pietra_dura', 'sigillo_ombra',
      'zanna_drago', 'lenti_scure', 'foulard_seta'] },

  // Collezionista di MT (2 dic 2026, richiesta esplicita di Luca; il 3 dic
  // 2026 l'NPC è stato spostato dal Poké Market di Colonna al Grande
  // Magazzino, 4° piano — mappa celadon_dept_4f.tmj, id 'mercante mt colonna'
  // rimasto invariato per non toccare i dati): un NPC dedicato, SOLO MT — tutte le 56 esistenti nel gioco, prezzo pieno
  // 10.000₽ l'una (vedi OGGETTI sopra, categoria 'mt' — prezzo alzato da
  // 1800/3000/0 a 10000 per tutte in questa stessa sessione). Comprese
  // quelle a prezzo 0 (pensate come premi di palestra): qui si possono
  // comunque comprare, per chi le avesse perse o volesse un secondo esemplare.
  { id: 'mk-colonna-mt', comune: 'Colonna', lat: 41.8144, lon: 12.7607,
    merce: ['mt01', 'mt02', 'mt03', 'mt04', 'mt_semitraglia', 'mt05', 'mt06', 'mt07', 'mt08',
      'mt_scavare', 'mt_tomba_di_roccia', 'mt_gelo_raggio', 'mt_24_fulmine', 'mt_earthquake',
      'mt_focus_punch', 'mt_dragon_claw', 'mt_calm_mind', 'mt_roar', 'mt_toxic', 'mt_hail',
      'mt_bulk_up', 'mt_hidden_power', 'mt_sunny_day', 'mt_taunt', 'mt_blizzard', 'mt_hyper_beam',
      'mt_light_screen', 'mt_protect', 'mt_rain_dance', 'mt_giga_drain', 'mt_safeguard',
      'mt_frustration', 'mt_solar_beam', 'mt_iron_tail', 'mt_thunder', 'mt_return', 'mt_psychic',
      'mt_shadow_ball', 'mt_double_team', 'mt_reflect', 'mt_shock_wave', 'mt_flamethrower',
      'mt_sludge_bomb', 'mt_sandstorm', 'mt_fire_blast', 'mt_aerial_ace', 'mt_torment',
      'mt_facade', 'mt_secret_power', 'mt_rest', 'mt_attract', 'mt_thief', 'mt_steel_wing',
      'mt_skill_swap', 'mt_snatch', 'mt_overheat'] },

  // Market dell'Entrata della Lega Pokémon (ex IndigoPlateau_PokemonCenter_1F
  // di FireRed, 5 ott 2026): ultima tappa di rifornimento prima della sfida
  // finale, stessa logica end-game del market di Colonna.
  { id: 'mk-lega', comune: 'Lega Pokémon', lat: 41.8337, lon: 12.7532,
    merce: ['ultraball', 'massimorepellente', 'elisir', 'maxpozione', 'revitalizzante'] },

  // Cenciarels (Museo di Nemi): sbloccato SOLO dopo la 5ª missione (sfida
  // speciale alla Lega), richiesta di Luca 6 ott 2026 — vedi
  // interagisciCenciarels in js/app.js per il gate vero.
  { id: 'mk-cenciarels', comune: 'Museo di Nemi', lat: 41.7185, lon: 12.7042,
    merce: ['masterball', 'rarecandy'] },

  // Grande Magazzino (ex CeladonCity_DepartmentStore di FireRed, 5 ott
  // 2026): un negozio per piano, merce via via più avanzata salendo.
  { id: 'mk-dept-2f', comune: 'Grande Magazzino', lat: 41.79, lon: 12.69,
    merce: ['superball', 'ultraball', 'superpozione', 'iperpozione', 'antidototot'] },
  { id: 'mk-dept-3f', comune: 'Grande Magazzino', lat: 41.79, lon: 12.69,
    merce: ['iperpozione', 'revitalizzante', 'elisir', 'repellente', 'fune_di_fuga', 'massimorepellente'] },
  // 25 ott 2026 (segnalato da Luca): il commesso del 4° piano dice "MT ed
  // evolutivi" (dati/npc.js) ma la merce aveva solo evolutivi, zero MT —
  // aggiunta una selezione di 12 MT di supporto/stato, utili ma senza
  // ripetere gli attacchi più forti già in vendita da Cenciarels/Colonna.
  { id: 'mk-dept-4f', comune: 'Grande Magazzino', lat: 41.79, lon: 12.69,
    merce: ['pietra_foglia', 'pietra_fuoco', 'pietra_acqua', 'pietra_tuono', 'pietra_luna', 'pietra_sole',
            'rivestimetallo', 'patroclo', 'squamadragone', 'dente_oscuro', 'conchigliamutante', 'upgrade',
            'mt_toxic', 'mt_protect', 'mt_rest', 'mt_double_team', 'mt_sunny_day', 'mt_rain_dance',
            'mt_hidden_power', 'mt_facade', 'mt_secret_power', 'mt_light_screen', 'mt_reflect', 'mt_safeguard'] },
  { id: 'mk-dept-5f', comune: 'Grande Magazzino', lat: 41.79, lon: 12.69,
    merce: ['ultraball', 'maxpozione', 'elisir', 'revitalizzante'] },
  { id: 'mk-dept-5f-rari', comune: 'Grande Magazzino', lat: 41.79, lon: 12.69,
    merce: ['rimasugli', 'amomoneta', 'carbonella', 'magnete', 'pietra_scambio'] },

  // Erborista di Colonna (stesso negozio, secondo NPC — venditore speciale):
  // le 4 erbe medicinali di FireRed/LeafGreen (Essentials FRLG).
  { id: 'mk-colonna-erborista', comune: 'Colonna', lat: 41.8144, lon: 12.7607,
    merce: ['polvere_energetica', 'radice_energetica', 'polvere_curativa', 'erba_rediviva'] },

  // Erboristeria di Lavaridge (estratta da pret/pokeemerald, collegata a
  // Percorso 9, sess. 5 ott 2026): cure a fascia medio-alta (non le pozioni
  // base) + TUTTI i 16 oggetti potenzia-mossa per tipo già esistenti nel
  // gioco (categoria 'held', boostTipo — vedi js/battle.js riga ~581), a
  // prezzo pieno: sono gli oggetti più costosi del gioco dopo le pietre.
  { id: 'mk-herbshop', comune: 'Percorso 9 (erboristeria)', lat: 41.7180, lon: 12.6720,
    merce: ['superpozione', 'iperpozione', 'revitalizzante', 'antidoto', 'antiparalisi', 'antiscottatura', 'antigelo',
            'carbonella', 'acqua_magica', 'magnete', 'seme_miracolo', 'ghiaccio_perenne', 'cintura_nera',
            'aculeo_veleno', 'sabbia_soffice', 'becco_rigido', 'cucchiaio_psico', 'polvere_argento',
            'pietra_dura', 'sigillo_ombra', 'zanna_drago', 'lenti_scure', 'foulard_seta'] },
];

// Level cap iniziale: prima di battere la Palestra 1 (Frascati)
// i Pokémon del giocatore non superano il livello 14.
const LEVEL_CAP_INIZIALE = 16;

/* ----------------------------------------------------------
   OGGETTI CHIAVE — non consumabili, non acquistabili, cambiano la trama.
   Salvati in stato.inventario.chiave[id] = true.
   ---------------------------------------------------------- */
// Missioni del Museo di Cenciarels (definite da Luca, 6 ott 2026). Le
// missioni 1-4 danno in premio la SCELTA di un fossile tra quelli rimasti in
// stato.fossiliDaCenciarels (vedi _cutscenaSceltaOggetto per il pattern di
// scelta riusato in interagisciCenciarels, js/app.js). La missione 5 non dà
// fossili: sblocca l'acquisto di Masterball/Caramelle rare da Cenciarels
// (vedi venditore 'mk-cenciarels'). Ogni missione ha un campo "tipo" che
// interagisciCenciarels usa per sapere come verificarla.
const MISSIONI_CENCIARELS = [
  { id: 'cenciarels_pokedex_60', tipo: 'pokedex', soglia: 60,
    titolo: 'Il Catalogo del Museo',
    descrizione: 'Cattura almeno 60 specie diverse per il Pokédex.' },
  { id: 'cenciarels_pokedex_150', tipo: 'pokedex', soglia: 150,
    titolo: 'Un Catalogo più Completo',
    descrizione: 'Cattura almeno 150 specie diverse per il Pokédex.' },
  { id: 'cenciarels_lega', tipo: 'lega',
    titolo: 'La Sfida della Lega',
    descrizione: 'Sfida e batti la Lega Pokémon di Colonna.' },
  { id: 'cenciarels_leggendari_rari', tipo: 'catturaTre', specie: [386, 150, 384],
    titolo: 'I Tre Enigmi',
    descrizione: 'Cattura Deoxys, Mewtwo e Rayquaza.' },
  // Missione 5: niente fossile, sblocca il market. Verificata tramite il
  // flag nascosto stato.flags.cenciarelsSquadraPulita (impostato in
  // js/map.js quando si batte il Campione della Lega in RE-sfida con una
  // squadra senza leggendari/starter/Draghi — vedi lì per i dettagli).
  { id: 'cenciarels_squadra_pulita', tipo: 'squadraPulita',
    titolo: 'La Sfida Pura',
    descrizione: 'Risfida la Lega usando solo Pokémon non leggendari, non starter e non di tipo Draco.' },
];

const OGGETTI_CHIAVE = {
  // Mappa Regionale (sess. 14 ott 2026, richiesta esplicita di Luca):
  // sempre posseduta fin dall'inizio — apre MappaRegioneScene (js/map.js)
  // con tutte le città/percorsi/dungeon dei Castelli Romani, cursore a
  // frecce, nome del punto d'interesse sotto al cursore.
  'mappa_regione': {
    nome: 'Mappa dei Castelli',
    icona: '🗺️',
    descrizione: 'Città, strade e laghi dei Castelli. Mostra dove sei e il tuo obiettivo. Premi A per aprirla.',
  },
  cannaPesca: {
    nome: 'Canna da Pesca',
    icona: '🎣',
    descrizione: 'Serve per pescare. Mettiti davanti all\'acqua e premi A.',
  },
  bicicletta: {
    nome: 'Bicicletta',
    icona: '🚲',
    descrizione: 'Ti fa andare molto più veloce che a piedi.',
  },
  // Ricompensa per aver battuto la famiglia del ristorante di Via dei Laghi
  // (4 lotte consecutive, sess. 5 ott 2026) — si scambia con la bici vera da
  // uno degli NPC del negozio di bici di Albano (dati/npc.js).
  'buono-bici': {
    nome: 'Buono Bici',
    icona: '🎫',
    descrizione: 'Vinto battendo la famiglia del ristorante di Via dei Laghi. Portalo al negozio di bici di Albano.',
  },
  // Le 3 parti della password del Rifugio GdF di Marino (sess. 22 set 2026):
  // password_1 = Rocca di Papa (lettera CoTrAL), password_2 = Museo delle Navi
  // di Nemi (Poké Ball dopo Michela), password_3 = Abbazia di San Nilo (Ginevra).
  // Gli oggetti sono il "documento" per il giocatore; il gate vero del Rifugio
  // legge ancora i flag baso_tornato/museo_nemi_password/abbazia_password.
  'password_1': {
    nome: 'Password 1',
    icona: '🔐',
    descrizione: 'Prima parte della password del Rifugio GdF di Marino: il messaggio strappato al Team CoTrAL nel rifugio sotto Rocca di Papa.',
  },
  'password_2': {
    nome: 'Password 2',
    icona: '🔐',
    descrizione: 'Seconda parte della password del Rifugio GdF di Marino: trovata al Museo delle Navi di Nemi, dopo aver sconfitto Michela.',
  },
  'password_3': {
    nome: 'Password 3',
    icona: '🔐',
    descrizione: 'Terza e ultima parte della password del Rifugio GdF di Marino: ottenuta dalla luogotenente Ginevra nell\'Abbazia di San Nilo.',
  },
  // Osservatorio CoTrAL (sess. 15 set 2026): bottino del luogotenente al 3F,
  // apre le porte "a scomparsa" sparse sui 3 piani (non quella comandata
  // dall'interruttore della statua al 2F, quella è indipendente).
  'chiave_segreta_cotral': {
    nome: 'Chiave Segreta',
    icona: '🗝️',
    descrizione: 'Una chiave metallica pesante, tolta a un luogotenente del Team CoTrAL. Apre le porte blindate del loro rifugio dentro l\'Osservatorio.',
  },
  'braciere-nemi': {
    nome: 'Braciere di Nemi',
    icona: '🏺',
    descrizione: 'Antico braciere recuperato dai fondali del Lago di Nemi (relitto delle navi di Caligola). Emana un calore arcano ancestrale. Gli esperti dicono che risveglia qualcosa tra cielo e mare.',
  },
  'piuma-sacra': {
    nome: 'Piuma Iridescente',
    icona: '🪶',
    descrizione: 'Una piuma strana trovata sul Ponte di Ariccia, all\'alba. Cambia colore alla luce del sole. Non appartiene a nessun uccello conosciuto.',
  },
  'divisa-astronauta': {
    nome: 'Divisa da Astronauta',
    icona: '👨‍🚀',
    descrizione: 'Uniforme della missione spaziale "Castelli nello Spazio". Ti permette di imbarcarti al Parcheggione di Grottaferrata. Destinazione classificata.',
  },
  'flauto': {
    nome: 'Flauto Pokémon',
    icona: '🎵',
    descrizione: 'Un vecchio flauto di ceramica. La sua melodia sveglia anche il sonno più profondo — utile contro certi Pokémon che bloccano la strada russando.',
  },
  // Grotta del Vulcano (sess. 8 set 2026): donata dallo scienziato liberato
  // dopo la sconfitta del boss GdF. Stesso schema di "flauto": Groudon
  // resta SEMPRE visibile nel nucleo (addormentato:true sul suo marcatore,
  // sveglia_con:'pietra_rubino'), ma senza questa non lo puoi svegliare/
  // sfidare — [A] mostra solo un flavor-text finché non la possiedi.
  'pietra_rubino': {
    nome: 'Pietra Rubino',
    icona: '🔴',
    descrizione: 'Una gemma rossa incandescente al tatto. Sembra placare la furia di ciò che dorme nel nucleo del vulcano.',
  },
  // Rifugio GdF di Marino (sess. 8 set 2026): donata da Giovanni una volta
  // sconfitto lì (primo incontro con lui, prima della Grotta del Vulcano —
  // vedi arco GdF riscritto in docs/STORIA_COMPLETA.md). Sblocca Kyogre nel
  // Lago di Albano con lo stesso schema "addormentato"/"sveglia_con" già
  // usato per Groudon/Pietra Rubino.
  'pietra_zaffiro': {
    nome: 'Pietra Zaffiro',
    icona: '🔵',
    descrizione: 'Una gemma blu fredda al tatto, anche sotto il sole di agosto. Sembra placare la furia di ciò che dorme nelle acque profonde del lago.',
  },
  // Base di lancio di Deoxys (22 ott 2026, post-Lega, richiesta esplicita di
  // Luca): minerale trovato nella Grotta Perduta di Via dei Laghi, da
  // riportare al Capitano per avviare la missione — vedi 'deoxys_capitano_ufficio'
  // in dati/cutscene.js.
  'meteorite': {
    nome: 'Meteorite',
    icona: '☄️',
    descrizione: 'Un minerale dall\'origine innegabilmente non terrestre, trovato nella Grotta Perduta. Il Capitano della base di lancio lo stava aspettando.',
  },
  'tuta_spaziale': {
    nome: 'Tuta Spaziale',
    icona: '👨‍🚀',
    descrizione: 'La tuta data dal Capitano per il lancio: ti permette di affrontare il vuoto fin sopra l\'atmosfera.',
  },
  // Lugia (24 ott 2026, richiesta esplicita di Luca): dato dalla Mamma dopo
  // la Lega, serve al Capotreno Bramanti alla stazione di Ariccia per
  // partire per la scampagnata verso Lugia Ruin Valley.
  'biglietto_scampagnata': {
    nome: 'Biglietto Scampagnata',
    icona: '🎫',
    descrizione: 'Il biglietto che la Mamma ti ha dato per il treno della scampagnata di Ariccia.',
  },
};

/* ----------------------------------------------------------
   OGGETTI MAPPA — Pokéball sparse sulla mappa con dentro oggetti,
   come in ogni gioco Pokémon classico.
   Il giocatore le raccoglie automaticamente avvicinandosi (≤40 m).
   tipo: chiave di OGGETTI · quantita: quante se ne ottengono.
   Se chiave: true, va in stato.inventario.chiave[nomeChiave].
   ---------------------------------------------------------- */
const OGGETTI_MAPPA = [
  // ── Percorso Tuscolana (early, Lv 4-8) ──────────────────
  { id: 'obj-001', lat: 41.8360, lon: 12.6298, tipo: 'pokeball',  quantita: 3 },
  { id: 'obj-002', lat: 41.8305, lon: 12.6340, tipo: 'pozione',   quantita: 2 },
  { id: 'obj-003', lat: 41.8258, lon: 12.6398, tipo: 'antidoto',  quantita: 1 },
  { id: 'obj-004', lat: 41.8210, lon: 12.6455, tipo: 'pokeball',  quantita: 2 },

  // ── Vigne di Frascati ───────────────────────────────────
  { id: 'obj-005', lat: 41.8050, lon: 12.6980, tipo: 'superball', quantita: 1 },
  { id: 'obj-006', lat: 41.8020, lon: 12.6920, tipo: 'pozione',   quantita: 3 },
  { id: 'obj-007', lat: 41.8082, lon: 12.7005, tipo: 'pokeball',  quantita: 3 },

  // ── Via Frascati→Grottaferrata ──────────────────────────
  { id: 'obj-008', lat: 41.7970, lon: 12.6762, tipo: 'pokeball',    quantita: 2 },
  { id: 'obj-009', lat: 41.7940, lon: 12.6752, tipo: 'superpozione', quantita: 1 },
  { id: 'obj-010', lat: 41.7960, lon: 12.6780, tipo: 'antidoto',   quantita: 2 },

  // ── Boschi del Tuscolo (dungeon) ────────────────────────
  { id: 'obj-011', lat: 41.7892, lon: 12.7358, tipo: 'superball',    quantita: 2 },
  { id: 'obj-012', lat: 41.7920, lon: 12.7402, tipo: 'superpozione', quantita: 1 },
  { id: 'obj-013', lat: 41.7958, lon: 12.7452, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-014', lat: 41.7942, lon: 12.7482, tipo: 'superball',    quantita: 1 },
  { id: 'obj-015', lat: 41.7900, lon: 12.7432, tipo: 'antidoto',    quantita: 2 },
  { id: 'obj-016', lat: 41.7872, lon: 12.7392, tipo: 'pokeball',    quantita: 3 },

  // ── Boschetto Segreto (post-Taglio) ─────────────────────
  { id: 'obj-017', lat: 41.7842, lon: 12.6792, tipo: 'superball',    quantita: 2 },
  { id: 'obj-018', lat: 41.7812, lon: 12.6758, tipo: 'superpozione', quantita: 1 },
  { id: 'obj-019', lat: 41.7822, lon: 12.6742, tipo: 'repellente',  quantita: 1 },

  // ── Vigne di Marino ─────────────────────────────────────
  { id: 'obj-020', lat: 41.7552, lon: 12.6682, tipo: 'superball', quantita: 1 },
  { id: 'obj-021', lat: 41.7622, lon: 12.6722, tipo: 'pozione',   quantita: 3 },
  { id: 'obj-022', lat: 41.7582, lon: 12.6752, tipo: 'antidoto',  quantita: 2 },

  // ── Via Marino→Monte Porzio ─────────────────────────────
  { id: 'obj-023', lat: 41.7770, lon: 12.6742, tipo: 'superball',    quantita: 1 },
  { id: 'obj-024', lat: 41.7830, lon: 12.6822, tipo: 'superpozione', quantita: 1 },
  { id: 'obj-025', lat: 41.7912, lon: 12.6922, tipo: 'antiparalisi', quantita: 2 },
  { id: 'obj-026', lat: 41.8002, lon: 12.7012, tipo: 'pokeball',    quantita: 2 },

  // ── Via Monte Porzio→Rocca di Papa ──────────────────────
  { id: 'obj-027', lat: 41.8122, lon: 12.7172, tipo: 'ultraball',  quantita: 1 },
  { id: 'obj-028', lat: 41.8102, lon: 12.7152, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-029', lat: 41.8072, lon: 12.7122, tipo: 'antidototot', quantita: 1 },
  { id: 'obj-030', lat: 41.8088, lon: 12.7142, tipo: 'repellente',  quantita: 1 },

  // ── Grotta del Vulcano (dungeon profondo) ───────────────
  { id: 'obj-031', lat: 41.7492, lon: 12.7142, tipo: 'ultraball',   quantita: 1 },
  { id: 'obj-032', lat: 41.7502, lon: 12.7158, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-033', lat: 41.7482, lon: 12.7128, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-034', lat: 41.7512, lon: 12.7162, tipo: 'superball',   quantita: 2 },
  { id: 'obj-035', lat: 41.7472, lon: 12.7135, tipo: 'antidototot', quantita: 1 },
  { id: 'obj-036', lat: 41.7488, lon: 12.7148, tipo: 'antigelo',    quantita: 2 },
  { id: 'obj-037', lat: 41.7508, lon: 12.7148, tipo: 'ultraball',   quantita: 1 },

  // ── Lago Albano (richiede Surf) ─────────────────────────
  { id: 'obj-038', lat: 41.7462, lon: 12.6522, tipo: 'ultraball',   quantita: 1 },
  { id: 'obj-039', lat: 41.7492, lon: 12.6562, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-040', lat: 41.7512, lon: 12.6532, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-041', lat: 41.7472, lon: 12.6552, tipo: 'superball',   quantita: 2 },

  // ── Lago di Nemi (richiede Surf) — include oggetto chiave ──
  { id: 'obj-042', lat: 41.7152, lon: 12.7122, tipo: 'superball',   quantita: 2 },
  { id: 'obj-043', lat: 41.7182, lon: 12.7142, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-044', lat: 41.7112, lon: 12.7162, tipo: 'ultraball',   quantita: 1 },
  // Braciere di Nemi: oggetto chiave sul fondale del lago (accessibile via Surf)
  { id: 'braciere-nemi', lat: 41.7082, lon: 12.7182, tipo: 'chiave', nomeChiave: 'braciere-nemi' },

  // ── Via Rocca→Albano ────────────────────────────────────
  { id: 'obj-046', lat: 41.7542, lon: 12.7012, tipo: 'superpozione', quantita: 2 },
  { id: 'obj-047', lat: 41.7492, lon: 12.6962, tipo: 'ultraball',   quantita: 1 },
  { id: 'obj-048', lat: 41.7442, lon: 12.6892, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-049', lat: 41.7392, lon: 12.6822, tipo: 'antidototot', quantita: 1 },

  // ── Lab CoTrAL #1 ───────────────────────────────────────
  { id: 'obj-050', lat: 41.7722, lon: 12.6548, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-051', lat: 41.7732, lon: 12.6558, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-052', lat: 41.7712, lon: 12.6540, tipo: 'antidototot', quantita: 1 },

  // ── Campagna Ariccia→Genzano ────────────────────────────
  { id: 'obj-053', lat: 41.7272, lon: 12.6652, tipo: 'ultraball',   quantita: 1 },
  { id: 'obj-054', lat: 41.7242, lon: 12.6682, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-055', lat: 41.7192, lon: 12.6782, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-056', lat: 41.7158, lon: 12.6842, tipo: 'ultraball',   quantita: 1 },
  { id: 'obj-057', lat: 41.7122, lon: 12.6882, tipo: 'repellente',  quantita: 1 },

  // ── Lab CoTrAL #2 ───────────────────────────────────────
  { id: 'obj-058', lat: 41.7362, lon: 12.6512, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-059', lat: 41.7342, lon: 12.6505, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-060', lat: 41.7352, lon: 12.6518, tipo: 'ultraball',   quantita: 1 },

  // ── Monte Cavo ──────────────────────────────────────────
  { id: 'obj-061', lat: 41.7462, lon: 12.7082, tipo: 'ultraball',   quantita: 1 },
  { id: 'obj-062', lat: 41.7512, lon: 12.7098, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-063', lat: 41.7548, lon: 12.7088, tipo: 'revitalizzante', quantita: 1 },

  // ── Sentiero Innevato ────────────────────────────────────
  { id: 'obj-064', lat: 41.7452, lon: 12.7168, tipo: 'ultraball',   quantita: 1 },
  { id: 'obj-065', lat: 41.7468, lon: 12.7178, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-066', lat: 41.7448, lon: 12.7158, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-067', lat: 41.7460, lon: 12.7170, tipo: 'antigelo',    quantita: 2 },

  // ── Via Vittoria ─────────────────────────────────────────
  { id: 'obj-068', lat: 41.7998, lon: 12.7592, tipo: 'ultraball',   quantita: 2 },
  { id: 'obj-069', lat: 41.8012, lon: 12.7612, tipo: 'iperpozione', quantita: 1 },
  { id: 'obj-070', lat: 41.7982, lon: 12.7572, tipo: 'revitalizzante', quantita: 1 },
  { id: 'obj-071', lat: 41.8022, lon: 12.7628, tipo: 'antidototot', quantita: 1 },
  { id: 'obj-072', lat: 41.8008, lon: 12.7602, tipo: 'ultraball',   quantita: 1 },

  // ── Pratoni del Vivaro ───────────────────────────────────
  { id: 'obj-073', lat: 41.7292, lon: 12.7232, tipo: 'ultraball',  quantita: 1 },
  { id: 'obj-074', lat: 41.7272, lon: 12.7212, tipo: 'repellente', quantita: 1 },

  // ── Sparsi nei Castelli (collezionabili bonus) ───────────
  { id: 'obj-075', lat: 41.7082, lon: 12.6902, tipo: 'pokeball',    quantita: 2 },
  { id: 'obj-076', lat: 41.7312, lon: 12.6562, tipo: 'superball',   quantita: 1 },
  { id: 'obj-077', lat: 41.7872, lon: 12.6680, tipo: 'antigelo',    quantita: 2 },
  { id: 'obj-078', lat: 41.7692, lon: 12.6632, tipo: 'antiscottatura', quantita: 2 },
  { id: 'obj-079', lat: 41.8162, lon: 12.7152, tipo: 'repellente',  quantita: 1 },
  { id: 'obj-080', lat: 41.8562, lon: 12.7552, tipo: 'iperpozione', quantita: 1 }, // vicino porta Lega
];
