/* ============================================================
   app.js — Avvio del gioco, stato, salvataggi, HUD, incontri,
   menu di gioco (squadra/zaino/box), Centri Pokémon,
   esporta/importa salvataggio (F6).
   F9.1: sistema del tempo (giorno/notte, "Dormi" al Centro).
   ============================================================ */

// Traduzione stato alterato: OGGETTI[...].stato è in italiano (coerente coi
// testi del negozio/zaino), ma pkm.condizione.tipo (js/battle.js, STATI) è
// in inglese (chiavi PokéAPI). Usata da usaOggettoSu per capire se una cura
// di stato (Antidoto ecc.) si applica davvero al Pokémon di fronte.
const STATO_ITA_A_ENG = {
  veleno: 'poison', paralisi: 'paralysis', scottatura: 'burn',
  congelamento: 'freeze', sonno: 'sleep',
};

const CHIAVE_SALVATAGGIO  = 'pkc_salvataggio';
const PASSI_PER_CHECK     = 15;   // ogni quanti passi si fa il check incontro
const MINUTI_PER_PASSO    = 1;    // minuti di gioco per ogni passo

/* ----------------------------------------------------------
   CIFRATURA DEL SALVATAGGIO (richiesta esplicita di Luca: "altrimenti
   hackerabili"). Prima il salvataggio era JSON in chiaro in localStorage:
   bastava aprire i DevTools per leggerlo e modificarlo al volo (soldi,
   medaglie, oggetti…). Ora è cifrato con AES-GCM (Web Crypto, nativo del
   browser, nessuna libreria esterna).
   ATTENZIONE ai limiti onesti di questo approccio: è un gioco che gira
   SOLO nel browser del giocatore — il codice sorgente (quindi anche la
   chiave qui sotto) è comunque leggibile da chiunque apra i DevTools e
   guardi questo file. Non è una vera segretezza crittografica (impossibile
   lato client puro, senza un server), ma impedisce la modifica CASUALE e
   veloce del salvataggio (copia-incolla di un valore in localStorage) —
   che è il problema reale per un gioco offline come questo. Se un giorno
   servirà davvero "inviolabile", serve un server che tenga la chiave.
   I salvataggi vecchi (JSON in chiaro) restano leggibili: caricaPartita()
   riconosce il prefisso "ENC1:" e, se assente, tratta il testo come JSON
   in chiaro (migrazione automatica, una tantum: il prossimo salvataggio
   sarà già cifrato). */
const _SALVATAGGIO_PASSPHRASE = 'CastelliRomani-Salvataggio-v1';
let _chiaveSalvataggioCache = null;

async function _derivaChiaveSalvataggio() {
  if (_chiaveSalvataggioCache) return _chiaveSalvataggioCache;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(_SALVATAGGIO_PASSPHRASE));
  _chiaveSalvataggioCache = await crypto.subtle.importKey('raw', hash, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return _chiaveSalvataggioCache;
}

function _bytesABase64(bytes) {
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin);
}
function _base64ABytes(b64) {
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0));
}

async function _criptaSalvataggio(testoChiaro) {
  const key = await _derivaChiaveSalvataggio();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cifrato = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(testoChiaro));
  return 'ENC1:' + _bytesABase64(iv) + ':' + _bytesABase64(new Uint8Array(cifrato));
}

async function _decriptaSalvataggio(testoCifrato) {
  const parti = testoCifrato.split(':');
  const iv = _base64ABytes(parti[1]);
  const dati = _base64ABytes(parti[2]);
  const key = await _derivaChiaveSalvataggio();
  const chiaro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, dati);
  return new TextDecoder().decode(chiaro);
}

// F14: il gioco gira sulle mappe Tiled. Tutto ciò che è legato alla MAPPA
// (incontri, allenatori, oggetti, eventi) è gestito da map.js a tile.
// Con questo flag il vecchio motore a coordinate lat/lon (OSM) resta spento.
// (Leggendari ed eventi verranno riportati sul sistema a tile più avanti.)
const MAPPA_TILED = true;

// Stato di gioco — tutto ciò che viene salvato in localStorage
let stato = {
  genere:            null,   // 'boy' | 'girl' — scelto alla primissima schermata, determina lo sprite
  posizione:         { ...POSIZIONE_INIZIALE },
  // Ultima mappa/casella su cui si trovava il giocatore (motore Tiled), per
  // riprendere da lì al prossimo avvio invece di ripartire sempre da Borgata
  // Tuscolana. null = partita nuova (usa lo spawn di default). Aggiornati in
  // salvaPartitaOra() da GameMap.posizioneAttualeSalvabile()/stackAttualeSalvabile().
  mappaSalvata:      null,
  // Stack "da dove sono entrato negli interni" (Centro/palestra/casa/…): se
  // l'ultima posizione salvata era dentro un interno, serve per far
  // funzionare l'uscita anche dopo un ricaricamento della pagina — senza,
  // l'uscita non saprebbe più dove riportare il giocatore.
  mappaStackSalvata: null,
  passi:             0,
  passiDaCheck:      0,    // contatore verso il prossimo check incontro
  incontroAttivo:    false, // true mentre una battaglia è in corso
  ultimaZonaLocked:  null,  // evita toast ripetuti per la stessa zona bloccata
  squadra:           [],    // i Pokémon del giocatore (max 6)
  boxes:             Array.from({ length: 24 }, () => Array(30).fill(null)), // 24 box da 30 slot (il "PC" dei giochi)
  zaino:             { pokeball: 0, pozione: 0 },
  soldi:             SOLDI_INIZIALI, // Pokéyen (F9.2)
  repellentePassi:   0,     // passi rimasti con il repellente attivo (F9.2)
  mn:                { taglio: false, surf: false, volo: false, funivia: false, vittoria: false, spaccaroccia: false, forza: false, sub: false, cascata: false }, // MN possedute (F9/F11/F12)
  cittaVisitate:     [],    // comuni visitati (per la MN Volo) (F9)
  allenatoriBattuti: [],    // id degli allenatori di percorso già sconfitti (F9)
  levelCap:          LEVEL_CAP_INIZIALE,
  medaglie:          [],    // id delle palestre battute
  velocita:          1,     // booster di velocità in battaglia: 1, 2 o 3
  rivale:            null,
  campioniLega:      [],    // Sala della Fama: una voce per ogni vittoria sulla Lega (dic 2026)
  legCatturati:      [],    // F11: ID dei leggendari catturati (permanente)
  legCooldown:       null,  // F11: { id, zonaId } — impedisce il re-trigger immediato
  legRespawn:        {},    // F11: { [id]: { tentativi, giornoRespawn } }
  legScomparsi:      [],    // F11: ID leggendari scomparsi (KO 3×)
  oggettiRaccolti:   [],    // ID degli oggetti mappa già raccolti
  // oggetti chiave (non consumabili, per eventi). cannaPesca ancora sbloccata
  // per test. bicicletta ORA si ottiene davvero in game (5 ott 2026): sconfiggi
  // la famiglia del ristorante di Via dei Laghi, prendi il "buono bici" dal
  // guaritore lì vicino, scambialo con uno degli NPC del negozio di bici di
  // Albano — vedi 'npc_negozio_di_bici_1' in dati/npc.js.
  // mappa_regione: Mappa Regionale (sess. 14 ott 2026, richiesta esplicita
  // di Luca), sempre posseduta fin dall'inizio — vedi apriMappaRegione().
  inventario:        { chiave: { bicicletta: false, cannaPesca: true, mappa_regione: true } },
  flags:             {
    starterScelto:    false,
    pokedexRicevuto:  false,
    museoVisitato:    false,  // F10: il giocatore ha assistito al furto delle Sfere
    sfereRubate:      false,  // F10: le Sfere sono nelle mani del Team GdF
    gdFSconfitto:     false,  // F10: Crasso sconfitto e GdF sgominato
    legaCompletata:   false,  // F12: Campione Remo sconfitto (post-game sbloccato)
    funiviaUsata:     false,  // F11: funivia di Rocca di Papa presa (→ Sentiero Innevato)
    giornoTemporale:  0,      // F11: giorno in cui arriva il temporale (→ Zapdos)
    suicuneVisto:     false,  // F11: scena cinematica al Lago di Nemi già mostrata
    suicuneRoaming:   false,  // F11: Suicune è in roaming (compare nelle zone naturali)
    sagra:                 false,  // F12b: oggi è la Sagra della Porchetta di Ariccia (→ Ho-Oh)
    lugiaScena:            false,  // F12b: scena cinematica Lugia ai Pratoni già mostrata
    cotralAricciaDebellata: false, // F12b: 4 agenti CoTrAL ad Ariccia sconfitti
    bunkerinoDebellato:    false,  // F12b: Direttore Lucio sconfitto nel Bunkerino
    mewtwoSconfitto:       false,  // F12b: Mewtwo incontrato (catturato o fuggito)
  },
  gauntletBunkerino: null,  // F12b: progresso nel dungeon Bunkerino { indice: 0..4 }
  // F9.1 — Sistema del tempo
  tempo: {
    giorno:  1,    // conta-giorni globale
    minuti:  480,  // minuti dall'inizio della giornata (480 = 08:00)
    notteToast: false, // flag: toast notte già mostrato oggi
  },
  // Meteo overworld (allineamento Essentials, sessione 31 agosto): tipo
  // corrente + passo (stato.passi) a cui torna sereno. 'sole'/'pioggia'
  // random ovunque all'aperto, 'grandine' solo a Monte Cavo. 'sabbia' non
  // ancora disponibile: nessuna zona desertica in gioco (vedi aggiornaMeteo()).
  meteo: { tipo: 'sereno', scadeAlPasso: 0 },
  // Gauntlet palestre: traccia l'indice del prossimo gregario da affrontare
  gauntletPalestra: {},
  // F9.3 — Pensione Pokémon (Nemi): 2 slot depositati, ciascuno coi PASSI
  // (stato.passi) a cui è stato lasciato (EXP vera ogni PASSI_PENSIONE_LIVELLO,
  // 26 ott 2026, richiesta di Luca) + il giorno in cui la coppia compatibile
  // si è formata (per l'uovo, resta a giorni di gioco) + l'uovo pronto.
  pensione: { slot1: null, slot2: null, passiSlot1: null, passiSlot2: null, giornoCoppia: null, uovoPronto: false },
  pokedex:  {}, // { [id]: { visto, catturato, nome, spriteFronte } } — registro Pokédex
  // Laboratorio Rianimazione Fossili di Genzano (5 ott 2026): null finché non
  // si consegna un fossile, poi { fossile, idPokemon, giornoPronto }.
  fossileRianimazione: null,
  // Opzioni (menu Opzioni, OpzioniScene in js/map.js): valori di default
  // per una partita NUOVA (una partita caricata da salvataggio li sovrascrive
  // con la migrazione in caricaPartita() qui sotto). musicaAttiva/stileLotta
  // aggiunti il 2 dic 2026 (richiesta esplicita di Luca).
  opzioni: { velocitaTesto: 'normale', animazioniBattaglia: true, expCondivisa: false, musicaAttiva: true, suoniAttivi: true, stileLotta: 'shift' },
};

// ── Salvataggio / caricamento ────────────────────────────────
// RICHIESTA ESPLICITA: il salvataggio NON è più automatico. `salvaPartita()`
// resta chiamata da decine di punti del codice (comprare, catturare,
// depositare…) solo per compatibilità storica, ma ora NON scrive più nulla
// da sola — lo stato in memoria (`stato`) resta comunque corretto per la
// sessione in corso, viene solo persistito su azione esplicita del giocatore.
// L'unico punto che scrive davvero su localStorage è salvaPartitaOra(),
// agganciata al bottone "💾 Salva partita" nella scheda Salva.
function salvaPartita() {
  // Intenzionalmente vuota — vedi salvaPartitaOra().
}

async function salvaPartitaOra() {
  try {
    if (typeof GameMap !== 'undefined' && GameMap.posizioneAttualeSalvabile) {
      const p = GameMap.posizioneAttualeSalvabile();
      if (p) stato.mappaSalvata = p;
      if (GameMap.stackAttualeSalvabile) stato.mappaStackSalvata = GameMap.stackAttualeSalvabile();
    }
    const cifrato = await _criptaSalvataggio(JSON.stringify(stato));
    localStorage.setItem(CHIAVE_SALVATAGGIO, cifrato);
    return true;
  } catch (e) {
    console.warn('[Salvataggio] Impossibile salvare:', e.message);
    return false;
  }
}

async function caricaPartita() {
  try {
    const grezzo = localStorage.getItem(CHIAVE_SALVATAGGIO);
    if (grezzo) {
      const chiaro = grezzo.startsWith('ENC1:') ? await _decriptaSalvataggio(grezzo) : grezzo;
      // Gli sprite di lotta ora sono dentro al gioco (1 gen 2027): i salvataggi di prima
      // ricordano ancora l'indirizzo internet, qui diventa quello locale.
      const testo = chiaro.replace(/https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/[^"]*?\/pokemon\/(back\/)?(\d{1,3})\.png/g,
        (_, retro, id) => `sprites/pokemon_lotta/${retro ? 'retro' : 'fronte'}/${id}.png`);
      const salvato = JSON.parse(testo);
      stato = { ...stato, ...salvato };
      // Migrazione retro-compatibile: vecchi salvataggi senza "tempo"
      if (!stato.tempo) {
        stato.tempo = { giorno: 1, minuti: 480, notteToast: false };
      }
      if (stato.tempo.notteToast === undefined) stato.tempo.notteToast = false;
      if (!stato.meteo) stato.meteo = { tipo: 'sereno', scadeAlPasso: 0 };
      // Migrazione: vecchi salvataggi senza genere/oggetti chiave nuovi
      if (stato.genere === undefined) stato.genere = null;
      if (!stato.inventario) stato.inventario = { chiave: {} };
      if (!stato.inventario.chiave) stato.inventario.chiave = {};
      // 5 ott 2026: la bici ora si ottiene davvero in game (buono bici, vedi
      // sopra) — un salvataggio vecchio che non l'aveva ancora non la riceve
      // gratis qui, deve guadagnarsela come tutti.
      if (stato.inventario.chiave.bicicletta === undefined) stato.inventario.chiave.bicicletta = false;
      if (stato.inventario.chiave.cannaPesca === undefined) stato.inventario.chiave.cannaPesca = true;
      // Mappa Regionale (sess. 14 ott 2026): sempre posseduta, anche sui
      // salvataggi già esistenti prima di questa sessione.
      if (stato.inventario.chiave.mappa_regione === undefined) stato.inventario.chiave.mappa_regione = true;
      // Migrazione F9.2: vecchi salvataggi senza economia
      if (stato.soldi === undefined) stato.soldi = SOLDI_INIZIALI;
      if (stato.repellentePassi === undefined) stato.repellentePassi = 0;
      // Migrazione F9: MN e città visitate
      if (!stato.mn) stato.mn = { taglio: false, surf: false, volo: false };
      if (!Array.isArray(stato.cittaVisitate)) stato.cittaVisitate = [];
      if (!Array.isArray(stato.allenatoriBattuti)) stato.allenatoriBattuti = [];
      if (!stato.gauntletPalestra) stato.gauntletPalestra = {};
      // Migrazione F10: flag GdF
      if (!stato.flags) stato.flags = {};
      if (stato.flags.museoVisitato  === undefined) stato.flags.museoVisitato  = false;
      if (stato.flags.sfereRubate    === undefined) stato.flags.sfereRubate    = false;
      if (stato.flags.gdFSconfitto   === undefined) stato.flags.gdFSconfitto   = false;
      // Migrazione F11: leggendari
      if (!Array.isArray(stato.legCatturati)) stato.legCatturati = [];
      stato.legCooldown = null; // transitorio: sempre null al caricamento
      if (!stato.mn.funivia)            stato.mn.funivia           = false;
      if (stato.mn.spaccaroccia === undefined) stato.mn.spaccaroccia = false;
      if (stato.mn.forza === undefined) stato.mn.forza = false;
      if (stato.mn.sub === undefined)   stato.mn.sub   = false;
      if (stato.mn.cascata === undefined) stato.mn.cascata = false;
      if (stato.flags.funiviaUsata     === undefined) stato.flags.funiviaUsata     = false;
      if (stato.flags.giornoTemporale  === undefined) stato.flags.giornoTemporale  = 0;
      if (stato.flags.suicuneVisto     === undefined) stato.flags.suicuneVisto     = false;
      if (stato.flags.suicuneRoaming   === undefined) stato.flags.suicuneRoaming   = false;
      // Migrazione F12
      if (!stato.legRespawn  || typeof stato.legRespawn !== 'object') stato.legRespawn = {};
      if (!Array.isArray(stato.legScomparsi)) stato.legScomparsi = [];
      if (!stato.mn.vittoria) stato.mn.vittoria = false;
      if (stato.flags.legaCompletata  === undefined) stato.flags.legaCompletata  = false;
      // Migrazione F12b: oggetti mappa, inventario chiave, sagra, Lugia scena
      if (!Array.isArray(stato.oggettiRaccolti)) stato.oggettiRaccolti = [];
      // Vecchi salvataggi con massi spinti persistiti (sess. 37): il puzzle ora
      // si resetta sempre lasciando la stanza, il campo non serve più.
      if (stato.massiSpostati !== undefined) delete stato.massiSpostati;
      if (!stato.inventario || typeof stato.inventario !== 'object') stato.inventario = { chiave: {} };
      if (!stato.inventario.chiave || typeof stato.inventario.chiave !== 'object') stato.inventario.chiave = {};
      // Migrazione: Pokédex (visti/catturati) e Opzioni (sess. 5 set 2026)
      if (!stato.pokedex || typeof stato.pokedex !== 'object') stato.pokedex = {};
      // Migrazione: Laboratorio Rianimazione Fossili di Genzano (5 ott 2026)
      if (stato.fossileRianimazione === undefined) stato.fossileRianimazione = null;
      if (!stato.opzioni || typeof stato.opzioni !== 'object') stato.opzioni = {};
      if (stato.opzioni.velocitaTesto === undefined) stato.opzioni.velocitaTesto = 'normale';
      if (stato.opzioni.animazioniBattaglia === undefined) stato.opzioni.animazioniBattaglia = true;
      if (stato.opzioni.expCondivisa === undefined) stato.opzioni.expCondivisa = false;
      // Musica on/off e stile lotta Set/Shift (2 dic 2026, richiesta esplicita di Luca)
      if (stato.opzioni.musicaAttiva === undefined) stato.opzioni.musicaAttiva = true;
      if (stato.opzioni.suoniAttivi === undefined) stato.opzioni.suoniAttivi = true;
      if (stato.opzioni.stileLotta === undefined) stato.opzioni.stileLotta = 'shift';
      if (stato.flags.sagra                  === undefined) stato.flags.sagra                  = false;
      if (stato.flags.lugiaScena             === undefined) stato.flags.lugiaScena             = false;
      if (stato.flags.cotralAricciaDebellata === undefined) stato.flags.cotralAricciaDebellata = false;
      if (stato.flags.bunkerinoDebellato     === undefined) stato.flags.bunkerinoDebellato     = false;
      if (stato.flags.mewtwoSconfitto        === undefined) stato.flags.mewtwoSconfitto        = false;
      if (stato.gauntletBunkerino            === undefined) stato.gauntletBunkerino            = null;
      // Level cap finale: il cap è "il livello più alto + 1" (i Pokémon si fermano
      // a cap-1), quindi per arrivare davvero a Lv.100 serve 101 (30 ott 2026,
      // richiesta di Luca). Aggiorna anche i salvataggi che hanno già il cap 100.
      if (stato.flags.legaVittorie >= 2 && stato.levelCap === 100) stato.levelCap = 101;
      // Ritaratura livelli (14 dic 2026): i cap delle palestre sono cambiati. Un
      // salvataggio in corso (difficile) ricalcola il cap dalle medaglie che ha già,
      // così non resta bloccato al vecchio valore. Dopo la Lega il cap non si tocca.
      if (stato.difficolta !== 'facile' && !stato.flags.legaVittorie && !stato.flags.capRitarato1214) {
        const nMed = (stato.medaglie || []).length;
        const pr = PALESTRE.find(p => p.ordine === nMed + 1);
        stato.levelCap = pr ? pr.levelCap : CAP_DOPO_OTTAVA_PALESTRA;
        stato.flags.capRitarato1214 = true;
      }
      if (stato.flags.legaVittorie === 1 && stato.levelCap === 75 && !stato.flags.capRitarato1214) { stato.levelCap = 82; stato.flags.capRitarato1214 = true; }
      // Modalità FACILE (2 dic 2026): nessun level cap, mai — i salvataggi
      // già in corso con cap ancora basso vengono sbloccati subito al caricamento.
      if (stato.difficolta === 'facile' && stato.levelCap < 101) stato.levelCap = 101;
      // Migrazione F9.3: Pensione Pokémon
      if (!stato.pensione || typeof stato.pensione !== 'object') {
        stato.pensione = { slot1: null, slot2: null, passiSlot1: null, passiSlot2: null, giornoCoppia: null, uovoPronto: false };
      }
      // Migrazione 26 ott 2026: da giorni a passi per il level-up singolo
      // (vecchi salvataggi avevano giornoSlot1/giornoSlot2) — un occupante
      // già depositato riparte a contare da ORA, non si recupera il
      // progresso già fatto a giorni (stessa logica della migrazione
      // precedente, 6 ott 2026, da passi a giorni).
      const passiOraMigrazione = stato.passi || 0;
      if (stato.pensione.passiSlot1 === undefined) {
        stato.pensione.passiSlot1 = stato.pensione.slot1 ? passiOraMigrazione : null;
      }
      if (stato.pensione.passiSlot2 === undefined) {
        stato.pensione.passiSlot2 = stato.pensione.slot2 ? passiOraMigrazione : null;
      }
      if (stato.pensione.giornoCoppia === undefined) stato.pensione.giornoCoppia = null;
      delete stato.pensione.giornoSlot1;
      delete stato.pensione.giornoSlot2;
      delete stato.pensione.passiInsieme;
      // Migrazione: assegna il sesso ai Pokémon salvati prima dell'introduzione del genere
      [...(stato.squadra || []), ...tuttiIBoxFlat()].forEach(p => {
        if (p && p.genere === undefined && typeof Battle !== 'undefined' && Battle.generaGenere) {
          p.genere = Battle.generaGenere(p.id);
        }
      });
      // Migrazione (10 ott 2026): assegna la Natura ai Pokémon salvati prima
      // della sua introduzione e ricalcola le statistiche, altrimenti
      // resterebbero per sempre senza nessun effetto applicato.
      [...(stato.squadra || []), ...tuttiIBoxFlat()].forEach(p => {
        if (p && !p.uovo && p.natura === undefined && typeof Battle !== 'undefined' && Battle.generaNatura) {
          p.natura = Battle.generaNatura();
          if (Battle.ricalcolaStatistiche) {
            const hpPrima = p.hpMax, pctHp = hpPrima > 0 ? p.hpAttuale / hpPrima : 1;
            Battle.ricalcolaStatistiche(p);
            p.hpAttuale = Math.max(1, Math.round(p.hpMax * pctHp));
          }
        }
      });
      // Migrazione (10 ott 2026): assegna EV azzerati ai Pokémon salvati
      // prima dell'introduzione — senza questo, ricalcolaStatistiche() li
      // leggerebbe come undefined ogni volta (funziona comunque, ma meglio
      // avere il campo vero salvato invece di ricostruirlo ogni giro).
      [...(stato.squadra || []), ...tuttiIBoxFlat()].forEach(p => {
        if (p && !p.uovo && p.ev === undefined && typeof Battle !== 'undefined' && Battle.evAzzerati) {
          p.ev = Battle.evAzzerati();
        }
      });
      // Migrazione: mosse salvate PRIMA dell'aggiunta del campo "categoria"
      // (riduciMossa() in pokeapi.js) restano bloccate per sempre col bug
      // "Nitrocarica alza la velocità dell'avversario invece che la mia" —
      // applicaCambiStat() in battle.js legge mossa.categoria per sapere su
      // chi applicare il cambio di statistica, ma l'oggetto mossa salvato
      // nel JSON non ce l'ha. Ripeschiamo in background (senza bloccare
      // l'avvio) la categoria mancante da PokeAPI e la fondiamo nei dati
      // salvati. Segnalato da Luca, 5 ott 2026.
      (async () => {
        if (typeof PokeAPI === 'undefined' || !PokeAPI.getMossa) return;
        const tutti = [...(stato.squadra || []), ...tuttiIBoxFlat()];
        for (const p of tutti) {
          if (!p || !Array.isArray(p.mosse)) continue;
          for (const m of p.mosse) {
            if (!m || m.categoria !== undefined || !m.nome) continue;
            try {
              const dettagli = await PokeAPI.getMossa(m.nome);
              if (dettagli && dettagli.categoria !== undefined) m.categoria = dettagli.categoria;
            } catch (e) { /* offline o mossa non trovata: si ritenta al prossimo avvio */ }
          }
        }
      })();
      // Migrazione: "mosseImparabili" salvato PRIMA del fix Gen 1-3 di
      // estraiMosseLivello (js/pokeapi.js, 6 ott 2026) resta bloccato per
      // sempre coi livelli SBAGLIATI (es. Pidgey non imparava più Turbosabbia
      // al livello 5: il bug precedente aveva già "sporcato" l'elenco salvato
      // dentro ogni singolo Pokémon, non solo la cache di PokeAPI — il fix
      // nella cache da solo non basta per chi aveva già giocato). Ripeschiamo
      // in background la lista fresca per ogni Pokémon posseduto (squadra e
      // box), segnalato da Luca, 6 ott 2026.
      (async () => {
        if (typeof PokeAPI === 'undefined' || !PokeAPI.getPokemon) return;
        const tutti = [...(stato.squadra || []), ...tuttiIBoxFlat()];
        for (const p of tutti) {
          if (!p || p.uovo) continue;
          // Sprite vuoto (bug "i Pokémon spariscono", segnalato da Luca 9
          // ott 2026): un fetch andato storto in passato aveva salvato
          // sprite.fronte/retro NULL dentro questo stesso Pokémon (non solo
          // nella cache di PokeAPI, già corretta a parte) — resta rotto per
          // sempre finché non lo ripeschiamo qui, da capo.
          const spriteRotto = !p.sprite || !p.sprite.fronte || !p.sprite.retro;
          if (p.mosseImparabiliSchema === 'gen123' && !spriteRotto) continue;
          try {
            const dati = await PokeAPI.getPokemon(p.id);
            if (dati && Array.isArray(dati.mosse)) {
              p.mosseImparabili = dati.mosse;
              p.mosseImparabiliSchema = 'gen123';
            }
            if (dati && dati.sprite && dati.sprite.fronte && dati.sprite.retro) {
              p.sprite = dati.sprite;
            }
          } catch (e) { /* offline: si ritenta al prossimo avvio */ }
        }
      })();
      // Migrazione: squadra con più di 6 Pokémon o con duplicati (bug
      // confermato da Luca, 10 ott 2026 — entrato in palestra con "6"
      // Pokémon, il limite di modalità difficile ne ha contati 7 davvero).
      // Causa più probabile: un vecchio bug del Box (prima che BoxScene
      // avesse un cursore vero) lasciava occasionalmente un Pokémon sia in
      // squadra sia referenziato altrove — invisibile finché qualcosa non
      // doveva elencare TUTTA la squadra in una volta. Qui si ripulisce
      // SEMPRE, non solo al prossimo bug: 1) tolti i duplicati (stesso
      // oggetto Pokémon due volte), 2) se restano più di 6, i Pokémon in
      // eccesso (dal 7° in poi) vanno nel primo Box libero, mai persi.
      if (Array.isArray(stato.squadra)) {
        const visti = new Set();
        const senzaDuplicati = stato.squadra.filter(p => {
          if (!p) return false;
          if (visti.has(p)) return false;
          visti.add(p);
          return true;
        });
        const tolti = stato.squadra.length - senzaDuplicati.length;
        stato.squadra = senzaDuplicati;
        let spostati = 0;
        while (stato.squadra.length > 6) {
          const eccesso = stato.squadra.pop();
          if (typeof depositaInBox === 'function' && depositaInBox(eccesso)) spostati++;
        }
        if (tolti > 0 || spostati > 0) {
          console.warn(`[Migrazione squadra] Rimossi ${tolti} duplicati, spostati ${spostati} Pokémon in eccesso nel Box.`);
          salvaPartita();
        }
      }
      // Migrazione Box PC: vecchio Box unico e piatto → 24 box da 30 slot.
      // Riempie i box in ordine, 30 Pokémon per box, mantenendo l'ordine originale.
      // NB: controlliamo il salvataggio grezzo (`salvato.boxes`), non
      // `stato.boxes` — dopo il merge con lo stato di default quest'ultimo è
      // sempre un array valido (i 24 box vuoti di default), quindi non
      // basterebbe a distinguere un salvataggio vecchio da uno nuovo.
      if (!Array.isArray(salvato.boxes)) {
        const vecchioBox = Array.isArray(salvato.box) ? salvato.box : [];
        stato.boxes = Array.from({ length: 24 }, () => Array(30).fill(null));
        vecchioBox.forEach((pkm, i) => {
          const b = Math.floor(i / 30), s = i % 30;
          if (b < 24) stato.boxes[b][s] = pkm;
        });
        delete stato.box;
      }
      // Migrazione evoluzioni: campo felicità sui Pokémon che non ce l'hanno
      [...(stato.squadra || []), ...tuttiIBoxFlat()].forEach(p => {
        if (p && p.felicita == null) p.felicita = 70;
      });
      console.log('[Salvataggio] Partita caricata ✔');
    }
  } catch (e) {
    console.warn('[Salvataggio] Salvataggio corrotto, si riparte da zero.');
  }
  stato.incontroAttivo = false;
  stato.allenatoreCooldown = null; // transitorio: niente sfide-auto bloccate al caricamento
}

// ── Sistema del tempo (F9.1) ─────────────────────────────────

// Restituisce la fascia oraria corrente come stringa
function fasciaOraria(minuti) {
  if (minuti >= 360  && minuti < 720)  return 'mattina';
  if (minuti >= 720  && minuti < 1080) return 'pomeriggio';
  if (minuti >= 1080 && minuti < 1260) return 'sera';
  return 'notte';
}

// Icona emoji per la fascia
function iconaFascia(fascia) {
  return { mattina: '🌅', pomeriggio: '☀️', sera: '🌆', notte: '🌙' }[fascia] || '🕐';
}

// Formatta minuti → "HH:MM"
function formatOrario(minuti) {
  const h = Math.floor(minuti / 60) % 24;
  const m = minuti % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Avanza il tempo di un passo (chiamata da alPasso)
function avanzaTempo() {
  stato.tempo.minuti += MINUTI_PER_PASSO;
  if (stato.tempo.minuti >= 1440) {
    stato.tempo.minuti -= 1440;
    stato.tempo.giorno += 1;
    stato.tempo.notteToast = false; // reset per il nuovo giorno
    // Sagra della Porchetta di Ariccia: ogni 15 giorni di gioco
    const eraSagra = stato.flags.sagra;
    stato.flags.sagra = (stato.tempo.giorno % 15 === 0);
    if (stato.flags.sagra && !eraSagra) {
      mostraToast('🐷 Oggi è la Sagra della Porchetta di Ariccia! Sul Ponte qualcosa si muove all\'alba...', 7000);
    }
  }
}

// Meteo overworld (allineamento Essentials, sessione 31 agosto): ruota
// casualmente Sole/Pioggia (ovunque all'aperto) e Grandine (solo Monte Cavo),
// con una durata di 30-79 passi. La Sabbia non è ancora ruotata: non esiste
// ancora una zona desertica in gioco — quando ci sarà, basterà aggiungerla
// alla lista "possibili" quando GameMap.contestoMeteo() segnala quella zona,
// sullo stesso modello già usato qui per Monte Cavo/grandine.
// Meteo PER CLUSTER (richiesta esplicita di Luca, sess. 1 ott 2026): prima
// era per singola mappa, così poteva piovere su Percorso 1 e splendere il
// sole un passo dopo a Borgata Tuscolana, anche se sono la stessa zona
// "incollata" — ora condividono lo stesso stato (stato.meteoPerMappa[chiave],
// chiave = cluster se c'è, altrimenti la mappa singola). Ogni fase meteo ha
// una durata in ore (DURATA_METEO_MIN sotto): pioggia/grandine più brevi,
// sereno/sole più lunghe — non più "tutto il giorno uguale" né un ri-tiro
// a ogni passo. "Sole" resta più probabile di "pioggia" (pesi).
// Sess. 1 ott 2026: pioggia ancora meno probabile (era già sotto "sole", ora
// abbassata ulteriormente su richiesta di Luca) + ogni fase meteo dura solo
// qualche ora invece di tutto il giorno intero (vedi DURATA_METEO_MIN sotto).
// Pesi aggiornati 9 ott 2026 (richiesta esplicita di Luca): sereno 70% del
// tempo, non dà alcun boost/debuff (è il "niente di speciale" di sempre);
// Sole intenso è un meteo A SÉ, diverso da Sereno, con i suoi boost/debuff
// (vedi battle.js) — non può mai capitare di notte, vedi _estraiMeteoPesato.
const PESI_METEO        = [['sereno', 70], ['sole', 20], ['pioggia', 10]];
// Grandine PERENNE (richiesta esplicita di Luca, 6 ott 2026: non più "a
// volte", sempre — anomalia innaturale, indizio della trama meteo del
// Team GdF). Prima era pesata 45/25/15/15, ora 100% grandine.
const PESI_METEO_MONTECAVO = [['grandine', 100]];
// Durata in minuti di gioco di una fase meteo: pioggia/grandine più brevi
// (1.5-4 ore, "non può diluviare tutto il giorno"), sereno/sole più lunghe
// (4-9 ore) così il cielo non cambia in continuazione.
const DURATA_METEO_MIN = {
  pioggia:  { min: 90,  max: 240 },
  grandine: { min: 90,  max: 240 },
  sereno:   { min: 240, max: 540 },
  sole:     { min: 240, max: 540 },
};

function _estraiMeteoPesato(pesi) {
  const totale = pesi.reduce((s, [, p]) => s + p, 0);
  let r = Math.random() * totale;
  for (const [tipo, peso] of pesi) {
    if (r < peso) return tipo;
    r -= peso;
  }
  return pesi[0][0];
}

// Minuto assoluto (indipendente dal giorno) per confrontare scadenze meteo
// che possono attraversare la mezzanotte.
function _minutoAssoluto() {
  const g = (stato.tempo && stato.tempo.giorno) || 1;
  const m = (stato.tempo && stato.tempo.minuti) || 0;
  return g * 1440 + m;
}

function aggiornaMeteo() {
  const ctx = (typeof GameMap !== 'undefined' && GameMap.contestoMeteo)
    ? GameMap.contestoMeteo() : { outdoor: false, monteCavo: false, sabbiaOsservatorio: false };
  // Area Sabbia dell'Osservatorio: tempesta perenne, SEMPRE, anche se
  // tecnicamente l'Osservatorio stesso non è "outdoor" in senso pieno —
  // va controllata PRIMA del filtro outdoor, non dopo.
  if (ctx.sabbiaOsservatorio) {
    stato.meteo = { tipo: 'sabbia', scadeAlPasso: Infinity };
    if (typeof GameMap !== 'undefined' && GameMap.aggiornaVeloMeteo) GameMap.aggiornaVeloMeteo();
    return;
  }
  // Bosco del Signor Tuscolo: pioggia fissa, sempre (richiesta Luca).
  if (ctx.pioggiaFissa) {
    stato.meteo = { tipo: 'pioggia', scadeAlPasso: Infinity };
    if (typeof GameMap !== 'undefined' && GameMap.aggiornaVeloMeteo) GameMap.aggiornaVeloMeteo();
    return;
  }
  if (!ctx.outdoor) { stato.meteo = { tipo: 'sereno', scadeAlPasso: 0 }; return; }   // interni: sempre sereno

  // Chiave per CLUSTER (zone "incollate" come Percorso 1/Borgata Tuscolana
  // condividono lo stesso meteo), non più per singola mappa — vedi
  // _contestoMeteo() in js/map.js.
  const chiaveMeteo = ctx.chiaveMeteo || ctx.mappa || null;
  if (!chiaveMeteo) return;

  if (!stato.meteoPerMappa) stato.meteoPerMappa = {};
  const oraAssoluta = _minutoAssoluto();
  let voce = stato.meteoPerMappa[chiaveMeteo];

  // Se il Sole intenso era già in corso e nel frattempo è scesa la notte,
  // lo tronchiamo subito invece di aspettare la sua scadenza naturale.
  const eNotteOra = fasciaOraria(stato.tempo.minuti) === 'notte';
  if (voce && voce.tipo === 'sole' && eNotteOra) voce = null;

  if (!voce || oraAssoluta >= voce.scadeMinuto) {
    // Di notte non può esserci Sole intenso (richiesta esplicita di Luca,
    // 9 ott 2026): lo togliamo dal sorteggio invece di ridistribuire il suo
    // peso a mano, così sereno/pioggia restano nello stesso rapporto tra loro.
    let pesi = ctx.monteCavo ? PESI_METEO_MONTECAVO : PESI_METEO;
    if (eNotteOra) pesi = pesi.filter(([tipo]) => tipo !== 'sole');
    const nuovoTipo = _estraiMeteoPesato(pesi);
    const cambiato = voce && voce.tipo !== nuovoTipo;
    const d = DURATA_METEO_MIN[nuovoTipo];
    voce = { tipo: nuovoTipo, scadeMinuto: oraAssoluta + d.min + Math.random() * (d.max - d.min) };
    stato.meteoPerMappa[chiaveMeteo] = voce;
    if (cambiato) {
      const msg = nuovoTipo === 'pioggia' ? '🌧️ Inizia a piovere.'
                : nuovoTipo === 'sole' ? '☀️ Il cielo si schiarisce, splende il sole.'
                : nuovoTipo === 'grandine' ? '❄️ Inizia a grandinare.'
                : '🌤️ Il tempo torna sereno.';
      mostraToast(msg, 4000);
    }
  }

  stato.meteo = { tipo: voce.tipo, scadeAlPasso: Infinity };
  if (typeof GameMap !== 'undefined' && GameMap.aggiornaVeloMeteo) GameMap.aggiornaVeloMeteo();
}

// Aggiorna la riga orologio nell'HUD
function aggiornaHUDtempo() {
  const el = document.getElementById('hud-tempo');
  if (!el) return;
  const fascia = fasciaOraria(stato.tempo.minuti);
  el.textContent =
    `Giorno ${stato.tempo.giorno} · ${formatOrario(stato.tempo.minuti)} ${iconaFascia(fascia)}`;
}

// Punto unico per gli eventi a tempo: Zapdos, Ho-Oh, Jirachi, ecc.
function controllaEventiTempo() {
  const fascia = fasciaOraria(stato.tempo.minuti);

  // Toast di notte: una volta sola per giornata
  if (fascia === 'notte' && !stato.tempo.notteToast) {
    stato.tempo.notteToast = true;
    mostraToast('🌙 È calata la notte sui Castelli.', 4000);
  }

  // F11 — ZAPDOS: giorno del temporale annunciato da Ruggero
  if (!stato.incontroAttivo && !dialogoInCorso &&
      stato.flags.giornoTemporale > 0 &&
      stato.tempo.giorno === stato.flags.giornoTemporale &&
      !legCatturato(145)) {

    const palMontePorzio = PALESTRE.find(p => p.id === 'monte-porzio');
    if (palMontePorzio) {
      const distMtP = GameMap.distanzaMetri(stato.posizione, palMontePorzio);
      if (distMtP < 350 && !legCooldownAttivo(145, 'zapdos-osservatorio')) {
        triggeraLeggendario(
          145, 50, 'Zapdos',
          {
            nome: '⚡ Temporale sull\'Osservatorio!',
            righe: [
              'Il cielo sopra l\'Osservatorio si oscura in un lampo.',
              'Fulmini arancioni e gialli squarciano le nubi!',
              'Sul telescopio del INAF appare una sagoma impossibile…',
              'È ZAPDOS! L\'uccello del tuono ti fissa con occhi ardenti!',
              '(Zapdos scatena un grido che fa vibrare i vetri dell\'Osservatorio)',
            ]
          },
          (esito) => {
            // Il temporale è passato: serve un nuovo annuncio da Ruggero
            stato.flags.giornoTemporale = 0;
            salvaPartita();
          }
        );
      }
    }
  }
}

// ── "Dormi" al Centro Pokémon ────────────────────────────────

// Apre la schermata di scelta ora del risveglio. Migrata alla schermata
// nativa DormiScene (js/map.js, richiesta esplicita di Luca, 10 ott
// 2026: orologio digitale con le freccette, non più 4 orari fissi in un
// pannello DOM) — stesso ingresso sia da qui (infermiera) sia dal PC.
function apriMenuDormi(idCentro) {
  if (stato.incontroAttivo || dialogoInCorso) return;

  const centro = CENTRI_POKEMON.find(c => c.id === idCentro);
  if (!centro) return;
  const distanza = GameMap.distanzaMetri(stato.posizione, centro);
  if (distanza > RAGGIO_CURA) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m)!`);
    return;
  }
  if (stato.squadra.length === 0) {
    mostraToast('Non hai ancora nessun Pokémon!');
    return;
  }
  if (typeof GameMap !== 'undefined' && GameMap.apriMenuNativo) GameMap.apriMenuNativo('DormiScene');
}

// Esegue il "dormi": avanza il tempo, cura, salva
function eseguiDormi(minutiTarget) {
  // Se l'ora target è già passata oggi, saltiamo al giorno dopo
  if (minutiTarget <= stato.tempo.minuti) {
    stato.tempo.giorno += 1;
  }
  stato.tempo.minuti = minutiTarget;
  stato.tempo.notteToast = false;

  // Cura completa (HP + PP + stato alterato)
  stato.squadra.forEach(p => {
    p.hpAttuale = p.hpMax;
    p.condizione = null;
    p.mosse.forEach(m => { m.pp = m.ppMax; });
  });

  salvaPartita();
  aggiornaHUD();
  controllaEventiTempo();

  mostraToast(`☀️ Hai dormito fino alle ${formatOrario(minutiTarget)}. Buon giorno ${stato.tempo.giorno}!`, 4000);
  console.log(`[Tempo] Dormi → Giorno ${stato.tempo.giorno}, ${formatOrario(minutiTarget)}`);
}

// ── Centro Pokémon: menu scelta cura / dormi (FASE 4) ───────

function interagisciCentro(idCentro) {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const centro = CENTRI_POKEMON.find(c => c.id === idCentro);
  if (!centro) return;
  const dist = GameMap.distanzaMetri(stato.posizione, centro);
  if (dist > RAGGIO_CURA) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(dist)} m)!`);
    return;
  }
  _mostraMenuCentro(idCentro);
}

function _mostraMenuCentro(idCentro) {
  let ov = document.getElementById('overlay-menu-centro');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'overlay-menu-centro';
    ov.className = 'nascosto';
    ov.style.cssText = [
      'position:fixed', 'top:50%', 'left:50%',
      'transform:translate(-50%,-50%)', 'z-index:3000',
    ].join(';');
    ov.innerHTML = `
      <div style="background:#f0ead8;border:5px solid #1a2940;border-radius:18px;
                  box-shadow:inset 0 0 0 3px #e0d8c0,0 8px 28px rgba(0,0,0,.55);
                  padding:22px 28px;text-align:center;min-width:220px;">
        <div style="font-family:var(--font-gba);font-size:9px;color:#1a2940;
                    margin-bottom:14px;letter-spacing:1px;">🏥 Centro Pokémon</div>
        <p style="font-size:13px;margin:0 0 18px;color:#333;">
          Benvenuto! I tuoi Pokémon possono riposare qui.</p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button id="btn-centro-cura"
            style="padding:9px 16px;font-size:13px;border-radius:10px;
                   border:3px solid #1a2940;background:#48b048;color:#fff;cursor:pointer;">
            ❤️ Cura Pokémon</button>
          <button id="btn-centro-dormi"
            style="padding:9px 16px;font-size:13px;border-radius:10px;
                   border:3px solid #1a2940;background:#4868b0;color:#fff;cursor:pointer;">
            🛏️ Dormi qui</button>
          <button id="btn-centro-chiudi"
            style="padding:9px 16px;font-size:13px;border-radius:10px;
                   border:3px solid #888;background:#ccc;color:#444;cursor:pointer;">
            ✖ Annulla</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
  }
  ov.querySelector('#btn-centro-cura').onclick    = () => { ov.classList.add('nascosto'); curaSquadraDaCentro(idCentro); };
  ov.querySelector('#btn-centro-dormi').onclick   = () => { ov.classList.add('nascosto'); apriMenuDormi(idCentro); };
  ov.querySelector('#btn-centro-chiudi').onclick  = () =>   ov.classList.add('nascosto');
  ov.classList.remove('nascosto');
}

// ── HUD ─────────────────────────────────────────────────────

function aggiornaHUD() {
  document.getElementById('hud-passi').textContent = stato.passi;

  // Soldi (F9.2)
  const elSoldi = document.getElementById('hud-soldi');
  if (elSoldi) elSoldi.textContent = `₽ ${(stato.soldi || 0).toLocaleString('it-IT')}`;

  // Pulsante Volo (F9): visibile solo con la MN Volo
  aggiornaBottoneVolo();

  // Pulsante repellente rapido (QoL): visibile solo se ne hai nello zaino
  aggiornaBottoneRepellente();

  // Orologio (F9.1)
  aggiornaHUDtempo();

  // Zona geografica corrente
  const zona = World.trovaZona(stato.posizione.lat, stato.posizione.lon);
  if (zona) {
    const icona = TERRENO_ICONE[zona.terreno] || '📍';
    const livStr = zonaBloccata(zona) ? ' 🔒' : ` (Lv ${zona.livMin}–${zona.livMax})`;
    document.getElementById('hud-zona').textContent = `${icona} ${zona.nome}${livStr}`;
  } else {
    document.getElementById('hud-zona').textContent = '📍 Castelli Romani';
  }

  // Squadra: mostra il primo Pokémon
  const elSquadra = document.getElementById('hud-squadra');
  if (stato.squadra.length > 0) {
    const primo = stato.squadra[0];
    const altri = stato.squadra.length > 1 ? ` +${stato.squadra.length - 1}` : '';
    elSquadra.textContent =
      `⚡ ${primo.nome} Lv.${primo.livello} · ❤️ ${primo.hpAttuale}/${primo.hpMax}${altri}`;
    elSquadra.style.display = 'block';
  } else {
    elSquadra.style.display = 'none';
  }

  // Palestra vicina (< 120 m)
  let vicinissima = null;
  for (const pal of PALESTRE) {
    const dist = GameMap.distanzaMetri(stato.posizione, pal);
    if (dist < 120 && (!vicinissima || dist < vicinissima.dist)) {
      vicinissima = { pal, dist };
    }
  }
  const elPal = document.getElementById('hud-palestra');
  if (vicinissima) {
    elPal.textContent = `🏛️ ${vicinissima.pal.comune} · Palestra ${vicinissima.pal.ordine}`;
    elPal.style.display = 'block';
  } else {
    elPal.style.display = 'none';
  }
}

// ── Pokédex: registro visti/catturati ────────────────────────
// Chiamata da battle.js quando un Pokémon appare in lotta (visto) o viene
// catturato/evolve in squadra (catturato) — non richiede chiamate PokéAPI
// aggiuntive: il nome/sprite li ha già chi chiama (creaIstanza li ha appena
// scaricati), li salviamo qui per poterli rileggere subito nella lista del
// Pokédex senza rifare fetch per gli oltre 380 dati mostrati come "visti".
function segnaPokedex(id, nome, spriteFronte, catturato) {
  if (typeof stato === 'undefined' || !stato.pokedex) return;
  const voce = stato.pokedex[id] || { visto: false, catturato: false };
  voce.visto = true;
  if (catturato) voce.catturato = true;
  voce.nome = nome;
  if (spriteFronte) voce.spriteFronte = spriteFronte;
  stato.pokedex[id] = voce;
}

// ── Toast (notifiche rapide) ─────────────────────────────────

let timerToast = null;

function mostraToast(messaggio, durata = 3500) {
  const el = document.getElementById('toast');
  el.textContent = perGenere(messaggio);
  el.classList.remove('nascosto');
  if (timerToast) clearTimeout(timerToast);
  timerToast = setTimeout(() => el.classList.add('nascosto'), durata);
}

// ── Popup nome mappa (angolo alto-sinistra, al cambio mappa) ────

let timerNomeMappa = null;

function mostraNomeMappa(nome, durata = 2500) {
  const el = document.getElementById('popup-nome-mappa');
  if (!el || !nome) return;
  el.textContent = nome;
  el.classList.remove('nascosto');
  // Riavvia l'animazione di dissolvenza anche se il popup era già visibile
  // (cambio mappa rapido, es. dentro un cluster).
  el.classList.remove('popup-nome-mappa-anim');
  void el.offsetWidth;
  el.classList.add('popup-nome-mappa-anim');
  if (timerNomeMappa) clearTimeout(timerNomeMappa);
  timerNomeMappa = setTimeout(() => el.classList.add('nascosto'), durata);
}

/* ============================================================
   DIALOGHI (stile Pokémon: riquadro in basso, click per avanzare)
   ============================================================ */

let dialogoInCorso = false;

// Chi gioca con la ragazza: il salvataggio dice 'girl' (i primissimi 'F').
function giocaLaRagazza() { return stato.genere === 'girl' || stato.genere === 'F'; }

// Testi rivolti al giocatore: {bravo|brava} sceglie in base a chi ha scelto.
// Lo fanno da sole dialoghi, scelte, avvisi e messaggi di lotta.
function perGenere(t) {
  return typeof t === 'string' ? t.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_m, lui, lei) => giocaLaRagazza() ? lei : lui) : t;
}

function mostraDialogo(nome, righe) {
  righe = (Array.isArray(righe) ? righe : [righe]).map(perGenere);
  return new Promise(resolve => {
    if (dialogoInCorso) { resolve(); return; }
    dialogoInCorso = true;
    GameMap.bloccaMovimento();

    const overlay = document.getElementById('overlay-dialogo');
    const elNome  = document.getElementById('dialogo-nome');
    const elTesto = document.getElementById('dialogo-testo');
    const btn     = document.getElementById('dialogo-avanti');

    let indice = 0;
    elNome.textContent  = nome;
    elTesto.textContent = righe[0];
    overlay.classList.remove('nascosto');

    function avanti() {
      indice += 1;
      if (indice < righe.length) {
        elTesto.textContent = righe[indice];
      } else {
        btn.removeEventListener('click', avanti);
        overlay.classList.add('nascosto');
        dialogoInCorso = false;
        if (!stato.incontroAttivo) GameMap.sbloccaMovimento();
        resolve();
      }
    }
    btn.addEventListener('click', avanti);
  });
}

/* ============================================================
   mostraScelta — finestra Sì/No (usata dal gauntlet palestre, dalle
   risfide allenatori, ecc.). Ritorna Promise<1|2>

   Riscritta (sess. 5 set 2026) leggendo pbShowCommands in
   0187_Battle_Scene.rb: in Essentials reale un prompt Sì/No non è un
   modale grande al centro dello schermo — è una piccola finestra-elenco
   ancorata in basso a destra, appoggiata al riquadro del messaggio,
   navigabile con le frecce/[A], nello stesso stile della finestra di
   sistema (vedi PauseMenuScene in js/map.js, stesso trattamento).
   Il vecchio pannello era un modale teal/rosa centrato, tipico "popup
   web", per niente in stile Pokémon — lo stesso tipo di problema già
   risolto per il menu Start.
   ============================================================ */

// Finestra di scelta aperta in questo momento: { muovi(dy), conferma(), annulla() }
// oppure null. La usano i tasti a schermo (A, B, freccette) — vedi premiA,
// premiB e _collegaDpad in js/map.js — per comandare la finestra.
let sceltaAttiva = null;

// Apre/chiude il collegamento coi tasti a schermo. In verticale la finestra
// sta sopra i tasti, che restano toccabili (classe scelta-aperta, style.css).
function _collegaScelta(overlay, comandi) {
  sceltaAttiva = comandi;
  document.body.classList.toggle('scelta-aperta', !!comandi);
  if (!comandi) return;
  const tasti = document.getElementById('tasti-select-start');
  const r = tasti && tasti.getClientRects().length ? tasti.getBoundingClientRect() : null;
  const sopraTasti = r && window.innerHeight > window.innerWidth;
  overlay.style.paddingBottom = sopraTasti ? (window.innerHeight - r.top + 12) + 'px' : (overlay.id === 'overlay-scelta' ? '6vh' : '0');
}

// seAnnulla = valore restituito premendo B (di norma 2, cioè "No").
function mostraScelta(messaggio, testo1, testo2, seAnnulla = 2) {
  [messaggio, testo1, testo2] = [messaggio, testo1, testo2].map(perGenere);
  return new Promise(resolve => {
    let overlay = document.getElementById('overlay-scelta');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'overlay-scelta';
      overlay.style.cssText =
        'position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:2000;' +
        'display:flex;align-items:flex-end;justify-content:center;padding-bottom:6vh;' +
        "font-family:'Press Start 2P',monospace;";
      overlay.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:14px;align-items:center;max-width:90vw;">
          <p id="scelta-msg" style="margin:0;padding:12px 20px;background:#141420;
                      border:2px solid #f0f4ff;border-radius:4px;color:#f0f4ff;
                      font-family:Arial,sans-serif;font-size:15px;line-height:1.5;
                      max-width:520px;text-align:center;"></p>
          <div id="scelta-box" style="background:linear-gradient(180deg,#3858a8,#0c1840);
                      border:2px solid #f0f4ff;border-radius:2px;min-width:140px;
                      padding:8px 0;">
            <div class="scelta-riga" data-n="1" style="padding:6px 16px;font-size:11px;
                        color:#ffcb05;cursor:pointer;">▶ <span id="scelta-t1"></span></div>
            <div class="scelta-riga" data-n="2" style="padding:6px 16px;font-size:11px;
                        color:#f0f4ff;cursor:pointer;">&nbsp;&nbsp;<span id="scelta-t2"></span></div>
          </div>
        </div>`;
      document.body.appendChild(overlay);
    }

    document.getElementById('scelta-msg').textContent = messaggio;
    document.getElementById('scelta-t1').textContent = testo1;
    document.getElementById('scelta-t2').textContent = testo2;
    overlay.style.display = 'flex';

    const righe = overlay.querySelectorAll('.scelta-riga');
    let cursore = 0;
    function aggiornaCursore() {
      righe.forEach((r, i) => {
        const sel = i === cursore;
        r.style.color = sel ? '#ffcb05' : '#f0f4ff';
        r.firstChild.textContent = sel ? '▶ ' : '  ';
      });
    }

    function scegli(n) {
      overlay.style.display = 'none';
      _collegaScelta(overlay, null);
      document.removeEventListener('keydown', suTastiera);
      resolve(n);
    }
    function suTastiera(e) {
      // stopPropagation: senza, lo stesso Invio/frecce arrivano ANCHE al
      // listener globale su window (isA/isB/isStart in initTastiera più
      // sotto), che riapriva il menu Start o muoveva il cursore del mondo
      // nello stesso istante in cui si sceglieva Sì/No — bug scoperto
      // testando dal vivo questa stessa riscrittura.
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.stopPropagation();
        cursore = cursore === 0 ? 1 : 0;
        aggiornaCursore();
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'a' || e.key === 'A') {
        e.stopPropagation();
        scegli(cursore + 1);
      } else if (e.key === 'Escape' || e.key === 'b' || e.key === 'B') {
        e.stopPropagation();
        scegli(seAnnulla); // B = equivale a "No"/annulla, come nei giochi
      }
    }
    document.addEventListener('keydown', suTastiera);
    righe[0].onclick = () => scegli(1);
    righe[1].onclick = () => scegli(2);
    cursore = 0;
    aggiornaCursore();
    _collegaScelta(overlay, {
      muovi: () => { cursore = cursore === 0 ? 1 : 0; aggiornaCursore(); },
      conferma: () => scegli(cursore + 1),
      annulla: () => scegli(seAnnulla),
    });
  });
}

/* ============================================================
   mostraSceltaLista — riquadro con N righe verticali + Annulla
   Ritorna Promise<indice 0-based | -1 se annullato>

   Ristilizzata (sess. 5 set 2026) insieme a mostraScelta: stesso motivo
   (era un modale "popup web" teal/rosa, niente a che vedere con
   Essentials) — qui la lista resta centrata invece che ancorata
   nell'angolo perché può avere molte voci (es. Riapprendi Mosse, fino
   a 19+ mosse candidate) e serve scorrere, cosa che la finestrella
   piccola di mostraScelta non permette. Stessa palette e font pixel
   della finestra di sistema, navigabile anche da tastiera.
   ============================================================ */

// descrizioni (opzionale, array parallelo a opzioni): se presente, mostra a
// fianco (sotto, col telefono dritto) la descrizione dell'opzione sotto cursore (HTML);
// col dito il primo tocco la fa leggere, il secondo sulla stessa riga la sceglie —
// richiesto per la schermata "dimentica una mossa" (sess. 29 set 2026),
// riusabile per qualunque altra lista che abbia senso descrivere.
// inEvidenza (HTML, opzionale): un riquadro fisso col bordo giallo, es. la mossa nuova.
function mostraSceltaLista(messaggio, opzioni, descrizioni, inEvidenza) {
  return new Promise(resolve => {
    let overlay = document.getElementById('overlay-scelta-lista');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'overlay-scelta-lista';
      overlay.style.cssText =
        'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2000;' +
        'display:flex;align-items:center;justify-content:center;';
      document.body.appendChild(overlay);
    }
    const conDescrizione = Array.isArray(descrizioni);
    const dritto = window.innerHeight > window.innerWidth;
    // Telefono di traverso: la finestra con le spiegazioni sta fra la croce e i tasti A/B.
    const lato = (id, quale) => { const e = document.getElementById(id), q = e && e.getClientRects().length && e.getBoundingClientRect(); return q ? q[quale] : 0; };
    const stretta = conDescrizione && !dritto && lato('dpad', 'width') > 0;
    overlay.style.paddingLeft = stretta ? lato('dpad', 'right') + 8 + 'px' : '0';
    overlay.style.paddingRight = stretta ? window.innerWidth - lato('btn-b', 'left') + 8 + 'px' : '0';
    const evidenza = inEvidenza ? `<div style="box-sizing:border-box;padding:7px 10px;margin-bottom:8px;text-align:left;font:12px/1.4 Arial,sans-serif;
                      background:rgba(0,0,0,.25);border:2px solid #ffcb05;border-radius:4px;">${inEvidenza}</div>` : '';
    overlay.innerHTML = `
      <div style="background:linear-gradient(180deg,#3858a8,#0c1840);
                  border:2px solid #f0f4ff;border-radius:2px;
                  box-sizing:border-box;padding:${stretta ? 10 : 16}px;max-width:${conDescrizione ? 640 : 420}px;width:${stretta ? 100 : 90}%;text-align:center;color:#f0f4ff;">
        <p style="margin:0 0 ${stretta ? 8 : 14}px;font-size:${stretta ? 12 : 14}px;line-height:1.5;
                  font-family:Arial,sans-serif;">${messaggio}</p>
        ${dritto || !conDescrizione ? evidenza : ''}
        <div style="display:flex;gap:10px;text-align:left;${conDescrizione && dritto ? 'flex-direction:column-reverse;' : ''}">
          ${conDescrizione ? `${dritto ? '' : `<div style="flex:1;min-width:0;">${evidenza}`}<div id="scelta-lista-descrizione" style="${dritto ? 'min-height:92px;' : 'min-height:84px;box-sizing:border-box;'}min-width:0;
                      background:rgba(0,0,0,.25);border:1px solid #4a5a8a;border-radius:4px;
                      padding:10px;font-family:Arial,sans-serif;font-size:12px;line-height:1.45;"></div>${dritto ? '' : '</div>'}` : ''}
          <div id="scelta-lista-righe" style="${conDescrizione && !dritto ? 'flex:1;min-width:0;' : 'width:100%;box-sizing:border-box;'}
                      display:flex;flex-direction:column;max-height:${stretta ? 66 : 40}vh;overflow-y:auto;"></div>
        </div>
      </div>`;
    const cont = overlay.querySelector('#scelta-lista-righe');
    const descBox = overlay.querySelector('#scelta-lista-descrizione');
    const tutte = [...opzioni, 'Annulla'];
    const righe = tutte.map((testo, i) => {
      const riga = document.createElement('div');
      riga.style.cssText = "padding:8px 10px;font-size:12px;cursor:pointer;text-align:left;" +
        "font-family:'Press Start 2P',monospace;color:#f0f4ff;";
      riga.innerHTML = `<span class="scelta-lista-cursore">&nbsp;&nbsp;</span>${testo}`;
      let giaScelta = true;
      riga.onpointerdown = (e) => { giaScelta = !conDescrizione || e.pointerType === 'mouse' || cursore === i || i === opzioni.length; };
      riga.onclick = () => { if (giaScelta) scegli(i); else { cursore = i; aggiornaCursore(); } };
      riga.onpointerenter = (e) => { if (conDescrizione && e.pointerType === 'mouse') { cursore = i; aggiornaCursore(); } };
      cont.appendChild(riga);
      return riga;
    });

    let cursore = 0;
    function aggiornaCursore() {
      righe.forEach((r, i) => {
        const sel = i === cursore;
        r.style.color = sel ? '#ffcb05' : '#f0f4ff';
        r.querySelector('.scelta-lista-cursore').textContent = sel ? '▶ ' : '  ';
      });
      righe[cursore].scrollIntoView({ block: 'nearest' });
      if (descBox) descBox.innerHTML = (cursore < descrizioni.length) ? (descrizioni[cursore] || '') : 'Torna indietro senza cambiare niente.';
    }
    function scegli(i) {
      overlay.style.display = 'none';
      _collegaScelta(overlay, null);
      document.removeEventListener('keydown', suTastiera);
      resolve(i === tutte.length - 1 ? -1 : i);
    }
    function suTastiera(e) {
      // stopPropagation: stesso motivo di mostraScelta qui sopra, senza il
      // listener globale (isA/isB/isStart) reagirebbe alla stessa pressione.
      if (e.key === 'ArrowUp') { e.stopPropagation(); cursore = (cursore - 1 + tutte.length) % tutte.length; aggiornaCursore(); }
      else if (e.key === 'ArrowDown') { e.stopPropagation(); cursore = (cursore + 1) % tutte.length; aggiornaCursore(); }
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'a' || e.key === 'A') { e.stopPropagation(); scegli(cursore); }
      else if (e.key === 'Escape' || e.key === 'b' || e.key === 'B') { e.stopPropagation(); scegli(tutte.length - 1); }
    }
    document.addEventListener('keydown', suTastiera);
    aggiornaCursore();
    overlay.style.display = 'flex';
    _collegaScelta(overlay, {
      muovi: (dy) => { cursore = (cursore + dy + tutte.length) % tutte.length; aggiornaCursore(); },
      conferma: () => scegli(cursore),
      annulla: () => scegli(tutte.length - 1),
    });
  });
}

// Cura completa della squadra (HP + stati alterati + PP) — usata dal gauntlet
function curaCompletaSquadra() {
  stato.squadra.forEach(p => {
    p.hpAttuale = p.hpMax;
    p.condizione = null;
    if (p.mosse) p.mosse.forEach(m => { m.pp = m.ppMax; });
  });
}

/* ============================================================
   LABORATORIO DEL PROFESSORE — scelta dello starter (F7)
   ============================================================ */

function scegliGenerazione() {
  return new Promise(resolve => {
    const overlay = document.getElementById('overlay-starter');
    const titolo = document.getElementById('starter-titolo');
    const cont = document.getElementById('starter-scelte');

    titolo.textContent = 'Da quale generazione viene il tuo starter?';
    cont.innerHTML = '';
    overlay.classList.remove('nascosto');

    for (const gen of [1, 2, 3]) {
      const nomi = STARTER_PER_GEN[gen].map(s => s.nome).join(' · ');
      const card = document.createElement('button');
      card.className = 'card-starter';
      card.innerHTML = `<b>${GEN_NOMI[gen]}</b><div class="gen-trio">${nomi}</div>`;
      card.addEventListener('click', () => resolve(gen));
      cont.appendChild(card);
    }
  });
}

function scegliStarter(gen) {
  return new Promise(resolve => {
    const overlay = document.getElementById('overlay-starter');
    const titolo = document.getElementById('starter-titolo');
    const cont = document.getElementById('starter-scelte');

    titolo.textContent = 'Scegli il tuo primo Pokémon!';
    cont.innerHTML = '<p class="menu-vuoto">Il Professore prepara le Poké Ball…</p>';

    (async () => {
      try {
        const opzioni = STARTER_PER_GEN[gen];
        const dati = [];
        for (const s of opzioni) {
          dati.push(await PokeAPI.getPokemon(s.id));
        }
        cont.innerHTML = '';
        opzioni.forEach((opzione, i) => {
          const d = dati[i];
          const nome = d.nome.charAt(0).toUpperCase() + d.nome.slice(1);
          const tipi = d.tipi.map(t =>
            `<span class="tipo-badge" style="background:${TIPO_COLORI[t] || '#888'}">${TIPO_NOMI[t] || t}</span>`
          ).join(' ');
          const card = document.createElement('button');
          card.className = 'card-starter';
          card.innerHTML = `<img src="${d.sprite.fronte}" alt="${nome}"><b>${nome}</b><div>${tipi}</div>`;
          card.addEventListener('click', () => {
            overlay.classList.add('nascosto');
            resolve(opzione);
          });
          cont.appendChild(card);
        });
      } catch (err) {
        console.error('[Lab] Errore nel caricare gli starter:', err);
        overlay.classList.add('nascosto');
        resolve(null);
      }
    })();
  });
}

async function interagisciLaboratorio() {
  if (stato.incontroAttivo || dialogoInCorso) return;

  const distanza = GameMap.distanzaMetri(stato.posizione, LABORATORIO);
  if (distanza > 120) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati al laboratorio!`);
    return;
  }

  if (stato.flags && stato.flags.starterScelto) {
    // Finché non hai scelto con chi lottare (vedi spiegaDifficoltaOak), il
    // Professore ripete SEMPRE la spiegazione della difficoltà — puoi
    // tornare a parlargli quante volte vuoi (richiesta esplicita di Luca).
    if (!stato.flags.difficoltaScelta) {
      await spiegaDifficoltaOak();
      return;
    }
    // Dopo la Lega (19 ott 2026, richiesta esplicita di Luca): il
    // Professore ha saputo della vittoria (e che hai battuto i suoi
    // nipoti, i rivali) e regala la MN Sub, una tantum.
    // Bug corretto 26 ott 2026 (segnalato da Luca): il controllo leggeva
    // stato.mn.sub, che è il PERMESSO di usare Sub fuori lotta — dato già
    // da Genzano con mnDonata:'sub' MOLTO prima della Lega — quindi questo
    // ramo pensava "gliel'ho già data" e non regalava mai l'OGGETTO vero
    // (mn_sub mancava pure del tutto da OGGETTI, vedi js/data.js). Ora usa
    // un flag dedicato, indipendente dal permesso di Genzano.
    if (stato.flags.legaCompletata) {
      if (stato.flags.sub_data_da_castagno) {
        await mostraDialogo(PROFESSORE_NOME, [
          'Il tuo Pokédex è una meraviglia da studiare. Continua così, Campione!',
        ]);
        return;
      }
      await mostraDialogo(PROFESSORE_NOME, [
        'Campione! Mi hanno detto tutto. Dimmi, come procede col Pokédex?',
        'E ho saputo anche dell\'altra cosa... hai battuto pure i miei nipoti, eh? Me l\'hanno raccontata in lacrime.',
        'Mi hai reso fiero, davvero. Prendi questo come ringraziamento: la MN Sub. Ora potrai scendere anche dove la terra finisce e comincia l\'acqua.',
      ]);
      if (!stato.mn) stato.mn = {};
      stato.mn.sub = true; // defensivo: su un salvataggio vecchio senza Genzano gli dà comunque il permesso
      stato.flags.sub_data_da_castagno = true;
      _concediOggettoMN('sub');
      salvaPartita();
      aggiornaHUD();
      await mostraDialogo('🎁 MN Sub', ['Hai ottenuto la MN Sub!']);
      return;
    }
    await mostraDialogo(PROFESSORE_NOME, [
      'Oh, {bentornato|bentornata}! Come procede l\'avventura?',
      'Ricorda: la prima palestra è a FRASCATI, in fondo alla Via Tuscolana. Il Capopalestra Donnie usa Pokémon di tipo Erba.',
      'E passa dai Centri Pokémon 🏥 per curare la squadra: sono gratuiti!'
    ]);
    return;
  }

  // Sess. 1 ott 2026 (bug reale: capitava di ricevere DUE starter): la
  // schermata di scelta genere/starter (overlay-starter) non è un dialogo
  // normale (mostraDialogo), quindi non teneva bloccato il movimento da
  // sola — mostraDialogo sblocca il movimento appena chiude l'intro, PRIMA
  // che la scelta vera e propria inizi. In quella finestra si poteva
  // ripremere [A] vicino al Professore e far partire una seconda scelta in
  // parallelo (stato.flags.starterScelto è ancora false finché non finisce
  // la prima). Ora il movimento resta bloccato per TUTTA la sequenza, più
  // un lucchetto esplicito di sicurezza.
  if (interagisciLaboratorio._inCorso) return;
  interagisciLaboratorio._inCorso = true;
  GameMap.bloccaMovimento();
  try {
    await mostraDialogo(PROFESSORE_NOME, [
      '{Benvenuto|Benvenuta} nel mio laboratorio! Io sono il Prof. Castagno, studio i Pokémon dei Castelli Romani.',
      'Questo mondo è pieno di Pokémon selvatici: vivono nei prati, nei boschi, nei laghi vulcanici… ovunque!',
      'Per il tuo viaggio verso le 8 palestre dei Castelli ti serve un compagno fidato.',
      'Ho con me gli starter di TRE generazioni: Kanto, Johto e Hoenn. Scegli prima la generazione, poi il Pokémon. Scegli con il cuore!'
    ]);
    // mostraDialogo SBLOCCA il movimento da sola appena chiude (per ogni
    // altro dialogo normale va bene) — qui va ri-bloccato subito, altrimenti
    // si riapre esattamente la finestra del bug (vedi commento sopra).
    GameMap.bloccaMovimento();

    if (!stato.flags) stato.flags = {};
    const gen = await scegliGenerazione();
    const scelto = await scegliStarter(gen);
    if (!scelto) {
      mostraToast('⚠️ Errore di connessione: riprova a entrare nel laboratorio.');
      return;
    }

    let starter;
    try {
      starter = await Battle.creaIstanza(scelto.id, LIVELLO_STARTER);
      segnaPokedex(starter.id, starter.nome, starter.sprite && starter.sprite.fronte, true);
    } catch (err) {
      console.error('[Lab] Errore nel creare lo starter:', err);
      mostraToast('⚠️ Errore di connessione: riprova a entrare nel laboratorio.');
      return;
    }

    stato.squadra.push(starter);
    stato.zaino.pokeball = (stato.zaino.pokeball || 0) + 10;
    stato.zaino.pozione  = (stato.zaino.pozione  || 0) + 5;
    stato.flags.starterScelto   = true;
    stato.flags.pokedexRicevuto = true;
    // Sess. 13 ott 2026 (Villa Torlonia): ricordiamo l'id BASE dello starter
    // originale — serve a infoStarterGiocatore() per sapere gen/tipo senza
    // dover indovinare dalla squadra attuale (che può aver cambiato ordine).
    stato.starterBaseId = scelto.id;

    // DUE rivali (richiesta esplicita di Luca, sess. 22 set 2026): uno a
    // destra (uomo, Green — starter DEBOLE contro il tuo → modalità FACILE se
    // lo sfidi), uno a sinistra (donna, Blue — starter FORTE contro il tuo →
    // modalità DIFFICILE). Le due generazioni "avanzate" (quelle diverse
    // dalla tua) vanno una a testa, così risultano sempre 3 Pokémon di 3
    // generazioni diverse in totale. Niente più lotta automatica qui: il
    // giocatore sceglierà lui chi sfidare (vedi spiegaDifficoltaOak/
    // interagisciRivaleDebole/interagisciRivaleForte).
    const generazioniRimanenti = [1, 2, 3].filter(g => g !== gen);
    const genDebole = generazioniRimanenti[0];
    const genForte  = generazioniRimanenti[1];
    const tipoDebole = DEBOLE_TIPO[scelto.tipo];
    const tipoForte  = CONTRO_TIPO[scelto.tipo];
    const starterDebole = STARTER_PER_GEN[genDebole].find(s => s.tipo === tipoDebole);
    const starterForte  = STARTER_PER_GEN[genForte].find(s => s.tipo === tipoForte);
    stato.duoRivali = {
      debole: { nome: RIVALE_NOME,       idStarter: starterDebole.id, nomeStarter: starterDebole.nome, gen: genDebole },
      forte:  { nome: RIVALE_NOME_FORTE, idStarter: starterForte.id,  nomeStarter: starterForte.nome,  gen: genForte  },
    };
    salvaPartita();
    aggiornaHUD();

    await mostraDialogo(PROFESSORE_NOME, [
      `Ottima scelta! ${starter.nome} e tu farete grandi cose insieme!`,
      'Prendi anche questo POKÉDEX: registra ogni Pokémon che incontri.',
      'E queste ti serviranno: 10 POKÉ BALL e 5 POZIONI. Le trovi nella Borsa (tasto START).',
      'Un consiglio: premi START e apri la GUIDA. Lì ti dice come capire i Pokémon più forti, come catturarli e come farli evolvere.',
      'Aspetta, non andartene subito: ho ancora una cosa importante da dirti!'
    ]);
    // Niente lotta qui: il Professore ti spiega la scelta della difficoltà
    // al primo passo che farai (vedi il trigger in alPasso, app.js).
  } finally {
    interagisciLaboratorio._inCorso = false;
    if (!stato.incontroAttivo) GameMap.sbloccaMovimento();
  }
}

/* ============================================================
   VILLA TORLONIA (Frascati Est) — Signor Torlonia (sess. 13 ott 2026)
   Richiesta esplicita di Luca: dopo aver battuto tutti e 6 gli allenatori
   della villa, Torlonia chiede di vedere lo starter. Se è al suo stadio
   finale (3°), regala un secondo starter LIVELLO 5, PRESO DALLA STESSA
   GENERAZIONE scelta all'inizio:
     - se lo starter originale NON era di Fuoco → regala direttamente quello
       di Fuoco della stessa generazione (unico candidato, nessuna scelta).
     - se lo starter originale ERA di Fuoco → lascia scegliere tra gli
       ALTRI DUE della stessa generazione (a Torlonia il Fuoco non serve).
   ============================================================ */

const VILLA_TORLONIA_TRAINER_IDS = [
  'villa_torlonia_1', 'villa_torlonia_2', 'villa_torlonia_3',
  'villa_torlonia_4', 'villa_torlonia_5', 'villa_torlonia_6',
];

// Ricostruisce gen/tipo/stadio dello starter originale del giocatore.
// Usa stato.starterBaseId (salvataggi nuovi); sui salvataggi vecchi (senza
// quel campo) lo ricostruisce scandendo la squadra contro STARTER_PER_GEN.
function infoStarterGiocatore() {
  let baseId = stato.starterBaseId;
  if (!baseId) {
    for (const g of [1, 2, 3]) {
      for (const s of STARTER_PER_GEN[g]) {
        const finale = STARTER_FINALE[s.id];
        if ((stato.squadra || []).some(p => p.id === s.id || p.id === s.id + 1 || p.id === finale)) {
          baseId = s.id;
          break;
        }
      }
      if (baseId) break;
    }
  }
  if (!baseId) return null;
  let gen = null, tipo = null;
  for (const g of [1, 2, 3]) {
    const s = STARTER_PER_GEN[g].find(x => x.id === baseId);
    if (s) { gen = g; tipo = s.tipo; break; }
  }
  if (!gen) return null;
  const finale = STARTER_FINALE[baseId];
  const evoluto = (stato.squadra || []).some(p => p.id === finale);
  return { baseId, gen, tipo, finale, evoluto };
}

// Variante di scegliStarter() che accetta un elenco di opzioni esplicito
// invece di derivarlo da una generazione — serve alla scelta tra i due
// starter non-Fuoco regalati da Torlonia (stesso overlay, stesso stile).
function scegliStarterOpzioni(opzioni, titoloTesto) {
  return new Promise(resolve => {
    const overlay = document.getElementById('overlay-starter');
    const titolo = document.getElementById('starter-titolo');
    const cont = document.getElementById('starter-scelte');

    titolo.textContent = titoloTesto || 'Scegli il tuo regalo!';
    cont.innerHTML = '<p class="menu-vuoto">Il Signor Torlonia prepara le Poké Ball…</p>';
    overlay.classList.remove('nascosto');

    (async () => {
      try {
        const dati = [];
        for (const s of opzioni) dati.push(await PokeAPI.getPokemon(s.id));
        cont.innerHTML = '';
        opzioni.forEach((opzione, i) => {
          const d = dati[i];
          const nome = d.nome.charAt(0).toUpperCase() + d.nome.slice(1);
          const tipi = d.tipi.map(t =>
            `<span class="tipo-badge" style="background:${TIPO_COLORI[t] || '#888'}">${TIPO_NOMI[t] || t}</span>`
          ).join(' ');
          const card = document.createElement('button');
          card.className = 'card-starter';
          card.innerHTML = `<img src="${d.sprite.fronte}" alt="${nome}"><b>${nome}</b><div>${tipi}</div>`;
          card.addEventListener('click', () => {
            overlay.classList.add('nascosto');
            resolve(opzione);
          });
          cont.appendChild(card);
        });
      } catch (err) {
        console.error('[Torlonia] Errore nel caricare le opzioni:', err);
        overlay.classList.add('nascosto');
        resolve(null);
      }
    })();
  });
}

async function regalaStarterTorlonia(opzione, righeFinali) {
  if (stato.squadra.length >= 6) {
    mostraToast('⚠️ La tua squadra è piena: libera un posto e torna a parlare col Signor Torlonia.');
    return;
  }
  let mostro;
  try {
    mostro = await Battle.creaIstanza(opzione.id, LIVELLO_STARTER);
    segnaPokedex(mostro.id, mostro.nome, mostro.sprite && mostro.sprite.fronte, true);
  } catch (err) {
    console.error('[Torlonia] Errore nel creare il regalo:', err);
    mostraToast('⚠️ Errore di connessione: riprova a riparlare col Signor Torlonia.');
    return;
  }
  stato.squadra.push(mostro);
  if (!stato.flags) stato.flags = {};
  stato.flags.torloniaRegaloRicevuto = true;
  // Sess. 14 ott 2026 (quest Castagnoli/Baso a Rocca di Papa): serve
  // ricordare QUALE tipo ha dato Torlonia, insieme al tipo dello starter
  // originale — Baso userà i due per capire il terzo tipo "mancante" da
  // offrire lui stesso (vedi interagisciBaso).
  stato.torloniaTipoDato = opzione.tipo;
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo('Signor Torlonia', righeFinali);
}

async function interagisciSignorTorlonia() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  GameMap.bloccaMovimento();
  try {
    const battuti = stato.allenatoriBattuti || [];
    const tuttiBattuti = VILLA_TORLONIA_TRAINER_IDS.every(id => battuti.includes(id));
    if (!tuttiBattuti) {
      await mostraDialogo('Signor Torlonia', [
        'Ho sentito dire che ti alleni nei miei giardini.',
        'Prima di parlare, però, voglio vedere come te la cavi: sconfiggi tutti gli ospiti che si allenano qui alla villa!',
      ]);
      return;
    }

    if (stato.flags && stato.flags.torloniaRegaloRicevuto) {
      await mostraDialogo('Signor Torlonia', [
        'Spero che il mio piccolo dono ti sia stato utile. Torna a trovarmi quando vuoi!',
      ]);
      return;
    }

    await mostraDialogo('Signor Torlonia', [
      'Complimenti, hai sconfitto tutti i miei ospiti! Fammi un po\' vedere il tuo Pokémon starter...',
    ]);

    const info = infoStarterGiocatore();
    if (!info || !info.evoluto) {
      await mostraDialogo('Signor Torlonia', [
        'Mh, non è ancora al suo stadio finale. Fatti rivedere quando sarà cresciuto del tutto!',
      ]);
      return;
    }

    if (info.tipo !== 'fire') {
      const fuocoBase = STARTER_PER_GEN[info.gen].find(s => s.tipo === 'fire');
      await regalaStarterTorlonia(fuocoBase, [
        `Visto che hai già scelto bene, qui a Villa Torlonia ho anche degli esemplari di ${fuocoBase.nome}: prendine uno, a me non serve!`,
      ]);
    } else {
      const altri = STARTER_PER_GEN[info.gen].filter(s => s.tipo !== 'fire');
      await mostraDialogo('Signor Torlonia', [
        'Visto che hai già uno starter di Fuoco, scegli pure uno di questi due: a me non servono.',
      ]);
      const scelto = await scegliStarterOpzioni(altri, 'Scegli il tuo regalo!');
      if (scelto) {
        await regalaStarterTorlonia(scelto, ['Ottima scelta, portalo con cura!']);
      }
    }
  } finally {
    if (!stato.incontroAttivo) GameMap.sbloccaMovimento();
  }
}

/* ============================================================
   SIGNOR TUSCOLO (Bosco del Signor Tuscolo, Monte Porzio — 19 ott 2026)
   Dopo aver battuto tutti i 10 allenatori del bosco, regala uno starter
   a scelta tra TUTTI quelli che non hai ancora (le 3 generazioni, 9 in
   tutto — non solo quelli della tua generazione come Torlonia/Baso).
   Stesso sprite del Signor Torlonia (richiesta esplicita di Luca).
   ============================================================ */

const BOSCO_TUSCOLO_TRAINER_IDS = [
  'bosco_tuscolo_1', 'bosco_tuscolo_2', 'bosco_tuscolo_3', 'bosco_tuscolo_4',
  'bosco_tuscolo_5', 'bosco_tuscolo_6', 'bosco_tuscolo_7', 'bosco_tuscolo_8',
  'bosco_tuscolo_9', 'bosco_tuscolo_10',
];

// Tutti i 9 starter (3 generazioni) che il giocatore NON ha ancora in
// squadra, in nessuno dei 3 stadi — stessa logica di infoStarterGiocatore,
// estesa a tutte le generazioni invece che solo a quella di partenza.
function starterNonPosseduti() {
  const risultato = [];
  for (const g of [1, 2, 3]) {
    for (const s of STARTER_PER_GEN[g]) {
      const finale = STARTER_FINALE[s.id];
      const posseduto = (stato.squadra || []).some(
        p => p.id === s.id || p.id === s.id + 1 || p.id === finale
      );
      if (!posseduto) risultato.push(s);
    }
  }
  return risultato;
}

async function regalaStarterTuscolo(opzione) {
  if (stato.squadra.length >= 6) {
    mostraToast('⚠️ La tua squadra è piena: libera un posto e torna a parlare col Signor Tuscolo.');
    return;
  }
  let mostro;
  try {
    mostro = await Battle.creaIstanza(opzione.id, LIVELLO_STARTER);
    segnaPokedex(mostro.id, mostro.nome, mostro.sprite && mostro.sprite.fronte, true);
  } catch (err) {
    console.error('[Tuscolo] Errore nel creare il regalo:', err);
    mostraToast('⚠️ Errore di connessione: riprova a riparlare col Signor Tuscolo.');
    return;
  }
  stato.squadra.push(mostro);
  if (!stato.flags) stato.flags = {};
  stato.flags.tuscoloRegaloRicevuto = true;
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo('Signor Tuscolo', [`Ottima scelta! Portalo con te con cura.`]);
}

/* ============================================================
   SEVERO — donatore MN Cascata a Percorso 10 (19 ott 2026, richiesta
   esplicita di Luca). Sprite riciclato del Prof. Castagno, ma è un
   personaggio diverso: un ex Campione in pensione. Prima della Lega ha
   solo un indizio, dopo averla vinta racconta la sua storia e dona la MN.
   ============================================================ */
async function interagisciDonatoreCascata() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  GameMap.bloccaMovimento();
  try {
    if (!stato.flags || !stato.flags.legaCompletata) {
      await mostraDialogo('Severo', [
        'Mh. Ti guardo camminare e riconosco quello sguardo... ce l\'hai anche tu, lo sguardo di chi non si accontenta.',
        'Io, alla tua età, ero già arrivato in fondo. Ma questo non te lo dico ora: torna quando avrai visto la Lega con i tuoi occhi.',
      ]);
      return;
    }

    if (stato.mn && stato.mn.cascata) {
      await mostraDialogo('Severo', [
        'L\'acqua scende sempre verso il basso, ma chi sa usarla bene può anche farla risalire. Non dimenticarlo.',
      ]);
      return;
    }

    await mostraDialogo('Severo', [
      'Allora è vero. Sei tu il nuovo Campione dei Castelli.',
      'Tanti anni fa, prima che tu nascessi, quella Lega l\'ho vinta io. Avevo la tua stessa età, e pensavo che sarebbe durato per sempre.',
      'Invece passano gli anni, le ginocchia cedono, e un giorno ti ritrovi qui, a Percorso 10, a chiederti se tutto quello che hai costruito abbia lasciato qualcosa a chi verrà dopo.',
      'Ho passato anni a cercare qualcuno a cui lasciare in eredità quello che ho imparato. Allenatore dopo allenatore, nessuno mi convinceva davvero.',
      'Tu invece sì. Hai quello sguardo. Lo sguardo di chi non si accontenta mai, nemmeno da Campione.',
      'Prendi questo. È la Cascata: io la usavo per risalire i torrenti più impetuosi dei Castelli, quando ancora avevo gambe per farlo.',
      'Portala con onore. E quando anche tu sarai vecchio come me, spero che tu trovi qualcuno a cui lasciarla.',
    ]);

    if (!stato.mn) stato.mn = {};
    stato.mn.cascata = true;
    _concediOggettoMN('cascata');
    salvaPartita();
    aggiornaHUD();
    await mostraDialogo('🎁 MN Cascata', [
      'Hai ottenuto la MN Cascata!',
      'Ora puoi risalire le cascate che blocchi il cammino in giro per i Castelli.',
    ]);
  } finally {
    if (!stato.incontroAttivo) GameMap.sbloccaMovimento();
  }
}

/* ============================================================
   AMINTORE — guardia di Borgata Tuscolana (19 ott 2026, richiesta
   esplicita di Luca). Presente dall'inizio del gioco con una battuta
   qualsiasi, ottiene la battuta speciale dopo aver vinto la Lega.
   ============================================================ */
async function interagisciGuardiaBorgata() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  GameMap.bloccaMovimento();
  try {
    if (!stato.flags || !stato.flags.legaCompletata) {
      await mostraDialogo('Claudio', [
        'Stacce {attento|attenta} là fuori, {ragazzo|ragazza}. Sti Castelli so\' pieni de insidie.',
      ]);
      return;
    }
    await mostraDialogo('Claudio', [
      'Ao, ma sei tu? Ao, nun ce posso crede.',
      'Ehi tu, campione! Nun te davo manco un euro, sembravi un fallito co\' quella faccia.',
      'Senti, è venuto er Professore poco fa: te sta a cercà, ha detto che vuole parlatte subito. Vacce prima che se scorda.',
    ]);
  } finally {
    if (!stato.incontroAttivo) GameMap.sbloccaMovimento();
  }
}

async function interagisciSignorTuscolo() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  GameMap.bloccaMovimento();
  try {
    const battuti = stato.allenatoriBattuti || [];
    const tuttiBattuti = BOSCO_TUSCOLO_TRAINER_IDS.every(id => battuti.includes(id));
    if (!tuttiBattuti) {
      await mostraDialogo('Signor Tuscolo', [
        'Questo bosco porta il mio nome, e i miei allenatori lo sorvegliano.',
        'Battili tutti e dieci, poi torna a parlarmi: avrò un bel regalo per te.',
        'Attento però: è una sfida a sequenza unica! Se esci dal bosco per qualsiasi motivo prima di avermi parlato — anche solo per curarti — tutti quelli già battuti torneranno a sfidarti.',
      ]);
      return;
    }

    if (stato.flags && stato.flags.tuscoloRegaloRicevuto) {
      await mostraDialogo('Signor Tuscolo', [
        'Spero che il mio dono ti sia utile nel tuo viaggio. A presto!',
      ]);
      return;
    }

    await mostraDialogo('Signor Tuscolo', [
      '{Bravo|Brava}! Hai battuto proprio tutti quanti, complimenti davvero.',
    ]);

    const opzioni = starterNonPosseduti();
    if (opzioni.length === 0) {
      await mostraDialogo('Signor Tuscolo', [
        'Hai già tutti gli starter dei Castelli... non ho più niente da offrirti!',
      ]);
      return;
    }

    const scelto = await scegliStarterOpzioni(opzioni, 'Scegli uno starter che non hai ancora!');
    if (scelto) await regalaStarterTuscolo(scelto);
  } finally {
    if (!stato.incontroAttivo) GameMap.sbloccaMovimento();
  }
}

/* ============================================================
   BASO — consiglio su Monte Cavo + secondo regalo starter
   (sess. 14 ott 2026, richiesta esplicita di Luca)
   Tre condizioni, in ordine:
     1) tutti i Castagnoli di Rocca di Papa (+ il capo) sconfitti
     2) lo starter del Signor Torlonia già ricevuto
     3) Articuno già catturato (scoperto andando a Monte Cavo dietro il
        suo consiglio) — finché non lo è, ripete/rinforza il suggerimento
   A quel punto si comporta come Torlonia: offre lo starter del TERZO tipo
   (quello che non hai già tra l'originale e quello di Torlonia), stavolta
   a scelta tra tutte e 3 le generazioni per quel tipo.
   ============================================================ */

const CASTAGNOLI_TRAINER_IDS = [
  'Rocca_di_papa_1', 'Rocca_di_papa_2', 'Rocca_di_papa_3',
  'Rocca_di_papa_4', 'Rocca_di_papa_5', 'Rocca_di_papa_capo',
];

async function interagisciBaso() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  GameMap.bloccaMovimento();
  try {
    const battuti = stato.allenatoriBattuti || [];
    const castagnoliFatti = CASTAGNOLI_TRAINER_IDS.every(id => battuti.includes(id));
    const haStarterTorlonia = !!(stato.flags && stato.flags.torloniaRegaloRicevuto);

    if (!castagnoliFatti || !haStarterTorlonia) {
      await mostraDialogo('Baso', [
        'Qui a Rocca di Papa ci si allena sodo, sulla pietra viva del Vulcano Laziale.',
      ]);
      return;
    }

    const articunoCatturato = !!(stato.pokedex && stato.pokedex[144] && stato.pokedex[144].catturato);
    if (!articunoCatturato) {
      if (!stato.flags.baso_consiglio_montecavo_dato) {
        stato.flags.baso_consiglio_montecavo_dato = true;
        salvaPartita();
        await mostraDialogo('Baso', [
          'Hai dato una mano ai Castagnoli e hai già uno starter in più: mi sa che sei {pronto|pronta}.',
          'Fatti un giro a Monte Cavo, se ne hai il coraggio. Lassù ci sono Pokémon che non vedrai da nessun\'altra parte.',
        ]);
      } else {
        await mostraDialogo('Baso', [
          'Cerca meglio a Monte Cavo: ci sono Pokémon unici, ma bisogna saperli trovare.',
        ]);
      }
      return;
    }

    if (stato.flags.baso_regalo_ricevuto) {
      await mostraDialogo('Baso', [
        'Allora ce l\'hai fatta davvero, eh? Monte Cavo non perdona i deboli. Sono fiero di te.',
      ]);
      return;
    }

    const info = infoStarterGiocatore();
    if (!info || !stato.torloniaTipoDato) {
      // Salvataggi vecchi senza queste informazioni: niente regalo, solo complimenti.
      await mostraDialogo('Baso', [
        'Sei {tornato|tornata} da Monte Cavo {tutto intero|tutta intera}: vuol dire che sei forte sul serio. Complimenti!',
      ]);
      return;
    }
    const TIPI = ['fire', 'grass', 'water'];
    const tipoMancante = TIPI.find(t => t !== info.tipo && t !== stato.torloniaTipoDato);
    if (!tipoMancante) {
      await mostraDialogo('Baso', [
        'Sei {tornato|tornata} da Monte Cavo {tutto intero|tutta intera}: vuol dire che sei forte sul serio. Complimenti!',
      ]);
      return;
    }

    await mostraDialogo('Baso', [
      'Sei {tornato vivo|tornata viva} da Monte Cavo: hai dimostrato quello che dovevi dimostrare.',
      'Anche a me piace premiare chi se lo merita, come fa il Signor Torlonia. Dai un\'occhiata a questi tre, scegline uno: sono tutti forti a modo loro.',
    ]);
    const opzioni = TIPI_PER_STARTER_TUTTE_GEN(tipoMancante);
    const scelto = await scegliStarterOpzioni(opzioni, 'Scegli il tuo regalo!');
    if (!scelto) return;
    if (stato.squadra.length >= 6) {
      mostraToast('⚠️ La tua squadra è piena: libera un posto e torna a parlare con Baso.');
      return;
    }
    let mostro;
    try {
      mostro = await Battle.creaIstanza(scelto.id, LIVELLO_STARTER);
      segnaPokedex(mostro.id, mostro.nome, mostro.sprite && mostro.sprite.fronte, true);
    } catch (err) {
      console.error('[Baso] Errore nel creare il regalo:', err);
      mostraToast('⚠️ Errore di connessione: riprova a riparlare con Baso.');
      return;
    }
    stato.squadra.push(mostro);
    stato.flags.baso_regalo_ricevuto = true;
    salvaPartita();
    aggiornaHUD();
    await mostraDialogo('Baso', ['Portalo con te, e fanne buon uso!']);
  } finally {
    if (!stato.incontroAttivo) GameMap.sbloccaMovimento();
  }
}

// Le 3 varianti (una per generazione) di un tipo di starter specifico —
// usata da interagisciBaso per il terzo regalo, l'unico che permette la
// scelta tra TUTTE e 3 le generazioni invece che la sola generazione del
// giocatore (Torlonia) — serve a coprire il tipo che davvero manca.
function TIPI_PER_STARTER_TUTTE_GEN(tipo) {
  return [1, 2, 3].map(g => STARTER_PER_GEN[g].find(s => s.tipo === tipo)).filter(Boolean);
}

// Spiegazione della difficoltà, data dal Prof. Castagno (richiesta esplicita
// di Luca): scatta da sola al primo passo dopo aver scelto lo starter, e si
// ripete IDENTICA ogni volta che gli riparli finché non scegli un rivale —
// "non c'è limite" a quante volte puoi farti rispiegare la cosa.
// Modalità difficile (item 10, richiesta esplicita di Luca, 9 ott 2026):
// all'ingresso di ogni palestra si può usare solo una parte della squadra,
// dal primo allenatore al Capopalestra. Chiave = MAPPE[...] dell'interno
// della palestra. 3 Pokémon fino alla 4ª palestra, 4 fino alla 6ª, 6 (tutta
// la squadra, nessun limite reale) dalla 7ª in poi.
const LIMITE_SQUADRA_PALESTRA_DIFFICILE = {
  palestra_frascati: 3,
  palestra_grottaferrata_interno: 3,
  interno_palestra_moro: 3,            // Marino
  palestra_monteporzio_interno: 3,
  interno_palestra_rocco: 4,           // Rocca di Papa
  palestra_albano_interno: 4,
  palestra_ariccia_interno: 6,
  palestra_genzano_interno: 6,
};

// Entrando in una palestra in modalità difficile con più Pokémon del
// limite: i Pokémon in eccesso (gli ULTIMI della squadra, in ordine)
// restano "a casa" per tutta la visita — spostati in un Box temporaneo
// invece che nello zaino/box normale, per non confonderli con un
// deposito vero. Tornano in squadra automaticamente appena si esce dalla
// palestra (in qualunque modo: porta normale o sconfitta/teletrasporto).
// Flag anti-doppio-scatto (bug dei "7 Pokémon in squadra", segnalato da
// Luca 10 ott 2026): caricaMappa() chiama questa funzione ad OGNI
// caricamento, e se per qualunque motivo scattasse due volte di fila per
// la stessa mappa mentre la schermata di scelta è ancora aperta (prima
// che il giocatore confermi, quindi prima che stato.squadraStashataGym
// venga scritto), la guardia "!stato.squadraStashataGym" non bastava a
// fermare una seconda apertura — da qui una possibile doppia conferma e
// uno stato corrotto. Questo flag blocca categoricamente i reingressi
// finché il giocatore non ha chiuso la schermata.
let _selezioneSquadraPalestraInCorso = false;

function _applicaLimiteSquadraPalestra(chiaveMappa) {
  if (!stato.flags) stato.flags = {};
  const limite = LIMITE_SQUADRA_PALESTRA_DIFFICILE[chiaveMappa];
  if (stato.difficolta === 'difficile' && limite && stato.squadra.length > limite &&
      !stato.squadraStashataGym) {
    if (_selezioneSquadraPalestraInCorso) {
      console.warn('[Squadra palestra] Richiamata _applicaLimiteSquadraPalestra mentre la selezione era già aperta — IGNORATA (era questo il bug dei 7 Pokémon?). chiave:', chiaveMappa, 'squadra:', stato.squadra.length);
      return;
    }
    console.log('[Squadra palestra] Apro selezione:', chiaveMappa, 'squadra attuale:', stato.squadra.length, 'limite:', limite);
    _selezioneSquadraPalestraInCorso = true;
    // Richiesta esplicita di Luca, 10 ott 2026: non si sceglie più in
    // automatico i primi N — una schermata dedicata (come per le mosse) fa
    // scegliere AL GIOCATORE quali portare.
    if (typeof GameMap !== 'undefined' && GameMap.apriSelezioneSquadraPalestra) {
      GameMap.bloccaMovimento();
      GameMap.apriSelezioneSquadraPalestra(chiaveMappa, limite);
    }
  } else if (chiaveMappa !== (stato.squadraStashataGym && stato.squadraStashataGym.mappa) &&
             stato.squadraStashataGym) {
    // Usciti dalla palestra (per qualunque strada, anche sconfitta): la
    // squadra torna come prima. Clamp difensivo: se per qualunque motivo
    // il totale supererebbe 6 (non dovrebbe mai succedere, ma il bug dei
    // 7 Pokémon dimostra che è già successo), l'eccesso va nel Box PC
    // invece di gonfiare la squadra — non deve più essere possibile vedere
    // "7 Pokémon in squadra".
    const unione = stato.squadra.concat(stato.squadraStashataGym.pokemon);
    console.log('[Squadra palestra] Restore:', chiaveMappa, 'squadra prima:', stato.squadra.length, '+ stash:', stato.squadraStashataGym.pokemon.length, '= totale:', unione.length);
    stato.squadra = unione.slice(0, 6);
    const eccesso = unione.slice(6);
    eccesso.forEach(p => { if (typeof depositaInBox === 'function') depositaInBox(p); });
    stato.squadraStashataGym = null;
    salvaPartita();
    if (eccesso.length > 0) {
      console.warn('[Squadra palestra] Overflow reale intercettato al restore:', eccesso.length, 'Pokémon spostati nel Box. Questa è la prova del bug — manda questo log a Claude.');
      if (typeof mostraToast === 'function') mostraToast(`⚠️ Avevi più di 6 Pokémon: ${eccesso.map(p => p.nome).join(', ')} spostati nel Box per sicurezza.`, 4000);
    } else if (typeof mostraToast === 'function') {
      mostraToast('⚔️ La tua squadra al completo ti aspettava fuori!', 2500);
    }
  }
}

// Richiamata da SelezionaSquadraPalestraScene (js/map.js) quando il
// giocatore conferma quali Pokémon portare in palestra. idxScelti = indici
// (nello stato.squadra ATTUALE) dei Pokémon scelti, in qualunque ordine li
// abbia selezionati — la squadra viene riordinata mettendo prima quelli
// scelti (stesso ordine relativo fra loro) e il resto va in stash.
function confermaSelezioneSquadraPalestra(chiaveMappa, idxScelti) {
  // Anti-doppia-conferma (stesso bug dei 7 Pokémon): se questa funzione
  // viene richiamata una seconda volta prima che il flag sia stato
  // ripulito (es. scena duplicata/doppio evento), stato.squadra è già
  // stato ridotto dalla prima chiamata — ignora la seconda invece di
  // leggere indici che non corrispondono più a niente.
  if (!_selezioneSquadraPalestraInCorso) {
    console.warn('[Squadra palestra] confermaSelezioneSquadraPalestra richiamata due volte — seconda chiamata IGNORATA.', chiaveMappa, idxScelti);
    return;
  }
  _selezioneSquadraPalestraInCorso = false;
  const scelti = idxScelti.map(i => stato.squadra[i]).filter(Boolean);
  const stashati = stato.squadra.filter((p, i) => !idxScelti.includes(i));
  stato.squadra = scelti;
  stato.squadraStashataGym = { pokemon: stashati, mappa: chiaveMappa };
  console.log('[Squadra palestra] Confermata:', chiaveMappa, 'in squadra:', scelti.length, 'in stash:', stashati.length);
  salvaPartita();
  aggiornaHUD();
  if (typeof GameMap !== 'undefined' && GameMap.sbloccaMovimento) GameMap.sbloccaMovimento();
  if (typeof mostraToast === 'function') {
    mostraToast(`⚔️ ${stashati.map(p => p.nome).join(', ')} ${stashati.length > 1 ? 'restano' : 'resta'} fuori finché non esci dalla palestra.`, 3500);
  }
}

async function spiegaDifficoltaOak() {
  if (!stato.duoRivali) return;
  const debole = stato.duoRivali.debole, forte = stato.duoRivali.forte;
  const nomeMioStarter = (stato.squadra[0] && stato.squadra[0].nome) || 'il tuo Pokémon';
  await mostraDialogo(PROFESSORE_NOME, [
    'Ehi, aspetta un momento! C\'è una cosa importante che devi sapere.',
    `Nel laboratorio trovi anche ${debole.nome} e ${forte.nome}: sono entrambi tuoi rivali, ma non sono la stessa sfida.`,
    `${debole.nome}, a destra, ha uno starter debole contro ${nomeMioStarter}: se sfidi LUI, giocherai in modalità FACILE.`,
    `${forte.nome}, a sinistra, ha invece uno starter forte contro ${nomeMioStarter}: se sfidi LEI, giocherai in modalità DIFFICILE.`,
    'La difficoltà segue i level cap di ogni palestra: non potrai mai superare il livello dell\'asso del prossimo Capopalestra (o del Campione, alla Lega) — cambia solo quanto sono agguerriti gli allenatori che incontri.',
    'In modalità DIFFICILE c\'è anche un\'altra regola: all\'ingresso di ogni palestra potrai scegliere SOLO una parte della tua squadra per affrontarla tutta, dal primo allenatore fino al Capopalestra — massimo 3 Pokémon fino alla 4ª palestra, 4 fino alla 6ª, 6 (tutta la squadra) dalla 7ª in poi.',
    'ATTENZIONE: una volta scelto chi sfidare, la decisione sarà DEFINITIVA — non potrai più tornare indietro!',
    'Prenditi tutto il tempo che vuoi: se vuoi che te lo rispieghi, basta che mi parli di nuovo.'
  ]);
}

// Doppia conferma Sì/No (richiesta esplicita di Luca) prima di sfidare uno
// dei due rivali: blocca per sempre la scelta di difficoltà e avvia la lotta.
// chi: 'debole' (Green, destra → FACILE) oppure 'forte' (Blue, sinistra → DIFFICILE).
async function _sceltaRivale(chi) {
  if (stato.incontroAttivo || dialogoInCorso) return;

  if (!stato.duoRivali) {
    const nomeFallback = chi === 'debole' ? RIVALE_NOME : RIVALE_NOME_FORTE;
    await mostraDialogo(nomeFallback, ['Prima vai a scegliere il tuo Pokémon dal Professore!']);
    return;
  }

  const dati = stato.duoRivali[chi];
  const difficolta = chi === 'debole' ? 'facile' : 'difficile';
  const etichettaDiff = chi === 'debole' ? 'FACILE' : 'DIFFICILE';

  if (stato.flags.difficoltaScelta) {
    // Non dovrebbe più capitare (l'NPC sparisce non appena la scelta è
    // fatta), ma per sicurezza mostriamo solo un flavor-text innocuo.
    await mostraDialogo(dati.nome, ['Ci vediamo lungo il cammino!']);
    return;
  }

  const conf1 = await mostraScelta(`Confermi difficoltà ${etichettaDiff}?`, 'Sì', 'No');
  if (conf1 !== 1) return;
  const conf2 = await mostraScelta(`Difficoltà ${etichettaDiff}, confermi?`, 'Sì', 'No');
  if (conf2 !== 1) return;

  stato.difficolta = difficolta;
  stato.flags.difficoltaScelta = true;
  stato.rivale = { nome: dati.nome, idStarter: dati.idStarter, nomeStarter: dati.nomeStarter, gen: dati.gen };

  // Modalità FACILE (richiesta esplicita di Luca, 2 dic 2026): mai nessun
  // level cap, da subito — 101 = i Pokémon possono salire fino a Lv.100.
  // In DIFFICILE il cap resta quello di palestra in palestra (invariato).
  if (difficolta === 'facile') stato.levelCap = 101;

  // Esperienza condivisa (sess. 29 set 2026, richiesta esplicita di Luca):
  // proposta una volta, proprio qui insieme alla scelta della difficoltà,
  // come funzione IN PIÙ se la si vuole — mai obbligatoria. Resta comunque
  // sempre attivabile/disattivabile in seguito dal menu Opzioni.
  const scambioExp = await mostraScelta(
    'Prima di partire: vuoi attivare l\'Esperienza Condivisa? I Pokémon in squadra guadagnano un po\' di EXP anche senza scendere in campo (il 55% di quella normale). Puoi cambiare idea quando vuoi dal menu Opzioni.',
    'Sì, attivala', 'No, grazie'
  );
  stato.opzioni = stato.opzioni || {};
  stato.opzioni.expCondivisa = (scambioExp === 1);
  salvaPartita();

  const nomeMioStarter = (stato.squadra[0] && stato.squadra[0].nome) || 'il tuo Pokémon';
  await mostraDialogo(dati.nome, [
    chi === 'debole'
      ? `Ehi, aspetta! Io sono ${dati.nome}, il nipote del Professore!`
      : `Aspetta un attimo! Io sono ${dati.nome}, la nipote del Professore!`,
    `Ho appena scelto anch'io il mio primo Pokémon: ${dati.nomeStarter}, da ${GEN_NOMI[dati.gen]}!`,
    chi === 'debole'
      ? `Il mio starter è debole contro ${nomeMioStarter}... ma non credere che sarà una passeggiata! 😏`
      : `E guarda caso è di tipo forte contro ${nomeMioStarter}… che sfortuna, eh? 😏`,
    'Forza, lotta di benvenuto! Qui e ora!'
  ]);

  stato.incontroAttivo = true;
  GameMap.bloccaMovimento();

  Battle.avvia({
    allenatore: {
      nome: dati.nome,
      sprite: spriteRivaleLotta(dati.nome),
      squadra: [{ id: dati.idStarter, livello: LIVELLO_STARTER }],
      premioSoldi: 500,
      dialogoSconfitta: 'Cosa?! Non è possibile!',
    },
    stato: stato,
    // Unico caso in tutto il gioco (richiesta esplicita di Luca): se perdi
    // QUESTA lotta resti lì nel laboratorio, niente teletrasporto al
    // Centro Pokémon — troppo presto in partita, non ha ancora senso.
    senzaTeleportSuSconfitta: true,
    onFine: async (esito) => {
      terminaIncontro(esito);
      if (esito === 'vittoria') {
        await mostraDialogo(dati.nome, [
          'Uffa! Era solo il riscaldamento, chiaro?',
          'Ci rincontreremo lungo il path, e la prossima volta non andrà così!'
        ]);
      } else if (esito === 'sconfitta') {
        await mostraDialogo(dati.nome, [
          'Ahah! Te l\'avevo detto!',
          'Allenati sul Percorso Tuscolana, poi riparliamone!'
        ]);
      }
      await mostraDialogo(PROFESSORE_NOME, [
        'Eheh, voi due diventerete grandi rivali, lo sento!',
        'Ora vai: segui la Via Tuscolana verso sud-est fino a FRASCATI e sfida la prima palestra. In bocca al lupo!'
      ]);
      // Piccola cutscene di congedo (richiesta esplicita, sia in vittoria
      // che in sconfitta): dissolvenza a nero e ritorno, poi ENTRAMBI i
      // rivali spariscono per davvero dal laboratorio (bug storico: "il
      // rivale post lotta non sparisce"). I due NPC nel .tmj/.tmx del lab
      // condividono la stessa condizione:"remoLabSparito" + gate:true
      // (compaiono finché il flag è falso, spariscono quando diventa vero).
      if (typeof GameMap !== 'undefined' && GameMap.fadeOutIn) await GameMap.fadeOutIn(500, 500, 400);
      stato.flags.remoLabSparito = true;
      stato.flags.BlueLabSparito = true;   // i due NPC del lab (Tiled) leggono un flag ciascuno: spariscono entrambi
      stato.flags.RedLabSparito = true;
      if (typeof GameMap !== 'undefined' && GameMap.rigeneraNpcMappa) GameMap.rigeneraNpcMappa();
      salvaPartita();
    }
  });
}

async function interagisciRivaleDebole() { await _sceltaRivale('debole'); }
async function interagisciRivaleForte()  { await _sceltaRivale('forte'); }

/* ============================================================
   PALESTRE — sfida al Capopalestra
   ============================================================ */

async function interagisciPalestra(idPalestra) {
  if (stato.incontroAttivo || dialogoInCorso) return;

  const palestra = PALESTRE.find(p => p.id === idPalestra);
  if (!palestra) return;

  const distanza = GameMap.distanzaMetri(stato.posizione, palestra);
  if (distanza > 120) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati alla palestra!`);
    return;
  }

  if (stato.medaglie.includes(palestra.id)) {
    mostraToast(`🏅 Hai già la ${palestra.medaglia || 'medaglia'} di ${palestra.comune}!`);
    return;
  }

  if (!palestra.capopalestra) {
    mostraToast('🚧 Questa palestra aprirà in una prossima fase di sviluppo!');
    return;
  }

  if (stato.medaglie.length < palestra.ordine - 1) {
    mostraToast(`🔒 Prima devi vincere la Palestra ${stato.medaglie.length + 1} del path!`);
    return;
  }

  if (!stato.squadra.some(p => p.hpAttuale > 0)) {
    mostraToast('I tuoi Pokémon sono esausti! Cura la squadra a un Centro Pokémon 🏥.');
    return;
  }

  // ── Scontro con il Rivale (se previsto prima di questa palestra) ──
  const tappa = RIVALE_TAPPE.find(t =>
    t.primaDiOrdine === palestra.ordine && !(stato.flags && stato.flags[t.flag]));
  if (tappa) {
    // Il nome mostrato segue chi hai scelto di sfidare nel laboratorio
    // (Green o Blue, sess. 22 set 2026): stato.rivale.nome è quello vero,
    // RIVALE_NOME resta solo un fallback difensivo (partite vecchie/salvataggi
    // creati prima di questa modifica, dove stato.rivale.nome non c'era ancora).
    const nomeRivale = (stato.rivale && stato.rivale.nome) || RIVALE_NOME;
    const idBase = (stato.rivale && stato.rivale.idStarter) || 255;
    const squadraRemo = tappa.squadra.map(m => ({
      id: m.id === 'starter1' ? idBase + 1 : (m.id === 'starter2' ? idBase + 2 : m.id),
      livello: m.livello
    }));

    await mostraDialogo(nomeRivale, tappa.dialogoIntro);

    stato.incontroAttivo = true;
    GameMap.bloccaMovimento();

    Battle.avvia({
      allenatore: {
        nome: nomeRivale,
        sprite: spriteRivaleLotta(nomeRivale),
        squadra: squadraRemo,
        premioSoldi: tappa.premioSoldi,
        dialogoSconfitta: tappa.dialogoSconfittaRemo,
      },
      stato: stato,
      onFine: async (esito) => {
        terminaIncontro(esito);
        if (esito === 'vittoria') {
          if (!stato.flags) stato.flags = {};
          stato.flags[tappa.flag] = true;
          salvaPartita();
          await mostraDialogo(nomeRivale, tappa.dialogoDopoVittoria);
        } else if (esito === 'sconfitta') {
          await mostraDialogo(nomeRivale, tappa.dialogoDopoSconfitta);
        }
      }
    });
    return;
  }

  // ── GAUNTLET: gregari sequenziali prima del capopalestra ──
  const gregari = palestra.gregari || [];
  if (!stato.gauntletPalestra[palestra.id]) {
    stato.gauntletPalestra[palestra.id] = { indice: 0 };
  }
  const gauntlet = stato.gauntletPalestra[palestra.id];

  if (gauntlet.indice < gregari.length) {
    const gregario = gregari[gauntlet.indice];

    // Recupero opzionale prima del combattimento (non al primo gregario)
    if (gauntlet.indice > 0) {
      const scelta = await mostraScelta(
        `Vuoi curarti prima di affrontare ${gregario.nome} (${gauntlet.indice + 1}/${gregari.length})?`,
        '💊 Sì, curati!',
        '⚔️ No, avanti!'
      );
      if (scelta === 1) curaCompletaSquadra();
    }

    await mostraDialogo(
      `${gregario.classe} ${gregario.nome}`,
      gregario.dialogoIntro
    );

    stato.incontroAttivo = true;
    GameMap.bloccaMovimento();

    Battle.avvia({
      allenatore: {
        nome: `${gregario.classe} ${gregario.nome}`,
        squadra: livelloPalestraDifficile(gregario.squadra, palestra.id, 'gregari', gregari.flatMap(x => x.squadra.map(v => v.livello))),
        premioSoldi: gregario.premioSoldi,
        dialogoSconfitta: gregario.dialogoSconfitta,
      },
      stato: stato,
      onFine: async (esito) => {
        terminaIncontro(esito);
        if (esito === 'vittoria') {
          stato.gauntletPalestra[palestra.id].indice += 1;
          salvaPartita();
          if (gregario.dialogoDopo) {
            await mostraDialogo(`${gregario.classe} ${gregario.nome}`, gregario.dialogoDopo);
          }
          // Richiama la funzione per il prossimo gregario (o il boss)
          await interagisciPalestra(idPalestra);
        }
        // In caso di sconfitta: il giocatore riparte dal Centro Pokémon e riprende
        // dall'indice salvato (non si riazzera il gauntlet)
      }
    });
    return;
  }

  // ── Tutti i gregari sconfitti: offri cura finale prima del capopalestra ──
  if (gregari.length > 0) {
    const sceltaFinale = await mostraScelta(
      `Hai superato tutti i gregari! Vuoi curarti prima di sfidare ${palestra.capopalestra.nome}?`,
      '💊 Sì, curati!',
      '⚔️ No, sfida il boss!'
    );
    if (sceltaFinale === 1) curaCompletaSquadra();
  }

  // ── Scontro col capopalestra ──
  await mostraDialogo(`${palestra.capopalestra.nome} — Palestra di ${palestra.comune}`,
    palestra.capopalestra.dialogoIntro);

  stato.incontroAttivo = true;
  GameMap.bloccaMovimento();

  Battle.avvia({
    allenatore: {
      nome: palestra.capopalestra.nome,
      sprite: spriteDaNomeLotta(palestra.capopalestra.nome),
      squadra: livelloPalestraDifficile(palestra.capopalestra.squadra, palestra.id, 'capo'),
      premioSoldi: palestra.capopalestra.premioSoldi,
      dialogoSconfitta: palestra.capopalestra.dialogoSconfitta,
    },
    stato: stato,
    onFine: (esito) => {
      terminaIncontro(esito);
      if (esito === 'vittoria') {
        // Reset gauntlet per questa palestra (così si può rifare in debug)
        delete stato.gauntletPalestra[palestra.id];
        vinciPalestra(palestra);
      }
    }
  });
}

// Bug segnalato da Luca (18 ott 2026): ottenere il PERMESSO di una MN
// (stato.mn.<nome> = true, usato per gli ostacoli sul campo) non metteva
// MAI l'oggetto corrispondente (mn_<nome>) nello zaino — quindi "Zaino →
// Insegna" non la trovava mai e non si poteva insegnare a nessun Pokémon.
// Da chiamare SEMPRE insieme a "stato.mn.<nome> = true", per ogni MN che ha
// una voce in OGGETTI (oggi: taglio/surf/volo/forza/cascata/spaccaroccia/sub).
function _concediOggettoMN(nomeMN) {
  const chiave = 'mn_' + nomeMN;
  if (typeof OGGETTI === 'undefined' || !OGGETTI[chiave]) {
    console.warn('[MN] Nessuna definizione OGGETTI.' + chiave + ' — nessun oggetto consegnato per "' + nomeMN + '".');
    return;
  }
  if (!stato.zaino[chiave]) {
    stato.zaino[chiave] = 1;
  }
}

// ── LEVEL CAP E TARATURA (14 dic 2026, richiesta di Luca) ──────────────────
// Modalità DIFFICILE: i Pokémon dei capopalestra e dei loro gregari non usano i
// livelli scritti nei dati, ma si calcolano dal level cap della palestra:
//   il margine sul cap CRESCE palestra dopo palestra (31 dic 2026, richiesta di Luca:
//   sesta, settima e ottava devono essere dei muri), vedi la tabella qui sotto:
//   capo = [più debole, asso], gregari = [più debole, più forte], sommati al cap.
//   Marino è l'eccezione, attenuata: a quel punto si trovano pochi Pokémon adatti
//   contro l'Acqua e lungo la strada ci sono solo 6 allenatori.
// In FACILE restano i livelli scritti nei dati (poi -2 come sempre, in battle.js).
const CAP_DOPO_OTTAVA_PALESTRA = 69;
const FASCE_PALESTRA_DIFFICILE = {
  1: { capo: [2, 4],   gregari: [-2, 1] },
  2: { capo: [3, 5],   gregari: [0, 2] },
  3: { capo: [1, 2],   gregari: [-2, 0] },
  4: { capo: [4, 6],   gregari: [0, 3] },
  5: { capo: [5, 7],   gregari: [0, 4] },
  6: { capo: [7, 9],   gregari: [1, 5] },
  7: { capo: [8, 10],  gregari: [2, 6] },
  8: { capo: [10, 11], gregari: [3, 7] },
};
function livelloPalestraDifficile(squadra, palestraId, ruolo, gruppoLivelli) {
  if (typeof stato === 'undefined' || stato.difficolta !== 'difficile' || !Array.isArray(squadra) || !squadra.length) return squadra;
  const pal = (typeof PALESTRE !== 'undefined') ? PALESTRE.find(p => p.id === palestraId) : null;
  if (!pal) return squadra;
  const f = FASCE_PALESTRA_DIFFICILE[pal.ordine];
  const [da, a] = ruolo === 'capo' ? (f ? f.capo : [5, 7]) : (f ? f.gregari : [0, 4]);
  const lo = pal.levelCap + da, hi = pal.levelCap + a;
  // intervallo "vecchio" su cui ripartire: quello del gruppo (tutti i gregari della palestra) o della sola squadra
  const livs = (gruppoLivelli && gruppoLivelli.length ? gruppoLivelli : squadra.map(v => v.livello));
  const mn = Math.min(...livs), mx = Math.max(...livs);
  return squadra.map(v => ({ ...v, livello: mx === mn ? hi : Math.round(lo + (v.livello - mn) * (hi - lo) / (mx - mn)) }));
}

async function vinciPalestra(palestra) {
  if (!stato.medaglie.includes(palestra.id)) stato.medaglie.push(palestra.id);

  // Palestre battute FUORI ORDINE (31 dic 2026, trovato col collaudo automatico): le prime
  // quattro e poi Rocca/Albano/Ariccia si raggiungono anche saltandone una. Il cap si conta
  // quindi dalle medaglie possedute (come nella migrazione al caricamento), mai dal numero
  // della palestra appena vinta: prima poteva schizzare in alto e poi RIABBASSARSI.
  // "prossima" (il consiglio su dove andare) è la prima palestra ancora da battere.
  const prossimaPerCap = PALESTRE.find(p => p.ordine === stato.medaglie.length + 1);
  const prossima = [...PALESTRE].sort((a, b) => a.ordine - b.ordine).find(p => !stato.medaglie.includes(p.id));
  // Dopo l'ultima palestra (Genzano, cap 63): il cap pre-Lega è 63, non 60
  // (richiesta esplicita di Luca 20 ott 2026 — prima della Lega il
  // Superquattro più forte arriva a 62-64, il Campione fino a 66, quindi un
  // cap di 60 abbassava il tetto SOTTO l'ultima palestra; vedi anche
  // Via Vittoria/Lega in js/map.js dove la prima vittoria sulla Lega alza
  // il cap a 75, la seconda a 100).
  // Modalità FACILE (richiesta esplicita di Luca, 2 dic 2026): nessun level
  // cap, mai — resta sempre 101, non lo si abbassa a ogni medaglia.
  if (stato.difficolta !== 'facile') {
    stato.levelCap = prossimaPerCap ? prossimaPerCap.levelCap : CAP_DOPO_OTTAVA_PALESTRA;
  }

  // F12: 8ª medaglia → sblocca Via Vittoria
  if (stato.medaglie.length >= 8 && !stato.mn.vittoria) {
    stato.mn.vittoria = true;
  }

  // Ogni Capopalestra dona anche una MT (stile giochi ufficiali)
  const messaggi = [
    `Hai ottenuto la ${palestra.medaglia || 'medaglia di ' + palestra.comune}! (${stato.medaglie.length}/8)`,
  ];
  // Modalità FACILE: nessun level cap, quindi niente messaggio di rialzo.
  if (stato.difficolta !== 'facile') {
    messaggi.push(`Il level cap sale: ora i tuoi Pokémon possono crescere fino al livello ${stato.levelCap - 1}.`);
  }
  if (palestra.mtDonata && typeof OGGETTI !== 'undefined' && OGGETTI[palestra.mtDonata]) {
    if (!stato.zaino[palestra.mtDonata]) stato.zaino[palestra.mtDonata] = 0;
    stato.zaino[palestra.mtDonata] += 1;
    messaggi.push(`${palestra.capopalestra.nome} ti regala anche la ${OGGETTI[palestra.mtDonata].nome}!`);
  }
  // Permesso MN concesso direttamente dalla palestra (Cascata/Sub, sessione 12 agosto).
  if (palestra.mnDonata && !stato.mn[palestra.mnDonata]) {
    stato.mn[palestra.mnDonata] = true;
    // Sub è un caso speciale (26 ott 2026): Genzano dà SOLO il permesso, non
    // l'oggetto — l'oggetto mn_sub è il regalo del Prof. Castagno dopo la
    // Lega (vedi interagisciLaboratorio), per non consegnarlo due volte e
    // non anticiparlo a gym 8 invece che a fine gioco come deciso da Luca.
    if (palestra.mnDonata !== 'sub') _concediOggettoMN(palestra.mnDonata);
    const nomiMN = { cascata: 'Cascata', sub: 'Sub' };
    messaggi.push(`${palestra.capopalestra.nome} ti dà anche il permesso di usare la MN ${nomiMN[palestra.mnDonata] || palestra.mnDonata}!`);
  }
  messaggi.push(prossima
    ? `Prossima tappa: la palestra di ${prossima.comune} (tipo ${prossima.tipo})!`
    : 'Hai tutte le medaglie! La Via Vittoria è aperta — cercala tra Genzano e Colonna.');

  salvaPartita();
  aggiornaHUD();

  if (typeof Musica !== 'undefined') Musica.suonaMedaglia();
  await mostraDialogo('🏅 ' + (palestra.medaglia || 'Medaglia'), messaggi);
  if (typeof Musica !== 'undefined') Musica.ripristina();
}

// Chiamata da map.js quando si batte il Capopalestra dentro la palestra Tiled.
// Evita di ri-assegnare la medaglia se già presa.
function vinciPalestraTiled(idPalestra) {
  const palestra = PALESTRE.find(p => p.id === idPalestra);
  if (!palestra) return;
  if (stato.medaglie.includes(palestra.id)) return;   // già vinta
  vinciPalestra(palestra);
}

/* ============================================================
   EVOLUZIONI fuori battaglia (pietre, scambio) — usa EVOLUZIONI_DB
   ============================================================ */

// Evoluzione con animazione (flash bianco) + ricalcolo via Battle.evolviIstanza.
async function avviaEvoluzione(pkm, idEvo) {
  const vecchioNome = pkm.nome;
  const flash = document.createElement('div');
  flash.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;z-index:3000;' +
    'pointer-events:none;transition:opacity .45s;';
  document.body.appendChild(flash);

  await mostraDialogo('Evoluzione', [`Cosa?! ${vecchioNome} sta per evolversi!`]);
  flash.style.opacity = '1';
  await new Promise(r => setTimeout(r, 500));
  try {
    await Battle.evolviIstanza(pkm, idEvo);
  } catch (e) {
    flash.remove();
    await mostraDialogo('Evoluzione', ['Serve la connessione per evolvere: riprova più tardi.']);
    return false;
  }
  flash.style.opacity = '0';
  await new Promise(r => setTimeout(r, 450));
  flash.remove();
  salvaPartita();
  aggiornaHUD();
  if (typeof GameMap.aggiornaFollowerSpecie === 'function') GameMap.aggiornaFollowerSpecie();
  await mostraDialogo('Evoluzione', [`🎉 ${vecchioNome} si è evoluto in ${pkm.nome}!`]);
  return true;
}

// Cerca in EVOLUZIONI_DB l'evoluzione per PIETRA del Pokémon con quella pietra.
function trovaEvoluzionePietra(idPkm, chiavePietra) {
  if (typeof EVOLUZIONI_DB === 'undefined') return null;
  const e = EVOLUZIONI_DB[idPkm];
  if (!e) return null;
  const arr = Array.isArray(e) ? e : [e];
  return arr.find(x => x.metodo === 'pietra' && x.valore === chiavePietra) || null;
}

// Cerca l'evoluzione per SCAMBIO del Pokémon (valore = oggetto richiesto o null).
// Se ce n'è più d'una (Clamperl: Huntail o Gorebyss) decide l'oggetto che tiene.
function trovaEvoluzioneScambio(idPkm, oggettoTenuto) {
  if (typeof EVOLUZIONI_DB === 'undefined') return null;
  const e = EVOLUZIONI_DB[idPkm];
  if (!e) return null;
  const arr = Array.isArray(e) ? e : [e];
  const scambi = arr.filter(x => x.metodo === 'scambio');
  return scambi.find(x => x.valore && x.valore === oggettoTenuto) || scambi[0] || null;
}

/* Mercante degli scambi (NPC nei Centri Pokémon da Marino in poi).
   Aggancia un NPC Tiled con azione:'interagisciMercanteScambi'. L'oggetto
   richiesto (se c'è) va TENUTO dal Pokémon (pkm.oggetto), non nello zaino —
   stessa regola della Pietra Scambio (usaOggettoSu, categoria 'scambio'),
   allineate il 5 ott 2026 su richiesta esplicita di Luca. */
async function interagisciMercanteScambi() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Mercante degli Scambi';

  // Candidati: Pokémon in squadra che evolvono per scambio e (lo tengono già o scambio semplice)
  const candidati = stato.squadra
    .map((pkm, idx) => ({ pkm, idx, evo: trovaEvoluzioneScambio(pkm.id, pkm.oggetto) }))
    .filter(c => c.evo && (c.evo.valore === null || c.pkm.oggetto === c.evo.valore));

  if (candidati.length === 0) {
    await mostraDialogo(nome, [
      'Vuoi scambiare un Pokémon? Ti offro una buona squadra!',
      'Al momento nessuno dei tuoi Pokémon può evolvere con uno scambio (se serve un oggetto, deve già tenerlo).',
      'Non sai chi evolve così? Apri START e leggi la Guida: "Evolversi per scambio".'
    ]);
    return;
  }

  // Li propone uno alla volta, nell'ordine della squadra, finché non dici di sì.
  for (const c of candidati) {
    const oggReq = c.evo.valore ? OGGETTI[c.evo.valore] : null;
    const scelta = await mostraScelta(
      `Il tuo ${c.pkm.nome} può evolversi con uno scambio${oggReq ? ' (tiene già ' + oggReq.nome + ')' : ''}. Procedo?`,
      'Sì, scambia', 'No, lascia'
    );
    if (scelta === 1) { await avviaEvoluzione(c.pkm, c.evo.idEvo); return; }
  }
  await mostraDialogo(nome, ['Va bene, torna quando vuoi!']);
}

/* ── Laboratorio Rianimazione Fossili di Genzano (5 ott 2026) ──
   NPC 'npc_rianima_fossili_genzano' (genzano_laboratorio_ricerca.tmj).
   Consegni un fossile + 5000¥, torni il giorno dopo (stato.tempo.giorno),
   il Pokémon rianimato ti arriva direttamente nel Box (depositaInBox). */
const FOSSILE_POKEMON = {
  fossile_elice:   138, // Omanyte
  fossile_cupola:  140, // Kabuto
  ambra_antica:    142, // Aerodactyl
  fossile_radice:  345, // Lileep
  fossile_artiglio: 347, // Anorith
};
const COSTO_RIANIMAZIONE_FOSSILE = 5000;
const LIVELLO_FOSSILE_RIANIMATO = 20;

async function interagisciRianimaFossiliGenzano() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Scienziato';

  // Rianimazione già avviata: controlla se è pronta.
  if (stato.fossileRianimazione) {
    const q = stato.fossileRianimazione;
    if (stato.tempo.giorno < q.giornoPronto) {
      await mostraDialogo(nome, [
        'Il tuo fossile sta ancora rianimando nella camera genetica...',
        'Torna tra un po\', ci vuole tempo!'
      ]);
      return;
    }
    const pkm = await Battle.creaIstanza(q.idPokemon, LIVELLO_FOSSILE_RIANIMATO);
    if (pkm) depositaInBox(pkm);
    const nomePkm = (typeof NOMI_POKEMON !== 'undefined' && NOMI_POKEMON[q.idPokemon]) || `n.${q.idPokemon}`;
    stato.fossileRianimazione = null;
    // Bug segnalato da Luca (18 ott 2026): questo flag non veniva MAI
    // impostato da nessuna parte — Cenciarels (interagisciCenciarels, legge
    // fossileRianimato()) restava bloccata per sempre su "torna quando avrai
    // rianimato il fossile", anche dopo averlo rianimato davvero qui.
    if (!stato.flags) stato.flags = {};
    stato.flags.fossileRianimato = true;
    salvaPartita();
    await mostraDialogo(nome, [
      'Ce l\'abbiamo fatta! La rianimazione è un successo!',
      `${nomePkm} è vivo e vegeto. Te l'ho già mandato al Box del PC!`
    ]);
    return;
  }

  // Nessuna rianimazione in corso: cerca un fossile nello zaino.
  const fossiliPosseduti = Object.keys(FOSSILE_POKEMON).filter(k => (stato.zaino[k] || 0) > 0);
  if (fossiliPosseduti.length === 0) {
    await mostraDialogo(nome, [
      'Porta qui un fossile e 5000¥: lo rianimo e te lo consegno!',
      'Senza un fossile non posso fare niente, mi dispiace.'
    ]);
    return;
  }
  const chiaveFossile = fossiliPosseduti[0];
  const oggFossile = OGGETTI[chiaveFossile];
  const scelta = await mostraScelta(
    `Rianimo il tuo ${oggFossile.nome} per ${COSTO_RIANIMAZIONE_FOSSILE}¥? Ci vorrà un giorno intero.`,
    'Sì, procedi', 'No, aspetta'
  );
  if (scelta !== 1) {
    await mostraDialogo(nome, ['Va bene, torna quando vuoi.']);
    return;
  }
  if ((stato.soldi || 0) < COSTO_RIANIMAZIONE_FOSSILE) {
    await mostraDialogo(nome, [`Non hai abbastanza Pokéyen (servono ${COSTO_RIANIMAZIONE_FOSSILE}¥).`]);
    return;
  }
  stato.soldi -= COSTO_RIANIMAZIONE_FOSSILE;
  stato.zaino[chiaveFossile] -= 1;
  if ((stato.zaino[chiaveFossile] || 0) <= 0) delete stato.zaino[chiaveFossile];
  stato.fossileRianimazione = {
    fossile: chiaveFossile,
    idPokemon: FOSSILE_POKEMON[chiaveFossile],
    giornoPronto: stato.tempo.giorno + 1,
  };
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo(nome, [
    'Perfetto, mi metto subito al lavoro!',
    'Torna domani: la rianimazione richiede un giorno intero.'
  ]);
}

/* ── Scuola di Albano: Ricorda Mosse + Elimina Mosse (5 ott 2026) ──
   Due NPC anziani (npc_albano_ricorda_mosse / npc_albano_elimina_mosse). */
const COSTO_RICORDA_MOSSE = 1000;

async function interagisciRicordaMosse() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Anziano';
  if (!stato.squadra || stato.squadra.length === 0) {
    await mostraDialogo(nome, ['Torna con un Pokémon in squadra!']);
    return;
  }
  const nomiSquadra = stato.squadra.map(p => p.nome);
  const idxPkm = await mostraSceltaLista('Quale Pokémon vuoi far ricordare una mossa?', nomiSquadra);
  if (idxPkm < 0) return;
  const pkm = stato.squadra[idxPkm];

  let specie;
  try { specie = await PokeAPI.getPokemon(pkm.id); } catch (e) {
    await mostraDialogo(nome, ['Errore di connessione: riprova più tardi.']);
    return;
  }
  const conosciute = pkm.mosse.map(m => m.nome);
  const dimenticate = (specie.mosse || []).filter(m => m.livello <= pkm.livello && !conosciute.includes(m.nome));
  // Nomi unici (una mossa può comparire più volte a livelli diversi)
  const viste = new Set();
  const candidate = dimenticate.filter(m => (viste.has(m.nome) ? false : (viste.add(m.nome), true)));

  if (candidate.length === 0) {
    await mostraDialogo(nome, [`${pkm.nome} non ha mosse dimenticate da ricordare.`]);
    return;
  }

  const haSquama = (stato.zaino.squama_cuore || 0) > 0;
  const costoTesto = haSquama ? `1 Squama Cuore oppure ${COSTO_RICORDA_MOSSE}¥` : `${COSTO_RICORDA_MOSSE}¥ (non hai Squame Cuore)`;
  const confermaPagamento = await mostraScelta(
    `Posso far ricordare una mossa a ${pkm.nome}. Costo: ${costoTesto}. Procedo?`,
    'Sì', 'No'
  );
  if (confermaPagamento !== 1) {
    await mostraDialogo(nome, ['Torna quando vuoi.']);
    return;
  }
  let pagamentoScelto = 'soldi';
  if (haSquama) {
    const sceltaPag = await mostraScelta('Come paghi?', '💗 Squama Cuore', `💰 ${COSTO_RICORDA_MOSSE}¥`, 0);
    if (!sceltaPag) { await mostraDialogo(nome, ['Torna quando vuoi.']); return; }   // B
    pagamentoScelto = sceltaPag === 1 ? 'squama' : 'soldi';
  }
  if (pagamentoScelto === 'soldi' && (stato.soldi || 0) < COSTO_RICORDA_MOSSE) {
    await mostraDialogo(nome, ['Non hai abbastanza Pokéyen!']);
    return;
  }

  const opzioni = candidate.map(m => m.nomeIt || m.nome);
  // PokeAPI.getMossa serve per i nomi italiani: le mosse di estraiMosseLivello
  // sono "snelle" (solo nome/url/livello), quindi mostriamo per ora il nome
  // tecnico tradotto al momento della scelta effettiva.
  const schede = await Promise.all(candidate.map(m => PokeAPI.getMossa(m.nome).catch(() => null)));
  const idxMossa = await mostraSceltaLista(`Quale mossa deve ricordare ${pkm.nome}?`,
    schede.map((d, i) => (d && d.nomeIt) || candidate[i].nome), schede.map(d => (d ? schedaMossaHtml(d) : '')));
  if (idxMossa < 0) return;

  let dettagli;
  try { dettagli = await PokeAPI.getMossa(candidate[idxMossa].nome); }
  catch (e) { await mostraDialogo(nome, ['Errore di connessione: riprova più tardi.']); return; }

  const insegna = async () => {
    if (pkm.mosse.length < 4) {
      pkm.mosse.push({ ...dettagli, pp: dettagli.ppMax });
      return true;
    }
    const scegliibili = pkm.mosse.map((m, i) => ({ m, i })).filter(x => !x.m.protetta);
    if (scegliibili.length === 0) {
      mostraToast(`${pkm.nome} conosce solo mosse protette: serve l'Elimina Mosse prima.`);
      return false;
    }
    const sc = await scegliMossaDaDimenticare(pkm, dettagli, scegliibili.map(x => x.m));
    if (sc < 0) return false;
    pkm.mosse[scegliibili[sc].i] = { ...dettagli, pp: dettagli.ppMax };
    return true;
  };
  const ok = await insegna();
  if (!ok) return;

  if (pagamentoScelto === 'squama') {
    stato.zaino.squama_cuore -= 1;
    if (stato.zaino.squama_cuore <= 0) delete stato.zaino.squama_cuore;
  } else {
    stato.soldi -= COSTO_RICORDA_MOSSE;
  }
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo(nome, [`Fatto! ${pkm.nome} ora ricorda ${dettagli.nomeIt}!`]);
}

async function interagisciEliminaMosse() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Vecchietta';
  if (!stato.squadra || stato.squadra.length === 0) {
    await mostraDialogo(nome, ['Torna con un Pokémon in squadra!']);
    return;
  }
  const nomiSquadra = stato.squadra.map(p => p.nome);
  const idxPkm = await mostraSceltaLista('Quale Pokémon deve dimenticare una mossa?', nomiSquadra);
  if (idxPkm < 0) return;
  const pkm = stato.squadra[idxPkm];
  if (pkm.mosse.length <= 1) {
    await mostraDialogo(nome, [`${pkm.nome} conosce una sola mossa: non posso fargliela dimenticare!`]);
    return;
  }
  const opzioni = pkm.mosse.map(m => (m.nomeIt || m.nome) + (m.protetta ? ' (MN)' : ''));
  const idxMossa = await mostraSceltaLista(`Quale mossa deve dimenticare ${pkm.nome}?`, opzioni, pkm.mosse.map(schedaMossaHtml));
  if (idxMossa < 0) return;
  const mossaRimossa = pkm.mosse[idxMossa];
  pkm.mosse.splice(idxMossa, 1);
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo(nome, [`${pkm.nome} ha dimenticato ${mossaRimossa.nomeIt || mossaRimossa.nome}. Fatto!`]);
}

// ── Centro Pokémon: cura + "Dormi" (F9.1) ───────────────────

function curaSquadraDaCentro(idCentro) {
  const centro = CENTRI_POKEMON.find(c => c.id === idCentro);
  if (!centro) return;
  if (stato.incontroAttivo) return;

  const distanza = GameMap.distanzaMetri(stato.posizione, centro);
  if (distanza > RAGGIO_CURA) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati al Centro Pokémon!`);
    return;
  }

  if (stato.squadra.length === 0) {
    mostraToast('Non hai ancora nessun Pokémon!');
    return;
  }

  stato.squadra.forEach(p => {
    p.hpAttuale = p.hpMax;
    p.condizione = null;
    p.mosse.forEach(m => { m.pp = m.ppMax; });
  });
  salvaPartita();
  aggiornaHUD();
  mostraToast('❤️ I tuoi Pokémon sono di nuovo in piena forma! A presto!');
  console.log(`[Centro] Squadra curata a ${centro.comune}.`);
}

/* ============================================================
   POKÉ MARKET (F9.2) — acquisto oggetti con i Pokéyen
   ============================================================ */

// Restituisce il market entro RAGGIO_MARKET dal giocatore (o null)
// Market "forzato": quando parli col venditore dentro un negozio Tiled, si apre
// quel market a prescindere dalla distanza geografica.
let marketTiledForzato = null;

function marketVicino() {
  if (marketTiledForzato) return POKE_MARKET.find(m => m.id === marketTiledForzato) || null;
  for (const market of POKE_MARKET) {
    if (GameMap.distanzaMetri(stato.posizione, market) <= RAGGIO_MARKET) return market;
  }
  return null;
}

// Apre il Poké Market parlando col venditore (NPC dentro la mappa del negozio).
// Si entra subito nel negozio, su Compra: dentro, ◀▶ passa a Vendi (richiesta
// di Luca, 31 dic 2026 — la vecchia domanda "acquistare o vendere?" era doppia).
function apriMarketVenditore(idMarket) {
  if (stato.incontroAttivo || dialogoInCorso) return;
  marketTiledForzato = idMarket;
  // Market migrato a Scene nativa (MarketScene, map.js) — vedi apriMarketNativo().
  if (typeof GameMap !== 'undefined' && GameMap.apriMarketNativo) {
    GameMap.apriMarketNativo('compra');
    return;
  }
  impostaModalitaMenu('strumenti');
  GameMap.bloccaMovimento();
  document.getElementById('pannello-menu').classList.remove('nascosto');
  mostraSezioneMenu('market');
}

// Venditore della prima città: Poké Market di Frascati (merce base).
// Grottaferrata riusa la STESSA mappa market (mart_interno → file di Frascati),
// quindi lo stesso venditore/merce; nessuna funzione dedicata necessaria.
function apriMarketFrascati() { apriMarketVenditore('mk-frascati'); }

// Venditore dell'erboristeria di Lavaridge (Percorso 9, sess. 5 ott 2026).
function apriMarketErboristeria() { apriMarketVenditore('mk-herbshop'); }

// ── Sala della Fama (6 dic 2026, richiesta di Luca): ogni vittoria sul Campione
// della Lega aggiunge una voce a stato.campioniLega (si salva col resto della
// partita). Si consulta dal PC del Centro Pokémon, voce "Lista campioni Lega".
function registraCampioneLega() {
  if (!Array.isArray(stato.campioniLega)) stato.campioniLega = [];
  const squadra = (stato.squadra || []).filter(p => p && !p.uovo)
    .map(p => ({ id: p.id, nome: p.nome, livello: p.livello }));
  stato.campioniLega.push({
    n: stato.campioniLega.length + 1,
    data: new Date().toISOString(),
    giocatore: stato.nomeGiocatore || 'Allenatore',
    rivale: (stato.rivale && stato.rivale.nome) || '',
    difficolta: stato.difficolta || '',
    squadra,
  });
}

// ── Albo d'oro MONDIALE (6 dic 2026, richiesta di Luca) ──────────────────
// Si sblocca con la PRIMA vittoria sulla Lega. Il gioco non scrive mai nel
// repository (niente chiavi nel browser): apre una pagina "nuova issue" di
// GitHub già compilata, il giocatore tocca solo "Invia"; un'Action sul
// repository (.github/workflows/albo-campioni.yml) controlla i dati e li
// aggiunge a campioni/albo.json, che il gioco poi legge (AlboScene, map.js).
const GITHUB_REPO = 'monacellilu-hash/pokemon-castelli';
const URL_ALBO_MONDIALE = `https://raw.githubusercontent.com/${GITHUB_REPO}/master/campioni/albo.json`;

function iscriviCampioneMondiale() {
  if (!githubUtente()) {   // serve l'account: lo chiede, poi riprova
    chiediGithub(true).then(u => { if (u) iscriviCampioneMondiale(); });
    return true;
  }
  const lista = stato.campioniLega || [];
  const ultimo = lista[lista.length - 1];
  if (!ultimo) return false;
  const dati = {
    github: githubUtente(), nome: ultimo.giocatore, rivale: ultimo.rivale, difficolta: ultimo.difficolta,
    vittorie: lista.length, squadra: ultimo.squadra,
  };
  const corpo = 'Questa issue è stata preparata dal gioco: tocca solo **Submit new issue** per iscriverti all\'Albo d\'oro.\n' +
    'Non modificare il blocco qui sotto (viene controllato in automatico).\n\n```json\n' +
    JSON.stringify(dati, null, 1) + '\n```\n';
  const url = `https://github.com/${GITHUB_REPO}/issues/new?title=` +
    encodeURIComponent(`[Campione] ${ultimo.giocatore}`) + '&body=' + encodeURIComponent(corpo);
  const w = window.open(url, '_blank');
  if (!w && typeof mostraToast === 'function') mostraToast('Il browser ha bloccato la pagina: riprova dal PC → Albo d\'oro mondiale.', 5000);
  return true;
}

// Dopo la PRIMA vittoria sulla Lega: propone l'iscrizione (poi resta sempre
// disponibile dal PC del Centro Pokémon).
async function offriIscrizioneAlbo() {
  const msg = githubUtente()
    ? 'Vuoi iscrivere il tuo nome all\'Albo d\'oro mondiale dei campioni? Si apre una pagina di GitHub: tocca solo "Submit new issue".'
    : 'Vuoi iscrivere il tuo nome all\'Albo d\'oro mondiale dei campioni? Prima devi accedere con GitHub (puoi farlo anche più tardi da Opzioni).';
  const r = await mostraScelta(msg, 'Sì', 'No, più tardi');
  if (r === 1) iscriviCampioneMondiale();
}

// ── Account GitHub (6 dic 2026, richiesta di Luca) ───────────────────────
// ATTENZIONE: un gioco statico non può fare un vero login OAuth (servirebbe un
// server con un segreto). Qui "accedere" = dichiarare il proprio nome utente
// GitHub; la verifica vera avviene all'iscrizione all'Albo: la issue la apre
// l'utente loggato su GitHub e l'Action (.github/scripts/albo.js) controlla
// che l'autore coincida col nome dichiarato. Salvato sul DISPOSITIVO
// (localStorage, non nel salvataggio): vale per tutte le partite.
const CHIAVE_GITHUB = 'pkc_github';           // nome utente ('' = nessuno)
const CHIAVE_GITHUB_SCELTA = 'pkc_github_scelta';   // 'login' | 'senza' (già deciso)
function githubUtente() { try { return localStorage.getItem(CHIAVE_GITHUB) || ''; } catch (e) { return ''; } }
function githubUtenteValido(u) { return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(u); }

// Mostra l'overlay. daPasso2 = salta la scelta e chiede subito il nome
// (usato da Opzioni/PC/iscrizione). Ritorna il nome utente scelto, '' se si
// continua senza accedere/si esce.
function chiediGithub(daPasso2) {
  return new Promise(resolve => {
    const ov = document.getElementById('overlay-github');
    const p1 = document.getElementById('github-passo1'), p2 = document.getElementById('github-passo2');
    const input = document.getElementById('input-github'), err = document.getElementById('github-errore');
    const testo = document.getElementById('github-testo');
    const bAcc = document.getElementById('btn-github-accedi'), bSalta = document.getElementById('btn-github-salta');
    const bConf = document.getElementById('btn-github-conferma'), bIndietro = document.getElementById('btn-github-indietro');
    const mostraPasso2 = () => {
      p1.classList.add('nascosto'); p2.classList.remove('nascosto'); err.textContent = '';
      testo.textContent = githubUtente()
        ? `Account attuale: @${githubUtente()}. Scrivi un altro nome utente per cambiarlo, oppure lascia vuoto per uscire.`
        : 'Scrivi il tuo nome utente GitHub (lo trovi sul tuo profilo). Quando ti iscrivi, GitHub verifica che sia davvero il tuo.';
      input.value = githubUtente();
      setTimeout(() => input.focus(), 50);
    };
    const chiudi = (valore) => {
      ov.classList.add('nascosto');
      [[bAcc, onAcc], [bSalta, onSalta], [bConf, onConf], [bIndietro, onIndietro]].forEach(([b, f]) => b.removeEventListener('click', f));
      input.removeEventListener('keydown', onTasto);
      resolve(valore);
    };
    const onAcc = () => mostraPasso2();
    const onSalta = () => { try { localStorage.setItem(CHIAVE_GITHUB_SCELTA, 'senza'); } catch (e) {} chiudi(''); };
    const onConf = () => {
      const u = input.value.trim().replace(/^@/, '');
      if (!u) {   // vuoto = esci dall'account
        try { localStorage.setItem(CHIAVE_GITHUB, ''); localStorage.setItem(CHIAVE_GITHUB_SCELTA, 'senza'); } catch (e) {}
        return chiudi('');
      }
      if (!githubUtenteValido(u)) { err.textContent = 'Nome non valido: solo lettere, numeri e trattini.'; return; }
      try { localStorage.setItem(CHIAVE_GITHUB, u); localStorage.setItem(CHIAVE_GITHUB_SCELTA, 'login'); } catch (e) {}
      chiudi(u);
    };
    const onIndietro = () => chiudi(githubUtente());
    // I tasti scritti nel campo non devono arrivare al gioco (A/B/frecce di Phaser ascoltano su window)
    const onTasto = (e) => { e.stopPropagation(); if (e.key === 'Enter') onConf(); };
    ov.classList.remove('nascosto');
    if (daPasso2) { mostraPasso2(); bIndietro.textContent = 'Annulla'; }
    else {
      p1.classList.remove('nascosto'); p2.classList.add('nascosto'); bIndietro.textContent = 'Indietro';
      testo.textContent = "Accedi con GitHub per registrare le tue vittorie nell'Albo d'oro dei campioni della Lega. Senza accesso puoi giocare lo stesso, ma non potrai iscriverti alla classifica. Puoi accedere anche più tardi.";
    }
    bAcc.addEventListener('click', onAcc); bSalta.addEventListener('click', onSalta);
    bConf.addEventListener('click', onConf); bIndietro.addEventListener('click', onIndietro);
    input.addEventListener('keydown', onTasto);
  });
}

// Apre il Box interagendo col PC di un Centro Pokémon (oggetto Tiled tipo:'pc',
// vedi js/map.js). Un solo PC per Centro basta: i box sono condivisi in tutto
// il gioco, non serve un id come per i Market.
function apriBoxPC() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  // Box migrato a Scene nativa (BoxScene, map.js) — vedi apriBoxNativo().
  if (typeof GameMap !== 'undefined' && GameMap.apriBoxNativo) { GameMap.apriBoxNativo(); return; }
  impostaModalitaMenu('strumenti');
  GameMap.bloccaMovimento();
  document.getElementById('pannello-menu').classList.remove('nascosto');
  mostraSezioneMenu('box');
}

// Venditori dei Market dedicati di Marino e Castel Gandolfo (mappe proprie,
// non più il file riusato di Frascati). Ogni città ha anche un secondo NPC,
// il "venditore speciale", che vende solo oggetti evolutivi rari.
function apriMarketMarino() { apriMarketVenditore('mk-marino'); }
function apriVenditoreSpecialeMarino() { apriMarketVenditore('mk-marino-speciale'); }
function apriMarketCastelGandolfo() { apriMarketVenditore('mk-castel-gandolfo'); }
function apriVenditoreSpecialeCastelGandolfo() { apriMarketVenditore('mk-castel-gandolfo-speciale'); }
function apriMarketNemi() { apriMarketVenditore('mk-nemi'); }
function apriVenditoreSpecialeNemi() { apriMarketVenditore('mk-nemi-speciale'); }

// Venditore del Market dedicato di Albano Laziale.
function apriMarketAlbano() { apriMarketVenditore('mk-albano'); }
function apriVenditoreSpecialeAlbano() { apriMarketVenditore('mk-albano-speciale'); }
function apriMarketGenzano() { apriMarketVenditore('mk-genzano'); }
function apriVenditoreSpecialeGenzano() { apriMarketVenditore('mk-genzano-speciale'); }
function apriMarketGrottaferrata() { apriMarketVenditore('mk-grottaferrata'); }

// Market dell'Entrata della Lega Pokémon (merce end-game, ultima tappa prima
// della sfida finale — sess. 5 ott 2026).
function apriMarketLega() { apriMarketVenditore('mk-lega'); }

// Venditori del Grande Magazzino (sess. 5 ott 2026): un negozio per piano.
function apriMarketDept2f() { apriMarketVenditore('mk-dept-2f'); }
function apriMarketDept3f() { apriMarketVenditore('mk-dept-3f'); }
function apriMarketDept4f() { apriMarketVenditore('mk-dept-4f'); }
function apriMarketDept5f() { apriMarketVenditore('mk-dept-5f'); }
function apriMarketDept5fB() { apriMarketVenditore('mk-dept-5f-rari'); }

// Market di Colonna (città finale, post-Lega): merce end-game + l'Erborista
// come secondo venditore, stesso schema "venditore speciale" delle altre città.
function apriMarketColonna() { apriMarketVenditore('mk-colonna'); }
function apriErboristaColonna() { apriMarketVenditore('mk-colonna-erborista'); }
function apriMercanteMTColonna() { apriMarketVenditore('mk-colonna-mt'); }

// Ricercatori "ignari" dell'Osservatorio (sess. 15 set 2026, richiesta
// esplicita di Luca): a differenza degli altri NON diventano mai grunt —
// restano ricercatori per sempre, solo la battuta cambia dopo la
// rivelazione CoTrAL (confusi, non capiscono cosa stia succedendo intorno
// a loro). Un solo NPC sempre presente (nessun gate), dialogo dinamico via
// azione invece di due oggetti Tiled gemelli.
function _interagisciRicercatoreIgnaro(nomeBase) {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const scoperto = !!(stato.flags && stato.flags.osservatorio_cotral_scoperto);
  if (!scoperto) {
    mostraDialogo(nomeBase, [
      'Interessante, i dati di quest\'anno non hanno alcun senso. Il clima è impazzito.',
      'Quella tempesta di sabbia qui fuori non si ferma mai, da settimane. Non è un fenomeno naturale, ne sono certo.',
      'Sembra quasi che qualcuno la stia alimentando apposta. Ma chi mai potrebbe controllare il meteo così?',
    ]);
    return;
  }
  mostraDialogo(nomeBase, [
    'Aspetta... i miei colleghi si comportano in modo strano da un po\'. Non capisco cosa stia succedendo.',
    'Io mi occupo solo di analizzare i dati, giuro! Non so niente di nessun "CoTrAL".',
  ]);
}
function interagisciRicercatoreIgnaro1f() { _interagisciRicercatoreIgnaro('Ricercatore'); }
function interagisciRicercatoreIgnaro2f() { _interagisciRicercatoreIgnaro('Ricercatrice'); }
function interagisciRicercatoreIgnaro3f() { _interagisciRicercatoreIgnaro('Ricercatore'); }

// Luogotenente (3F): resta fermo, si combatte SOLO parlandoci con [A]
// (richiesta esplicita di Luca — non un'imboscata automatica come i grunt
// liberi). Riusa la stessa lotta 2 contro 1 con Camilla alleata.
function interagisciLuogotenenteOsservatorio() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  if (!stato.flags['grunt_attivo_cotral_osservatorio_luogotenente']) return;
  // Già sconfitto: resta lì (richiesta esplicita di Luca, non deve sparire
  // subito), ma non si può più rifare la lotta parlandogli di nuovo.
  if (stato.flags['grunt_sconfitto_cotral_osservatorio_luogotenente']) {
    if (typeof mostraDialogo === 'function') {
      mostraDialogo('Luogotenente', ['Ho già perso una volta. Non ho altro da dire.']);
    }
    return;
  }
  if (typeof GameMap === 'undefined' || !GameMap.avviaLottaOsservatorioSingola) return;
  GameMap.avviaLottaOsservatorioSingola('cotral_osservatorio_luogotenente');
}

/* ── Rocca di Papa — rocca_npc1, seconda parte cutscene "Baso è via" ──
   Prima parte (si avvicina al giocatore) in dati/cutscene.js. Qui: dialogo
   sul rapimento di Gianluca + dono MN Forza, una tantum. ── */
async function interagisciRoccaNpc1() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  const nome = 'Abitante preoccupato';
  if (!stato.flags.rocca_cutscene1_vista) {
    await mostraDialogo(nome, ['Baso...? Non lo vedo da un bel po\'. Speriamo stia bene.']);
    return;
  }
  if (!stato.flags.rocca_cutscene2_vista) {
    await mostraDialogo(nome, [
      'Hanno rapito Gianluca, il nostro operatore della funivia, un oltraggio!',
      'Baso li ha inseguiti sul Percorso 11 per salvarlo e sconfiggere il team CoTrAL.',
    ]);
    await mostraDialogo(nome, ['Ti prego, aiutaci. Prendi questo, ti servirà.']);
    stato.mn.forza = true;
    _concediOggettoMN('forza');
    stato.flags.rocca_cutscene2_vista = true;
    salvaPartita();
    aggiornaHUD();
    await mostraDialogo('🎁 MN Forza', [
      'Hai ottenuto la MN Forza!',
      'Ora puoi spingere i massi che bloccano il cammino in giro per i Castelli.',
    ]);
    return;
  }
  await mostraDialogo(nome, [
    'Corri, aiuta Baso a tornare sano e salvo!',
    'Dicono in giro che ci sia un sentiero mai esplorato tra qui e Grottaferrata... pare che ci abbiano visto proprio Baso, chissà perché.',
    'Se dopo la palestra cerchi quella di Albano: prendi Via dei Laghi, o scendi alla spiaggia del Lago di Albano — lì dicono che si faccia anche Surf.',
  ]);
}

/* ── Gianluca liberato (Rocca di Papa): primo dialogo una tantum, poi
   scelta ripetibile per salire a Monte Cavo con la funivia. ── */
async function interagisciGianluca() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  const nome = 'Gianluca';
  if (!stato.flags.gianluca_grato) {
    stato.flags.gianluca_grato = true;
    // Pokéflauto (richiesta di Luca, 9 ott 2026): la fonte canonica è questa,
    // non più un NPC a Marino (vedi npc_flauto_marino, rimosso). Serve per
    // svegliare lo Snorlax addormentato di Marino — si torna indietro.
    if (!stato.inventario) stato.inventario = { chiave: {} };
    if (!stato.inventario.chiave) stato.inventario.chiave = {};
    stato.inventario.chiave.flauto = true;
    salvaPartita();
    await mostraDialogo(nome, [
      'Grazie per avermi salvato, te ne sarò sempre grato!',
      'Tieni, prendi questo: è il mio vecchio flauto, non mi serve più. Magari a te servirà.',
      'Dicono che a Marino ci sia un Pokémon enorme addormentato in mezzo alla strada, che blocca tutti — forse proprio un flauto come questo potrebbe svegliarlo.',
      'Usa pure la mia funivia quando vuoi!',
    ]);
    if (typeof mostraToast === 'function') mostraToast('🎵 Hai ricevuto il Flauto Pokémon!', 3000);
    aggiornaHUD();
    return;
  }
  const scelta = await mostraScelta('Vuoi salire in cima?', 'Sì', 'No');
  if (scelta !== 1) return;
  if (MAPPA_TILED && GameMap.vaiAMappa) {
    GameMap.vaiAMappa('monte_cavo', null, null, 'da_gianluca_funivia');
  }
}

/* ── Doni one-shot nelle 5 case di Colonna (19 ott 2026, richiesta di
   Luca): ogni funzione regala l'oggetto una volta sola (flag in
   stato.flags), poi l'NPC ripete solo la battuta di dialogo già scritta
   in dati/npc.js (il dialogo "prima" si rivede sempre, l'azione no). ── */
// Maestro di scherma nella casa vicino al parcheggione di Grottaferrata: regala la MT Fendifoglia.
async function interagisciMaestroScherma() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  const nome = 'Maestro Ottavio';
  if (stato.flags.dono_fendifoglia) {
    await mostraDialogo(nome, [
      'La Fendifoglia riesce a chi ha una lama: Farfetch\'d con il porro, Grovyle e Sceptile con le foglie sulle braccia.',
      'Anche Nuzleaf la impara bene. E da piccolo è un Seedot: sul Percorso 2 ne trovi quanti ne vuoi.',
    ]);
    return;
  }
  await mostraDialogo(nome, [
    'In guardia! ...Ah, no. Hai bussato tu. Di solito qui entra solo chi cerca il parcheggio.',
    'Insegno scherma da quarant\'anni. Spada, sciabola e porro. Il porro è opera di Durlindana, il mio Farfetch\'d: un taglio solo, pulito, e la foglia cade in due.',
    'Hai fatto tutta quella strada per arrivare a una porta chiusa da anni. La costanza va premiata: tieni, ti insegno il suo colpo.',
  ]);
  stato.flags.dono_fendifoglia = true;
  if (!stato.zaino) stato.zaino = {};
  stato.zaino.mt_leaf_blade = (stato.zaino.mt_leaf_blade || 0) + 1;
  if (typeof mostraToast === 'function') mostraToast('🎁 Hai ricevuto la MT — Fendifoglia!', 3000);
  aggiornaHUD();
  salvaPartita();
}

async function interagisciDonoColonnaCasa2_1() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  if (stato.flags.dono_colonna_casa2_1) return;
  stato.flags.dono_colonna_casa2_1 = true;
  if (!stato.zaino) stato.zaino = {};
  stato.zaino.maxpozione = (stato.zaino.maxpozione || 0) + 2;
  stato.zaino.elisir = (stato.zaino.elisir || 0) + 2;
  await mostraDialogo('Signora', ['Tieni: 2 Pozioni Massime e 2 Elisir, le ricariche totali per HP e PP!']);
  if (typeof mostraToast === 'function') mostraToast('🎁 Hai ricevuto 2× Pozione Massima e 2× Elisir!', 3000);
  aggiornaHUD();
  salvaPartita();
}

async function interagisciDonoColonnaCasa2_2() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  if (stato.flags.dono_colonna_casa2_2) return;
  stato.flags.dono_colonna_casa2_2 = true;
  if (!stato.zaino) stato.zaino = {};
  stato.zaino.mt_24_fulmine = (stato.zaino.mt_24_fulmine || 0) + 1;
  await mostraDialogo('Elettricista', ['Eccola: TM24, Fulmine. Non si direbbe, ma funziona benissimo anche fuori dall\'acqua.']);
  if (typeof mostraToast === 'function') mostraToast('🎁 Hai ricevuto la MT — Fulmine!', 3000);
  aggiornaHUD();
  salvaPartita();
}

async function interagisciDonoColonnaLuxury1() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  if (stato.flags.dono_colonna_luxury_1) return;
  stato.flags.dono_colonna_luxury_1 = true;
  if (!stato.zaino) stato.zaino = {};
  stato.zaino.mt_psychic = (stato.zaino.mt_psychic || 0) + 1;
  await mostraDialogo('Collezionista', ['Prendi questa TM29, Psichico. L\'ho tenuta per anni in vetrina, è ora che serva a qualcuno.']);
  if (typeof mostraToast === 'function') mostraToast('🎁 Hai ricevuto la MT — Psichico!', 3000);
  aggiornaHUD();
  salvaPartita();
}

async function interagisciDonoColonnaLuxury2() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  if (stato.flags.dono_colonna_luxury_2) return;
  stato.flags.dono_colonna_luxury_2 = true;
  if (!stato.zaino) stato.zaino = {};
  stato.zaino.mt_shadow_ball = (stato.zaino.mt_shadow_ball || 0) + 1;
  await mostraDialogo('Antiquario', ['Tieni la TM30, Palla Ombra: un pezzo raro, ma sei tu il vero collezionista ora.']);
  if (typeof mostraToast === 'function') mostraToast('🎁 Hai ricevuto la MT — Palla Ombra!', 3000);
  aggiornaHUD();
  salvaPartita();
}

async function interagisciDonoColonnaLuxury3() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  if (stato.flags.dono_colonna_luxury_3) return;
  stato.flags.dono_colonna_luxury_3 = true;
  if (!stato.zaino) stato.zaino = {};
  stato.zaino.mt_gelo_raggio = (stato.zaino.mt_gelo_raggio || 0) + 1;
  await mostraDialogo('Viaggiatrice', ['Ecco la TM — Gelo Raggio. In bocca al lupo per la Via Vittoria!']);
  if (typeof mostraToast === 'function') mostraToast('🎁 Hai ricevuto la MT — Gelo Raggio!', 3000);
  aggiornaHUD();
  salvaPartita();
}

/* ── Epilogo Rifugio CoTrAL di Rocca di Papa (sess. 12 set 2026): con
   Marcello/i grunt ormai spariti, restano solo Baso e Gianluca nella stanza.
   Baso [A] dà solo un promemoria; Gianluca [A] fa scattare la scena vera
   (Baso si avvicina, ringrazia, invita in palestra) — vedi
   _epilogoBasoCotralRocca in js/map.js. ── */
async function interagisciBasoCotralRocca() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  await mostraDialogo('Baso', ['Libera Gianluca! Vai, ci penso io a sistemare questi qui dentro.']);
}

// Guaritore vicino al warp del motel di Lilycove, Via dei Laghi (sess. 5 ott
// 2026): dà il "buono bici" dopo che il giocatore ha battuto tutti e 4 i
// membri della famiglia del ristorante (dati/trainer.js, catena
// famiglia_laghi_1→4, flagVittoria su famiglia_laghi_sconfitta).
async function interagisciGuaritoreLaghi() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Guaritore dei Laghi';
  if (!stato.flags) stato.flags = {};
  if (!stato.inventario) stato.inventario = { chiave: {} };
  if (!stato.inventario.chiave) stato.inventario.chiave = {};

  if (stato.inventario.chiave['buono-bici'] || stato.inventario.chiave.bicicletta) {
    await mostraDialogo(nome, ['Il buono bici te l\'ho già dato — portalo al negozio di bici di Albano, se non l\'hai ancora fatto!']);
    return;
  }
  if (!stato.flags.famiglia_laghi_sconfitta) {
    await mostraDialogo(nome, [
      'Curo gratis i Pokémon di chi mangia al ristorante qui vicino.',
      'Ma prima bisogna passare dalla famiglia che lo gestisce... sono quattro, uno via l\'altro!',
      'Se riesci a batterli tutti, torna da me: ho qualcosa per te.',
    ]);
    return;
  }
  stato.inventario.chiave['buono-bici'] = true;
  salvaPartita();
  await mostraDialogo(nome, [
    'Complimenti! Hai battuto tutta la famiglia del ristorante, fino al capocuoco!',
    'Prendi questo buono bici. Portalo al negozio di bici di Albano, sapranno cosa farne.',
  ]);
  if (typeof mostraToast === 'function') mostraToast('🎫 Hai ottenuto: Buono Bici!', 3000);
}

// Negozio di bici di Albano (sess. 5 ott 2026): scambia il "buono bici" con
// la bicicletta vera. Prima di questo la bici partiva già sbloccata per
// tutti (placeholder di test) — ora si guadagna davvero.
async function interagisciNegozioBici() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Gino';
  if (!stato.inventario) stato.inventario = { chiave: {} };
  if (!stato.inventario.chiave) stato.inventario.chiave = {};

  if (stato.inventario.chiave.bicicletta) {
    await mostraDialogo(nome, ['La tua bici va che è una meraviglia, eh? Premi SELECT per salire e scendere, ma solo all\'aperto.']);
    return;
  }
  if (!stato.inventario.chiave['buono-bici']) {
    await mostraDialogo(nome, [
      '{Benvenuto|Benvenuta}! Qui vendiamo accessori per le due ruote, ma la bici in sé non è in vendita.',
      'Se hai un buono bici, però, te la posso consegnare io stesso!',
    ]);
    return;
  }
  delete stato.inventario.chiave['buono-bici'];
  stato.inventario.chiave.bicicletta = true;
  salvaPartita();
  await mostraDialogo(nome, [
    'Oh, hai un buono bici! Fammi vedere...',
    'Ecco a te: la tua prima bicicletta! Premi B per usarla (fuori dagli interni).',
  ]);
  if (typeof mostraToast === 'function') mostraToast('🚲 Hai ottenuto la Bicicletta!', 3000);
}

async function interagisciGianlucaCotralRocca() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  if (stato.flags.cotral_rocca_finale) {
    await mostraDialogo('Gianluca', ['Grazie ancora, davvero.']);
    return;
  }
  if (typeof GameMap !== 'undefined' && GameMap.avviaEpilogoBasoCotralRocca) {
    GameMap.avviaEpilogoBasoCotralRocca();
  }
}

// Ostaggi del Museo delle Navi: dialogo "prigioniero" finché la scena del
// Capo GdF non è finita, poi "liberato" (flag museoLiberato, vedi
// dati/cutscene.js 'museo_navi_sfida').
async function interagisciOstaggioMuseo1() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Custode del Museo';
  if (stato.flags && stato.flags.museoLiberato) {
    await mostraDialogo(nome, ['Grazie per averci liberati! Speriamo che il Team GdF non torni più qui.']);
    return;
  }
  await mostraDialogo(nome, [
    'Non muoverti! Quei tizi ci minacciano da quando siamo entrati stamattina...',
    'Il GdF ci ha rapiti per mettere le mani sulle due pietre. Se non ci sbrighiamo, le rubano!',
    'Il loro capo è di sopra. Ti prego, fai qualcosa!',
  ]);
}

async function interagisciOstaggioMuseo2() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Visitatore spaventato';
  if (stato.flags && stato.flags.museoLiberato) {
    await mostraDialogo(nome, ['Sono ancora scosso, ma sto bene. Grazie di cuore.']);
    return;
  }
  await mostraDialogo(nome, [
    'Siamo bloccati qui dentro, hanno preso in ostaggio pure il custode al piano di sotto!',
    'Vogliono le due pietre del museo: se non ti sbrighi a fermarli, le portano via.',
  ]);
}

// Vale true quando il giocatore ha rianimato un fossile. Il sistema di
// rianimazione non esiste ancora (previsto a Genzano): quando ci sarà, basta
// alzare stato.flags.fossileRianimato lì — Cenciarels lo legge già da qui.
function fossileRianimato() {
  return !!(stato.flags && stato.flags.fossileRianimato);
}

// Vera solo se la missione passata (per id, vedi MISSIONI_CENCIARELS) è
// quella CORRENTE da completare: le missioni sono già state sbloccate E
// tutte le precedenti nell'ordine 1-5 sono già fatte. Usata per impedire che
// un traguardo raggiunto PRIMA che Cenciarels affidi davvero quella missione
// conti come "già completato" (richiesta di Luca, 6 ott 2026: es. risfidare
// la Lega con squadra pulita PRIMA di arrivare alla missione 5 non deve
// valere). Il flag a effetto collaterale impostato altrove (js/map.js, alla
// vittoria sul Campione) controlla questa funzione prima di scattare.
function missioneCenciarelsAttiva(id) {
  if (!stato.flags || !stato.flags.cenciarelsMissioniSbloccate) return false;
  if (typeof MISSIONI_CENCIARELS === 'undefined') return false;
  const fatte = stato.flags.cenciarelsMissioni || {};
  const daFare = MISSIONI_CENCIARELS.filter(m => !fatte[m.id]);
  return daFare.length > 0 && daFare[0].id === id;
}

// Smista l'unico NPC "Cenciarels" piazzato sulla mappa (museo_cenciarels_
// prigioniera): prima della liberazione mostra solo il dialogo da ostaggio,
// dopo (museoLiberato) passa alle missioni vere (interagisciCenciarels).
// Bug segnalato da Luca, 18 ott 2026: prima esisteva un secondo NPC
// "museo_cenciarels" con le missioni ma senza nessun oggetto Tiled sulla
// mappa — irraggiungibile in gioco, a prescindere da tutto il resto.
async function interagisciCenciarelsCuratrice() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!(stato.flags && stato.flags.museoLiberato)) {
    await mostraDialogo('Cenciarels', [
      'Sono la curatrice del museo... mi costringono a collaborare.',
      'Vi prego, fermateli prima che portino via le pietre!',
    ]);
    return;
  }
  await interagisciCenciarels();
}

// Cenciarels, curatrice del Museo delle Navi (versione "liberata"): riceve il
// giocatore dopo la scena del Capo GdF. Le 5 missioni sono in
// MISSIONI_CENCIARELS (js/data.js).
async function interagisciCenciarels() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Cenciarels';
  if (!stato.flags) stato.flags = {};
  if (!stato.flags.cenciarelsMissioniSbloccate) {
    if (!fossileRianimato()) {
      await mostraDialogo(nome, [
        'Torna da me quando sarai {riuscito|riuscita} a rianimare il fossile.',
        'Solo allora potrò affidarti le missioni del museo.',
      ]);
      return;
    }
    stato.flags.cenciarelsMissioniSbloccate = true;
    salvaPartita();
    await mostraDialogo(nome, [
      'Ce l\'hai fatta a rianimarlo! Splendido.',
      'Ora posso affidarti le missioni del museo: in cambio ti darò gli altri fossili.',
    ]);
  }
  if (typeof MISSIONI_CENCIARELS === 'undefined' || !MISSIONI_CENCIARELS.length) {
    await mostraDialogo(nome, ['Le missioni non sono ancora pronte: sto ancora catalogando i reperti. Torna più avanti!']);
    return;
  }
  if (!stato.flags.cenciarelsMissioni) stato.flags.cenciarelsMissioni = {};
  const fatte = stato.flags.cenciarelsMissioni;

  const daFare = MISSIONI_CENCIARELS.filter(m => !fatte[m.id]);
  if (!daFare.length) {
    if (fatte.cenciarels_squadra_pulita) {
      const vuoiComprare = await mostraScelta('Hai completato tutte le missioni! Vuoi comprare qualcosa da me?', 'Sì', 'No');
      if (vuoiComprare === 1) { apriMarketVenditore('mk-cenciarels'); return; }
    }
    await mostraDialogo(nome, ['Hai completato tutte le missioni del museo. Grazie di cuore per il tuo aiuto!']);
    return;
  }
  const missione = daFare[0];

  if (!_missioneCenciarelsCompletata(missione)) {
    await mostraDialogo(nome, [missione.titolo + ':', missione.descrizione]);
    return;
  }

  fatte[missione.id] = true;

  if (missione.tipo === 'squadraPulita') {
    await mostraDialogo(nome, [
      'Incredibile... hai battuto di nuovo la Lega con una squadra "pulita"!',
      'Da oggi puoi comprare da me Master Ball e Caramelle Rare, come in un negozio.',
    ]);
    salvaPartita();
    return;
  }

  // Missioni 1-4: premio a scelta tra i fossili rimasti in stato.fossiliDaCenciarels.
  const restanti = (stato.fossiliDaCenciarels || []).filter(k => typeof OGGETTI !== 'undefined' && OGGETTI[k]);
  if (!restanti.length) {
    await mostraDialogo(nome, [
      'Missione completata: ' + missione.titolo + '!',
      'Vorrei darti un fossile, ma li hai già scelti tutti. Grazie comunque per l\'aiuto!',
    ]);
    salvaPartita();
    return;
  }
  await mostraDialogo(nome, [
    'Missione completata: ' + missione.titolo + '!',
    'Come promesso, scegli un fossile tra quelli rimasti.',
  ]);
  const nomiFossili = restanti.map(k => `${OGGETTI[k].icona || ''} ${OGGETTI[k].nome}`.trim());
  let sceltoIdx = -1;
  while (sceltoIdx < 0) {
    const i = await mostraSceltaLista('Quale fossile vuoi?', nomiFossili);
    if (i < 0) continue;
    const conf = await mostraScelta(`Sei {sicuro|sicura}? ${OGGETTI[restanti[i]].nome}`, 'Sì', 'No');
    if (conf === 1) sceltoIdx = i;
  }
  const scelto = restanti[sceltoIdx];
  if (!stato.zaino[scelto]) stato.zaino[scelto] = 0;
  stato.zaino[scelto] += 1;
  stato.fossiliDaCenciarels = restanti.filter(k => k !== scelto);
  mostraToast(`Hai ricevuto: ${OGGETTI[scelto].nome}!`, 3000);
  aggiornaHUD();
  salvaPartita();
}

// Verifica se la missione passata è già completata, SENZA segnarla.
// Usata da interagisciCenciarels per decidere se mostrare la descrizione
// (non ancora fatta) o consegnare il premio (appena completata).
function _missioneCenciarelsCompletata(missione) {
  if (missione.tipo === 'pokedex') {
    const n = Object.values(stato.pokedex || {}).filter(v => v && v.catturato).length;
    return n >= missione.soglia;
  }
  if (missione.tipo === 'lega') {
    return !!stato.flags.legaCompletata;
  }
  if (missione.tipo === 'catturaTre') {
    return (missione.specie || []).every(id => stato.pokedex && stato.pokedex[id] && stato.pokedex[id].catturato);
  }
  if (missione.tipo === 'squadraPulita') {
    return !!stato.flags.cenciarelsSquadraPulita;
  }
  return false;
}

async function interagisciScienziatoLab1() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!stato.flags) stato.flags = {};
  const nome = 'Assistente del professore';
  if (!stato.flags.pozione_lab_data) {
    stato.flags.pozione_lab_data = true;
    stato.zaino.pozione = (stato.zaino.pozione || 0) + 1;
    salvaPartita();
    aggiornaHUD();
    await mostraDialogo(nome, [
      'Ne abbiamo prodotte troppe per gli esperimenti, tieni pure!',
      'Hai ottenuto una Pozione!',
    ]);
    return;
  }
  await mostraDialogo(nome, ['In bocca al lupo con la tua avventura!']);
}

// ── Riapprendi mosse (Move Relearner) — richiesta esplicita di Luca, NPC ad
// Albano Laziale, a pagamento. Riusa pkm.mosseImparabili (già presente su
// ogni Pokémon per i level-up futuri, vedi battle.js) invece di ricalcolare
// il moveset — nessun dato nuovo, solo un flusso di scelta in più.
const PREZZO_RIAPPRENDI_MOSSE = 1000; // per mossa — importo scelto qui, Luca può cambiarlo

async function interagisciRiapprendiMosse() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Maestro delle Mosse';
  const squadraReale = stato.squadra.filter(p => p && !p.uovo);
  if (squadraReale.length === 0) {
    await mostraDialogo(nome, ['Torna quando avrai un Pokémon con te!']);
    return;
  }

  await mostraDialogo(nome, [
    'Insegno ai Pokémon le mosse che hanno dimenticato lungo la crescita.',
    `Il servizio costa ₽ ${PREZZO_RIAPPRENDI_MOSSE.toLocaleString('it-IT')} a mossa. Su chi vuoi che lavori?`,
  ]);

  const nomiScelta = squadraReale.map(p => `${p.nome}  Lv.${p.livello}`);
  const idxPkm = await mostraSceltaLista('Su quale Pokémon?', nomiScelta);
  if (idxPkm < 0) return;
  const pkm = squadraReale[idxPkm];

  const candidate = (pkm.mosseImparabili || [])
    .filter(m => m.livello <= pkm.livello && !pkm.mosse.some(k => k.nome === m.nome));
  if (candidate.length === 0) {
    await mostraDialogo(nome, [`${pkm.nome} conosce già tutte le mosse che potrebbe riapprendere.`]);
    return;
  }
  if ((stato.soldi || 0) < PREZZO_RIAPPRENDI_MOSSE) {
    await mostraDialogo(nome, ['Non hai abbastanza Pokéyen per il servizio.']);
    return;
  }

  // Nomi italiani per la scelta: un fetch per candidata (in cache dopo la prima volta,
  // stesso meccanismo usato ovunque per le mosse — vedi PokeAPI.getMossa).
  let dettagli;
  try {
    dettagli = await Promise.all(candidate.map(m => PokeAPI.getMossa(m.nome)));
  } catch (e) {
    await mostraDialogo(nome, ['Errore di connessione: riprova più tardi.']);
    return;
  }
  const nomiMosse = dettagli.map((d, i) => `${d.nomeIt} (Lv.${candidate[i].livello})`);
  const idxMossa = await mostraSceltaLista(`Quale mossa vuoi che ${pkm.nome} riapprenda?`, nomiMosse, dettagli.map(schedaMossaHtml));
  if (idxMossa < 0) return;
  const scelta = dettagli[idxMossa];

  const paga = () => {
    stato.soldi -= PREZZO_RIAPPRENDI_MOSSE;
    salvaPartita();
    aggiornaHUD();
  };

  if (pkm.mosse.length < 4) {
    pkm.mosse.push({ ...scelta, pp: scelta.ppMax });
    paga();
    await mostraDialogo(nome, [`${pkm.nome} ha riappreso ${scelta.nomeIt}!`]);
    return;
  }

  const idxDimentica = await scegliMossaDaDimenticare(pkm, scelta, pkm.mosse);
  if (idxDimentica < 0) { await mostraDialogo(nome, ['Va bene, torna quando vuoi.']); return; }
  pkm.mosse[idxDimentica] = { ...scelta, pp: scelta.ppMax };
  paga();
  await mostraDialogo(nome, [`${pkm.nome} ha dimenticato una mossa e ha riappreso ${scelta.nomeIt}!`]);
}

// Venditori dei Market dedicati di Monte Porzio Catone e Rocca di Papa.
function apriMarketMonteporzio() { apriMarketVenditore('mk-monte-porzio'); }
function apriVenditoreSpecialeMonteporzio() { apriMarketVenditore('mk-monte-porzio-speciale'); }
function apriMarketRoccaDiPapa() { apriMarketVenditore('mk-rocca-di-papa'); }
function apriVenditoreSpecialeRoccaDiPapa() { apriMarketVenditore('mk-rocca-di-papa-speciale'); }

// Venditori del Market dedicato di Ariccia (sessione 6 agosto).
function apriMarketAriccia() { apriMarketVenditore('mk-ariccia'); }
function apriVenditoreSpecialeAriccia() { apriMarketVenditore('mk-ariccia-speciale'); }

/* ============================================================
   MARINO (F9, sess. 37) — Snorlax addormentato, guardia con parola
   d'ordine, puzzle masso/pulsante MN Forza. Posizioni SEGNAPOSTO nel
   .tmj: l'utente le sposterà dove preferisce quando disegna la mappa.
   ============================================================ */

// Il Flauto Pokémon (serve per svegliare lo Snorlax addormentato, l'UNICO
// esemplare del gioco) ora lo dà Gianluca a Rocca di Papa, non più un NPC
// qui a Marino — vedi interagisciGianluca (richiesta di Luca, 9 ott 2026).

// NPC che (se convinto) rivela la parola d'ordine per passare la guardia
// che blocca l'accesso a una zona di Marino (gate NPC, vedi 'guardia_marino').
async function rivelaParolaMarino() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Comare Ersilia';
  if (stato.flags && stato.flags.marino_password) {
    await mostraDialogo(nome, ['Te l\'ho già detta, no? "Fontana dei Mori". Non te la scordà!']);
    return;
  }
  const scelta = await mostraScelta(
    'Pss... vuoi sapere la parola d\'ordine per passare dalla guardia?',
    'Sì, dimmela', 'No, lascia stare'
  );
  if (scelta !== 1) {
    await mostraDialogo(nome, ['Come vuoi. Se cambi idea, sono sempre qui.']);
    return;
  }
  if (!stato.flags) stato.flags = {};
  stato.flags.marino_password = true;
  salvaPartita();
  await mostraDialogo(nome, ['È "Fontana dei Mori". Dilla alla guardia e ti farà passare.']);
}

// Custode all'ingresso della Zona Safari: fa pagare il biglietto una volta sola
// e sblocca il flag che apre il varco bloccato da 'guardia_safari' (gate NPC).
const PREZZO_INGRESSO_SAFARI = 500;
async function pagaIngressoSafari() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Custode della Riserva';
  if (stato.flags && stato.flags.safari_pagato) {
    await mostraDialogo(nome, ['Hai già pagato il biglietto, entra pure quando vuoi!']);
    return;
  }
  const scelta = await mostraScelta(
    `{Benvenuto|Benvenuta} alla Zona Safari! L'ingresso costa ₽${PREZZO_INGRESSO_SAFARI}. Vuoi pagare?`,
    'Sì, pago', 'No, magari dopo'
  );
  if (scelta !== 1) {
    await mostraDialogo(nome, ['Va bene, torna quando vuoi provare la riserva!']);
    return;
  }
  if ((stato.soldi || 0) < PREZZO_INGRESSO_SAFARI) {
    await mostraDialogo(nome, [`Non hai abbastanza Pokéyen: te ne servono ₽${PREZZO_INGRESSO_SAFARI}.`]);
    return;
  }
  stato.soldi -= PREZZO_INGRESSO_SAFARI;
  if (!stato.flags) stato.flags = {};
  stato.flags.safari_pagato = true;
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo(nome, ['Biglietto pagato! Buona caccia nella riserva.']);
}

// NPC di Frascati che insegna la MN Taglio DOPO aver vinto la palestra (Medaglia
// Vigna). Serve a farsi strada tra gli alberi/vigne verso i Boschi del Tuscolo.
function donaTaglioFrascati() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Vecchio Vignaiolo';
  if (stato.mn && stato.mn.taglio) {
    mostraDialogo(nome, ['Te la cavi già bene tra le vigne, figliuolo!']);
    return;
  }
  if (!stato.medaglie.includes('frascati')) {
    mostraDialogo(nome, [
      'Vedo che giri tra le vigne... ma prima dimostra il tuo valore!',
      'Batti Donnie alla Palestra, poi ti insegno un trucco di noi vignaroli.'
    ]);
    return;
  }
  stato.mn.taglio = true;
  stato.zaino.mn_taglio = (stato.zaino.mn_taglio || 0) + 1;   // mossa vera, riutilizzabile
  salvaPartita();
  aggiornaHUD();
  mostraDialogo(nome, [
    '{Bravo|Brava}! Hai battuto Donnie, eh? Te lo dicevo che ce la facevi.',
    'Tieni, questa è la MN Taglio.',
    'Fatti strada tra le vigne de li Castelli, figliuolo!'
  ]);
}

// Sfida dei Porchettari (Ariccia): solo tra le 23:00 e le 02:00 (a cavallo di
// mezzanotte). Se l'orario è giusto, apre le 5 lotte di fila orchestrate da
// GameMap.avviaSfidaPorchettari; alla fine premia la Piuma (una tantum).
function sfidaPorchettari() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Learco';
  const minuti = (stato.tempo && stato.tempo.minuti) || 0;
  const inFinestra = minuti >= 1380 || minuti < 120;   // 23:00–02:00

  if (!inFinestra) {
    mostraDialogo(nome, [
      'Non vedi che stiamo ancora allestendo?!? Levati dai piedi!',
      'È troppo presto, torna più tardi!!',
    ]);
    return;
  }
  if (stato.flags && stato.flags.piuma_porchettari) {
    mostraDialogo(nome, ['Sei già stato il campione della sagra stanotte. Torna un\'altra notte!']);
    return;
  }
  mostraDialogo(nome, [
    '{Benvenuto|Benvenuta} alla sagra! Vino, porchetta e buona musica per tutti!',
    'Ma stanotte non è una sagra come le altre...',
    'Sei uno sfidante valido per i Porchettari?',
  ]).then(() => {
    if (typeof GameMap !== 'undefined' && GameMap.avviaSfidaPorchettari) {
      GameMap.avviaSfidaPorchettari();
    }
  });
}

// Sfida dei Parenti di Baso (Via dei Laghi): 5 lotte di fila, nessuna
// finestra oraria (a differenza dei Porchettari). Vittoria a tutte e 5 →
// stato.flags.famiglia_rocco_battuta (permanente, sblocca l'infermiera).
// (nome funzione/flag tecnici lasciati invariati, invisibili al giocatore)
function sfidaParentiRocco() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Ilario';
  if (stato.flags && stato.flags.famiglia_rocco_battuta) {
    mostraDialogo(nome, ['Hai già battuto tutta la famiglia. Rispetto, davero.']);
    return;
  }
  mostraDialogo(nome, [
    'Ao, fermo là! Prima de passà da qui devi vedertela co\' tutta la famija Baso.',
    'Semo in cinque, uno più duro dell\'antro. Pronto?',
  ]).then(() => {
    if (typeof GameMap !== 'undefined' && GameMap.avviaSfidaParentiRocco) {
      GameMap.avviaSfidaParentiRocco();
    }
  });
}

// Infermiera improvvisata di Via dei Laghi (compare solo dopo la sfida dei
// Parenti di Baso): cura la squadra ogni volta che le parli, come un mini
// Centro Pokémon — nessuna distanza da controllare, è già un dialogo diretto.
function curaSquadraViaLaghi() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Cesira';
  if (!stato.squadra || stato.squadra.length === 0) {
    mostraDialogo(nome, ['Nun hai ancora nessun Pokémon con te!']);
    return;
  }
  stato.squadra.forEach(p => {
    p.hpAttuale = p.hpMax;
    p.condizione = null;
    p.mosse.forEach(m => { m.pp = m.ppMax; });
  });
  salvaPartita();
  if (typeof aggiornaHUD === 'function') aggiornaHUD();
  mostraDialogo(nome, ['Doppo avè visto voatri contro tutta la famija, er minimo che pòzzo fà è curatte la squadra!', '✨ Squadra curata!']);
}

// Infiltrato nella Grotta del Vulcano (travestito da grunt GdF, sess. 7 set
// 2026): al PRIMO dialogo si limita a presentarsi sottovoce (nessuna cura
// ancora, altrimenti sarebbe troppo generoso al primo incontro); da lì in
// poi ogni volta che gli riparli cura la squadra come un Centro Pokémon
// improvvisato, esattamente come curaSquadraViaLaghi().
function curaSquadraGrottaVulcano() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = '???';
  if (!stato.flags) stato.flags = {};
  if (!stato.flags.infiltrato_grotta_vulcano_incontrato) {
    stato.flags.infiltrato_grotta_vulcano_incontrato = true;
    salvaPartita();
    mostraDialogo(nome, ['Shh! Sono un infiltrato...', 'Se ti serve curare i tuoi Pokémon, vieni pure da me!']);
    return;
  }
  if (!stato.squadra || stato.squadra.length === 0) {
    mostraDialogo(nome, ['Nun hai ancora nessun Pokémon con te!']);
    return;
  }
  stato.squadra.forEach(p => {
    p.hpAttuale = p.hpMax;
    p.condizione = null;
    p.mosse.forEach(m => { m.pp = m.ppMax; });
  });
  salvaPartita();
  if (typeof aggiornaHUD === 'function') aggiornaHUD();
  mostraDialogo(nome, ['Ecco fatto, tutto a posto! Occhio ai miei "colleghi"...', '✨ Squadra curata!']);
}

// Dott.ssa Ferrante, Lugia Ruin Valley (24 ott 2026, richiesta esplicita di
// Luca): "c'è qualcosa di strano, bisognerebbe indagare" — cura la squadra
// come un Centro Pokémon improvvisato, stesso pattern di curaSquadraViaLaghi.
function curaSquadraLugiaRuinValley() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Dott.ssa Ferrante';
  if (!stato.squadra || stato.squadra.length === 0) {
    mostraDialogo(nome, ['Non hai ancora nessun Pokémon con te!']);
    return;
  }
  stato.squadra.forEach(p => {
    p.hpAttuale = p.hpMax;
    p.condizione = null;
    p.mosse.forEach(m => { m.pp = m.ppMax; });
  });
  salvaPartita();
  if (typeof aggiornaHUD === 'function') aggiornaHUD();
  mostraDialogo(nome, [
    'Studio questa valle da mesi: c\'è un\'attività energetica che non riesco a spiegarmi.',
    'Nel dubbio ti tengo i Pokémon sempre al top, mi servi lucido per indagare insieme a me!',
    '✨ Squadra curata!',
  ]);
}

// Signore di Colonna 2 (25 ott 2026, richiesta esplicita di Luca: era un
// gate, ora regala un piccolo oggetto una volta sola).
function regaloColonna2Gate3() {
  if (!stato.flags) stato.flags = {};
  if (stato.flags.colonna2_regalo_dato) return;
  stato.flags.colonna2_regalo_dato = true;
  if (!stato.zaino.iperpozione) stato.zaino.iperpozione = 0;
  stato.zaino.iperpozione += 1;
  salvaPartita();
  if (typeof aggiornaHUD === 'function') aggiornaHUD();
  if (typeof mostraToast === 'function') mostraToast('🧴 Hai ricevuto 1× Iperpozione!', 2500);
}

// Scienziato prigioniero del GdF (Grotta del Vulcano, 3° piano, sess. 8 set
// 2026): sempre visibile, ma finché il boss è vivo non gli si può parlare
// per davvero (è sorvegliato). Il "vero" dialogo di ringraziamento + Pietra
// Rubino parte da solo appena il boss cade (CUTSCENE grotta_vulcano_boss_dopo
// in dati/cutscene.js) — questa funzione gestisce solo chi gli parla PRIMA
// (flavor text) o DOPO che se n'è già andato (caso limite).
function parlaScienziatoGrottaVulcano() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nome = 'Professor Anselmi';
  if (!stato.flags) stato.flags = {};
  if (!stato.flags.gdf_boss_grotta_vulcano_sconfitto) {
    mostraDialogo('???', ['(È incatenato e sorvegliato a vista... non riesci ad avvicinarti abbastanza da parlargli, non finché quei GdF sono qui.)']);
    return;
  }
  mostraDialogo(nome, ['Grazie ancora per avermi salvato!']);
}

/* ============================================================
   PENSIONE POKÉMON — Nemi (F9.3)
   Lasci 1-2 Pokémon.
   - UNO SOLO: si allena da solo, EXP_PENSIONE_LIVELLO EXP vera ogni
     PASSI_PENSIONE_LIVELLO passi camminati dal giocatore (mai sopra il
     level cap — niente scorciatoie, richiesta esplicita di Luca il 6 ott
     2026: "non deve diventare overpower"; passi invece di giorni di gioco,
     26 ott 2026, altra richiesta esplicita: "2500 passi = 250 exp").
   - DUE, COMPATIBILI (maschio+femmina della stessa specie, oppure Ditto +
     qualsiasi altra specie non asessuata): NON si allenano più da soli,
     dopo GIORNI_PENSIONE_UOVO giorni insieme nasce un uovo. L'uovo va
     ritirato dal giocatore, viaggia nella squadra e si schiude dopo
     PASSI_SCHIUSA_UOVO passi nello stadio 1 (Lv.5) della specie non-Ditto.
   - DUE, NON compatibili: ognuno si allena per conto suo come se fosse solo.
   ============================================================ */

// Sess. 25 ott 2026 (segnalato da Luca: "la pensione non lo fa", soglie
// troppo lunghe per notarlo giocando) — 20 giorni di gioco valgono ~28800
// passi (quasi un'intera sessione di test): ridotte a soglie che si notano
// davvero in una sessione normale. L'uovo usa "2 settimane" testuali, la
// richiesta esplicita di Luca.
// Allenamento singolo passato da "giorni di gioco → livello intero" a
// "passi camminati → EXP vera" (26 ott 2026, richiesta esplicita di Luca:
// "2500 passi = 250 exp al Pokémon") — usa stato.passi, lo stesso contatore
// globale già usato per repellente/schiusa uova, non più stato.tempo.giorno.
const PASSI_PENSIONE_LIVELLO = 2500; // passi del giocatore per ogni erogazione
const EXP_PENSIONE_LIVELLO   = 250;  // EXP vera data al Pokémon ogni PASSI_PENSIONE_LIVELLO
const GIORNI_PENSIONE_UOVO   = 14;   // 2 settimane di gioco insieme (coppia compatibile) prima che nasca l'uovo
const PASSI_SCHIUSA_UOVO      = 10000; // passi camminati col giocatore prima della schiusa

// I 21 leggendari (Gen 1-3, vedi CLAUDE.md): MAI uova, nemmeno con Ditto —
// a differenza degli altri asessuati "veri" (Magnemite/Voltorb/Staryu/
// Porygon), per i leggendari l'esclusione non basta farla passare dal
// genere perché il controllo Ditto nella funzione sotto la scavalcherebbe.
const PENSIONE_LEGGENDARI_ESCLUSI = new Set([
  144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251,
  377, 378, 379, 380, 381, 382, 383, 384, 385, 386,
]);

// Due Pokémon della pensione possono fare un uovo insieme?
function pensioneCompatibili(a, b) {
  if (!a || !b) return false;
  if (PENSIONE_LEGGENDARI_ESCLUSI.has(a.id) || PENSIONE_LEGGENDARI_ESCLUSI.has(b.id)) return false;
  const DITTO = 132;
  if (a.id === DITTO && b.id === DITTO) return false;           // due Ditto: niente
  if (a.id === DITTO || b.id === DITTO) return true;             // Ditto + chiunque altro (tranne leggendari, già escluso sopra)
  if (a.genere === 'N' || b.genere === 'N') return false;        // asessuati (non-Ditto): niente
  if (!a.genere || !b.genere || a.genere === b.genere) return false; // serve maschio+femmina
  if (typeof Battle === 'undefined' || !Battle.trovaSpecieBase) return false;
  return Battle.trovaSpecieBase(a.id) === Battle.trovaSpecieBase(b.id);
}

// Specie (stadio 1) del cucciolo che nascerà da una coppia compatibile
function pensioneSpecieUovo(a, b) {
  const DITTO = 132;
  const genitore = a.id === DITTO ? b : a; // se a è Ditto, la specie viene da b (e viceversa)
  return Battle.trovaSpecieBase(genitore.id);
}

// Crea l'oggetto "uovo" che viaggia nella squadra come un Pokémon in più.
// hpMax/hpAttuale a 0 di proposito: tiene l'uovo fuori da ogni logica di
// battaglia (mai selezionato come attivo, mai considerato "vivo") anche
// dopo una cura completa al Centro Pokémon (che imposta hpAttuale = hpMax).
function creaUovo(speciePadreId) {
  return {
    uovo: true,
    id: null,
    nome: 'Uovo',
    tipi: [],
    sprite: {
      fronte: 'sprites/Oggetti/000.png',
      retro:  'sprites/Oggetti/000.png',
    },
    livello: 0,
    hpMax: 0,
    hpAttuale: 0,
    mosse: [],
    basi: {},
    mod: { attack: 0, defense: 0, 'special-attack': 0, 'special-defense': 0, speed: 0, accuracy: 0, evasion: 0 },
    condizione: null,
    felicita: 0,
    oggetto: null,
    genere: 'N',
    speciePadre: speciePadreId,
    passiRimanenti: PASSI_SCHIUSA_UOVO,
  };
}

// Chiamata ad ogni passo (il costo è trascurabile: solo confronti fra numeri,
// nessun ciclo pesante) — controlla il GIORNO attuale contro i giorni di
// deposito e applica uovo/livelli quando sono passati abbastanza giorni.
function aggiornaPensione() {
  if (!stato.pensione || !stato.tempo) return;
  const p = stato.pensione;
  const giornoOra = stato.tempo.giorno;
  const coppiaCompatibile = p.slot1 && p.slot2 && pensioneCompatibili(p.slot1, p.slot2);

  if (coppiaCompatibile) {
    if (!p.uovoPronto && p.giornoCoppia != null && giornoOra - p.giornoCoppia >= GIORNI_PENSIONE_UOVO) {
      p.uovoPronto = true;
      if (typeof salvaPartita === 'function') salvaPartita();
    }
    return; // coppia compatibile: niente livelli individuali, solo l'uovo
  }

  // Non c'è una coppia compatibile: ogni occupante (1 o 2 incompatibili)
  // si allena per conto suo. _livellaPensioneSingolo consuma blocchi di
  // PASSI_PENSIONE_LIVELLO passi uno alla volta (se il giocatore non torna
  // per 7500 passi, ne recupera 3 blocchi di EXP, non uno solo).
  if (p.slot1) _livellaPensioneSingolo(p, 'slot1', 'passiSlot1');
  if (p.slot2) _livellaPensioneSingolo(p, 'slot2', 'passiSlot2');
}

// Asincrona (Battle.assegnaExpFuoriBattaglia fa fetch delle mosse nuove su
// PokéAPI): chiamata senza await da aggiornaPensione (va bene, non deve
// bloccare il movimento), ma AL SUO INTERNO aspetta ogni erogazione di EXP
// una alla volta, così più blocchi recuperati insieme non corrono in
// parallelo sullo stesso Pokémon (rischio reale: due evoluzioni/doppio
// apprendimento mosse quasi simultanei sulla stessa istanza).
async function _livellaPensioneSingolo(p, chiaveSlot, chiavePassi) {
  if (p[chiavePassi] == null) return;
  let cambiato = false;
  while ((stato.passi || 0) - p[chiavePassi] >= PASSI_PENSIONE_LIVELLO) {
    const pkm = p[chiaveSlot];
    const cap = (typeof stato !== 'undefined' && stato.levelCap) || 100;
    if (typeof Battle === 'undefined' || !Battle.assegnaExpFuoriBattaglia || pkm.livello >= cap - 1) {
      // Al cap: il contatore non avanza più, resta fermo finché il cap
      // non sale (prossima medaglia) — niente EXP "in banca" perduta.
      break;
    }
    await Battle.assegnaExpFuoriBattaglia(pkm, EXP_PENSIONE_LIVELLO, cap);
    p[chiavePassi] += PASSI_PENSIONE_LIVELLO;
    cambiato = true;
  }
  if (cambiato) {
    if (typeof aggiornaHUD === 'function') aggiornaHUD();
    if (typeof salvaPartita === 'function') salvaPartita();
  }
}

// Chiamata ad ogni passo (da alPasso): fa avanzare la schiusa di ogni uovo
// presente in squadra.
function aggiornaUova() {
  if (!stato.squadra) return;
  stato.squadra.forEach(p => {
    if (p && p.uovo) p.passiRimanenti -= 1;
  });
  const pronto = stato.squadra.find(p => p && p.uovo && p.passiRimanenti <= 0);
  if (pronto) schiudiUovo(pronto);
}

async function schiudiUovo(uovo) {
  const idx = stato.squadra.indexOf(uovo);
  if (idx < 0) return;
  try {
    const nuovo = await Battle.creaIstanza(uovo.speciePadre, 5);
    segnaPokedex(nuovo.id, nuovo.nome, nuovo.sprite && nuovo.sprite.fronte, true);
    stato.squadra[idx] = nuovo;
    salvaPartita();
    aggiornaHUD();
    mostraToast(`🥚✨ L'uovo si è schiuso! È nato ${nuovo.nome} (Lv.5)!`, 6000);
  } catch (err) {
    console.error('[Pensione] Errore nella schiusa dell\'uovo:', err);
  }
}

// NPC della Pensione Pokémon di Nemi: deposita/ritira 1-2 Pokémon, ritira
// l'uovo quando è pronto.
async function interagisciPensione() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const nomeNpc = 'Nonna dell\'Asilo';
  if (!stato.pensione) stato.pensione = { slot1: null, slot2: null, passiSlot1: null, passiSlot2: null, giornoCoppia: null, uovoPronto: false };

  if (stato.pensione.uovoPronto) {
    if (stato.squadra.length >= 6) {
      await mostraDialogo(nomeNpc, [
        'I tuoi Pokémon... non so come dirlo... c\'è un uovo pronto, ma la tua squadra è piena!',
        'Fa\' posto e torna a trovamme.',
      ]);
      return;
    }
    const speciePadre = pensioneSpecieUovo(stato.pensione.slot1, stato.pensione.slot2);
    stato.squadra.push(creaUovo(speciePadre));
    stato.pensione.uovoPronto = false;
    // I genitori restano alla pensione: il prossimo uovo riparte da oggi,
    // non si fermano — coerente con i giochi veri (si può continuare a
    // ritirare uova dalla stessa coppia).
    stato.pensione.giornoCoppia = (stato.tempo && stato.tempo.giorno) || null;
    salvaPartita();
    aggiornaHUD();
    await mostraDialogo(nomeNpc, [
      'I tuoi Pokémon... non so come dirlo... prendi questo uovo!',
      'Portalo con te e continua a camminare: prima o poi si schiuderà!',
    ]);
    return;
  }

  const occupanti = [stato.pensione.slot1, stato.pensione.slot2].filter(Boolean);

  await mostraDialogo(nomeNpc, [
    '{Bentornato|Bentornata} alla Pensione Pokémon de Nemi!',
    occupanti.length === 0
      ? 'Se vuoi, pòzzo tené\' compagnia a uno o due dei tu\' Pokémon.'
      : `Ho co\' me ${occupanti.length} tuo${occupanti.length > 1 ? 'i' : ''} Pokémon: ${occupanti.map(p => p.nome).join(' e ')}.`,
  ]);

  const opzioniMenu = [];
  if (occupanti.length < 2) opzioniMenu.push('Lascia un Pokémon');
  // 25 ott 2026 (richiesta esplicita di Luca): con 2 occupanti deve poter
  // ritirarne SOLO UNO, lasciando l'altro a continuare ad allenarsi/fare
  // l'uovo — prima si potevano ritirare solo tutti insieme.
  if (occupanti.length === 1) opzioniMenu.push('Ritira il tuo Pokémon');
  if (occupanti.length === 2) {
    opzioniMenu.push('Ritira un Pokémon');
    opzioniMenu.push('Ritira entrambi');
  }
  opzioniMenu.push('Niente, grazie');

  const scelta = await mostraSceltaLista('Cosa vuoi fare?', opzioniMenu);
  const testoScelta = opzioniMenu[scelta];

  if (testoScelta === 'Lascia un Pokémon') await depositaPensione(nomeNpc);
  else if (testoScelta === 'Ritira il tuo Pokémon' || testoScelta === 'Ritira entrambi') await ritiraPensione(nomeNpc);
  else if (testoScelta === 'Ritira un Pokémon') await ritiraUnoPensione(nomeNpc);
}

// Ritira UN SOLO Pokémon dalla pensione (richiesta esplicita di Luca, 25
// ott 2026), lasciando l'altro occupante: se quello rimasto faceva parte
// di una coppia compatibile, il conto dell'uovo si azzera (non c'è più
// coppia) e torna ad allenarsi da solo da oggi.
async function ritiraUnoPensione(nomeNpc) {
  const occupanti = [];
  if (stato.pensione.slot1) occupanti.push({ slot: 'slot1', p: stato.pensione.slot1 });
  if (stato.pensione.slot2) occupanti.push({ slot: 'slot2', p: stato.pensione.slot2 });
  if (occupanti.length === 0) return;
  if (stato.squadra.length >= 6) {
    await mostraDialogo(nomeNpc, ['Nun c\'hai posto in squadra! Libera uno slot prima de torna\'.']);
    return;
  }
  const opzioni = occupanti.map(({ p }) => {
    const iconaGenere = p.genere === 'M' ? '♂' : (p.genere === 'F' ? '♀' : '—');
    return `${p.nome} Lv.${p.livello} (${iconaGenere})`;
  });
  const scelta = await mostraSceltaLista('Quale dei due vuoi ritirare?', opzioni);
  if (scelta < 0) return;
  const { slot, p } = occupanti[scelta];
  stato.squadra.push(p);
  stato.pensione[slot] = null;
  stato.pensione['passi' + (slot === 'slot1' ? 'Slot1' : 'Slot2')] = null;
  // Restava solo l'altro occupante: niente più coppia, azzera il conto
  // dell'uovo e fa ripartire l'allenamento in solitaria da ora (passi
  // attuali come nuova base).
  stato.pensione.giornoCoppia = null;
  const rimasto = slot === 'slot1' ? stato.pensione.slot2 : stato.pensione.slot1;
  if (rimasto) {
    const chiavePassiRimasto = (slot === 'slot1') ? 'passiSlot2' : 'passiSlot1';
    stato.pensione[chiavePassiRimasto] = stato.passi || 0;
  }
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo(nomeNpc, [`Eccolo qua, ${p.nome}!`]);
}

async function depositaPensione(nomeNpc) {
  const eleggibili = stato.squadra
    .map((p, idx) => ({ p, idx }))
    .filter(({ p }) => !p.uovo);
  if (eleggibili.length <= 1) {
    await mostraDialogo(nomeNpc, ['Devi avé\' almeno un Pokémon co\' te fori dalla pensione!']);
    return;
  }
  const opzioni = eleggibili.map(({ p }) => {
    const iconaGenere = p.genere === 'M' ? '♂' : (p.genere === 'F' ? '♀' : '—');
    return `${p.nome} Lv.${p.livello} (${iconaGenere})`;
  });
  const scelta = await mostraSceltaLista('Quale Pokémon vuoi lasciare alla pensione?', opzioni);
  if (scelta < 0) return;
  const { p, idx } = eleggibili[scelta];
  if (!p.genere && typeof Battle !== 'undefined' && Battle.generaGenere) p.genere = Battle.generaGenere(p.id);

  stato.squadra.splice(idx, 1);
  const passiOra = stato.passi || 0;
  const oggi = (stato.tempo && stato.tempo.giorno) || 1;
  if (!stato.pensione.slot1) { stato.pensione.slot1 = p; stato.pensione.passiSlot1 = passiOra; }
  else { stato.pensione.slot2 = p; stato.pensione.passiSlot2 = passiOra; }
  // Se con questo deposito si forma una coppia compatibile, il livellamento
  // in solitaria si ferma da qui e parte il conto alla rovescia dell'uovo
  // (l'uovo resta a giorni di gioco, non a passi — richiesta di Luca).
  if (stato.pensione.slot1 && stato.pensione.slot2 && pensioneCompatibili(stato.pensione.slot1, stato.pensione.slot2)) {
    stato.pensione.giornoCoppia = oggi;
  }
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo(nomeNpc, [`Va bene, me prendo cura de ${p.nome}!`]);
}

async function ritiraPensione(nomeNpc) {
  const occupanti = [stato.pensione.slot1, stato.pensione.slot2].filter(Boolean);
  if (occupanti.length === 0) return;
  if (stato.squadra.length + occupanti.length > 6) {
    await mostraDialogo(nomeNpc, ['Nun c\'hai posto abbastanza in squadra pe\' tutti e due! Libera qualche slot prima de torna\'.']);
    return;
  }
  occupanti.forEach(p => stato.squadra.push(p));
  stato.pensione.slot1 = null;
  stato.pensione.slot2 = null;
  stato.pensione.passiSlot1 = null;
  stato.pensione.passiSlot2 = null;
  stato.pensione.giornoCoppia = null;
  salvaPartita();
  aggiornaHUD();
  await mostraDialogo(nomeNpc, ['Eccoli qua, sani e contenti!']);
}

// NPC del Tunnel Roccioso 4F (sessione 6 agosto): fa scattare la scena
// Latios/Latias (GameMap.avviaLatiosLatiasScena) — dialogo, fuga, roaming.
function avviaLatiosLatiasScena() {
  if (typeof GameMap !== 'undefined' && GameMap.avviaLatiosLatiasScena) {
    GameMap.avviaLatiosLatiasScena();
  }
}

// Apre il menu sulla tab Market (chiamata dal marker 🛒 sulla mappa)
function apriMarket(idMarket) {
  if (stato.incontroAttivo || dialogoInCorso) return;

  const market = POKE_MARKET.find(m => m.id === idMarket);
  if (!market) return;
  const distanza = GameMap.distanzaMetri(stato.posizione, market);
  if (distanza > RAGGIO_MARKET) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati al Poké Market!`);
    return;
  }

  if (typeof GameMap !== 'undefined' && GameMap.apriMarketNativo) { GameMap.apriMarketNativo(); return; }
  GameMap.bloccaMovimento();
  document.getElementById('pannello-menu').classList.remove('nascosto');
  mostraSezioneMenu('market');
}

// Disegna la tab Market: saldo + merce del market più vicino
function renderMarket(contenuto) {
  const market = marketVicino();

  // Intestazione col saldo (sempre visibile)
  const testata = document.createElement('div');
  testata.className = 'market-saldo';
  testata.innerHTML = `💰 Il tuo portafoglio: <b>₽ ${(stato.soldi || 0).toLocaleString('it-IT')}</b>`;
  contenuto.appendChild(testata);

  if (!market) {
    const vuoto = document.createElement('p');
    vuoto.className = 'menu-vuoto';
    vuoto.textContent = 'Per comprare, avvicinati al 🛒 Poké Market di un comune (di fianco al Centro Pokémon).';
    contenuto.appendChild(vuoto);
    return;
  }

  const titolo = document.createElement('p');
  titolo.className = 'menu-nota';
  titolo.innerHTML = `🛒 <b>Poké Market di ${market.comune}</b>`;
  contenuto.appendChild(titolo);

  market.merce.forEach(chiave => {
    const oggetto = OGGETTI[chiave];
    if (!oggetto) return;
    const posseduti = stato.zaino[chiave] || 0;
    const troppoCaro = (stato.soldi || 0) < oggetto.prezzo;

    const riga = document.createElement('div');
    riga.className = 'card-oggetto';
    riga.innerHTML =
      `<span class="oggetto-icona">${oggetto.icona}</span>` +
      `<div class="card-info">` +
        `<div class="card-riga1"><b>${oggetto.nome}</b> <span>₽ ${oggetto.prezzo.toLocaleString('it-IT')}</span></div>` +
        `<small>${oggetto.descrizione}</small>` +
        `<small class="market-posseduti">Ne hai: ${posseduti}</small>` +
      `</div>` +
      `<button class="btn-preleva" ${troppoCaro ? 'disabled' : ''}>Compra</button>`;
    riga.querySelector('.btn-preleva').addEventListener('click', () => compraOggetto(chiave));
    contenuto.appendChild(riga);
  });

  const nota = document.createElement('p');
  nota.className = 'menu-nota';
  nota.textContent = 'Ogni clic su "Compra" acquista un pezzo. I soldi si guadagnano battendo allenatori e Capipalestra.';
  contenuto.appendChild(nota);
}

// Acquista un'unità dell'oggetto e aggiorna il portafoglio
// `qta` (sess. 1 ott 2026, richiesta di Luca): prima si comprava un oggetto
// alla volta, ora MarketScene mostra un contatore (frecce su/giù) e passa
// qui la quantità scelta in un colpo solo.
function compraOggetto(chiave, qta) {
  const oggetto = OGGETTI[chiave];
  if (!oggetto || oggetto.prezzo === undefined) return;
  qta = Math.max(1, parseInt(qta, 10) || 1);
  const costo = oggetto.prezzo * qta;

  if ((stato.soldi || 0) < costo) {
    mostraToast('💸 Non hai abbastanza Pokéyen!');
    return;
  }

  stato.soldi -= costo;
  stato.zaino[chiave] = (stato.zaino[chiave] || 0) + qta;
  salvaPartita();
  aggiornaHUD();
  const messaggioQta = qta > 1 ? `${oggetto.nome} ×${qta}` : oggetto.nome;
  mostraToast(`🛒 Hai comprato ${messaggioQta}! (–₽${costo.toLocaleString('it-IT')})`);
  if (typeof mostraSezioneMenu === 'function') mostraSezioneMenu('market'); // ridisegna il vecchio pannello DOM, se ancora attivo
}

// Prezzo di vendita di un oggetto: metà del prezzo d'acquisto, come nei
// giochi veri (richiesta esplicita di Luca, 9 ott 2026 — "Vendita al
// Market: non si può vendere. Introduci la vendita al valore dell'oggetto
// ×0.5"). Minimo 1 Pokéyen per non svendere a zero gli oggetti già economici.
function prezzoVendita(chiave) {
  const oggetto = OGGETTI[chiave];
  if (!oggetto || !oggetto.prezzo) return 0;
  return Math.max(1, Math.floor(oggetto.prezzo * 0.5));
}

function vendiOggetto(chiave, qta) {
  const oggetto = OGGETTI[chiave];
  const posseduti = stato.zaino[chiave] || 0;
  if (!oggetto || !oggetto.prezzo || posseduti <= 0) return;
  qta = Math.max(1, Math.min(posseduti, parseInt(qta, 10) || 1));
  const ricavo = prezzoVendita(chiave) * qta;

  stato.zaino[chiave] -= qta;
  if (stato.zaino[chiave] <= 0) delete stato.zaino[chiave];
  stato.soldi = (stato.soldi || 0) + ricavo;
  salvaPartita();
  aggiornaHUD();
  const messaggioQta = qta > 1 ? `${oggetto.nome} ×${qta}` : oggetto.nome;
  mostraToast(`💰 Hai venduto ${messaggioQta}! (+₽${ricavo.toLocaleString('it-IT')})`);
}

/* ============================================================
   NPC DELLE CITTÀ (F9) — abitanti (colore locale) e donatori MN
   ============================================================ */

// Parla con la "gente del posto": una battuta a caso del comune
async function interagisciAbitanti(idGruppo) {
  if (stato.incontroAttivo || dialogoInCorso) return;

  const gruppo = ABITANTI.find(a => a.id === idGruppo);
  if (!gruppo) return;

  const distanza = GameMap.distanzaMetri(stato.posizione, gruppo);
  if (distanza > 150) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati al paese!`);
    return;
  }

  const battuta = gruppo.battute[Math.floor(Math.random() * gruppo.battute.length)];
  await mostraDialogo(battuta.nome, [battuta.testo]);
}

// Donatori delle MN: regalano la MN se hai abbastanza Medaglie
async function interagisciDonatore(idDonatore) {
  if (stato.incontroAttivo || dialogoInCorso) return;

  const d = DONATORI_MN.find(x => x.id === idDonatore);
  if (!d) return;

  const distanza = GameMap.distanzaMetri(stato.posizione, d);
  if (distanza > 120) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati!`);
    return;
  }

  // Già ottenuta
  if (stato.mn && stato.mn[d.mn]) {
    await mostraDialogo(d.nome, d.dialogoDopo);
    return;
  }

  // Non hai ancora abbastanza Medaglie
  if (stato.medaglie.length < d.medaglieMin) {
    await mostraDialogo(d.nome, d.dialogoPrima);
    return;
  }

  // Consegna la MN!
  await mostraDialogo(d.nome, d.dialogoDono);
  if (!stato.mn) stato.mn = { taglio: false, surf: false, volo: false };
  stato.mn[d.mn] = true;
  if (OGGETTI[`mn_${d.mn}`]) stato.zaino[`mn_${d.mn}`] = (stato.zaino[`mn_${d.mn}`] || 0) + 1;
  stato.ultimaZonaLocked = null; // così le zone appena sbloccate vengono ricontrollate
  salvaPartita();
  aggiornaHUD();

  mostraToast(`🎉 Hai ottenuto la ${d.nomeMN}!`, 5000);

  // Messaggio di aiuto specifico per la MN
  if (d.mn === 'surf') {
    await mostraDialogo('🌊 MN Surf', ['Ora puoi attraversare l\'acqua: prova ad avvicinarti al Lago Albano o al Lago di Nemi!']);
  } else if (d.mn === 'taglio') {
    await mostraDialogo('🌳 MN Taglio', ['Il Boschetto Segreto dietro l\'Abbazia di Grottaferrata è ora accessibile.']);
  } else if (d.mn === 'volo') {
    await mostraDialogo('✈️ MN Volo', ['È comparso il pulsante ✈️ in basso a destra: premilo per volare verso un comune già visitato!']);
  }
}

// Donatori MN sul motore Tiled: nessun controllo di distanza (ci pensa il
// raggio di interazione [A]/Spazio del motore mappe), stesso testo/gate a
// Medaglie di DONATORI_MN. Una funzione per donatore perché l'"azione" di un
// NPC Tiled si chiama senza argomenti (window[dati.azione]()).
async function _interagisciDonatoreTiled(idDonatore) {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const d = DONATORI_MN.find(x => x.id === idDonatore);
  if (!d) return;

  if (stato.mn && stato.mn[d.mn]) {
    await mostraDialogo(d.nome, d.dialogoDopo);
    return;
  }
  const medagliaOk = d.palestraRichiesta
    ? stato.medaglie.includes(d.palestraRichiesta)
    : stato.medaglie.length >= d.medaglieMin;
  if (!medagliaOk) {
    await mostraDialogo(d.nome, d.dialogoPrima);
    return;
  }
  // Donatore "custodito" da un allenatore (es. Nonna Assunta/il nipote,
  // MN Surf): medaglia giusta ma trainer non ancora battuto -> dialogo
  // dedicato, niente MN.
  const trainerOk = !d.trainerRichiesto ||
    (stato.allenatoriBattuti && stato.allenatoriBattuti.includes(d.trainerRichiesto));
  if (!trainerOk) {
    await mostraDialogo(d.nome, d.dialogoPrimaNipote || d.dialogoPrima);
    return;
  }

  await mostraDialogo(d.nome, d.dialogoDono);
  if (!stato.mn) stato.mn = { taglio: false, surf: false, volo: false };
  stato.mn[d.mn] = true;
  if (OGGETTI[`mn_${d.mn}`]) stato.zaino[`mn_${d.mn}`] = (stato.zaino[`mn_${d.mn}`] || 0) + 1;
  stato.ultimaZonaLocked = null;
  salvaPartita();
  aggiornaHUD();
  mostraToast(`🎉 Hai ottenuto la ${d.nomeMN}!`, 5000);
}

// NB: la MN Taglio è già ottenibile a Frascati (donaTaglioFrascati, dopo la
// Medaglia Vigna) — non va duplicata con un secondo donatore.
function interagisciDonatoreSurf() { _interagisciDonatoreTiled('mn-surf'); }
function interagisciDonatoreVolo() { _interagisciDonatoreTiled('mn-volo'); }
function interagisciDonatoreSpaccaroccia() { _interagisciDonatoreTiled('mn-spaccaroccia'); }

/* ============================================================
   MUSEO DELLE NAVI ROMANE DI NEMI — evento F10 (Team GdF)
   ============================================================ */

async function interagisciMuseoNavi() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (typeof MUSEO_NAVI === 'undefined') return;

  const distanza = GameMap.distanzaMetri(stato.posizione, MUSEO_NAVI);
  if (distanza > MUSEO_NAVI.raggioInterazione) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati al Museo!`);
    return;
  }

  if (!stato.flags) stato.flags = {};

  // Già visto tutto e GdF sconfitto → tranquillità al museo
  if (stato.flags.gdFSconfitto) {
    await mostraDialogo('Museo delle Navi Romane', [
      'Le navi di Caligola riposano sul fondo del lago in tutto il loro splendore.',
      'Le Sfere sono tornate alle loro teche. La pace regna sul Lago di Nemi.',
      'In fondo, forse, i leggendari non vogliono essere controllati da nessuno.',
    ]);
    return;
  }

  // Già avvenuto il furto, ma GdF non ancora sconfitto → riferimento alla situazione
  if (stato.flags.sfereRubate) {
    await mostraDialogo('Custode del Museo', [
      'Non entrare! Il Team GdF ha assaltato il museo e ha rubato le Sfere!',
      'Le autorità stanno investigando… ma i grunti si sono già dileguati.',
      'Bisogna fermarli prima che raggiungano il cratere.',
    ]);
    return;
  }

  // PRIMA VISITA: cutscene del furto
  if (!stato.flags.museoVisitato) {
    // Prima un po' di atmosfera
    await mostraDialogo('Custode del Museo', [
      '{Benvenuto|Benvenuta}! Queste sono le navi dell\'imperatore Caligola, affondate nel Lago di Nemi per duemila anni.',
      'Nell\'ultima sala esponiamo due reperti rarissimi: le Sfere d\'Acqua e di Terra, trovate nella stiva.',
      'Si dice che abbiano un\'energia… particolare. I ricercatori le studiano ancora.',
    ]);

    // La scena del furto
    await mostraDialogo('🔷 Agente GdF', [
      'TEAM GdF IN AZIONE! Tutti fermi!',
      'L\'Admin Fulvia vuole quelle sfere. Voi state qui buoni.',
    ]);

    await mostraDialogo('🔷 Agente GdF', [
      '…ecco qua. Sfera dell\'Acqua e Sfera della Terra.',
      'Con queste sveglieremo Kyogre e Groudon. Il Comandante Crasso sarà contento.',
    ]);

    await mostraDialogo('🔷 Agente GdF', [
      '(rivolgendosi a te) Tu… un allenatore. Curioso.',
      'Stai alla larga, {ragazzo|ragazza}. Il Team GdF non fa prigionieri.',
      '(i grunti fuggono col bottino)',
    ]);

    await mostraDialogo('Custode del Museo', [
      'Hanno preso le Sfere! Qualcuno chiami la polizia!',
      'Quegli oggetti hanno un potere immenso… se cadono nelle mani sbagliate…',
      'Ti prego, fermali! Il Lago di Nemi non deve soffrire di nuovo.',
    ]);

    stato.flags.museoVisitato = true;
    stato.flags.sfereRubate   = true;
    salvaPartita();

    mostraToast('🔷 Il Team GdF ha rubato le Sfere! Trova i loro laboratori!', 5000);
    return;
  }
}

/* ============================================================
   SISTEMA LEGGENDARI (F11)
   ============================================================ */

// Controlla se un leggendario è già stato catturato permanentemente
function legCatturato(id) {
  return Array.isArray(stato.legCatturati) && stato.legCatturati.includes(id);
}

// Controlla se un leggendario è scomparso per sempre (KO × 3)
function legScomparso(id) {
  return Array.isArray(stato.legScomparsi) && stato.legScomparsi.includes(id);
}

// Controlla se il cooldown di zona è attivo per quel leggendario
function legCooldownAttivo(id, zonaId) {
  return stato.legCooldown && stato.legCooldown.id === id && stato.legCooldown.zonaId === zonaId;
}

// Avvia la battaglia con un leggendario (fuga impossibile).
// dialogo = { nome, righe } (opzionale, mostrato prima della battaglia)
// onFineExtra = funzione chiamata dopo la battaglia (per effetti specifici del leggendario)
async function triggeraLeggendario(id, livello, nomeSpec, dialogo, onFineExtra) {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (legCatturato(id) || legScomparso(id)) return;

  // Controlla il timer di respawn (dopo un KO accidentale)
  const respawnInfo = stato.legRespawn ? stato.legRespawn[id] : null;
  if (respawnInfo && stato.tempo.giorno < respawnInfo.giornoRespawn) return;
  if (respawnInfo && stato.tempo.giorno >= respawnInfo.giornoRespawn) {
    delete stato.legRespawn[id]; // respawn timer scaduto: è di nuovo disponibile
  }

  stato.incontroAttivo = true;
  GameMap.bloccaMovimento();

  const zonaAttuale = World.trovaZona(stato.posizione.lat, stato.posizione.lon);
  stato.legCooldown = { id, zonaId: zonaAttuale ? zonaAttuale.id : 'legfisso' };

  if (dialogo) await mostraDialogo(dialogo.nome, dialogo.righe);

  Battle.avvia({
    idPokemon: id,
    livello:   livello,
    fuggireImpossibile: true,
    stato:     stato,
    onFine: (esito) => {
      if (esito === 'cattura') {
        if (!Array.isArray(stato.legCatturati)) stato.legCatturati = [];
        if (!stato.legCatturati.includes(id)) stato.legCatturati.push(id);
        terminaIncontro(esito);
        if (onFineExtra) onFineExtra(esito);
        mostraToast(`🌟 ${nomeSpec} catturato! È nella tua squadra o nel Box.`, 5000);
      } else if (esito === 'vittoria') {
        // Leggendario sconfitto accidentalmente: sistema respawn
        if (!stato.legRespawn) stato.legRespawn = {};
        if (!stato.legScomparsi) stato.legScomparsi = [];
        const info = stato.legRespawn[id] || { tentativi: 0 };
        info.tentativi = (info.tentativi || 0) + 1;
        if (info.tentativi >= 3) {
          stato.legScomparsi.push(id);
          delete stato.legRespawn[id];
          terminaIncontro(esito);
          if (onFineExtra) onFineExtra(esito);
          mostraToast(`☠️ ${nomeSpec} è scomparso per sempre dai Castelli...`, 7000);
        } else {
          info.giornoRespawn = stato.tempo.giorno + 7;
          stato.legRespawn[id] = info;
          const rimasti = 3 - info.tentativi;
          terminaIncontro(esito);
          if (onFineExtra) onFineExtra(esito);
          if (stato.flags.villa_mew_fuggito && id === 151) mostraToast('🌸 Mew è volato via ridendo. Lo ritroverai rifacendo la torre della Villa.', 7000);
          else mostraToast(`⚠️ ${nomeSpec} sconfitto! Riapparirà tra 7 giorni. (${rimasti} chance rimast${rimasti === 1 ? 'a' : 'e'})`, 7000);
        }
        salvaPartita();
      } else {
        // sconfitta del giocatore: nessuna penalità per il leggendario
        terminaIncontro(esito);
        if (onFineExtra) onFineExtra(esito);
      }
    }
  });
}

// Incontro ROAMING (Latios/Latias, sessione 6 agosto — stesso schema pronto
// per Raikou/Entei quando arriveranno, vedi ROADMAP): a differenza di
// triggeraLeggendario, qui si può fuggire/perdere senza conseguenze (il
// leggendario resta "in giro", niente respawn/scomparsa dopo 3 KO) — solo
// la cattura è definitiva. Nessun controllo di zona: può capitare ovunque
// ci sia una zona incontri (vedi _checkRoamingLatiosLatias in map.js).
function triggeraLeggendarioRoaming(id, livello, nomeSpec) {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (legCatturato(id)) return;

  stato.incontroAttivo = true;
  GameMap.bloccaMovimento();

  Battle.avvia({
    idPokemon: id,
    livello:   livello,
    fuggireImpossibile: false,
    stato:     stato,
    onFine: (esito) => {
      if (esito === 'cattura') {
        if (!Array.isArray(stato.legCatturati)) stato.legCatturati = [];
        if (!stato.legCatturati.includes(id)) stato.legCatturati.push(id);
        terminaIncontro(esito);
        mostraToast(`🌟 ${nomeSpec} catturato! È nella tua squadra o nel Box.`, 5000);
      } else {
        // Vittoria, fuga o sconfitta: nessuna penalità, resta in roaming.
        terminaIncontro(esito);
      }
    }
  });
}

/* ----------------------------------------------------------
   SUICUNE — scena cinematica al Lago di Nemi (F11)
   Suicune NON si batte qui: appare e fugge, poi è in roaming.
   ---------------------------------------------------------- */
async function triggeraSuicuneScena() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  stato.incontroAttivo = true;
  GameMap.bloccaMovimento();

  await mostraDialogo('💙 Lago di Nemi — Specchio di Diana', [
    'Le acque del lago sono immobili come uno specchio di cristallo.',
    'Un vento improvviso increspa la superficie... qualcosa si muove!',
    'Una sagoma azzurra corre sull\'acqua a velocità impossibile!',
    'È SUICUNE! Il leggendario guardiano delle acque pure ti fissa un istante...',
    '...poi scompare oltre l\'orizzonte del lago in un lampo!',
    '(Suicune è fuggito. D\'ora in poi vaga libero per i Castelli Romani.)',
  ]);

  stato.incontroAttivo = false;
  GameMap.sbloccaMovimento();
  mostraToast('💙 Suicune è in roaming! Cercalo nelle zone naturali dei Castelli.', 6000);
}

/* ----------------------------------------------------------
   FUNIVIA DI ROCCA DI PAPA (F11) — gate verso il Sentiero Innevato
   ---------------------------------------------------------- */
async function interagisciFunivia() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (typeof FUNIVIA_ROCCA === 'undefined') return;

  const distanza = GameMap.distanzaMetri(stato.posizione, FUNIVIA_ROCCA);
  if (distanza > FUNIVIA_ROCCA.raggioInterazione) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati alla funivia!`);
    return;
  }

  if (stato.mn.funivia) {
    await mostraDialogo('Faustino il funicolarista', [
      '{Bentornato|Bentornata}! La funivia è pronta.',
      'Il Sentiero Innevato è lassù in cima. Fai attenzione al freddo… e non solo al freddo.',
    ]);
    return;
  }

  if (stato.medaglie.length < FUNIVIA_ROCCA.medaglieMin) {
    await mostraDialogo('Faustino il funicolarista', [
      'Oh oh, una funivia dall\'aperto? Non è per i principianti!',
      `Torna quando hai almeno ${FUNIVIA_ROCCA.medaglieMin} Medaglie. Lassù c'è roba seria.`,
    ]);
    return;
  }

  await mostraDialogo('Faustino il funicolarista', [
    `${stato.medaglie.length} Medaglie, eh? Allora sei {pronto|pronta}.`,
    'Questa funivia risale dar \'32. Vi porto io in cima, ma lassù… arrangiatevi.',
    'Il Sentiero Innevato è sempre coperto di neve, anche d\'estate. Dicono che ci vive qualcosa.',
    '(La funivia ronza e parte verso la cima del Monte Cavo…)',
  ]);

  stato.mn.funivia = true;
  stato.flags.funiviaUsata = true;
  stato.ultimaZonaLocked = null;
  salvaPartita();
  aggiornaHUD();
  mostraToast('🚡 Hai accesso al Sentiero Innevato! Esplorane le vette.', 5000);
}

/* ----------------------------------------------------------
   METEOROLOGO DI MONTE PORZIO (F11) — previsioni → Zapdos
   ---------------------------------------------------------- */
async function interagisciMeteorologo() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (typeof METEOROLOGO === 'undefined') return;

  const distanza = GameMap.distanzaMetri(stato.posizione, METEOROLOGO);
  if (distanza > METEOROLOGO.raggioInterazione) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati!`);
    return;
  }

  if (legCatturato(145)) {
    await mostraDialogo(METEOROLOGO.nome, [
      'Le letture del telescopio sono tornate nella norma.',
      'Quel temporale del giorno scorso… non l\'avevo mai visto così intenso. Speranza che ritorni? Difficile.',
    ]);
    return;
  }

  if (stato.flags.giornoTemporale > 0 && stato.tempo.giorno < stato.flags.giornoTemporale) {
    const rimanenti = stato.flags.giornoTemporale - stato.tempo.giorno;
    await mostraDialogo(METEOROLOGO.nome, [
      `Le nuvole si stanno addensando…`,
      `Tra ${rimanenti} giorn${rimanenti === 1 ? 'o' : 'i'} arriva il temporale. Sii qui all'Osservatorio quando scoppierà.`,
    ]);
    return;
  }

  const giornoTmp = stato.tempo.giorno + 3;
  stato.flags.giornoTemporale = giornoTmp;
  salvaPartita();

  await mostraDialogo(METEOROLOGO.nome, [
    'Finalmente qualcuno che mi chiede le previsioni! Tutti ignorano il meteorologo…',
    'Il barometro cala, le nuvole arrivano da nord. Segnatelo sul Pokédex:',
    `TRA 3 GIORNI (Giorno ${giornoTmp}) ci sarà un temporale violento proprio sull'Osservatorio.`,
    'Quando scoppierà, vieni qui: sull\'antenna del telescopio ho visto delle scariche strane. MOLTO strane.',
    '(ti mostra le misurazioni) Queste punte di energia… non sono normali. Non sono umane.',
  ]);
}

/* ----------------------------------------------------------
   ANFRATTI DEI REGI (F11) — enigmi in latino → Trio Regi
   ---------------------------------------------------------- */
async function interagisciAnfratto(idAnfratto) {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (typeof ANFRATTI_REGI === 'undefined') return;

  const anfratto = ANFRATTI_REGI.find(a => a.id === idAnfratto);
  if (!anfratto) return;

  const distanza = GameMap.distanzaMetri(stato.posizione, anfratto);
  if (distanza > anfratto.raggioInterazione) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati all'anfratto!`);
    return;
  }

  const nomePokemon = { 377: 'Regirock', 378: 'Regice', 379: 'Registeel' };
  const nomeRegi = nomePokemon[anfratto.legId] || 'Regi';

  if (legCatturato(anfratto.legId)) {
    await mostraDialogo(`📜 ${anfratto.nomeAnfratto}`, [
      'Le pareti dell\'anfratto sono silenziose.',
      `${nomeRegi} è già con te. Il guardiano ha lasciato la sua dimora.`,
    ]);
    return;
  }

  await mostraDialogo(`📜 ${anfratto.nomeAnfratto}`, [
    `Sulla pietra è inciso in latino antico:`,
    `"${anfratto.iscrizione}"`,
  ]);

  // Conta i Pokémon del tipo richiesto nella squadra
  const contTipo = stato.squadra.filter(p => p.tipi && p.tipi.includes(anfratto.tipoRichiesto)).length;

  if (contTipo < 3) {
    await mostraDialogo(`📜 ${anfratto.nomeAnfratto}`, [
      `Il portale non risponde.`,
      `Ti servono almeno 3 Pokémon di tipo ${anfratto.tipoNome} nella squadra.`,
      `(Hai ${contTipo} Pokémon di tipo ${anfratto.tipoNome})`,
    ]);
    return;
  }

  // Condizioni soddisfatte: appare il Regi
  await mostraDialogo(`✨ ${anfratto.nomeAnfratto}`, [
    `Le pietre vibrano. Il portale si apre!`,
    `Tre guerrieri ${anfratto.tipoNome} riconosciuti: la soglia accetta la sfida.`,
    `Dal buio emerge una presenza colossale…`,
    `È ${nomeRegi}!`,
  ]);

  triggeraLeggendario(
    anfratto.legId,
    anfratto.livello,
    nomeRegi,
    null // dialogo già mostrato sopra
  );
}

/* ----------------------------------------------------------
   F12 — LEGA POKÉMON DI COLONNA
   ---------------------------------------------------------- */

// Estrae 6 Pokémon dal pool del Superquattro (5 random + coreId per ultimo)
// Livelli della Lega (30 ott 2026, richiesta esplicita di Luca):
//  - prima della prima vittoria: quelli base del membro (livMin/livMax in data.js);
//  - dopo la prima vittoria (legaCompletata): 75-79;
//  - dopo l'ultima missione di Cenciarels (squadra pulita, vedi
//    MISSIONI_CENCIARELS): 95-100. Basta uno dei due flag: quello scritto alla
//    vittoria (cenciarelsSquadraPulita) o la missione segnata come consegnata.
function livelliLegaPerMembro(membro) {
  const f = (typeof stato !== 'undefined' && stato.flags) ? stato.flags : {};
  if (f.legaCompletata) {
    const pulita = f.cenciarelsSquadraPulita ||
      (f.cenciarelsMissioni && f.cenciarelsMissioni.cenciarels_squadra_pulita);
    return pulita ? { min: 95, max: 100 } : { min: 82, max: 86 };
  }
  return { min: membro.livMin, max: membro.livMax };
}

function estraiTeamSuperquattro(membro) {
  const liv = livelliLegaPerMembro(membro);
  const pool = membro.pool.filter(id => id !== membro.coreId);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const cinque = pool.slice(0, 5);
  const spread = liv.max - liv.min;
  // Moveset fisso per specie (20 ott 2026, stesso meccanismo dei Capipalestra):
  // membro.mosse = { idSpecie: ['slug1', 'slug2', ...] }, opzionale — se assente
  // per quella specie resta la scelta automatica di sempre (scegliMosse).
  const mosseDiId = (id) => (membro.mosse && membro.mosse[id]) || undefined;
  // primaMossa/prediligeCura per specie (20 ott 2026, richiesta Luca — stessa
  // idea del moveset fisso ma per i due comportamenti d'IA già usati nei
  // Capipalestra): membro.primaMossa/membro.prediligeCura = { idSpecie: ... }.
  const primaMossaDiId  = (id) => (membro.primaMossa && membro.primaMossa[id]) || undefined;
  const prediligeCuraDiId = (id) => !!(membro.prediligeCura && membro.prediligeCura[id]);
  const voce = (id, livello) => ({
    id, livello,
    mosse: mosseDiId(id),
    primaMossa: primaMossaDiId(id),
    prediligeCura: prediligeCuraDiId(id),
  });
  return [
    ...cinque.map((id, i) => voce(id, liv.min + Math.round(spread * i / 5))),
    voce(membro.coreId, liv.max),
  ];
}

// Costruisce il team del Campione Remo con il suo starter finale come core
function estraiTeamRemo() {
  const idBase   = stato.rivale ? stato.rivale.idStarter : 252;
  const coreId   = (typeof STARTER_FINALE !== 'undefined' && STARTER_FINALE[idBase]) || idBase;
  return estraiTeamSuperquattro({ ...REMO_LEGA, coreId });
}

// Risolve quale dei due rivali (Green/Blue, sess. 22 set 2026) corrisponde a uno
// sprite "RIVALE_UOMO"/"RIVALE_DONNA" piazzato su una mappa (sess. 28 set
// 2026): ENTRAMBI restano sfidabili in giro per il mondo per tutta la
// partita, non solo quello scelto nel laboratorio come difficoltà — vedi
// stato.duoRivali (creato all'inizio, prima ancora di scegliere chi
// affrontare). Fallback su stato.rivale per compatibilità con salvataggi/
// piazzamenti precedenti a questo sistema (dove esisteva solo un rivale).
function rivaleDaSprite(spriteProp) {
  const chi = String(spriteProp || '').toUpperCase();
  if (stato.duoRivali) {
    if (chi === 'RIVALE_UOMO') return stato.duoRivali.debole;
    if (chi === 'RIVALE_DONNA') return stato.duoRivali.forte;
  }
  return stato.rivale || (stato.duoRivali && (stato.duoRivali.debole || stato.duoRivali.forte)) || null;
}

// Il rivale che NON hai scelto/affrontato al laboratorio (richiesta
// esplicita di Luca, 10 ott 2026 — cutscene dei due rivali a Via Vittoria
// 5F): l'opposto di stato.rivale/stato.difficolta. Facile → hai scelto
// Green (debole): l'altro è Blue (forte). Difficile → hai scelto Blue: l'altro
// è Green.
function altroRivale() {
  if (!stato.duoRivali) return null;
  return stato.difficolta === 'difficile' ? stato.duoRivali.debole : stato.duoRivali.forte;
}

// Squadra del Rivale per gli incontri sulla mappa, scalata per "tappa" (n. di
// incontro: 1 = primo, 2 = secondo, …). L'ASSO è sempre lo starter che ha scelto
// (che si evolve con le tappe); i livelli salgono con la tappa.
// assoLivelloOverride (opzionale, prop Tiled "asso_livello"): scavalca il livello
// standard della tappa (14/26/38/50/62/74) quando serve un incontro "fuori scala"
// pur mantenendo lo stadio evolutivo/comprimari di quella tappa (es. Monte Porzio,
// richiesta esplicita: asso lv 32 invece del lv 38 che darebbe la tappa 3).
// rivaleRif (opzionale): il rivale giusto (vedi rivaleDaSprite) — se assente
// ripiega su stato.rivale, come prima di questa sessione.
// Livello dell'asso del rivale per ogni tappa (ritaratura livelli, 14 dic 2026):
// stessa curva di tutto il gioco (vedi CLAUDE.md, "LEVEL CAP E TARATURA").
const ASSO_RIVALE_PER_TAPPA = [16, 28, 41, 54, 62, 80];
function costruisciSquadraRivale(tappa, assoLivelloOverride, rivaleRif) {
  tappa = Math.max(1, Math.min(6, parseInt(tappa, 10) || 1));
  const aceLv = (assoLivelloOverride > 0) ? assoLivelloOverride : ASSO_RIVALE_PER_TAPPA[tappa - 1];  // 16, 28, 41, 54, 62, 80 (ritarati 14 dic 2026)
  const lv = (g) => Math.max(5, aceLv - g);
  const rif = rivaleRif || stato.rivale;
  const base = (rif && rif.idStarter) || 1;
  // Stadio evolutivo dell'asso (starter) in base alla tappa
  let ace;
  if (tappa <= 1) ace = base;                                          // base
  else if (tappa === 2) ace = base + 1;                                // 1ª evoluzione
  else ace = (typeof STARTER_FINALE !== 'undefined' && STARTER_FINALE[base]) || (base + 2); // finale
  // Comprimari che evolvono con le tappe (solo ID 1-386)
  const uccello = tappa <= 1 ? 16 : (tappa <= 3 ? 17 : 18);            // Pidgey→Pidgeotto→Pidgeot
  const cane    = tappa <= 2 ? 261 : 262;                              // Poochyena→Mightyena
  const psi     = tappa <= 3 ? 63 : (tappa <= 4 ? 64 : 65);            // Abra→Kadabra→Alakazam
  const team = [{ id: uccello, livello: lv(2) }];
  if (tappa >= 2) team.push({ id: cane, livello: lv(2) });
  if (tappa >= 3) team.push({ id: psi,  livello: lv(1) });
  if (tappa >= 4) team.push({ id: 282,  livello: lv(1) });            // Gardevoir
  if (tappa >= 5) team.push({ id: 373,  livello: lv(1) });            // Salamence
  team.push({ id: ace, livello: aceLv });                             // ASSO = starter
  return team;
}

// Squadra di Maso (battaglia finale post-Lega, Percorso Monte Po 3, sess. 6
// ott 2026): Zapdos + fino a 5 "cloni" della squadra del giocatore, stesse
// mosse esatte (mosseOverride, vedi battle.js), tutti 5 livelli sopra il
// Pokémon più forte del giocatore (max 100). Se il giocatore ha meno di 5
// Pokémon, Maso ne ha di conseguenza una squadra più corta (richiesta
// esplicita di Luca).
function costruisciSquadraMaso() {
  const squadraGiocatore = stato.squadra || [];
  const livelloMax = Math.min(100, Math.max(5, ...squadraGiocatore.map(p => p.livello || 5)) + 5);
  const team = [{ id: 145, livello: livelloMax }];   // Zapdos, sempre primo
  const cloni = squadraGiocatore.slice(0, 5);
  for (const pkm of cloni) {
    team.push({
      id: pkm.id,
      livello: livelloMax,
      mosseOverride: (pkm.mosse || []).map(m => ({ ...m })),
    });
  }
  return team;
}

// Moveset FISSO di Mewtwo per lo scontro finale del Bunkerino (richiesta
// esplicita di Luca, 12 ott 2026): Psichico, Fulmine, Lanciafiamme,
// Ricarica — scaricate una volta per nome tecnico PokéAPI (restano poi in
// cache come qualunque altra mossa). L'IA che le usa (scegliMossaNemico in
// js/battle.js, gated su nemico.id===150) preferisce Psichico di base ma
// passa a Fulmine/Lanciafiamme se più efficaci, e usa Ricarica solo
// sotto il 40% HP (max 2 volte in tutta la lotta) — vedi _scegliMossaMewtwoFinale.
async function costruisciMosseFisseMewtwo() {
  const slug = ['psychic', 'thunderbolt', 'flamethrower', 'recover'];
  const mosse = [];
  for (const nome of slug) {
    try {
      const m = await PokeAPI.getMossa(nome);
      mosse.push({ ...m, pp: m.ppMax });
    } catch (e) {
      console.warn('[Mewtwo] mossa non caricata:', nome, e.message);
    }
  }
  return mosse;
}

// Squadra di Mewtwo per lo scontro finale del Bunkerino (richiesta esplicita
// di Luca, 12 ott 2026): Mewtwo stesso per primo (con il moveset fisso sopra),
// poi fino a 5 cloni della squadra ATTUALE del giocatore (stesse mosse,
// mosseOverride — stesso schema di costruisciSquadraMaso), tutti 6 livelli
// sopra il Pokémon più forte del giocatore. Se il giocatore ha scelto Mew per
// questa lotta (stato._squadraTempSwap, vedi _cutscenaSostituisciSquadraTemp
// in js/map.js), Mew NON viene clonato — Mewtwo non clonerebbe mai se stesso
// o un suo "fratello": i cloni sono SOLO gli altri membri della squadra.
async function costruisciSquadraMewtwoFinale() {
  const squadraGiocatore = stato.squadra || [];
  const livelloMax = Math.min(100, Math.max(5, ...squadraGiocatore.map(p => p.livello || 5)) + 6);
  const team = [{ id: 150, livello: livelloMax, mosseOverride: await costruisciMosseFisseMewtwo() }];
  const cloni = squadraGiocatore.filter(p => p.id !== 151).slice(0, 5);
  for (const pkm of cloni) {
    team.push({
      id: pkm.id,
      livello: livelloMax,
      mosseOverride: (pkm.mosse || []).map(m => ({ ...m })),
    });
  }
  return team;
}

/* ----------------------------------------------------------
   RACCOLTA OGGETTI MAPPA (F12b)
   Controlla se il giocatore è vicino (≤40 m) a un oggetto non ancora
   raccolto e lo aggiunge automaticamente allo zaino/inventario.
   ---------------------------------------------------------- */
function raccogliOggettiVicini() {
  if (typeof OGGETTI_MAPPA === 'undefined') return;
  if (stato.incontroAttivo || dialogoInCorso) return;
  const pos = stato.posizione;
  for (const obj of OGGETTI_MAPPA) {
    if (stato.oggettiRaccolti.includes(obj.id)) continue;
    const dist = GameMap.distanzaMetri(pos, obj);
    if (dist > 40) continue;

    stato.oggettiRaccolti.push(obj.id);

    if (obj.tipo === 'chiave') {
      // Oggetto chiave: va in stato.inventario.chiave
      if (!stato.inventario) stato.inventario = { chiave: {} };
      stato.inventario.chiave[obj.nomeChiave] = true;
      const def = (typeof OGGETTI_CHIAVE !== 'undefined' && OGGETTI_CHIAVE[obj.nomeChiave]) || {};
      const icona = def.icona || '🔑';
      const nome  = def.nome  || obj.nomeChiave;
      mostraToast(`${icona} Hai trovato: <b>${nome}</b>!`, 6000);
    } else {
      // Oggetto normale: aggiunge la quantità allo zaino
      const q = obj.quantita || 1;
      stato.zaino[obj.tipo] = (stato.zaino[obj.tipo] || 0) + q;
      const def  = (typeof OGGETTI !== 'undefined' && OGGETTI[obj.tipo]) || {};
      const nome = def.nome || obj.tipo;
      const icona = def.icona || '📦';
      mostraToast(`${icona} Trovato: ${nome} ×${q}!`, 3000);
    }

    // Rimuove il marker dalla mappa
    if (typeof GameMap.rimuoviMarkerOggetto === 'function') {
      GameMap.rimuoviMarkerOggetto(obj.id);
    }
  }
}

/* ----------------------------------------------------------
   VILLA ALDOBRANDINI (F12b) — Mew (151) post sconfitta Mewtwo
   ---------------------------------------------------------- */
async function interagisciVillaAldobrandini() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (typeof VILLA_ALDOBRANDINI === 'undefined') return;

  const distanza = GameMap.distanzaMetri(stato.posizione, VILLA_ALDOBRANDINI);
  if (distanza > VILLA_ALDOBRANDINI.raggioInterazione) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati alla Villa!`);
    return;
  }

  if (!stato.flags.legaCompletata) {
    await mostraDialogo('🏛️ Villa Aldobrandini', [
      'I cancelli della Villa sono chiusi.',
      'Il guardiano: "Solo il Campione dei Castelli può entrare."',
    ]);
    return;
  }

  if (!stato.flags.mewtwoSconfitto) {
    await mostraDialogo('🏛️ Villa Aldobrandini', [
      'I giardini in terrazza si aprono su Frascati e Roma.',
      'C\'è qualcosa nell\'aria... una presenza curiosa, leggera.',
      'Ma si nasconde ancora. Forse sente che non è arrivato il momento.',
      'Risolvi prima la questione al Bunkerino di Colonna.',
    ]);
    return;
  }

  if (legCatturato(151)) {
    await mostraDialogo('🏛️ Villa Aldobrandini', [
      'I giardini barocchi sono in pace. La creatura misteriosa è nel tuo Pokédex.',
    ]);
    return;
  }

  if (legScomparso(151)) {
    await mostraDialogo('🏛️ Villa Aldobrandini', [
      'La nebbia è densa. Qualcosa era qui... ma se n\'è dissolto.',
      'Uno spirito libero come quello non ha catene.',
    ]);
    return;
  }

  triggeraLeggendario(
    151, 50, 'Mew',
    {
      nome: '🌸 Villa Aldobrandini',
      righe: [
        'Tra le fontane barocche una forma piccola e rosa fluttua nell\'aria.',
        'Si gira e ti fissa con occhi enormi e curiosi.',
        '"Puui~!" — la voce è quasi un riso.',
        'MEW! Il Pokémon originale, progenitore di tutti gli altri.',
        'Contiene il DNA di ogni Pokémon mai esistito.',
        'Era scappato dal Bunkerino. Ora ha scelto di venire qui. E di fermarsi.',
      ]
    }
  );
}

/* ----------------------------------------------------------
   PORCHETTARO DI ARICCIA (F12b) — NPC chain per la Piuma Sacra
   ---------------------------------------------------------- */
async function interagisciPorchettaro() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (typeof PORCHETTARO === 'undefined') return;

  const distanza = GameMap.distanzaMetri(stato.posizione, PORCHETTARO);
  if (distanza > PORCHETTARO.raggioInterazione) {
    mostraToast(`🚶 Avvicinati ad Adriano (sei a ${Math.round(distanza)} m).`);
    return;
  }

  if (stato.inventario && stato.inventario.chiave && stato.inventario.chiave['piuma-sacra']) {
    await mostraDialogo('🐷 Adriano il Porchettaro', [
      'L\'hai già, quella piuma strana!',
      'Sul Ponte, all\'alba, durante la Sagra... vedrai tu stesso.',
    ]);
    return;
  }

  if (!stato.flags.legaCompletata) {
    await mostraDialogo('🐷 Adriano il Porchettaro', [
      'Aho! Sei {venuto|venuta} per la porchetta? La migliore dei Castelli!',
      'Solo che ultimamente ci sono dei tipi grigi in giro che disturbano la preparazione.',
      'Quando sei qualcuno di importante, torna. Forse puoi aiutarci.',
    ]);
    return;
  }

  const agentiIds = ['cotral-ariccia-1', 'cotral-ariccia-2', 'cotral-ariccia-3', 'cotral-ariccia-4'];
  const debellati = agentiIds.filter(id => stato.allenatoriBattuti.includes(id)).length;

  if (debellati < agentiIds.length) {
    await mostraDialogo('🐷 Adriano il Porchettaro', [
      'Campione! Questi del CoTrAL stanno bloccando il rifornimento di legna per il forno!',
      `Ho visto ${agentiIds.length} agenti in giro qui ad Ariccia. Ne hai sistemati ${debellati}.`,
      'Trovali tutti e quattro qui vicino, poi torna da me!',
    ]);
    return;
  }

  if (!stato.inventario) stato.inventario = { chiave: {} };
  if (!stato.inventario.chiave) stato.inventario.chiave = {};
  stato.inventario.chiave['piuma-sacra'] = true;
  salvaPartita();

  await mostraDialogo('🐷 Adriano il Porchettaro', [
    '{Bravo|Brava} Campione! Hai cacciato tutti quegli agenti grigi!',
    'La Sagra è salva. Possiamo preparare la porchetta in pace!',
    'Prendi questo: l\'ho trovato sul Ponte una mattina all\'alba.',
    'Una piuma iridescente. Non so di che uccello sia. Ma brilla come il cielo al tramonto.',
    'Presentati sul Ponte all\'alba durante la Sagra della Porchetta. Ho la sensazione...',
    '...che quella piuma e te abbiate un appuntamento con qualcosa di straordinario.',
  ]);
  mostraToast('🪶 Piuma Iridescente ottenuta! Il Porchettaro dice: vai sul Ponte all\'alba durante la Sagra.', 9000);
}

/* ----------------------------------------------------------
   BUNKERINO DI COLONNA (F12b) — dungeon CoTrAL, boss + Mewtwo
   ---------------------------------------------------------- */
const GRUNTI_BUNKERINO = ['bunkerino-grunt-1', 'bunkerino-grunt-2', 'bunkerino-grunt-3', 'bunkerino-grunt-4'];

async function interagisciBunkerino() {
  // Fix 5 ott 2026: prima richiedeva una distanza lat/lon dal vecchio motore
  // OSM (oggetto BUNKERINO in js/data.js), mai aggiornata dopo il passaggio
  // al motore Tiled (MAPPA_TILED=true) — la funzione restava quindi
  // irraggiungibile. Ora è collegata a un NPC vero (npc_bunkerino_direttore,
  // dati/npc.js, mappa bunkerino_1f): la "vicinanza" è già garantita dal
  // fatto stesso che il giocatore gli ha parlato, niente più controllo
  // lat/lon qui.
  if (stato.incontroAttivo || dialogoInCorso) return;

  if (!stato.flags.legaCompletata) {
    await mostraDialogo('🏭 Bunkerino', [
      'Una cantina sprangata con un lucchetto recente.',
      '"Cooperativa Agricola CoTrAL — Area privata" dice una targa.',
    ]);
    return;
  }

  if (stato.flags.mewtwoSconfitto) {
    const msg = legCatturato(151)
      ? 'Il laboratorio è silenzioso. La creatura misteriosa è nel tuo Pokédex.'
      : 'Il laboratorio è silenzioso. Il soggetto se n\'è andato.\n\nQualcosa di luminoso brilla tra i giardini barocchi di Frascati...';
    await mostraDialogo('🏭 Bunkerino', [msg]);
    return;
  }

  if (!stato.gauntletBunkerino) stato.gauntletBunkerino = { indice: 0 };

  if (stato.gauntletBunkerino.indice === 0) {
    await mostraDialogo('🏭 Bunkerino di Colonna', [
      'La cantina nasconde un laboratorio segreto.',
      'Luci al neon, centrifughe, file di botti convertite in incubatori.',
      'Dal fondo arrivano voci del Team CoTrAL. Non si aspettano visite.',
    ]);
  }

  await avviaGauntletBunkerino();
}

async function avviaGauntletBunkerino() {
  const idx = stato.gauntletBunkerino.indice;

  if (idx < GRUNTI_BUNKERINO.length) {
    const idGrunt = GRUNTI_BUNKERINO[idx];
    const grunt = ALLENATORI.find(a => a.id === idGrunt);
    if (!grunt || stato.allenatoriBattuti.includes(idGrunt)) {
      stato.gauntletBunkerino.indice++;
      await avviaGauntletBunkerino();
      return;
    }

    await mostraDialogo(`⚔️ ${grunt.classe} ${grunt.nome}`, grunt.dialogoIntro);
    stato.incontroAttivo = true;
    GameMap.bloccaMovimento();

    Battle.avvia({
      allenatore: {
        nome: `${grunt.classe} ${grunt.nome}`,
        squadra: grunt.squadra,
        premioSoldi: grunt.premioSoldi,
        dialogoSconfitta: grunt.dialogoSconfitta,
      },
      stato,
      onFine: async (esito) => {
        if (esito === 'vittoria') {
          stato.allenatoriBattuti.push(idGrunt);
          stato.soldi = (stato.soldi || 0) + grunt.premioSoldi;
          stato.gauntletBunkerino.indice++;
          terminaIncontro(esito);
          await mostraDialogo(grunt.nome, grunt.dialogoDopo);
          salvaPartita();
          const rimasti = GRUNTI_BUNKERINO.length - stato.gauntletBunkerino.indice;
          const scelta = await mostraScelta(
            rimasti > 0 ? `Avanti! Rimangono ${rimasti} guardie.` : 'Guardie eliminate! Il Direttore ti aspetta.',
            '❤️ Curami', '⚔️ Avanti'
          );
          if (scelta === 1) curaCompletaSquadra();
          await avviaGauntletBunkerino();
        } else {
          terminaIncontro(esito);
          stato.gauntletBunkerino = { indice: 0 };
          salvaPartita();
          await mostraDialogo('💀 Sconfitta', [
            'La squadra è a terra. Il CoTrAL ti ha ricacciato fuori.',
            'Cura i Pokémon e ritorna.',
          ]);
        }
      }
    });

  } else {
    // Boss: Direttore Lucio
    const boss = ALLENATORI.find(a => a.id === 'bunkerino-boss');
    if (!boss) return;

    if (stato.allenatoriBattuti.includes('bunkerino-boss')) {
      await triggeraMewtwo();
      return;
    }

    await mostraDialogo(`🔬 ${boss.classe} ${boss.nome}`, boss.dialogoIntro);
    stato.incontroAttivo = true;
    GameMap.bloccaMovimento();

    Battle.avvia({
      allenatore: {
        nome: boss.nome,
        squadra: boss.squadra,
        premioSoldi: boss.premioSoldi,
        dialogoSconfitta: boss.dialogoSconfitta,
      },
      stato,
      onFine: async (esito) => {
        if (esito === 'vittoria') {
          stato.allenatoriBattuti.push('bunkerino-boss');
          stato.soldi = (stato.soldi || 0) + boss.premioSoldi;
          stato.flags.bunkerinoDebellato = true;
          terminaIncontro(esito);
          await mostraDialogo(boss.nome, boss.dialogoDopo);
          salvaPartita();
          const scelta = await mostraScelta(
            'Il Direttore è sconfitto! Prosegui nel laboratorio?',
            '❤️ Curami prima', '🔬 Entra nel nucleo'
          );
          if (scelta === 1) curaCompletaSquadra();
          await triggeraMewtwo();
        } else {
          terminaIncontro(esito);
          stato.gauntletBunkerino = { indice: 0 };
          salvaPartita();
          await mostraDialogo('💀 Sconfitta', [
            'Il Direttore ha avuto la meglio. Cura la squadra e ritorna.',
          ]);
        }
      }
    });
  }
}

async function triggeraMewtwo() {
  if (legCatturato(150) || legScomparso(150)) {
    stato.flags.mewtwoSconfitto = true;
    stato.gauntletBunkerino = null;
    salvaPartita();
    await mostraDialogo('🏭 Bunkerino', [
      'Mewtwo ha già lasciato il Bunkerino.',
      'Un\'eco di potere immenso è rimasta nell\'aria.',
    ]);
    return;
  }

  triggeraLeggendario(
    150, 70, 'Mewtwo',
    {
      nome: '🔬 Progetto 150 — Il Nucleo',
      righe: [
        'In fondo al laboratorio, davanti a un antico camino di pietra...',
        'Una sagoma alta e silenziosa ti osserva.',
        'Occhi viola che bruciano nell\'ombra.',
        '"Sei {venuto|venuta} a catturarmi? Come tutti gli altri."',
        '"Nessuno mi comanda più. Sono ciò che non dovevo essere."',
        'MEWTWO usa la mente per far tremare il laboratorio!',
      ]
    },
    (esito) => {
      stato.flags.mewtwoSconfitto = true;
      stato.gauntletBunkerino = null;
      salvaPartita();
      const msg = esito === 'cattura'
        ? '🔬 Progetto 150 risolto! Tra i giardini barocchi di Frascati... qualcosa di luminoso si muove nell\'ombra.'
        : '🔬 Il soggetto è fuggito. Tra i giardini di Frascati... una presenza sfugge.';
      mostraToast(msg, 8000);
    }
  );
}

/* ----------------------------------------------------------
   PARCHEGGIONE DI GROTTAFERRATA (F12b) — Deoxys (386)
   ---------------------------------------------------------- */
async function interagisciParcheggione() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (typeof PARCHEGGIONE === 'undefined') return;

  const distanza = GameMap.distanzaMetri(stato.posizione, PARCHEGGIONE);
  if (distanza > PARCHEGGIONE.raggioInterazione) {
    mostraToast(`🚶 Avvicinati al Parcheggione (sei a ${Math.round(distanza)} m).`);
    return;
  }

  if (!stato.flags.legaCompletata) {
    await mostraDialogo('🚀 Parcheggione di Grottaferrata', [
      'Un container bianco con il logo ASI — Agenzia Spaziale Italiana.',
      '"Reclutamento aperto ai Campioni certificati" — dice il cartello.',
      'Non sei ancora il Campione. Torna dopo aver vinto la Lega.',
    ]);
    return;
  }

  if (legCatturato(386)) {
    await mostraDialogo('🚀 Parcheggione di Grottaferrata', [
      'Il responsabile ti saluta con rispetto.',
      '"Missione completata, astronauta. Il tuo Pokédex si è aggiornato da solo durante il volo."',
      '"Ci vediamo sulla Luna, Campione."',
    ]);
    return;
  }

  if (legScomparso(386)) {
    await mostraDialogo('🚀 Parcheggione di Grottaferrata', [
      '"Il soggetto ha rilevato la tua presenza e si è ritirato nell\'orbita più lontana."',
      '"Potremmo rilanciare... ma ci vogliono mesi."',
      '(Il soggetto è scomparso definitivamente nell\'orbita.)',
    ]);
    return;
  }

  const haDivisa = stato.inventario && stato.inventario.chiave && stato.inventario.chiave['divisa-astronauta'];

  if (haDivisa) {
    // Deoxys tolto da qui per ora (richiesta esplicita di Luca, sess. 28 set
    // 2026): arriverà con un dungeon vero sulla Luna, ancora da disegnare.
    // Restano SOLO il gate NPC (Responsabile ASI, controllo Campione + dono
    // della divisa, sopra) e questo punto d'attesa — nessun warp verso una
    // mappa lunare esiste ancora, quindi niente lancio reale finché non c'è.
    await mostraDialogo('🚀 Parcheggione di Grottaferrata', [
      'Il responsabile controlla un tablet, preoccupato.',
      '"La sonda non è ancora pronta per il lancio: problemi con la strumentazione."',
      '"Torna più avanti, astronauta. Ti avviseremo noi quando la finestra di lancio sarà aperta."',
    ]);
    return;
  }

  // Prima visita: dai la divisa
  await mostraDialogo('🚀 ASI — Agenzia Spaziale Italiana', [
    'Un uomo in camice si avvicina.',
    '"Sono il Responsabile del programma Castelli nello Spazio."',
    '"Cerchiamo un volontario-astronauta per una sonda di ricognizione lunare."',
    '"Requisiti: essere Campione della Lega Pokémon di Colonna."',
    '"Sei il Campione! La divisa è tua. Torna quando sei {pronto|pronta} per il lancio."',
  ]);

  if (!stato.inventario) stato.inventario = { chiave: {} };
  if (!stato.inventario.chiave) stato.inventario.chiave = {};
  stato.inventario.chiave['divisa-astronauta'] = true;
  salvaPartita();
  mostraToast('👨‍🚀 Divisa da Astronauta ricevuta! Torna al Parcheggione per partire.', 8000);
}

// Punto d'ingresso: cliccando la porta della Lega
async function interagisciLega() {
  if (stato.incontroAttivo || dialogoInCorso) return;

  const distanza = GameMap.distanzaMetri(stato.posizione, VIA_VITTORIA_PORTA);
  if (distanza > VIA_VITTORIA_PORTA.raggioInterazione) {
    mostraToast(`🚶 Avvicinati alla porta della Lega (sei a ${Math.round(distanza)} m).`);
    return;
  }
  if (!stato.mn.vittoria) {
    mostraToast('🔒 Servono tutte e 8 le Medaglie per entrare nella Lega!');
    return;
  }

  if (stato.flags.legaCompletata) {
    const nomeCampione = (stato.rivale && stato.rivale.nome) || RIVALE_NOME;
    await mostraDialogo('🏆 Lega di Colonna', [
      'Sei il Campione in carica dei Castelli Romani.',
      `La Hall of Fame conserva il tuo nome. ${nomeCampione} è ancora qui, se vuoi rivedertela.`,
    ]);
    return;
  }

  if (!stato.gauntletLega) stato.gauntletLega = { passo: 0 };

  if (stato.gauntletLega.passo > 0) {
    await mostraDialogo('🏆 Lega di Colonna', [
      `Hai già battuto ${stato.gauntletLega.passo} Superquattro in questa run.`,
      'Puoi continuare da dove ti sei fermato.',
    ]);
  } else {
    await mostraDialogo('🏆 Lega di Colonna — Ingresso', [
      'Sei {entrato|entrata} nella Lega Pokémon di Colonna.',
      'Quattro Superquattro ti aspettano. Poi il Campione.',
      'Non ci sono cure esterne: hai solo la tua squadra.',
      '(Se perdi, riparti dal primo Superquattro con la squadra curata.)',
    ]);
  }

  stato.incontroAttivo = true;
  GameMap.bloccaMovimento();
  await avviaPassoLega();
}

// Gestisce il singolo passo della sequenza Lega (ricorsiva)
async function avviaPassoLega() {
  const passo = stato.gauntletLega ? stato.gauntletLega.passo : 0;

  if (passo < 4) {
    // Superquattro passo 0-3
    const membro  = SUPERQUATTRO[passo];
    const squadra = estraiTeamSuperquattro(membro);

    await mostraDialogo(`${membro.classe} ${membro.nome}`, membro.dialogoIntro);

    Battle.avvia({
      allenatore: {
        nome:             `${membro.classe} ${membro.nome}`,
        sprite:           spriteDaNomeLotta(membro.nome),
        squadra,
        premioSoldi:      membro.premioSoldi,
        dialogoSconfitta: membro.dialogoSconfitta,
      },
      sfondo: `elite${passo + 1}`,
      stato,
      onFine: async (esito) => {
        if (esito === 'sconfitta') {
          stato.gauntletLega = null;
          terminaIncontro(esito);
          salvaPartita();
          await mostraDialogo('💀 Sconfitta alla Lega', [
            'La tua squadra è caduta. Sei fuori dalla Lega.',
            'La squadra è stata curata. Quando sei {pronto|pronta}, ricomincia dall\'inizio.',
          ]);
          return;
        }
        stato.gauntletLega.passo = passo + 1;
        salvaPartita();
        if (passo < 3) {
          const scelta = await mostraScelta(
            `${membro.nome} sconfitto! Vuoi curarti prima del prossimo?`,
            '❤️ Sì, curami', '⚔️ Avanti così'
          );
          if (scelta === 1) curaCompletaSquadra();
        } else {
          // Dopo il 4° SQ, pausa prima del Campione
          const scelta = await mostraScelta(
            'Hai battuto tutti e quattro i Superquattro! Sei {pronto|pronta} per il Campione?',
            '❤️ Curami prima', '🏆 Vai dal Campione'
          );
          if (scelta === 1) curaCompletaSquadra();
        }
        await avviaPassoLega();
      }
    });

  } else {
    // passo === 4: Campione — stesso personaggio scelto al laboratorio
    // (Green o Blue, richiesta esplicita di Luca 12 ott 2026): il nome
    // fisso in REMO_LEGA.nome è solo un fallback difensivo.
    const nomeCampione = (stato.rivale && stato.rivale.nome) || REMO_LEGA.nome;
    const teamRemo = estraiTeamRemo();
    await mostraDialogo(`🏆 Campione ${nomeCampione}`, REMO_LEGA.dialogoIntro);

    Battle.avvia({
      allenatore: {
        nome:             `Campione ${nomeCampione}`,
        sprite:           spriteRivaleLotta(nomeCampione),
        squadra:          teamRemo,
        premioSoldi:      REMO_LEGA.premioSoldi,
        dialogoSconfitta: Array.isArray(REMO_LEGA.dialogoSconfitta)
          ? REMO_LEGA.dialogoSconfitta.join(' ')
          : REMO_LEGA.dialogoSconfitta,
      },
      sfondo: 'champion',
      stato,
      onFine: async (esito) => {
        if (esito === 'sconfitta') {
          stato.gauntletLega = null;
          terminaIncontro(esito);
          salvaPartita();
          await mostraDialogo('💀 Sconfitto dal Campione', [
            `${nomeCampione} ha difeso il titolo. La tua squadra è stata curata.`,
            'Riparti dal primo Superquattro quando sei {pronto|pronta}.',
          ]);
          return;
        }
        // VITTORIA!
        stato.flags.legaCompletata = true;
        stato.flags.lingue_antiche = true;   // ora sai leggere le iscrizioni antiche
        stato.gauntletLega = null;
        terminaIncontro(esito);
        salvaPartita();
        await mostraDialogo('🏆 CAMPIONE DEI CASTELLI ROMANI!', [
          ...REMO_LEGA.dialogoSconfitta,
          '— — —',
          'Il tuo nome è stato inciso nella Hall of Fame dei Castelli Romani.',
          'Senti qualcosa di nuovo dentro di te: ora comprendi bene le lingue antiche dei Castelli. Le iscrizioni non avranno più segreti.',
          'Ma la storia non finisce qui: qualcosa si muove nel Bunkerino di Colonna.',
          'Il Team CoTrAL emerge dall\'ombra. Il post-game ha inizio.',
        ]);
        mostraToast('🎉 Fine del gioco principale — Post-game sbloccato!', 10000);
        aggiornaHUD();
      }
    });
  }
}

// Avvia la lotta contro un allenatore (logica condivisa da click e auto-trigger).
// IMPORTANTE: blocca subito il movimento (incontroAttivo) PRIMA del dialogo, così
// l'auto-trigger non fa partire anche un incontro selvatico nello stesso passo.
async function lottaAllenatore(a) {
  stato.incontroAttivo = true;
  GameMap.bloccaMovimento();

  await mostraDialogo(`${a.classe} ${a.nome}`, a.dialogoIntro);

  Battle.avvia({
    allenatore: {
      nome: `${a.classe} ${a.nome}`,
      squadra: a.squadra,
      premioSoldi: a.premioSoldi,
      dialogoSconfitta: a.dialogoSconfitta,
    },
    stato: stato,
    onFine: async (esito) => {
      terminaIncontro(esito);
      if (esito === 'vittoria') {
        if (!stato.allenatoriBattuti.includes(a.id)) stato.allenatoriBattuti.push(a.id);
        // F10: se l'allenatore ha un flagVittoria, impostalo e mostra la sequenza speciale
        if (a.flagVittoria) {
          if (!stato.flags) stato.flags = {};
          stato.flags[a.flagVittoria] = true;
          salvaPartita();
          if (a.dialogoVittoriaPost) {
            await mostraDialogo('📢 Notizie dai Castelli', a.dialogoVittoriaPost);
          }
        } else {
          salvaPartita();
        }
      }
    }
  });
}

// Sfida un allenatore cliccando il suo marker (richiede di essere vicino).
async function interagisciAllenatore(idAllenatore) {
  if (stato.incontroAttivo || dialogoInCorso) return;

  const a = ALLENATORI.find(x => x.id === idAllenatore);
  if (!a) return;

  const distanza = GameMap.distanzaMetri(stato.posizione, a);
  if (distanza > 120) {
    mostraToast(`🚶 Sei troppo lontano (${Math.round(distanza)} m): avvicinati!`);
    return;
  }

  if (!Array.isArray(stato.allenatoriBattuti)) stato.allenatoriBattuti = [];

  // Già sconfitto: solo una battuta, niente rivincita
  if (stato.allenatoriBattuti.includes(a.id)) {
    await mostraDialogo(`${a.classe} ${a.nome}`, a.dialogoDopo);
    return;
  }

  if (!stato.squadra.some(p => p.hpAttuale > 0)) {
    mostraToast('I tuoi Pokémon sono esausti! Cura la squadra a un Centro Pokémon 🏥.');
    return;
  }

  lottaAllenatore(a);
}

// Auto-trigger stile Pokémon classico: se passi entro 80 m da un allenatore
// non ancora battuto, parte la sfida da sola (senza cliccare nulla).
function controllaAllenatoriVicini() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (!Array.isArray(stato.allenatoriBattuti)) stato.allenatoriBattuti = [];
  if (!stato.squadra.some(p => p.hpAttuale > 0)) return; // squadra KO: niente sfida

  // Se ho appena lottato (es. perso) e sono ancora vicino a QUELL'allenatore,
  // non ri-triggero: aspetto che esca dal suo raggio.
  if (stato.allenatoreCooldown) {
    const ac = ALLENATORI.find(x => x.id === stato.allenatoreCooldown);
    if (ac && GameMap.distanzaMetri(stato.posizione, ac) <= 80) return;
    stato.allenatoreCooldown = null;
  }

  for (const a of ALLENATORI) {
    if (stato.allenatoriBattuti.includes(a.id)) continue;
    if (GameMap.distanzaMetri(stato.posizione, a) <= 80) {
      stato.allenatoreCooldown = a.id; // così non si ri-triggera in loop dopo una sconfitta
      lottaAllenatore(a);
      return;
    }
  }
}

/* ============================================================
   MN VOLO (F9) — viaggio rapido verso i comuni già visitati
   ============================================================ */

// Dove "atterra" il Volo su ogni comune: la mappa Tiled e la casella FUORI dal
// Centro Pokémon di quel comune. Si popola man mano che le città vengono create.
// (Borgata: porta Centro a tile 5,13 → fuori 5,14. Frascati: porta a 5,26 → fuori 5,27.
// Marino: porta a 20,36 → fuori 20,37. Castel Gandolfo: porta a 10,29 → fuori 10,30.)
const VOLO_TILED = {
  // Ricalibrato: la mappa è stata allargata (30→79 di larghezza), il vecchio
  // tx:5 era tarato sul layout di prima e ora atterra lontanissimo dalla
  // porta del Centro Pokémon (che oggi è in tile 23,13). Atterra un tile a
  // sud della porta (23,14), verificato libero da collisioni.
  'Borgata Tuscolana': { mappa: 'borgata_tuscolana', tx: 23, ty: 14 },
  'Frascati':          { mappa: 'frascati_centro',   tx: 5,  ty: 27 },
  'Grottaferrata':     { mappa: 'grottaferrata',     tx: 11, ty: 39 },
  'Marino':            { mappa: 'marino',            tx: 20, ty: 37 },
  'Castel Gandolfo':   { mappa: 'castel_gandolfo',   tx: 10, ty: 30 },
  'Monte Porzio Catone': { mappa: 'monteporzio',     tx: 37, ty: 42 },
  'Rocca di Papa':       { mappa: 'rocca_di_papa',   tx: 18, ty: 40 },
  // Mancavano questi 3 (sess. 18 set 2026, segnalato da Luca: "se mi curo in
  // un Centro Pokémon posso volarci, ma con Genzano Albano e Ariccia non
  // funziona") — la città risultava visitata/curata ma voloVerso() non
  // trovava una voce qui, quindi mostrava solo "non ancora raggiungibile in
  // volo" invece di teletrasportare. Atterrano 1 casella a sud della porta
  // del rispettivo Centro Pokémon, verificato libero da collisioni.
  'Nemi':             { mappa: 'nemi_paese', tx: 27, ty: 18 },   // davanti al Centro Pokémon
  'Albano Laziale':   { mappa: 'albano',  tx: 31, ty: 33 },
  'Ariccia':          { mappa: 'ariccia', tx: 21, ty: 36 },
  'Genzano di Roma':  { mappa: 'genzano', tx: 9,  ty: 46 },
  // Mancava anche Colonna (25 ott 2026, segnalato da Luca: curato al Centro
  // Pokémon lì ma "non ancora raggiungibile in volo" — stesso identico bug
  // già risolto il 18 set per Albano/Ariccia/Genzano). Atterra 1 casella a
  // sud della porta del Centro Pokémon di Colonna (colonna_2.tmj, tx50/ty24).
  'Colonna':          { mappa: 'colonna_2', tx: 50, ty: 25 },
};

// Elenco completo delle destinazioni di volo (con coordinate sicure)
function destinazioniVolo() {
  const lista = [{ comune: 'Borgata Tuscolana', lat: CITTA_PARTENZA.lat, lon: CITTA_PARTENZA.lon }];
  for (const c of CENTRI_POKEMON) {
    lista.push({ comune: c.comune, lat: c.lat, lon: c.lon });
  }
  return lista;
}

// Mostra/nasconde il pulsante ✈️ a seconda che tu abbia la MN Volo E che ti
// trovi in un posto dove si può usare (mai dentro edifici/grotte/dungeon —
// richiesta esplicita di Luca: prima non c'era nessun controllo sul luogo).
function aggiornaBottoneVolo() {
  const btn = document.getElementById('btn-volo');
  if (!btn) return;
  const haVolo = stato.mn && stato.mn.volo;
  const consentito = typeof GameMap === 'undefined' || !GameMap.mappaConsenteVolo || GameMap.mappaConsenteVolo();
  btn.style.display = (haVolo && consentito) ? 'block' : 'none';
}

// MN Volo: si sceglie la città sulla Mappa dei Castelli (MappaRegioneScene, js/map.js).
function apriVolo() {
  if (!stato.mn || !stato.mn.volo) return;
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (GameMap.menuNativoAttivo && GameMap.menuNativoAttivo()) return;
  if (!GameMap.mappaConsenteVolo()) {
    mostraToast('🚫 Non puoi usare Volo qui dentro.', 2200);
    return;
  }
  if (!meteVolo().length) {
    mostraToast('✈️ Visita prima qualche città: poi potrai tornarci in volo.', 3000);
    return;
  }
  GameMap.apriMenuNativo('MappaRegioneScene', { volo: true });
}

// Le città dove puoi volare adesso: già visitate e con un punto d'atterraggio.
function meteVolo() {
  return destinazioniVolo().filter(d => stato.cittaVisitate.includes(d.comune) && VOLO_TILED[d.comune]);
}

// Teletrasporta il giocatore al comune scelto: sul motore Tiled lo porta sulla
// mappa+casella FUORI dal Centro Pokémon di quel comune (vedi VOLO_TILED).
function voloVerso(lat, lon, comune) {
  const meta = VOLO_TILED[comune];
  if (MAPPA_TILED && meta && GameMap.vaiAMappa) {
    GameMap.vaiAMappa(meta.mappa, meta.tx, meta.ty);
  } else if (MAPPA_TILED) {
    // Comune visitato ma senza mappa Tiled ancora pronta
    mostraToast(`✈️ ${comune} non è ancora raggiungibile in volo.`, 3000);
    return;
  } else {
    // Vecchio motore lat/lon (fallback)
    GameMap.teleporta({ lat, lon });
  }
  stato.posizione = { lat, lon };
  stato.passiDaCheck = 0;       // niente incontro subito dopo l'atterraggio
  stato.ultimaZonaLocked = null;
  salvaPartita();
  aggiornaHUD();
  mostraToast(`✈️ Sei volato a ${comune}!`, 4000);
}

// Testo riassuntivo delle MN possedute (per la tab Salva)
function mnPosseduteTesto() {
  const avute = [];
  if (stato.mn && stato.mn.taglio) avute.push('Taglio');
  if (stato.mn && stato.mn.surf)   avute.push('Surf');
  if (stato.mn && stato.mn.volo)   avute.push('Volo');
  return avute.length ? avute.join(', ') : 'nessuna';
}

/* ============================================================
   MENU DI GIOCO — due modalità:
   'pausa'      (tasto Invio/Start): Squadra, Zaino, Recap, Salva.
   'strumenti'  (bottone ☰):         Market, Box.
   ============================================================ */

// Il Box resta raggiungibile SOLO dal PC del Centro Pokémon ('strumenti'),
// mai dal menu Start (richiesta esplicita dell'utente, come nei giochi veri).
const SCHEDE_PER_MODALITA = {
  // 'recap' non è più una scheda di pari livello (sess. 5 set): il suo
  // contenuto è ora la seconda pagina della Scheda Allenatore nativa
  // (TrainerCardScene/RecapScene in map.js), non un'uscita separata dal
  // menu Start — vedi VOCI_MENU_START in map.js per il perché.
  pausa:      ['squadra', 'zaino', 'salva'],
  strumenti:  ['market', 'box'],
};

let sezioneMenuAttiva = 'squadra';
let menuModalita = 'pausa';
// PROBLEMA 3 (menu Start nativo, Scene Phaser dedicate): true quando il
// pannello DOM è stato aperto come "sezione non ancora migrata" da
// PauseMenuScene (map.js) — in quel caso chiudiMenu() torna alla lista
// nativa invece di uscire del tutto dal menu. Vedi
// apriSezioneMenuDaSceneNativa() più sotto.
let menuNativoInAttesa = false;

// Mostra le tab solo in modalità 'pausa' (Squadra/Zaino/Recap/Salva).
// Market e Box ('strumenti') sono schermate indipendenti aperte interagendo
// nel mondo (NPC del negozio, PC del Centro): NIENTE tab tra loro, altrimenti
// aprendo il Box compariva anche la tab "Market" da cliccare per sbaglio.
function impostaModalitaMenu(modalita) {
  menuModalita = modalita || menuModalita || 'pausa';
  const tabsEl = document.getElementById('menu-tabs');
  if (menuModalita === 'strumenti') {
    if (tabsEl) tabsEl.style.display = 'none';
  } else {
    if (tabsEl) tabsEl.style.display = '';
    document.querySelectorAll('#menu-tabs .tab').forEach(t =>
      t.style.display = (t.dataset.modalita === menuModalita) ? '' : 'none');
  }
}

function apriMenu(modalita) {
  if (stato.incontroAttivo) return;
  impostaModalitaMenu(modalita);
  if (!SCHEDE_PER_MODALITA[menuModalita].includes(sezioneMenuAttiva)) {
    sezioneMenuAttiva = SCHEDE_PER_MODALITA[menuModalita][0];
  }
  GameMap.bloccaMovimento();
  document.getElementById('pannello-menu').classList.remove('nascosto');
  mostraSezioneMenu(sezioneMenuAttiva);
}

function chiudiMenu() {
  // Rete di sicurezza: se stavo tenendo un Pokémon "in mano" nel Box e chiudo
  // il menu senza posarlo, torna da solo al suo slot originale (mai perso).
  if (boxMano) {
    const o = boxMano.origine;
    if (o.tipo === 'box') stato.boxes[o.box][o.slot] = boxMano.pkm;
    else stato.squadra.splice(o.idx, 0, boxMano.pkm);
    boxMano = null;
  }
  document.getElementById('pannello-menu').classList.add('nascosto');
  marketTiledForzato = null;   // esci dal market del venditore
  salvaPartita();
  aggiornaHUD();
  // PROBLEMA 3: se questo pannello era stato aperto da PauseMenuScene per
  // una sezione non ancora migrata (Zaino/Recap/Salva), non uscire del
  // tutto dal menu: torna alla lista nativa, come nei giochi originali
  // (B da una sotto-schermata torna al menu, non alla mappa).
  if (menuNativoInAttesa) {
    menuNativoInAttesa = false;
    if (typeof GameMap !== 'undefined' && GameMap.tornaAMenuNativo) { GameMap.tornaAMenuNativo(); return; }
  }
  if (!stato.incontroAttivo) GameMap.sbloccaMovimento();
}

// PROBLEMA 3: apre una sezione del pannello DOM esistente (Zaino/Recap/
// Salva, non ancora riscritte come Scene Phaser native) da dentro il nuovo
// menu Start nativo — vedi PauseMenuScene in map.js. Non tocca in alcun
// modo il modo "strumenti" (Market/Box, aperti da NPC/PC, invariati).
function apriSezioneMenuDaSceneNativa(sezione) {
  menuNativoInAttesa = true;
  apriMenu('pausa');
  mostraSezioneMenu(sezione);
}
window.apriSezioneMenuDaSceneNativa = apriSezioneMenuDaSceneNativa;

/* ============================================================
   TASTIERA stile Game Boy (QoL)
   - [A]        = conferma / interagisci / avanza i dialoghi / in battaglia
                  conferma la voce col cursore (vedi Battle.confermaCursore)
   - [B]        = indietro / annulla (chiude menu, avanza dialoghi, in
                  battaglia torna al menu precedente)
   - [Invio]    = Start: apre/chiude il menu
   - [Shift]    = Select (in attesa della Bicicletta, vedi premiSelect)
   - frecce ← → = scorrono le schede del menu (quando è aperto) / in
                  battaglia muovono il cursore fra i pulsanti (↑↓ pure)
   Il movimento sulla mappa resta con le frecce (gestito da map.js).
   Le stesse funzioni premiA/premiB/premiStart/premiSelect sono richiamate
   anche dai pulsanti a schermo [A]/[B]/Start/Select (solo mobile, vedi
   initControlliMobile) — un'unica logica, due modi di premerla.
   ============================================================ */
const nascostoEl = (id) => {
  const el = document.getElementById(id);
  return !el || el.classList.contains('nascosto');
};

function premiA() {
  if (sceltaAttiva) { sceltaAttiva.conferma(); return; }
  if (stato.incontroAttivo) {
    if (typeof Battle !== 'undefined' && Battle.confermaCursore) Battle.confermaCursore();
    return;
  }
  if (!nascostoEl('overlay-dialogo')) { document.getElementById('dialogo-avanti').click(); return; }
  // Scena nativa aperta (Squadra/Zaino/Box/Market/Pausa/Scheda…): [A] a
  // schermo manda "keydown-ENTER" DIRETTAMENTE al KeyboardPlugin della
  // scena (GameMap.emitTastoSceneNative) — non un KeyboardEvent sintetico
  // nel DOM: su alcuni browser mobile forzare il keyCode via defineProperty
  // non è affidabile per tutti i tasti (bug reale: [B] funzionava così,
  // Invio no — risolto passando a questo meccanismo per entrambi).
  // Sess. 1 ott 2026 (bug segnalato da Luca: [A] non confermava, es. per
  // aprire le info di un Pokémon in Squadra, serviva il tocco): QUESTO
  // controllo andava prima di quello su #pannello-menu, non dopo — se il
  // vecchio pannello DOM restava visibile per qualunque motivo (stato
  // bloccato), [A] si fermava qui sempre e solo il mouse/tocco funzionava.
  // La scena nativa, quando aperta, vince sempre sul pannello legacy.
  if (typeof GameMap !== 'undefined' && GameMap.menuNativoAttivo && GameMap.menuNativoAttivo()) {
    if (GameMap.emitTastoSceneNative) GameMap.emitTastoSceneNative('keydown-ENTER');
    return;
  }
  if (!nascostoEl('pannello-menu')) return;   // si naviga col mouse/tocco diretto
  if (typeof GameMap !== 'undefined' && GameMap.interagisciVicino) GameMap.interagisciVicino();
}

function premiB() {
  if (sceltaAttiva) { sceltaAttiva.annulla(); return; }
  if (stato.incontroAttivo) {
    if (typeof Battle !== 'undefined' && Battle.indietroCursore) Battle.indietroCursore();
    return;
  }
  if (!nascostoEl('overlay-dialogo')) { document.getElementById('dialogo-avanti').click(); return; }
  // Scena nativa aperta: [B] a schermo = "keydown-B" diretto (indietro/
  // annulla, stesso meccanismo di premiA sopra — stessa inversione di
  // priorità rispetto a #pannello-menu, sess. 1 ott 2026).
  if (typeof GameMap !== 'undefined' && GameMap.menuNativoAttivo && GameMap.menuNativoAttivo()) {
    if (GameMap.emitTastoSceneNative) GameMap.emitTastoSceneNative('keydown-B');
    return;
  }
  if (!nascostoEl('pannello-menu')) { chiudiMenu(); return; }
}

function premiStart() {
  if (stato.incontroAttivo) return;
  if (!nascostoEl('overlay-dialogo')) return;
  if (sceltaAttiva) return;
  if (!nascostoEl('pannello-menu')) { chiudiMenu(); return; }
  if (typeof GameMap !== 'undefined' && GameMap.menuNativoAttivo && GameMap.menuNativoAttivo()) return;
  if (typeof GameMap !== 'undefined' && GameMap.apriMenuNativo) GameMap.apriMenuNativo();
}

// Select: riservato alla Bicicletta. Bug segnalato da Luca (18 ott 2026):
// diceva sempre "non hai la bicicletta" anche quando ce l'hai — il toggle
// vero esisteva solo sul tasto B dentro map.js, qui non veniva mai chiamato.
function premiSelect() {
  if (sceltaAttiva || stato.incontroAttivo || !nascostoEl('overlay-dialogo') || !nascostoEl('pannello-menu')) return;
  if (typeof GameMap !== 'undefined' && GameMap.menuNativoAttivo && GameMap.menuNativoAttivo()) return;
  if (typeof GameMap !== 'undefined' && GameMap.attivaBiciDaSelect) GameMap.attivaBiciDaSelect();
}

function initTastiera() {
  window.addEventListener('keydown', (e) => {
    // non interferire mentre si scrive in un campo di testo
    const t = e.target;
    if (t && /^(input|textarea|select)$/i.test(t.tagName)) return;

    const k = e.key.toLowerCase();

    // In battaglia le frecce muovono il cursore fra i pulsanti (menu 2x2,
    // liste mosse/zaino/squadra…), A/Invio/Spazio confermano, B torna indietro.
    if (stato.incontroAttivo) {
      const dir = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[k];
      if (dir) { e.preventDefault(); if (typeof Battle !== 'undefined' && Battle.spostaCursore) Battle.spostaCursore(dir[0], dir[1]); return; }
      if (k === 'a' || k === 'enter' || k === ' ') { e.preventDefault(); premiA(); return; }
      if (k === 'b') { e.preventDefault(); premiB(); return; }
      return;
    }

    const isA     = (k === 'a');
    const isB     = (k === 'b');
    const isStart = (k === 'enter');
    const isSelect = (k === 'shift' && !e.repeat);
    const isFreccia = (k === 'arrowleft' || k === 'arrowright');
    if (!isA && !isB && !isStart && !isSelect && !isFreccia) return;

    if (isA) { e.preventDefault(); premiA(); return; }
    if (isB) { e.preventDefault(); premiB(); return; }
    if (isSelect) { e.preventDefault(); premiSelect(); return; }

    // Frecce ← →: cambiano scheda solo col menu di pausa aperto (invariato)
    if (isFreccia) {
      if (!nascostoEl('pannello-menu') && menuModalita === 'pausa') {
        e.preventDefault();
        const schede = SCHEDE_PER_MODALITA[menuModalita];
        let i = schede.indexOf(sezioneMenuAttiva);
        if (i < 0) i = 0;
        i = (i + (k === 'arrowright' ? 1 : schede.length - 1)) % schede.length;
        mostraSezioneMenu(schede[i]);
      }
      return;
    }

    if (isStart) { e.preventDefault(); premiStart(); }
  });
}

function mostraSezioneMenu(sezione) {
  sezioneMenuAttiva = sezione;
  document.querySelectorAll('#menu-tabs .tab').forEach(t =>
    t.classList.toggle('attiva', t.dataset.sezione === sezione));
  const contenuto = document.getElementById('menu-contenuto');
  contenuto.innerHTML = '';
  contenuto.classList.toggle('market-skin', sezione === 'market'); // reskin visivo (Fase 5)
  if (sezione === 'squadra')      renderSquadra(contenuto);
  else if (sezione === 'zaino')   renderZaino(contenuto);
  else if (sezione === 'market')  renderMarket(contenuto);
  else if (sezione === 'box')     renderBox(contenuto);
  else if (sezione === 'recap')   renderRecap(contenuto);
  else                            renderSalva(contenuto);
}

// ── Box PC: helper per lavorare sui 24 box × 30 slot ─────────
function tuttiIBoxFlat() {
  return stato.boxes.flat().filter(p => p);
}

function contaBox() {
  return tuttiIBoxFlat().length;
}

// Deposita un Pokémon nel primo slot libero (primo box con posto).
// Restituisce { box, slot } oppure null se anche i 24 box sono pieni (720
// slot in totale — nella pratica non dovrebbe mai succedere).
function depositaInBox(pkm) {
  for (let b = 0; b < stato.boxes.length; b++) {
    for (let s = 0; s < stato.boxes[b].length; s++) {
      if (!stato.boxes[b][s]) {
        stato.boxes[b][s] = pkm;
        return { box: b, slot: s };
      }
    }
  }
  return null;
}

// Eccezioni ai nomi PBS "normalizzati" (nome inglese senza spazi/trattini,
// tutto maiuscolo) per le icone: pochi Pokémon in Essentials FRLG hanno un
// file con un suffisso diverso dallo schema standard.
const ICONA_POKEMON_OVERRIDE = { 'Nidoran-f': 'NIDORANfE', 'Nidoran-m': 'NIDORANmA' };

// Nome del file icona (senza estensione) dentro sprites/pokemon_icons/ per
// un Pokémon dato il suo `ist.nome` (es. "Pikachu", "Mr-mime", "Ho-oh").
function chiaveIconaPokemon(nomeIst) {
  if (ICONA_POKEMON_OVERRIDE[nomeIst]) return ICONA_POKEMON_OVERRIDE[nomeIst];
  return (nomeIst || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

// Soglie allineate a Essentials FRLG (25%/50%, non più 20%) — vedi anche
// aggiornaBarraHp in battle.js. La barra usa la vera immagine a 3 fasce
// colore di Essentials (sprites/ui_party/hp.png) invece di un colore piatto.
function miniBarraHp(pkm) {
  const pct = Math.max(0, Math.min(100, pkm.hpAttuale / pkm.hpMax * 100));
  const classe = pct <= 25 ? 'rossa' : (pct <= 50 ? 'gialla' : '');
  return `<div class="mini-hp"><div class="mini-hp-barra ${classe}" style="width:${pct}%"></div></div>`;
}

function badgeTipi(pkm) {
  return pkm.tipi.map(t =>
    `<span class="tipo-badge" style="background:${TIPO_COLORI[t] || '#888'}">${TIPO_NOMI[t] || t}</span>`
  ).join(' ');
}

// ── Sezione SQUADRA ──────────────────────────────────────────

// Griglia della schermata Squadra di Essentials FRLG (Graphics/UI/Party/bg.png,
// UI_Party.rb): il primo Pokémon ha il pannello arrotondato più grande in alto
// a sinistra, gli altri 5 in griglia 2 colonne con un offset verticale di 16px
// (native) sulla colonna destra. Sfondo vero + posizioni esatte al posto
// della lista verticale semplice di prima.
function renderSquadra(contenuto) {
  if (stato.squadra.length === 0) {
    contenuto.innerHTML = '<p class="menu-vuoto">Non hai ancora nessun Pokémon.</p>';
    return;
  }
  const griglia = document.createElement('div');
  griglia.className = 'squadra-griglia';
  stato.squadra.forEach((pkm, idx) => {
    const card = document.createElement('div');
    card.className = 'card-pokemon' + (idx === 0 ? ' card-pokemon-attiva' : '');
    if (pkm.uovo) {
      card.innerHTML =
        `<img src="${pkm.sprite.fronte || ''}" alt="Uovo">` +
        `<div class="card-info">` +
          `<div class="card-riga1"><b>Uovo misterioso</b></div>` +
          `<small>🥚 Ancora ${pkm.passiRimanenti} passi alla schiusa…</small>` +
        `</div>`;
    } else {
      card.innerHTML =
        `<img src="${pkm.sprite.fronte || ''}" alt="${pkm.nome}">` +
        `<div class="card-info">` +
          `<div class="card-riga1"><b>${pkm.nome}</b> <span>Lv.${pkm.livello}</span></div>` +
          `<div class="card-tipi">${badgeTipi(pkm)}</div>` +
          `${miniBarraHp(pkm)}` +
          `<div class="card-hp-testo">${pkm.hpAttuale}/${pkm.hpMax} HP${pkm.hpAttuale <= 0 ? ' · KO' : ''}</div>` +
        `</div>`;
    }
    card.addEventListener('click', () => renderDettagli({ tipo: 'squadra', idx }));
    griglia.appendChild(card);
  });
  contenuto.appendChild(griglia);
  const nota = document.createElement('p');
  nota.className = 'menu-nota';
  nota.textContent = 'Tocca un Pokémon per i dettagli. Il primo della lista scende in campo per primo.';
  contenuto.appendChild(nota);
}

// ── Dettagli di un singolo Pokémon ───────────────────────────

// Legge il Pokémon indicato da una "fonte": { tipo:'squadra', idx }
// oppure { tipo:'box', box, slot }.
function pkmDaFonte(fonte) {
  return fonte.tipo === 'box' ? stato.boxes[fonte.box][fonte.slot] : stato.squadra[fonte.idx];
}

function renderDettagli(fonte) {
  const contenuto = document.getElementById('menu-contenuto');
  const pkm = pkmDaFonte(fonte);
  const daSquadra = fonte.tipo !== 'box';
  const idx = daSquadra ? fonte.idx : fonte.slot;
  if (!pkm) { mostraSezioneMenu(daSquadra ? 'squadra' : 'box'); return; }

  if (pkm.uovo) {
    contenuto.innerHTML =
      `<div class="dettagli-testata">` +
        `<img src="${pkm.sprite.fronte || ''}" alt="Uovo">` +
        `<div><h3>Uovo misterioso</h3>` +
        `<div>🥚 Ancora ${pkm.passiRimanenti} passi camminando insieme prima che si schiuda.</div></div>` +
      `</div>` +
      `<div class="dettagli-bottoni">` +
        (!daSquadra
          ? `<button id="btn-sposta-squadra" ${stato.squadra.length >= 6 ? 'disabled' : ''}>⬆ Sposta in squadra</button>`
          : '') +
        `<button id="btn-torna-squadra">↩ Indietro</button>` +
      `</div>`;
    // Il deposito nel Box si fa SOLO dal PC del Centro Pokémon (schermata
    // Box vera, con lo "sgabuzzino" squadra/box), mai dalla scheda Squadra
    // del menu Start — richiesta esplicita utente, come nei giochi veri.
    if (!daSquadra) {
      document.getElementById('btn-sposta-squadra').addEventListener('click', () => {
        if (stato.squadra.length >= 6) return;
        stato.squadra.push(pkm);
        stato.boxes[fonte.box][fonte.slot] = null;
        salvaPartita();
        mostraToast('⚡ L\'uovo è entrato in squadra!');
        mostraSezioneMenu('box');
      });
    }
    document.getElementById('btn-torna-squadra').addEventListener('click', () =>
      mostraSezioneMenu(daSquadra ? 'squadra' : 'box'));
    return;
  }

  const expProssimo = Math.pow(pkm.livello + 1, 3);
  // Il giocatore resta sempre un livello sotto l'asso del capopalestra.
  const alCap = pkm.livello >= stato.levelCap - 1;
  const expTesto = alCap
    ? `⛔ Al massimo consentito (Lv.${stato.levelCap - 1}): serve la prossima medaglia`
    : `EXP: ${pkm.exp} · al prossimo livello mancano ${expProssimo - pkm.exp}`;

  const mosseHtml = pkm.mosse.map(m =>
    `<li><span class="tipo-badge" style="background:${TIPO_COLORI[m.tipo] || '#888'}">${TIPO_NOMI[m.tipo] || m.tipo}</span> ` +
    `${m.nomeIt} <small>· Pot. ${m.potenza ?? '—'} · PP ${m.pp}/${m.ppMax}</small></li>`
  ).join('');

  contenuto.innerHTML =
    `<div class="dettagli-testata">` +
      `<img src="${pkm.sprite.fronte || ''}" alt="${pkm.nome}">` +
      `<div>` +
        `<h3>${pkm.nome} <small>Lv.${pkm.livello}</small></h3>` +
        `<div>${badgeTipi(pkm)}</div>` +
        `${miniBarraHp(pkm)}` +
        `<div class="card-hp-testo">${pkm.hpAttuale}/${pkm.hpMax} HP</div>` +
      `</div>` +
    `</div>` +
    `<div class="dettagli-statistiche">` +
      `<div>⚔️ Attacco: <b>${pkm.attacco}</b></div>` +
      `<div>🛡️ Difesa: <b>${pkm.difesa}</b></div>` +
      `<div>✨ Att. Sp.: <b>${pkm.attSp}</b></div>` +
      `<div>🔮 Dif. Sp.: <b>${pkm.difSp}</b></div>` +
      `<div>💨 Velocità: <b>${pkm.velocita}</b></div>` +
      `<div>📈 ${expTesto}</div>` +
    `</div>` +
    `<div class="dettagli-testata" style="margin-top:6px;">` +
      (pkm.oggetto && OGGETTI[pkm.oggetto]
        ? `<div>🎒 Tiene: <b>${OGGETTI[pkm.oggetto].icona} ${OGGETTI[pkm.oggetto].nome}</b></div>`
        : `<div>🎒 Non tiene nessun oggetto</div>`) +
    `</div>` +
    `<h4>Mosse</h4><ul class="dettagli-mosse">${mosseHtml}</ul>` +
    `<div class="dettagli-bottoni">` +
      (daSquadra ? `<button id="btn-sposta-su" ${idx === 0 ? 'disabled' : ''}>⬆ Sposta su</button>` : '') +
      (!daSquadra
        ? `<button id="btn-sposta-squadra" ${stato.squadra.length >= 6 ? 'disabled' : ''}>⬆ Sposta in squadra</button>`
        : '') +
      (pkm.oggetto ? `<button id="btn-togli-oggetto">🎒 Togli oggetto</button>` : '') +
      (daSquadra && MODALITA_TEST ? `<button id="btn-caramella">🍬 Caramella Rara (×${stato.zaino.caramellarara || 0})</button>` : '') +
      (!daSquadra ? `<button id="btn-rilascia" class="pericolo">🗑 Rilascia</button>` : '') +
      `<button id="btn-torna-squadra">↩ Indietro</button>` +
    `</div>`;

  if (pkm.oggetto) {
    document.getElementById('btn-togli-oggetto').addEventListener('click', () => {
      const nome = OGGETTI[pkm.oggetto].nome;
      stato.zaino[pkm.oggetto] = (stato.zaino[pkm.oggetto] || 0) + 1;
      pkm.oggetto = null;
      salvaPartita();
      mostraToast(`🎒 ${nome} torna nello zaino.`);
      renderDettagli(fonte);
    });
  }

  if (daSquadra && MODALITA_TEST) {
    document.getElementById('btn-caramella').addEventListener('click', async () => {
      if ((stato.zaino.caramellarara || 0) <= 0) return;
      const risultato = await Battle.caramellaRara(pkm, stato.levelCap);
      if (risultato.ok) stato.zaino.caramellarara -= 1;
      salvaPartita();
      aggiornaHUD();
      mostraToast(risultato.messaggi.join(' '), 4000);
      renderDettagli(fonte);
    });
  }

  if (daSquadra) {
    document.getElementById('btn-sposta-su').addEventListener('click', () => {
      [stato.squadra[idx - 1], stato.squadra[idx]] = [stato.squadra[idx], stato.squadra[idx - 1]];
      salvaPartita();
      renderDettagli({ tipo: 'squadra', idx: idx - 1 });
    });
  } else {
    document.getElementById('btn-sposta-squadra').addEventListener('click', () => {
      if (stato.squadra.length >= 6) return;
      stato.squadra.push(pkm);
      stato.boxes[fonte.box][fonte.slot] = null;
      salvaPartita();
      mostraToast(`⚡ ${pkm.nome} è entrato in squadra!`);
      mostraSezioneMenu('box');
    });

    document.getElementById('btn-rilascia').addEventListener('click', () => {
      const sicuro = confirm(`Vuoi davvero rilasciare ${pkm.nome}? Non potrai più recuperarlo.`);
      if (!sicuro) return;
      stato.boxes[fonte.box][fonte.slot] = null;
      salvaPartita();
      mostraToast(`👋 ${pkm.nome} è stato liberato.`);
      mostraSezioneMenu('box');
    });
  }

  document.getElementById('btn-torna-squadra').addEventListener('click', () =>
    mostraSezioneMenu(daSquadra ? 'squadra' : 'box'));
}

// ── Sezione ZAINO — 3 tasche ─────────────────────────────────
// Tasca 1: cura/boost + vendibili + pietre evolutive + oggetti da tenere.
// Tasca 2: oggetti chiave/storia + contenitore MT/MN.
// Tasca 3: Poké Ball.

let zainoTascaAttiva = 1;
let zainoMtAperto = false;   // dentro la tasca 2: contenitore MT/MN aperto?
let zainoMtEspansa = null;   // chiave della MT di cui sto mostrando i dettagli mossa

function categoriaInTasca3(categoria) { return categoria === 'ball'; }
function categoriaInTasca2(categoria) { return categoria === 'mt' || categoria === 'mn'; }

// Icona di un oggetto: usa la grafica vera (oggetto.img, in
// CARTELLA_ICONE_OGGETTI) quando disponibile, altrimenti l'emoji di
// ripiego (oggetto.icona) — usata nella lista principale dello zaino.
function iconaOggettoHtml(oggetto) {
  if (oggetto.img) {
    return `<img class="oggetto-icona-img" src="${CARTELLA_ICONE_OGGETTI}${oggetto.img}" alt="" width="32" height="32">`;
  }
  return oggetto.icona || '';
}

// Costruisce la card di un oggetto dello zaino (icona, nome, quantità,
// descrizione, bottone "Usa" se applicabile). Riusata dalle tasche 1 e 3.
function creaCardOggetto(chiave, oggetto, quanti) {
  const suBersaglio = oggetto.categoria === 'cura' || oggetto.categoria === 'revive' || oggetto.categoria === 'test' || oggetto.categoria === 'curastato' || oggetto.categoria === 'pietra' || oggetto.categoria === 'felicita' || oggetto.categoria === 'scambio' || oggetto.categoria === 'mt' || oggetto.categoria === 'mn' || oggetto.categoria === 'held' || oggetto.categoria === 'curatotale' || oggetto.categoria === 'pp' || oggetto.categoria === 'raracandy';
  const direttamente = oggetto.categoria === 'repellente' || oggetto.categoria === 'fuga';
  const usabile = suBersaglio || direttamente;

  const riga = document.createElement('div');
  riga.className = 'card-oggetto';
  riga.innerHTML =
    `<span class="oggetto-icona">${iconaOggettoHtml(oggetto)}</span>` +
    `<div class="card-info">` +
      `<div class="card-riga1"><b>${oggetto.nome}</b> <span>×${quanti}</span></div>` +
      `<small>${oggetto.descrizione}</small>` +
    `</div>` +
    (usabile ? `<button class="btn-preleva" ${(suBersaglio && stato.squadra.length === 0) ? 'disabled' : ''}>Usa</button>` : '');

  if (usabile) {
    riga.querySelector('.btn-preleva').addEventListener('click', () => {
      if (oggetto.categoria === 'fuga') usaFuneDiFuga(chiave);
      else if (direttamente) usaRepellente(chiave);
      else renderScegliBersaglio(chiave);
    });
  }
  return riga;
}

// Schermata Zaino vera di Essentials FRLG (Graphics/UI/Bag/bg_N.png come
// sfondo intero + bag_N.png come icona zaino a (30,20) nativi — coordinate
// lette da UI_Bag.rb, pbRefresh/initialize). Il pannello bianco dell'elenco
// oggetti è nell'immagine stessa (misurato sui pixel: x 190-489, y 8-281 su
// 512x384) — la lista vera viene posizionata sopra a quelle coordinate.
const ZAINO_TEMA = {
  1: { bg: 'bg_oggetti.png', icona: 'bag_1.png' },
  2: { bg: 'bg_chiave.png',  icona: 'bag_3.png' },
  3: { bg: 'bg_ball.png',    icona: 'bag_2.png' },
};

function renderZaino(contenuto) {
  contenuto.innerHTML = '';
  const tema = ZAINO_TEMA[zainoTascaAttiva];

  const schermo = document.createElement('div');
  schermo.className = 'zaino-schermo';
  schermo.style.backgroundImage = `url('sprites/ui_bag/${tema.bg}')`;
  contenuto.appendChild(schermo);

  const icona = document.createElement('img');
  icona.className = 'zaino-icona';
  icona.src = 'sprites/ui_bag/' + tema.icona;
  icona.alt = '';
  schermo.appendChild(icona);

  const tasche = document.createElement('div');
  tasche.className = 'zaino-tasche';
  [
    { id: 1, etichetta: '🎒 Oggetti' },
    { id: 2, etichetta: '🗝️ Chiave' },
    { id: 3, etichetta: '🔴 Ball' },
  ].forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'tasca-tab' + (zainoTascaAttiva === t.id ? ' attiva' : '');
    btn.textContent = t.etichetta;
    btn.addEventListener('click', () => {
      zainoTascaAttiva = t.id;
      zainoMtAperto = false;
      zainoMtEspansa = null;
      mostraSezioneMenu('zaino');
    });
    tasche.appendChild(btn);
  });
  schermo.appendChild(tasche);

  const corpo = document.createElement('div');
  corpo.className = 'zaino-corpo';
  schermo.appendChild(corpo);

  if (zainoTascaAttiva === 1) renderZainoTascaOggetti(corpo);
  else if (zainoTascaAttiva === 3) renderZainoTascaBall(corpo);
  else renderZainoTascaChiave(corpo);
}

// Tasca 1: tutto tranne MT (tasca 2) e Ball (tasca 3)
function renderZainoTascaOggetti(corpo) {
  let almenoUno = false;
  for (const [chiave, oggetto] of Object.entries(OGGETTI)) {
    if (oggetto.categoria === 'test' && !MODALITA_TEST) continue;
    if (categoriaInTasca2(oggetto.categoria) || categoriaInTasca3(oggetto.categoria)) continue;
    const quanti = stato.zaino[chiave] || 0;
    if (quanti <= 0) continue;
    almenoUno = true;
    corpo.appendChild(creaCardOggetto(chiave, oggetto, quanti));
  }
  if (!almenoUno) {
    corpo.innerHTML = '<p class="menu-vuoto">Nessun oggetto. Compra al 🛒 Poké Market di un comune.</p>';
  } else {
    const nota = document.createElement('p');
    nota.className = 'menu-nota';
    nota.textContent = 'Pozioni/Revitalizzanti/Antidoti/Pietre: premi "Usa" e scegli il Pokémon. Il Repellente si attiva subito.';
    corpo.appendChild(nota);
  }
}

// Tasca 3: solo Poké Ball (si usano solo in battaglia, nessun bottone "Usa")
function renderZainoTascaBall(corpo) {
  let almenoUno = false;
  for (const [chiave, oggetto] of Object.entries(OGGETTI)) {
    if (!categoriaInTasca3(oggetto.categoria)) continue;
    const quanti = stato.zaino[chiave] || 0;
    if (quanti <= 0) continue;
    almenoUno = true;
    corpo.appendChild(creaCardOggetto(chiave, oggetto, quanti));
  }
  if (!almenoUno) {
    corpo.innerHTML = '<p class="menu-vuoto">Non hai nessuna Ball. Comprale al 🛒 Poké Market.</p>';
  } else {
    const nota = document.createElement('p');
    nota.className = 'menu-nota';
    nota.textContent = 'Le Ball si usano solo in battaglia, dal menu Zaino della schermata di lotta.';
    corpo.appendChild(nota);
  }
}

// Tasca 2: oggetti chiave/storia + contenitore MT/MN
function renderZainoTascaChiave(corpo) {
  // Contenitore MT/MN: conta quante MT/MN diverse possiede il giocatore
  const mtPossedute = Object.entries(OGGETTI).filter(
    ([chiave, o]) => categoriaInTasca2(o.categoria) && (stato.zaino[chiave] || 0) > 0
  );

  const contenitore = document.createElement('div');
  contenitore.className = 'card-oggetto card-contenitore-mt';
  contenitore.innerHTML =
    `<span class="oggetto-icona">📀</span>` +
    `<div class="card-info">` +
      `<div class="card-riga1"><b>MT/MN</b> <span>×${mtPossedute.length}</span></div>` +
      `<small>Contiene tutte le Macchine Tecniche/Nascoste che possiedi. Tocca per aprire.</small>` +
    `</div>` +
    `<button class="btn-preleva">${zainoMtAperto ? '▲' : '▼'}</button>`;
  contenitore.querySelector('.btn-preleva').addEventListener('click', () => {
    zainoMtAperto = !zainoMtAperto;
    zainoMtEspansa = null;
    mostraSezioneMenu('zaino');
  });
  corpo.appendChild(contenitore);

  if (zainoMtAperto) {
    const elenco = document.createElement('div');
    elenco.className = 'elenco-mt';
    if (mtPossedute.length === 0) {
      elenco.innerHTML = '<p class="menu-vuoto">Non possiedi ancora nessuna MT/MN.</p>';
    } else {
      for (const [chiave, oggetto] of mtPossedute) {
        elenco.appendChild(creaCardMt(chiave, oggetto, stato.zaino[chiave]));
      }
    }
    corpo.appendChild(elenco);
  }

  // Oggetti chiave/storia sciolti (bicicletta, canna da pesca, oggetti trama…)
  if (typeof OGGETTI_CHIAVE !== 'undefined' && stato.inventario && stato.inventario.chiave) {
    const chiavi = Object.entries(stato.inventario.chiave).filter(([, v]) => v);
    if (chiavi.length > 0) {
      const titolo = document.createElement('p');
      titolo.className = 'menu-nota';
      titolo.style.marginTop = '12px';
      titolo.style.fontWeight = 'bold';
      titolo.textContent = '🔑 Oggetti chiave';
      corpo.appendChild(titolo);
      for (const [id] of chiavi) {
        const def = OGGETTI_CHIAVE[id] || {};
        const riga = document.createElement('div');
        riga.className = 'card-oggetto';
        riga.innerHTML =
          `<span class="oggetto-icona">${def.icona || '🔑'}</span>` +
          `<div class="card-info">` +
            `<div class="card-riga1"><b>${def.nome || id}</b></div>` +
            `<small>${def.descrizione || ''}</small>` +
          `</div>`;
        corpo.appendChild(riga);
      }
    }
  }
}

// Card di una singola MT/MN dentro il contenitore: bottone "ℹ️" per i
// dettagli mossa (nome inglese, tipo, categoria, potenza, precisione, PP,
// effetto) e bottone "Insegna" che porta al flusso esistente di scelta del
// Pokémon bersaglio (usaOggettoSu, invariato).
function creaCardMt(chiave, oggetto, quanti) {
  const wrapper = document.createElement('div');

  const riga = document.createElement('div');
  riga.className = 'card-oggetto';
  riga.innerHTML =
    `<span class="oggetto-icona">${oggetto.icona}</span>` +
    `<div class="card-info">` +
      `<div class="card-riga1"><b>${oggetto.nome}</b> <span>×${quanti}</span></div>` +
      `<small>${oggetto.descrizione}</small>` +
    `</div>` +
    `<button class="btn-info-mossa">${zainoMtEspansa === chiave ? 'ℹ️ ▲' : 'ℹ️'}</button>` +
    `<button class="btn-preleva" ${stato.squadra.length === 0 ? 'disabled' : ''}>Insegna</button>`;

  riga.querySelector('.btn-info-mossa').addEventListener('click', () => {
    zainoMtEspansa = (zainoMtEspansa === chiave) ? null : chiave;
    mostraSezioneMenu('zaino');
  });
  riga.querySelector('.btn-preleva').addEventListener('click', () => renderScegliBersaglio(chiave));
  wrapper.appendChild(riga);

  if (zainoMtEspansa === chiave) {
    const dettaglio = document.createElement('div');
    dettaglio.className = 'mossa-dettaglio';
    dettaglio.textContent = 'Caricamento…';
    wrapper.appendChild(dettaglio);
    PokeAPI.getMossa(oggetto.mossa).then(d => {
      dettaglio.innerHTML =
        `<div class="riga-nome-mossa"><b>${d.nomeIt}</b> <span class="mossa-nome-en">${d.nomeEn}</span></div>` +
        `<div>${badgeTipoSingolo(d.tipo)} <span class="tipo-badge" style="background:#555">${classeMossaIt(d.classe)}</span></div>` +
        `<div class="mossa-stat-riga">Potenza: <b>${d.potenza ?? '—'}</b> · Precisione: <b>${d.precisione != null ? d.precisione : '—'}</b> · PP: <b>${d.ppMax}</b></div>` +
        `<div class="mossa-effetto">${descriviEffettoMossa(d)}</div>`;
    }).catch(() => {
      dettaglio.textContent = 'Errore di connessione: riprova più tardi.';
    });
  }

  return wrapper;
}

function badgeTipoSingolo(tipo) {
  return `<span class="tipo-badge" style="background:${TIPO_COLORI[tipo] || '#888'}">${TIPO_NOMI[tipo] || tipo}</span>`;
}

function classeMossaIt(classe) {
  return { physical: 'Fisico', special: 'Speciale', status: 'Stato' }[classe] || classe;
}

// Cosa fa una mossa, in parole semplici. Descrive quello che il motore di lotta
// (js/battle.js) fa DAVVERO: se lì cambia una mossa speciale, si aggiorna anche qui.
// Usata in: scheda Mosse, Borsa (MT/MN), scelta della mossa da dimenticare.
const EFFETTI_MOSSE_SPECIALI = {
  'sunny-day': 'Fa splendere il sole per 5 turni: più forti le mosse Fuoco, più deboli quelle Acqua.',
  'rain-dance': 'Fa piovere per 5 turni: più forti le mosse Acqua, più deboli quelle Fuoco.',
  'sandstorm': 'Scatena una tempesta di sabbia per 5 turni.',
  'hail': 'Fa grandinare per 5 turni.',
  'protect': 'Ti protegge da tutti i colpi per un turno. Usata di seguito può fallire.',
  'detect': 'Ti protegge da tutti i colpi per un turno. Usata di seguito può fallire.',
  'reflect': 'Per 5 turni la tua squadra subisce meno danni dalle mosse Fisiche.',
  'light-screen': 'Per 5 turni la tua squadra subisce meno danni dalle mosse Speciali.',
  'safeguard': 'Per 5 turni protegge la tua squadra da veleno, sonno, paralisi e altri stati.',
  'future-sight': 'Il colpo arriva due turni dopo.', 'doom-desire': 'Il colpo arriva due turni dopo.',
  'rollout': 'Ogni turno di fila raddoppia la potenza.', 'ice-ball': 'Ogni turno di fila raddoppia la potenza.',
  'dream-eater': 'Funziona solo se il bersaglio dorme.',
  'explosion': 'Colpo fortissimo, ma chi la usa va KO.', 'self-destruct': 'Colpo fortissimo, ma chi la usa va KO.',
  'memento': 'Chi la usa va KO.',
  'rest': 'Recupera tutti i PS e toglie veleno, paralisi e gli altri stati, ma chi la usa dorme per 2 turni.',
  'curse': 'Se la usa uno Spettro: perde metà dei PS, ma il bersaglio ne perde un quarto a ogni turno. Per tutti gli altri: alza Attacco e Difesa, abbassa la Velocità.',
  'attract': 'Fa innamorare il bersaglio, se è del sesso opposto: metà delle volte non attacca.',
  'fake-out': 'Fa perdere il turno al bersaglio. Funziona solo appena entrati in campo.',
};
Object.assign(EFFETTI_MOSSE_SPECIALI, MosseSpeciali.DESCRIZIONI);   // Parassiseme, Sostituto & co.
['hyper-beam', 'giga-impact', 'hydro-cannon', 'blast-burn', 'frenzy-plant', 'rock-wrecker'].forEach(n => {
  EFFETTI_MOSSE_SPECIALI[n] = 'Colpo fortissimo, ma il turno dopo devi riposare.';
});
['outrage', 'petal-dance', 'thrash'].forEach(n => {
  EFFETTI_MOSSE_SPECIALI[n] = 'Attacca per 2 o 3 turni senza fermarsi, poi chi la usa resta confuso.';
});
['razor-wind', 'solar-beam', 'skull-bash', 'sky-attack'].forEach(n => {
  EFFETTI_MOSSE_SPECIALI[n] = 'Il primo turno si carica, il secondo colpisce.';
});
['fly', 'dig', 'dive', 'bounce'].forEach(n => {
  EFFETTI_MOSSE_SPECIALI[n] = 'Il primo turno sparisce e quasi nulla può colpirlo, il secondo attacca.';
});
// Mosse che fanno danno ma abbassano le statistiche di chi le usa (come MOSSE_AUTOABBASSANO in battle.js).
// Mosse che possono far tentennare (come MOSSE_TENTENNA in battle.js).
const MOSSE_TENTENNAMENTO = { bite: 30, headbutt: 30, stomp: 30, 'rolling-kick': 30, 'needle-arm': 30, astonish: 30, 'rock-slide': 30,
  snore: 30, 'sky-attack': 30, twister: 20, 'hyper-fang': 10, 'bone-club': 10, extrasensory: 10, 'iron-head': 30, 'air-slash': 30,
  'dark-pulse': 20, 'zen-headbutt': 20, 'dragon-rush': 20 };
const MOSSE_CHE_STANCANO = ['superpower', 'close-combat', 'overheat', 'draco-meteor', 'psycho-boost', 'v-create', 'hammer-arm'];

function descriviEffettoMossa(d) {
  const frasi = [], danno = d.potenza > 0;
  const speciale = EFFETTI_MOSSE_SPECIALI[d.nome];
  if (speciale) frasi.push(speciale);
  if (d.priorita > 0 && danno) frasi.push('Colpisce quasi sempre per prima.');
  else if (d.priorita < 0 && danno) frasi.push('Chi la usa agisce per ultimo.');
  if (danno && d.maxColpi > 1) frasi.push(d.minColpi === d.maxColpi ? `Colpisce ${d.maxColpi} volte.` : `Colpisce da ${d.minColpi} a ${d.maxColpi} volte.`);
  if (danno && d.drain > 0) frasi.push('Chi la usa recupera parte dei PS tolti.');
  if (danno && d.drain < 0) frasi.push('Anche chi la usa si fa un po\' male.');
  if (!danno && d.healing > 0) frasi.push(d.healing >= 100 ? 'Recupera tutti i PS.' : `Recupera il ${d.healing}% dei PS.`);

  if (MOSSE_TENTENNAMENTO[d.nome]) frasi.push(`Se colpisce per prima può far perdere il turno al bersaglio (${MOSSE_TENTENNAMENTO[d.nome]}%).`);

  const versoSe = d.bersaglio === 'user' || d.bersaglio === 'users-field';
  const verbi = { paralysis: 'paralizza', poison: 'avvelena', burn: 'scotta', sleep: 'addormenta', freeze: 'congela', confusion: 'confonde' };
  if (verbi[d.statoEffetto]) {
    const p = d.statoProbabilita, chi = versoSe ? 'chi la usa' : 'il bersaglio';
    frasi.push(p && p < 100 ? `Una volta su ${Math.round(100 / p)} ${verbi[d.statoEffetto]} ${chi} (${p}%).`
      : `${verbi[d.statoEffetto][0].toUpperCase()}${verbi[d.statoEffetto].slice(1)} ${chi}.`);
  }

  if (d.cambiStat && d.cambiStat.length) {
    const nomi = { attack: "l'Attacco", defense: 'la Difesa', 'special-attack': "l'Att. Speciale", 'special-defense': 'la Dif. Speciale', speed: 'la Velocità', accuracy: 'la Precisione', evasion: "l'Elusione" };
    const aSe = versoSe || d.categoria === 'damage-raise' || MOSSE_CHE_STANCANO.includes(d.nome);
    const p = d.cambiStatProbabilita;
    [1, -1].forEach(segno => [1, 2].forEach(forza => {
      const quali = d.cambiStat.filter(c => Math.sign(c.modifica) === segno && Math.min(2, Math.abs(c.modifica)) === forza).map(c => nomi[c.stat] || c.stat);
      if (!quali.length) return;
      const elenco = quali.length > 1 ? `${quali.slice(0, -1).join(', ')} e ${quali[quali.length - 1]}` : quali[0];
      const verbo = `${p && p < 100 ? 'può ' : ''}${segno > 0 ? (p && p < 100 ? 'alzare' : 'alza') : (p && p < 100 ? 'abbassare' : 'abbassa')}${forza > 1 ? ' molto' : ''}`;
      const frase = `${verbo} ${elenco} ${aSe ? 'di chi la usa' : 'del bersaglio'}${p && p < 100 ? ` (${p}%)` : ''}.`;
      frasi.push(frase[0].toUpperCase() + frase.slice(1));
    }));
  }

  if (!frasi.length) frasi.push(danno ? 'Fa solo danni, senza altri effetti.' : 'In questo gioco non ha ancora effetto in lotta.');
  return frasi.join(' ');
}

// La scheda di una mossa dentro una lista (mostraSceltaLista): numeri + descrizione.
function schedaMossaHtml(m) {
  return `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">${badgeTipoSingolo(m.tipo)}<span>${classeMossaIt(m.classe)}</span></div>` +
    `<div style="margin:4px 0;">Pot. <b>${m.potenza || '-'}</b> · Prec. <b>${m.precisione || '-'}</b> · PP <b>${m.ppMax}</b></div>` +
    `<div>${descriviEffettoMossa(m)}</div>`;
}

// Quale mossa dimenticare per imparare "nuova": in alto la mossa nuova spiegata,
// sotto le mosse che conosce, con la scheda di quella sotto al cursore.
function scegliMossaDaDimenticare(pkm, nuova, mosse) {
  return mostraSceltaLista(
    `${pkm.nome} conosce già 4 mosse. Quale dimentica per imparare <b>${nuova.nomeIt}</b>?`,
    mosse.map(m => (m.nomeIt || m.nome) + (m.protetta ? ' (MN)' : '')), mosse.map(schedaMossaHtml),
    `<b style="color:#ffcb05;">NUOVA: ${nuova.nomeIt}</b>${schedaMossaHtml(nuova)}`);
}

// Fune di Fuga (30 ott 2026, richiesta esplicita di Luca): teletrasporta
// davanti all'ultimo Centro Pokémon usato (stato.ultimoCentroCura, lo stesso
// punto dove si torna dopo una sconfitta; se non ti sei mai curato, Borgata
// Tuscolana come nel caso della sconfitta). Monouso: l'oggetto si consuma solo
// se il teletrasporto parte davvero. NON usabile nella Palestra di Genzano
// (8ª palestra) e in nessuna mappa dell'Osservatorio (fuori + piani interni).
const FUGA_VIETATA_MAPPE = ['palestra_genzano_interno'];
function fugaVietataQui() {
  if (typeof GameMap === 'undefined' || !GameMap.posizioneAttualeSalvabile) return false;
  const pos = GameMap.posizioneAttualeSalvabile();
  const chiave = pos && pos.chiave ? String(pos.chiave) : '';
  return FUGA_VIETATA_MAPPE.includes(chiave) || chiave.indexOf('osservatorio') === 0;
}
function usaFuneDiFuga(chiave) {
  const oggetto = OGGETTI[chiave];
  if (!oggetto || (stato.zaino[chiave] || 0) <= 0) return;
  if (stato.incontroAttivo || dialogoInCorso) return;
  if (typeof GameMap === 'undefined' || !GameMap.vaiAMappa) return;
  if (fugaVietataQui()) {
    mostraToast('🚫 Non puoi usare la Fune di Fuga qui!', 2600);
    return;
  }
  stato.zaino[chiave] -= 1;
  const centro = stato.ultimoCentroCura;
  if (typeof chiudiMenu === 'function') chiudiMenu();
  if (centro && centro.mappa) GameMap.vaiAMappa(centro.mappa, centro.tx, centro.ty);
  else GameMap.vaiAMappa('borgata_tuscolana');
  stato.passiDaCheck = 0;       // niente incontro subito dopo l'arrivo
  stato.ultimaZonaLocked = null;
  salvaPartita();
  aggiornaHUD();
  mostraToast('🪢 Sei {tornato|tornata} all\'ultimo Centro Pokémon!', 3000);
}

// Attiva il repellente: niente incontri per N passi
function usaRepellente(chiave) {
  const oggetto = OGGETTI[chiave];
  if ((stato.zaino[chiave] || 0) <= 0) return;
  stato.zaino[chiave] -= 1;
  stato.repellentePassi = oggetto.passi || 100;
  salvaPartita();
  mostraToast(`🚷 Repellente attivato: niente incontri per ${stato.repellentePassi} passi.`);
  aggiornaBottoneRepellente();
  // Aggiorna la lista zaino solo se il menu è aperto (non aprirlo da solo)
  const menu = document.getElementById('pannello-menu');
  if (menu && !menu.classList.contains('nascosto')) mostraSezioneMenu('zaino');
}

// QoL — Bottone repellente rapido: chiavi repellente possedute nello zaino
function repellentiInZaino() {
  if (!stato.zaino) return [];
  return Object.keys(stato.zaino).filter(k =>
    (stato.zaino[k] || 0) > 0 && OGGETTI[k] && OGGETTI[k].categoria === 'repellente');
}

// Mostra/nasconde e aggiorna l'etichetta del bottone repellente
function aggiornaBottoneRepellente() {
  const btn = document.getElementById('btn-repellente');
  if (!btn) return;
  const chiavi = repellentiInZaino();
  const tot = chiavi.reduce((s, k) => s + (stato.zaino[k] || 0), 0);
  // Mai sopra un menu aperto: ricompare quando si chiude.
  const inMenu = typeof GameMap !== 'undefined' && GameMap.menuNativoAttivo && GameMap.menuNativoAttivo();
  if (tot > 0 && !stato.incontroAttivo && !inMenu) {
    const attivo = (stato.repellentePassi > 0) ? ` · ${stato.repellentePassi}` : '';
    btn.textContent = `🚷 Repellente (${tot})${attivo}`;
    btn.style.display = 'block';
  } else {
    btn.style.display = 'none';
  }
}

// Usa il repellente direttamente dalla mappa, senza aprire lo zaino
function usaRepellenteRapido() {
  if (stato.incontroAttivo || dialogoInCorso) return;
  const chiavi = repellentiInZaino();
  if (chiavi.length === 0) return;
  usaRepellente(chiavi[0]);
}

function renderScegliBersaglio(chiaveOggetto) {
  const contenuto = document.getElementById('menu-contenuto');
  const oggetto = OGGETTI[chiaveOggetto];
  const quanti = stato.zaino[chiaveOggetto] || 0;

  contenuto.innerHTML =
    `<p class="menu-nota">${oggetto.icona} <b>${oggetto.nome}</b> (×${quanti} rimaste) — su quale Pokémon?</p>`;

  stato.squadra.forEach((pkm, idx) => {
    if (pkm.uovo) return; // un uovo non può ricevere oggetti
    const card = document.createElement('div');
    card.className = 'card-pokemon';
    card.innerHTML =
      `<img src="${pkm.sprite.fronte || ''}" alt="${pkm.nome}">` +
      `<div class="card-info">` +
        `<div class="card-riga1"><b>${pkm.nome}</b> <span>Lv.${pkm.livello}</span></div>` +
        `${miniBarraHp(pkm)}` +
        `<div class="card-hp-testo">${pkm.hpAttuale}/${pkm.hpMax} HP${pkm.hpAttuale <= 0 ? ' · KO' : ''}</div>` +
      `</div>`;
    card.addEventListener('click', () => usaOggettoSu(chiaveOggetto, idx));
    contenuto.appendChild(card);
  });

  const indietro = document.createElement('button');
  indietro.className = 'btn-preleva';
  indietro.style.width = '100%';
  indietro.textContent = '↩ Torna allo Zaino';
  indietro.addEventListener('click', () => mostraSezioneMenu('zaino'));
  contenuto.appendChild(indietro);
}

async function usaOggettoSu(chiave, idx) {
  const pkm = stato.squadra[idx];
  const oggetto = OGGETTI[chiave];
  if (!pkm || (stato.zaino[chiave] || 0) <= 0) return;

  if (oggetto.categoria === 'cura') {
    if (pkm.hpAttuale <= 0) {
      mostraToast(`${pkm.nome} è KO: serve il Centro Pokémon 🏥, la Pozione non basta.`);
      return;
    }
    if (pkm.hpAttuale >= pkm.hpMax) {
      mostraToast(`Gli HP di ${pkm.nome} sono già al massimo!`);
      return;
    }
    const cura = Math.min(oggetto.cura, pkm.hpMax - pkm.hpAttuale);
    pkm.hpAttuale += cura;
    stato.zaino[chiave] -= 1;
    mostraToast(`🧪 ${pkm.nome} recupera ${cura} HP!`);
  } else if (oggetto.categoria === 'revive') {
    if (pkm.hpAttuale > 0) {
      mostraToast(`${pkm.nome} non è esausto: il ${oggetto.nome} serve sui KO.`);
      return;
    }
    pkm.hpAttuale = oggetto.max ? pkm.hpMax : Math.floor(pkm.hpMax / 2);
    stato.zaino[chiave] -= 1;
    mostraToast(`💊 ${pkm.nome} si è ripreso! (${pkm.hpAttuale}/${pkm.hpMax} HP)`);
  } else if (oggetto.categoria === 'curatotale') {
    if (pkm.hpAttuale <= 0) {
      mostraToast(`${pkm.nome} è KO: serve un Revitalizzante, non la Cura Totale.`);
      return;
    }
    const guaritoStato = !!pkm.condizione;
    const curaHp = pkm.hpMax - pkm.hpAttuale;
    pkm.hpAttuale = pkm.hpMax;
    pkm.condizione = null;
    stato.zaino[chiave] -= 1;
    if (curaHp > 0 && guaritoStato) mostraToast(`✨ ${pkm.nome} recupera tutti gli HP e guarisce!`);
    else if (curaHp > 0) mostraToast(`✨ ${pkm.nome} recupera tutti gli HP!`);
    else if (guaritoStato) mostraToast(`✨ ${pkm.nome} guarisce dallo stato alterato!`);
    else { mostraToast(`${pkm.nome} è già al massimo!`); stato.zaino[chiave] += 1; return; }
  } else if (oggetto.categoria === 'pp') {
    // Versione semplificata: ripristina i PP di TUTTE le mosse insieme
    // (nei giochi originali l'Etere ne cura una sola per volta — qui non
    // c'è ancora un selettore di mossa nello zaino).
    const scariche = (pkm.mosse || []).filter(m => m.pp < m.ppMax);
    if (scariche.length === 0) {
      mostraToast(`Le mosse di ${pkm.nome} hanno già tutti i PP!`);
      return;
    }
    for (const m of pkm.mosse) m.pp = m.ppMax;
    stato.zaino[chiave] -= 1;
    mostraToast(`${oggetto.icona} ${pkm.nome} recupera i PP di tutte le mosse!`);
  } else if (oggetto.categoria === 'raracandy') {
    const risultato = await Battle.caramellaRara(pkm, stato.levelCap);
    if (risultato.ok) stato.zaino[chiave] -= 1;
    mostraToast(risultato.messaggi.join(' '), 4000);
  } else if (oggetto.categoria === 'curastato') {
    // oggetto.stato è in ITALIANO (veleno/paralisi/scottatura/congelamento),
    // ma pkm.condizione.tipo è in INGLESE (poison/paralysis/burn/freeze,
    // chiavi di STATI in js/battle.js) — serve la traduzione, altrimenti il
    // confronto non scatta MAI (bug trovato 6 ott 2026 controllando le cure
    // di stato per la richiesta di Luca di usarle anche in battaglia: Antidoto
    // ecc. erano già rotti anche FUORI battaglia, diceva sempre "non soffre
    // di" pure quando il Pokémon aveva esattamente quello stato).
    const condTarget = STATO_ITA_A_ENG[oggetto.stato] || null; // null = antidototot (cura tutto)
    if (!pkm.condizione && pkm.hpAttuale > 0) {
      mostraToast(`${pkm.nome} non ha stati alterati!`);
      return;
    }
    if (pkm.hpAttuale <= 0) {
      mostraToast(`${pkm.nome} è KO: usalo dopo averlo rianimato.`);
      return;
    }
    if (condTarget && (!pkm.condizione || pkm.condizione.tipo !== condTarget)) {
      mostraToast(`${pkm.nome} non soffre di ${oggetto.stato}.`);
      return;
    }
    pkm.condizione = null;
    stato.zaino[chiave] -= 1;
    mostraToast(`${oggetto.icona} ${pkm.nome} è guarito!`);
  } else if (oggetto.categoria === 'test') {
    const risultato = await Battle.caramellaRara(pkm, stato.levelCap);
    if (risultato.ok) stato.zaino[chiave] -= 1;
    mostraToast(risultato.messaggi.join(' '), 4000);
  } else if (oggetto.categoria === 'vitamina') {
    // Richiesta di Luca, 10 ott 2026: ora hanno un effetto vero (prima
    // erano solo oggetti acquistabili senza meccanica, vedi commento sopra
    // la loro definizione in OGGETTI). Regola dei giochi veri: +10 EV
    // nella statistica, ma le vitamine si fermano da sole quando quella
    // statistica arriva a 100 EV (oltre ci si arriva solo in lotta) — più
    // i due tetti generali (252 per statistica, 510 in tutto).
    const CHIAVE_EV_PER_VITAMINA = {
      proteina: 'attack', ferro: 'defense', calcio: 'special-attack',
      zinco: 'special-defense', carburante: 'speed', proteine_hp: 'hp',
    };
    const chiaveEv = CHIAVE_EV_PER_VITAMINA[chiave];
    if (!chiaveEv || typeof Battle === 'undefined' || !Battle.evAzzerati) return;
    if (!pkm.ev) pkm.ev = Battle.evAzzerati();
    const SOGLIA_VITAMINA = 100;
    if (pkm.ev[chiaveEv] >= SOGLIA_VITAMINA) {
      mostraToast(`${pkm.nome} ha già preso troppe ${oggetto.nome}: non ha più effetto (serve allenarsi in lotta per andare oltre).`);
      return;
    }
    const spazio = Math.min(10, SOGLIA_VITAMINA - pkm.ev[chiaveEv], (Battle.EV_MAX_SINGOLA || 252) - pkm.ev[chiaveEv]);
    const totaleOra = Battle.evTotale(pkm.ev);
    const effettivo = Math.max(0, Math.min(spazio, (Battle.EV_MAX_TOTALE || 510) - totaleOra));
    if (effettivo <= 0) {
      mostraToast(`${pkm.nome} ha già il massimo di EV possibile: la ${oggetto.nome} non ha più effetto.`);
      return;
    }
    pkm.ev[chiaveEv] += effettivo;
    const hpMaxPrima = pkm.hpMax;
    Battle.ricalcolaStatistiche(pkm);
    const delta = pkm.hpMax - hpMaxPrima;
    if (delta > 0) pkm.hpAttuale = Math.min(pkm.hpMax, pkm.hpAttuale + delta);
    stato.zaino[chiave] -= 1;
    if ((stato.zaino[chiave] || 0) <= 0) delete stato.zaino[chiave];
    mostraToast(`${oggetto.icona} ${pkm.nome} si sente più in forma! (+${effettivo} EV)`);
  } else if (oggetto.categoria === 'pietra') {
    const evo = trovaEvoluzionePietra(pkm.id, chiave);
    if (!evo) {
      mostraToast(`La ${oggetto.nome} non ha effetto su ${pkm.nome}.`);
      return;
    }
    stato.zaino[chiave] -= 1;
    if ((stato.zaino[chiave] || 0) <= 0) delete stato.zaino[chiave];
    chiudiMenu();                       // chiude il menu per mostrare l'evoluzione
    await avviaEvoluzione(pkm, evo.idEvo);
    return;
  } else if (oggetto.categoria === 'felicita') {
    // Pietra Amicizia (richiesta di Luca, 5 ott 2026): scorciatoia per le
    // evoluzioni per felicità (Eevee→Umbreon di notte/Espeon di giorno,
    // Golbat→Crobat, Chansey→Blissey...) — il motore vero (tracciare la
    // felicità che sale giocando) non esiste, questo oggetto porta la
    // felicità al massimo (255) in un colpo solo. NON fa evolvere subito:
    // l'evoluzione scatta da sola al prossimo level-up, esattamente come nei
    // giochi veri (controllo già esistente in js/battle.js riga ~426).
    if (pkm.felicita != null && pkm.felicita >= 255) {
      mostraToast(`${pkm.nome} è già al massimo della felicità.`);
      return;
    }
    // Caramella Felicità (richiesta esplicita di Luca, 20 ott 2026): a
    // differenza della Pietra Amicizia (sopra, al massimo in un colpo),
    // questa sale solo del 10% (+26, arrotondando 255×0.10) — ripetibile
    // più volte fino al massimo, oggetto.felicitaParziale la distingue.
    if (oggetto.felicitaParziale) {
      pkm.felicita = Math.min(255, pkm.felicita + oggetto.felicitaParziale);
    } else {
      pkm.felicita = 255;
    }
    stato.zaino[chiave] -= 1;
    if ((stato.zaino[chiave] || 0) <= 0) delete stato.zaino[chiave];
    mostraToast(`${oggetto.icona} ${pkm.nome} sembra molto più affezionato a te! Potrebbe evolvere al prossimo livello.`);
  } else if (oggetto.categoria === 'scambio') {
    // Pietra Scambio (richiesta esplicita di Luca, 5 ott 2026): sostituisce
    // il bisogno di un vero scambio per le evoluzioni tipo Gengar/Alakazam/
    // Machamp. Per quelle che richiedono anche un oggetto tenuto durante lo
    // scambio (Steelix/Scizor/Kingdra/Porygon2…) il Pokémon deve già TENERE
    // quell'oggetto (pkm.oggetto, equipaggiato da Zaino → Oggetti, categoria
    // 'held') prima che la pietra funzioni — niente scorciatoie: va tenuto
    // prima, poi si usa la pietra, esattamente come chiesto.
    const evo = trovaEvoluzioneScambio(pkm.id, pkm.oggetto);
    if (!evo) {
      mostraToast(`${pkm.nome} non ha un'evoluzione per scambio.`);
      return;
    }
    if (evo.valore && pkm.oggetto !== evo.valore) {
      const richiesto = OGGETTI[evo.valore] ? OGGETTI[evo.valore].nome : evo.valore;
      mostraToast(`${pkm.nome} deve prima TENERE ${richiesto} (Zaino → Oggetti) prima di usare la Pietra Scambio.`);
      return;
    }
    stato.zaino[chiave] -= 1;
    if ((stato.zaino[chiave] || 0) <= 0) delete stato.zaino[chiave];
    chiudiMenu();
    await avviaEvoluzione(pkm, evo.idEvo);
    return;
  } else if (oggetto.categoria === 'mt') {
    // Bug segnalato da Luca (2 dic 2026, "alcuni pokemon non imparano un
    // cazzo di mt"): controllato dati/mt_compatibilita.js (dati REALI
    // generati da Essentials FRLG/PBS) — la copertura è corretta per le 54
    // MT vere (ogni mossa risulta compatibile con decine/centinaia di
    // specie). Le uniche due rotte per DAVVERO sono MT01 (Foglielama/
    // razor-leaf) e MT02 (Psiconda/psybeam): quelle due mosse non sono mai
    // state MT vere nella fonte PBS usata, quindi non compaiono in NESSUNA
    // specie — nessun Pokémon potrebbe mai impararle, anche se te le regala
    // una palestra. Erano fra le MT "storiche" di questo progetto (prima
    // ancora del sistema di compatibilità reale), pensate come premi
    // gratuiti: le si esenta dal controllo così restano sempre insegnabili.
    const MT_SEMPRE_INSEGNABILI = ['razor-leaf', 'psybeam'];
    // Compatibilità: non tutti i Pokémon imparano tutte le mosse tramite MT
    // (vedi dati/mt_compatibilita.js, generato da Essentials FRLG/PBS). Se il
    // dato di compatibilità manca per qualche motivo (file non caricato), si
    // lascia passare per non rompere il flusso — meglio permissivo che bloccato.
    if (typeof MT_COMPATIBILITA !== 'undefined' && !MT_SEMPRE_INSEGNABILI.includes(oggetto.mossa)) {
      const compatibili = MT_COMPATIBILITA[pkm.id];
      if (compatibili && !compatibili.includes(oggetto.mossa)) {
        mostraToast(`${pkm.nome} non può imparare questa mossa.`);
        return;
      }
    }
    let dettagli;
    try {
      dettagli = await PokeAPI.getMossa(oggetto.mossa);
    } catch (e) {
      mostraToast('Errore di connessione: riprova più tardi.');
      return;
    }
    if (pkm.mosse.some(m => m.nome === dettagli.nome)) {
      mostraToast(`${pkm.nome} conosce già ${dettagli.nomeIt}!`);
      return;
    }
    if (pkm.mosse.length < 4) {
      pkm.mosse.push({ ...dettagli, pp: dettagli.ppMax });
      stato.zaino[chiave] -= 1;
      if ((stato.zaino[chiave] || 0) <= 0) delete stato.zaino[chiave];
      mostraToast(`💿 ${pkm.nome} ha imparato ${dettagli.nomeIt}!`);
    } else {
      // Le mosse "protette" (insegnate con una MN) non si possono scegliere
      // per essere dimenticate qui — solo l'Elimina Mosse può farlo.
      const scegliibili = pkm.mosse.map((m, i) => ({ m, i })).filter(x => !x.m.protetta);
      if (scegliibili.length === 0) {
        mostraToast(`${pkm.nome} conosce solo mosse protette (insegnate con una MN): serve l'Elimina Mosse.`);
        return;
      }
      const scelta = await scegliMossaDaDimenticare(pkm, dettagli, scegliibili.map(x => x.m));
      if (scelta < 0) { renderScegliBersaglio(chiave); return; }   // annullato, l'MT non si consuma
      const idxReale = scegliibili[scelta].i;
      pkm.mosse[idxReale] = { ...dettagli, pp: dettagli.ppMax };
      stato.zaino[chiave] -= 1;
      if ((stato.zaino[chiave] || 0) <= 0) delete stato.zaino[chiave];
      mostraToast(`💿 ${pkm.nome} ha dimenticato una mossa e ha imparato ${dettagli.nomeIt}!`);
    }
  } else if (oggetto.categoria === 'mn') {
    // MN (richiesta esplicita di Luca, 5 ott 2026): come una MT ma non si
    // consuma mai, e la mossa insegnata è "protetta" (vedi sopra).
    let dettagli;
    try {
      dettagli = await PokeAPI.getMossa(oggetto.mossa);
    } catch (e) {
      mostraToast('Errore di connessione: riprova più tardi.');
      return;
    }
    if (pkm.mosse.some(m => m.nome === dettagli.nome)) {
      mostraToast(`${pkm.nome} conosce già ${dettagli.nomeIt}!`);
      return;
    }
    if (pkm.mosse.length < 4) {
      pkm.mosse.push({ ...dettagli, pp: dettagli.ppMax, protetta: true });
      mostraToast(`💿 ${pkm.nome} ha imparato ${dettagli.nomeIt}!`);
    } else {
      const scegliibili = pkm.mosse.map((m, i) => ({ m, i })).filter(x => !x.m.protetta);
      if (scegliibili.length === 0) {
        mostraToast(`${pkm.nome} conosce solo mosse protette: serve l'Elimina Mosse prima.`);
        return;
      }
      const scelta = await scegliMossaDaDimenticare(pkm, dettagli, scegliibili.map(x => x.m));
      if (scelta < 0) { renderScegliBersaglio(chiave); return; }
      const idxReale = scegliibili[scelta].i;
      pkm.mosse[idxReale] = { ...dettagli, pp: dettagli.ppMax, protetta: true };
      mostraToast(`💿 ${pkm.nome} ha dimenticato una mossa e ha imparato ${dettagli.nomeIt}!`);
    }
  } else if (oggetto.categoria === 'held') {
    if (pkm.oggetto === chiave) {
      mostraToast(`${pkm.nome} sta già tenendo ${oggetto.nome}.`);
      return;
    }
    stato.zaino[chiave] -= 1;
    if ((stato.zaino[chiave] || 0) <= 0) delete stato.zaino[chiave];
    if (pkm.oggetto) {
      // Il vecchio oggetto torna nello zaino: un Pokémon ne tiene solo uno
      stato.zaino[pkm.oggetto] = (stato.zaino[pkm.oggetto] || 0) + 1;
      mostraToast(`${pkm.nome} lascia ${OGGETTI[pkm.oggetto].nome} e prende ${oggetto.icona} ${oggetto.nome}.`);
    } else {
      mostraToast(`${oggetto.icona} ${pkm.nome} ora tiene ${oggetto.nome}.`);
    }
    pkm.oggetto = chiave;
  }

  salvaPartita();
  aggiornaHUD();
  renderScegliBersaglio(chiave);
}

// ── Sezione BOX — 24 box da 30 slot (griglia 6×5) ───────────
// Interazione stile Essentials: tocca uno slot pieno senza nulla "in mano"
// per prenderlo; tocca uno slot (pieno o vuoto) mentre tieni qualcosa in
// mano per posarlo/scambiarlo. La striscia "⚡ Squadra" in basso permette
// di scambiare direttamente col box senza passare dalla scheda Squadra.

let boxIndiceAttivo = 0;
let boxMano = null; // { origine: {tipo:'squadra'} | {tipo:'box',box,slot}, pkm }

// I 24 numeri degli sfondi box_N.png usati (uno per pagina): 3 al posto di
// 16 (richiesta esplicita, il 16 non piaceva), poi 17..39 come da Essentials.
const NUMERI_SFONDO_BOX = [3, ...Array.from({ length: 23 }, (_, i) => 17 + i)];

function renderBox(contenuto) {
  contenuto.innerHTML = '';

  const header = document.createElement('div');
  header.className = 'box-header';
  header.innerHTML =
    `<button id="box-prev">◀</button>` +
    `<b>Box ${boxIndiceAttivo + 1}/24</b>` +
    `<button id="box-next">▶</button>`;
  contenuto.appendChild(header);
  header.querySelector('#box-prev').addEventListener('click', () => {
    boxIndiceAttivo = (boxIndiceAttivo + 23) % 24;
    mostraSezioneMenu('box');
  });
  header.querySelector('#box-next').addEventListener('click', () => {
    boxIndiceAttivo = (boxIndiceAttivo + 1) % 24;
    mostraSezioneMenu('box');
  });

  const griglia = document.createElement('div');
  griglia.className = 'box-griglia';
  // Sfondo del box (24 disponibili, box_16..box_39.png, uno per pagina).
  griglia.style.backgroundImage = `url('sprites/ui_storage/box_${NUMERI_SFONDO_BOX[boxIndiceAttivo]}.png')`;
  stato.boxes[boxIndiceAttivo].forEach((pkm, slot) => {
    griglia.appendChild(creaCellaBox(pkm, { tipo: 'box', box: boxIndiceAttivo, slot }, false));
  });
  contenuto.appendChild(griglia);

  const nota = document.createElement('p');
  nota.className = 'menu-nota';
  nota.textContent = boxMano
    ? `✋ Stai tenendo ${boxMano.pkm.nome}. Tocca uno slot (anche in squadra, qui sotto) per posarlo o scambiarlo.`
    : 'Tocca uno Pokémon per prenderlo (ℹ️ per il riepilogo), uno slot vuoto per depositare.';
  contenuto.appendChild(nota);

  const dock = document.createElement('div');
  dock.className = 'box-dock-squadra';
  dock.innerHTML = `<div class="box-dock-titolo">⚡ Squadra</div>`;
  const fileSquadra = document.createElement('div');
  fileSquadra.className = 'box-dock-file';
  for (let i = 0; i < 6; i++) {
    fileSquadra.appendChild(creaCellaBox(stato.squadra[i] || null, { tipo: 'squadra', idx: i }, true));
  }
  dock.appendChild(fileSquadra);
  contenuto.appendChild(dock);
}

// Legge/scrive uno slot dato il suo riferimento { tipo, box, slot } o { tipo, idx }
function leggiSlotBox(ref) {
  return ref.tipo === 'box' ? stato.boxes[ref.box][ref.slot] : (stato.squadra[ref.idx] || null);
}

function creaCellaBox(pkm, ref, isDock) {
  const cella = document.createElement('div');
  cella.className = 'box-cella' + (isDock ? ' box-cella-dock' : '') + (pkm ? '' : ' vuota');

  if (pkm) {
    const chiaveIcona = chiaveIconaPokemon(pkm.nome);
    cella.title = `${pkm.nome} · Lv.${pkm.livello}`;
    cella.innerHTML =
      `<div class="box-icona" style="background-image:url('sprites/pokemon_icons/${chiaveIcona}.png')"></div>` +
      `<div class="box-cella-lv">${pkm.livello}</div>` +
      `<button class="box-cella-info" title="Riepilogo">ℹ️</button>`;
    cella.querySelector('.box-cella-info').addEventListener('click', (e) => {
      e.stopPropagation();
      renderDettagli(ref);
    });
  }

  cella.addEventListener('click', () => onClickCellaBox(ref));
  return cella;
}

function onClickCellaBox(ref) {
  const pkmQui = leggiSlotBox(ref);

  if (!boxMano) {
    // Niente in mano: prendo il Pokémon di questo slot (se c'è).
    if (!pkmQui) return;
    if (ref.tipo === 'squadra' && stato.squadra.length <= 1) {
      mostraToast('Non puoi lasciare la squadra senza nemmeno un Pokémon!');
      return;
    }
    if (ref.tipo === 'box') {
      stato.boxes[ref.box][ref.slot] = null;
    } else {
      stato.squadra.splice(ref.idx, 1);
    }
    // Non salvo qui apposta: finché il Pokémon è "in mano" (variabile
    // temporanea, non nello stato salvato) un ricaricamento della pagina
    // deve ritrovarlo al suo posto originale, non perderlo.
    boxMano = { origine: ref, pkm: pkmQui };
    mostraSezioneMenu('box');
    return;
  }

  // Ho qualcosa in mano: lo poso qui (scambio se lo slot è pieno).
  if (ref.tipo === 'box') {
    stato.boxes[ref.box][ref.slot] = boxMano.pkm;
  } else if (pkmQui) {
    stato.squadra[ref.idx] = boxMano.pkm; // scambio diretto, la squadra resta della stessa lunghezza
  } else if (stato.squadra.length < 6) {
    stato.squadra.push(boxMano.pkm); // slot vuoto in fondo alla squadra: aggiunta
  } else {
    mostraToast('La squadra è già al completo.');
    return;
  }
  const preso = boxMano.pkm;
  boxMano = pkmQui ? { origine: ref, pkm: pkmQui } : null;
  salvaPartita();
  mostraToast(boxMano ? `🔄 Scambiati ${preso.nome} e ${pkmQui.nome}.` : `📦 ${preso.nome} sistemato.`);
  mostraSezioneMenu('box');
}

// ── Sezione SALVA ────────────────────────────────────────────

// Testo di stato del Team GdF per la schermata Salva
function legaStatoTesto() {
  if (stato.flags.legaCompletata) return `<div>🏆 Lega: <b>Completata ✔</b> — Sei il Campione!</div>`;
  const g = stato.gauntletLega;
  if (g && g.passo > 0) return `<div>🏆 Lega: <b>In corso</b> — ${g.passo}/4 Superquattro battuti</div>`;
  if (stato.mn.vittoria) return `<div>🏆 Lega: <b>Via Vittoria aperta</b> — pronti per la sfida finale</div>`;
  return `<div>🏆 Lega: <b>Bloccata</b> — servono 8 Medaglie</div>`;
}

function gdFStatoTesto() {
  const f = stato.flags || {};
  if (f.gdFSconfitto)  return `<div>🔷 Team GdF: <b>Sconfitto ✔</b> — Sfere recuperate</div>`;
  if (f.sfereRubate)   return `<div>🔷 Team GdF: <b>Indagine in corso</b> — Sfere rubate a Nemi!</div>`;
  if (f.museoVisitato) return `<div>🔷 Team GdF: <b>Pista attiva</b></div>`;
  return `<div>🔷 Team GdF: <b>Non ancora incontrato</b></div>`;
}

// (NOMI_LEGGENDARI è definito sopra, in leggendariStatoTesto)

const NOMI_LEGGENDARI = {
  144: 'Articuno', 145: 'Zapdos',   146: 'Moltres',
  150: 'Mewtwo',   151: 'Mew',
  245: 'Suicune',  249: 'Lugia',    250: 'Ho-Oh',
  251: 'Celebi',
  377: 'Regirock', 378: 'Regice',   379: 'Registeel',
  386: 'Deoxys',
};

function leggendariStatoTesto() {
  const catturati = Array.isArray(stato.legCatturati) ? stato.legCatturati : [];
  const scomparsi = Array.isArray(stato.legScomparsi)  ? stato.legScomparsi  : [];
  const respawn   = (stato.legRespawn && typeof stato.legRespawn === 'object') ? stato.legRespawn : {};
  const totale = Object.keys(NOMI_LEGGENDARI).length;
  const trovati = catturati.filter(id => NOMI_LEGGENDARI[id]).length;

  let html = `<div>✨ Leggendari: <b>${trovati}/${totale}</b>`;
  if (trovati > 0) {
    html += ` — ${catturati.filter(id => NOMI_LEGGENDARI[id]).map(id => NOMI_LEGGENDARI[id]).join(', ')}`;
  }
  html += '</div>';

  for (const [idStr, info] of Object.entries(respawn)) {
    const nome = NOMI_LEGGENDARI[idStr] || `#${idStr}`;
    const gg = info.giornoRespawn - stato.tempo.giorno;
    if (gg > 0) html += `<div>⏳ ${nome}: respawn tra <b>${gg}</b> giorn${gg === 1 ? 'o' : 'i'} (tentativo ${info.tentativi}/3)</div>`;
  }
  for (const id of scomparsi) {
    if (NOMI_LEGGENDARI[id]) html += `<div>☠️ ${NOMI_LEGGENDARI[id]}: <b>scomparso</b></div>`;
  }
  return html;
}

// ── Sezione RECAP (Trainer Card) ────────────────────────────
// Statistiche/riepilogo del giocatore — prima faceva parte della scheda
// Salva, spostate qui perché ora Salva contiene solo azioni (esporta/
// importa/nuova partita).
function renderRecap(contenuto) {
  contenuto.innerHTML =
    `<div class="salva-info">` +
      `<div>👣 Passi: <b>${stato.passi}</b></div>` +
      `<div>📅 Giorno: <b>${stato.tempo.giorno}</b> · 🕐 Ora: <b>${formatOrario(stato.tempo.minuti)}</b></div>` +
      `<div>💰 Pokéyen: <b>₽ ${(stato.soldi || 0).toLocaleString('it-IT')}</b></div>` +
      `<div>⚡ Squadra: <b>${stato.squadra.length}</b> · 📦 Box: <b>${contaBox()}</b></div>` +
      `<div>🏅 Medaglie: <b>${stato.medaglie.length}/8</b> · Level cap: <b>${stato.levelCap}</b></div>` +
      `<div>📀 MN: <b>${mnPosseduteTesto()}</b></div>` +
      `<div>⚔️ Allenatori battuti: <b>${(stato.allenatoriBattuti || []).length}/${ALLENATORI.length}</b></div>` +
      gdFStatoTesto() +
      leggendariStatoTesto() +
      legaStatoTesto() +
    `</div>`;
}

// ── Sezione SALVA (solo azioni: esporta/importa/nuova partita/test) ──
function renderSalva(contenuto) {
  contenuto.innerHTML =
    `<div class="salva-info">` +
      `<small>Il salvataggio è manuale: premi "Salva partita" per registrare i progressi. Se non salvi e ricarichi la pagina, riparti dall'ultimo salvataggio.</small>` +
    `</div>` +
    `<div class="dettagli-bottoni colonna">` +
      `<button id="btn-salva-ora" style="background:#2ecc71;color:#0a2a12;font-weight:bold;">💾 Salva partita</button>` +
      (MODALITA_TEST
        ? `<button id="btn-test-squadra" style="background:#7b2fff;color:#fff;">🧪 Setup squadra TEST (Lv.100 + Regi-kit)</button>` +
          `<label style="display:flex;align-items:center;gap:6px;color:#fff;padding:6px 0;">` +
            `<input type="checkbox" id="chk-no-trainer-sfide" ${stato.flags && stato.flags.testNoTrainerChallenge ? 'checked' : ''}>` +
            `🚫 Allenatori non mi sfidano a vista (test)` +
          `</label>` +
          `<button id="btn-reset-cutscene" style="background:#2f7bff;color:#fff;">🔄 Reset cutscene (test)</button>`
        : '') +
      `<button id="btn-esporta">📤 Esporta salvataggio (file JSON)</button>` +
      `<button id="btn-importa">📥 Importa salvataggio da file</button>` +
      `<button id="btn-nuova-partita" class="pericolo">🗑 Nuova partita (cancella tutto)</button>` +
    `</div>`;

  document.getElementById('btn-salva-ora').addEventListener('click', async () => {
    const ok = await salvaPartitaOra();
    mostraToast(ok ? '💾 Partita salvata!' : '⚠️ Errore nel salvataggio.');
  });

  if (MODALITA_TEST) {
    document.getElementById('btn-test-squadra').addEventListener('click', inizializzaSquadraTest);
    document.getElementById('chk-no-trainer-sfide').addEventListener('change', (e) => {
      if (!stato.flags) stato.flags = {};
      stato.flags.testNoTrainerChallenge = e.target.checked;
      salvaPartita();
    });
    document.getElementById('btn-reset-cutscene').addEventListener('click', () => {
      const sicuro = confirm('Resettare tutte le cutscene già viste? (solo test: potrai ritriggerarle tutte)');
      if (!sicuro) return;
      stato.cutsceneViste = [];
      // Uniche "viste" fuori da cutsceneViste (vedi js/map.js): gate della scena
      // Latios/Latias in due parti (npc fermo + fuga verso roaming).
      if (stato.flags) {
        delete stato.flags.latiosLatiasCutscene1Vista;
        delete stato.flags.latiosLatiasRoaming;
      }
      salvaPartita();
      alert('Cutscene resettate.');
    });
  }
  document.getElementById('btn-esporta').addEventListener('click', esportaSalvataggio);
  document.getElementById('btn-importa').addEventListener('click', () => {
    // Sess. 1 ott 2026 (bug segnalato da Luca: "importa salvataggio" non
    // caricava): l'input veniva creato e cliccato SENZA mai essere
    // aggiunto al DOM — su molti browser mobile un <input type=file>
    // "staccato" non apre il selettore file in modo affidabile, e anche
    // quando lo apre il "change" può non scattare mai. Ora resta nel DOM
    // (nascosto) e viene riusato, come qualunque altro input reale.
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
        input.value = ''; // permette di reimportare lo STESSO file una seconda volta
      });
    }
    input.click();
  });
  document.getElementById('btn-nuova-partita').addEventListener('click', () => {
    const sicuro = confirm('Vuoi davvero cancellare la partita e ricominciare da zero?\n(Il consiglio è di esportare prima un salvataggio!)');
    if (sicuro) {
      localStorage.removeItem(CHIAVE_SALVATAGGIO);
      location.reload();
    }
  });
}

// F11/TEST — Setup squadra potenziata per testare i leggendari
// 6 Pokémon ~BST 540 al Lv.100 in squadra; Regi-utility nel Box
async function inizializzaSquadraTest() {
  mostraToast('🧪 Preparazione squadra test… attendi.', 3000);
  GameMap.bloccaMovimento();

  // 6 Pokémon forti (~BST 535-560, tutti ID ≤ 386). Arcanine primo apposta:
  // è il primo non-KO della squadra, quindi scende in campo per primo in
  // battaglia senza dover cambiare Pokémon per provare Flamethrower.
  const idSquadra = [59, 130, 131, 143, 242, 149];
  // Arcanine(555), Gyarados(BST540), Lapras(535), Snorlax(540), Blissey(540), Dragonite(600)

  // Pokémon "chiave Regi" nel Box: 3×Terra + 3×Volante + 3×Buio
  const idBox = [50, 74, 27, 16, 21, 41, 198, 228, 215];
  // Terra: Diglett, Geodude, Sandshrew
  // Volante: Pidgey, Spearow, Zubat
  // Buio: Murkrow, Houndour, Sneasel

  // Assegna fino a 4 mosse DIVERSE (non più 4 copie della stessa) a uno
  // slot — richiesta esplicita di Luca, 19 ott 2026, per testare in un
  // colpo tutti i gruppi Metodo 1 fatti finora senza dover rimescolare la
  // squadra ogni volta. Ogni mossa è indipendente: se una fallisce (rete)
  // le altre restano, non si perde tutto il set come succedeva prima.
  async function _impostaMosseTest(pkm, slugs) {
    const mosse = [];
    for (const slug of slugs) {
      try {
        const m = await PokeAPI.getMossa(slug);
        mosse.push({ ...m, pp: m.ppMax });
      } catch (e) {
        console.warn(`[Squadra test] Mossa "${slug}" non insegnata a ${pkm.nome} (errore di rete):`, e.message);
      }
    }
    if (mosse.length > 0) pkm.mosse = mosse;
  }

  stato.squadra = [];
  // Assegnazione per Pokémon → 4 mosse di test, una per gruppo "Metodo 1"
  // diverso, così ogni Pokémon in squadra copre più animazioni da solo:
  const MOSSE_TEST_PER_ID = {
    59:  ['flamethrower', 'fire-blast', 'fire-spin', 'eruption'],  // Arcanine: 4 varianti Fuoco (Metodo 1, 19 ott)
    130: ['hydro-pump', 'octazooka', 'swords-dance', 'dragon-dance'], // Gyarados: Acqua(Ottocannone), Potenziamento(Danza Spada+Drago)
    131: ['mud-shot', 'supersonic', 'calm-mind', 'rock-slide'],      // Lapras: Fanghiglia, Suono(Ipnoshock), Potenziamento(Calma Mente), Roccia(Frana)
    143: ['signal-beam', 'sing', 'rest', 'moonlight'],            // Snorlax: Raggio Segnale, Suono(Ninnananna), Cura(Riposo+Chiaro di Luna)
    242: ['psychic', 'sleep-powder', 'dynamic-punch', 'water-pulse'], // Blissey: Psico(distorsione), Polvere Sonno, Pugno vero, Acqua(Idropulsar)
    149: ['thunderbolt', 'light-screen', 'reflect', 'barrier'],    // Dragonite: Fulmine, Scudo(i 3 muri colorati)
  };
  for (const id of idSquadra) {
    const pkm = await Battle.creaIstanza(id, 100);
    if (pkm) {
      pkm.hpAttuale = pkm.hpMax; // HP pieni
      const slugs = MOSSE_TEST_PER_ID[id];
      if (slugs) await _impostaMosseTest(pkm, slugs);
      stato.squadra.push(pkm);
    }
  }

  // Non svuotare il box: aggiungi solo se non ci sono già
  const idGiaInBox = tuttiIBoxFlat().map(p => p.id);
  for (const id of idBox) {
    if (!idGiaInBox.includes(id)) {
      const pkm = await Battle.creaIstanza(id, 10);
      if (pkm) depositaInBox(pkm);
    }
  }

  // Attiva il roaming di Suicune (già "visto" al lago)
  stato.flags.suicuneVisto   = true;
  stato.flags.suicuneRoaming = true;

  // Tutti gli oggetti chiave per testare Lugia, Ho-Oh, Deoxys
  if (!stato.inventario) stato.inventario = { chiave: {} };
  stato.inventario.chiave['braciere-nemi']    = true;
  stato.inventario.chiave['piuma-sacra']      = true;
  stato.inventario.chiave['divisa-astronauta'] = true;
  // La Lega dev'essere completata per i trigger post-Lega
  stato.flags.legaCompletata = true;
  stato.flags.lingue_antiche = true;
  // Sblocca la catena Bunkerino e Mew (test)
  stato.flags.bunkerinoDebellato     = true;
  stato.flags.cotralAricciaDebellata = true;
  stato.flags.mewtwoSconfitto        = true;
  // Sblocca tutto: Surf, Taglio, Volo, Funivia, Forza, Spaccaroccia, Cascata,
  // Sub, Via Vittoria — tutti i permessi d'uso delle MN, per non bloccarsi
  // durante i test sui dungeon.
  stato.mn.surf         = true;
  stato.mn.taglio       = true;
  stato.mn.volo         = true;
  stato.mn.funivia      = true;
  stato.mn.forza        = true;
  stato.mn.spaccaroccia = true;
  stato.mn.cascata      = true;
  stato.mn.sub          = true;
  stato.mn.vittoria     = true;
  // Bug segnalato da Luca (18 ott 2026): questo shortcut di test dava solo
  // il PERMESSO d'uso sul campo, mai l'oggetto nello zaino — quindi "Insegna"
  // non trovava mai Surf/Volo/ecc. da insegnare. Vedi _concediOggettoMN sopra.
  ['taglio', 'surf', 'volo', 'forza', 'cascata', 'spaccaroccia', 'sub'].forEach(_concediOggettoMN);
  // Level cap max
  stato.levelCap = 82;

  salvaPartita();
  GameMap.sbloccaMovimento();
  aggiornaHUD();
  // Prova inequivocabile che il fix è attivo: mostra le mosse vere di
  // Arcanine appena create, senza dover aprire altri menu per controllare.
  const arcanineTest = stato.squadra.find(p => p.id === 59);
  const gyaradosTest = stato.squadra.find(p => p.id === 130);
  const mosseArcanine = arcanineTest ? arcanineTest.mosse.map(m => m.nomeIt || m.nome).join(', ') : 'non trovato!';
  const mosseGyarados = gyaradosTest ? gyaradosTest.mosse.map(m => m.nomeIt || m.nome).join(', ') : 'non trovato!';
  mostraToast(
    '🧪 Squadra TEST pronta! Lv.100, tutte le MN, Braciere+Piuma. ' +
    'Pratoni del Vivaro → Lugia · Ponte Ariccia alba+sagra → Ho-Oh! ' +
    `Mosse Arcanine: ${mosseArcanine} · Mosse Gyarados: ${mosseGyarados}`,
    12000
  );
  mostraSezioneMenu('squadra');
}

function esportaSalvataggio() {
  const blob = new Blob([JSON.stringify(stato, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const oggi = new Date().toISOString().slice(0, 10);
  a.download = `pokemon-castelli-${oggi}.json`;
  a.click();
  URL.revokeObjectURL(url);
  mostraToast('📤 Salvataggio esportato! Controlla la cartella Download.');
}

function importaSalvataggio(file) {
  mostraToast('📥 Importazione in corso…', 1500);
  const lettore = new FileReader();
  // Sess. 1 ott 2026: prima non c'era NESSUN gestore per onerror/onabort —
  // se la lettura del file falliva (rara ma possibile su mobile), non
  // succedeva letteralmente nulla, nessun messaggio, nessun indizio.
  lettore.onerror = () => {
    console.error('[importaSalvataggio] FileReader error:', lettore.error);
    mostraToast('⚠️ Impossibile leggere il file (errore di lettura).');
  };
  lettore.onabort = () => mostraToast('⚠️ Lettura del file interrotta.');
  lettore.onload = async () => {
    try {
      const dati = JSON.parse(lettore.result);
      if (!dati || typeof dati !== 'object' || !dati.posizione || !Array.isArray(dati.squadra)) {
        console.warn('[importaSalvataggio] Validazione fallita, dati:', dati);
        mostraToast('⚠️ File non valido: non sembra un salvataggio di questo gioco.');
        return;
      }
      // Il file esportato resta JSON in chiaro (comodo da leggere/backuppare),
      // ma una volta importato torna a essere cifrato come ogni salvataggio.
      const cifrato = await _criptaSalvataggio(JSON.stringify(dati));
      localStorage.setItem(CHIAVE_SALVATAGGIO, cifrato);
      // Verifica di rilettura PRIMA di ricaricare: se per qualunque motivo
      // la scrittura in localStorage non ha "preso" (quota piena, modalità
      // privata con storage limitato…), l'utente lo sa SUBITO invece di
      // vedere un reload che silenziosamente riparte da una partita vuota.
      if (localStorage.getItem(CHIAVE_SALVATAGGIO) !== cifrato) {
        mostraToast('⚠️ Il salvataggio non è stato scritto (spazio esaurito o modalità privata?).');
        return;
      }
      console.log('[importaSalvataggio] Scritto in localStorage, ricarico…');
      location.reload();
    } catch (e) {
      console.error('[importaSalvataggio] Errore:', e);
      mostraToast('⚠️ File non leggibile: deve essere un JSON esportato dal gioco.');
    }
  };
  lettore.readAsText(file);
}

// ── MN: una zona è ancora bloccata? (F9/F11) ─────────────────
// Una zona "locked" si apre quando il giocatore possiede la MN/chiave giusta.
const MN_PER_NOME = { 'Taglio': 'taglio', 'Surf': 'surf', 'Volo': 'volo', 'Funivia': 'funivia', 'Vittoria': 'vittoria' };

function zonaBloccata(zona) {
  if (!zona || !zona.locked) return false;
  const chiave = MN_PER_NOME[zona.mnRichiesta];
  return !(chiave && stato.mn && stato.mn[chiave]);
}

// Segna come "visitato" il comune se sei vicino al suo Centro Pokémon
// (serve alla MN Volo per sapere dove puoi volare). (F9)
function segnaCittaVisitata() {
  const aggiungi = (nome) => {
    if (nome && !stato.cittaVisitate.includes(nome)) stato.cittaVisitate.push(nome);
  };
  if (GameMap.distanzaMetri(stato.posizione, CITTA_PARTENZA) <= 300) {
    aggiungi('Borgata Tuscolana');
  }
  for (const c of CENTRI_POKEMON) {
    if (GameMap.distanzaMetri(stato.posizione, c) <= 300) aggiungi(c.comune);
  }
}

// ── Trigger incontro → battaglia ─────────────────────────────

function triggeraIncontro(zona) {
  if (stato.incontroAttivo) return;
  if (!stato.squadra.some(p => p.hpAttuale > 0)) return;

  const estratto = World.estraiIncontro(zona);
  if (!estratto) return;

  stato.incontroAttivo = true;
  GameMap.bloccaMovimento();

  console.log(`[Incontro] Pokémon #${estratto.idPokemon} Lv.${estratto.livello} in "${zona.nome}"`);

  Battle.avvia({
    idPokemon: estratto.idPokemon,
    livello:   estratto.livello,
    zona:      zona,
    stato:     stato,
    onFine:    terminaIncontro
  });
}

function terminaIncontro(esito) {
  stato.incontroAttivo = false;
  GameMap.sbloccaMovimento();
  if (typeof GameMap.aggiornaFollowerSpecie === 'function') GameMap.aggiornaFollowerSpecie();
  aggiornaHUD();
  salvaPartita();
  console.log(`[Incontro] Battaglia terminata: ${esito}`);
}

// ── Callback per ogni passo ──────────────────────────────────

// veroPasso=false: "passo 0" (richiesta esplicita di Luca, 10 ott 2026 —
// girarsi sul posto senza spostarsi DEVE far avanzare il tempo, ma NON deve
// contare come un passo vero per veleno/meteo/incontri selvatici/repellente/
// uova — altrimenti bastava mashare contro un muro per far scattare tutto
// quello, assurdo). Qui si fa solo la parte "tempo", il resto si salta.
function alPasso(nuovaPosizione, veroPasso = true) {
  stato.posizione = nuovaPosizione;
  if (!veroPasso) {
    avanzaTempo();
    controllaEventiTempo();
    GameMap.aggiornaVeloTempo();
    return;
  }
  stato.passi += 1;
  stato.passiDaCheck += 1;

  // Veleno fuori dalla lotta (richiesta esplicita di Luca): 1 HP di danno
  // ogni 5 passi — solo fuori da una battaglia (lì ci pensa battle.js).
  // Non manda mai KO: arrivato a 1 PS il Pokémon resiste e GUARISCE
  // (richiesta di Luca, 1 gen 2027; prima poteva stendere tutta la squadra).
  if (stato.passi % 5 === 0 && !stato.incontroAttivo) {
    let colpito = false;
    const guariti = [];
    (stato.squadra || []).forEach(p => {
      if (!(p.hpAttuale > 0 && p.condizione && p.condizione.tipo === 'poison')) return;
      p.hpAttuale = Math.max(1, p.hpAttuale - 1);
      colpito = true;
      if (p.hpAttuale === 1) { p.condizione = null; guariti.push(p.nome); }
    });
    if (guariti.length) mostraToast(`💜 ${guariti.join(' e ')} ${guariti.length > 1 ? 'hanno' : 'ha'} resistito al veleno: ora ${guariti.length > 1 ? 'stanno' : 'sta'} bene!`, 2600);
    else if (colpito) mostraToast('☠️ Il veleno ha ferito un tuo Pokémon...', 1600);
  }

  // Spiegazione automatica della difficoltà (richiesta esplicita di Luca):
  // scatta UNA VOLTA SOLA da sé, al primo passo dopo aver scelto lo starter
  // nel laboratorio — da lì in poi si ripete solo se riparli col Professore
  // (vedi spiegaDifficoltaOak/interagisciLaboratorio).
  if (stato.duoRivali && !stato.flags.difficoltaScelta && !stato.flags.difficoltaSpiegataAuto &&
      !dialogoInCorso && !stato.incontroAttivo) {
    stato.flags.difficoltaSpiegataAuto = true;
    spiegaDifficoltaOak();
  }

  // F9.1: avanza il tempo di gioco (indipendente dal booster)
  avanzaTempo();
  controllaEventiTempo();
  GameMap.aggiornaVeloTempo();
  GameMap.aggiornaSegreti();   // alle 21 e alle 6 cambiano gli incontri notturni (js/segreti.js)
  if (stato.passi % 5 === 0) { Traguardi.controlla(); Traguardi.avvisa(); }
  aggiornaMeteo();

  // F9.2: consuma i passi del repellente, se attivo
  if (stato.repellentePassi > 0) {
    stato.repellentePassi -= 1;
    if (stato.repellentePassi === 0) {
      mostraToast('🚷 Il repellente ha esaurito il suo effetto.');
    }
  }

  // F9: aggiorna i comuni visitati (per la MN Volo)
  segnaCittaVisitata();

  // F9.3: Pensione Pokémon — passi insieme verso l'uovo + schiusa dell'uovo in squadra
  aggiornaPensione();
  aggiornaUova();

  // F11: cancella il cooldown leggendario se il giocatore ha cambiato zona
  if (stato.legCooldown) {
    const zonaOra = World.trovaZona(nuovaPosizione.lat, nuovaPosizione.lon);
    const zonaId = zonaOra ? zonaOra.id : null;
    if (zonaId !== stato.legCooldown.zonaId) stato.legCooldown = null;
  }

  aggiornaHUD();
  salvaPartita();

  // ── MOTORE MAPPA = TILED ──────────────────────────────────────
  // Da qui in giù c'è il VECCHIO sistema a coordinate lat/lon (mappa OSM):
  // incontri per zona, allenatori a distanza, raccolta automatica oggetti,
  // leggendari/eventi geografici. Sulle mappe Tiled comanda map.js, quindi
  // lo disattiviamo per non avere due motori che si pestano i piedi.
  if (MAPPA_TILED) return;

  // F9: gli allenatori vicini (≤80 m) ti sfidano da soli, come nei giochi classici
  controllaAllenatoriVicini();

  // F12b: raccoglie automaticamente gli oggetti mappa entro 40 m
  raccogliOggettiVicini();

  if (stato.incontroAttivo) return;

  // F11 — SUICUNE: prima volta al Lago di Nemi → solo scena cinematica, poi roaming
  if (!dialogoInCorso && !stato.flags.suicuneVisto && !legCatturato(245)) {
    const zonaSuicune = World.trovaZona(nuovaPosizione.lat, nuovaPosizione.lon);
    if (zonaSuicune && zonaSuicune.id === 'lago-nemi' && !zonaBloccata(zonaSuicune)) {
      stato.flags.suicuneVisto  = true;
      stato.flags.suicuneRoaming = true;
      salvaPartita();
      triggeraSuicuneScena();
      return;
    }
  }

  if (stato.passiDaCheck >= PASSI_PER_CHECK) {
    stato.passiDaCheck = 0;

    const zona = World.trovaZona(nuovaPosizione.lat, nuovaPosizione.lon);

    if (zonaBloccata(zona)) {
      if (stato.ultimaZonaLocked !== zona.id) {
        stato.ultimaZonaLocked = zona.id;
        mostraToast(`🔒 Questa zona richiede MN ${zona.mnRichiesta}!`);
      }
      return;
    }

    stato.ultimaZonaLocked = null;

    // F12 — MOLTRES: in Via Vittoria, trigger al primo check (come Articuno)
    if (!dialogoInCorso && zona && zona.id === 'via-vittoria' && !legCatturato(146) && !legScomparso(146)) {
      if (!legCooldownAttivo(146, 'via-vittoria')) {
        triggeraLeggendario(
          146, 55, 'Moltres',
          {
            nome: '🔥 Via Vittoria',
            righe: [
              'La Via Vittoria brucia di una luce arancione soprannaturale.',
              'Tra le fiamme che sembrano non bruciare nulla, scende una sagoma imponente.',
              'MOLTRES! L\'uccello del fuoco eterno ti blocca il cammino!',
              '(Il calore è intenso — ma Moltres non attacca. Ti sta sfidando.)',
            ]
          }
        );
        return;
      }
    }

    // F11 — ARTICUNO: nel Sentiero Innevato, trigger al primo check ogni ingresso
    if (!dialogoInCorso && zona && zona.id === 'sentiero-innevato' && !legCatturato(144) && !legScomparso(144)) {
      if (!legCooldownAttivo(144, 'sentiero-innevato')) {
        triggeraLeggendario(
          144, 50, 'Articuno',
          {
            nome: '❄️ Sentiero Innevato',
            righe: [
              'I tuoi passi scricchiolano sulla neve compatta.',
              'Un vento gelido ti investe da ogni lato — temperatura impossibile.',
              'Tra le raffiche di ghiaccio si materializza una sagoma di un blu abissale…',
              'ARTICUNO! L\'uccello del gelo scende verso di te!',
            ]
          }
        );
        return;
      }
    }

    // F11 — CELEBI: nei Boschi del Tuscolo, evento raro (1.5% per check)
    if (!dialogoInCorso && zona && zona.id === 'boschi-tuscolo' && !legCatturato(251) && !legScomparso(251)) {
      if (!legCooldownAttivo(251, 'boschi-tuscolo') && Math.random() < 0.015) {
        triggeraLeggendario(
          251, 40, 'Celebi',
          {
            nome: '🌿 Boschi del Tuscolo',
            righe: [
              'Tra le rovine del Tuscolo senti un fruscio strano.',
              'Una luce verde-dorata danza tra le colonne antiche...',
              'CELEBI! Il Pokémon del tempo e della foresta appare davanti a te!',
              '(Celebi ti fissa con occhi curiosi — un contatto raro, forse irripetibile)',
            ]
          }
        );
        return;
      }
    }

    // F11 — SUICUNE roaming: compare raramente nelle zone naturali (0.8% per check)
    const ZONE_ROAMING_SUICUNE = [
      'percorso-tuscolana', 'vigne-frascati', 'boschi-tuscolo',
      'vigne-marino', 'campagna-aperta', 'monte-cavo', 'lago-albano',
    ];
    if (!dialogoInCorso && stato.flags.suicuneRoaming && !legCatturato(245)) {
      if (zona && ZONE_ROAMING_SUICUNE.includes(zona.id) &&
          !legCooldownAttivo(245, zona.id) && Math.random() < 0.008) {
        triggeraLeggendario(
          245, 45, 'Suicune',
          {
            nome: '💙 Suicune — Incontro Roaming',
            righe: [
              'Una sagoma azzurra attraversa il percorso in un lampo!',
              'È SUICUNE! Il guardiano delle acque si ferma un istante davanti a te.',
              '(Questa è la tua chance: non perdere tempo!)',
            ]
          }
        );
        return;
      }
    }

    // F12b — LUGIA: ai Pratoni del Vivaro, se hai il Braciere di Nemi + post-Lega
    if (!dialogoInCorso && zona && zona.id === 'pratoni-vivaro' &&
        stato.flags.legaCompletata &&
        stato.inventario && stato.inventario.chiave && stato.inventario.chiave['braciere-nemi'] &&
        !legCatturato(249) && !legScomparso(249) &&
        !legCooldownAttivo(249, 'pratoni-vivaro')) {
      const ri249 = stato.legRespawn ? stato.legRespawn[249] : null;
      if (!ri249 || stato.tempo.giorno >= ri249.giornoRespawn) {
        if (ri249) delete stato.legRespawn[249];
        stato.legCooldown = { id: 249, zonaId: 'pratoni-vivaro' };
        triggeraLeggendario(249, 50, 'Lugia', {
          nome: '☁️ Pratoni del Vivaro',
          righe: [
            'Accendi il Braciere di Nemi: le fiamme color rame si alzano verso il cielo...',
            'L\'altopiano si illumina di una luce stranissima. Il vento si blocca di colpo.',
            'Un\'ombra gigantesca copre il sole. Le nuvole si aprono a ventaglio.',
            '...LUGIA! Il guardiano dei mari e dei cieli scende in spirale, attratto dalla fiamma sacra!',
            'Le fiamme dell\'antico braciere hanno chiamato qualcosa dall\'alto dei cieli.',
          ],
        });
        return;
      }
    }

    // F12b — HO-OH: sul Ponte di Ariccia, all'alba, durante la Sagra della Porchetta
    if (!dialogoInCorso && stato.flags.legaCompletata && stato.flags.sagra &&
        stato.inventario && stato.inventario.chiave && stato.inventario.chiave['piuma-sacra'] &&
        !legCatturato(250) && !legScomparso(250) &&
        !legCooldownAttivo(250, 'ponte-ariccia')) {
      if (typeof PONTE_ARICCIA !== 'undefined') {
        const distPonte = GameMap.distanzaMetri(stato.posizione, PONTE_ARICCIA);
        if (distPonte <= PONTE_ARICCIA.raggioInterazione &&
            stato.tempo.minuti >= 360 && stato.tempo.minuti < 540) {
          const ri250 = stato.legRespawn ? stato.legRespawn[250] : null;
          if (!ri250 || stato.tempo.giorno >= ri250.giornoRespawn) {
            if (ri250) delete stato.legRespawn[250];
            stato.legCooldown = { id: 250, zonaId: 'ponte-ariccia' };
            triggeraLeggendario(250, 50, 'Ho-Oh', {
              nome: '🔥 Ponte di Ariccia — Alba della Sagra',
              righe: [
                'La Sagra della Porchetta riempie Ariccia di profumi e luci.',
                'All\'alba, la piuma iridescente che tieni in mano comincia a splendere di arancio...',
                'Dal cielo striato di rosa scende una scia di fuoco dorato.',
                'HO-OH! L\'uccello dell\'arcobaleno plana sul Ponte come un augurio!',
                '(La piuma vibra — questa è la tua unica chance!)',
              ],
            });
            return;
          }
        }
      }
    }

    // Repellente attivo: niente incontri selvatici (F9.2)
    if (stato.repellentePassi > 0) return;

    if (zona && zona.incontri.length > 0) {
      const tasso = World.tassoIncontroZona(zona);
      if (Math.random() < tasso) {
        triggeraIncontro(zona);
      }
    }
  }
}

// Aspetto in lotta (js/ingresso-lotta.js) per chi non è avviato da js/map.js:
// i rivali per nome, capipalestra e Superquattro cercati tra gli allenatori.
function spriteRivaleLotta(nome) {
  return nome === 'Blue' ? 'Rivale_2' : 'RIVALE_1';
}
function spriteDaNomeLotta(nome) {
  const d = Object.values(DATI_TRAINER).find(t => t.nome === nome && /Capopalestra|Superquattro/.test(t.classe || ''));
  return d ? d.sprite : '';
}

// ── Scelta del personaggio (ragazzo/ragazza) — primissima schermata ────────
// Mostrata solo se manca "stato.genere" (salvataggio nuovo o vecchio senza
// questo campo): determina lo sprite del giocatore in tutto il gioco.
function scegliGenere() {
  return new Promise(resolve => {
    const overlay = document.getElementById('overlay-genere');
    overlay.classList.remove('nascosto');
    overlay.querySelectorAll('.card-genere').forEach(card => {
      card.addEventListener('click', () => {
        overlay.classList.add('nascosto');
        resolve(card.dataset.genere);
      }, { once: true });
    });
  });
}

// Nome del personaggio (richiesta esplicita di Luca, subito dopo il
// genere): <input> vero, non una tastiera disegnata — su mobile apre da
// sola la tastiera nativa del telefono. Invio o il pulsante confermano;
// un nome vuoto ricade sul placeholder "Rosso"/"Rossa" (gestito da chi
// legge stato.nomeGiocatore, non qui).
function chiediNome() {
  return new Promise(resolve => {
    const overlay = document.getElementById('overlay-nome');
    const input = document.getElementById('input-nome-pg');
    const btn = document.getElementById('btn-conferma-nome');
    overlay.classList.remove('nascosto');
    input.value = '';
    setTimeout(() => input.focus(), 50);
    const conferma = () => {
      overlay.classList.add('nascosto');
      btn.removeEventListener('click', conferma);
      input.removeEventListener('keydown', suInvio);
      resolve(input.value.trim().slice(0, 12));
    };
    function suInvio(e) { if (e.key === 'Enter') conferma(); }
    btn.addEventListener('click', conferma);
    input.addEventListener('keydown', suInvio);
  });
}

// ── Avvio ────────────────────────────────────────────────────

async function avvia() {
  await caricaPartita();

  // Musica on/off (2 dic 2026): applica subito la preferenza salvata, prima
  // che qualunque traccia parta (altrimenti il gioco suonerebbe comunque
  // finché non si apre il menu Opzioni almeno una volta).
  if (typeof Musica !== 'undefined' && stato.opzioni) {
    Musica.impostaMuto(stato.opzioni.musicaAttiva === false);
  }

  // Schermata account GitHub: solo la prima volta su questo dispositivo
  // (poi si accede quando si vuole da Opzioni o dall'Albo d'oro).
  let sceltaGithub = null;
  try { sceltaGithub = localStorage.getItem(CHIAVE_GITHUB_SCELTA); } catch (e) {}
  if (!sceltaGithub || !stato.genere || !stato.nomeGiocatore) Caricamento.nascondi();   // prima ci sono le domande
  if (!sceltaGithub) await chiediGithub(false);

  if (!stato.genere) {
    stato.genere = await scegliGenere();
    salvaPartita();
  }

  if (!stato.nomeGiocatore) {
    stato.nomeGiocatore = await chiediNome();
    salvaPartita();
  }

  if (MODALITA_TEST) {
    stato.zaino.caramellarara = 999;
    stato.zaino.repellente = 999;   // dev: per evitare gli incontri durante i test
  } else {
    delete stato.zaino.caramellarara;
  }

  Caricamento.mostra();
  GameMap.inizializza({
    posizione: stato.posizione,
    onPasso:   alPasso
  });

  aggiornaHUD();

  document.getElementById('btn-chiudi-menu').addEventListener('click', chiudiMenu);
  initTastiera();   // QoL: tasti A / B / Start (Invio) / Select (Shift)
  document.getElementById('btn-volo').addEventListener('click', apriVolo); // MN Volo (F9)
  document.getElementById('btn-repellente').addEventListener('click', usaRepellenteRapido); // QoL repellente

  // Pulsanti Select/Start a schermo (solo mobile — vedi .solo-mobile in
  // style.css): stessa logica dei tasti fisici, richiamano le stesse funzioni.
  const btnSelect = document.getElementById('btn-select');
  if (btnSelect) btnSelect.addEventListener('click', premiSelect);
  const btnStart = document.getElementById('btn-start');
  if (btnStart) btnStart.addEventListener('click', premiStart);

  // Chiudi overlay interno edificio
  document.getElementById('btn-esci-interno')?.addEventListener('click', () => {
    document.getElementById('overlay-interno').classList.add('nascosto');
    GameMap.sbloccaMovimento();
  });
  document.querySelectorAll('#menu-tabs .tab').forEach(tab =>
    tab.addEventListener('click', () => mostraSezioneMenu(tab.dataset.sezione)));

  // Massimo x3 (richiesta esplicita di Luca, sess. 29 set 2026: prima
  // arrivava a x5). Tocca SOLO i tempi dei messaggi/animazioni in battaglia
  // (vedi js/battle.js, statoGioco.velocita) — il movimento sulla mappa e i
  // dialoghi fuori dalle lotte non lo leggono affatto, restano invariati.
  const VELOCITA_CICLO = [1, 2, 3];
  const btnVelocita = document.getElementById('btn-velocita');
  function aggiornaEtichettaVelocita() {
    btnVelocita.textContent = `⏩ x${stato.velocita}`;
  }
  GameMap.impostaVelocita(stato.velocita);
  aggiornaEtichettaVelocita();
  btnVelocita.addEventListener('click', () => {
    const indice = VELOCITA_CICLO.indexOf(stato.velocita);
    stato.velocita = VELOCITA_CICLO[(indice + 1) % VELOCITA_CICLO.length];
    GameMap.impostaVelocita(stato.velocita);
    aggiornaEtichettaVelocita();
    salvaPartita();
  });

  if (!stato.flags || !stato.flags.starterScelto) {
    mostraToast('🔬 Avvicinati all\'edificio BLU vicino a te (segui il ▼ INIZIO) e premi [A] o Spazio!', 7000);
  }

  console.log('[Gioco] Pokémon Castelli Romani avviato. Buon viaggio!');
  console.log('[Info] Zone attive:', 'World.trovaZona(lat, lon)');
  console.log('[Info] Cache PokéAPI:', 'PokeAPI.svuotaCache()');
  console.log('[Info] Stato di gioco:', 'stato (squadra, zaino, levelCap, tempo)');
}

document.addEventListener('DOMContentLoaded', avvia);
