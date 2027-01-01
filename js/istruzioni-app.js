/* istruzioni-app.js — Passi per installare il gioco e scaricarlo, per Android e iPhone.
   UNA sola lista, mostrata sia nel gioco (Opzioni → Gioca offline → Istruzioni) sia nella
   pagina da mandare agli amici (installa.html). Se cambia un menu del gioco, si corregge qui. */
const ISTRUZIONI_APP = {
  android: {
    nome: 'Android',
    passi: [
      'Apri il link del gioco con <b>Chrome</b>. Se l\'hai aperto da WhatsApp o Instagram, tocca ⋮ e scegli <b>Apri in Chrome</b>.',
      'Tocca i tre puntini <b>⋮</b> in alto a destra.',
      'Tocca <b>Aggiungi a schermata Home</b>, poi <b>Installa</b>.',
      'Chiudi Chrome e apri il gioco dalla <b>nuova icona</b> con il castello.',
      'Nel gioco premi <b>START</b>, poi <b>Opzioni</b>, poi <b>Gioca offline</b>. Se è la prima volta, scegli prima personaggio e nome.',
      'Collegati al Wi-Fi e tocca <b>Scarica il gioco</b>. Non uscire finché la barra non è piena.',
      'Fatto! Prova in modalità aereo: il gioco deve aprirsi lo stesso.',
    ],
  },
  iphone: {
    nome: 'iPhone',
    passi: [
      'Apri il link del gioco con <b>Safari</b>. Se l\'hai aperto da WhatsApp o Instagram, copia il link e incollalo in Safari.',
      'Tocca <b>Condividi</b> (il quadrato con la freccia in su). Se non lo vedi, tocca prima i tre puntini <b>•••</b>.',
      'Scorri e tocca <b>Aggiungi alla schermata Home</b>, poi <b>Aggiungi</b>.',
      'Chiudi Safari e apri il gioco dalla <b>nuova icona</b> con il castello. È importante: il gioco va scaricato da lì, non da Safari.',
      'Nel gioco premi <b>START</b>, poi <b>Opzioni</b>, poi <b>Gioca offline</b>. Se è la prima volta, scegli prima personaggio e nome.',
      'Collegati al Wi-Fi e tocca <b>Scarica il gioco</b>. Non uscire finché la barra non è piena.',
      'Fatto! Prova in modalità aereo: il gioco deve aprirsi lo stesso.',
    ],
    nota: '<b>Giocavi già in Safari?</b> Prima salva e premi <b>START → Salva → Esporta su file</b>. Poi, nel gioco aperto dall\'icona, <b>START → Salva → Importa da file</b>.',
  },
  avviso: 'Per salvare usa sempre <b>START → Salva → SALVA PARTITA</b>. Non cancellare i dati del sito e non disinstallare l\'app: perderesti i salvataggi.',
  // Telefono di chi guarda (gli iPad recenti si presentano come Mac, ma hanno il tocco)
  telefono() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'iphone' : 'android'; },
  // Disegna le due linguette e la lista dentro "dove"
  disegna(dove, quale = this.telefono()) {
    const t = this[quale];
    dove.innerHTML = '<div class="istr-linguette">' + ['android', 'iphone'].map(k =>
      `<button type="button" data-tel="${k}" aria-pressed="${k === quale}">${this[k].nome}</button>`).join('') + '</div>' +
      `<ol class="istr-passi">${t.passi.map(p => `<li>${p}</li>`).join('')}</ol>` +
      (t.nota ? `<p class="istr-nota">${t.nota}</p>` : '') + `<p class="istr-nota">${this.avviso}</p>`;
    dove.querySelectorAll('[data-tel]').forEach(b => b.addEventListener('click', () => this.disegna(dove, b.dataset.tel)));
  },
};
