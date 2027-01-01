/* guida.js — I testi della GUIDA (menu Opzioni → Guida, 1 gen 2027).
   Ogni argomento: titolo, icona (Pokémon del box) e righe [etichetta, testo].
   L'etichetta è il quadratino giallo a sinistra; 'FRECCE' disegna le quattro frecce.
   "righe" può essere una funzione: così si mostra la situazione di chi gioca adesso.
   Se cambia una regola del gioco, si corregge qui. Il disegno è in GuidaScene (js/map.js). */
const GUIDA = [
  { titolo: 'Comandi', icona: 'PIKACHU', righe: [
    ['FRECCE', 'Ti muovi sulla mappa e nei menu.'],
    ['A', 'Parli, leggi i cartelli, raccogli gli oggetti e confermi.'],
    ['B', 'Tienilo premuto mentre cammini: corri! Nei menu torna indietro.'],
    ['START', 'Apre il menu: Pokédex, squadra, borsa, salvataggio e opzioni.'],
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
    ['TIPI', 'Ogni mossa ha un tipo: l\'acqua è forte sul fuoco, il fuoco sull\'erba, l\'erba sull\'acqua.'],
    ['PP', 'È quante volte puoi ancora usare una mossa. Si ricaricano al Centro Pokémon.'],
    ['KO', 'Se perdi tutta la squadra, riparti dall\'ultimo Centro Pokémon in cui ti sei curato.'],
  ] },
  { titolo: 'Catturare', icona: 'CATERPIE', righe: [
    ['1', 'Togli più PS che puoi al Pokémon selvatico, senza mandarlo KO.'],
    ['2', 'Addormentalo o paralizzalo: diventa molto più facile.'],
    ['3', 'Apri lo Zaino e lancia una Ball. Quelle più costose funzionano meglio.'],
    ['!', 'Non puoi catturare i Pokémon degli altri allenatori.'],
    ['BOX', 'Con 6 Pokémon in squadra, i nuovi vanno nel Box del PC.'],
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
    ['7', 'Giorni di gioco: dopo, molti allenatori battuti accettano la rivincita. Parlaci con A.'],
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
    ['MT', 'Insegna una mossa a un Pokémon. Si usa una volta sola: scegli bene!'],
    ['TIENI', 'Alcuni oggetti funzionano se li fai tenere a un Pokémon. Si danno dalla Borsa.'],
    ['BALL', 'Le Poké Ball per terra contengono oggetti: raccoglile con A.'],
  ] },
  { titolo: 'Giocare offline', icona: 'UMBREON', righe: [
    ['1', 'Vai in START, Opzioni, Gioca offline.'],
    ['2', 'Scarica il gioco con il Wi-Fi: poi funziona anche senza internet.'],
    ['!', 'Ogni tanto aprilo con internet acceso, così ricevi le novità.'],
  ] },
];
