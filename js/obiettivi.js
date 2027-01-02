/* js/obiettivi.js — L'OBIETTIVO del menu Start e della Mappa (1 gen 2027).
   STORIA: in ordine, si mostra il primo non ancora fatto.
   SECONDARI: si vedono sulla Mappa appena si aprono; finita la storia passano nel menu Start.
   [testo, posto sulla cartina (dati/cartina.js), fatto?, aperto? (solo secondari)]
   Nel testo: il luogo e, dopo " - ", il punto preciso. */
const Obiettivi = (() => {
  const f = n => !!(stato.flags && stato.flags[n]);
  const med = id => (stato.medaglie || []).includes(id);
  const mn = n => !!(stato.mn && stato.mn[n]);
  const chiave = n => !!(stato.inventario && stato.inventario.chiave && stato.inventario.chiave[n]);
  const preso = id => legCatturato(id);
  const fuori = id => legCatturato(id) || legScomparso(id);   // catturato, o scappato per sempre
  const lega = () => f('legaCompletata');

  const STORIA = [
    ['Borgata Tuscolana - Laboratorio', 'borgata', () => f('starterScelto')],
    ['Palestra di Frascati', 'frascati', () => med('frascati')],
    ['Frascati - MN Taglio', 'frascati', () => mn('taglio')],
    ['Palestra di Grottaferrata', 'grottaferrata', () => med('grottaferrata')],
    ['Palestra di Marino', 'marino', () => med('marino')],
    ['Castel Gandolfo - Fernando del GdF', 'castel_gandolfo', () => f('cg_fernando_partito') || med('monte-porzio')],
    ['Palestra di Monte Porzio', 'monteporzio', () => med('monte-porzio')],
    ['Tuscolo - Scavi del GdF', 'tuscolo', () => f('tuscolo_fernando_sconfitto') || f('documentoVillaOttenuto')],
    ['Castel Gandolfo - MN Spaccaroccia', 'castel_gandolfo', () => mn('spaccaroccia')],
    ['Lago di Albano - MN Surf', 'lago_albano', () => mn('surf')],
    ['Rocca di Papa', 'rocca', () => f('rocca_cutscene2_vista') || f('cotral_rocca_finale') || med('rocca-di-papa')],
    ['Percorso 11 - Rifugio CoTrAL', 'percorso_11', () => f('cotral_rocca_finale') || med('rocca-di-papa')],
    ['Palestra di Rocca di Papa', 'rocca', () => med('rocca-di-papa')],
    ['Castel Gandolfo - Villa del Papa', 'castel_gandolfo', () => f('documentoVillaOttenuto')],
    ['Palestra di Albano', 'albano', () => med('albano')],
    ['Lago di Nemi - Museo delle Navi', 'lago_nemi', () => f('museo_nemi_password')],
    ['Palestra di Ariccia', 'ariccia', () => med('ariccia')],
    ['Grottaferrata - Abbazia', 'grottaferrata', () => f('abbazia_password')],
    ['Rocca di Papa - Monte Cavo', 'monte_cavo', () => mn('volo')],
    ['Palestra di Genzano', 'genzano', () => med('genzano')],
    ['Monte Porzio - Osservatorio', 'osservatorio', () => f('osservatorio_boss_finale_sconfitto')],
    ['Monte Porzio - Via Vittoria', 'via_vittoria', () => f('via_vittoria_rivale_finale_vista') || lega()],
    ['Lega Pokémon', 'lega', lega],
    ['Borgata Tuscolana - Laboratorio', 'borgata', () => f('sub_data_da_castagno')],
    ['Percorso 10 - MN Cascata', 'percorso_10', () => mn('cascata')],
    ['Marino - Rifugio GdF', 'marino', () => f('gdf_marino_boss_sconfitto')],
    ['Lago di Albano - Antro di Kyogre', 'lago_albano', () => f('antro9_kyogre_rapito')],
    ['Rocca di Papa - Grotta del Vulcano', 'vulcano', () => f('gdf_boss_grotta_vulcano_sconfitto')],
    ['Percorso Monte Po - Maso', 'monte_po', () => f('maso_montepo3_sconfitto')],
    ['Colonna - Bunkerino', 'colonna', () => f('bunkerino_mewtwo_sconfitto')],
    ['Frascati - Villa Aldobrandini', 'frascati', () => fuori(151)],
    ['Tuscolo - Boschetto segreto', 'tuscolo', () => f('il_solitario_sconfitto')],
  ];

  const SECONDARI = [
    ['Rocca di Papa - Gianluca alla funivia', 'rocca', () => f('gianluca_grato'), () => f('baso_tornato')],
    ['Percorso 5 - Sveglia Snorlax', 'percorso_5', () => fuori(143), () => chiave('flauto')],
    ['Via dei Laghi - Famiglia di Baso', 'via_laghi', () => f('famiglia_rocco_battuta'), () => med('rocca-di-papa')],
    ['Ariccia - Porchettari (di notte)', 'ariccia', () => f('piuma_porchettari'), () => med('albano')],
    ['Percorso 8 - Grotta di Ho-Oh', 'percorso_8', () => fuori(250), () => f('piuma_porchettari')],
    ['Monte Cavo - Articuno', 'monte_cavo', () => fuori(144), () => mn('volo')],
    ['Via Vittoria - Moltres', 'via_vittoria', () => fuori(146), () => (stato.medaglie || []).length >= 8],
    ['Tunnel Roccioso - Latios e Latias', 'tunnel', () => f('latiosLatiasRoaming') || (fuori(380) && fuori(381)), lega],
    ['Ariccia - Stazione di Lugia', 'percorso_9', () => fuori(249), lega],
    ['Grottaferrata - Base di lancio', 'grottaferrata', () => fuori(386), lega],
    ['Tuscolo - Antri dei Regi', 'tuscolo', () => fuori(377) && fuori(378) && fuori(379), lega],
    ['Lago di Albano - Kyogre', 'lago_albano', () => fuori(382), () => f('gdf_boss_grotta_vulcano_sconfitto')],
    ['Grotta del Vulcano - Groudon', 'vulcano', () => fuori(383), () => chiave('pietra_rubino')],
    ['Frascati - Fontana di San Rocco', 'frascati', () => fuori(384), () => lega() && preso(382) && preso(383)],
    ['Percorso Monte Po - Zapdos', 'monte_po', () => fuori(145), () => f('bunkerino_mewtwo_sconfitto')],
    ['Colonna - Mewtwo', 'colonna', () => fuori(150), () => f('bunkerino_mewtwo_sconfitto')],
    ['Tuscolo - Celebi nell\'erba alta', 'tuscolo', () => fuori(251), () => f('il_solitario_sconfitto')],
    ['Osservatorio - Jirachi', 'osservatorio', () => fuori(385), () => preso(150)],
  ];

  const aperti = () => SECONDARI.filter(([, , fatto, aperto]) => aperto() && !fatto());
  const corrente = () => STORIA.find(([, , fatto]) => !fatto()) || aperti()[0] || ['Completa il Pokédex', null];
  return {
    STORIA, SECONDARI,
    attuale: () => corrente()[0],
    posto: () => corrente()[1],
    // Missioni secondarie aperte adesso, senza quella già mostrata come obiettivo.
    secondari: () => aperti().filter(o => o !== corrente()).map(([testo, posto]) => ({ testo, posto })),
  };
})();
