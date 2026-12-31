/* ============================================================
   suoni.js — Effetti sonori e versi dei Pokémon.

   Gli effetti sono quelli originali, suonati dalle partiture del gioco
   (strumenti/suoni/build.py) e messi in fila in UN solo file,
   sprites/audio/effetti.ogg: js/elenco-suoni.js dice dove comincia ognuno.
   I versi (sprites/audio/versi/N.ogg) si scaricano quando servono.

   Se qualcosa manca il gioco va avanti in silenzio: nessuna di queste
   funzioni dà errore e nessuna fa aspettare il gioco.
   ============================================================ */

const Suoni = (function () {
  const VOLUME = 0.55, VOLUME_VERSI = 0.6;
  const { posti, numeri } = ELENCO_SUONI;
  let ctx = null, uscita = null, banco = null, scarico = null;
  const versi = new Map();      // id → Promise<AudioBuffer | null>
  const accesi = new Set();     // effetti di mossa in corso (per poterli fermare)

  const attivi = () => !(typeof stato !== 'undefined' && stato && stato.opzioni && stato.opzioni.suoniAttivi === false);

  function contesto() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      uscita = ctx.createGain();
      uscita.connect(ctx.destination);
    }
    // Il browser lo tiene in pausa finché non si tocca lo schermo o un tasto.
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  async function scarica(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ': ' + r.status);
    const dati = await r.arrayBuffer();
    return new Promise((ok, no) => contesto().decodeAudioData(dati, ok, no));
  }

  function prepara() {
    if (!scarico && contesto()) {
      scarico = scarica('sprites/audio/effetti.ogg?v=1').then(b => { banco = b; })
        .catch(e => { console.warn('[Suoni] effetti non disponibili:', e); });
    }
    return scarico;
  }

  // lato: -1 tutto a sinistra … 1 tutto a destra
  function suona(buffer, { volume, lato = 0, ritmo = 1, da = 0, durata, ripeti = false }) {
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buffer; s.playbackRate.value = ritmo; g.gain.value = volume;
    s.connect(g);
    if (lato && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = lato; g.connect(p); p.connect(uscita); }
    else g.connect(uscita);
    if (ripeti) { s.loop = true; s.loopStart = da; s.loopEnd = da + durata; s.start(0, da); }
    else if (durata) s.start(0, da, durata); else s.start(0, da);
    return { ferma: () => { try { s.stop(); } catch (e) { /* già finito */ } }, s };
  }

  // Un effetto per nome ('se_select'…). Risponde con { ferma } o null.
  function fai(nome, opzioni = {}) {
    if (!attivi() || !posti[nome] || !contesto() || ctx.state !== 'running') return null;
    if (!banco) { prepara(); return null; }
    const [da, durata] = posti[nome];
    return suona(banco, { volume: VOLUME * (opzioni.volume || 1), lato: opzioni.lato, ritmo: opzioni.ritmo, da, durata, ripeti: opzioni.ripeti });
  }

  const latoDi = pan => Math.max(-1, Math.min(1, pan / 64)) * 0.7;

  // Un effetto per numero, chiesto dal motore delle mosse (js/motore-smeraldo.js).
  function numero(n, pan) {
    const v = fai(numeri[n], { lato: latoDi(pan) });
    if (v) { accesi.add(v); v.s.onended = () => accesi.delete(v); }
  }
  function zitto() { accesi.forEach(v => v.ferma()); accesi.clear(); }

  function caricaVerso(id) {
    if (!attivi() || !(id >= 1 && id <= 386) || !contesto()) return Promise.resolve(null);
    if (!versi.has(id)) versi.set(id, scarica(`sprites/audio/versi/${id}.ogg`).catch(() => null));
    return versi.get(id);
  }

  // Verso di una specie. ritmo più basso = più grave (KO), più alto = più acuto.
  // Se arriva tardi (rete lenta) si lascia perdere: un verso fuori tempo stona.
  async function verso(id, { ritmo = 1, lato = 0, volume = 1 } = {}) {
    const chiesto = performance.now(), b = await caricaVerso(id);
    if (b && attivi() && ctx.state === 'running' && performance.now() - chiesto < 900) suona(b, { volume: VOLUME_VERSI * volume, lato, ritmo });
  }

  // Al primo tocco o tasto si sveglia l'audio e si scaricano gli effetti.
  const sveglia = () => { if (attivi()) prepara(); };
  ['pointerup', 'keydown', 'touchend'].forEach(e => window.addEventListener(e, sveglia, { passive: true }));

  // Tocco su un bottone dei comandi di lotta, come il suono del cursore originale.
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('#battaglia-console button')) fai('se_select');
  }, true);

  return { prepara, fai, numero, zitto, verso, caricaVerso };
})();
