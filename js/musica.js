/* ============================================================
   musica.js — Musica di sottofondo (richiesta di Luca, 6 ott 2026)

   Un solo elemento <audio> che cambia traccia in base a dove sei
   (città/percorso/dungeon/palestra/centro pokémon) o cosa stai facendo
   (lotta selvatica/allenatore/capopalestra/rivale, vittoria, medaglia).
   Le tracce vengono da Essentials FRLG (uso personale, stesso principio
   degli sprite — vedi CLAUDE.md, vincoli legali).

   I 43 file .ogg originali erano enormi (4-5 MB l'uno, ~194MB in totale) e
   restavano fuori da git — risolto il 4 nov 2026: ricompressi con ffmpeg
   (libvorbis q:a 2 ~96kbit/s) a ~37MB totali, ora committati per davvero in
   sprites/audio/ e pubblicati con il resto del gioco. Il try/catch in
   _suona() resta comunque silenzioso per design (un file mancante/non
   ancora caricato non deve mai bloccare il gioco).
   ============================================================ */

const Musica = (function () {
  const CARTELLA = 'sprites/audio/';
  let elemento = null;
  let tracciaCorrente = null;
  let tracciaOverworldSospesa = null;   // per tornare al tema giusto dopo una lotta/jingle
  let muto = false;

  const TRACCE = {
    // Battaglie
    battaglia_selvatico:   'Battle (Wild Pokémon).ogg',
    battaglia_allenatore:  'Battle (Trainer).ogg',
    battaglia_capopalestra:'Battle (Gym Leader).ogg',
    battaglia_rivale:      'Final Battle (Rival).ogg',
    vittoria_selvatico:    'Victory (Wild Pokémon).ogg',
    vittoria_allenatore:   'Victory (Trainer).ogg',
    vittoria_capopalestra: 'Victory (Gym Leader).ogg',
    medaglia:              'Obtained a Badge.ogg',
    evoluzione:            'Evolution.ogg',
    // Un allenatore ti ha visto (4 dic 2026, richiesta esplicita di Luca):
    // come nei giochi veri, al "!" parte questo tema finché non inizia la
    // lotta vera. Tre varianti: ragazzo, ragazza, team cattivo (GdF/CoTrAL).
    incontro_ragazzo:      "Trainers' Eyes Meet (Boy).ogg",
    incontro_ragazza:      "Trainers' Eyes Meet (Girl).ogg",
    incontro_team:         "Trainers' Eyes Meet (Team Rocket).ogg",
    // HP critico (22 ott 2026, richiesta esplicita di Luca): nei giochi
    // veri, sotto una certa soglia di HP la musica di lotta CAMBIA in una
    // variante più urgente (non è un effetto sonoro a parte) — qui
    // "Tense Battle.ogg" del pacchetto, suonata al posto di qualsiasi
    // battaglia_* quando l'HP del Pokémon in campo scende in rosso.
    battaglia_critico: 'Tense Battle.ogg',
    // Luoghi generici
    centro_pokemon: 'Pokémon Center.ogg',
    palestra:       'Pokémon Gym.ogg',
    laboratorio:    'Oak Pokémon Lab.ogg',
    // Città (riusate più volte, solo 7 temi città disponibili per ~11 comuni)
    borgata_tuscolana: 'Pallet Town.ogg',
    frascati:          'Pewter City.ogg',
    grottaferrata:     'Cerulean City.ogg',
    marino:            'Vermilion City.ogg',
    monteporzio:       'Celadon City.ogg',
    rocca_di_papa:     'Lavender Town.ogg',
    albano:            'Cinnabar Island.ogg',
    ariccia:           'Pewter City.ogg',     // riuso: solo 7 temi per 11 comuni
    genzano:           'Cerulean City.ogg',   // riuso
    castel_gandolfo:   'Vermilion City.ogg',  // riuso
    colonna:           'Lavender Town.ogg',   // riuso
    // Nemi (6 dic 2026): il paese sul lago usa il tema del lago/acqua; il Tempio di Diana
    // un brano misterioso mai usato altrove (Pokémon Tower).
    nemi:              'Cerulean City.ogg',
    tempio_diana:      'Pokémon Tower.ogg',
    // Percorsi/natura (ruotati per varietà)
    percorso_a: 'Route 1.ogg',
    percorso_b: 'Route 3.ogg',
    percorso_c: 'Route 11.ogg',
    percorso_d: 'Route 24.ogg',
    ciclismo:   'Cycling.ogg',
    // Dungeon/luoghi speciali
    tunnel_roccioso: 'Mt. Moon.ogg',
    boschi_tuscolo:  'Viridian Forest.ogg',
    grotta_vulcano:  'Pokémon Mansion.ogg',
    rifugio_gdf:     'Rocket Hideout.ogg',
    cotral:          'Rocket Hideout.ogg',
    bunkerino:       'Silph Co..ogg',
    osservatorio:    'Silph Co..ogg',
    treno:           'S.S. Anne.ogg',
    via_vittoria:    'Victory Road.ogg',
    lega:            'Hall of Fame.ogg',
    // Grande Magazzino (ex-Celadon, 22 ott 2026): tema dedicato invece del
    // fallback generico "percorso" — nei giochi veri non ha una musica
    // propria (riusa il tema città), ma qui Luca ha chiesto musica
    // dedicata per i market, e "Game Corner" nel pacchetto non era mai
    // usata da nessuna parte.
    grande_magazzino: 'Game Corner.ogg',
  };

  // ── PUNTI DI RIPETIZIONE (4 dic 2026, richiesta esplicita di Luca) ──────
  // I file sono presi dalla colonna sonora: introduzione + parte centrale
  // ripetuta due volte + dissolvenza finale. Col loop semplice, finito il
  // file ripartiva da capo con l'introduzione d'inizio lotta: in una lotta
  // lunga si risentivano gli "effetti" dell'incontro. Qui, per ogni brano,
  // [inizio, fine] in secondi della parte che si ripete: arrivati a "fine"
  // si torna indietro di (fine - inizio), cioè allo stesso punto musicale
  // del giro prima, e l'introduzione non si risente più.
  // Valori MISURATI sui file (confronto della forma d'onda fra un giro e il
  // successivo, script di analisi della sessione 4 dic 2026), non a orecchio:
  // se un file in sprites/audio/ viene sostituito, vanno rimisurati.
  const ANELLI = {
    battaglia_selvatico:    [14.0, 14.0 + 31.794],
    battaglia_allenatore:   [15.1, 15.1 + 82.709],
    battaglia_capopalestra: [3.5,  3.5 + 54.447],
    battaglia_rivale:       [14.2, 14.2 + 60.274],
    battaglia_critico:      [3.1,  3.1 + 5.877],
  };

  function _controllaAnello() {
    const anello = ANELLI[tracciaCorrente];
    if (!anello || !elemento || elemento.paused) return;
    const [inizio, fine] = anello;
    if (elemento.currentTime >= fine) {
      elemento.currentTime = elemento.currentTime - (fine - inizio);
    }
  }

  // ── DISSOLVENZE (4 dic 2026, richiesta esplicita di Luca: "stacco troppo
  // netto, non c'è dissolvenza nei brani") ──────────────────────────────
  // Ogni cambio di brano ora fa: il brano vecchio sfuma verso il silenzio
  // ("uscita"), poi parte il nuovo, che può a sua volta salire piano
  // ("ingresso"). I tempi cambiano a seconda del caso (vedi le funzioni
  // pubbliche sotto): lento per i cambi di mappa, rapido per l'inizio di una
  // lotta o un jingle, che nei giochi veri partono "secchi".
  //
  // Il volume passa da un GainNode della Web Audio API quando c'è: su
  // iPhone/iPad il volume di un elemento <audio> NON si può cambiare da
  // codice (resta sempre al massimo), quindi senza il GainNode lì le
  // dissolvenze non si sentirebbero. Se la Web Audio API manca o dà errore,
  // si ripiega sul volume dell'elemento (funziona su Android e computer).
  const VOLUME = 0.5;
  let contesto = null;     // AudioContext
  let guadagno = null;     // GainNode
  let livello = 0;         // 0..1, la "manopola" della dissolvenza
  let rampaAttiva = null;  // { id, fine } della dissolvenza in corso
  let gettone = 0;         // ogni nuovo cambio di brano annulla quello prima

  function _applicaVolume() {
    const v = muto ? 0 : VOLUME * livello;
    if (guadagno) guadagno.gain.value = v;
    else if (elemento) elemento.volume = Math.max(0, Math.min(1, v));
  }

  // Il browser tiene l'AudioContext "in pausa" finché il giocatore non tocca
  // lo schermo o preme un tasto: lo si sveglia a ogni occasione utile.
  function _svegliaContesto() {
    if (contesto && contesto.state === 'suspended') contesto.resume().catch(() => {});
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(tipo =>
    document.addEventListener(tipo, _svegliaContesto, { passive: true }));

  function _elem() {
    if (!elemento) {
      elemento = new Audio();
      elemento.loop = true;
      elemento.preload = 'auto';
      // "timeupdate" arriva ~4 volte al secondo: il salto indietro conserva
      // lo stesso punto musicale, quindi qualche decimo di ritardo non si sente.
      elemento.addEventListener('timeupdate', _controllaAnello);
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          contesto = new AC();
          const sorgente = contesto.createMediaElementSource(elemento);
          guadagno = contesto.createGain();
          sorgente.connect(guadagno);
          guadagno.connect(contesto.destination);
          elemento.volume = 1;   // il volume vero lo decide il GainNode
        }
      } catch (e) {
        contesto = null; guadagno = null;   // ripiego: volume dell'elemento
      }
      _applicaVolume();
    }
    return elemento;
  }

  // Porta il livello a "verso" (0..1) in "ms" millisecondi. Una nuova
  // dissolvenza interrompe quella in corso e riparte dal livello attuale.
  function _dissolvenza(verso, ms) {
    if (rampaAttiva) { clearInterval(rampaAttiva.id); rampaAttiva.fine(); rampaAttiva = null; }
    return new Promise(resolve => {
      if (!ms || ms <= 0) { livello = verso; _applicaVolume(); resolve(); return; }
      const da = livello;
      const t0 = performance.now();
      const id = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        livello = da + (verso - da) * k;
        _applicaVolume();
        if (k >= 1) { clearInterval(id); rampaAttiva = null; resolve(); }
      }, 30);
      rampaAttiva = { id, fine: resolve };
    });
  }

  // Suona una traccia per CHIAVE (una delle voci di TRACCE sopra).
  //   forza:    riparte anche se è già quella in corso
  //   unaVolta: non in loop (jingle medaglia/evoluzione)
  //   uscita:   ms di sfumatura del brano vecchio
  //   ingresso: ms di salita del brano nuovo (0 = parte subito pieno)
  //   partenza: secondo da cui partire (es. inizio della parte ripetuta)
  // Se è già quella in corso e non si forza, non la ri-avvia da capo
  // (niente "scatto" ad ogni passo quando si resta sulla stessa mappa).
  async function _suona(chiaveTraccia, { forza = false, unaVolta = false, uscita = 500, ingresso = 0, partenza = 0 } = {}) {
    const file = TRACCE[chiaveTraccia];
    if (!file) return;
    if (tracciaCorrente === chiaveTraccia && !forza) return;
    tracciaCorrente = chiaveTraccia;
    const mio = ++gettone;
    try {
      const el = _elem();
      _svegliaContesto();
      // Sfuma il brano vecchio, se se ne sente uno
      if (!el.paused && livello > 0.01 && uscita > 0) {
        await _dissolvenza(0, uscita);
        if (mio !== gettone) return;   // nel frattempo è stato chiesto un altro brano
      }
      if (ingresso > 0) { livello = 0; _applicaVolume(); }
      el.src = CARTELLA + encodeURIComponent(file);
      el.loop = !unaVolta;
      el.currentTime = partenza;
      // Musica spenta dalle Opzioni: il brano si prepara ma non parte
      // (impostaMuto(false) lo fa partire quando la si riaccende).
      if (!muto) el.play().catch(() => {});  // niente errore bloccante se il browser nega l'autoplay
      await _dissolvenza(1, ingresso);
    } catch (e) { /* file assente o non ancora caricato: silenzioso */ }
  }

  // Decide la traccia giusta per una mappa (chiave del registro MAPPE in
  // js/map.js) usando regole per pattern, non un elenco di tutte le 300+
  // mappe una per una. Case = casa (NPC fuori scena): non cambia musica,
  // resta quella della città in cui ti trovi.
  function _chiaveDaMappa(chiave) {
    const k = String(chiave).toLowerCase();
    if (k.includes('casa') || k.includes('condominio')) return null;
    // Nemi: paese = tema 'nemi', tempio = tema misterioso, altri interni (palazzo, trattoria, bar) restano col tema del paese
    if (k === 'nemi_paese') return 'nemi';
    if (k === 'nemi_tempio_diana') return 'tempio_diana';
    if (k.startsWith('nemi_') && k !== 'nemi_daycare') return null;    // niente cambio, resta il tema città
    // "safarizone_center"/"safarizone_center_resthouse" (4 nov 2026, bug
    // trovato controllando il registro MAPPE): sono Centri Pokémon veri ma
    // non contengono "pokecenter" nel nome, restavano fuori da questa
    // regola e finivano nel fallback generico "percorso_a".
    if (k.startsWith('pokecenter') || k.includes('pokecenter') ||
        k.startsWith('safarizone_center')) return 'centro_pokemon';
    if (k.includes('palestra')) return 'palestra';
    if (k === 'borgata_tuscolana' || k.includes('laboratorio')) return 'laboratorio';
    if (k.includes('tunnel_roccioso')) return 'tunnel_roccioso';
    if (k.includes('bosch') && k.includes('tuscolo')) return 'boschi_tuscolo';
    // Tuscolo ingresso/interno/rovine (8 dic 2026, richiesta di Luca): stessa traccia dell'ingresso,
    // prima ognuna cadeva su una variante "percorso" diversa (scelta a caso dal nome).
    if (k === 'tuscolo_ingresso' || k === 'tuscolo_interno' || k === 'tuscolo_versante' || k === 'tuscolo_rovine') return 'percorso_a';
    // Villa del Papa: tema del GdF finché la occupa, poi quello del paese.
    if (k.startsWith('villa_papa')) return (typeof stato !== 'undefined' && stato.flags && stato.flags.documentoVillaOttenuto) ? 'castel_gandolfo' : 'rifugio_gdf';
    if (k.includes('vulcano')) return 'grotta_vulcano';
    if (k.includes('gdf_marino') || k.includes('rifugio')) return 'rifugio_gdf';
    if (k.includes('cotral')) return 'cotral';
    if (k.includes('bunkerino')) return 'bunkerino';
    if (k.includes('osservatorio')) return 'osservatorio';
    if (k.includes('treno')) return 'treno';
    if (k.includes('via_vittoria')) return 'via_vittoria';
    if (k.includes('lega') || k === 'colonna' || k.includes('colonna_2')) return 'lega';

    // Città vere e proprie (chiave esatta nel registro MAPPE)
    const CITTA = ['borgata_tuscolana','frascati','grottaferrata','marino','monteporzio',
                   'rocca_di_papa','albano','ariccia','genzano','castel_gandolfo','colonna','nemi'];

    // Market (22 ott 2026, bug corretto: "mart_<città>" non era gestito da
    // nessuna regola, finiva sempre nel ripiego generico "percorso_a" —
    // richiesta esplicita di Luca di avere musica sensata nei market).
    // I giochi veri non hanno un tema dedicato per lo shop: riusano quello
    // della città, qui si fa lo stesso. 'mart_interno' è il market generico
    // di Borgata Tuscolana/inizio partita.
    if (k.startsWith('mart_')) {
      const citta = k.slice(5);
      if (CITTA.includes(citta)) return citta;
      return 'borgata_tuscolana';   // mart_interno e altri generici
    }
    // Grande Magazzino (ex-Celadon): tema dedicato, vedi TRACCE sopra.
    if (k.includes('celadon_dept')) return 'grande_magazzino';
    // Erboristeria di Percorso 9 (lavaridgetown_herbshop): stesso tema del
    // percorso a cui appartiene, non un fallback a caso.
    if (k.includes('herbshop')) return _chiaveDaMappa('percorso_9');

    for (const c of CITTA) {
      if (k === c || k.startsWith(c + '_centro') || k.startsWith(c + '_est') ||
          k.startsWith(c + '_ovest') || k.startsWith(c + '_sud') || k.startsWith(c + '_nord')) {
        return c;
      }
    }

    // Percorsi/natura: una delle 4 tracce percorso, scelta in modo stabile
    // (stessa mappa = sempre la stessa traccia, non a caso ogni volta).
    if (k.includes('percorso') || k.includes('lago') || k.includes('tuscolo')) {
      const varianti = ['percorso_a', 'percorso_b', 'percorso_c', 'percorso_d'];
      let h = 0;
      for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
      return varianti[h % varianti.length];
    }

    return 'percorso_a'; // fallback generico
  }

  // Chiamata da js/map.js dopo ogni caricaMappa riuscito.
  function suonaPerMappa(chiave) {
    const chiaveTraccia = _chiaveDaMappa(chiave);
    if (!chiaveTraccia) return;   // case/condomini: resta il tema attuale
    tracciaOverworldSospesa = chiaveTraccia;
    _suona(chiaveTraccia, { uscita: 600, ingresso: 900 });
  }

  // Un allenatore ti ha visto ("!" sopra la testa, js/map.js). La variante
  // si sceglie dallo sprite/nome: team cattivo, ragazza o ragazzo.
  function suonaIncontroAllenatore(sprite, nome) {
    const testo = `${sprite || ''} ${nome || ''}`;
    let chiave = 'incontro_ragazzo';
    if (/grunt|recluta|gdf|cotral|rocket|admin|luogotenente|comandante/i.test(testo)) {
      chiave = 'incontro_team';
    } else if (/(_F\b|_F$|lass|girl|lady|beauty|woman|picnicker|aroma|twins|parasol|battle_?girl|nurse|ragazz[ae]|signora|allenatrice|nuotatrice|bella|gemelle)/i.test(testo)) {
      chiave = 'incontro_ragazza';
    }
    _suona(chiave, { uscita: 250 });
  }

  // Chiamata da js/battle.js all'inizio di una lotta.
  function suonaBattaglia(tipo) {
    const mappa = {
      selvatico: 'battaglia_selvatico',
      allenatore: 'battaglia_allenatore',
      capopalestra: 'battaglia_capopalestra',
      rivale: 'battaglia_rivale',
    };
    _suona(mappa[tipo] || 'battaglia_allenatore', { uscita: 250 });
  }

  // HP critico in lotta (22 ott 2026): sovrascrive la musica di lotta in
  // corso con la variante "tesa", ricordandosi quale traccia riprendere
  // quando l'HP non è più critico (fermaCritico). Diverso da ripristina()
  // sopra, che invece torna al tema dell'OVERWORLD dopo una lotta/jingle.
  let battagliaSospesaSottoCritico = null;
  function suonaCritico() {
    if (tracciaCorrente === 'battaglia_critico') return;   // già attivo
    // Solo sopra un tema di LOTTA: mai sopra quello di vittoria (che parte
    // al KO finale, quando i pannelli HP si aggiornano ancora) o della mappa.
    if (!String(tracciaCorrente || '').startsWith('battaglia_')) return;
    battagliaSospesaSottoCritico = tracciaCorrente;
    _suona('battaglia_critico', { uscita: 300, ingresso: 300 });
  }
  function fermaCritico() {
    if (tracciaCorrente !== 'battaglia_critico' || !battagliaSospesaSottoCritico) return;
    // Riprende dalla parte ripetuta, non dall'introduzione d'inizio lotta
    const anello = ANELLI[battagliaSospesaSottoCritico];
    _suona(battagliaSospesaSottoCritico, { uscita: 300, ingresso: 300, partenza: anello ? anello[0] : 0 });
    battagliaSospesaSottoCritico = null;
  }

  // Tema di vittoria (4 dic 2026): parte appena cade l'ultimo Pokémon
  // avversario (js/battle.js) e resta in loop — come nei giochi veri — per
  // tutta la parte finale della lotta (EXP, nuove mosse, battuta dello
  // sconfitto, premio). A lotta chiusa ripristina() sfuma verso la mappa.
  function suonaVittoria(tipo) {
    const mappa = {
      selvatico: 'vittoria_selvatico',
      allenatore: 'vittoria_allenatore',
      capopalestra: 'vittoria_capopalestra',
    };
    _suona(mappa[tipo] || 'vittoria_allenatore', { uscita: 250 });
  }

  function suonaMedaglia() { _suona('medaglia', { forza: true, unaVolta: true, uscita: 250 }); }
  function suonaEvoluzione() { _suona('evoluzione', { forza: true, unaVolta: true, uscita: 250 }); }

  // Torna al tema dell'overworld (dopo una lotta o un jingle one-shot), con
  // dissolvenza lenta. Prima usava la vecchia opzione "aNomediale", che
  // toglieva anche il loop: il tema della mappa, finito una volta, si
  // fermava e restava il silenzio fino al cambio di mappa successivo.
  function ripristina() {
    if (tracciaOverworldSospesa) _suona(tracciaOverworldSospesa, { forza: true, uscita: 700, ingresso: 1000 });
  }

  // Musica Sì/No dalle Opzioni (4 dic 2026, segnalato da Luca: "non va").
  // Prima abbassava solo il volume a 0: su iPhone/iPad il volume di un
  // <audio> non si può cambiare da codice, quindi lì la musica continuava.
  // Ora "No" mette proprio in PAUSA il brano e "Sì" lo fa ripartire —
  // funziona su qualsiasi telefono e browser.
  function impostaMuto(v) {
    muto = !!v;
    _applicaVolume();
    if (!elemento) return;
    try {
      if (muto) {
        elemento.pause();
      } else if (tracciaCorrente && !elemento.ended) {
        _svegliaContesto();
        elemento.play().catch(() => {});
      }
    } catch (e) { /* silenzioso */ }
  }

  function stop() {
    gettone++;
    if (rampaAttiva) { clearInterval(rampaAttiva.id); rampaAttiva.fine(); rampaAttiva = null; }
    if (elemento) { try { elemento.pause(); } catch (e) {} }
    tracciaCorrente = null;
  }

  return { suonaPerMappa, suonaBattaglia, suonaIncontroAllenatore, suonaCritico, fermaCritico, suonaVittoria, suonaMedaglia, suonaEvoluzione, ripristina, impostaMuto, stop };
})();
