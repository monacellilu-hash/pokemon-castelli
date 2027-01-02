/* js/obiettivi.js — L'OBIETTIVO del menu Start e della Mappa (1 gen 2027).
   STORIA: in ordine, si mostra il primo non ancora fatto.
   SECONDARI: si vedono sulla Mappa appena si aprono; finita la storia passano nel menu Start.
   [testo, spiegazione, posto sulla cartina (dati/cartina.js), fatto?, aperto? (solo secondari)]
   Nel testo: il luogo e, dopo " - ", il punto preciso. Spiegazione (2 gen 2027): una o due
   frasi corte su cosa fare e da dove si passa, massimo 80 lettere. */
const Obiettivi = (() => {
  const f = n => !!(stato.flags && stato.flags[n]);
  const med = id => (stato.medaglie || []).includes(id);
  const mn = n => !!(stato.mn && stato.mn[n]);
  const chiave = n => !!(stato.inventario && stato.inventario.chiave && stato.inventario.chiave[n]);
  const preso = id => legCatturato(id);
  const fuori = id => legCatturato(id) || legScomparso(id);   // catturato, o scappato per sempre
  const battuto = id => (stato.allenatoriBattuti || []).includes(id);
  const lega = () => f('legaCompletata');

  const STORIA = [
    ['Borgata Tuscolana - Laboratorio', 'Il Prof. Castagno ti aspetta: scegli il tuo primo Pokémon.', 'borgata', () => f('starterScelto')],
    ['Palestra di Frascati', 'Donnie usa il tipo Erba. Vanno bene Fuoco e Volante.', 'frascati', () => med('frascati')],
    ['Frascati - MN Taglio', 'Fra\' Potatore sta alla bottega col tetto verde, vicino al Centro Pokémon.', 'frascati', () => mn('taglio')],
    ['Palestra di Grottaferrata', 'Igino usa il tipo Psico. Vanno bene Buio e Spettro.', 'grottaferrata', () => med('grottaferrata')],
    ['Palestra di Marino', 'Matilde usa il tipo Acqua. Vanno bene Erba ed Elettro.', 'marino', () => med('marino')],
    ['Castel Gandolfo - Fernando del GdF', 'Il GdF ha chiuso la Villa del Papa. Va\' a vedere cosa cerca Fernando.', 'castel_gandolfo', () => f('cg_fernando_partito') || med('monte-porzio')],
    ['Palestra di Monte Porzio', 'Biretta usa il tipo Elettro. Va bene il tipo Terra.', 'monteporzio', () => med('monte-porzio')],
    ['Tuscolo - Scavi del GdF', 'Fernando cerca un murales antico. Sali da Frascati Nord.', 'tuscolo', () => f('tuscolo_fernando_sconfitto') || f('documentoVillaOttenuto')],
    ['Castel Gandolfo - MN Spaccaroccia', 'Lo Spaccatore è accanto al Market, vicino alla casa col piccone sul tetto.', 'castel_gandolfo', () => mn('spaccaroccia')],
    ['Lago di Albano - MN Surf', 'Nonna Assunta sta nella casa sul lago. Prima batti il nipote.', 'lago_albano', () => mn('surf')],
    ['Rocca di Papa', 'Baso è sparito. Parla con la gente in cerchio: ti daranno la MN Forza.', 'rocca', () => f('rocca_cutscene2_vista') || f('cotral_rocca_finale') || med('rocca-di-papa')],
    ['Percorso 11 - Rifugio CoTrAL', 'Gianluca è prigioniero. Servono Forza e Spaccaroccia: aiuta Baso a liberarlo.', 'percorso_11', () => f('cotral_rocca_finale') || med('rocca-di-papa')],
    ['Palestra di Rocca di Papa', 'Baso è tornato. Usa il tipo Lotta: vanno bene Volante e Psico.', 'rocca', () => med('rocca-di-papa')],
    ['Castel Gandolfo - Villa del Papa', 'Trova il registro prima di Fernando: dice dove sono le due pietre.', 'castel_gandolfo', () => f('documentoVillaOttenuto')],
    ['Palestra di Albano', 'Giorgia usa il tipo Roccia. Vanno bene Acqua ed Erba.', 'albano', () => med('albano')],
    ['Lago di Nemi - Museo delle Navi', 'Le due pietre sono qui. Mostra il registro ad Assuntina.', 'lago_nemi', () => f('museo_nemi_password')],
    ['Palestra di Ariccia', 'Isa usa il tipo Buio. Va bene il tipo Lotta.', 'ariccia', () => med('ariccia')],
    ['Grottaferrata - Abbazia', 'Ginevra del GdF ha occupato l\'Abbazia. Aiuta Igino a fermarla.', 'grottaferrata', () => f('abbazia_password')],
    ['Rocca di Papa - Monte Cavo', 'Sali con la funivia di Gianluca e batti Ottaviano, in cima.', 'monte_cavo', () => battuto('monte_cavo_miniboss') || mn('volo')],
    ['Palestra di Genzano', 'Camilla usa il tipo Fuoco. Vanno bene Acqua e Terra.', 'genzano', () => med('genzano')],
    ['Monte Porzio - Osservatorio', 'Camilla ti aspetta all\'ingresso. Qualcuno sta cambiando il clima.', 'osservatorio', () => f('osservatorio_boss_finale_sconfitto')],
    ['Monte Porzio - Via Vittoria', 'Attraversa la grotta. All\'ultimo piano ti aspetta una vecchia conoscenza.', 'via_vittoria', () => f('via_vittoria_rivale_finale_vista') || lega()],
    ['Lega Pokémon', 'Batti i Superquattro uno dopo l\'altro, poi il Campione.', 'lega', lega],
    ['Borgata Tuscolana - Laboratorio', 'Il Prof. Castagno ha un regalo per il Campione: la MN Sub.', 'borgata', () => f('sub_data_da_castagno')],
    ['Percorso 10 - MN Cascata', 'Severo, un vecchio Campione, cerca qualcuno a cui lasciare la sua MN.', 'percorso_10', () => mn('cascata')],
    ['Marino - Rifugio GdF', 'Hai le tre parti della password. Scendi e togli la Pietra Zaffiro a Lorenzo.', 'marino', () => f('gdf_marino_boss_sconfitto')],
    ['Lago di Albano - Antro di Kyogre', 'Usa Sub nel lago e scendi fino in fondo: Lorenzo vuole Kyogre.', 'lago_albano', () => f('antro9_kyogre_rapito')],
    ['Rocca di Papa - Grotta del Vulcano', 'Lorenzo vuole anche Groudon. Raggiungi il nucleo e fermalo.', 'vulcano', () => f('gdf_boss_grotta_vulcano_sconfitto')],
    ['Percorso Monte Po - Maso', 'Il CoTrAL ha messo le mani su Zapdos. Sali e batti Maso.', 'monte_po', () => f('maso_montepo3_sconfitto')],
    ['Colonna - Bunkerino', 'Il CoTrAL si nasconde sotto Colonna. Scopri chi comanda davvero.', 'colonna', () => f('bunkerino_mewtwo_sconfitto')],
    ['Frascati - Villa Aldobrandini', 'Batti il custode di ogni piano. In cima c\'è il giardino di Mew.', 'frascati', () => fuori(151)],
    ['Tuscolo - Boschetto segreto', 'Si entra dal Tuscolo Interno. Simone è l\'allenatore più forte di tutti.', 'tuscolo', () => f('il_solitario_sconfitto')],
  ];

  const SECONDARI = [
    ['Rocca di Papa - Gianluca alla funivia', 'Passa a salutarlo: ti regala il suo Flauto.', 'rocca', () => f('gianluca_grato'), () => f('baso_tornato')],
    ['Percorso 5 - Sveglia Snorlax', 'Dorme in mezzo alla strada. Il Flauto di Gianluca lo sveglia.', 'percorso_5', () => fuori(143), () => chiave('flauto')],
    ['Via dei Laghi - Famiglia di Baso', 'Ilario ti sfida: cinque lotte di fila. Poi lì ti cureranno la squadra gratis.', 'via_laghi', () => f('famiglia_rocco_battuta'), () => med('rocca-di-papa')],
    ['Ariccia - Porchettari (di notte)', 'Vai alla sagra tra le 23 e le 2: cinque lotte di fila per una Piuma.', 'ariccia', () => f('piuma_porchettari'), () => med('albano')],
    ['Percorso 8 - Grotta di Ho-Oh', 'La Piuma dei porchettari apre la grotta.', 'percorso_8', () => fuori(250), () => f('piuma_porchettari')],
    ['Monte Cavo - Articuno', 'È in cima, dove hai battuto Ottaviano.', 'monte_cavo', () => fuori(144), () => battuto('monte_cavo_miniboss')],
    ['Via Vittoria - Moltres', 'Al primo piano c\'è il passaggio per una stanza nascosta.', 'via_vittoria', () => fuori(146), () => (stato.medaglie || []).length >= 8],
    ['Tunnel Roccioso - Latios e Latias', 'Sono al quarto piano. Se ti avvicini scappano: poi vanno cercati ovunque.', 'tunnel', () => f('latiosLatiasRoaming') || (fuori(380) && fuori(381)), lega],
    ['Ariccia - Stazione di Lugia', 'Chiedi il biglietto a Mamma, poi prendi il treno sul Percorso 9.', 'percorso_9', () => fuori(249), lega],
    ['Grottaferrata - Base di lancio', 'Il Capitano Aldani cerca un astronauta. Parla con lui nel suo ufficio.', 'grottaferrata', () => fuori(386), lega],
    ['Tuscolo - Antri dei Regi', 'Ogni porta vuole tre Pokémon dello stesso tipo: Volante, Terra o Buio.', 'tuscolo', () => fuori(377) && fuori(378) && fuori(379), lega],
    ['Lago di Albano - Kyogre', 'È tornato nel suo antro, in fondo al lago. Serve la MN Sub.', 'lago_albano', () => fuori(382), () => f('gdf_boss_grotta_vulcano_sconfitto')],
    ['Grotta del Vulcano - Groudon', 'Dorme nel nucleo. La Pietra Rubino lo sveglia.', 'vulcano', () => fuori(383), () => chiave('pietra_rubino')],
    ['Frascati - Fontana di San Rocco', 'Metti in squadra Kyogre e Groudon, poi premi A sulla fontana.', 'frascati', () => fuori(384), () => lega() && preso(382) && preso(383)],
    ['Percorso Monte Po - Zapdos', 'Ora è libero, dove hai battuto Maso.', 'monte_po', () => fuori(145), () => f('bunkerino_mewtwo_sconfitto')],
    ['Colonna - Mewtwo', 'Torna nel Bunkerino dopo due giorni: lì c\'è ancora energia.', 'colonna', () => fuori(150), () => f('bunkerino_mewtwo_sconfitto')],
    ['Tuscolo - Celebi nell\'erba alta', 'Cammina nell\'erba alta: prima o poi si fa vedere.', 'tuscolo', () => fuori(251), () => f('il_solitario_sconfitto')],
    ['Osservatorio - Jirachi', 'Accanto all\'Osservatorio c\'è una grotta: la guardia se n\'è andata.', 'osservatorio', () => fuori(385), () => preso(150)],
  ];

  const aperti = () => SECONDARI.filter(([, , , fatto, aperto]) => aperto() && !fatto());
  const corrente = () => STORIA.find(([, , , fatto]) => !fatto()) || aperti()[0] || ['Completa il Pokédex', 'Guarda nel Pokédex chi ti manca ancora.', null];
  return {
    STORIA, SECONDARI,
    attuale: () => corrente()[0],
    spiegazione: () => corrente()[1],
    posto: () => corrente()[2],
    // Missioni secondarie aperte adesso, senza quella già mostrata come obiettivo.
    secondari: () => aperti().filter(o => o !== corrente()).map(([testo, spiegazione, posto]) => ({ testo, spiegazione, posto })),
  };
})();
