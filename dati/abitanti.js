/* dati/abitanti.js — Gli abitanti dei Castelli (31 dic 2026).
   Sono i ~180 NPC di case, piazze, percorsi e Zona Safari che prima non avevano
   una scheda: figura a caso e una battuta pescata da dati/filler_npc.js, spesso
   di qualcun altro (il "Vecchietto" con la faccia di un bambino).
   Qui ognuno ha figura, nome e battuta sue; chi abita la stessa casa è una famiglia.
   Formato: 'id oggetto Tiled': ['sprite', 'Nome', 'riga 1', 'riga 2', ...]
   La direzione e il movimento restano quelli scritti in Tiled.
   Caricato DOPO dati/npc.js: se un id ha già la sua scheda lì, vince quella. */

const ABITANTI_CASTELLI = {

  // ── ROMA, BORGATA / case generiche ──
  'npc_casa5_1': ['NPC 19', 'Walter', 'Dal balcone si vede la metro. La mia Meowth conta i treni, giuro.'],
  'npc_casa5_2': ['NPC 04', 'Ornella', 'Se torni dai Castelli portami una pagnotta di Genzano, che qui il pane è tutta un\'altra cosa.'],
  'npc_casa6_1': ['NPC 27', 'Giancarlo', 'Il segreto per non perdere? Salvare prima della Palestra. Lo dico per esperienza.'],
  'npc_casa7_1': ['NPC 10', 'Nonno Gino', 'Ho girato tutti i Castelli a piedi, prima che inventassero le Scarpe da corsa.'],
  'npc_casa7_2': ['NPC 11', 'Nonna Lella', 'Mio marito racconta sempre la stessa storia. Annuisci e sorridi: io lo faccio da cinquant\'anni.'],
  'npc_casa8_1': ['NPC 22', 'Tiziana', 'Ho messo le tende nuove e il gatto le ha già bocciate.'],
  'npc_casadoppia_luxury_1': ['trainer_GENTLEMAN', 'Commendator Righi', 'Benvenuto. La casa è grande, ma il divano buono non si tocca.'],
  'npc_casadoppia_luxury_2': ['trainer_LADY', 'Signora Righi', 'Stasera abbiamo ospiti. Come ogni sera, del resto.'],
  'npc_casadoppia_luxury_3': ['trainer_YOUNGSTER', 'Leonardo', 'Papà voleva regalarmi un Persian. Io volevo un Rattata. Ho vinto io.'],
  'npc_casadoppia_luxury_4': ['NPC 09', 'Il cuoco', 'Dodici coperti per le otto. E il Munchlax di casa si è già mangiato l\'antipasto.'],
  'npc_casadoppia_luxury_5': ['NPC 07', 'Il giardiniere', 'Un Oddish in giardino è una benedizione, dieci sono un problema.'],
  'npc_casadoppia_luxury_6': ['trainer_BEAUTY', 'Ludovica', 'Sto scegliendo il vestito in tinta con il mio Vulpix. È più difficile di quanto sembri.'],
  'npc_casadoppia_luxury_7': ['NPC 21', 'Un cugino', 'Sono passato per un saluto. Era martedì scorso.'],
  'npc_casadoppia_luxury_8': ['NPC 18', 'Il nonno Righi', 'Questa casa l\'ho comprata io, sai? Loro l\'hanno solo riempita di lampadari.'],
  'npc_casadoppia_luxury_9': ['NPC 11', 'La zia Ernesta', 'Siediti, caro, e raccontami: quanti Pokémon hai visto finora?'],
  'npc_casadoppia_luxury_10': ['NPC 22', 'La governante', 'Se hai le scarpe sporche di fango, resta sul tappeto dell\'ingresso. Grazie.'],

  // ── VERSO FRASCATI (Percorso 2) ──
  'npc_percorso_2_casapiccola_1_1': ['NPC 11', 'Nonna Agnese', 'Le castagne si incidono prima di metterle sul fuoco, se no scoppiano. Come certi Voltorb.'],
  'npc_percorso_2_casapiccola_1_2': ['NPC 17', 'Fulvio', 'Vivere sulla strada tra Frascati e Grottaferrata ha un vantaggio: passano tutti, prima o poi.'],
  'npc_percorso_2_casapiccola_1_3': ['NPC 04', 'Donatella', 'Mia suocera fa da mangiare per sei. Siamo in tre. Hai fame?'],
  'npc_percorso_2_casapiccola_2_1': ['NPC 28', 'Miriam', 'La notte sento gli Hoothoot nel castagneto. Meglio di una ninna nanna.'],
  'npc_percorso_2_casapiccola_2_2': ['NPC 29', 'Sergio', 'Contro Igino, a Grottaferrata, i miei Pokémon Lotta non hanno toccato palla. Impara dai miei errori.'],
  'npc_percorso_2_casapiccola_2_3': ['NPC 02', 'Tommasino', 'Ho trovato un Caterpie in giardino! Mamma dice che può restare finché non mangia il basilico.'],

  // ── FRASCATI, case del centro ──
  'npc_frascati_centro_casa2_1_1': ['NPC 11', 'Nonna Ada', 'La pupazza frascatana ha tre seni: due per il latte e uno per il vino. Non guardare me, è la tradizione!'],
  'npc_frascati_centro_casa2_1_2': ['NPC 06', 'Zio Quinto', 'Il vino nuovo si assaggia a novembre. Io mi porto avanti da settembre.'],
  'npc_frascati_centro_casa2_1_3': ['NPC 19', 'Edoardo', 'Lavoro in vigna con Donnie. In palestra non fa sconti nemmeno a noi, figurati a te.', 'Prima di sfidarlo dai un\'occhiata alla Guida, in START: ti dice come capire i Pokémon più forti.'],
  'npc_frascati_centro_casa2_1_4': ['NPC 04', 'Raffaella', 'Siamo in cinque in due stanze, più un Bellsprout. Lui almeno sta fermo.'],
  'npc_frascati_centro_casa2_1_5': ['NPC 02', 'Pietruccio', 'Il Bellsprout l\'ho chiamato Spaghetto. Papà voleva chiamarlo Tralcio, ma Spaghetto è meglio.'],
  'npc_frascati_centro_casa2_2_1': ['NPC 25', 'Alessio', 'Ho provato a battere Donnie con il mio Poliwag. Non chiedermi com\'è finita.'],
  'npc_frascati_centro_casa2_2_2': ['NPC 26', 'Martina', 'Mio fratello non studia mai i tipi. Acqua contro Erba, ti rendi conto?', 'Basta aprire la Guida, nel menu START: c\'è la pagina con tutti i tipi forti e deboli.'],
  'npc_frascati_centro_casa2_2_3': ['NPC 27', 'Augusto', 'Dalla finestra vedo Roma fino al mare, quando il cielo è pulito. Non la cambierei con un castello.'],
  'npc_frascati_centro_casa2_2_4': ['NPC 28', 'Noemi', 'Quando i ragazzi litigano per il telecomando, il nostro Growlithe si siede sopra e chiude la questione.'],
  'npc_frascati_centro_casa2_2_5': ['NPC 10', 'Nonno Righetto', 'Ho visto la Villa Aldobrandini aperta una volta sola, da ragazzo. L\'acqua delle fontane suonava.'],
  'npc_frascati_centro_casa3_1_1': ['NPC 07', 'Saverio', 'Aggiusto botti da trent\'anni. Una buona botte è come un buon Pokémon: ci vuole pazienza.'],
  'npc_frascati_centro_casa4_1_1': ['NPC 03', 'Gianmarco', 'Appena finisco i compiti parto anche io per le otto Palestre. Me ne mancano solo... quaranta pagine.'],
  'npc_frascati_centro_casa4_1_2': ['NPC 22', 'Lorella', 'Hai le Pozioni? Le Ball? L\'Antidoto? Scusa, è che ho un figlio che vuole partire.'],
  'npc_frascati_centro_casa4_2_1': ['NPC 14', 'Signora Ersilia', 'Affitto camere ai turisti. Cercano tutti la Villa, e trovano tutti la porchetta.'],
  'npc_frascati_centro_casa4_2_2': ['NPC 15', 'Geometra Pavoni', 'Sono qui per misurare la collina del Tuscolo. Le rovine non stanno mai dove dice la mappa.'],
  'npc_frascati_centro_casapiccola_1_1': ['NPC 30', 'Sofia', 'Colleziono foglie. Quella di Chikorita me l\'ha regalata Chikorita, eh, non l\'ho staccata.'],
  'npc_frascati_centro_casapiccola_1_2': ['NPC 09', 'Papà Oreste', 'Faccio il cuoco in fraschetta. Stasera coda alla vaccara, e no: di vaccara, non di Slowpoke.'],
  'npc_frascati_centro_casapiccola_1_3': ['NPC 18', 'Nonno Fernando', 'Gioco a briscola con il mio Kadabra. Vince sempre lui, chissà come fa.'],
  'npc_frascati_centro_casapiccola_2_1': ['NPC 19', 'Loris', 'Turno di notte al forno. Se russo, non è lo Snorlax: sono io.'],
  'npc_frascati_centro_casapiccola_2_2': ['trainer_LASS', 'Camilletta', 'Mi chiamo come la Capopalestra di Genzano! Però io preferisco i Pokémon coccolosi.'],
  'npc_frascati_centro_casapiccola_2_3': ['NPC 04', 'Rossana', 'Parla piano, per favore: mio marito ha fatto il pane tutta la notte.'],

  // ── GROTTAFERRATA ──
  'gdf_Montecavo': ['GdF_grunt_uomo', 'Recluta GdF', 'Strada chiusa per ordine del Comandante. Tre Medaglie, o fai dietrofront.'],
  'npc_grottaferrata_casa3_1_1': ['NPC 27', 'Emanuele', 'Suono l\'organo in Abbazia. L\'unico pubblico che non tossisce mai è il Natu sul cornicione.'],
  'npc_grottaferrata_casa3_2_1': ['NPC 10', 'Nonno Basilio', 'La Fiera di Grottaferrata si fa da più di quattrocento anni. E io mi ricordo quasi tutte le edizioni.'],
  'npc_grottaferrata_casa4_1_1': ['NPC 21', 'Dottor Livi', 'Restauro manoscritti dell\'Abbazia. In uno, del Mille e rotti, c\'è disegnato un Xatu. Preciso identico.'],
  'npc_grottaferrata_casa4_1_2': ['NPC 22', 'Costanza', 'Mio marito parla solo di pergamene. Il mio Espeon almeno finge di ascoltarlo.'],
  'npc_grottaferrata_casa4_2_1': ['NPC 06', 'Cesare il fornaio', 'Pizza bianca appena sfornata! Guarda come drizza le orecchie il tuo Pokémon.'],
  'npc_grottaferrata_casa4_2_2': ['NPC 07', 'Mauro', 'In Palestra ci sono barriere che non si vedono. Mio cugino ci ha lasciato due denti... no, scherzo. Uno.'],

  // ── MARINO, paese ──
  'marino_npc_1': ['NPC 10', 'Nonno Checco', 'Alla Sagra dell\'Uva, la prima domenica d\'ottobre, questa fontana butta vino. Vino vero!', 'L\'anno scorso un Magikarp ci è caduto dentro. È uscito che cantava.'],
  'marino_npc_2': ['trainer_BEAUTY', 'Turista', 'Fermo lì, non ti muovere! ...Ecco: Fontana dei Quattro Mori, con allenatore. Foto perfetta.'],
  'marino_npc_3': ['NPC 21', 'Professor Ascani', 'Palazzo Colonna, sede del Comune. I Colonna tornarono da Lepanto con tanta gloria e pochissima voglia di fare scale.'],
  'marino_npc_4': ['NPC 04', 'Marisa', 'Per la medaglia di Marino passa da Matilde: i Pokémon Acqua li tratta come figli.', 'Se hai qualcosa di tipo Erba o Elettro, è il momento di tirarlo fuori.'],
  'marino_npc_5': ['trainer_YOUNGCOUPLE_2', 'Giada', 'Da qui il lago sembra uno specchio. Sono salita per una foto e sono rimasta tutto il pomeriggio.'],
  'marino_npc_6': ['NPC 16', 'Infermiera in pausa', 'Cinque minuti d\'aria e rientro. Dentro, la mia collega ti cura la squadra gratis.'],
  'marino_npc_7': ['NPC 28', 'Loredana', 'Esco con due buste e torno sempre a prendere la cosa che ho dimenticato. Oggi: i Repellenti.'],
  'marino_npc_8': ['trainer_FISHERMAN', 'Nello il vignarolo', 'Malvasia e Trebbiano, filari esposti a mezzogiorno. La vendemmia si fa a mano: i Bellsprout reggono le ceste.'],
  'marino_npc_9': ['NPC 03', 'Lele', 'Aiuto Nello con le vigne. Lui dice che imparo il mestiere, io dico che porto le cassette.', 'Se vai a Castel Gandolfo, lì c\'è chi insegna a spaccare le rocce: ma prima ci vuole la medaglia di Monte Porzio.'],
  'marino_npc_10': ['NPC 11', 'Sora Cesira', 'In questo vicolo ci si parla da una finestra all\'altra. Il telefono qui non ha mai attecchito.'],
  'marino_npc_11': ['trainer_TWINS', 'Bice', 'Giochiamo a nascondino! Il mio Wooper si nasconde sempre nella pozzanghera. Sempre.'],
  'marino_npc_12': ['NPC 27', 'Stefano', 'Dal Percorso 5 non si passa: c\'è uno Snorlax che russa in mezzo alla strada.', 'Si gira dal Tunnel Roccioso, a nord-est di Castel Gandolfo, sopra Via dei Laghi.'],
  'marino_npc_13': ['NPC 22', 'Lidia', 'Da quassù sento tutto quello che succede in piazza. Non che io ascolti, eh.'],
  'marino_npc_14': ['NPC 18', 'Sor Gaetano', 'Il peperino delle case viene dalle cave qui sotto. Pietra di vulcano: ci dormono bene i Geodude.'],
  'marino_npc_15': ['trainer_LASS', 'Irene', 'Il corso è tutto in salita. O tutto in discesa. Dipende da quanto è pesante lo zaino.'],

  // ── MARINO, case ──
  'npc_marino_casa2_1_1': ['NPC 25', 'Nicola', 'Matilde mi ha battuto in tre mosse. La terza era per gentilezza.'],
  'npc_marino_casa2_1_2': ['NPC 26', 'Gaia', 'Ho insegnato al mio Marill a portarmi il telecomando. Adesso però decide lui il canale.'],
  'npc_marino_casa2_1_3': ['NPC 27', 'Papà Renzo', 'Ho rifatto il tetto da solo. Infatti ci piove. Ma ai Pokémon Acqua piace.'],
  'npc_marino_casa2_1_4': ['NPC 28', 'Mamma Sandra', 'Se mio marito ti offre di aggiustarti qualcosa, scappa.'],
  'npc_marino_casa2_1_5': ['NPC 11', 'Nonna Peppa', 'Le ciambelline al vino si inzuppano nel vino. È il nome che lo dice, mica io.'],
  'npc_marino_casa2_2_1': ['NPC 30', 'Aurora', 'Sto preparando la cesta per il corteo storico della Sagra. Io faccio la dama, il mio Ponyta fa il cavallo.'],
  'npc_marino_casa2_2_2': ['NPC 09', 'Zio Ottorino', 'Domenica: porchetta. Lunedì: porchetta avanzata. Una settimana ben organizzata.'],
  'npc_marino_casa2_2_3': ['NPC 10', 'Nonno Virgilio', 'Il passaggio per il lago lo scavarono i Romani. Io da ragazzo ci passavo per saltare la scuola.'],
  'npc_marino_casa2_2_4': ['NPC 11', 'Nonna Fernanda', 'Virgilio dice che saltava la scuola. Sapessi quante volte l\'ho coperto.'],
  'npc_marino_casa2_2_5': ['trainer_SAILOR', 'Zio Corrado', 'Trent\'anni per mare e poi sono finito in collina. Per fortuna c\'è il lago, sennò impazzivo.'],
  'npc_marino_casa2_3_1': ['NPC 19', 'Daniele', 'Di sera senti dei camion passare piano, senza fari. E la mattina sull\'asfalto non c\'è niente. Strano, no?'],
  'npc_marino_casa2_3_2': ['NPC 21', 'Professor Mele', 'Correggo compiti. Uno ha scritto che Marino si chiama così perché una volta c\'era il mare. Gli ho messo sei per la fantasia.'],
  'npc_marino_casa2_3_3': ['NPC 22', 'Cinzia', 'Gente in divisa grigia ha comprato tutte le Super Pozioni del Market. Che ci devono fare, una guerra?'],
  'npc_marino_casa2_3_4': ['NPC 05', 'Jacopo', 'Da grande faccio il pescatore. Così sto seduto e nessuno mi dice niente.'],
  'npc_marino_casa2_3_5': ['trainer_TWINS', 'Mimì', 'Il mio Azurill rimbalza sul letto. Io pure. Mamma meno.'],
  'npc_marino_casa3_1_1': ['NPC 18', 'Sor Ulisse', 'Ho le ginocchia che prevedono la pioggia meglio dell\'Osservatorio di Monte Porzio.'],
  'npc_marino_casa3_2_1': ['NPC 04', 'Patrizia', 'Metti qualcosa sotto i denti prima di ripartire. E pure sotto i denti dei tuoi Pokémon.'],
  'npc_marino_casa3_3_1': ['trainer_SCIENTIST', 'Dottor Fratini', 'Studio la chimica del vino. Le ricerche procedono bene, soprattutto dopo cena.'],
  'npc_marino_casa4_1_1': ['NPC 14', 'Signora Velia', 'Avevo un Seaking che ha vinto tre fiere. Le coppe sono lì, ma lui è molto modesto.'],
  'npc_marino_casa4_1_2': ['NPC 17', 'Ivano', 'Ripulisco le coppe del Seaking di mia madre ogni sabato. È più amato di me.'],
  'npc_marino_casa4_2_1': ['NPC 28', 'Federica', 'Insegno nuoto ai bambini. E ai Psyduck, che sono messi peggio dei bambini.'],
  'npc_marino_casa4_2_2': ['NPC 13', 'Massimiliano', 'Il massaggio al Machamp? Sì, lo faccio. Quattro braccia, tariffa doppia.'],
  'npc_marino_casapiccola_1_1': ['NPC 17', 'Alvaro', 'Ho piantato tre viti in un vaso. Mi aspetto almeno un bicchiere all\'anno.'],
  'npc_marino_casapiccola_1_2': ['NPC 18', 'Nonno Alfio', 'Alvaro, quella non è una vite: è un Tangela. Glielo dico da marzo.'],
  'npc_marino_casapiccola_1_3': ['NPC 22', 'Teresa', 'Non dirgli del Tangela. È la prima pianta che non gli muore.'],
  'npc_marino_casapiccola_2_1': ['NPC 03', 'Riccardo', 'Io e mia sorella dividiamo la stanza, i compiti e un Lotad. Il Lotad fa i turni.'],
  'npc_marino_casapiccola_2_2': ['NPC 04', 'Mamma Franca', 'Chi ha lasciato la porta aperta? C\'è un Lotad sul corso.'],
  'npc_marino_casapiccola_2_3': ['trainer_LASS', 'Benedetta', 'Oggi il Lotad tocca a me! Però non lo trovo. Tu l\'hai visto?'],

  // ── PERCORSO 5 ──
  'npc_percorso_5_casa4_1_1': ['NPC 04', 'Eleonora', 'Non dormo da settimane. Non per i pensieri: per quel bestione che russa giù in strada.'],
  'npc_percorso_5_casa4_1_2': ['NPC 17', 'Quirino', 'Ho provato con la sveglia, con la radio e con la suocera. Quello Snorlax non fa una piega.', 'Ci vorrebbe una musica speciale. Il funivista di Rocca di Papa se ne intende di flauti, dicono.'],

  // ── CASTEL GANDOLFO, paese ──
  'cg_npc_1': ['NPC 10', 'Sor Pompeo', 'La fontana l\'ha disegnata il Bernini. Le monetine invece le raccoglie il mio Meowth.'],
  'cg_npc_2': ['NPC 26', 'Valentina', 'Esco adesso dal Centro Pokémon: il mio Poliwhirl si è rimesso in piedi in un attimo.'],
  'cg_npc_3': ['NPC 06', 'Ettore', 'Al Market hanno anche pietre evolutive. Le tengono dietro il bancone, chiedi alla signora.'],
  'cg_npc_4': ['trainer_GENTLEMAN', 'Giardiniere', 'Le siepi si potano a occhio, il laghetto si pulisce a mano. I Goldeen mi danno indicazioni.'],
  'cg_npc_5': ['trainer_AROMALADY', 'Curatrice dei giardini', 'Rose, ortensie, lavanda... e un Roselia che si finge aiuola quando non vuole tornare a casa.'],
  'cg_npc_6': ['NPC 28', 'Ilaria', 'Piscina con vista lago. Il mio Golduck la snobba: dice che il cloro gli rovina le piume.'],
  'cg_npc_7': ['NPC 20_guards', 'Custode della Villa', 'La Villa Pontificia non si visita a quest\'ora. Nemmeno con il Pokédex in mano, no.'],

  // ── CASTEL GANDOLFO, case ──
  'npc_castel_gandolfo_casa2_1_1': ['NPC 10', 'Nonno Urbano', 'Qui d\'estate veniva il Papa. Oggi vengono i turisti: fanno più rumore, ma comprano più gelati.'],
  'npc_castel_gandolfo_casa2_1_2': ['NPC 11', 'Nonna Clementina', 'Un gelato, in piazza, si prende seduti. Camminando è uno spreco.'],
  'npc_castel_gandolfo_casa2_1_3': ['NPC 15', 'Zio Pio', 'Affitto pedalò sul lago. Un Lapras mi fa concorrenza sleale.'],
  'npc_castel_gandolfo_casa2_1_4': ['NPC 13', 'Benedetto', 'Le guardie della Villa sono cambiate tutte in una notte. E queste nuove non salutano.'],
  'npc_castel_gandolfo_casa2_1_5': ['NPC 22', 'Celestina', 'Mio marito si fissa con le guardie nuove. Io però gli do ragione: hanno gli stivali sporchi di terra di vulcano.'],
  'npc_castel_gandolfo_casa2_2_1': ['NPC 22', 'Serena', 'Il lago è un cratere: niente fiumi che entrano, niente fiumi che escono. Come la mia valigia in vacanza.'],
  'npc_castel_gandolfo_casa2_2_2': ['NPC 25', 'Michele', 'Ho fatto il giro del lago di corsa. Dieci chilometri. Il mio Doduo mi aspettava già al bar.'],
  'npc_castel_gandolfo_casa2_2_3': ['NPC 26', 'Giorgetta', 'Dal pontile ho visto un\'ombra enorme passare sotto la barca. Da allora prendo il sole sulla spiaggia.'],
  'npc_castel_gandolfo_casa2_2_4': ['NPC 27', 'Tarcisio', 'Un\'ombra, dice. Sarà stato un Wailmer. ...Nel lago non ci sono Wailmer, vero?'],
  'npc_castel_gandolfo_casa2_2_5': ['NPC 28', 'Anna Maria', 'In questa casa si cena alle otto, ombre o non ombre.'],
  'npc_castel_gandolfo_casa2_3_1': ['NPC 07', 'Dario', 'Con la mossa giusta il tuo Pokémon spacca le rocce che bloccano la strada. In paese c\'è chi la insegna.'],
  'npc_castel_gandolfo_casa2_3_2': ['NPC 08', 'Linda', 'Ho provato a spaccare una roccia anch\'io. La roccia sta benissimo, grazie.'],
  'npc_castel_gandolfo_casa2_3_3': ['NPC 09', 'Fausto', 'Pesce di lago in padella, limone e basta. Il segreto è non dire al Totodile che ora è pronto.'],
  'npc_castel_gandolfo_casa2_3_4': ['NPC 18', 'Nonno Sisto', 'Mi chiamo come cinque Papi. In famiglia, però, comanda mia moglie.'],
  'npc_castel_gandolfo_casa2_3_5': ['NPC 11', 'Nonna Marta', 'Comando io, sì. E adesso togliti le scarpe.'],
  'npc_guaritore_laghi': ['NPC 16', 'Guaritrice dei Laghi', 'Fammi vedere questi poverini...'],
  'npc_gate_grotta_deoxys': ['trainer_RUINMANIAC', 'Geologo', 'Qui è venuto giù qualcosa dal cielo: la grotta è recintata finché non arriva personale autorizzato.', 'Autorizzato da chi? Dalla base di lancio di Grottaferrata. Sì, hai capito bene: base di lancio.'],

  // ── MONTE PORZIO e il deserto ──
  'Grunt_Cotral': ['Grunt_Cotral_uomo', 'Addetto CoTrAL', 'Area riservata al personale CoTrAL. Il prossimo autobus è dall\'altra parte.'],
  'npc_percorso_montepo_2_2': ['trainer_RUINMANIAC', 'Cercatore', 'Setaccio la sabbia da un mese. Finora: due tappi, una Moneta e un Sandshrew offeso.'],
  'npc_percorso_montepo_2_4': ['trainer_HIKER', 'Escursionista', 'Bevi prima di avere sete, riposa prima di essere stanco. E non fidarti dei Cactus che ti guardano.'],
  'npc_percorso_montepo_2_5': ['NPC 18', 'Vecchio del deserto', 'Certe notti la sabbia brilla come se ci fossero cadute le stelle. Io esprimo sempre un desiderio, non si sa mai.'],

  // ── ROCCA DI PAPA, case ──
  'npc_rocca_di_papa_casa2_1_5': ['trainer_TWINS', 'Ginevrina', 'Quando nevica scivoliamo dal vicolo più ripido fino in piazza. Lo Swinub arriva sempre primo.'],
  'npc_rocca_di_papa_casa2_1_6': ['NPC 27', 'Lamberto', 'Sotto casa ho una cantina scavata nel tufo. D\'estate ci dormiamo tutti, Onix compreso. Solo la testa, eh.'],
  'npc_rocca_di_papa_casa2_1_7': ['NPC 28', 'Oriana', 'Alla Sagra delle Castagne ne arrostisco quintali. L\'odore ti resta nei capelli fino a Natale.'],
  'npc_rocca_di_papa_casa2_2_5': ['NPC 09', 'Il trattore Gigi', 'Funghi, castagne e fettuccine: con la fame di montagna si fa così. I Machop chiedono il bis.'],
  'npc_rocca_di_papa_casa2_2_6': ['NPC 18', 'Nonno Annibale', 'I Campi d\'Annibale si chiamano così per via degli elefanti. Mio nonno diceva che erano Donphan.'],
  'npc_rocca_di_papa_casa2_2_7': ['NPC 11', 'Nonna Gemma', 'Copriti, che quassù il vento taglia. Anche tu, sì, e pure il tuo Pokémon.'],
  'npc_rocca_di_papa_casadoppia_luxury_1_4': ['NPC 18', 'Colonnello Bassi', 'Ho comandato la caserma per vent\'anni. Quelli che girano adesso in tuta non sono soldati veri: non sanno marciare.'],
  'npc_rocca_di_papa_casadoppia_luxury_1_5': ['NPC 19', 'Sandro', 'La funivia è il lavoro più bello del mondo, dice Gianluca. Io soffro di vertigini, mi fido.'],
  'npc_rocca_di_papa_casadoppia_luxury_1_6': ['trainer_SCIENTIST', 'Dottor Tosti', 'Qui nacque il primo osservatorio geodinamico d\'Italia. I sismografi, ultimamente, hanno parecchio da scrivere.'],
  'npc_rocca_di_papa_casadoppia_luxury_1_7': ['NPC 04', 'Gabriella', 'Le scale di questo paese valgono più di una palestra. Baso infatti ci fa allenare i suoi.'],
  'npc_rocca_di_papa_casadoppia_luxury_1_8': ['NPC 25', 'Filippo', 'Ho messo gli sci al mio Mankey. Non lo rifarò mai più.'],
  'npc_rocca_di_papa_casadoppia_luxury_1_9': ['NPC 26', 'Bianca', 'Lassù in cima l\'aria è così fredda che i Pokémon Drago si rifiutano di scendere dalla Ball.'],
  'npc_rocca_di_papa_casadoppia_luxury_1_10': ['NPC 21', 'Architetto Neri', 'Quartiere Bavarese, si chiama. Case strette, muri spessi e vicini che sanno tutto.'],

  // ── ARICCIA, case ──
  'npc_ariccia_casa3_1_1': ['NPC 17', 'Fabio', 'Palazzo Chigi, la chiesa tonda, la piazza: tutto Bernini. La porchetta invece è opera nostra.'],
  'npc_ariccia_casa3_2_1': ['NPC 03', 'Christian', 'Contro Isa ho portato tre Pokémon Psico. Tre. Se mi avessi visto uscire, avresti pianto pure tu.'],
  'npc_ariccia_casapiccola_1_1': ['NPC 09', 'Mastro Tullio', 'Rosmarino, aglio, sale, pepe e sei ore di forno. Il resto sono chiacchiere.'],
  'npc_ariccia_casapiccola_1_2': ['NPC 18', 'Nonno Tullio', 'Sette ore. Mio figlio dice sei, ma sono sette.'],
  'npc_ariccia_casapiccola_1_3': ['NPC 03', 'Tullietto', 'A me piace il pesce. Ma in questa casa non si può dire.'],
  'npc_ariccia_casapiccola_2_1': ['NPC 25', 'Samuele', 'Di notte faccio il cameriere in fraschetta. Al tavolo sei c\'è sempre un Sableye: ordina solo gemme.'],
  'npc_ariccia_casapiccola_2_2': ['NPC 04', 'Marcella', 'Dopo il tramonto sul Ponte non ci vado. Non ho paura: ho buon senso.'],
  'npc_ariccia_casapiccola_2_3': ['NPC 02', 'Gabrielino', 'Ho visto una piuma d\'oro! Volava sotto il Ponte! Nessuno mi crede perché ho sei anni e mezzo.'],
  'npc_ariccia_casapiccola_3_1': ['NPC 14', 'Signora Olimpia', 'Ricamo tovaglie per la Sagra. Ogni macchia di vino è un ricordo, dice mio genero. Io dico che è una macchia.'],
  'npc_ariccia_casapiccola_3_2': ['NPC 27', 'Vittorio', 'Se la Porta di Genzano è chiusa, porta pazienza: quando c\'è la Sagra, qui si ferma tutto.'],
  'npc_ariccia_casapiccola_3_3': ['NPC 28', 'Mirella', 'Mia madre ricama, mio marito rovescia. Io lavo.'],

  // ── VERSO GENZANO (Percorso 11) ──
  'npc_percorso_11_casa4_1_1': ['NPC 30', 'Azzurra', 'Raccolgo i petali per l\'Infiorata. Il giallo è ginestra, il rosso è garofano, il viola è un segreto.'],
  'npc_percorso_11_casa4_1_2': ['NPC 06', 'Romoletto', 'Il forno a legna sta acceso dal 1950. Non io, il forno. Il Charmander aiuta.'],

  // ── GENZANO, laboratorio dei fossili ──
  'npc_genzano_laboratorio_entrata_1': ['trainer_SCIENTIST', 'Ricercatore di turno', 'Benvenuto al Laboratorio di Genzano. Se hai un fossile, la sala Ricerca è quella giusta.', 'Se hai un panino, invece, la sala giusta è la mia.'],
  'npc_genzano_laboratorio_esperimenti_1': ['trainer_SUPERNERD', 'Tecnico', 'Non toccare la leva rossa. Non è pericolosa: apre il frigo, e c\'è il mio pranzo.'],
  'npc_genzano_laboratorio_esperimenti_2': ['Scenziato_donna', 'Dottoressa Alfieri', 'Da un pezzetto di ambra si può riavere un Pokémon di milioni di anni fa. La prima cosa che fanno? Sbadigliano.'],
  'npc_genzano_laboratorio_lounge_1': ['NPC 02', 'Figlio del ricercatore', 'Papà ha detto cinque minuti. Era prima di pranzo.'],
  'npc_genzano_laboratorio_lounge_2': ['trainer_SCIENTIST', 'Assistente', 'Quarto caffè. L\'Omanyte in vasca, invece, dorme benissimo.'],
  'npc_genzano_laboratorio_lounge_3': ['NPC 04', 'Bibliotecaria', 'Aerodactyl, Kabutops, Armaldo: qui sullo scaffale ci sono tutti. In vetrina li trovi solo nei libri, per fortuna.'],
  'npc_genzano_laboratorio_ricerca_1': ['NPC 21', 'Paleontologo', 'I fossili si trovano dove la terra è stata mare. Sì, anche quassù. Un sacco di tempo fa.'],

  // ── ZONA SAFARI ──
  'npc_fuchsiacity_safarizone_entrance_1': ['NPC 26', 'Visitatrice', 'Ho finito le Safari Ball al terzo Pokémon. Adesso rifaccio il biglietto, tanto ormai...'],
  'npc_fuchsiacity_safarizone_entrance_2': ['NPC 27', 'Visitatore', 'Niente lotte, là dentro: solo Safari Ball, pazienza e un po\' di fortuna.'],
  'npc_safarizone_center_resthouse_1': ['trainer_POKEMONRANGER_F', 'Ranger', 'Prendi fiato. Il Safari è grande e il contapassi non perdona.'],
  'npc_safarizone_center_resthouse_2': ['NPC 02', 'Elia', 'Ho visto un Chansey! È scappato. Però l\'ho visto!'],
  'npc_safarizone_east_1': ['trainer_FISHERMAN', 'Pescatore', 'Qui l\'acqua è tranquilla. Troppo tranquilla. Sono i Dratini, che fanno finta di niente.'],
  'npc_safarizone_east_2': ['trainer_CAMPER', 'Campeggiatore', 'Camminare piano serve: se corri, li senti scappare prima ancora di vederli.'],
  'npc_safarizone_east_3': ['trainer_LADY', 'Naturalista', 'Disegno i Pokémon dal vivo. Il Tauros non è venuto mosso: ero io che scappavo.'],
  'npc_safarizone_east_4': ['trainer_SUPERNERD', 'Studioso', 'Lancio, attesa, tre scosse. Ho calcolato le probabilità di cattura: preferivo non saperle.'],
  'npc_safarizone_east_resthouse_1': ['trainer_HIKER', 'Escursionista', 'Seduto. Finalmente. Non parlarmi per dieci minuti.'],
  'npc_safarizone_east_resthouse_2': ['NPC 13', 'Allenatore', 'Il mio trucco? Non guardo la Ball mentre scuote. Mi giro. Funziona, quasi.'],
  'npc_safarizone_east_resthouse_3': ['NPC 28', 'Signora in gita', 'Mio marito è fuori a cercare uno Scyther. Io ho trovato il divano.'],
  'npc_safarizone_north_1': ['NPC 18', 'Vecchio guardiacaccia', 'Una volta qui si cacciava. Adesso si cattura e basta, ed è molto meglio.'],
  'npc_safarizone_north_2': ['NPC 19', 'Birdwatcher', 'Silenzio... Lì, sul ramo. ...Niente, era un ramo.'],
  'npc_safarizone_north_3': ['NPC 21', 'Biologo', 'Rhyhorn e Kangaskhan si dividono il prato senza litigare. Prendiamo appunti.'],
  'npc_safarizone_north_resthouse_1': ['NPC 16', 'Infermiera della riserva', 'Graffi, punture e scottature: qui curiamo gli allenatori. I Pokémon stanno benone.'],
  'npc_safarizone_north_resthouse_2': ['NPC 17', 'Papà in gita', 'Avevo promesso «solo mezz\'ora». Siamo qui da stamattina.'],
  'npc_safarizone_north_resthouse_3': ['NPC 10', 'Nonno in gita', 'Io ho catturato un bel raffreddore.'],
  'npc_safarizone_north_resthouse_4': ['NPC 05', 'Ragazzo in gita', 'Ancora un giro! Ancora uno! Papà, l\'ultimo!'],
  'npc_safarizone_west_1': ['NPC 14', 'Signora col binocolo', 'Ho novantadue specie sul taccuino. La novantatreesima mi sta mangiando il cappello.'],
  'npc_safarizone_west_2': ['trainer_POKEMONRANGER_M', 'Ranger', 'Non dare da mangiare agli Exeggcute. Sono in sei e litigano.'],
  'npc_safarizone_west_3': ['trainer_PICNICKER', 'Gitante', 'Coperta, panini, limonata: il picnic è pronto. Il Pinsir ha portato l\'appetito.'],
  'npc_safarizone_west_4': ['NPC 17', 'Fotografo', 'Aspetto la luce giusta da tre ore. Il Venonat invece è pronto dal primo minuto.'],
  'npc_safarizone_west_resthouse_1': ['trainer_SAILOR', 'Marinaio in licenza', 'Una settimana di licenza, e dove la passo? In mezzo all\'erba alta. Il mare mi manca già.'],
  'npc_safarizone_west_resthouse_2': ['trainer_YOUNGSTER', 'Ragazzino', 'Mi è rimasta una Safari Ball. Una! La tengo per quello giusto.'],
  'npc_safarizone_west_resthouse_3': ['NPC 11', 'Nonna in gita', 'Mio nipote è un quarto d\'ora che fissa una Ball. È uguale a suo nonno con il cruciverba.'],

  // ── TUSCOLO ──
  'tusc_int_npc1': ['NPC 22', 'Archeologa', 'Sotto l\'erba c\'è una città intera: strade, case, un teatro. Cammina piano, per rispetto.'],
  'tusc_int_npc2': ['trainer_HIKER', 'Escursionista', 'Ho seguito un sentiero romano e mi sono ritrovato al punto di partenza. Tre volte.'],
  'tusc_int_npc3': ['NPC 25', 'Studente', 'Sto facendo la tesi sulle iscrizioni in latino. Alcune, giuro, sembrano istruzioni.'],
  'tusc_rov_npc1': ['NPC 26', 'Restauratrice', 'Queste colonne hanno duemila anni. Ti prego, niente Terremoto da queste parti.'],
  'tusc_rov_npc2': ['trainer_RUINMANIAC', 'Archeologo', 'Le lettere sulle pareti mi guardano. Non è un modo di dire: ho paura che siano Unown.'],
  'tusc_rov_npc3': ['NPC 28', 'Guida', 'Tuscolo fu distrutta in una notte, nel 1191. Gli abitanti scesero a valle e fondarono i Castelli che conosci.'],
  'tusc_rov_npc4': ['NPC 21', 'Epigrafista', '«Tre dello stesso sangue aprono la porta.» Lo traduco così. Ma aprire quale porta?'],

  // ── VETTA DI RAYQUAZA ──
  'npc_rayquaza_mtember_summitpath_2f_1': ['trainer_HIKER', 'Alpinista', 'Da qui in poi la salita si fa seria. Io mi fermo a riprendere fiato. Da ieri.'],
  'npc_rayquaza_mtember_summitpath_2f_3': ['trainer_PICNICKER', 'Esploratrice', 'Le rocce sono calde sotto i piedi e il vento viene dall\'alto. Non è un vento normale.'],
  'npc_rayquaza_mtember_summitpath_2f_4': ['trainer_BIRDKEEPER', 'Ornitologo', 'Il mio Pidgeot non vuole volare più in alto di così. C\'è qualcuno, lassù, che non gradisce compagnia.'],
  'npc_rayquaza_mtember_summitpath_2f_5': ['NPC 10', 'Eremita', 'Un\'ombra lunga e verde passa davanti al sole, certe mattine. Poi torna il silenzio.'],
  'npc_rayquaza_mtember_summitpath_2f_7': ['trainer_SCIENTIST', 'Ricercatore', 'Lo strumento segna una pressione impossibile. O è rotto, o là sopra qualcosa respira.'],

  // ── IN STRADA: danno un consiglio del posto e mandano alla Guida (1 gen 2027) ──
  'guida_frascati': ['NPC 27', 'Ettore', 'Ho sfidato Vinicio con uno Squirtle. Erba contro Acqua: ho perso prima di dire buongiorno.', 'Contro l\'Erba vai di Fuoco, Volante o Coleottero. La tabella dei tipi sta nella Guida: premi START e aprila!'],
  'guida_grottaferrata': ['NPC 15', 'Professor Renzi', 'Insegno matematica, quindi ti spiego la STAB con un conto: mossa dello stesso tipo di chi la usa, danno più metà.', 'Se poi è anche super efficace, il danno è triplo. Gli altri calcoli sono nella Guida, dentro START.'],
  'guida_marino': ['NPC 14', 'Sora Assunta', 'Dalla fontana esce il vino, ma le pietre evolutive no: quelle le vende il secondo banco del Market.', 'Costano care! Prima guarda chi si evolve e con quale pietra: premi START, poi Guida.'],
  'guida_monteporzio': ['NPC 04', 'Loredana', 'Ogni volta che mi curo al Centro Pokémon, poi salvo. Una sera non l\'ho fatto e ho rifatto tutta Monte Porzio a piedi.', 'Il gioco non salva da solo! Come si fa è scritto nella Guida: la trovi premendo START.'],
  'guida_rocca': ['NPC 21', 'Nonno Settimio', 'Il ragazzo che mi ha battuto è tornato dopo sette giorni a chiedermi la rivincita. Io intanto mi ero allenato!', 'Anche tu puoi risfidare chi hai già battuto. Le regole sono nella Guida, dentro START.'],
  'guida_gandolfo': ['NPC 25', 'Nico', 'Il mio Onix era un sassone. Gli ho dato un Rivestimento Metallico del Market e adesso è uno Steelix!', 'Certi Pokémon si evolvono solo con lo scambio o con l\'oggetto giusto. Premi START e cercali nella Guida.'],
  'guida_albano': ['NPC 03', 'Gianna', 'Ho allenato tanto il mio Pokémon, e a un certo punto ha smesso di salire. Mica era stanco: era il level cap!', 'Ogni medaglia alza il limite. Quanto, te lo dice la Guida: premi START.'],
  'guida_ariccia': ['NPC 16', 'Fiorella', 'La mia Chansey è arrivata con la porchetta e si è evoluta con l\'affetto. Ora è una Blissey, e vuole il bis.', 'Se hai fretta, il secondo banco del Market vende la Caramella Felicità. Chi si evolve per amicizia è nella Guida, dentro START.'],
  'guida_genzano': ['NPC 13', 'Fabrizio', 'All\'Infiorata conta la pazienza, con i Pokémon conta la Potenza: la somma delle sei statistiche.', 'La leggi nel Pokédex, su ogni Pokémon che hai visto. Nella Guida, sotto START, c\'è scritto quando è alta.'],
  'guida_nemi': ['NPC 08', 'Serenella', 'Nel bosco delle fragole il mio Oddish si è avvelenato. Camminando è sceso fino a 1 PS, poi ha resistito ed è guarito!', 'In lotta invece il veleno non si ferma: fa male a ogni turno. Ripassa le lotte nella Guida, dentro START.'],
  'guida_percorso2': ['NPC 05', 'Michelino', 'Ho tirato dieci Poké Ball a un Pokémon che stava benissimo. Dieci! E lui rideva.', 'Prima va indebolito, e se dorme è ancora meglio. I trucchi per catturare sono nella Guida: premi START.'],
};

for (const [id, [sprite, nome, ...dialogo]] of Object.entries(ABITANTI_CASTELLI)) {
  if (!DATI_NPC[id]) DATI_NPC[id] = { sprite, nome, dialogo };
}
// La guaritrice di Via dei Laghi cura davvero (stessa funzione del suo collega).
DATI_NPC.npc_guaritore_laghi.azione = 'interagisciGuaritoreLaghi';
