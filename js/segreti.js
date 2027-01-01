/* js/segreti.js — SEGRETI NOTTURNI e TIMBRI (1 gen 2027, richiesta di Luca).

   SEGRETI: in ogni paese, dalle 21 alle 6, c'è qualcosa o qualcuno che di giorno non c'è.
   Sulla mappa Tiled è un oggetto "npc" con id "notte_<paese>" e condizione "segreto:<paese>":
   verificaCondizione (js/map.js) chiede qui se adesso va mostrato.
     pokemon: si può sfidare una volta per notte, finché non lo catturi
     oggetto: un regalo, una volta sola
     scambio: vuole un Pokémon di un certo tipo e ne dà uno raro dello stesso livello

   TIMBRI: i traguardi del menu Start (TimbriSceneNativa in js/map.js). Ognuno dà un premio
   da solo, appena è completo. Timbro nuovo = una riga in TRAGUARDI. */

const SEGRETI_NOTTURNI = {
  borgata: { mappa: 'borgata_tuscolana', paese: 'Borgata Tuscolana', tipo: 'pokemon', id: 175, specie: 'togepi', livello: 7,
    indizio: 'Vicino ai laghetti, dopo le 21, qualcuno canta piano.',
    prima: ['Un ovetto con le zampe guarda le stelle riflesse nello stagno.', 'Ti ha visto! È Togepi!'] },
  frascati: { mappa: 'frascati_centro', paese: 'Frascati', tipo: 'scambio', id: 198, vuole: 'grass', vuoleIt: 'Erba',
    nome: 'Sor Righetto', sprite: 'NPC 06',
    indizio: 'L\'oste più vecchio chiude tardi. Cercalo dietro al Poké Market.',
    prima: ['Sssh. Di giorno faccio l\'oste, di notte caccio gli uccelli dalla vigna.',
      'Questo Murkrow invece mi si è affezionato. Ma ruba i tappi, e io un oste coi tappi contati non lo posso fare.',
      'Mi servirebbe un Pokémon Erba, per le viti. Facciamo cambio?'],
    dopo: ['Le viti non sono mai state così belle. E i tappi ci sono tutti!'] },
  grottaferrata: { mappa: 'grottaferrata', paese: 'Grottaferrata', tipo: 'oggetto', oggetto: 'pietra_luna', quanti: 1,
    nome: 'Padre Bartolomeo', sprite: 'NPC 10',
    indizio: 'Un monaco esce a contare le stelle, sotto le mura dell\'Abbazia.',
    prima: ['Pace a te. Nella nostra Abbazia si copiano libri da mille anni, e di notte ci vedo ancora bene.',
      'Questa era il mio fermacarte. Brilla solo quando c\'è la luna: secondo me aspetta qualcuno che viaggia.'],
    dopo: ['Ho trovato un altro fermacarte: un Geodude. Si muove un po\', ma tiene bene le pagine.'] },
  marino: { mappa: 'marino', paese: 'Marino', tipo: 'pokemon', id: 200, specie: 'misdreavus', livello: 26,
    indizio: 'Tra gli alberi a sud-est, dopo le 21, qualcuno ride. Ma non si vede nessuno.',
    prima: ['Una risatina alle tue spalle. Ti giri: niente.', 'Un\'altra, davanti al naso. È Misdreavus!'] },
  monteporzio: { mappa: 'monteporzio', paese: 'Monte Porzio', tipo: 'oggetto', oggetto: 'duskball', quanti: 5,
    nome: 'Astronoma Cassandra', sprite: 'NPC 28',
    indizio: 'Un\'astronoma guarda il cielo dal lato ovest della piazza.',
    prima: ['All\'Osservatorio c\'è troppa luce, le stelle si vedono meglio da qui.',
      'Ti interessano i Pokémon? Allora prendi queste: le ho fatte colorare come il cielo di stanotte.'],
    dopo: ['Vedi quella stella? Si muove. Anzi no, è un Hoothoot.'] },
  castelgandolfo: { mappa: 'castel_gandolfo', paese: 'Castel Gandolfo', tipo: 'pokemon', id: 337, specie: 'lunatone', livello: 34,
    indizio: 'In uno dei giardini con la siepe, a ovest, c\'è una luna di troppo.',
    prima: ['Tra i fiori galleggia una falce di luna. Ma la luna, quella vera, è lassù.', 'È Lunatone!'] },
  rocca: { mappa: 'rocca_di_papa', paese: 'Rocca di Papa', tipo: 'scambio', id: 215, vuole: 'rock', vuoleIt: 'Roccia',
    nome: 'Nevio', sprite: 'NPC 17',
    indizio: 'Chi lavora sulla neve torna a casa tardi, passando sotto la rupe a ovest.',
    prima: ['Batto i sentieri innevati sopra la funivia. Questo Sneasel mi segue da un mese.',
      'È un bravo ladruncolo, ma a me serve qualcuno che tenga ferme le funi col vento. Un Pokémon Roccia, per dire.',
      'Te lo cambio volentieri.'],
    dopo: ['Da quando c\'è lui, le funi non si muovono di un dito. Grazie!'] },
  albano: { mappa: 'albano', paese: 'Albano', tipo: 'oggetto', oggetto: 'sigillo_ombra', quanti: 1,
    nome: 'Custode Ettore', sprite: 'NPC 27',
    indizio: 'Il custode delle catacombe prende aria accanto alla Palestra.',
    prima: ['Sono il custode delle catacombe. Di giorno i turisti, di notte il silenzio. Quasi.',
      'Ho trovato questo su un gradino, e ieri non c\'era. Ai Pokémon Spettro piace da morire.'],
    dopo: ['Stanotte ho contato i gradini: uno in più di ieri. Meglio non pensarci.'] },
  nemi: { mappa: 'nemi_paese', paese: 'Nemi', tipo: 'pokemon', id: 359, specie: 'absol', livello: 50,
    indizio: 'Sul sentiero della rupe, a ovest, qualcuno fa la guardia al bosco di Diana.',
    prima: ['Una figura bianca sulla rupe guarda verso il lago. Gli antichi dicevano che avvisa prima dei guai.', 'Absol ti fissa. Non scappa.'] },
  ariccia: { mappa: 'ariccia', paese: 'Ariccia', tipo: 'scambio', id: 228, vuole: 'normal', vuoleIt: 'Normale',
    nome: 'Lupo di Ariccia', sprite: 'NPC 21',
    indizio: 'Dicono che vicino alla torre, a sud-ovest, di notte ululi un lupo.',
    prima: ['Auuuu! Ti ho fatto paura? Lo faccio per tenere lontani i ladri di porchetta.',
      'Il mio Houndour ulula meglio di me, e così mi ruba la scena. Mi serve una spalla più tranquilla: un Pokémon Normale.',
      'Facciamo a cambio?'],
    dopo: ['Auuuu! Visto? Adesso il lupo lo faccio solo io.'] },
  genzano: { mappa: 'genzano', paese: 'Genzano', tipo: 'pokemon', id: 313, specie: 'volbeat', livello: 56,
    indizio: 'Nei giardini dell\'Infiorata un fiore si accende e si spegne.',
    prima: ['Tra i petali una lucina disegna un cerchio, poi un cuore.', 'Non è una lucciola: è Volbeat!'] },
  colonna: { mappa: 'colonna', paese: 'Colonna', tipo: 'oggetto', oggetto: 'rimasugli', quanti: 1,
    nome: 'Magazziniere Oreste', sprite: 'NPC 19',
    indizio: 'Al campo sportivo qualcuno mette in ordine quando sono andati via tutti.',
    prima: ['Finita la partita resto sempre io: palloni, bandierine e cartacce.',
      'Sotto la panchina c\'era questo. Gli avanzi della merenda, ma a un Pokémon fanno miracoli. Tieni!'],
    dopo: ['Domani si gioca. Dopodomani si pulisce.'] },
};

