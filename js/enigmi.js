/* js/enigmi.js — ENIGMI DELLE PALESTRE (1 gen 2027).
   Qui stanno lo stato e i testi; disegno, collisioni e teletrasporti sono in
   js/map.js (metodi _enigma... e _campi...). Ogni gruppo vale 0 o 1 e si salva in
   stato.flags come "enigma_<mappa>_<gruppo>"; un "campo" (stanza dei massi, cortile
   delle colonne...) salva lì anche la sua partita, come testo. */
const Enigmi = (() => {
  // Gruppi che tornano a 0 ogni volta che si entra dalla porta (gli altri restano)
  const SI_AZZERA = {
    interno_palestra_moro: ['acqua'],
    palestra_monteporzio_interno: ['rossa', 'blu', 'verde'],
  };
  const MEDAGLIA = { interno_palestra_moro: 'marino', palestra_monteporzio_interno: 'monte-porzio',
    interno_palestra_rocco: 'rocca-di-papa', palestra_albano_interno: 'albano',
    palestra_ariccia_interno: 'ariccia', palestra_genzano_interno: 'genzano' };
  const VITI_BUONE = ['vite_sole', 'vite_ombra', 'vite_stagno'];

  const nome = (mappa, g) => `enigma_${mappa}_${g}`;
  const flags = () => stato.flags || (stato.flags = {});
  const valore = (mappa, g) => g === 'uscita'
    ? ((stato.medaglie || []).includes(MEDAGLIA[mappa]) ? 1 : 0)
    : (flags()[nome(mappa, g)] ? 1 : 0);
  const metti = (mappa, g, v) => { if (v) flags()[nome(mappa, g)] = true; else delete flags()[nome(mappa, g)]; };
  const gira = (mappa, g) => { const v = 1 - valore(mappa, g); metti(mappa, g, v); return v; };

  const giaEntrato = mappa => !!flags()[nome(mappa, 'visto')];
  function entra(mappa) {
    flags()[nome(mappa, 'visto')] = true;
    for (const g of SI_AZZERA[mappa] || []) metti(mappa, g, 0);
    // Massi e colonne dei campi non ancora risolti tornano al loro posto
    const inizio = nome(mappa, 'partita_');
    for (const k of Object.keys(flags())) {
      if (k.startsWith(inizio) && !valore(mappa, 'campo_' + k.slice(inizio.length))) delete flags()[k];
    }
  }

  /* ── I campi: partita in corso e "risolto" ── */
  const risolto = (mappa, id) => !!valore(mappa, 'campo_' + id);
  const risolvi = (mappa, id) => metti(mappa, 'campo_' + id, 1);
  const partita = (mappa, id) => String(flags()[nome(mappa, 'partita_' + id)] || '').split(';').filter(Boolean);
  function salvaCampo(mappa, id, voci) {
    if (voci.length) flags()[nome(mappa, 'partita_' + id)] = voci.join(';');
    else delete flags()[nome(mappa, 'partita_' + id)];
  }

  /* ── Albano: le colonne. Ogni colonna cade dalla parte opposta a chi la spinge, per due
     caselle intere: tutte e due sul fosso (ponte) o tutte e due sul pavimento (macerie). ── */
  const VERSI = [[0, -1], [0, 1], [1, 0], [-1, 0]];   // nord, sud, est, ovest
  const casella = (righe, x, y) => (righe[y] && righe[y][x]) || '#';
  // cadute: { "x,y": verso }. Risponde con le caselle dove si cammina.
  function suoloColonne(righe, cadute) {
    const libere = new Set();
    righe.forEach((r, y) => [...r].forEach((c, x) => {
      if ('.@>'.includes(c) || (c === 'I' && cadute[x + ',' + y] !== undefined)) libere.add(x + ',' + y);
    }));
    for (const [k, v] of Object.entries(cadute)) {
      const [x, y] = k.split(',').map(Number);
      for (const n of [1, 2]) {
        const a = x + VERSI[v][0] * n, b = y + VERSI[v][1] * n;
        if (casella(righe, a, b) === '~') libere.add(a + ',' + b); else libere.delete(a + ',' + b);
      }
    }
    return libere;
  }
  function puoCadere(righe, cadute, x, y, v) {
    const libere = suoloColonne(righe, cadute);
    const arrivo = [1, 2].map(n => [x + VERSI[v][0] * n, y + VERSI[v][1] * n]);
    const fossi = arrivo.filter(([a, b]) => casella(righe, a, b) === '~').length;
    if (fossi === 1) return false;
    return arrivo.every(([a, b]) => fossi ? !libere.has(a + ',' + b) : libere.has(a + ',' + b));
  }

  function testoLeva(g, v) {
    if (g === 'acqua') return { suono: v ? 'se_m_surf' : 'se_m_whirlpool', durata: 900,
      testo: v ? '🌊 La vasca si riempie: le botti galleggiano!' : '🕳️ La vasca si svuota: spuntano le colonne!' };
    const c = { rossa: '🔴 Leva rossa: i raggi rossi si invertono!', blu: '🔵 Leva blu: i raggi blu si invertono!', verde: '🟢 Leva verde: i raggi verdi si invertono!' };
    return { suono: 'se_m_thunder_wave', durata: 300, testo: c[g] || 'Clac!' };
  }

  /* ── Frascati: la vigna ── */
  const VITI = {
    vite_sole:   'Una vite in pieno sole. Le foglie sono calde e i grappoli lucidi.',
    vite_ombra:  'Una vite cresciuta all\'ombra di un grande albero. Qui fa fresco.',
    vite_stagno: 'Una vite sulla riva dello stagno. La terra è umida fino alle radici.',
    vite_sassi:  'Una vite stretta fra i sassi. La terra è secca e dura.',
    vite_fiori:  'Una vite accanto ai fiori. Gli insetti ci ronzano intorno.',
    vite_roccia: 'Una vite appoggiata a una roccia. Il vento la scuote.',
  };
  const grappoli = mappa => VITI_BUONE.filter(v => valore(mappa, v)).length;
  function vite(mappa, id) {
    const presa = valore(mappa, id), finito = valore(mappa, 'botte');
    return { nome: 'Vite', raccogli: !presa && !finito,
      righe: presa ? ['Da questa vite hai già preso il grappolo.'] : [VITI[id] || 'Una vite.'] };
  }
  function raccogli(mappa, id, giusta) {
    if (giusta) {
      metti(mappa, id, 1);
      const n = grappoli(mappa);
      return { cambiati: [id], righe: [`Uva matura e profumata! Grappoli buoni: ${n} su 3.`].concat(n === 3 ? ['Ora la botte si può riempire.'] : []) };
    }
    const persi = VITI_BUONE.filter(v => valore(mappa, v));
    for (const v of persi) metti(mappa, v, 0);
    return { cambiati: persi, righe: ['Puah, è acerba!', persi.length ? 'Per la sorpresa lasci cadere anche i grappoli buoni. Devi ricominciare la raccolta.' : 'Questa non va bene per la botte. Meglio rileggere il cartello.'] };
  }
  function testoBotte(mappa) {
    const n = grappoli(mappa);
    return n >= 3 ? ['Versi i tre grappoli nella botte. Adesso è piena e pesante...', 'Si muove!']
      : ['Una botte enorme chiude il varco. È vuota e incastrata fra le siepi.', `C'è inciso: «Riempimi con tre grappoli buoni e ti lascio passare». Ne hai ${n}.`];
  }

  return { valore, metti, gira, giaEntrato, entra, risolto, risolvi, partita, salvaCampo, VERSI, suoloColonne, puoCadere, testoLeva, vite, raccogli, grappoli, testoBotte };
})();
