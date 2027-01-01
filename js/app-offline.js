/* ============================================================
   app-offline.js — Il gioco come APP (1 gen 2027, richiesta di Luca)
   - "Installa": mette l'icona sulla schermata Home, a schermo intero.
   - "Scarica": copia TUTTO il gioco sul telefono (app/elenco.json dice
     quali file), poi sw.js lo fa partire anche senza internet.
   Si apre da Opzioni → Gioca offline. Lo scaricamento parte solo se lo
   chiede il giocatore (sono decine di MB); se si interrompe, riprende da
   dove era. Dopo, a ogni avvio con la rete scarica da solo solo i file cambiati.
   ============================================================ */
const AppOffline = (function () {
  const MAGAZZINO = 'castelli-offline', CHIAVE_FATTI = 'castelli_offline_fatti', CHIAVE_PRONTO = 'castelli_offline_pronto';
  const INSIEME = 6;                      // file scaricati in contemporanea
  const supportato = 'serviceWorker' in navigator && 'caches' in window && window.isSecureContext;
  // In locale resta spento (chi modifica le mappe deve vedere sempre i file nuovi); ?app lo accende per le prove.
  const inLocale = /^(localhost|127\.)/.test(location.hostname) && !/[?&]app\b/.test(location.search);
  let invito = null;                      // richiesta di installazione di Chrome, da usare al tocco
  let inCorso = false, percento = 0, messaggio = '', avvisa = null;

  const leggi = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (e) { return v; } };
  const scrivi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* memoria piena */ } };
  const pronto = () => !!leggi(CHIAVE_PRONTO, false);
  const installata = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  const mb = b => Math.max(1, Math.round(b / 1048576)) + ' MB';
  const percorso = f => f.split('/').map(encodeURIComponent).join('/');
  const chiaveFile = f => new URL('./', location.href).href + percorso(f);   // vedi chiave() in sw.js

  async function leggiElenco() {
    const r = await fetch('app/elenco.json?scarico=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('elenco ' + r.status);
    return r.json();
  }

  // Scarica solo i file nuovi o cambiati. I già fatti si ricordano con la loro impronta.
  async function scarica() {
    if (inCorso || !supportato) return false;
    inCorso = true; percento = 0; messaggio = ''; aggiorna();
    let blocco = null;
    try {
      const elenco = await leggiElenco();
      const magazzino = await caches.open(MAGAZZINO);
      // Il telefono può aver buttato via la copia per fare spazio: si guarda quella vera.
      const presenti = new Set((await magazzino.keys()).map(r => r.url));
      const fatti = leggi(CHIAVE_FATTI, {});
      const daFare = elenco.file.filter(([f, , i]) => fatti[f] !== i || !presenti.has(chiaveFile(f)));
      const totale = daFare.reduce((s, f) => s + f[1], 0) || 1;
      if (navigator.storage && navigator.storage.estimate) {
        const s = await navigator.storage.estimate();
        if (s.quota && s.quota - s.usage < totale * 1.1) { const e = new Error('spazio'); e.spazio = mb(totale); throw e; }
      }
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      if (daFare.length > 50 && navigator.wakeLock) blocco = await navigator.wakeLock.request('screen').catch(() => null);
      let byte = 0, n = 0, errore = null;
      const coda = daFare.slice();
      await Promise.all(Array.from({ length: INSIEME }, async () => {
        while (coda.length && !errore) {
          const [f, peso, impronta] = coda.shift();
          try { await unFile(magazzino, f, impronta); } catch (e) { errore = e; return; }
          fatti[f] = impronta; byte += peso;
          percento = Math.min(99, Math.floor(byte / totale * 100));
          if (++n % 40 === 0) scrivi(CHIAVE_FATTI, fatti);
          aggiorna();
        }
      }));
      scrivi(CHIAVE_FATTI, fatti);
      if (errore) throw errore;
      // Via i file che nel gioco non ci sono più
      const validi = new Set(elenco.file.map(([f]) => chiaveFile(f)));
      for (const r of await magazzino.keys()) if (!validi.has(r.url)) await magazzino.delete(r);
      scrivi(CHIAVE_FATTI, Object.fromEntries(elenco.file.map(([f, , i]) => [f, i])));
      scrivi(CHIAVE_PRONTO, true);
      if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('ricontrolla');
      return true;
    } catch (e) {
      console.warn('[offline]', e);
      messaggio = e.spazio ? `Non c'è abbastanza spazio sul telefono: servono ${e.spazio}.`
        : 'Scaricamento interrotto. Controlla la connessione e tocca di nuovo: riprende da dove era.';
      return false;
    } finally {
      if (blocco) blocco.release().catch(() => {});
      inCorso = false; aggiorna();
    }
  }

  async function unFile(magazzino, f, impronta) {
    for (let t = 1; ; t++) {
      try {
        const r = await fetch(percorso(f) + '?scarico=' + impronta);
        if (!r.ok) throw new Error(r.status + ' ' + f);
        await magazzino.put(chiaveFile(f), r);
        return;
      } catch (e) {
        if (t === 3) throw e;
        await new Promise(ok => setTimeout(ok, 800 * t));
      }
    }
  }

  // ---- Finestra ----
  const el = id => document.getElementById(id);
  async function apri() {
    const ov = el('overlay-offline');
    let peso = '', aperte = false;
    ISTRUZIONI_APP.disegna(el('offline-istruzioni'));
    const disegna = () => {
      el('offline-stato').textContent = !supportato ? 'Questo browser non permette di giocare offline. Prova con Chrome o Safari aggiornati.'
        : inCorso ? `Sto scaricando: ${percento}%. Lascia aperto il gioco.`
        : messaggio || (pronto() ? 'Il gioco è sul telefono: puoi giocare anche senza internet. Si aggiorna da solo quando c\'è la rete.'
          : 'Scarica tutto il gioco sul telefono per giocare anche senza internet. Meglio con il Wi-Fi.');
      el('offline-barra').style.width = (inCorso ? percento : pronto() ? 100 : 0) + '%';
      const bS = el('btn-offline-scarica');
      bS.classList.toggle('nascosto', !supportato || pronto() && !messaggio);
      bS.disabled = inCorso;
      bS.textContent = inCorso ? 'Scaricamento…' : messaggio ? 'Riprova' : 'Scarica il gioco' + (peso ? ` (${peso})` : '');
      el('btn-offline-installa').classList.toggle('nascosto', !invito || installata());
      el('offline-istruzioni').classList.toggle('nascosto', !aperte);
      el('btn-offline-istruzioni').textContent = aperte ? 'Nascondi istruzioni' : 'Istruzioni';
    };
    const onS = () => scarica(), onI = async () => { const i = invito; invito = null; i.prompt(); await i.userChoice.catch(() => {}); disegna(); };
    const onP = () => { aperte = !aperte; disegna(); el('offline-card').scrollTop = 0; };
    avvisa = disegna; disegna();
    ov.classList.remove('nascosto');
    if (supportato && !pronto()) leggiElenco().then(e => { peso = mb(e.file.reduce((s, f) => s + f[1], 0)); disegna(); }).catch(() => {});
    el('btn-offline-scarica').addEventListener('click', onS);
    el('btn-offline-installa').addEventListener('click', onI);
    el('btn-offline-istruzioni').addEventListener('click', onP);
    await new Promise(ok => {
      // B o Esc chiudono, come in ogni altro menu (in cattura: il menu sotto non deve sentirli)
      const tasto = e => { if (/^(Escape|b|B|x|X)$/.test(e.key)) { e.stopPropagation(); e.preventDefault(); fine(); } };
      const fine = () => { document.removeEventListener('keydown', tasto, true); el('btn-offline-chiudi').removeEventListener('click', fine); ok(); };
      document.addEventListener('keydown', tasto, true);
      el('btn-offline-chiudi').addEventListener('click', fine);
    });
    el('btn-offline-scarica').removeEventListener('click', onS);
    el('btn-offline-installa').removeEventListener('click', onI);
    el('btn-offline-istruzioni').removeEventListener('click', onP);
    avvisa = null; ov.classList.add('nascosto');
  }
  function aggiorna() { if (avvisa) avvisa(); }
  const etichetta = () => inCorso ? `Scarico: ${percento}%` : pronto() ? 'Pronto' : 'Scarica';

  // ---- Avvio ----
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; aggiorna(); });
  window.addEventListener('appinstalled', () => { invito = null; aggiorna(); });
  if (supportato && !inLocale) window.addEventListener('load', async () => {
    try { await navigator.serviceWorker.register('sw.js'); } catch (e) { console.warn('[offline] sw', e); return; }
    if (!pronto()) return;
    // Copia buttata via dal telefono: si torna a "Scarica", senza far finta di nulla.
    if (!await caches.has(MAGAZZINO)) { scrivi(CHIAVE_PRONTO, false); scrivi(CHIAVE_FATTI, {}); return; }
    // Aggiornamento silenzioso, a gioco già partito. Se fallisce si ritenta al prossimo avvio.
    if (navigator.onLine) setTimeout(() => scarica().then(() => { messaggio = ''; }), 15000);
  });
  return { apri, scarica, etichetta, pronto };
})();
