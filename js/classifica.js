/* js/classifica.js — La classifica mondiale di chi ha vinto la Lega (2 gen 2027,
   richiesta di Luca: niente GitHub, un account con username e password).

   I dati stanno su Firebase (Google), piano gratuito. Qui si usano solo le sue
   pagine web con fetch(): nessuno script di altri siti dentro al gioco.
   - ACCOUNT: username (unico) e password, niente email. Firebase però vuole
     un'email: gliene diamo una finta fatta col nome (nome@pkc.example.com), che non
     esiste e non riceve nulla. La password non viene MAI salvata nel gioco: resta
     solo il "codice" con cui Firebase riconosce il telefono.
   - ALBO D'ORO: ogni account ha un posto solo, quello della PRIMA vittoria
     (1° Campione, 2° Campione...), con la squadra di quel giorno. Non cambia più.
   - VETERANI: quante volte la Lega è stata vinta in tutto, con l'ultima squadra.
   - Raccolte: campioni/<account> (una riga a testa) e contatori/campioni (a che
     posto siamo arrivati). Chi può scrivere cosa lo decide
     strumenti/classifica/regole.txt, da incollare su Firebase (Firestore →
     Regole). Se cambi i campi, cambia anche lì.
   - Senza internet non si perde niente: le vittorie stanno in stato.campioniLega
     e allinea() manda quelle nuove (data più recente di "ultima") appena torna la rete. */

