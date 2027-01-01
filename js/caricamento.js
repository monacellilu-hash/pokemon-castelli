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
  return { mostra, nascondi };
})();
