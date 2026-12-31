/* js/ingresso-lotta.js — L'inizio "classico" di una lotta.

   Come in Rosso Fuoco/Smeraldo: i due lati del campo scorrono dentro lo
   schermo con le figure di chi lotta; l'allenatore si presenta, esce e manda
   fuori il suo Pokémon; il giocatore (di schiena) lancia la Ball da cui esce
   il suo. A lotta vinta l'allenatore torna in campo a dire la sua battuta.

   Qui c'è solo la parte visiva: testi e ordine li decide js/battle.js.
   Le immagini stanno in sprites/ritratti_lotta/ (strumenti/ritratti_lotta). */

const IngressoLotta = (() => {
  const CARTELLA = 'sprites/ritratti_lotta/';
  const $ = id => document.getElementById(id);

  // ---- Quale figura per quale allenatore ----
  // Sprite sulla mappa → figura. I "trainer_CLASSE" non servono qui: la
  // figura ha lo stesso nome della classe.
  const DA_SPRITE = {
    'RIVALE_1': 'Green', 'RIVALE_UOMO': 'Green', 'trainer_POKEMONTRAINER_Brendan': 'Green',
    'Rivale_2': 'Blue', 'RIVALE_DONNA': 'Blue', 'trainer_rivale_2': 'Blue',
    'Primapalestra_capopalestra': 'Donnie', 'Igino_Grottaferrata': 'Igino',
    'Capopalestra_Marino_Matilde': 'Matilde', 'Er_biretta_Capopalestra': 'Biretta',
    'trainer_ELITEFOUR_Bruno': 'Baso', 'Giorgia_capopalestra': 'Giorgia',
    'Capopalestra_Ariccia': 'Isa', 'trainer_LEADER_Camilla': 'Camilla',
    'Capitano': 'Captain', 'Er_pres_superquattro': 'Pres',
    'Dema_superquattro': 'Dema', 'Marcus_superquattro': 'Marcuois',
    'Simone': 'Simone', 'CAMPIONE_SOLITARIO': 'CHAMPION',
    'GdF_grunt_uomo': 'GdF_uomo', 'GdF_grunt_donna': 'GdF_donna', 'GDF_GRUNT_SPRITE': 'GdF_uomo',
    'Luogotenente_GdF_1': 'Fernando', 'Luogotenente_GdF_2': 'Michela', 'Luogotenente_GdF_3': 'Ginevra',
    'Lorenzo': 'Lorenzo',
    'Grunt_Cotral_uomo': 'CoTrAL_uomo', 'Grunt_Cotral_donna': 'CoTrAL_donna',
    'Luogotenente_Cotral_Osservatorio': 'Francesca', 'Luogotenente_Cotral_rifugio_Rocca_di_papa': 'Marcello',
    'ARQUEOLOGA': 'RUINMANIAC',
  };
  const CLASSI = new Set(['AROMALADY', 'BEAUTY', 'BIKER', 'BIRDKEEPER', 'BLACKBELT', 'BUGCATCHER', 'BURGLAR',
    'CAMPER', 'CHANNELER', 'COOLTRAINER_F', 'COOLTRAINER_M', 'CRUSHGIRL', 'CUEBALL', 'ENGINEER', 'FISHERMAN',
    'GAMBLER', 'GENTLEMAN', 'HIKER', 'JUGGLER', 'LADY', 'LASS', 'PAINTER', 'PICNICKER', 'POKEMANIAC',
    'POKEMONBREEDER', 'POKEMONRANGER_F', 'POKEMONRANGER_M', 'PROFESSOR', 'PSYCHIC_F', 'PSYCHIC_M', 'ROCKER',
    'RUINMANIAC', 'SAILOR', 'SCIENTIST', 'SUPERNERD', 'SWIMMER_F', 'SWIMMER_M', 'TAMER', 'TWINS',
    'YOUNGCOUPLE', 'YOUNGSTER', 'TUBER_F', 'TUBER_M', 'RIVAL', 'CHAMPION', 'ROCKETBOSS']);
  // Chi sulla mappa ha un passante qualsiasi ("NPC 14") si riconosce dalla
  // classe scritta davanti al nome. Primo che combacia vince.
  const DA_CLASSE = [
    [/cotral.*(addetta|scelta)|addetta/i, 'CoTrAL_donna'], [/cotral|addetto/i, 'CoTrAL_uomo'], [/gdf/i, 'GdF_uomo'],
    [/nuotatrice|sommozzatrice/i, 'SWIMMER_F'], [/nuotatore|sommozzatore|palombaro|bagnino/i, 'SWIMMER_M'],
    [/coleotter|entomolog|lumacaio|apicolt/i, 'BUGCATCHER'], [/archeolog|rovine|cercatore/i, 'RUINMANIAC'],
    [/scout|gitante|campegg/i, 'CAMPER'], [/pastorella|fotografa/i, 'PICNICKER'],
    [/ranger.* saveria/i, 'POKEMONRANGER_F'], [/ranger|guardia|vigilante|avventur/i, 'POKEMONRANGER_M'], [/naturalista|alpinista greta|escursionista (sandra|fiorella)/i, 'POKEMONRANGER_F'],
    [/escursion|alpinist|arrampic|boscaiol|pastore/i, 'HIKER'], [/eremita|custode/i, 'GAMBLER'], [/druida/i, 'CHANNELER'],
    [/botanic|giardin/i, 'POKEMONBREEDER'], [/student|scolar/i, 'SUPERNERD'], [/pescat/i, 'FISHERMAN'],
  ];

  function figura(all) {
    if (!all) return null;
    // Un Pokémon-boss (Mewtwo) non è una persona: niente figura.
    if (/^mew(two)?$/i.test(all.nome || '')) return null;
    const sprite = String(all.sprite || '').trim();
    if (DA_SPRITE[sprite]) return DA_SPRITE[sprite];
    const classe = sprite.replace(/^trainer_/i, '').replace(/^SWIMMER2_/, 'SWIMMER_').replace(/^TUBER2_/, 'TUBER_').toUpperCase();
    if (CLASSI.has(classe)) return classe;
    const testo = `${all.classe || ''} ${all.nome || ''}`;
    if (/solo testa/.test(sprite)) return /trice|rice\b|ella\b|a$/i.test(testo) ? 'SWIMMER_F' : 'SWIMMER_M';
    const trovata = DA_CLASSE.find(([re]) => re.test(testo));
    if (trovata) return trovata[1];
    // Nessun indizio: un allenatore comune, uomo o donna secondo il nome.
    return /a$/i.test((all.nome || '').trim()) ? 'COOLTRAINER_F' : 'COOLTRAINER_M';
  }

  // ---- Scena ----
  const LATO_FIGURA = 112;     // un filo meno dei Pokémon (128): coi piedi sul disco i più alti uscirebbero in cima
  const LATO_DORSO = 160;      // come il Pokémon del giocatore visto di spalle
  let nemici = [];             // figure avversarie, per slot
  let dorso = null;
  let generazione = 0;         // cambia a ogni lotta: ferma ciò che è rimasto in volo

  const zone = lato => [$('zona-' + lato), $('zona-' + lato + '-2')].filter(Boolean);
  const pannelli = lato => [$('info-' + lato), $('info-' + lato + '-2')].filter(Boolean);
  const pausa = ms => new Promise(r => setTimeout(r, ms));

  // Sposta un elemento in orizzontale da x0 a x1 (px del campo). Con la scheda
  // in secondo piano i fotogrammi si fermano: la pausa di riserva fa comunque
  // proseguire la lotta, con l'elemento già al suo posto.
  const LINEARE = t => t, PARTE_PIANO = t => t * t, ARRIVA_PIANO = t => 1 - (1 - t) * (1 - t);
  function sposta(el, x0, x1, durata, curva = LINEARE) {
    if (!el) return Promise.resolve();
    const giro = el._giroIngresso = (el._giroIngresso || 0) + 1;   // ferma lo spostamento precedente
    const metti = x => { el.style.translate = x ? `${x}px 0` : ''; };
    metti(x0);
    const moto = new Promise(fine => {
      const via = performance.now();
      const passo = ora => {
        if (el._giroIngresso !== giro) { fine(); return; }
        const t = Math.min(1, Math.max(0, (ora - via) / durata));
        metti(x0 + (x1 - x0) * curva(t));
        if (t >= 1) fine(); else requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
    return Promise.race([moto, pausa(durata + 400)]).then(() => { if (el._giroIngresso === giro) { el._giroIngresso++; metti(x1); } });
  }

  function immagine(url) {
    return new Promise(r => {
      const i = new Image();
      i.onload = () => r(true); i.onerror = () => r(false);
      setTimeout(() => r(false), 2500);
      i.src = url;
    });
  }

  function pulisci() {
    generazione++;
    document.querySelectorAll('.figura-lotta, .scintille-ball').forEach(e => e.remove());
    nemici = []; dorso = null;
    for (const lato of ['nemico', 'giocatore']) {
      [...zone(lato), ...pannelli(lato)].forEach(e => {
        e._giroIngresso = (e._giroIngresso || 0) + 1;
        e.style.visibility = ''; e.style.translate = '';
      });
    }
  }

  // Campo vuoto mentre si preparano le squadre: tutto entra dopo, insieme.
  function nascondi() {
    pulisci();
    for (const lato of ['nemico', 'giocatore']) {
      zone(lato).forEach(z => { z.style.visibility = 'hidden'; });
      pannelli(lato).forEach(p => { p.style.visibility = 'hidden'; });
      // A fine doppia lo slot 0, se vuoto, resta con la classe "nascosto":
      // la lotta dopo partirebbe senza avversario e senza il suo pannello.
      $('zona-' + lato).classList.remove('nascosto');
      $('info-' + lato).classList.remove('nascosto');
    }
  }

  function crea(zona, file, lato) {
    const el = document.createElement('div');
    el.className = 'figura-lotta';
    el.style.width = el.style.height = lato + 'px';
    el.style.marginLeft = (-lato / 2) + 'px';
    el.style.backgroundImage = `url('${CARTELLA}${file}.png')`;
    el.style.backgroundSize = lato + 'px auto';
    zona.appendChild(el);
    return el;
  }

  // Altezza (px nella zona) a cui poggiano i piedi: dentro il disco della
  // piattaforma, un po' davanti al suo centro. Il disegno del terreno è alto
  // 128 con il disco tra le righe 28 e 96; quello della Lega 64, tutto disco.
  function piediSulTerreno(zona) {
    const p = zona.querySelector('.piattaforma');
    const bassa = p.offsetHeight <= 64;
    const cima = bassa ? 0 : 28, fondo = bassa ? 64 : 96;
    const scala = parseFloat(getComputedStyle(p).scale) || 1;   // più piccolo nelle doppie
    return p.offsetTop + (cima + fondo) / 2 + (fondo - cima) / 2 * 0.6 * scala;
  }

  async function prepara({ nemici: allenatori, genere }) {
    const g = generazione;
    const file = allenatori.map(figura);
    const schiena = (genere === 'girl' || genere === 'F') ? 'dorso_girl' : 'dorso_boy';
    const pronte = await Promise.all([...file, schiena].map(f => f ? immagine(`${CARTELLA}${f}.png`) : false));
    if (g !== generazione) return;
    file.forEach((f, i) => {
      nemici[i] = f && pronte[i] ? crea(zone('nemico')[i], f, LATO_FIGURA) : null;
      if (nemici[i]) nemici[i].style.top = (piediSulTerreno(zone('nemico')[i]) - LATO_FIGURA) + 'px';
    });
    if (pronte[file.length]) {
      // Il disegno è tagliato alla vita: sta sul bordo basso del campo, non
      // nella zona del Pokémon (che nelle doppie è più in alto e rimpicciolita).
      dorso = crea($('battaglia-schermo'), schiena, LATO_DORSO);
      dorso.style.left = getComputedStyle(zone('giocatore')[0]).left;
      dorso.style.top = (384 - LATO_DORSO) + 'px';
      dorso.style.visibility = 'hidden';
    }
  }

  // I due lati scorrono in campo: l'avversario da sinistra, tu da destra.
  // Il selvatico arriva in ombra e si schiarisce quando si ferma.
  async function scorri(durataFx, selvatico) {
    const ms = durataFx(selvatico ? 800 : 1000);
    const mov = [];
    for (const [lato, da] of [['nemico', -520], ['giocatore', 520]]) {
      for (const z of zone(lato)) {
        z.style.visibility = '';
        mov.push(sposta(z, da, 0, ms));
      }
    }
    if (dorso) { dorso.style.visibility = ''; mov.push(sposta(dorso, 520, 0, ms)); }
    if (selvatico) {
      const el = $('nemico-sprite');
      el.style.filter = 'brightness(0.35)';
      await Promise.all(mov);
      el.style.transition = `filter ${durataFx(250)}ms`;
      el.style.filter = 'brightness(1)';
      await pausa(durataFx(250));
      el.style.transition = el.style.filter = '';
      return;
    }
    await Promise.all(mov);
  }

  // Centro (o punto scelto, in frazioni) di un elemento, nelle coordinate 512×384.
  function punto(el, fx, fy) {
    const campo = $('battaglia-schermo').getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const s = campo.width / 512 || 1;
    return { x: (r.left - campo.left + r.width * fx) / s, y: (r.top - campo.top + r.height * fy) / s };
  }

  // Da dove parte la Ball avversaria. Una figura sola che ne lancia due: è sempre la sua.
  function manoNemico(slot) {
    const f = nemici[slot || 0] || nemici[0];
    return f ? punto(f, 0.5, 0.35) : null;
  }

  const FUORI_NEMICI = 640;    // dal posto più a sinistra (doppia, rimpicciolita) a fuori schermo
  function esconoNemici(durataFx) {
    nemici.forEach(f => sposta(f, 0, FUORI_NEMICI, durataFx(650), PARTE_PIANO)
      .then(() => { if (f) f.style.visibility = 'hidden'; }));
  }

  // Lotta vinta: l'allenatore rientra per la sua battuta.
  function tornanoNemici(durataFx) {
    nemici.forEach(f => {
      if (!f) return;
      f.style.visibility = '';
      f.parentElement.classList.remove('nascosto');   // doppia: la zona di uno slot vuoto viene nascosta
      sposta(f, FUORI_NEMICI, 0, durataFx(700), ARRIVA_PIANO);
    });
  }

  // Il giocatore carica il braccio e lancia, scivolando via verso sinistra
  // (tempi originali: pose da 20, 6, 6 e 24 fotogrammi; la Ball parte al 31°).
  // Restituisce la mano da cui parte la Ball.
  async function lancioGiocatore(durataFx) {
    if (!dorso) return null;
    const f = dorso, FOTOGRAMMA = 1000 / 60;
    sposta(f, 0, -330, durataFx(62 * FOTOGRAMMA), t => t * t * t)
      .then(() => { f.style.visibility = 'hidden'; });
    let mano = null;
    for (const [posa, durata] of [[1, 20], [2, 6], [3, 6]]) {
      f.style.backgroundPosition = `0 ${-posa * LATO_DORSO}px`;
      if (posa === 3) mano = punto(f, 0.92, 0.2);
      await pausa(durataFx(durata * FOTOGRAMMA));
    }
    setTimeout(() => { f.style.backgroundPosition = `0 ${-4 * LATO_DORSO}px`; }, durataFx(6 * FOTOGRAMMA));
    return mano;
  }

  // Il pannello coi PS entra dal suo lato solo quando il Pokémon è in campo.
  function mostraInfo(lato, durataFx) {
    const da = lato === 'nemico' ? -280 : 280;
    pannelli(lato).forEach(p => {
      p.style.visibility = '';
      sposta(p, da, 0, durataFx(300), ARRIVA_PIANO);
    });
  }

  // Scintille d'apertura (PokeBallOpenParticleAnimation dell'originale): 16,
  // una per fotogramma, a raggiera; si allontanano di 2px a fotogramma fino a 50.
  let foglio = null;
  function scintille(cx, cy, durataFx) {
    if (!foglio) { foglio = new Image(); foglio.src = CARTELLA + 'scintille.png'; }
    const L = 112, c = document.createElement('canvas');
    c.width = c.height = L;
    c.className = 'scintille-ball';
    c.style.cssText = `left:${cx}px;top:${cy}px;width:${L * 2}px;height:${L * 2}px`;
    $('battaglia-schermo').appendChild(c);
    const x = c.getContext('2d'), tot = durataFx(700), via = performance.now();
    const passo = ora => {
      const t = Math.max(0, (ora - via) / tot) * 41;
      x.clearRect(0, 0, L, L);
      if (t >= 41 || !c.isConnected) { c.remove(); return; }
      if (foglio.complete && foglio.naturalWidth) {
        for (let i = 0; i < 16; i++) {
          const raggio = (t - i) * 2;
          if (raggio < 0 || raggio >= 50) continue;
          const ang = (i % 8) * Math.PI / 4;
          x.drawImage(foglio, 0, (Math.floor(t + i) % 3) * 8, 8, 8,
            Math.round(L / 2 + Math.sin(ang) * raggio) - 4, Math.round(L / 2 + Math.cos(ang) * raggio) - 4, 8, 8);
        }
      }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  return { figura, nascondi, pulisci, prepara, scorri, manoNemico, esconoNemici, tornanoNemici, lancioGiocatore, mostraInfo, scintille };
})();