const Classifica = (function () {
  // Questi due valori NON sono segreti: servono solo a dire quale progetto usare.
  const config = {
    progetto: '',   // "ID progetto" di Firebase
    chiave: '',     // "Chiave API web" di Firebase
    account: 'https://identitytoolkit.googleapis.com/v1/accounts',
    rinnovo: 'https://securetoken.googleapis.com/v1/token',
    archivio: 'https://firestore.googleapis.com/v1',
    anche_in_prova: false,   // true solo nei test: di norma in MODALITA_TEST non si manda nulla
  };
  const QUANTE = 30;                  // righe lette per pagina (il piano gratuito conta le letture)
  const MEMORIA_MS = 5 * 60 * 1000;   // riaprendola entro 5 minuti non si rilegge
  let memoria = {};
  let gettone = null, scadenza = 0, inCorso = null;

  const pronta = () => !!(config.progetto && config.chiave);
  const radice = () => `projects/${config.progetto}/databases/(default)/documents`;

  // { si, nome, id, codice, ultima } oppure null se non è mai stato chiesto.
  // "ultima" = data dell'ultima vittoria già mandata. Vale la copia sul telefono, che
  // è sempre la più recente; comanda il salvataggio solo se è di un altro account.
  const CHIAVE_TELEFONO = 'pkc_classifica';
  function dati() {
    let t = null;
    try { t = JSON.parse(localStorage.getItem(CHIAVE_TELEFONO)); } catch (e) {}
    const s = stato.classifica;
    if (t && (!s || !s.codice || s.id === t.id || !t.si)) stato.classifica = t;
    return stato.classifica || null;
  }
  function ricorda(nuovi) {
    stato.classifica = { ...(dati() || {}), ...nuovi };
    try { localStorage.setItem(CHIAVE_TELEFONO, JSON.stringify(stato.classifica)); } catch (e) {}
  }
  function dimentica() { gettone = null; memoria = {}; ricorda({ si: false, nome: '', id: '', codice: '', ultima: '' }); }
  const deciso = () => !!dati();
  const iscritto = () => !!(dati() && dati().si && dati().codice);
  const nome = () => (iscritto() && dati().nome) || '';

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

  // Il nome dell'account: lettere, numeri e _ (serve anche per l'email finta).
  const nomeGiusto = (n) => /^[A-Za-z0-9_]{3,12}$/.test(n) && nomePulito(n) === n;
  const emailDi = (n) => n.toLowerCase() + '@pkc.example.com';

  const ERRORI = [
    [/EMAIL_EXISTS/, 'Questo nome è già preso: provane un altro.'],
    [/INVALID_LOGIN_CREDENTIALS|EMAIL_NOT_FOUND|INVALID_PASSWORD|USER_DISABLED/, 'Nome o password sbagliati.'],
    [/WEAK_PASSWORD/, 'La password deve avere almeno 6 caratteri.'],
    [/TOO_MANY_ATTEMPTS/, 'Troppi tentativi. Riprova tra qualche minuto.'],
  ];
  const spiega = (e) => (ERRORI.find(([r]) => r.test(e.message)) || [0, 'Non riesco a collegarmi. Controlla internet e riprova.'])[1];

  // quale: 'signUp' (account nuovo) oppure 'signInWithPassword' (account che c'è già).
  async function collega(quale, n, password) {
    const r = await chiedi(`${config.account}:${quale}?key=${config.chiave}`, { email: emailDi(n), password, returnSecureToken: true });
    if (!iscritto() || dati().id !== r.localId) ricorda({ ultima: '' });   // un altro account: le sue date le dirà la sua riga
    ricorda({ si: true, nome: n, id: r.localId, codice: r.refreshToken });
    gettone = { id: r.localId, tok: r.idToken }; scadenza = Date.now() + (r.expiresIn - 120) * 1000;
    memoria = {};
    return gettone.tok;
  }

  // Il permesso di Firebase dura un'ora: qui si rinnova da solo, senza richiedere la password.
  async function entra() {
    const c = dati();
    if (gettone && gettone.id === c.id && Date.now() < scadenza) return gettone.tok;
    try {
      const r = await chiedi(`${config.rinnovo}?key=${config.chiave}`, { grant_type: 'refresh_token', refresh_token: c.codice });
      ricorda({ codice: r.refresh_token, id: r.user_id });
      gettone = { id: r.user_id, tok: r.id_token }; scadenza = Date.now() + (r.expires_in - 120) * 1000;
      return gettone.tok;
    } catch (e) {
      // Account eliminato da un altro telefono: qui si torna a "non iscritto".
      if (/USER_NOT_FOUND|INVALID_REFRESH_TOKEN|TOKEN_EXPIRED|USER_DISABLED/.test(e.message)) dimentica();
      throw e;
    }
  }

  const percorso = (x) => `${radice()}/${x}`;
  async function leggiUno(x, tok) {
    try { return await chiedi(`${config.archivio}/${percorso(x)}`, null, tok); }
    catch (e) { if (e.codice === 404) return null; throw e; }
  }
  const mia = () => 'campioni/' + dati().id;

  const testo = (v) => ({ stringValue: v }), numero = (v) => ({ integerValue: String(v) });
  const ora = (campo) => ({ fieldPath: campo, setToServerValue: 'REQUEST_TIME' });   // la data la mette il server
  const scriviSquadra = (c) => testo((c.squadra || []).slice(0, 6).map(p => `${chiaveIconaPokemon(p.nome).slice(0, 14)}:${p.livello}`).join(','));
  const modoDi = (c) => testo(c.difficolta === 'facile' ? 'facile' : 'difficile');
  const scrivi = (writes, tok) => chiedi(`${config.archivio}/${radice()}:commit`, { writes }, tok);

  async function manda() {
    const tok = await entra(), prima = await leggiUno(mia(), tok);
    const ultimaLa = prima ? prima.fields.ultima.stringValue : '';
    // Solo le vittorie più recenti dell'ultima che il sito conosce: così una partita
    // vecchia ricaricata non conta due volte, e una partita nuova si aggiunge.
    const nuove = (stato.campioniLega || []).filter(c => c.data > ultimaLa).slice(-30);
    if (nuove.length) {
      const fine = nuove[nuove.length - 1];
      const campi = {
        vittorie: numero((prima ? +prima.fields.vittorie.integerValue : 0) + nuove.length),
        ultima: testo(fine.data), ultimoModo: modoDi(fine), ultimaSquadra: scriviSquadra(fine),
      };
      if (prima) {
        await scrivi([{ update: { name: percorso(mia()), fields: campi }, updateMask: { fieldPaths: Object.keys(campi) },
          updateTransforms: [ora('aggiornata')], currentDocument: { updateTime: prima.updateTime } }], tok);
      } else await primaVolta(campi, nuove[0], tok);
      memoria = {};
    }
    const lista = stato.campioniLega || [];
    ricorda({ ultima: [ultimaLa, ...lista.map(c => c.data)].sort().pop() });
  }

  // La prima vittoria prende il posto successivo dell'Albo d'oro: riga e contatore si
  // scrivono INSIEME. Se nello stesso istante entra un altro, si riprova col posto dopo.
  async function primaVolta(campi, vittoria, tok) {
    for (let giro = 0; ; giro++) {
      const c = await leggiUno('contatori/campioni', tok), posto = (c ? +c.fields.n.integerValue : 0) + 1;
      const riga = { ...campi, nome: testo(dati().nome), posto: numero(posto), modo: modoDi(vittoria), squadra: scriviSquadra(vittoria) };
      try {
        return await scrivi([
          { update: { name: percorso(mia()), fields: riga }, updateTransforms: [ora('prima'), ora('aggiornata')], currentDocument: { exists: false } },
          { update: { name: percorso('contatori/campioni'), fields: { n: numero(posto) } }, currentDocument: c ? { updateTime: c.updateTime } : { exists: false } },
        ], tok);
      } catch (e) {
        if (giro >= 4 || ![400, 403, 409].includes(e.codice)) throw e;
        await new Promise(r => setTimeout(r, 200 + Math.random() * 600));
      }
    }
  }

  // Manda le vittorie che mancano. Risponde true se è tutto a posto.
  // Una alla volta: se è già in corso si aspetta quella.
  function allinea() {
    if (inCorso) return inCorso;
    if (!pronta() || !iscritto() || (MODALITA_TEST && !config.anche_in_prova)) return Promise.resolve(false);
    const ultima = dati().ultima || '';
    if (!(stato.campioniLega || []).some(c => c.data > ultima)) return Promise.resolve(true);
    inCorso = manda().then(() => true, (e) => { console.warn('[Classifica] vittoria non inviata, si riprova più tardi:', e.message); return false; })
      .finally(() => { inCorso = null; });
    return inCorso;
  }

  function daDocumento(d) {
    const f = d.fields || {}, v = (c) => f[c] && (f[c].stringValue || f[c].integerValue || f[c].timestampValue) || '';
    const intero = (c, max) => Math.max(1, Math.min(max, parseInt(v(c), 10) || 1));
    const squadra = (c) => v(c).split(',').map(x => /^([A-Z0-9]{2,14}):(\d{1,3})$/.exec(x)).filter(Boolean).slice(0, 6).map(m => ({ nome: m[1], livello: +m[2] }));
    const modo = (c) => (v(c) === 'facile' ? 'Facile' : 'Difficile');
    const id = String(d.name || '').split('/').pop();
    return {
      id, mia: iscritto() && id === dati().id, nome: nomePulito(v('nome')), posto: intero('posto', 999999), vittorie: intero('vittorie', 9999),
      prima: v('prima'), aggiornata: v('aggiornata'), modo: modo('modo'), squadra: squadra('squadra'), ultimoModo: modo('ultimoModo'), ultimaSquadra: squadra('ultimaSquadra'),
    };
  }

  // pagina: 'albo' (il posto della prima vittoria) o 'veterani' (chi l'ha vinta più volte, da 2 in su).
  async function leggi(pagina) {
    if (memoria[pagina] && Date.now() - memoria[pagina].ora < MEMORIA_MS) return memoria[pagina].righe;
    const campo = (c) => ({ fieldPath: c }), albo = pagina === 'albo';
    const r = await chiedi(`${config.archivio}/${radice()}:runQuery`, { structuredQuery: {
      from: [{ collectionId: 'campioni' }], limit: QUANTE,
      orderBy: [{ field: campo(albo ? 'posto' : 'vittorie'), direction: albo ? 'ASCENDING' : 'DESCENDING' }],
      ...(albo ? {} : { where: { fieldFilter: { field: campo('vittorie'), op: 'GREATER_THAN_OR_EQUAL', value: numero(2) } } }),
    } });
    const righe = r.filter(x => x.document).map(x => daDocumento(x.document));
    if (!albo) righe.sort((a, b) => b.vittorie - a.vittorie || (a.aggiornata < b.aggiornata ? -1 : 1));
    righe.forEach((x, i) => { x.numero = albo ? x.posto : i + 1; });
    // Iscritto ma fuori dalle prime: la sua riga si aggiunge in fondo.
    if (righe.length >= QUANTE && iscritto() && !righe.some(x => x.mia)) {
      const d = await leggiUno(mia()), io = d && daDocumento(d);
      if (io && (albo || io.vittorie > 1)) righe.push({ ...io, numero: albo ? io.posto : 0 });
    }
    memoria[pagina] = { ora: Date.now(), righe };
    return righe;
  }

  /* ── La finestra dell'account (#overlay-account in index.html) ──
     modo: 'nuovo', 'entra' oppure 'elimina'. Risponde true se è andata a buon fine. */
  function finestra(modo) {
    const $ = (id) => document.getElementById(id), box = $('overlay-account');
    const TESTI = {
      nuovo: ['Crea il tuo account', 'Il nome lo vedranno tutti. Scegli una password nuova, che non usi altrove, e segnatela: se la perdi non si recupera.', 'Crea account', 'Ho già un account'],
      entra: ['Entra nel tuo account', 'Scrivi nome e password che hai scelto la prima volta.', 'Entra', 'Crea un account nuovo'],
      elimina: ['Elimina account', 'Perdi per sempre il tuo posto nell\'Albo d\'oro. Per confermare scrivi la password.', 'Elimina per sempre', ''],
    };
    return new Promise(resolve => {
      const mostra = () => {
        const [titolo, aiuto, ok, altro] = TESTI[modo];
        $('account-titolo').textContent = titolo; $('account-aiuto').textContent = aiuto;
        $('account-ok').textContent = ok; $('account-altro').textContent = altro;
        $('account-altro').style.display = altro ? '' : 'none';
        $('account-nome').style.display = modo === 'elimina' ? 'none' : '';
        $('account-password').autocomplete = modo === 'nuovo' ? 'new-password' : 'current-password';
        $('account-errore').textContent = '';
      };
      const proposta = String(stato.nomeGiocatore || '').normalize('NFD').replace(/[^A-Za-z0-9_]/g, '').slice(0, 12);
      $('account-nome').value = nomeGiusto(proposta) ? proposta : '';
      $('account-password').value = ''; $('account-password').type = 'password'; $('account-vedi').checked = false;
      let occupato = false;
      const chiudi = (esito) => { box.classList.add('nascosto'); $('account-password').value = ''; $('account-form').onsubmit = null; if (document.activeElement) document.activeElement.blur(); resolve(esito); };
      // I tasti premuti qui dentro servono a scrivere: non devono arrivare al gioco.
      ['keydown', 'keyup', 'keypress'].forEach(t => { box['on' + t] = (e) => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape' && !occupato) chiudi(false); }; });
      $('account-vedi').onchange = () => { $('account-password').type = $('account-vedi').checked ? 'text' : 'password'; };
      $('account-altro').onclick = () => { if (!occupato) { modo = modo === 'nuovo' ? 'entra' : 'nuovo'; mostra(); } };
      $('account-annulla').onclick = () => { if (!occupato) chiudi(false); };
      $('account-form').onsubmit = async (e) => {
        e.preventDefault();
        if (occupato) return;
        const n = modo === 'elimina' ? nome() : $('account-nome').value.trim(), password = $('account-password').value;
        const errore = (t) => { $('account-errore').textContent = t; };
        if (!nomeGiusto(n)) return errore(/^[A-Za-z0-9_]{3,12}$/.test(n) ? 'Questo nome non si può usare: scegline un altro.' : 'Il nome va da 3 a 12 caratteri: lettere, numeri e _ senza spazi.');
        if (password.length < 6) return errore('La password deve avere almeno 6 caratteri.');
        occupato = true; errore('Un momento...');
        try {
          if (modo === 'elimina') await elimina(password);
          else await collega(modo === 'nuovo' ? 'signUp' : 'signInWithPassword', n, password);
          occupato = false; chiudi(true);
        } catch (err) { occupato = false; errore(spiega(err)); }
      };
      mostra();
      box.classList.remove('nascosto');
    });
  }

  async function elimina(password) {
    if (inCorso) await inCorso;
    const tok = await collega('signInWithPassword', nome(), password);   // Firebase vuole un accesso fresco
    await chiedi(`${config.archivio}/${percorso(mia())}`, null, tok, 'DELETE');
    await chiedi(`${config.account}:delete?key=${config.chiave}`, { idToken: tok });
    dimentica();
  }

  async function partecipa() {
    if (!await finestra('nuovo')) return false;
    const vinta = (stato.campioniLega || []).length, fatto = await allinea();
    mostraToast(!vinta ? '🌍 Account pronto! Comparirai in classifica quando vincerai la Lega.'
      : fatto ? '🌍 Sei in classifica!' : '🌍 Ci sei quasi: la vittoria parte da sola appena torna internet. Ricordati di salvare!', 5000);
    return true;
  }

  // Tasto A nella pagina della classifica.
  async function gestisci() {
    if (!iscritto()) return partecipa();
    const n = await mostraSceltaLista(`Account: ${nome()}`, ['Esci da questo account', 'Elimina account']);
    if (n === 0) { dimentica(); mostraToast('Sei fuori dall\'account. Il tuo posto in classifica resta lì.', 4000); return true; }
    if (n === 1 && await finestra('elimina')) { mostraToast('Account eliminato.', 3500); return true; }
    return false;
  }

  // Dopo ogni vittoria alla Lega: la prima volta chiede, poi fa da sola.
  async function dopoLega() {
    if (!pronta()) return;
    if (!deciso()) {
      const r = await mostraScelta('Vuoi entrare nella classifica mondiale dei Campioni? Bastano un nome e una password.', 'Sì, certo!', 'No, grazie');
      if (r !== 1) { ricorda({ si: false }); return; }
      await partecipa();   // se annulla, la prossima vittoria glielo richiede
      return;
    }
    if (iscritto() && await allinea()) mostraToast('🌍 Classifica mondiale aggiornata!', 3000);
  }

  window.addEventListener('online', () => { allinea(); });

  return { config, pronta, deciso, iscritto, nome, allinea, leggi, gestisci, dopoLega, nomePulito };
})();
