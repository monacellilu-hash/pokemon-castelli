/* guida.js — I testi della GUIDA (menu START → Guida, sotto Opzioni).
   Ogni argomento: titolo, icona (Pokémon del box) e righe [etichetta, testo].
   L'etichetta è il quadratino giallo a sinistra; 'FRECCE' disegna le quattro frecce.
   "righe" può essere una funzione: così si mostra la situazione di chi gioca adesso.
   "tipi: true" = la pagina interattiva dei tipi, calcolata da TABELLA_TIPI (js/data.js).
   Se cambia una regola del gioco, si corregge qui. Il disegno è in GuidaScene (js/map.js). */
const GUIDA = [
  { titolo: 'Comandi', icona: 'PIKACHU', righe: [
    ['FRECCE', 'Ti muovi sulla mappa e nei menu.'],
    ['A', 'Parli, leggi i cartelli, raccogli gli oggetti e confermi.'],
    ['B', 'Tienilo premuto mentre cammini: corri! Nei menu torna indietro.'],
    ['START', 'Apre il menu: Pokédex, squadra, borsa, salvataggio, opzioni e questa guida.'],
    ['SELECT', 'Sali e scendi dalla bici, quando ce l\'hai. Solo all\'aperto.'],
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
    ['KO', 'Se perdi tutta la squadra, riparti dall\'ultimo Centro Pokémon in cui ti sei curato.'],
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
    ['TAGLIO', 'Abbatte gli alberelli.'],
    ['ROCCIA', 'Spaccaroccia rompe le rocce crepate.'],
    ['FORZA', 'Sposta i massi.'],
    ['SURF', 'Ti porta sull\'acqua.'],
    ['CASCATA', 'Ti fa risalire le cascate.'],
  ] },
  { titolo: 'Mappa, Volo e obiettivo', icona: 'PIDGEOT', righe: [
    ['START', 'In questo menu trovi sempre il prossimo obiettivo: se ti perdi, guarda lì.'],
    ['MAPPA', 'Sta nella Borsa, fra gli oggetti importanti. La bandierina ti dice dove andare.'],
    ['VOLO', 'Con la MN Volo appare un pulsante sullo schermo: torni subito nelle città già visitate.'],
  ] },
  { titolo: 'Oggetti utili', icona: 'MEOWTH', righe: [
    ['REPEL', 'Con il Repellente attivo non incontri selvatici per un po\' di passi. Quando ne hai uno, trovi il pulsante sullo schermo.'],
    ['MT', 'Insegna una mossa a un Pokémon. Si usa una volta sola! Quando scegli quale dimenticare, leggi cosa fa ogni mossa.'],
    ['TIENI', 'Alcuni oggetti funzionano se li fai tenere a un Pokémon. Si danno dalla Borsa.'],
    ['BALL', 'Le Poké Ball per terra contengono oggetti: raccoglile con A.'],
  ] },
  { titolo: 'Giocare offline', icona: 'UMBREON', righe: [
    ['1', 'Vai in START, Opzioni, Gioca offline.'],
    ['2', 'Scarica il gioco con il Wi-Fi: poi funziona anche senza internet.'],
    ['!', 'Ogni tanto aprilo con internet acceso, così ricevi le novità.'],
  ] },
];
