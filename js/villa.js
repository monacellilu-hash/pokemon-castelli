/* js/villa.js — VILLA ALDOBRANDINI: la torre di 6 piani (31 dic 2026).
   Regole volute da Luca:
   - se esci dalla Villa (a piedi, Volo, Fune di Fuga) o perdi, ricominci dal 1° piano;
   - ci si cura solo con gli oggetti (dentro non c'è nessun Centro);
   - catturato Mew è finita: non si azzera più niente.
   Qui c'è la parte "di stato"; ponti, leve e buio si disegnano in js/map.js
   (metodi _villa...). */
const Villa = (() => {
  const MAPPE_VILLA = /^villa_aldobrandini/;
  const PIANO_LAVA = 'villa_aldobrandini_3f';
  const PIANO_SOGNO = 'villa_aldobrandini_5f';
  const FLAG_TENTATIVO = /^villa([1-6]f_|_mew_)/;   // flag che valgono solo per il tentativo in corso

  const dentro = chiave => MAPPE_VILLA.test(String(chiave || ''));
  const finita = () => typeof legCatturato === 'function' && legCatturato(151);
  const flag = nome => !!(stato.flags && stato.flags[nome]);

  // Nuovo tentativo da zero. Restituisce gli id degli allenatori da "svegliare".
  function azzera() {
    const tornano = (stato.allenatoriBattuti || []).filter(dentro);
    stato.allenatoriBattuti = (stato.allenatoriBattuti || []).filter(id => !dentro(id));
    for (const f of Object.keys(stato.flags || {})) if (FLAG_TENTATIVO.test(f)) delete stato.flags[f];
    stato.villaPonti = [];
    stato.villaSogno = null;
    if (stato.legRespawn) delete stato.legRespawn[151];   // vecchie attese di 7 giorni
    if (Array.isArray(stato.legScomparsi)) stato.legScomparsi = stato.legScomparsi.filter(id => id !== 151);
    return tornano;
  }

  // Chiamata a ogni cambio mappa (da → a): null se non c'è niente da azzerare.
  function cambioMappa(da, a) {
    if (typeof stato === 'undefined') return null;
    // Si azzera sia uscendo sia rientrando (l'uscita potrebbe non passare di
    // qui). `da` vuoto = partita appena caricata: si riprende dov'eri.
    if (da && dentro(da) !== dentro(a) && !finita()) return azzera();
    // Salendo dal 2° piano i ponti di lava sono di nuovo tutti interi
    if (a === PIANO_LAVA && da && da !== PIANO_LAVA && da !== 'villa_aldobrandini_4f') azzeraLava();
    return null;
  }

  function azzeraLava() {
    if (flag('villa3f_boss_sconfitto')) return;
    stato.villaPonti = [];
    for (const l of ['c', 'g', 'h']) delete stato.flags['villa3f_leva_' + l];
  }

  // Battuta Teodolinda, i ponti non bruciano più.
  const pontiBruciati = () => flag('villa3f_boss_sconfitto') ? [] : (stato.villaPonti || []);
  function bruciaPonte(id) {
    if (!Array.isArray(stato.villaPonti)) stato.villaPonti = [];
    if (!stato.villaPonti.includes(id)) stato.villaPonti.push(id);
  }
  const leve = () => ['c', 'g', 'h'].filter(l => flag('villa3f_leva_' + l)).length;

  // I soldi degli allenatori della Villa si vincono una volta sola, anche se
  // poi tornano sfidabili a ogni tentativo.
  function premio(id, valore) {
    if (!dentro(id)) return valore;
    if (!Array.isArray(stato.villaPremi)) stato.villaPremi = [];
    return stato.villaPremi.includes(id) ? 0 : valore;
  }
  function premioPreso(id) {
    if (!dentro(id)) return;
    if (!Array.isArray(stato.villaPremi)) stato.villaPremi = [];
    if (!stato.villaPremi.includes(id)) stato.villaPremi.push(id);
  }

  // Mew mandato KO: niente attesa di 7 giorni né "scomparso per sempre", lo
  // si ritrova rifacendo la torre.
  function mewSconfitto() {
    if (stato.legRespawn) delete stato.legRespawn[151];
    if (Array.isArray(stato.legScomparsi)) stato.legScomparsi = stato.legScomparsi.filter(id => id !== 151);
    stato.flags.villa_mew_fuggito = true;
  }

  /* ── 5° piano: 4 Teodolinde, una sola è vera ──
     Le tre false sbagliano un ricordo della scalata; la vera no. Posti e
     ricordi si rimescolano a ogni tentativo. */
  const RICORDI_FALSI = [
    'Al primo piano ti ho quasi fermato col mio Groudon. Te lo ricordi?',
    'Al terzo piano faceva un freddo... tutta quella neve!',
    'Al quarto piano il mio asso era Entei. Che caldo su quel ghiaccio.',
    'Al secondo piano camminavamo sull\'acqua, io e te.',
    'Al terzo piano il mio asso era Suicune. Non l\'hai scordato, vero?',
  ];
  const RICORDO_VERO = 'Lugia sull\'acqua, Groudon sul prato, Entei nel fuoco, Suicune nel ghiaccio. Ti ho visto salire ogni piano.';

  function sogno() {
    if (!stato.villaSogno) {
      const mescola = v => v.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      const falsi = mescola(RICORDI_FALSI);
      const vera = 1 + Math.floor(Math.random() * 4);
      stato.villaSogno = { vera, frasi: [1, 2, 3, 4].map(n => n === vera ? RICORDO_VERO : falsi.pop()) };
      if (typeof salvaPartita === 'function') salvaPartita();
    }
    return stato.villaSogno;
  }

  function parlaTeodolinda(n) {
    const s = sogno(), scelta = 'villa5f_risposta_sfida';
    const passi = [
      { tipo: 'dialogo', nome: 'Teodolinda?', testo: [s.frasi[n - 1]] },
      { tipo: 'scelta_si_no', messaggio: 'È lei la vera Teodolinda? La sfidi?', testoSi: 'Sì, è lei', testoNo: 'No, aspetta', salva_flag: scelta },
    ];
    if (n === s.vera) {
      passi.push(
        { tipo: 'dialogo', nome: 'Teodolinda', richiede_flag: scelta, testo: ['Mi hai riconosciuta, anche nel buio. Allora meriti la mia squadra migliore.'] },
        { tipo: 'battaglia', trainer: 'villa_aldobrandini_5f_boss', richiede_flag: scelta },
        { tipo: 'flag', nome: 'villa5f_boss_sconfitto', valore: true, richiede_flag: scelta },
        { tipo: 'rigenera_npc', richiede_flag: scelta });
    } else {
      passi.push(
        { tipo: 'dialogo', nome: 'Teodolinda?', richiede_flag: scelta, testo: ['...', 'Ditto... ditto!'] },
        { tipo: 'battaglia', trainer: 'villa_aldobrandini_5f_ditto', squadraAsync: 'villaSquadraDitto', richiede_flag: scelta },
        { tipo: 'flag', nome: 'villa5f_falsa_' + n, valore: true, richiede_flag: scelta },
        { tipo: 'rigenera_npc', richiede_flag: scelta });
    }
    passi.push({ tipo: 'flag', nome: scelta, valore: false });
    CUTSCENE.villa_5f_teodolinda = passi;
    return GameMap.giocaCutscene('villa_5f_teodolinda');
  }

  return { dentro, finita, azzera, azzeraLava, cambioMappa, pontiBruciati, bruciaPonte, leve, premio, premioPreso, mewSconfitto, sogno, parlaTeodolinda, PIANO_LAVA, PIANO_SOGNO };
})();

// Azioni degli NPC (dati/npc.js le chiama per nome)
window.villaTeodolinda1 = () => Villa.parlaTeodolinda(1);
window.villaTeodolinda2 = () => Villa.parlaTeodolinda(2);
window.villaTeodolinda3 = () => Villa.parlaTeodolinda(3);
window.villaTeodolinda4 = () => Villa.parlaTeodolinda(4);

// La falsa Teodolinda è un Ditto: scende in campo lui, poi la copia del tuo
// Pokémon più forte (stesso livello, stesse mosse).
window.villaSquadraDitto = async () => {
  const forte = [...(stato.squadra || [])].filter(p => p && !p.uovo).sort((a, b) => b.livello - a.livello)[0];
  const team = [{ id: 132, livello: 85 }];
  if (forte) team.push({ id: forte.id, livello: forte.livello, mosseOverride: (forte.mosse || []).map(m => ({ ...m, pp: m.ppMax || m.pp })) });
  return team;
};
