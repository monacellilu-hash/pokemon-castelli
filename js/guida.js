/* guida.js — I testi della GUIDA (menu START → Guida, sotto Opzioni).
   Ogni argomento: titolo, icona (Pokémon del box) e righe [etichetta, testo].
   L'etichetta è il quadratino giallo a sinistra; 'FRECCE' disegna le quattro frecce.
   "righe" può essere una funzione: così si mostra la situazione di chi gioca adesso.
   "tipi: true" = la pagina interattiva dei tipi, calcolata da TABELLA_TIPI (js/data.js).
   Le pagine su pietre, scambi e amicizia si scrivono da sole leggendo EVOLUZIONI_DB
   (dati/evoluzioni.js) e POKE_MARKET (js/data.js): restano giuste se cambiano i negozi.
   Se cambia una regola del gioco, si corregge qui. Il disegno è in GuidaScene (js/map.js). */

// Nomi dei Pokémon che evolvono con pietre, scambi o amicizia (e di cosa diventano).
const GUIDA_NOMI = {
  25: 'Pikachu', 26: 'Raichu', 30: 'Nidorina', 31: 'Nidoqueen', 33: 'Nidorino', 34: 'Nidoking', 35: 'Clefairy', 36: 'Clefable',
  37: 'Vulpix', 38: 'Ninetales', 39: 'Jigglypuff', 40: 'Wigglytuff', 42: 'Golbat', 44: 'Gloom', 45: 'Vileplume', 58: 'Growlithe',
  59: 'Arcanine', 61: 'Poliwhirl', 62: 'Poliwrath', 64: 'Kadabra', 65: 'Alakazam', 67: 'Machoke', 68: 'Machamp', 70: 'Weepinbell',
  71: 'Victreebel', 75: 'Graveler', 76: 'Golem', 79: 'Slowpoke', 90: 'Shellder', 91: 'Cloyster', 93: 'Haunter', 94: 'Gengar',
  95: 'Onix', 102: 'Exeggcute', 103: 'Exeggutor', 113: 'Chansey', 117: 'Seadra', 120: 'Staryu', 121: 'Starmie', 123: 'Scyther',
  133: 'Eevee', 134: 'Vaporeon', 135: 'Jolteon', 136: 'Flareon', 137: 'Porygon', 169: 'Crobat', 172: 'Pichu', 173: 'Cleffa',
  174: 'Igglybuff', 175: 'Togepi', 176: 'Togetic', 182: 'Bellossom', 183: 'Marill', 186: 'Politoed', 191: 'Sunkern', 192: 'Sunflora',
  196: 'Espeon', 197: 'Umbreon', 199: 'Slowking', 208: 'Steelix', 212: 'Scizor', 230: 'Kingdra', 233: 'Porygon2', 242: 'Blissey',
  271: 'Lombre', 272: 'Ludicolo', 274: 'Nuzleaf', 275: 'Shiftry', 298: 'Azurill', 300: 'Skitty', 301: 'Delcatty', 349: 'Feebas',
  350: 'Milotic', 366: 'Clamperl', 367: 'Huntail', 368: 'Gorebyss',
};
// Tutte le evoluzioni di un certo metodo: [{ da, a, valore, condizione }]
function guidaEvoluzioni(metodo) {
  const r = [];
  for (const id of Object.keys(EVOLUZIONI_DB)) {
    for (const e of [].concat(EVOLUZIONI_DB[id])) {
      if (e.metodo === metodo) r.push({ da: GUIDA_NOMI[id] || `N. ${id}`, a: GUIDA_NOMI[e.idEvo] || `N. ${e.idEvo}`, valore: e.valore, condizione: e.condizione });
    }
  }
  return r;
}
const guidaCoppie = (lista) => lista.map(e => `${e.da} > ${e.a}`).join(', ') + '.';
// Le città in cui si compra un oggetto, nell'ordine del viaggio.
function guidaDove(chiave) {
  const posti = POKE_MARKET.filter((m, i) => m.merce.includes(chiave) && POKE_MARKET.findIndex(x => x.id === m.id) === i)
    .map(m => (m.comune === 'Grande Magazzino' ? 'Colonna' : m.comune.replace(' Catone', '').replace(' Laziale', '').replace(' di Roma', '')));
  return [...new Set(posti)].join(', ') + '.';
}
const GUIDA_PIETRE = [['FUOCO', 'pietra_fuoco'], ['ACQUA', 'pietra_acqua'], ['TUONO', 'pietra_tuono'], ['FOGLIA', 'pietra_foglia'], ['LUNA', 'pietra_luna'], ['SOLE', 'pietra_sole']];