const Segreti = (() => {
  const notte = () => fasciaOraria(stato.tempo.minuti) === 'notte';
  // La notte tra il giorno 3 e il 4 è una sola, anche dopo mezzanotte.
  const qualeNotte = () => stato.tempo.giorno - (stato.tempo.minuti < 360 ? 1 : 0);
  const trovato = (k) => !!(stato.segreti && stato.segreti[k]);

  function presente(k) {
    const s = SEGRETI_NOTTURNI[k];
    if (!s || !notte()) return false;
    if (s.tipo !== 'pokemon') return true;
    return !trovato(k) && !(stato.segretiNotte && stato.segretiNotte[k] === qualeNotte());
  }

  function segnaTrovato(k) {
    if (!stato.segreti) stato.segreti = {};
    stato.segreti[k] = true;
    Traguardi.controlla();
  }

  async function incontra(k) {
    const s = SEGRETI_NOTTURNI[k];
    if (!s || stato.incontroAttivo || dialogoInCorso) return;
    if (s.tipo === 'pokemon') return sfida(k, s);
    if (trovato(k)) return mostraDialogo(s.nome, s.dopo);
    await mostraDialogo(s.nome, s.prima);
    if (s.tipo === 'scambio') return scambia(k, s);
    stato.zaino[s.oggetto] = (stato.zaino[s.oggetto] || 0) + s.quanti;
    await mostraDialogo('', [`Hai ricevuto ${s.quanti > 1 ? s.quanti + '× ' : ''}${OGGETTI[s.oggetto].nome}!`]);
    segnaTrovato(k);
  }

  async function sfida(k, s) {
    await mostraDialogo('', s.prima);
    stato.incontroAttivo = true;
    GameMap.bloccaMovimento();
    Battle.avvia({
      idPokemon: s.id, livello: s.livello, stato,
      onFine: (esito) => {
        terminaIncontro(esito);
        if (esito !== 'cattura' && esito !== 'vittoria' && esito !== 'fuga') return;   // dopo una sconfitta è ancora lì
        if (!stato.segretiNotte) stato.segretiNotte = {};
        stato.segretiNotte[k] = qualeNotte();
        if (esito === 'cattura') segnaTrovato(k);
        else mostraToast('🌙 È sparito nel buio. Forse domani notte torna...', 4000);
        GameMap.aggiornaSegreti();
      },
    });
  }

  async function scambia(k, s) {
    const adatti = stato.squadra.filter(p => p.tipi.includes(s.vuole) && !LEGGENDARI_TIMBRO.includes(p.id));
    if (!adatti.length) {
      return mostraDialogo(s.nome, [`In squadra non hai nessun Pokémon di tipo ${s.vuoleIt}. Torna con uno: io di notte sono sempre qui.`]);
    }
    const nomeRaro = await PokeAPI.getPokemon(s.id).then(d => d.nome.charAt(0).toUpperCase() + d.nome.slice(1)).catch(() => 'il mio Pokémon');
    const i = await mostraSceltaLista(`Chi dai in cambio di ${nomeRaro}?`, [...adatti.map(p => `${p.nome} Lv.${p.livello}`), 'Nessuno']);
    const dato = adatti[i];
    if (!dato) return mostraDialogo(s.nome, ['Pensaci con calma. Io di notte sono sempre qui.']);
    if (await mostraScelta(`Dai via ${dato.nome} per sempre?`, 'Sì, scambia', 'No') !== 1) return;
    let nuovo;
    try { nuovo = await Battle.creaIstanza(s.id, dato.livello); } catch (e) { nuovo = null; }
    if (!nuovo) return mostraToast('⚠️ Scambio non riuscito: riprova tra poco.');
    if (dato.oggetto) stato.zaino[dato.oggetto] = (stato.zaino[dato.oggetto] || 0) + 1;   // l'oggetto tenuto resta a te
    stato.squadra[stato.squadra.indexOf(dato)] = nuovo;
    segnaPokedex(nuovo.id, nuovo.nome, nuovo.sprite && nuovo.sprite.fronte, true);
    if (GameMap.aggiornaFollowerSpecie) GameMap.aggiornaFollowerSpecie();
    aggiornaHUD();
    await mostraDialogo('', [`Hai scambiato ${dato.nome} con ${nuovo.nome}!`]);
    segnaTrovato(k);
  }

  // Schede degli NPC notturni: il motore li tratta come tutti gli altri (dati/npc.js).
  for (const [k, s] of Object.entries(SEGRETI_NOTTURNI)) {
    const azione = `segretoNotturno_${k}`;
    window[azione] = () => incontra(k);
    DATI_NPC[`notte_${k}`] = s.tipo === 'pokemon'
      ? { nome: '', pokemon: s.specie, direzione: 'sud', movimento: 'fisso', azione }
      : { nome: s.nome, sprite: s.sprite, direzione: 'sud', movimento: 'fisso', azione };
  }

  return { presente, trovato };
})();

