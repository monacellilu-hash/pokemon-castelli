/* caricamento.js — schermata "Caricamento…" (1 gen 2027, richiesta di Luca: con lo
   schermo nero non si capiva che il gioco stava caricando). Charmander diventa
   Charmeleon e poi Charizard: disegno in index.html, animazione in style.css (va
   avanti da sola anche mentre il gioco lavora). È visibile già all'apertura. */
const Caricamento = (() => {
  const LENTO_MS = 12000;   // dopo tanto tempo lo si dice
  let attesa = null, lento = null;
  const el = () => document.getElementById('caricamento');
  const scritta = t => { const s = document.getElementById('caricamento-testo'); if (s) s.textContent = t; };
  function appare() {
    clearTimeout(lento);
    scritta('Caricamento');
    lento = setTimeout(() => scritta('Connessione lenta, ancora un attimo'), LENTO_MS);
    el().classList.remove('via');
  }
  // ritardo: i cambi mappa veloci non devono far lampeggiare la schermata
  function mostra(ritardo) {
    clearTimeout(attesa);
    if (ritardo) attesa = setTimeout(appare, ritardo); else appare();
  }
  function nascondi() {
    clearTimeout(attesa); clearTimeout(lento);
    el().classList.add('via');
  }
  appare();

  // Gioco aggiornato? Il telefono può tenere da parte la pagina vecchia per qualche
  // minuto: così girava il programma di prima con le mappe nuove, e mancavano dei
  // disegni (1 gen 2027, fontana di Marino). Si confrontano i "?v=" con quelli del
  // sito: se sono diversi si ricarica da soli, solo mentre c'è ancora questa schermata.
  async function controllaVersione() {
    if (/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname) && !/[?&]versione/.test(location.search)) return;
    const firma = html => [...html.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map(m => m[1]).join();
    try {
      const nuova = await fetch(location.href.split('#')[0], { cache: 'reload' }).then(r => (r.ok ? r.text() : ''));
      if (document.readyState === 'loading') await new Promise(ok => document.addEventListener('DOMContentLoaded', ok));
      const sito = firma(nuova), qui = firma(document.documentElement.outerHTML);
      if (!sito || sito === qui || el().classList.contains('via')) return;
      if (sessionStorage.getItem('versione-ricaricata') === sito) return;   // mai due volte di fila
      sessionStorage.setItem('versione-ricaricata', sito);
      scritta('Aggiorno il gioco');
      location.reload();
    } catch (e) { /* senza internet si gioca con quello che c'è */ }
  }
  controllaVersione();
  return { mostra, nascondi };
})();