const GUIDA = [
  { titolo: 'Comandi', icona: 'PIKACHU', righe: [
    ['FRECCE', 'Ti muovi sulla mappa e nei menu.'],
    ['A', 'Parli, leggi i cartelli, raccogli gli oggetti e confermi.'],
    ['B', 'Tienilo premuto mentre cammini: corri! Nei menu torna indietro.'],
    ['START', 'Apre il menu: Pokédex, squadra, borsa, salvataggio, opzioni e questa guida.'],
    ['SELECT', 'Usa la Bici o la Canna: scegli tu quale dalla Borsa, con Assegna.'],
  ] },
  { titolo: 'Salvare', icona: 'SNORLAX', righe: [
    ['!', 'Il gioco NON salva da solo. Salva spesso!'],
    ['1', 'Premi START, scegli Salva e poi SALVA PARTITA.'],
    ['2', 'Con "Esporta su file" tieni una copia di riserva, utile se cambi telefono.'],
    ['!', 'Se cancelli i dati del sito dal telefono, perdi i salvataggi.'],
  ] },
  { titolo: 'Il tasto x1 x2 x3', icona: 'JOLTEON', righe: [
    ['x1', 'Lotte a velocità normale.'],
    ['x2', 'Messaggi e animazioni delle lotte vanno al doppio.'],
    ['x3', 'Vanno al triplo: comodo quando ti alleni.'],
    ['!', 'Cambia solo le lotte, non la camminata. Per andare più veloce sulla mappa tieni premuto B.'],
  ] },
  { titolo: 'Le lotte', icona: 'MACHAMP', righe: [
    ['TOCCA', 'In lotta tocchi direttamente i pulsanti. Per mandare avanti i messaggi tocca un punto qualsiasi della zona blu.'],
    ['MOSSE', 'Le Fisiche usano l\'Attacco, le Speciali l\'Attacco Speciale. Quelle di Stato non fanno danni, ma aiutano.'],
    ['PP', 'È quante volte puoi ancora usare una mossa. Si ricaricano al Centro Pokémon.'],
    ['VELENO', 'Veleno e scottatura tolgono PS a ogni turno, sempre. Fuori dalla lotta il veleno si ferma a 1 PS e guarisce da solo.'],
    ['KO', 'Se perdi tutta la squadra, riparti dall\'ultimo Centro Pokémon in cui ti sei curato.'],
  ] },
  { titolo: 'I segnali in lotta', icona: 'SPINDA', righe: [
    ['ATT ▲2', 'Verde: statistica salita. Da 1 a 6: con 2 è il doppio.'],
    ['DIF ▼1', 'Rosso: scesa. Cambia Pokémon e torna normale.'],
    ['SIGLE', 'ATT Attacco, DIF Difesa, A.SP e D.SP le Speciali, VELOC Velocità, PREC Precisione, ELU Elusione.'],
    ['CNF', 'Confuso: una volta su tre si colpisce da solo.'],
    ['INF', 'Innamorato: metà delle volte non attacca.'],
    ['MAL', 'Maledetto: perde 1/4 dei PS a turno. Cambialo!'],
    ['STATI', 'PAR paralisi, VEL veleno, SCT scottatura, SON sonno, CON congelamento.'],
  ] },
  { titolo: 'Altre sigle in lotta', icona: 'SUDOWOODO', righe: [
    ['SOST', 'Sostituto: un pupazzo prende i colpi al posto del Pokémon.'],
    ['SEME', 'Parassiseme: ogni turno perde PS e li regala all\'avversario.'],
    ['CRIT', 'Focalenergia: molti più colpi critici.'],
    ['RAD', 'Radicamento: recupera PS ma non può uscire.'],
    ['BLOC', 'Intrappolato: non può scappare né cambiare.'],
    ['SBAD', 'Sta per addormentarsi. Cambialo e si salva!'],
    ['PROV BIS INIB', 'Provocato: solo attacchi. Bis: ripete la stessa mossa. Inibito: una mossa è bloccata.'],
    ['KO 3', 'Ultimocanto: quando arriva a zero va KO. Cambialo prima!'],
  ] },
  { titolo: 'Mosse furbe', icona: 'JIRACHI', righe: [
    ['PROVA', 'Molte mosse di Stato cambiano la lotta. Per sapere cosa fanno: START, Pokémon, pagina Mosse, poi A.'],
    ['Parassiseme', 'Perfetta contro chi ha tanti PS. Non va sui tipi Erba.'],
    ['Sostituto', 'Spendi un quarto dei PS e ti protegge anche da veleno e sonno.'],
    ['Desiderio', 'Cura al turno dopo, anche se nel frattempo cambi Pokémon.'],
    ['Staffetta', 'Alza le statistiche, poi passale a un compagno.'],
    ['Falsofinale', 'Lascia sempre 1 PS: la migliore per catturare.'],
    ['Boato', 'Fa scappare i selvatici e caccia via il Pokémon di un allenatore.'],
    ['POT.?', 'La potenza cambia ogni volta, per esempio con il peso, i PS o l\'amicizia.'],
  ] },
  { titolo: 'Palestre in Difficile', icona: 'MACHOP', righe: () => [
    ['QUANTI', 'In modalità Difficile entri solo con una parte della squadra: 3 Pokémon nelle prime quattro palestre, 4 a Rocca di Papa e Albano, 6 nelle ultime due.'],
    ['ORDINE', 'Il numero sulla scheda è l\'ordine: il Pokémon 1 parte per primo.'],
    ['FORTE QUI', 'Ha una mossa super efficace contro il tipo della palestra.'],
    ['DEBOLE QUI', 'Il tipo della palestra gli fa molto male. Rischia: tutte e due le cose.'],
    ['FUORI', 'Gli altri ti aspettano e tornano in squadra appena esci.'],
  ] },
  { titolo: 'Le Abilità', icona: 'GARDEVOIR', righe: [
    ['COSA', 'Ogni Pokémon ha un\'Abilità che lavora da sola, senza usare mosse.'],
    ['TARGA', 'Quando scatta, il suo nome appare in giallo di fianco al Pokémon.'],
    ['DOVE', 'START, Pokémon, scegli chi vuoi: la spiegazione è nella pagina Statistiche.'],
    ['BLOCCHI', 'Pedinombra, Trappoarena e Magnetismo non ti fanno scappare né cambiare Pokémon.'],
    ['ESEMPI', 'Prepotenza abbassa l\'Attacco di chi hai davanti. Levitazione evita le mosse Terra. Statico può paralizzare chi ti tocca.'],
    ['!', 'Alcune mosse, come Morso e Bottintesta, possono far tentennare: chi non ha ancora attaccato perde il turno.'],
  ] },
  { titolo: 'Super efficace e STAB', icona: 'CHARIZARD', righe: [
    ['x2', 'SUPER EFFICACE: danno doppio! Esempio: Acqua su Fuoco.'],
    ['x4', 'Se il nemico ha due tipi, deboli tutti e due. Esempio: Ghiaccio su Drago e Volante.'],
    ['x0,5', 'NON MOLTO EFFICACE: danno dimezzato, cambia mossa.'],
    ['x0', 'NESSUN EFFETTO: zero danni. Esempio: Elettro su Terra.'],
    ['STAB', 'Mossa dello stesso tipo di chi la usa: +50% di danno. Charmander ce l\'ha con le mosse Fuoco, non con le Normale.'],
    ['TOP', 'STAB più super efficace fa danno triplo!'],
  ] },
  { titolo: 'Tipi forti e deboli', icona: 'EEVEE', tipi: true },
  { titolo: 'Catturare', icona: 'CATERPIE', righe: [
    ['1', 'Trova un Pokémon selvatico: nell\'erba alta, nelle grotte o sull\'acqua.'],
    ['2', 'Togligli più PS che puoi, senza mandarlo KO.'],
    ['3', 'Addormentalo: è molto più facile! Aiutano anche paralisi, veleno e scottatura.'],
    ['4', 'Tocca Zaino e lancia una Ball. Se si libera, riprova: capita!'],
    ['BALL', 'Dalla meno alla più forte: Poké, Super, Ultra. La Master Ball non sbaglia mai.'],
    ['BOX', 'Con 6 Pokémon in squadra, il nuovo va nel Box.'],
    ['!', 'Non puoi catturare i Pokémon degli allenatori.'],
  ] },
  { titolo: 'Potenza Pokémon (BST)', icona: 'DRAGONITE', righe: [
    ['BST', 'È la somma delle 6 statistiche di base: PS, Attacco, Difesa, Attacco e Difesa Speciale, Velocità.'],
    ['PIÙ', 'Più BST = più forza. A parità di livello vince quasi sempre chi ce l\'ha più alto.'],
    ['DOVE', 'START, Pokédex, poi A su un Pokémon già visto: trovi la Potenza e le 6 statistiche.'],
    ['200-350', 'Debole, di solito deve ancora evolversi. Caterpie 195, Pikachu 320.'],
    ['400-500', 'Buono. Chansey 450, Shuckle 505.'],
    ['530+', 'Forte. Charizard 534, Arcanine 555, Dragonite 600. I leggendari come Mewtwo arrivano a 680.'],
    ['!', 'Evolvere alza la Potenza: Magikarp 200, Gyarados 540! Contano anche i tipi e le mosse.'],
  ] },
  { titolo: 'Pietre: dove trovarle', icona: 'CLEFAIRY', righe: () => [
    ['2', 'Da Marino in poi molti market hanno DUE venditori: uno ha Ball e pozioni, l\'altro pietre e oggetti rari.'],
    ...GUIDA_PIETRE.map(([nome, chiave]) => [nome, `${guidaDove(chiave)} ${OGGETTI[chiave].prezzo}₽`]),
  ] },
  { titolo: 'Pietre: come si usano', icona: 'EEVEE', righe: [
    ['1', 'Compra la pietra giusta (chi evolve con cosa è nella pagina dopo). A Colonna stanno al 4° piano del Grande Magazzino.'],
    ['2', 'Premi START e apri la Borsa. Scegli la pietra e premi A.'],
    ['3', 'Scegli il Pokémon: si evolve subito, a qualsiasi livello.'],
    ['!', 'Se la pietra non va bene per quel Pokémon, il gioco te lo dice e non la perdi.'],
    ['!', 'La pietra si usa una volta sola, e non si torna indietro.'],
  ] },
  { titolo: 'Pietre: chi evolve', icona: 'NINETALES', righe: () =>
    GUIDA_PIETRE.map(([nome, chiave]) => [nome, guidaCoppie(guidaEvoluzioni('pietra').filter(e => e.valore === chiave))]) },
  { titolo: 'Evolversi per amicizia', icona: 'TOGEPI', righe: () => {
    const tutti = guidaEvoluzioni('felicita'), ora = (e) => ({ giorno: ' di giorno', notte: ' di notte' }[e.condizione] || '');
    return [
      ['COS\'È', 'Alcuni Pokémon evolvono quando ti vogliono molto bene.'],
      ['CUORI', 'Apri il Pokémon da START: con 5 cuori pieni è pronto.'],
      ['COME', 'L\'amicizia cresce a ogni livello preso: dopo circa 30 livelli con te, evolve da solo mentre sale.'],
      ['PRIMA', `Con la ${OGGETTI.caramella_felicita.nome} fai in fretta: ne bastano 3, poi sali di un livello. La vende il secondo venditore di ${guidaDove('caramella_felicita')}`],
      ['CHI', tutti.filter(e => !e.condizione).map(e => `${e.da} > ${e.a}`).join(', ') + '.'],
      ['EEVEE', tutti.filter(e => e.condizione).map(e => `${e.a}${ora(e)}`).join(', ') + '. Conta l\'ora in cui sale di livello: il giorno va dalle 6 alle 21.'],
    ];
  } },
  { titolo: 'Evolversi per scambio', icona: 'GENGAR', righe: () => {
    const tutti = guidaEvoluzioni('scambio');
    return [
      ['CHI', 'Nel Centro Pokémon, sulla destra, c\'è il Mercante degli Scambi: fa evolvere chi di solito va scambiato con un amico. È gratis!'],
      ['DOVE', 'In tutti i Centri Pokémon da Marino a Genzano.'],
      ['COME', 'Metti il Pokémon in squadra, parla col Mercante e rispondi Sì.'],
      ['SUBITO', guidaCoppie(tutti.filter(e => !e.valore))],
      ['ALTRI', 'Alcuni devono anche TENERE un oggetto: vedi la pagina dopo.'],
      ['INFO', 'A Colonna vendono la Pietra Scambio: fa lo stesso lavoro dove vuoi tu.'],
    ];
  } },
  { titolo: 'Scambio con oggetto', icona: 'STEELIX', righe: () => {
    const tutti = guidaEvoluzioni('scambio').filter(e => e.valore);
    return [
      ['COME', 'Dai l\'oggetto al Pokémon dalla Borsa, poi parla col Mercante degli Scambi.'],
      ...[...new Set(tutti.map(e => e.valore))].map(v => [{ patroclo: 'PATROC.', rivestimetallo: 'METALLO', squamadragone: 'SQUAMA', upgrade: 'UPGRADE', dente_oscuro: 'DENTE', conchigliamutante: 'CONCH.' }[v] || 'OGGETTO',
        `${OGGETTI[v].nome}: ${guidaCoppie(tutti.filter(e => e.valore === v))} ${guidaDove(v)}`]),
    ];
  } },
  { titolo: 'Level cap', icona: 'DRAGONAIR', righe: () => {
    const cap = stato.levelCap || 100;
    if (stato.difficolta === 'facile') return [
      ['TU', 'Giochi in modalità Facile: nessun limite, i Pokémon salgono fino al livello 100.'],
      ['INFO', 'In modalità Difficile c\'è un livello massimo che si alza a ogni medaglia.'],
    ];
    return [
      ['TU', cap > 100 ? 'Hai tolto ogni limite: puoi arrivare al livello 100!' : `Adesso i tuoi Pokémon possono arrivare al livello ${cap - 1}.`],
      ['COS\'È', 'È il livello massimo che possono raggiungere. Arrivati lì non prendono più esperienza.'],
      ['COME', 'Sale ogni volta che vinci una medaglia, e poi ancora battendo la Lega.'],
      ['PERCHÉ', 'Così i Capipalestra restano forti: per vincere contano la squadra e le mosse, non solo i livelli.'],
    ];
  } },
  { titolo: 'Esperienza condivisa', icona: 'KANGASKHAN', righe: () => [
    ['ORA', stato.opzioni && stato.opzioni.expCondivisa ? 'È attiva.' : 'È spenta.'],
    ['SÌ', 'Anche chi resta in panchina prende il 55% dell\'esperienza. Chi è KO non prende niente.'],
    ['NO', 'L\'esperienza va solo a chi combatte.'],
    ['DOVE', 'La accendi e la spegni quando vuoi: START, Opzioni.'],
  ] },
  { titolo: 'Pokédex', icona: 'PORYGON', righe: () => {
    const voci = Object.values(stato.pokedex || {});
    return [
      ['TU', `Visti: ${voci.filter(v => v && v.visto).length}. Catturati: ${voci.filter(v => v && v.catturato).length}. In tutto sono 386.`],
      ['VISTI', 'Basta incontrarli in una lotta.'],
      ['PRESI', 'La Poké Ball accanto al nome vuol dire che lo hai catturato.'],
      ['A', 'Su un Pokémon già visto apre la sua scheda.'],
      ['FRECCE', 'Su e giù cambi Pokémon, a destra e a sinistra cambi pagina.'],
    ];
  } },
  { titolo: 'Giorno e notte', icona: 'HOOTHOOT', righe: () => [
    ['ORA', `Adesso sono le ${formatOrario(stato.tempo.minuti)} del giorno ${stato.tempo.giorno}: ${{ mattina: 'è mattina', pomeriggio: 'è pomeriggio', sera: 'è sera', notte: 'è notte' }[fasciaOraria(stato.tempo.minuti)]}.`],
    ['PASSI', 'Il tempo passa mentre cammini. Se stai fermo, l\'orologio si ferma.'],
    ['GIORNO', 'Mattina dalle 6, pomeriggio dalle 12, sera dalle 18.'],
    ['NOTTE', 'Dalle 21 alle 6 cala il buio. In molte zone trovi Pokémon diversi: se ne cerchi uno, prova a entrambe le ore.'],
    ['EEVEE', 'Con tanta amicizia diventa Espeon di giorno e Umbreon di notte.'],
    ['DORMI', 'Al PC del Centro Pokémon scegli a che ora svegliarti: così decidi tu se è giorno o notte.'],
  ] },
  { titolo: 'Segreti notturni', icona: 'HOOTHOOT', righe: [
    ['QUANDO', 'Dalle 21 alle 6, in ogni paese c\'è qualcosa o qualcuno che di giorno non si vede.'],
    ['COSA', 'Un Pokémon raro, un regalo o uno scambio. Parlaci con A.'],
    ['DOVE', 'Negli angoli più tranquilli. START, Timbri: su ogni paese c\'è un indizio.'],
    ['SE SCAPPA', 'Un Pokémon notturno sfuggito o messo KO torna la notte dopo, finché non lo catturi.'],
    ['ASPETTA', 'Dal PC di un Centro Pokémon puoi dormire fino alle 21.'],
  ] },
  { titolo: 'I Timbri', icona: 'ARCANINE', righe: [
    ['COSA', 'Una raccolta di 30 imprese. La trovi in START, alla voce Timbri.'],
    ['PAESI', 'Trova il segreto notturno e raccogli tutti gli oggetti a terra del paese.'],
    ['PALESTRE', 'Batti il Capopalestra senza che nessuno dei tuoi vada KO. Dopo 7 giorni puoi chiedere la rivincita.'],
    ['PREMI', 'Ogni timbro dà soldi e spesso oggetti: arrivano da soli nella Borsa.'],
    ['FINALE', 'Con tutti i timbri (i leggendari non servono) diventi Signore dei Castelli, con un gran premio.'],
  ] },
  { titolo: 'Il meteo', icona: 'CASTFORM', righe: () => [
    ['ORA', { sole: 'Dove sei adesso splende un sole forte.', pioggia: 'Dove sei adesso piove.', grandine: 'Dove sei adesso grandina.', sabbia: 'Dove sei adesso c\'è una tempesta di sabbia.' }[(stato.meteo || {}).tipo] || 'Dove sei adesso il tempo è normale.'],
    ['CAMBIA', 'All\'aperto il tempo cambia ogni qualche ora, e vale anche nelle lotte. Al chiuso non conta.'],
    ['SOLE', 'Mosse Fuoco più forti della metà, mosse Acqua dimezzate. Mai di notte.'],
    ['PIOGGIA', 'Il contrario: mosse Acqua più forti della metà, mosse Fuoco dimezzate.'],
    ['GRANDINE', 'Ogni turno toglie un po\' di PS a tutti, tranne ai Pokémon Ghiaccio. A Monte Cavo c\'è sempre.'],
    ['SABBIA', 'Ogni turno toglie un po\' di PS a tutti, tranne a Roccia, Terra e Acciaio.'],
    ['MOSSE', 'Alcune mosse cambiano il meteo per 5 turni, per esempio Pioggiadanza.'],
  ] },
  { titolo: 'Centro Pokémon e PC', icona: 'CHANSEY', righe: [
    ['CURA', 'Parla con l\'infermiera: rimette in forma tutta la squadra, gratis.'],
    ['BOX', 'Al PC depositi e riprendi i Pokémon.'],
    ['DORMI', 'Sempre al PC: curi la squadra e scegli a che ora svegliarti.'],
    ['ORA', 'Il tempo passa mentre cammini. Di giorno e di notte puoi trovare Pokémon diversi.'],
  ] },
  { titolo: 'Palestre e allenatori', icona: 'ONIX', righe: () => [
    ['8', 'Le palestre: ognuna dà una medaglia. Con tutte e 8 si apre la strada per la Lega.'],
    ...(stato.difficolta === 'facile' ? [] : [['SQUADRA', 'In Difficile entri in palestra con pochi Pokémon: 3 nelle prime quattro, 4 a Rocca di Papa e Albano, 6 nelle ultime due.']]),
    ['ENIGMA', 'Ogni palestra ha un rompicapo da risolvere per arrivare al Capopalestra.'],
  ] },
  { titolo: 'Risfidare gli allenatori', icona: 'HITMONCHAN', righe: [
    ['7', 'Giorni di gioco: tanti ne devono passare da quando lo hai battuto.'],
    ['A', 'Torna da lui e parlaci. Se è pronto ti chiede la rivincita: scegli Sì.'],
    ['LV', 'La sua squadra è la stessa, ma molto più forte: i livelli salgono della metà. Un Lv.20 diventa Lv.30!'],
    ['PREMIO', 'Metà dei soldi, ma più esperienza. Poi aspetti altri 7 giorni.'],
    ['CHI', 'Allenatori di strada e Capipalestra. Non il rivale, i boss della storia e gli altri allenatori delle palestre.'],
    ['LEGA', 'Nessuna attesa: la rifai da capo ogni volta che entri.'],
    ['DORMI', 'Vuoi far passare i giorni in fretta? Dormi al PC del Centro Pokémon.'],
  ] },
  { titolo: 'MN e ostacoli', icona: 'LAPRAS', righe: [
    ['MN', 'Sono mosse speciali che aprono nuove strade. Le ricevi andando avanti nella storia.'],
    ['FUMETTO', 'Vedi un fumetto con un disegno sopra una persona? Ha una MN pronta per te: parlaci!'],
    ['TAGLIO', 'Abbatte gli alberelli.'],
    ['ROCCIA', 'Spaccaroccia rompe le rocce crepate.'],
    ['FORZA', 'Sposta i massi.'],
    ['SURF', 'Ti porta sull\'acqua.'],
    ['CASCATA', 'Ti fa risalire le cascate.'],
  ] },
  { titolo: 'Pescare', icona: 'MAGIKARP', righe: [
    ['DOVE', 'Solo nell\'acqua dove si può usare Surf: laghi, fiumi e stagni grandi.'],
    ['USA', 'Guarda verso l\'acqua, apri la Borsa, scegli la Canna e poi Usa.'],
    ['SELECT', 'Con Assegna la Canna va sul tasto SELECT: la lanci senza aprire la Borsa.'],
    ['!', 'Aspetta i puntini. Quando appare il "!" premi subito A: troppo presto o troppo tardi e scappa.'],
    ['CHI', 'Ogni lago ha i suoi Pokémon. Con più medaglie ne abboccano di più forti e più rari.'],
  ] },
  { titolo: 'Mappa, Volo e obiettivo', icona: 'PIDGEOT', righe: [
    ['START', 'In questo menu trovi sempre il prossimo obiettivo, con cosa fare e da dove passare: se ti perdi, guarda lì.'],
    ['MAPPA', 'Sta nella Borsa, fra gli oggetti importanti. La bandierina ti dice dove andare.'],
    ['VOLO', 'Con la MN Volo appare un pulsante sullo schermo: torni subito nelle città già visitate.'],
  ] },
  { titolo: 'Oggetti utili', icona: 'MEOWTH', righe: [
    ['REPEL', 'Con il Repellente attivo non incontri selvatici per un po\' di passi. Quando ne hai uno, trovi il pulsante sullo schermo.'],
    ['MT', 'Insegna una mossa a un Pokémon. Si usa una volta sola! Quando scegli quale dimenticare, leggi cosa fa ogni mossa.'],
    ['TIENI', 'Alcuni oggetti funzionano se li fai tenere a un Pokémon. Si danno dalla Borsa.'],
    ['BALL', 'Le Poké Ball per terra contengono oggetti: raccoglile con A.'],
  ] },
  { titolo: 'Classifica mondiale', icona: 'DRAGONITE', righe: [
    ['ACCOUNT', 'Quando vinci la Lega puoi creare un account: un nome unico e una password, niente email. Segnati la password: non si recupera.'],
    ['ALBO', 'L\'Albo d\'oro: il posto della tua prima vittoria, con la squadra di quel giorno. È tuo per sempre.'],
    ['VETERANI', 'Chi ha vinto la Lega più volte. Qui puoi salire ogni volta che rivinci.'],
    ['DOVE', 'Nel PC di ogni Centro Pokémon. ◀▶ cambia pagina, A apre il tuo account.'],
    ['TELEFONO', 'Hai cambiato telefono? Premi A, scegli Ho già un account ed entra: ritrovi il tuo posto.'],
    ['OFFLINE', 'Hai vinto senza internet? La vittoria parte da sola appena torna la rete.'],
  ] },
  { titolo: 'Giocare offline', icona: 'UMBREON', righe: [
    ['1', 'Vai in START, Opzioni, Gioca offline.'],
    ['2', 'Scarica il gioco con il Wi-Fi: poi funziona anche senza internet.'],
    ['!', 'Ogni tanto aprilo con internet acceso, così ricevi le novità.'],
  ] },
];