const LEGGENDARI_TIMBRO = [144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251, 377, 378, 379, 380, 381, 382, 383, 384, 385, 386];

const Traguardi = (() => {
  const f = n => !!(stato.flags && stato.flags[n]);
  const presi = () => Object.values(stato.pokedex || {}).filter(v => v.catturato).length;
  const nomeCapo = (id) => (Object.values(DATI_TRAINER).find(t => t.palestraId === id) || {}).nome || '';
  const tutti = () => [...(stato.squadra || []), ...tuttiIBoxFlat()].filter(Boolean);

  // Un timbro per paese, in ordine di viaggio: [denaro, oggetto, quanti]
  const PREMI_PAESE = [[500, 'superball', 3], [800, 'superball', 5], [1000, 'iperpozione', 2], [1500, 'ultraball', 3], [2000, 'iperpozione', 3], [2500, 'ultraball', 5],
    [3000, 'revitalizzante', 3], [3500, 'elisir', 2], [4000, 'ultraball', 8], [4500, 'maxpozione', 3], [5000, 'revitalizzantemax', 2], [6000, 'ultraball', 10]];
  const PREMI_PALESTRA = [1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000];

  // gruppo, sigla o icona sul timbro, titolo, come si ottiene, fatto?, [denaro, oggetto, quanti]
  const TRAGUARDI = [
    ...Object.entries(SEGRETI_NOTTURNI).map(([k, s], i) => ({
      id: 'paese_' + k, gruppo: 'paese', sigla: s.paese.replace('Castel Gandolfo', 'CSG').slice(0, 3).toUpperCase(), titolo: 'Tutto ' + s.paese,
      come: () => `${Segreti.trovato(k) ? 'Segreto notturno trovato!' : s.indizio} ${mappaPulita(s.mappa) ? 'Oggetti a terra: tutti presi!' : 'Raccogli anche tutti gli oggetti a terra del paese.'}`,
      fatto: () => Segreti.trovato(k) && mappaPulita(s.mappa), premio: PREMI_PAESE[i] })),
    ...[...PALESTRE].sort((a, b) => a.ordine - b.ordine).map((p, i) => ({
      id: 'palestra_' + p.id, gruppo: 'palestra', medaglia: PALESTRE.indexOf(p), palestra: p, titolo: `${nomeCapo(p.id)} senza KO`,
      come: () => `Batti ${nomeCapo(p.id)} a ${p.comune} senza che nessuno dei tuoi vada KO. Già battuta la Palestra? Dopo 7 giorni puoi chiedere la rivincita.`,
      fatto: () => (stato.palestreSenzaKO || []).includes(p.id), premio: [PREMI_PALESTRA[i], null, 0] })),
    { id: 'amico', gruppo: 'impresa', icona: 'CHANSEY', titolo: 'Amici per la pelle', come: 'Porta un Pokémon a 5 cuori di amicizia. Li vedi nella sua pagina Info.',
      fatto: () => tutti().some(p => (p.felicita || 0) >= 220), premio: [2000, 'caramella_felicita', 1] },
    { id: 'dex50', gruppo: 'impresa', icona: 'PIDGEY', titolo: 'Collezionista', come: () => `Cattura 50 specie diverse. Ne hai ${presi()}.`,
      fatto: () => presi() >= 50, premio: [3000, 'ultraball', 5] },
    { id: 'dex150', gruppo: 'impresa', icona: 'PORYGON', titolo: 'Grande collezionista', come: () => `Cattura 150 specie diverse. Ne hai ${presi()}.`,
      fatto: () => presi() >= 150, premio: [15000, 'ultraball', 15] },
    { id: 'cento', gruppo: 'impresa', icona: 'MACHOP', titolo: 'Cento sfide', come: () => `Batti 100 allenatori diversi. Sei a ${(stato.allenatoriBattuti || []).length}.`,
      fatto: () => (stato.allenatoriBattuti || []).length >= 100, premio: [10000, 'elisir', 3] },
    { id: 'nottambulo', gruppo: 'impresa', icona: 'NOCTOWL', titolo: 'Nottambulo', come: () => `Trova i segreti notturni di tutti i 12 paesi. Ne hai trovati ${Object.keys(SEGRETI_NOTTURNI).filter(Segreti.trovato).length}.`,
      fatto: () => Object.keys(SEGRETI_NOTTURNI).every(Segreti.trovato), premio: [20000, 'pietra_luna', 1] },
    { id: 'lega', gruppo: 'impresa', icona: 'DRAGONITE', titolo: 'Campione dei Castelli', come: 'Vinci la Lega Pokémon di Colonna.',
      fatto: () => f('legaCompletata'), premio: [20000, 'maxpozione', 5] },
    { id: 'simone', gruppo: 'impresa', icona: 'UMBREON', titolo: 'Il più forte di tutti', come: 'Dopo la Lega, batti l\'allenatore nascosto nel Boschetto segreto del Tuscolo.',
      fatto: () => f('il_solitario_sconfitto'), premio: [25000, 'revitalizzantemax', 5] },
    { id: 'mew', gruppo: 'impresa', icona: 'MEW', titolo: 'In cima alla Villa', come: 'Cattura Mew in cima a Villa Aldobrandini.',
      fatto: () => legCatturato(151), premio: [25000, 'elisir', 5] },
    { id: 'leggende', gruppo: 'impresa', icona: 'RAYQUAZA', titolo: 'Leggenda vivente', come: () => `Cattura tutti i ${LEGGENDARI_TIMBRO.length} leggendari. Ne hai ${LEGGENDARI_TIMBRO.filter(legCatturato).length}. Questo timbro non serve per il premio finale.`,
      fatto: () => LEGGENDARI_TIMBRO.every(legCatturato), premio: [50000, 'masterball', 1] },
    { id: 'finale', gruppo: 'impresa', icona: 'ARCANINE', titolo: 'Signore dei Castelli', come: () => `Il premio finale! Servono tutti gli altri timbri, tranne Leggenda vivente. Te ne mancano ${mancanti()}.`,
      fatto: () => mancanti() === 0, premio: [100000, 'masterball', 1] },
  ];

  const avuto = (id) => (stato.traguardi || []).includes(id);
  const mancanti = () => TRAGUARDI.filter(t => t.id !== 'finale' && t.id !== 'leggende' && !avuto(t.id)).length;
  // Mappe in cui non resta niente a terra: le segna js/map.js (_segnaMappaPulita).
  function mappaPulita(chiave) { return !!(stato.mappePulite && stato.mappePulite[chiave]); }
  const testoPremio = ([soldi, ogg, n]) => `₽ ${soldi.toLocaleString('it-IT')}${ogg ? ` e ${n > 1 ? n + '× ' : ''}${OGGETTI[ogg].nome}` : ''}`;

  // Assegna i timbri appena completi, coi loro premi. Si chiama spesso: non fa nulla se non c'è niente di nuovo.
  let avviso = null;
  function controlla() {
    if (!stato.flags || !stato.flags.starterScelto) return;
    if (!stato.traguardi) stato.traguardi = [];
    const nuovi = TRAGUARDI.filter(t => !avuto(t.id) && t.fatto());
    if (!nuovi.length) return;
    for (const t of nuovi) {
      stato.traguardi.push(t.id);
      const [soldi, ogg, n] = t.premio;
      stato.soldi = (stato.soldi || 0) + soldi;
      if (ogg) stato.zaino[ogg] = (stato.zaino[ogg] || 0) + n;
    }
    avviso = [...(avviso || []), ...nuovi];
    aggiornaHUD();
  }
  // Il messaggio aspetta che il giocatore sia libero (niente lotte o dialoghi aperti).
  async function avvisa() {
    if (!avviso || stato.incontroAttivo || dialogoInCorso) return;
    const nuovi = avviso;
    avviso = null;
    if (typeof Suoni !== 'undefined') Suoni.fai('se_select');
    const righe = nuovi.length > 3
      ? [`Hai già completato ${nuovi.length} timbri della raccolta!`, `In tutto hai vinto ₽ ${nuovi.reduce((s, t) => s + t.premio[0], 0).toLocaleString('it-IT')} e gli oggetti sono già nella Borsa.`]
      : nuovi.map(t => `Timbro "${t.titolo}"! Hai vinto ${testoPremio(t.premio)}.`);
    if (nuovi.some(t => t.id === 'finale')) righe.push('Hai riempito tutta la raccolta: da oggi sei il Signore dei Castelli!');
    else righe.push('Li trovi tutti in START, alla voce Timbri.');
    await mostraDialogo('🏆 Timbro!', righe);
    GameMap.sbloccaMovimento();
  }

  // Chiamata quando si batte un capopalestra (anche in rivincita).
  function capoBattuto(idPalestra) {
    if (Battle.mieiKO() > 0) return;
    if (!stato.palestreSenzaKO) stato.palestreSenzaKO = [];
    if (!stato.palestreSenzaKO.includes(idPalestra)) stato.palestreSenzaKO.push(idPalestra);
  }

  return { TRAGUARDI, avuto, controlla, avvisa, capoBattuto, testoPremio };
})();
