/* js/interfaccia-lotta.js — Come si presenta la lotta: disposizione della
   schermata (telefono in verticale, in orizzontale, computer), pulsanti dei
   menu, schede ("vuoi cambiare?", salita di livello, mossa da dimenticare),
   Pokémon appoggiati al terreno e animazione del KO.

   Qui c'è solo il DISEGNO: cosa succede quando si preme un pulsante lo decide
   js/battle.js. L'aspetto (colori, misure) sta in stile-lotta.css. */

const InterfacciaLotta = (() => {
  const $ = id => document.getElementById(id);

  /* ---------- Disposizione ----------
     Il campo è sempre 4:3 (le animazioni originali sono nate così). Attorno:
     - schermo più alto che largo: campo in alto a tutta larghezza, comandi sotto;
     - schermo più largo che alto: campo a sinistra, comandi in colonna a destra. */
  function disponi() {
    const s = $('schermata-battaglia'), campo = $('battaglia-campo');
    const W = s.clientWidth, H = s.clientHeight;
    if (!W || !H) return;
    const affianco = W / H > 1.1;
    s.classList.toggle('affianco', affianco);
    s.classList.toggle('colonna', !affianco);
    let lc, hc;   // larghezza e altezza dei comandi
    if (affianco) {
      lc = Math.min(Math.max(W - H * 4 / 3, Math.min(W * 0.36, 360)), 560);
      hc = H;
      campo.style.width = Math.min(W - lc, H * 4 / 3) + 'px';
      campo.style.height = '100%';
      $('battaglia-console').style.flex = '0 0 ' + lc + 'px';
    } else {
      const alto = Math.min(W * 0.75, H * 0.56);
      lc = Math.min(W, 760);
      hc = H - alto;
      campo.style.width = '100%';
      campo.style.height = alto + 'px';
      $('battaglia-console').style.flex = '';
    }
    const u = Math.max(0.7, Math.min(lc / 360, hc / 350, 2));
    s.style.setProperty('--u', u.toFixed(3) + 'px');
    s.classList.toggle('basso', hc / u < 385);
  }

  // Mentre si lotta i tasti a schermo della mappa si nascondono (stile-lotta.css).
  new MutationObserver(() => {
    const aperta = !$('schermata-battaglia').classList.contains('nascosto');
    document.body.classList.toggle('in-lotta', aperta);
    if (aperta) window.dispatchEvent(new Event('resize'));
  }).observe($('schermata-battaglia'), { attributes: true, attributeFilter: ['class'] });

  /* ---------- Pezzi ---------- */
  const COLORI = {
    normal: '#9a9a78', fire: '#e8702a', water: '#4f86ea', electric: '#d6a614', grass: '#5fae3e', ice: '#4fb0b8',
    fighting: '#b93a2e', poison: '#9a46a0', ground: '#c0953a', flying: '#8a7ce0', psychic: '#ea4f7c', bug: '#93a31c',
    rock: '#a8923a', ghost: '#6b5490', dragon: '#6a38ee', dark: '#66503f', steel: '#8080a4', fairy: '#d882ac',
  };
  const SIGLE = { paralysis: 'PAR', poison: 'VEL', burn: 'SCT', sleep: 'SON', freeze: 'CON' };
  const colore = tipo => COLORI[tipo] || '#888';
  const nomeTipo = tipo => String((typeof TIPO_NOMI !== 'undefined' && TIPO_NOMI[tipo]) || tipo).toUpperCase();
  const icona = (pkm, lato) => `<span class="icona-pkm" style="--lato:${lato};background-image:url('sprites/pokemon_icons/${chiaveIconaPokemon(pkm.nome)}.png')"></span>`;

  // Targhetta dello stato: { classe, sigla } oppure null
  function condizione(pkm) {
    const t = pkm.condizione && pkm.condizione.tipo;
    if (t) return { classe: t, sigla: SIGLE[t] || String(t).slice(0, 3).toUpperCase() };
    return pkm.confusione ? { classe: 'confusione', sigla: 'CNF' } : null;
  }
  function targhetta(pkm) {
    const c = condizione(pkm);
    return c ? `<span class="stato-pkm ${c.classe}">${c.sigla}</span>` : '';
  }

  // Nome, livello e stato nel pannello dei PS. I nomi lunghi si stringono.
  function intestazione(lato, suf, pkm, dopoNome = '') {
    const nome = $(lato + '-nome' + suf);
    nome.innerHTML = pkm.nome + dopoNome;
    const lettere = pkm.nome.length + (dopoNome ? 1.4 : 0);
    const info = $('info-' + lato + suf);
    const largo = $('schermata-battaglia').classList.contains('doppia') ? 130 : 154;
    nome.style.fontSize = Math.min(14, Math.floor(largo / lettere)) + 'px';
    $(lato + '-lv' + suf).textContent = 'Lv.' + pkm.livello;
    let el = info.querySelector(':scope > .stato-pkm');
    if (!el) { el = document.createElement('span'); info.appendChild(el); }
    const c = condizione(pkm);
    el.className = 'stato-pkm ' + (c ? c.classe : '');
    el.textContent = c ? c.sigla : '';
    segnali(info, pkm);
  }

  // Targhette accanto al pannello: statistiche salite (verdi) o scese (rosse),
  // confusione, infatuazione e maledizione. La Guida le spiega ("I segnali in lotta").
  const SIGLE_STAT = { attack: 'ATT', defense: 'DIF', 'special-attack': 'A.SP', 'special-defense': 'D.SP', speed: 'VELOC', accuracy: 'PREC', evasion: 'ELU' };
  function segnali(info, pkm) {
    let el = info.querySelector(':scope > .segnali');
    if (!el) { el = document.createElement('div'); el.className = 'segnali'; info.appendChild(el); }
    const t = [];
    if (pkm.confusione > 0 && pkm.condizione) t.push('<i class="confusione">CNF</i>');
    if (pkm.infatuatoDa) t.push('<i class="amore">INF</i>');
    if (pkm.maledetto) t.push('<i class="maledetto">MAL</i>');
    for (const [classe, sigla] of MosseSpeciali.targhette(pkm)) t.push(`<i class="${classe}">${sigla}</i>`);
    for (const k of Object.keys(SIGLE_STAT)) {
      const v = (pkm.mod && pkm.mod[k]) || 0;
      if (v) t.push(`<i class="${v > 0 ? 'su' : 'giu'}">${SIGLE_STAT[k]}<b>${v > 0 ? '▲' : '▼'}</b>${Math.abs(v)}</i>`);
    }
    const html = t.join('');
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  function bottone(classe, html, alClic, spento) {
    const b = document.createElement('button');
    b.className = classe;
    b.innerHTML = html;
    b.disabled = !!spento;
    if (alClic) b.addEventListener('click', alClic);
    return b;
  }
  const indietro = alClic => bottone('btn-indietro', 'INDIETRO', alClic);

  function mossa(m, alClic, spento) {
    const l = m.nomeIt.split(/\s+/).reduce((a, p) => Math.max(a, p.length), 0);
    const b = bottone('mossa',
      `<span class="nome ${l > 13 ? 'xl' : l > 10 || m.nomeIt.length > 18 ? 'l' : ''}">${m.nomeIt}</span>` +
      `<span class="tipo">${nomeTipo(m.tipo)}</span>` +
      `<span class="piede"><span>${m.classe !== 'status' ? 'POT.' + (m.potenza || '?') : 'STATO'}</span>` +
      `<span class="${m.pp <= m.ppMax / 4 ? 'pochi' : ''}">PP ${m.pp}/${m.ppMax}</span></span>`, alClic, spento);
    b.style.background = colore(m.tipo);
    return b;
  }

  function barra(pkm) {
    const k = Math.max(0, pkm.hpAttuale / pkm.hpMax);
    return `<div class="barra-ps"><i class="${k <= .25 ? 'rossa' : k <= .5 ? 'gialla' : ''}" style="width:${k * 100}%"></i></div>`;
  }
  // opzioni: nota ("IN CAMPO"…), spento, grande (scelta del bersaglio)
  function pokemon(pkm, opzioni, alClic) {
    const ko = pkm.hpAttuale <= 0, nota = ko ? 'ESAUSTO' : opzioni.nota;
    return bottone('pokemon' + (ko ? ' ko' : opzioni.nota ? ' campo' : ''),
      icona(pkm, opzioni.grande ? 56 : 42) +
      `<span class="dati"><span class="n ${pkm.nome.length > 9 ? 'l' : ''}">${pkm.nome}</span>` +
      `<span class="p">${nota ? `<b>${nota}</b>` : 'Lv.' + pkm.livello}${ko ? '' : targhetta(pkm)}</span>${barra(pkm)}` +
      `<span class="p"><span>${pkm.hpAttuale}/${pkm.hpMax}</span>${nota && !ko ? `<span>Lv.${pkm.livello}</span>` : ''}</span></span>`,
      alClic, opzioni.spento);
  }

  function oggetto(o, quanti, alClic) {
    return bottone('oggetto', `<span class="img">${iconaOggettoHtml(o)}</span><span class="nome">${o.nome}</span><span class="q">×${quanti}</span>`, alClic);
  }

  // Le icone sul menu principale: chi attacca e due compagni di squadra.
  function menuPrincipale(attivo, squadra) {
    $('btn-attacca').innerHTML = `<span class="palla"></span>${icona(attivo, 64)}ATTACCA`;
    const altri = squadra.filter(p => p !== attivo).slice(0, 2);
    $('btn-pokemon').innerHTML = `<span class="due">${(altri.length ? altri : [attivo]).map(p => icona(p, 46)).join('')}</span>POKÉMON`;
  }

  // Domanda a due risposte. sfida = { entra, campo }: chi sta per entrare contro chi è in campo.
  function domanda(menu, { si, no, sfida }, rispondi) {
    menu.innerHTML = sfida
      ? `<div class="scheda sfida"><div>STA PER ENTRARE${icona(sfida.entra, 64)}<b>${sfida.entra.nome}</b></div><em>VS</em><div>IN CAMPO${icona(sfida.campo, 64)}<b>${sfida.campo.nome}</b></div></div>`
      : '<div></div>';
    menu.append(bottone('verde', si, () => rispondi(true)), bottone('blu annulla', no, () => rispondi(false)));
  }

  // Scheda della salita di livello: si chiude toccandola (o con A).
  function livello(menu, pkm, vecchie, nuove, avanti) {
    const righe = [['PS', 'hp'], ['Attacco', 'atk'], ['Difesa', 'def'], ['Att. Sp.', 'spa'], ['Dif. Sp.', 'spd'], ['Velocità', 'vel']];
    const max = Math.max(...righe.map(r => nuove[r[1]])) * 1.05;
    const b = bottone('livello',
      `<span class="testa">${icona(pkm, 46)}<span>${pkm.nome}</span><small>Lv.${pkm.livello - 1}</small><b>▶ ${pkm.livello}</b></span><span class="valori">` +
      righe.map(([t, k]) => `<span class="riga"><span>${t}</span><span><i class="nuovo" data-a="${nuove[k] / max * 100}" style="width:${vecchie[k] / max * 100}%"></i><i style="width:${vecchie[k] / max * 100}%"></i></span><span>${Math.round(nuove[k])}</span><span>+${Math.round(nuove[k] - vecchie[k])}</span></span>`).join('') +
      '</span><span class="avanti">TOCCA PER CONTINUARE</span>', avanti);
    menu.replaceChildren(b);
    setTimeout(() => b.querySelectorAll('.nuovo').forEach(i => { i.style.width = i.dataset.a + '%'; }), 60);
  }

  // Scelta della mossa da dimenticare. decidi(indice) oppure decidi(-1) se non la impara.
  function dimentica(menu, pkm, nuova, decidi, spostaCursoreSu) {
    const corpo = m => `<span><span>${m.nomeIt}</span><span class="tipo">${nomeTipo(m.tipo)}</span></span>` +
      `<span class="numeri"><span>POT. ${m.potenza || '—'}</span><span>PREC. ${m.precisione || '—'}</span><span>PP ${m.ppMax}</span></span>`;
    menu.innerHTML = `<div class="testa">${icona(pkm, 46)}<span>Quale mossa deve dimenticare ${pkm.nome}?</span></div><div class="corpo">` +
      `<div class="sinistra"><div class="titolo nuova">MOSSA NUOVA</div><div class="riga-mossa nuova" style="background:${colore(nuova.tipo)}">${corpo(nuova)}</div><div class="spiega"></div><div class="decidi"></div></div>` +
      '<div class="lista"><div class="titolo">TOCCA QUELLA DA DIMENTICARE</div></div></div>';
    // Cosa fanno la mossa nuova e quella sotto al cursore (o toccata).
    const riga = (t, m) => `<div><b>${t}${m.nomeIt}:</b> ${descriviEffettoMossa(m)}</div>`;
    const spiega = m => { menu.querySelector('.spiega').innerHTML = riga('NUOVA ', nuova) + riga('', m); };
    spiega(pkm.mosse[0]);
    let scelta = -1;
    const conferma = bottone('rosso', 'SCEGLI<br>UNA MOSSA', () => decidi(scelta), true);
    menu.querySelector('.decidi').append(conferma, bottone('blu annulla', 'NON<br>IMPARARLA', () => decidi(-1)));
    pkm.mosse.forEach((m, i) => {
      const b = bottone('riga-mossa', corpo(m), () => {
        scelta = i;
        spiega(m);
        menu.querySelectorAll('.lista button').forEach((x, k) => x.classList.toggle('scelta', k === i));
        menu.querySelector('.lista').classList.add('ha-scelta');
        conferma.disabled = false;
        conferma.innerHTML = 'DIMENTICA<br>' + m.nomeIt.toUpperCase();
        spostaCursoreSu(conferma);
      });
      b.style.background = colore(m.tipo);
      b.addEventListener('cursore', () => spiega(m));
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') spiega(m); });
      menu.querySelector('.lista').appendChild(b);
    });
  }

  /* ---------- Pokémon sul terreno ----------
     Si cerca l'ultima riga disegnata dell'immagine (i piedi) e la si appoggia
     sul disco del terreno. Chi vola o galleggia resta sollevato quanto
     nell'originale (pokeemerald, gEnemyMonElevation) e ha la sua ombra. */
  const SOLLEVATI = { 12: 8, 15: 8, 16: 16, 18: 4, 22: 6, 41: 8, 42: 8, 49: 8, 74: 16, 81: 16, 82: 8, 92: 4, 93: 4, 100: 10, 101: 12, 109: 8, 110: 6, 142: 7, 144: 6, 145: 8, 146: 5, 149: 6, 151: 8, 166: 8, 169: 6, 187: 11, 188: 12, 189: 9, 193: 8, 200: 8, 201: 8, 207: 6, 249: 6, 250: 6, 251: 15, 267: 8, 269: 10, 278: 16, 279: 8, 284: 10, 291: 10, 292: 8, 330: 7, 333: 12, 334: 8, 337: 13, 338: 4, 343: 4, 344: 10, 351: 16, 353: 12, 354: 8, 355: 9, 358: 12, 362: 12, 374: 8, 380: 6, 381: 6, 384: 6, 385: 12, 386: 8 };
  const misurati = new Map();
  function piedi(img) {   // frazione 0-1 dall'alto, con i margini laterali
    if (misurati.has(img.src)) return misurati.get(img.src);
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d', { willReadFrequently: true });
    const z = 128 / Math.max(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * z, h = img.naturalHeight * z;
    g.drawImage(img, (128 - w) / 2, (128 - h) / 2, w, h);
    const px = g.getImageData(0, 0, 128, 128).data;
    let fondo = -1, sx = 128, dx = 0;
    for (let y = 127; y >= 0; y--) for (let x = 0; x < 128; x++) if (px[(y * 128 + x) * 4 + 3] > 40) {
      if (fondo < 0) fondo = y;
      if (x < sx) sx = x; if (x > dx) dx = x;
    }
    const r = { fondo: (fondo + 1) / 128, largo: Math.max(0, dx - sx) / 128 };
    misurati.set(img.src, r);
    return r;
  }
  function appoggia(img, id) {
    const zona = img.parentElement, disco = zona.querySelector('.piattaforma');
    let ombra = zona.querySelector('.ombra-pkm');
    if (!img.naturalWidth || !img.offsetHeight || !disco.offsetHeight) return;
    let p;
    try { p = piedi(img); } catch (e) { return; }   // immagine di un altro sito: resta dov'è
    img.style.top = '0px';
    const bassa = disco.offsetHeight <= 64;
    // centro del disco + un po' verso di noi (meno se il disco è rimpicciolito, nelle doppie)
    const terra = disco.offsetTop + (bassa ? 32 : 62) + 15 * (parseFloat(getComputedStyle(disco).scale) || 1);
    const alzato = (SOLLEVATI[id] || 0) * 512 / 240 * 0.8;
    img.style.top = Math.round(terra - alzato - (img.offsetTop + img.offsetHeight * p.fondo)) + 'px';
    if (!alzato) { if (ombra) ombra.remove(); return; }
    if (!ombra) { ombra = document.createElement('div'); ombra.className = 'ombra-pkm'; zona.appendChild(ombra); }
    const l = Math.max(36, img.offsetWidth * p.largo * 0.7);
    ombra.style.cssText = `top:${terra - 2}px;width:${l}px;height:${Math.max(10, l * 0.2)}px`;
  }
  // Da richiamare quando cambia il Pokémon avversario: aspetta che l'immagine ci sia.
  function terreno(img, id) {
    img.dataset.specie = id;
    const fai = () => { if (img.dataset.specie === String(id)) appoggia(img, id); };
    if (!img._appoggio) { img._appoggio = true; img.addEventListener('load', () => appoggia(img, +img.dataset.specie)); }
    if (img.complete) fai();
  }
  const ombra = (img, visibile) => { const o = img && img.parentElement.querySelector('.ombra-pkm'); if (o) o.style.opacity = visibile ? '1' : '0'; };

  const pannelloDi = img => $(img.id.replace(/^(\w+)-sprite/, 'info-$1'));
  // Entra un Pokémon nuovo: via il KO di quello prima.
  function inPiedi(img) { img.classList.remove('ko-pokemon'); pannelloDi(img).classList.remove('via'); }

  function ko(img, ms) {
    if (!img) return Promise.resolve();
    ombra(img, false);
    img.classList.remove('colpito', 'trema', 'sprite-cresce');
    img.style.setProperty('--durata-ko', ms + 'ms');
    img.classList.add('ko-pokemon');
    setTimeout(() => pannelloDi(img).classList.add('via'), ms * 0.6);
    return new Promise(r => setTimeout(r, ms));
  }

  return { disponi, intestazione, bottone, indietro, mossa, pokemon, oggetto, menuPrincipale, domanda, livello, dimentica, terreno, ombra, ko, inPiedi };
})();
