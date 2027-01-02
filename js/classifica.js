/* js/classifica.js — La classifica mondiale di chi ha vinto la Lega (2 gen 2027,
   richiesta di Luca: niente più account GitHub, chi gioca non deve registrarsi).

   I dati stanno su Firebase (Google), piano gratuito. Qui si usano solo le sue
   pagine web con fetch(): nessuno script di altri siti dentro al gioco.
   - Il primo "Sì" crea un'identità anonima (nessun nome, nessuna email). Il suo
     codice sta nel salvataggio (chi cambia telefono e importa la partita ritrova
     la sua riga) E sul telefono: il gioco si salva solo a mano, e chi chiude
     senza salvare altrimenti finirebbe in classifica due volte.
   - Due raccolte, una per difficoltà: classifica_difficile e classifica_facile.
     Ogni riga: nome, vittorie, squadra ("CHARIZARD:82,..."), prima, aggiornata.
   - Chi può scrivere cosa lo decide strumenti/classifica/regole.txt, da
     incollare su Firebase (Firestore → Regole). Se cambi i campi, cambia anche lì.
   - Senza internet non si perde niente: le vittorie stanno in stato.campioniLega
     e allinea() manda quelle mancanti appena torna la rete. */

const Classifica = (function () {
  // Questi due valori NON sono segreti: servono solo a dire quale progetto usare.
  const config = {
    progetto: '',   // "ID progetto" di Firebase
    chiave: '',     // "Chiave API web" di Firebase
    accesso: 'https://identitytoolkit.googleapis.com/v1/accounts:signUp',
    rinnovo: 'https://securetoken.googleapis.com/v1/token',
    archivio: 'https://firestore.googleapis.com/v1',
    anche_in_prova: false,   // true solo nei test: di norma in MODALITA_TEST non si manda nulla
  };
  const QUANTE = 30;                  // righe lette per pagina (il piano gratuito conta le letture)
  const MEMORIA_MS = 5 * 60 * 1000;   // riaprendola entro 5 minuti non si rilegge
  const MODI = ['difficile', 'facile'];
  const memoria = {};
  let gettone = null, scadenza = 0, inCorso = null;

  const pronta = () => !!(config.progetto && config.chiave);
  const radice = () => `projects/${config.progetto}/databases/(default)/documents`;

  // { si, id, codice, inviate } oppure null se non è mai stato chiesto.
  // Vale la copia sul telefono, che è sempre la più recente; comanda il
  // salvataggio solo se è di un'altra identità (partita portata da un altro telefono).
  const CHIAVE_TELEFONO = 'pkc_classifica';
  function dati() {
    let t = null;
    try { t = JSON.parse(localStorage.getItem(CHIAVE_TELEFONO)); } catch (e) {}
    const s = stato.classifica;
    if (t && (!s || !s.codice || s.id === t.id)) stato.classifica = t;
    return stato.classifica || null;
  }
  function ricorda(nuovi) {
    stato.classifica = { ...(dati() || {}), ...nuovi };
    try { localStorage.setItem(CHIAVE_TELEFONO, JSON.stringify(stato.classifica)); } catch (e) {}
  }
  const deciso = () => !!dati();
  const iscritto = () => !!(dati() && dati().si);
  const modoDi = (c) => (c.difficolta === 'difficile' ? 'difficile' : 'facile');
  const vittorieDi = (modo) => (stato.campioniLega || []).filter(c => modoDi(c) === modo);

  // Parole che non devono finire sotto gli occhi di tutti. "intere" = solo se il
  // nome è proprio quello (altrimenti "Ignazio" o "Negroni" resterebbero fuori).
  const VIETATE = /cazz|merd|stronz|puttan|troia|vaffan|coglion|froci|ricchion|pompin|minchi|bastard|porcod|diopor|dioca|hitler|mussolin|fuck|bitch|nigg|porn|shit/;
  const VIETATE_INTERE = /^(nazi|nazista|negr[oaie]|culo|figa|fica|duce|dick|cock|cunt|rape|sex|sesso)$/;
  function nomePulito(t) {
    const nome = String(t == null ? '' : t).normalize('NFC').replace(/[^\p{L}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim();
    const piatto = nome.toLowerCase().normalize('NFD').replace(/[013457@$]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' })[c] || c).replace(/[^a-z]/g, '');
    return !nome || VIETATE.test(piatto) || VIETATE_INTERE.test(piatto) ? 'Allenatore' : nome;
  }

  async function chiedi(url, corpo, tok, metodo) {
    const stop = new AbortController(), sveglia = setTimeout(() => stop.abort(), 12000);
    try {
      const r = await fetch(url, {
        method: metodo || (corpo ? 'POST' : 'GET'), signal: stop.signal, cache: 'no-store',
        headers: { ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(tok ? { Authorization: 'Bearer ' + tok } : {}) },
        body: corpo ? JSON.stringify(corpo) : undefined,
      });
      const dati = await r.json().catch(() => ({}));
      if (r.ok) return dati;
      const e = Array.isArray(dati) ? dati[0] && dati[0].error : dati.error;
      throw Object.assign(new Error((e && e.message) || 'errore ' + r.status), { codice: r.status });
    } finally { clearTimeout(sveglia); }
  }

  // Identità anonima: la prima volta si crea, poi si rinnova da sola.
  async function entra() {
    const c = dati();
    if (gettone && gettone.id === c.id && Date.now() < scadenza) return gettone.tok;
    if (c.codice) {
      try {
        const r = await chiedi(`${config.rinnovo}?key=${config.chiave}`, { grant_type: 'refresh_token', refresh_token: c.codice });
        ricorda({ codice: r.refresh_token, id: r.user_id });
        gettone = { id: r.user_id, tok: r.id_token }; scadenza = Date.now() + (r.expires_in - 120) * 1000;
        return gettone.tok;
      } catch (e) {
        if (!/USER_NOT_FOUND|INVALID_REFRESH_TOKEN|USER_DISABLED/.test(e.message)) throw e;
        ricorda({ inviate: {} });   // identità cancellata da Firebase: se ne fa una nuova
      }
    }
    const r = await chiedi(`${config.accesso}?key=${config.chiave}`, { returnSecureToken: true });
    ricorda({ codice: r.refreshToken, id: r.localId });
    gettone = { id: r.localId, tok: r.idToken }; scadenza = Date.now() + (r.expiresIn - 120) * 1000;
    return gettone.tok;
  }

  const rigaMia = (modo) => `${radice()}/classifica_${modo}/${dati().id}`;
  async function leggiMia(modo, tok) {
    try { return daDocumento(await chiedi(`${config.archivio}/${rigaMia(modo)}`, null, tok)); }
    catch (e) { if (e.codice === 404) return null; throw e; }
  }

  async function manda(modo) {
    const lista = vittorieDi(modo), ultima = lista[lista.length - 1];
    const tok = await entra(), prima = await leggiMia(modo, tok);
    // Partita vecchia ricaricata: sul sito c'è già di più, non si torna indietro.
    if (!prima || prima.vittorie < lista.length) {
      const squadra = (ultima.squadra || []).slice(0, 6).map(p => `${chiaveIconaPokemon(p.nome).slice(0, 14)}:${p.livello}`).join(',');
      const campi = { nome: { stringValue: nomePulito(ultima.giocatore) }, vittorie: { integerValue: String(lista.length) }, squadra: { stringValue: squadra } };
      const ora = (campo) => ({ fieldPath: campo, setToServerValue: 'REQUEST_TIME' });   // la data la mette il server
      await chiedi(`${config.archivio}/${radice()}:commit`, { writes: [{
        update: { name: rigaMia(modo), fields: campi }, updateMask: { fieldPaths: Object.keys(campi) },
        updateTransforms: prima ? [ora('aggiornata')] : [ora('aggiornata'), ora('prima')],
        currentDocument: { exists: !!prima },
      }] }, tok);
      delete memoria[modo];
    }
    ricorda({ inviate: { ...(dati().inviate || {}), [modo]: lista.length } });
  }

  // Manda le vittorie che mancano. Risponde true se è tutto a posto.
  // Una alla volta: se è già in corso si aspetta quella.
  function allinea() {
    if (inCorso) return inCorso;
    if (!pronta() || !iscritto() || (MODALITA_TEST && !config.anche_in_prova)) return Promise.resolve(false);
    const inviate = dati().inviate || {};
    const daFare = MODI.filter(m => vittorieDi(m).length > (inviate[m] || 0));
    if (!daFare.length) return Promise.resolve(true);
    inCorso = (async () => {
      let tutte = true;
      for (const m of daFare) {   // se una non parte, l'altra ci prova lo stesso
        try { await manda(m); }
        catch (e) { tutte = false; console.warn('[Classifica] vittoria non inviata, si riprova più tardi:', e.message); }
      }
      return tutte;
    })().finally(() => { inCorso = null; });
    return inCorso;
  }

  function daDocumento(d) {
    const f = d.fields || {}, v = (c) => f[c] && (f[c].stringValue || f[c].integerValue || f[c].timestampValue) || '';
    return {
      id: String(d.name || '').split('/').pop(), nome: nomePulito(v('nome')),
      vittorie: Math.max(1, Math.min(999, parseInt(v('vittorie'), 10) || 1)), prima: v('prima'),
      squadra: v('squadra').split(',').map(x => /^([A-Z0-9]{2,14}):(\d{1,3})$/.exec(x)).filter(Boolean).slice(0, 6).map(m => ({ nome: m[1], livello: +m[2] })),
    };
  }

  // La pagina di una difficoltà: più vittorie prima; a parità, chi ci è arrivato prima.
  async function leggi(modo) {
    if (memoria[modo] && Date.now() - memoria[modo].ora < MEMORIA_MS) return memoria[modo].righe;
    const r = await chiedi(`${config.archivio}/${radice()}:runQuery`, { structuredQuery: {
      from: [{ collectionId: 'classifica_' + modo }], orderBy: [{ field: { fieldPath: 'vittorie' }, direction: 'DESCENDING' }], limit: QUANTE,
    } });
    const righe = r.filter(x => x.document).map(x => daDocumento(x.document))
      .sort((a, b) => b.vittorie - a.vittorie || (a.prima < b.prima ? -1 : 1));
    righe.forEach((x, i) => { x.posto = i + 1; x.mia = iscritto() && x.id === dati().id; });
    // Iscritto ma fuori dalle prime: la sua riga si aggiunge in fondo.
    if (righe.length >= QUANTE && iscritto() && dati().id && !righe.some(x => x.mia)) {
      const mia = await leggiMia(modo);
      if (mia) righe.push({ ...mia, mia: true, posto: 0 });
    }
    memoria[modo] = { ora: Date.now(), righe };
    return righe;
  }

  async function chiediIscrizione() {
    const lista = stato.campioniLega || [], nome = nomePulito((lista[lista.length - 1] || {}).giocatore);
    const r = await mostraScelta(`Vuoi comparire nella classifica mondiale col nome "${nome}"? Lo vedranno tutti i giocatori.`, 'Sì, mettimi in classifica', 'No, grazie');
    ricorda({ si: r === 1 });
    if (r !== 1) return false;
    const fatto = await allinea();
    mostraToast(fatto ? '🌍 Sei in classifica!' : '🌍 Ci sei quasi: la vittoria parte da sola appena torna internet. Ricordati di salvare!', 5000);
    return true;
  }

  async function togli() {
    if (await mostraScelta('Vuoi togliere il tuo nome dalla classifica mondiale?', 'Sì, toglilo', 'No') !== 1) return false;
    try {
      if (inCorso) await inCorso;
      if (dati().codice) { const tok = await entra(); for (const m of MODI) await chiedi(`${config.archivio}/${rigaMia(m)}`, null, tok, 'DELETE'); }
      ricorda({ si: false, inviate: {} });
      MODI.forEach(m => delete memoria[m]);
      mostraToast('Il tuo nome non è più in classifica.', 3500);
      return true;
    } catch (e) {
      mostraToast('Non riesco a toglierlo ora: controlla internet e riprova.', 4000);
      return false;
    }
  }

  // Dopo ogni vittoria alla Lega: la prima volta chiede, poi fa da sola.
  function dopoLega() {
    if (!pronta()) return Promise.resolve();
    if (!deciso()) return chiediIscrizione();
    return allinea().then(ok => { if (ok) mostraToast('🌍 Classifica mondiale aggiornata!', 3000); });
  }

  window.addEventListener('online', () => { allinea(); });

  return { config, pronta, deciso, iscritto, allinea, leggi, chiediIscrizione, togli, dopoLega, nomePulito };
})();
