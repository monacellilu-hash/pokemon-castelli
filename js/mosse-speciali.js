/* ============================================================
   mosse-speciali.js — Le mosse con un effetto tutto loro
   (Parassiseme, Sostituto, Desiderio, Staffetta, Contrattacco...).

   Il motore di lotta (js/battle.js) gestisce danni, stati e statistiche;
   qui c'è tutto quello che non rientra in quei tre casi. Battle collega
   le sue funzioni con MosseSpeciali.collega({...}): dentro questo file si
   chiamano B.qualcosa. Vale uguale per lotta singola e in doppio.

   Gli effetti che durano solo finché il Pokémon resta in campo stanno in
   ist.vol: proprietà nascosta, così non finisce mai nel salvataggio.
   Mossa nuova = una funzione in EFFETTI (mosse di stato) oppure una riga in
   FISSO/VARIABILE (mosse di danno) + il suo testo in DESCRIZIONI.
   ============================================================ */

const MosseSpeciali = (function () {
  let B = null;
  const collega = funzioni => { B = funzioni; };

  const caso = lista => lista[Math.floor(Math.random() * lista.length)];
  const fallisce = () => B.di('...ma non ha funzionato!');

  function vol(ist) {
    if (!ist) return {};
    if (!ist.vol) Object.defineProperty(ist, 'vol', { value: {}, writable: true, configurable: true, enumerable: false });
    return ist.vol;
  }

  /* ---------- Cambi temporanei: Trasformazione, Mimica, Conversione ---------- */

  function _ricorda(ist) {
    const v = vol(ist);
    if (!v.originale) {
      v.originale = {};
      for (const k of ['tipi', 'abilitaChiave', 'mosse', 'attacco', 'difesa', 'attSp', 'difSp', 'velocita']) v.originale[k] = ist[k];
    }
  }
  // Rimette mosse, tipi e statistiche vere. Vero se qualcosa è cambiato.
  function tornaNormale(ist) {
    const v = vol(ist);
    if (!v.originale) return false;
    Object.assign(ist, v.originale);
    v.originale = null; v.aspetto = null;
    return true;
  }
  function azzera(ist) { tornaNormale(ist); vol(ist); ist.vol = {}; }

  // Cosa si vede in campo: il Pokémon, chi sta imitando oppure il pupazzo di Sostituto.
  const PUPAZZO = { fronte: 'sprites/ui/sostituto_fronte.png', retro: 'sprites/ui/sostituto_retro.png' };
  function aspetto(ist) {
    const v = vol(ist);
    if (v.sostituto > 0) return { sprite: PUPAZZO, id: 0 };
    return v.aspetto || { sprite: ist.sprite, id: ist.id };
  }

  // Gli strumenti scambiati o persi in lotta tornano al loro posto alla fine.
  let strumentiVeri = new Map();
  function _cambiaStrumento(ist, nuovo) {
    if (B.lato(ist) === 'giocatore' && !strumentiVeri.has(ist)) strumentiVeri.set(ist, ist.oggetto || null);
    ist.oggetto = nuovo || null;
  }
  function inizioLotta() { strumentiVeri = new Map(); }
  function fineLotta(squadra) {
    strumentiVeri.forEach((oggetto, ist) => { ist.oggetto = oggetto; });
    strumentiVeri = new Map();
    (squadra || []).forEach(p => { if (p) azzera(p); });
  }
  const _nomeStrumento = k => (k && typeof OGGETTI !== 'undefined' && OGGETTI[k] ? OGGETTI[k].nome : 'lo strumento');

  /* ---------- Bersagli ---------- */

  // Mosse che non chiedono "Chi vuoi colpire?" in doppio.
  const SENZA_BERSAGLIO = new Set(['user', 'users-field', 'user-and-allies', 'entire-field', 'all-pokemon', 'opponents-field', 'ally', 'user-or-ally', 'specific-move']);
  // Mosse di stato che passano anche attraverso il pupazzo di Sostituto.
  const PASSA_SOSTITUTO = new Set(['roar', 'whirlwind', 'taunt', 'torment', 'encore', 'disable', 'attract', 'foresight', 'odor-sleuth', 'spite',
    'psych-up', 'role-play', 'skill-swap', 'transform', 'sketch', 'mirror-move', 'nature-power', 'curse', 'conversion-2', 'mind-reader', 'lock-on']);

  /* ---------- Chi non può usare una mossa, chi non può uscire ---------- */

  function bloccata(ist, m) {
    if (!m || m.nome === 'scontro') return null;
    const v = vol(ist);
    if (v.ripeti) {
      const ripetuta = ist.mosse.find(x => x.nome === v.ripeti.nome);
      if (ripetuta && ripetuta.pp > 0 && m.nome !== v.ripeti.nome) return 'deve ripetere la stessa mossa';
    }
    if (v.inibita && v.inibita.nome === m.nome) return 'è inibita';
    if (v.provocato > 0 && m.classe === 'status') return 'è stato provocato';
    if (v.attaccalite && v.ultima && v.ultima.nome === m.nome) return 'non può ripetersi';
    if (B.avversari(ist).some(a => vol(a).esclusiva && a.mosse.some(x => x.nome === m.nome))) return 'è in esclusiva all\'avversario';
    return null;
  }

  const _aTerra = ist => !ist.tipi.includes('flying') && ist.abilitaChiave !== 'levitate';
  // Perché "ist" non può lasciare il campo (null = può).
  function trattenuto(ist) {
    const v = vol(ist);
    if (v.radici) return 'ha messo radici';
    if (v.bloccatoDa && B.inCampo().includes(v.bloccatoDa)) return 'non può scappare';
    if (v.trappola) return `è intrappolato da ${v.trappola.nome}`;
    const chi = B.avversari(ist).find(a => (a.abilitaChiave === 'shadow-tag' && ist.abilitaChiave !== 'shadow-tag') ||
      (a.abilitaChiave === 'magnet-pull' && ist.tipi.includes('steel')) || (a.abilitaChiave === 'arena-trap' && _aTerra(ist)));
    if (chi) { B.segnalaAbilita(chi); return `è bloccato da ${chi.nome}`; }
    return null;
  }

  /* ---------- Mosse di danno particolari ---------- */

  // Danno fisso, uguale per tutti: conta solo l'immunità di tipo. 0 = la mossa fallisce.
  const FISSO = {
    'seismic-toss': a => a.livello,
    'night-shade': a => a.livello,
    'dragon-rage': () => 40,
    'sonic-boom': () => 20,
    psywave: a => Math.max(1, Math.floor(a.livello * (0.5 + Math.random()))),
    'super-fang': (a, d) => Math.max(1, Math.floor(d.hpAttuale / 2)),
    endeavor: (a, d) => Math.max(0, d.hpAttuale - a.hpAttuale),
    counter: a => { const s = vol(a).subito; return s && s.fisica ? s.danno * 2 : 0; },
    'mirror-coat': a => { const s = vol(a).subito; return s && !s.fisica ? s.danno * 2 : 0; },
  };
  const KO_IN_UN_COLPO = new Set(['sheer-cold', 'horn-drill', 'guillotine', 'fissure']);

  function _potenzaDisperata(a) {   // Flagello e Contropiede: meno PS hai, più fa male
    const q = a.hpAttuale * 48 / a.hpMax;
    return q < 2 ? 200 : q < 5 ? 150 : q < 10 ? 100 : q < 17 ? 80 : q < 33 ? 40 : 20;
  }
  const MAGNITUDO = [[4, 10, 5], [5, 30, 10], [6, 50, 20], [7, 70, 30], [8, 90, 20], [9, 110, 10], [10, 150, 5]];
  const TIPI_METEO = { sun: 'fire', rain: 'water', hail: 'ice', sandstorm: 'rock' };
  const TIPI_NASCOSTI = ['fighting', 'flying', 'poison', 'ground', 'rock', 'bug', 'ghost', 'steel', 'fire', 'water', 'grass', 'electric', 'psychic', 'ice', 'dragon', 'dark'];

  // Cambi a potenza o tipo. Restituiscono i campi da cambiare, oppure una stringa = la mossa finisce lì.
  const VARIABILE = {
    async 'low-kick'(a, d) {
      let kg = 50;
      try { kg = (await PokeAPI.getPokedexEntry(d.id)).peso || 50; } catch (e) { /* resta il peso medio */ }
      return { potenza: kg < 10 ? 20 : kg < 25 ? 40 : kg < 50 ? 60 : kg < 100 ? 80 : kg < 200 ? 100 : 120 };
    },
    flail: a => ({ potenza: _potenzaDisperata(a) }),
    reversal: a => ({ potenza: _potenzaDisperata(a) }),
    async magnitude(a, d, m, silenzioso) {
      const v = vol(a);
      if (!silenzioso) {
        let r = Math.random() * 100;
        v.magnitudo = MAGNITUDO.find(x => (r -= x[2]) <= 0) || MAGNITUDO[3];
        await B.di(`Magnitudo ${v.magnitudo[0]}!`);
      }
      return { potenza: (v.magnitudo || MAGNITUDO[3])[1] };
    },
    return: a => ({ potenza: Math.max(1, Math.floor((a.felicita || 0) / 2.5)) }),
    frustration: a => ({ potenza: Math.max(1, Math.floor((255 - (a.felicita || 0)) / 2.5)) }),
    async present(a, d, m, silenzioso, ea, ed) {
      const r = Math.random();
      if (r >= 0.2) return { potenza: r < 0.6 ? 40 : r < 0.9 ? 80 : 120 };
      await _cura(d, d.hpMax / 4, `Il regalo cura ${ed}!`);
      return 'fatto';
    },
    'beat-up': a => { const n = 1 + B.candidati(a).length; return { potenza: 10, minColpi: n, maxColpi: n }; },
    'spit-up': a => {
      const n = vol(a).scorta || 0;
      if (!n) return 'fallita';
      vol(a).scorta = 0;
      return { potenza: 100 * n };
    },
    facade: (a, d, m) => (a.condizione ? { potenza: m.potenza * 2 } : null),
    revenge: (a, d, m) => { const s = vol(a).subito; return s && s.da === d ? { potenza: m.potenza * 2 } : null; },
    'smelling-salts': (a, d, m) => (d.condizione && d.condizione.tipo === 'paralysis' ? { potenza: m.potenza * 2 } : null),
    eruption: (a, d, m) => ({ potenza: Math.max(1, Math.floor(m.potenza * a.hpAttuale / a.hpMax)) }),
    'water-spout': (a, d, m) => ({ potenza: Math.max(1, Math.floor(m.potenza * a.hpAttuale / a.hpMax)) }),
    'weather-ball': (a, d, m) => { const t = TIPI_METEO[B.meteo()]; return t ? { tipo: t, potenza: m.potenza * 2 } : null; },
    // Introforza: il tipo dipende dalla natura, quindi è sempre lo stesso per quel Pokémon.
    'hidden-power': a => ({ tipo: TIPI_NASCOSTI[Math.max(0, Object.keys(B.NATURE_DB).indexOf(a.natura)) % TIPI_NASCOSTI.length] }),
    'fury-cutter': (a, d, m) => {
      const v = vol(a);
      v.fendente = v.ultima && v.ultima.nome === 'fury-cutter' ? Math.min(3, (v.fendente || 0) + 1) : 0;
      return { potenza: m.potenza * Math.pow(2, v.fendente) };
    },
    rage: a => { vol(a).ira = true; return null; },
    async 'brick-break'(a, d, m, silenzioso, ea, ed) {
      const l = B.campo(d);
      if (l.reflect || l.lightscreen) { l.reflect = l.lightscreen = 0; await B.di(`La barriera di ${ed} va in frantumi!`); }
      return null;
    },
  };
  const CURA_COL_METEO = new Set(['synthesis', 'moonlight', 'morning-sun']);

  // Prepara la mossa prima del colpo: una COPIA con potenza e tipo giusti (null = non si può usare).
  async function prepara(att, dif, mossa, silenzioso, ea, ed) {
    const n = mossa.nome;
    let m = mossa;
    if (KO_IN_UN_COLPO.has(n)) {
      if (dif.abilitaChiave === 'sturdy') { B.segnalaAbilita(dif); await B.di(`${ed} resiste grazie a Vigore!`); return null; }
      if (dif.livello > att.livello) { await fallisce(); return null; }
      m = { ...mossa, potenza: 1, fisso: 99999, minColpi: null, maxColpi: null };
    } else if (FISSO[n]) {
      const danno = FISSO[n](att, dif);
      if (!danno) { await fallisce(); return null; }
      m = { ...mossa, potenza: 1, fisso: danno };
    } else if (VARIABILE[n]) {
      const cambi = await VARIABILE[n](att, dif, mossa, silenzioso, ea, ed);
      if (typeof cambi === 'string') { if (cambi === 'fallita') await fallisce(); return null; }
      if (cambi) m = { ...mossa, ...cambi };
    } else if (CURA_COL_METEO.has(n)) {
      const tempo = B.meteo();
      m = { ...mossa, healing: tempo === 'sun' ? 67 : tempo ? 25 : 50 };
    }
    if (m !== mossa) mossa._bonusSeminvulnerabile = false;   // vale solo per la copia
    if (vol(att).carica && m.tipo === 'electric' && m.potenza > 0) {
      vol(att).carica = false;
      m = { ...m, potenza: m.potenza * 2 };
    }
    return m;
  }

  // Effetti che scattano dopo che la mossa di danno è andata a segno.
  const INTRAPPOLANO = new Set(['wrap', 'bind', 'fire-spin', 'clamp', 'whirlpool', 'sand-tomb']);
  async function dopoColpo(att, dif, mossa, ea, ed) {
    const n = mossa.nome, va = vol(att), vd = vol(dif), vivo = dif.hpAttuale > 0;
    if (INTRAPPOLANO.has(n) && vivo && !vd.trappola) {
      vd.trappola = { nome: mossa.nomeIt, turni: 2 + Math.floor(Math.random() * 4), da: att };
      B.pannelli();
      await B.di(`${ed} è intrappolato da ${mossa.nomeIt}!`);
    }
    if (n === 'rapid-spin' && (va.seme || va.trappola || B.campo(att).punte)) {
      va.seme = va.trappola = null; B.campo(att).punte = 0;
      B.pannelli();
      await B.di(`${ea} gira e si libera di tutto!`);
    }
    if (n === 'smelling-salts' && vivo && dif.condizione && dif.condizione.tipo === 'paralysis') {
      dif.condizione = null;
      B.pannelli();
      await B.di(`${ed} non è più paralizzato!`);
    }
    if (n === 'pay-day' && B.lato(att) === 'giocatore') {
      const monete = att.livello * 5;
      B.soldi(monete);
      await B.di(`Monete sparse ovunque! Raccogli ₽${monete}.`);
    }
    if (n === 'tri-attack' && vivo && !dif.condizione && Math.random() < 0.2) await B.applicaStato(dif, caso(['burn', 'freeze', 'paralysis']), ed, att, ea);
    if (n === 'secret-power' && vivo && !dif.condizione && Math.random() < 0.3) await B.applicaStato(dif, 'paralysis', ed, att, ea);
    if (['knock-off', 'thief', 'covet'].includes(n) && dif.oggetto) {
      if (dif.abilitaChiave === 'sticky-hold') { B.segnalaAbilita(dif); await B.di(`${ed} tiene stretto il suo strumento!`); return; }
      const preso = dif.oggetto;
      if (n !== 'knock-off' && att.oggetto) return;   // ha già le mani occupate
      _cambiaStrumento(dif, null);
      if (n === 'knock-off') { await B.di(`${ed} perde ${_nomeStrumento(preso)}!`); return; }
      if (B.selvatico()) att.oggetto = preso; else _cambiaStrumento(att, preso);
      await B.di(`${ea} ruba ${_nomeStrumento(preso)}!`);
    }
  }

  // Quando un colpo toglie PS: serve a Contrattacco, Pazienza, Ira, Destinobbligato, Rancore.
  async function colpito(att, dif, mossa, danno, ea, ed) {
    const v = vol(dif);
    v.subito = { danno, fisica: mossa.classe !== 'special', da: att };
    if (v.pazienza) { v.pazienza.danno += danno; v.pazienza.da = att; }
    if (dif.hpAttuale > 0) {
      if (v.ira && dif.mod.attack < 6) {
        dif.mod.attack += 1;
        await B.frecceStat(dif, 1);
        await B.di(`L'Ira di ${ed} cresce: Attacco su!`);
      }
      return;
    }
    if (v.destino && att !== dif && att.hpAttuale > 0) {
      att.hpAttuale = 0;
      B.lampeggia(att); B.pannelli();
      await B.di(`${ed} trascina con sé ${ea}!`);
    }
    if (v.rancore && att !== dif) {
      const vera = att.mosse.find(x => x.nome === mossa.nome);
      if (vera) { vera.pp = 0; await B.di(`Il Rancore di ${ed} azzera i PP di ${mossa.nomeIt}!`); }
    }
  }

  // Colpo mancato: Calciosalto e Calcinvolo fanno male a chi li sbaglia.
  async function mancato(att, mossa, ea) {
    if (mossa.nome !== 'jump-kick' && mossa.nome !== 'high-jump-kick') return;
    _togli(att, att.hpMax / 8);
    await B.di(`${ea} cade e si fa male!`);
  }

  /* ---------- Mosse di stato ---------- */

  async function _cura(ist, quanto, messaggio) {
    const prima = ist.hpAttuale;
    ist.hpAttuale = Math.min(ist.hpMax, prima + Math.max(1, Math.floor(quanto)));
    B.pannelli();
    if (ist.hpAttuale > prima) await B.testoFluttuante(ist, `+${ist.hpAttuale - prima}`, '#5cd65c');
    await B.di(messaggio);
  }
  function _togli(ist, quanto) {
    const prima = ist.hpAttuale;
    ist.hpAttuale = Math.max(0, prima - Math.max(1, Math.floor(quanto)));
    B.lampeggia(ist);
    B.pannelli();
    return prima - ist.hpAttuale;
  }

  // Mosse che non si possono "chiamare" con Metronomo & co. (hanno bisogno di più turni).
  const NON_CHIAMABILI = new Set(['metronome', 'mirror-move', 'assist', 'sleep-talk', 'nature-power', 'snore', 'sketch', 'mimic', 'transform', 'bide', 'counter',
    'mirror-coat', 'protect', 'detect', 'endure', 'fly', 'dig', 'dive', 'bounce', 'solar-beam', 'razor-wind', 'skull-bash', 'sky-attack', 'future-sight',
    'doom-desire', 'outrage', 'petal-dance', 'thrash', 'explosion', 'self-destruct', 'memento', 'focus-punch', 'fake-out', 'hyper-beam', 'hydro-cannon',
    'blast-burn', 'frenzy-plant', 'rollout', 'ice-ball', 'helping-hand', 'follow-me', 'snatch', 'magic-coat', 'destiny-bond', 'dream-eater', 'splash', 'teleport']);
  const DEL_METRONOMO = ['flamethrower', 'fire-blast', 'surf', 'hydro-pump', 'thunderbolt', 'thunder', 'ice-beam', 'blizzard', 'psychic', 'shadow-ball', 'earthquake',
    'rock-slide', 'aurora-beam', 'sludge-bomb', 'giga-drain', 'leaf-blade', 'razor-leaf', 'dragon-claw', 'crunch', 'bite', 'body-slam', 'double-edge', 'slash', 'swift',
    'mega-punch', 'mega-kick', 'fire-punch', 'ice-punch', 'thunder-punch', 'cross-chop', 'brick-break', 'aeroblast', 'sacred-fire', 'tri-attack', 'steel-wing', 'iron-tail',
    'meteor-mash', 'signal-beam', 'silver-wind', 'ancient-power', 'hyper-voice', 'extreme-speed', 'quick-attack', 'confusion', 'psybeam', 'thunder-wave', 'toxic',
    'will-o-wisp', 'hypnosis', 'sing', 'confuse-ray', 'swords-dance', 'dragon-dance', 'calm-mind', 'bulk-up', 'amnesia', 'agility', 'leech-seed', 'substitute', 'wish',
    'rain-dance', 'sunny-day', 'sandstorm', 'hail', 'seismic-toss', 'night-shade', 'dragon-rage', 'super-fang', 'horn-drill', 'present', 'magnitude'];
  const DEL_LUOGO = [[/water|underwater|sea|lago/, 'surf', 'water'], [/cave|dark/, 'shadow-ball', 'rock'], [/rock|mountain/, 'rock-slide', 'rock'], [/sand|desert/, 'earthquake', 'ground'],
    [/snow|ice/, 'blizzard', 'ice'], [/grass|forest|field/, 'stun-spore', 'grass'], [/./, 'swift', 'normal']];
  const _luogo = () => DEL_LUOGO.find(x => x[0].test(String(B.tema()).toLowerCase())) || DEL_LUOGO[DEL_LUOGO.length - 1];

  async function _chiama(c, nome) {
    let m;
    try { m = typeof nome === 'string' ? await PokeAPI.getMossa(nome) : nome; } catch (e) { m = null; }
    const bers = c.dif !== c.att && c.dif.hpAttuale > 0 ? c.dif : B.avversari(c.att)[0];
    if (!m || !bers) { await fallisce(); return; }
    await B.eseguiMossa(c.att, bers, { ...m, pp: 999 }, c.ea, B.etichetta(bers));
  }

  function _cambiaTipo(c, tipo) {
    _ricorda(c.att);
    c.att.tipi = [tipo];
    B.pannelli();
    return B.di(`${c.ea} diventa di tipo ${(typeof TIPO_NOMI !== 'undefined' && TIPO_NOMI[tipo]) || tipo}!`);
  }
  const _ultima = ist => { const u = vol(ist).ultima; return u && ist.mosse.find(x => x.nome === u.nome); };

  async function _tuttiCurati(c) {
    const miei = B.squadraDi(c.att).filter(p => p && p.hpAttuale > 0 && p.condizione);
    if (!miei.length) return fallisce();
    miei.forEach(p => { p.condizione = null; });
    B.pannelli();
    return B.di('Tutta la squadra guarisce da veleno, sonno e altri stati!');
  }

  function _blocca(c) {
    if (c.vd.bloccatoDa && B.inCampo().includes(c.vd.bloccatoDa)) return fallisce();
    c.vd.bloccatoDa = c.att;
    B.pannelli();
    return B.di(`${c.ed} non può più scappare!`);
  }
  function _smaschera(c) {
    c.vd.smascherato = true;
    return B.di(`${c.ed} è stato smascherato: non può più schivare!`);
  }
  function _mira(c) {
    c.va.mirino = true;
    return B.di(`${c.ea} prende la mira: il prossimo colpo non può mancare!`);
  }

  async function _scaccia(c) {
    if (c.vd.radici) return B.di(`${c.ed} è ben piantato con le radici!`);
    if (c.dif.abilitaChiave === 'suction-cups') { B.segnalaAbilita(c.dif); return B.di(`${c.ed} resta attaccato al terreno!`); }
    if (B.selvatico()) {
      if (!B.fugaPossibile() || c.att.livello < c.dif.livello && Math.random() < 0.5) return fallisce();
      await B.di(B.lato(c.dif) === 'nemico' ? `${c.ed} scappa via spaventato!` : `${c.ed} viene spazzato via dalla lotta!`);
      B.fuga();
      return;
    }
    const altri = B.candidati(c.dif);
    if (!altri.length) return fallisce();
    await B.di(`${c.ed} viene cacciato dal campo!`);
    await B.faiEntrare(c.dif, caso(altri));
  }

  const PASSATI = ['sostituto', 'focalenergia', 'seme', 'radici', 'canto', 'bloccatoDa', 'mirino'];   // effetti che Staffetta consegna

  const EFFETTI = {
    'focus-energy'(c) {
      if (c.va.focalenergia) return fallisce();
      c.va.focalenergia = true;
      B.pannelli();
      return B.di(`${c.ea} si concentra: più colpi critici!`);
    },
    'helping-hand'(c) {
      const amico = B.compagno(c.att);
      if (!amico || amico.haAgito) return fallisce();
      vol(amico).altruismo = true;
      return B.di(`${c.ea} dà una mano a ${B.etichetta(amico)}!`);
    },
    roar: _scaccia,
    whirlwind: _scaccia,
    async teleport(c) {
      if (!B.selvatico() || !B.fugaPossibile() || trattenuto(c.att)) return fallisce();
      await B.di(`${c.ea} si teletrasporta via!`);
      B.fuga();
    },
    disable(c) {
      const u = _ultima(c.dif);
      if (!u || c.vd.inibita) return fallisce();
      c.vd.inibita = { nome: u.nome, turni: 4 };
      B.pannelli();
      return B.di(`${u.nomeIt} di ${c.ed} è inibita!`);
    },
    encore(c) {
      const u = _ultima(c.dif);
      if (!u || u.pp <= 0 || c.vd.ripeti || NON_CHIAMABILI.has(u.nome) && u.nome !== 'splash') return fallisce();
      c.vd.ripeti = { nome: u.nome, turni: 3 };
      B.pannelli();
      return B.di(`Bis! ${c.ed} deve ripetere ${u.nomeIt}!`);
    },
    taunt(c) {
      if (c.vd.provocato > 0) return fallisce();
      c.vd.provocato = 3;
      B.pannelli();
      return B.di(`${c.ed} cade nella provocazione: può solo attaccare!`);
    },
    torment(c) {
      if (c.vd.attaccalite) return fallisce();
      c.vd.attaccalite = true;
      B.pannelli();
      return B.di(`${c.ed} non può usare due volte di fila la stessa mossa!`);
    },
    yawn(c) {
      if (c.vd.sbadiglio || c.dif.condizione || B.immuneAStato(c.dif, 'sleep')) return fallisce();
      c.vd.sbadiglio = 2;
      B.pannelli();
      return B.di(`A ${c.ed} viene sonno...`);
    },
    nightmare(c) {
      if (!c.dif.condizione || c.dif.condizione.tipo !== 'sleep' || c.vd.incubo) return fallisce();
      c.vd.incubo = true;
      return B.di(`${c.ed} comincia ad avere un incubo!`);
    },
    'odor-sleuth': _smaschera,
    foresight: _smaschera,
    'mind-reader': _mira,
    'lock-on': _mira,
    'mean-look': _blocca,
    'spider-web': _blocca,
    block: _blocca,
    mist(c) {
      B.campo(c.att).mist = 5;
      return B.di('La Nebbia protegge le statistiche della squadra!');
    },
    haze() {
      B.inCampo().forEach(p => Object.keys(p.mod).forEach(k => { p.mod[k] = 0; }));
      B.pannelli();
      return B.di('Tutte le statistiche tornano normali!');
    },
    'mud-sport'(c) { c.va.fangata = true; return B.di('Le mosse Elettro sono più deboli!'); },
    'water-sport'(c) { c.va.docciascudo = true; return B.di('Le mosse Fuoco sono più deboli!'); },
    'leech-seed'(c) {
      if (c.dif.tipi.includes('grass')) return B.di(`Non ha effetto su ${c.ed}!`);
      if (c.vd.seme) return B.di(`${c.ed} ha già un seme addosso!`);
      c.vd.seme = { lato: B.lato(c.att), slot: B.slot(c.att) };
      B.pannelli();
      return B.di(`${c.ed} è stato seminato!`);
    },
    async substitute(c) {
      const costo = Math.floor(c.att.hpMax / 4);
      if (c.va.sostituto > 0) return B.di(`${c.ea} ha già un sostituto!`);
      if (c.att.hpAttuale <= costo) return B.di(`${c.ea} non ha abbastanza PS!`);
      c.att.hpAttuale -= costo;
      c.va.sostituto = costo;
      c.va.trappola = null;
      B.sprite();
      B.pannelli();
      return B.di(`${c.ea} mette un pupazzo al suo posto!`);
    },
    async 'baton-pass'(c) {
      const altri = B.candidati(c.att);
      if (!altri.length) return fallisce();
      const mod = { ...c.att.mod }, confusione = c.att.confusione, maledetto = c.att.maledetto, presi = {};
      PASSATI.forEach(k => { presi[k] = c.va[k]; });
      const nuovo = await B.scegli(c.att, altri);
      await B.faiEntrare(c.att, nuovo, ist => {
        ist.mod = mod; ist.confusione = confusione; ist.maledetto = maledetto;
        Object.assign(vol(ist), presi);
      });
    },
    splash: () => B.di('Ma non succede proprio nulla!'),
    'psych-up'(c) {
      c.att.mod = { ...c.dif.mod };
      B.pannelli();
      return B.di(`${c.ea} copia le statistiche di ${c.ed}!`);
    },
    refresh(c) {
      const t = c.att.condizione && c.att.condizione.tipo;
      if (!['poison', 'burn', 'paralysis'].includes(t)) return fallisce();
      c.att.condizione = null;
      B.pannelli();
      return B.di(`${c.ea} è tornato in salute!`);
    },
    'perish-song'() {
      const nuovi = B.inCampo().filter(p => !vol(p).canto && p.abilitaChiave !== 'soundproof');
      if (!nuovi.length) return fallisce();
      nuovi.forEach(p => { vol(p).canto = 4; });
      B.pannelli();
      return B.di('Chi ha sentito il canto andrà KO fra 3 turni!');
    },
    'mirror-move'(c) {
      const u = vol(c.dif).ultima;
      return u && !NON_CHIAMABILI.has(u.nome) ? _chiama(c, u) : fallisce();
    },
    metronome: c => _chiama(c, caso(DEL_METRONOMO)),
    'nature-power': c => _chiama(c, _luogo()[1]),
    assist(c) {
      const mosse = B.squadraDi(c.att).filter(p => p && p !== c.att && p.mosse).flatMap(p => p.mosse).filter(m => !NON_CHIAMABILI.has(m.nome));
      return mosse.length ? _chiama(c, caso(mosse)) : fallisce();
    },
    'sleep-talk'(c) {
      const mosse = c.att.mosse.filter(m => !NON_CHIAMABILI.has(m.nome));
      return mosse.length ? _chiama(c, caso(mosse)) : fallisce();
    },
    spite(c) {
      const u = _ultima(c.dif);
      if (!u || u.pp <= 0) return fallisce();
      const persi = Math.min(u.pp, 2 + Math.floor(Math.random() * 4));
      u.pp -= persi;
      return B.di(`${u.nomeIt} di ${c.ed} perde ${persi} PP!`);
    },
    swallow(c) {
      const n = c.va.scorta || 0;
      if (!n) return fallisce();
      if (c.att.hpAttuale >= c.att.hpMax) return B.di(`${c.ea} ha già PS pieni!`);
      c.va.scorta = 0;
      return _cura(c.att, c.att.hpMax * [0, 0.25, 0.5, 1][n], `${c.ea} manda giù la scorta e recupera energia!`);
    },
    ingrain(c) {
      if (c.va.radici) return fallisce();
      c.va.radici = true;
      B.pannelli();
      return B.di(`${c.ea} mette radici nel terreno!`);
    },
    wish(c) {
      const l = B.campo(c.att), slot = B.slot(c.att);
      if (l.desideri.some(d => d.slot === slot)) return fallisce();
      l.desideri.push({ slot, turni: 2, nome: c.ea });
      return B.di(`${c.ea} esprime un desiderio!`);
    },
    spikes(c) {
      const l = B.campoNemicoDi(c.att);
      if (l.punte >= 3) return fallisce();
      l.punte = (l.punte || 0) + 1;
      return B.di('Le punte ricoprono il campo avversario!');
    },
    tailwind(c) { B.campo(c.att).tailwind = 4; return B.di('Il vento soffia a favore: Velocità doppia per la squadra!'); },
    'destiny-bond'(c) { c.va.destino = true; return B.di(`${c.ea} vuole trascinare con sé l'avversario!`); },
    grudge(c) { c.va.rancore = true; return B.di(`${c.ea} cova rancore!`); },
    async 'belly-drum'(c) {
      const costo = Math.floor(c.att.hpMax / 2);
      if (c.att.hpAttuale <= costo || c.att.mod.attack >= 6) return fallisce();
      c.att.hpAttuale -= costo;
      const su = 6 - c.att.mod.attack;
      c.att.mod.attack = 6;
      B.pannelli();
      await B.frecceStat(c.att, su);
      return B.di(`${c.ea} sacrifica metà dei PS: Attacco al massimo!`);
    },
    conversion(c) {
      const tipi = c.att.mosse.map(m => m.tipo).filter(t => t && !c.att.tipi.includes(t));
      return tipi.length ? _cambiaTipo(c, caso(tipi)) : fallisce();
    },
    'conversion-2'(c) {
      const u = vol(c.dif).ultima;
      const tipi = u ? Object.keys(TABELLA_TIPI).filter(t => t !== 'fairy' && !c.att.tipi.includes(t) && B.efficacia(u.tipo, [t]) < 1) : [];
      return tipi.length ? _cambiaTipo(c, caso(tipi)) : fallisce();
    },
    camouflage(c) {
      const t = _luogo()[2];
      return c.att.tipi.length === 1 && c.att.tipi[0] === t ? fallisce() : _cambiaTipo(c, t);
    },
    'follow-me'(c) {
      if (!B.compagno(c.att)) return fallisce();
      c.va.calamita = true;
      return B.di(`${c.ea} attira l'attenzione su di sé!`);
    },
    imprison(c) {
      if (c.va.esclusiva || !B.avversari(c.att).some(a => a.mosse.some(m => c.att.mosse.some(x => x.nome === m.nome)))) return fallisce();
      c.va.esclusiva = true;
      return B.di(`${c.ea} tiene le sue mosse in esclusiva!`);
    },
    'heal-bell': _tuttiCurati,
    aromatherapy: _tuttiCurati,
    async trick(c) {
      if (!c.att.oggetto && !c.dif.oggetto) return fallisce();
      if (c.dif.abilitaChiave === 'sticky-hold') { B.segnalaAbilita(c.dif); return B.di(`${c.ed} tiene stretto il suo strumento!`); }
      const mio = c.att.oggetto, suo = c.dif.oggetto;
      _cambiaStrumento(c.att, suo); _cambiaStrumento(c.dif, mio);
      return B.di(`${c.ea} e ${c.ed} si scambiano gli strumenti!`);
    },
    snatch(c) { c.va.scippo = true; return B.di(`${c.ea} aspetta di rubare una mossa!`); },
    'magic-coat'(c) { c.va.magivelo = true; return B.di(`${c.ea} si avvolge in un velo magico!`); },
    recycle(c) {
      if (c.att.oggetto || !c.va.consumato) return fallisce();
      c.att.oggetto = c.va.consumato; c.va.consumato = null;
      return B.di(`${c.ea} recupera ${_nomeStrumento(c.att.oggetto)}!`);
    },
    transform(c) {
      if (c.va.aspetto || c.vd.aspetto || c.vd.sostituto > 0) return fallisce();
      _ricorda(c.att);
      for (const k of ['attacco', 'difesa', 'attSp', 'difSp', 'velocita', 'abilitaChiave']) c.att[k] = c.dif[k];
      c.att.tipi = c.dif.tipi.slice();
      c.att.mod = { ...c.dif.mod };
      c.att.mosse = c.dif.mosse.map(m => ({ ...m, pp: 5, ppMax: 5 }));
      c.va.aspetto = { sprite: c.dif.sprite, id: c.dif.id };
      B.sprite();
      B.pannelli();
      return B.di(`${c.ea} si trasforma in ${c.dif.nome}!`);
    },
    'role-play'(c) {
      if (!c.dif.abilitaChiave || c.dif.abilitaChiave === 'wonder-guard') return fallisce();
      _ricorda(c.att);
      c.att.abilitaChiave = c.dif.abilitaChiave;
      B.segnalaAbilita(c.att);
      return B.di(`${c.ea} copia l'Abilità di ${c.ed}!`);
    },
    'skill-swap'(c) {
      if ([c.att, c.dif].some(p => !p.abilitaChiave || p.abilitaChiave === 'wonder-guard')) return fallisce();
      _ricorda(c.att); _ricorda(c.dif);
      [c.att.abilitaChiave, c.dif.abilitaChiave] = [c.dif.abilitaChiave, c.att.abilitaChiave];
      B.segnalaAbilita(c.att); B.segnalaAbilita(c.dif);
      return B.di(`${c.ea} e ${c.ed} si scambiano le Abilità!`);
    },
    mimic(c) {
      const u = vol(c.dif).ultima, i = c.att.mosse.findIndex(m => m.nome === 'mimic');
      if (!u || i < 0 || NON_CHIAMABILI.has(u.nome) || c.att.mosse.some(m => m.nome === u.nome)) return fallisce();
      _ricorda(c.att);
      c.att.mosse = c.att.mosse.slice();
      c.att.mosse[i] = { ...u, pp: 5, ppMax: 5 };
      return B.di(`${c.ea} impara ${u.nomeIt} per questa lotta!`);
    },
    sketch(c) {
      const u = vol(c.dif).ultima, i = c.att.mosse.findIndex(m => m.nome === 'sketch');
      if (!u || i < 0 || c.va.originale || u.nome === 'scontro' || c.att.mosse.some(m => m.nome === u.nome)) return fallisce();
      c.att.mosse[i] = { ...u, pp: u.ppMax };
      return B.di(`${c.ea} impara ${u.nomeIt} per sempre!`);
    },
    async 'pain-split'(c) {
      const media = Math.floor((c.att.hpAttuale + c.dif.hpAttuale) / 2);
      c.att.hpAttuale = Math.max(1, Math.min(c.att.hpMax, media));
      c.dif.hpAttuale = Math.max(1, Math.min(c.dif.hpMax, media));
      B.pannelli();
      return B.di('I due Pokémon si dividono i PS!');
    },
  };

  // Lavora una mossa di stato. Vero = fatto tutto qui; falso = ci pensa anche Battle (statistiche).
  async function esegui(att, dif, mossa, ea, ed) {
    const va = vol(att);
    if (mossa.nome === 'stockpile') {
      if ((va.scorta || 0) >= 3) { await fallisce(); return true; }
      va.scorta = (va.scorta || 0) + 1;
      B.pannelli();
      await B.di(`${ea} fa scorta: sono ${va.scorta}!`);
      return false;
    }
    if (mossa.nome === 'charge') { va.carica = true; await B.di(`${ea} si carica di elettricità!`); return false; }
    const f = EFFETTI[mossa.nome];
    if (!f) return false;
    await f({ att, dif, mossa, ea, ed, va, vd: vol(dif) });
    return true;
  }

  // PAZIENZA: aspetta due turni e restituisce il doppio dei danni presi.
  async function pazienza(att, mossa, ea) {
    const v = vol(att);
    if (!v.pazienza || !att.inCarica) {
      v.pazienza = { turni: 2, danno: 0, da: null };
      att.inCarica = mossa;
      if (mossa.pp < 900) mossa.pp = Math.max(0, mossa.pp - 1);
      await B.di(`${ea} usa ${mossa.nomeIt}!`);
      await B.di(`${ea} sopporta e aspetta...`);
      return;
    }
    v.pazienza.turni -= 1;
    if (v.pazienza.turni > 0) { await B.di(`${ea} sopporta e aspetta...`); return; }
    const { danno, da } = v.pazienza;
    v.pazienza = null; att.inCarica = null;
    await B.di(`${ea} libera tutta l'energia!`);
    const bers = da && B.inCampo().includes(da) ? da : B.avversari(att)[0];
    if (!danno || !bers) { await fallisce(); return; }
    _togli(bers, danno * 2);
    await B.di(`${B.etichetta(bers)} subisce il doppio dei danni!`);
  }

  /* ---------- Turno: inizio, fine, ingresso in campo ---------- */

  function nuovoTurno(ist) {
    const v = vol(ist);
    v.subito = null;
    v.resiste = v.altruismo = v.calamita = v.scippo = v.magivelo = false;
  }
  // Prima di ogni mossa: questi durano solo fino alla mossa successiva.
  function primaDiAgire(ist, mossa) {
    const v = vol(ist);
    v.destino = v.rancore = false;
    if (mossa.nome !== 'rage') v.ira = false;
  }

  // Danni di fine turno su un solo Pokémon: scattano anche se l'altro è andato KO.
  async function dannoFineTurno(ist, etich) {
    const v = vol(ist);
    const scudo = ist.abilitaChiave === 'magic-guard';
    if (v.radici && ist.hpAttuale > 0 && ist.hpAttuale < ist.hpMax) await _cura(ist, ist.hpMax / 16, `${etich} assorbe energia dalle radici!`);
    if (v.seme && ist.hpAttuale > 0 && !scudo) {
      const chi = B.occupante(v.seme.lato, v.seme.slot);
      if (chi && chi.hpAttuale > 0) {
        const tolti = _togli(ist, ist.hpMax / 8);
        if (ist.abilitaChiave === 'liquid-ooze') {
          B.segnalaAbilita(ist);
          _togli(chi, tolti);
          await B.di(`La melma di ${etich} fa male a ${B.etichetta(chi)}!`);
        } else {
          chi.hpAttuale = Math.min(chi.hpMax, chi.hpAttuale + tolti);
          B.pannelli();
          await B.di(`Parassiseme ruba energia a ${etich}!`);
        }
      }
    }
    if (v.incubo && ist.hpAttuale > 0) {
      if (!ist.condizione || ist.condizione.tipo !== 'sleep') v.incubo = false;
      else if (!scudo) { _togli(ist, ist.hpMax / 4); await B.di(`${etich} è tormentato da un incubo!`); }
    }
    if (v.trappola && ist.hpAttuale > 0) {
      v.trappola.turni -= 1;
      if (v.trappola.turni <= 0 || !B.inCampo().includes(v.trappola.da)) {
        const nome = v.trappola.nome;
        v.trappola = null;
        B.pannelli();
        await B.di(`${etich} si libera da ${nome}!`);
      } else if (!scudo) { _togli(ist, ist.hpMax / 16); await B.di(`${etich} è ferito da ${v.trappola.nome}!`); }
    }
  }

  // Conti alla rovescia di fine turno. lista = [[istanza, etichetta], ...]
  async function fineTurno(lista) {
    for (const [lato, l] of B.campi()) {
      for (const k of ['mist', 'tailwind']) if (l[k] > 0) l[k] -= 1;
      for (const d of l.desideri.slice()) {
        if (--d.turni > 0) continue;
        l.desideri.splice(l.desideri.indexOf(d), 1);
        const chi = B.occupante(lato, d.slot);
        if (chi && chi.hpAttuale > 0 && chi.hpAttuale < chi.hpMax) await _cura(chi, chi.hpMax / 2, `Il desiderio di ${d.nome} si avvera!`);
      }
    }
    for (const [ist, etich] of lista) {
      const v = vol(ist);
      if (ist.hpAttuale <= 0) continue;
      if (v.provocato > 0 && --v.provocato === 0) await B.di(`${etich} non è più provocato.`);
      for (const k of ['ripeti', 'inibita']) {
        if (v[k] && --v[k].turni <= 0) { v[k] = null; await B.di(k === 'ripeti' ? `${etich} può di nuovo scegliere.` : `La mossa di ${etich} non è più inibita.`); }
      }
      if (v.sbadiglio && --v.sbadiglio === 0 && !ist.condizione && !B.immuneAStato(ist, 'sleep')) await B.applicaStato(ist, 'sleep', etich);
      if (v.canto) {
        v.canto -= 1;
        await B.di(v.canto > 1 ? `Ultimocanto: a ${etich} restano ${v.canto} turni!` : v.canto ? `Ultimocanto: a ${etich} resta un turno!` : `Ultimocanto colpisce ${etich}!`);
        if (v.canto <= 0) { ist.hpAttuale = 0; B.lampeggia(ist); }
      }
      B.pannelli();
    }
  }

  // Le Punte feriscono chi entra. Non mandano mai KO: lasciano almeno 1 PS.
  async function calpestaPunte(ist, etich) {
    const n = B.campo(ist).punte;
    if (!n || ist.hpAttuale <= 1 || !_aTerra(ist) || ist.abilitaChiave === 'magic-guard') return;
    ist.hpAttuale = Math.max(1, ist.hpAttuale - Math.max(1, Math.floor(ist.hpMax / [8, 6, 4][n - 1])));
    B.lampeggia(ist);
    B.pannelli();
    await B.di(`${etich} si ferisce sulle punte!`);
  }

  /* ---------- Scelta delle mosse: avversari e squadre ---------- */

  const ha = nome => !!(EFFETTI[nome] || FISSO[nome] || VARIABILE[nome] || KO_IN_UN_COLPO.has(nome) || nome === 'bide');
  const faDanno = nome => !!(FISSO[nome] || VARIABILE[nome] || KO_IN_UN_COLPO.has(nome) || nome === 'bide');
  // Mosse che un Pokémon appena creato riceve solo se gli avanza posto.
  const POCO_UTILI = new Set(['splash', 'teleport', 'mud-sport', 'water-sport', 'helping-hand', 'follow-me', 'snatch', 'magic-coat', 'imprison', 'grudge', 'spite',
    'recycle', 'camouflage', 'conversion-2', 'role-play', 'skill-swap', 'psych-up', 'odor-sleuth', 'foresight', 'mind-reader', 'lock-on', 'perish-song', 'sheer-cold',
    'horn-drill', 'guillotine', 'fissure', 'mean-look', 'spider-web', 'block', 'haze', 'mist', 'assist', 'mimic', 'sketch', 'roar', 'whirlwind', 'endure', 'refresh',
    'nature-power', 'swallow', 'spit-up', 'bide', 'baton-pass', 'destiny-bond', 'trick', 'nightmare', 'sleep-talk']);

  // Potenza "stimata" per l'IA, per le mosse senza un numero scritto.
  function stima(att, dif, m) {
    const n = m.nome;
    if (KO_IN_UN_COLPO.has(n)) return dif.livello > att.livello || dif.abilitaChiave === 'sturdy' ? 0 : 20;
    if (n === 'flail' || n === 'reversal') return _potenzaDisperata(att);
    if (n === 'dragon-rage') return att.livello < 25 ? 80 : 20;
    if (n === 'sonic-boom') return att.livello < 15 ? 60 : 15;
    if (n === 'super-fang') return dif.hpAttuale > dif.hpMax / 2 ? 70 : 10;
    if (n === 'endeavor') return dif.hpAttuale > att.hpAttuale * 2 ? 80 : 0;
    if (n === 'spit-up') return (vol(att).scorta || 0) * 100;
    if (n === 'return') return Math.max(1, (att.felicita || 0) / 2.5);
    if (n === 'frustration') return Math.max(1, (255 - (att.felicita || 0)) / 2.5);
    return { counter: 20, 'mirror-coat': 20, bide: 10, present: 50, 'beat-up': 40, magnitude: 70 }[n] || 60;
  }

  // In questo momento la mossa non servirebbe a niente?
  function inutile(att, dif, m) {
    const va = vol(att), vd = vol(dif), dorme = att.condizione && att.condizione.tipo === 'sleep';
    if (m.healing > 0 && m.nome !== 'swallow') return att.hpAttuale > att.hpMax * 0.5;
    if (vd.sostituto > 0 && !SENZA_BERSAGLIO.has(m.bersaglio) && !PASSA_SOSTITUTO.has(m.nome)) return true;
    switch (m.nome) {
      case 'focus-energy': return !!va.focalenergia;
      case 'helping-hand': case 'follow-me': return !B.compagno(att);
      case 'teleport': return !B.selvatico();
      case 'roar': case 'whirlwind': return !B.selvatico() && !B.candidati(dif).length;
      case 'disable': return !vd.ultima || !!vd.inibita;
      case 'encore': return !vd.ultima || !!vd.ripeti || vd.ultima.potenza > 0;
      case 'taunt': return vd.provocato > 0 || !dif.mosse.some(x => x.classe === 'status');
      case 'torment': return !!vd.attaccalite;
      case 'yawn': return !!(vd.sbadiglio || dif.condizione || B.immuneAStato(dif, 'sleep'));
      case 'nightmare': return !(dif.condizione && dif.condizione.tipo === 'sleep') || !!vd.incubo;
      case 'odor-sleuth': case 'foresight': return !!vd.smascherato || !dif.tipi.includes('ghost');
      case 'mind-reader': case 'lock-on': return !!va.mirino;
      case 'mean-look': case 'spider-web': case 'block': return !!vd.bloccatoDa;
      case 'mist': return B.campo(att).mist > 0;
      case 'tailwind': return B.campo(att).tailwind > 0;
      case 'haze': return !Object.values(dif.mod).some(v => v > 1);
      case 'mud-sport': return !!va.fangata || !dif.tipi.includes('electric');
      case 'water-sport': return !!va.docciascudo || !dif.tipi.includes('fire');
      case 'leech-seed': return !!vd.seme || dif.tipi.includes('grass');
      case 'substitute': return va.sostituto > 0 || att.hpAttuale <= att.hpMax * 0.4;
      case 'baton-pass': return !B.candidati(att).length || !Object.values(att.mod).some(v => v > 0);
      case 'splash': case 'grudge': case 'endure': return false;
      case 'psych-up': return Object.values(dif.mod).reduce((s, v) => s + v, 0) <= Object.values(att.mod).reduce((s, v) => s + v, 0);
      case 'refresh': return !att.condizione || !['poison', 'burn', 'paralysis'].includes(att.condizione.tipo);
      case 'perish-song': return !!vd.canto || !B.candidati(att).length;
      case 'sleep-talk': return !dorme;
      case 'mirror-move': case 'mimic': case 'sketch': case 'conversion-2': return !vd.ultima;
      case 'swallow': return !va.scorta || att.hpAttuale > att.hpMax * 0.6;
      case 'stockpile': return va.scorta >= 3;
      case 'ingrain': return !!va.radici;
      case 'wish': return B.campo(att).desideri.length > 0 || att.hpAttuale > att.hpMax * 0.8;
      case 'spikes': return B.campo(dif).punte >= 2 || !B.candidati(dif).length;
      case 'destiny-bond': return att.hpAttuale > att.hpMax * 0.35;
      case 'belly-drum': return att.mod.attack > 0 || att.hpAttuale < att.hpMax * 0.8;
      case 'pain-split': return att.hpAttuale >= dif.hpAttuale;
      case 'heal-bell': case 'aromatherapy': return !B.squadraDi(att).some(p => p && p.hpAttuale > 0 && p.condizione);
      case 'trick': return !dif.oggetto;
      case 'recycle': return !va.consumato;
      case 'transform': return !!va.aspetto;
      case 'imprison': return !!va.esclusiva;
      default: return false;
    }
  }
  // Quanto spesso l'IA prova una mossa di stato (le mosse di danno valgono circa 50-200).
  function peso(att, m) {
    if (m.healing > 0) return 40;
    if (m.nome === 'transform') return 500;   // Ditto fa quello e basta
    if (POCO_UTILI.has(m.nome)) return 3;
    return EFFETTI[m.nome] ? 15 : 1;
  }

  /* ---------- Targhette accanto al pannello dei PS ---------- */
  function targhette(ist) {
    const v = vol(ist), t = [];
    if (v.sostituto > 0) t.push(['buono', 'SOST']);
    if (v.focalenergia) t.push(['buono', 'CRIT']);
    if (v.radici) t.push(['buono', 'RAD']);
    if (v.seme) t.push(['cattivo', 'SEME']);
    if (v.trappola || v.bloccatoDa) t.push(['cattivo', 'BLOC']);
    if (v.sbadiglio) t.push(['cattivo', 'SBAD']);
    if (v.provocato > 0) t.push(['cattivo', 'PROV']);
    if (v.ripeti) t.push(['cattivo', 'BIS']);
    if (v.inibita) t.push(['cattivo', 'INIB']);
    if (v.canto) t.push(['maledetto', 'KO ' + Math.min(3, v.canto)]);
    return t;
  }

  /* ---------- Cosa fa, in parole semplici (js/app.js → descriviEffettoMossa) ---------- */
  const _bloccaTesto = 'Il bersaglio non può più uscire dalla lotta.';
  const _koTesto = 'Se va a segno manda subito KO. Non funziona su chi ha un livello più alto del tuo.';
  const _trappolaTesto = 'Intrappola il bersaglio per qualche turno: perde PS e non può uscire.';
  const _meteoTesto = 'Col sole recupera di più, con altro meteo di meno.';
  const DESCRIZIONI = {
    'focus-energy': 'Aumenta molto la probabilità di fare colpi critici.',
    'helping-hand': 'In doppio: la mossa del compagno in questo turno fa il 50% di danno in più.',
    roar: 'Un selvatico scappa; un allenatore deve cambiare Pokémon.', whirlwind: 'Un selvatico scappa; un allenatore deve cambiare Pokémon.',
    teleport: 'Scappa dalla lotta contro un selvatico.',
    disable: 'Per 4 turni il bersaglio non può usare l\'ultima mossa che ha fatto.',
    encore: 'Per 3 turni il bersaglio deve ripetere la sua ultima mossa.',
    taunt: 'Per 3 turni il bersaglio può usare solo mosse che fanno danno.',
    torment: 'Il bersaglio non può usare due volte di fila la stessa mossa.',
    yawn: 'Il bersaglio si addormenta alla fine del turno dopo.',
    nightmare: 'Chi dorme perde un quarto dei PS a ogni turno.',
    'odor-sleuth': 'Il bersaglio non schiva più e le mosse Normale e Lotta colpiscono anche gli Spettro.',
    foresight: 'Il bersaglio non schiva più e le mosse Normale e Lotta colpiscono anche gli Spettro.',
    'mind-reader': 'Il prossimo colpo non può mancare.', 'lock-on': 'Il prossimo colpo non può mancare.',
    'mean-look': _bloccaTesto, 'spider-web': _bloccaTesto, block: _bloccaTesto,
    mist: 'Per 5 turni nessuno può abbassare le statistiche della tua squadra.',
    haze: 'Riporta a zero tutte le statistiche salite o scese, di tutti.',
    'mud-sport': 'Finché resti in campo le mosse Elettro fanno metà danno.', 'water-sport': 'Finché resti in campo le mosse Fuoco fanno metà danno.',
    'leech-seed': 'A ogni turno ruba un ottavo dei PS al bersaglio e li dà a te. Non funziona sui tipi Erba.',
    substitute: 'Spende un quarto dei PS per creare un pupazzo che prende i colpi al posto tuo.',
    'baton-pass': 'Cambia Pokémon e passa a chi entra le statistiche e il sostituto.',
    endure: 'In questo turno resti almeno a 1 PS. Usata di seguito può fallire.',
    splash: 'Non fa proprio nulla.', 'psych-up': 'Copia le statistiche salite o scese del bersaglio.',
    refresh: 'Guarisce da veleno, scottatura e paralisi.',
    'perish-song': 'Dopo 3 turni tutti quelli in campo vanno KO. Chi cambia Pokémon si salva.',
    'mirror-move': 'Ripete l\'ultima mossa dell\'avversario.', metronome: 'Usa una mossa a caso.',
    'nature-power': 'Diventa un attacco diverso a seconda del luogo.', assist: 'Usa a caso una mossa dei compagni di squadra.',
    'sleep-talk': 'Funziona solo mentre dormi: usa a caso una delle tue mosse.', snore: 'Funziona solo mentre dormi.',
    spite: 'Toglie da 2 a 5 PP all\'ultima mossa del bersaglio.',
    stockpile: 'Fa una scorta (massimo 3) da usare con Introenergia o Sfoghenergia.',
    swallow: 'Usa le scorte di Accumulo: più ne hai, più PS recuperi.', 'spit-up': 'Usa le scorte di Accumulo: più ne hai, più fa male.',
    ingrain: 'Recupera un po\' di PS a ogni turno, ma non puoi più uscire.',
    wish: 'Alla fine del turno dopo recupera metà dei PS a chi è in campo.',
    spikes: 'Chi entra nel campo avversario si ferisce. Si può usare fino a 3 volte.',
    tailwind: 'Per 4 turni raddoppia la Velocità della tua squadra.',
    'destiny-bond': 'Se vai KO prima della tua prossima mossa, chi ti ha battuto va KO con te.',
    grudge: 'Se vai KO, la mossa che ti ha battuto perde tutti i PP.',
    'belly-drum': 'Spende metà dei PS e porta l\'Attacco al massimo.',
    conversion: 'Prendi il tipo di una delle tue mosse.', 'conversion-2': 'Prendi un tipo che resiste all\'ultima mossa dell\'avversario.',
    camouflage: 'Prendi il tipo del luogo in cui lotti.',
    'follow-me': 'In doppio: in questo turno tutti gli attacchi colpiscono te.',
    imprison: 'L\'avversario non può usare le mosse che conosci anche tu.',
    'heal-bell': 'Guarisce tutta la squadra da veleno, sonno e altri stati.', aromatherapy: 'Guarisce tutta la squadra da veleno, sonno e altri stati.',
    trick: 'Scambia gli strumenti fra te e il bersaglio, solo per questa lotta.',
    snatch: 'Ruba la prossima mossa con cui l\'avversario vorrebbe aiutarsi.', 'magic-coat': 'In questo turno rispedisce indietro le mosse di Stato.',
    recycle: 'Recupera lo strumento già consumato in questa lotta.',
    transform: 'Diventi uguale al bersaglio: tipi, statistiche e mosse (5 PP l\'una).',
    'role-play': 'Copia l\'Abilità del bersaglio.', 'skill-swap': 'Scambia le Abilità fra te e il bersaglio.',
    mimic: 'Impara per questa lotta l\'ultima mossa dell\'avversario.', sketch: 'Impara per sempre l\'ultima mossa dell\'avversario.',
    'pain-split': 'Somma i PS dei due Pokémon e li divide a metà.',
    charge: 'La prossima mossa Elettro fa danno doppio.',
    synthesis: _meteoTesto, moonlight: _meteoTesto, 'morning-sun': _meteoTesto,
    'seismic-toss': 'Toglie tanti PS quanto il livello di chi la usa.', 'night-shade': 'Toglie tanti PS quanto il livello di chi la usa.',
    'dragon-rage': 'Toglie sempre 40 PS.', 'sonic-boom': 'Toglie sempre 20 PS.', psywave: 'Toglie PS a caso, in base al livello di chi la usa.',
    'super-fang': 'Dimezza i PS del bersaglio.', endeavor: 'Porta i PS del bersaglio uguali ai tuoi, se ne ha di più.',
    counter: 'Restituisce doppio l\'ultimo colpo Fisico preso in questo turno.', 'mirror-coat': 'Restituisce doppio l\'ultimo colpo Speciale preso in questo turno.',
    bide: 'Aspetta due turni, poi restituisce il doppio dei danni presi.',
    'sheer-cold': _koTesto, 'horn-drill': _koTesto, guillotine: _koTesto, fissure: _koTesto,
    'low-kick': 'Più il bersaglio pesa, più fa male.', flail: 'Meno PS hai, più fa male.', reversal: 'Meno PS hai, più fa male.',
    magnitude: 'La potenza cambia ogni volta, da 10 a 150.', return: 'Più il Pokémon ti vuole bene, più fa male.', frustration: 'Meno il Pokémon ti vuole bene, più fa male.',
    present: 'Può fare poco danno, tanto danno... o curare il bersaglio!', 'beat-up': 'Un colpo per ogni Pokémon sano della squadra.',
    facade: 'Fa danno doppio se sei avvelenato, scottato o paralizzato.', revenge: 'Fa danno doppio se il bersaglio ti ha colpito in questo turno.',
    'smelling-salts': 'Fa danno doppio a chi è paralizzato, ma lo guarisce.', eruption: 'Più PS hai, più fa male.', 'water-spout': 'Più PS hai, più fa male.',
    'weather-ball': 'Cambia tipo e raddoppia la potenza a seconda del meteo.', 'hidden-power': 'Il tipo cambia da Pokémon a Pokémon.',
    'fury-cutter': 'Ogni turno di fila raddoppia la potenza.', rage: 'Ogni colpo che prendi dopo averla usata ti alza l\'Attacco.',
    'brick-break': 'Rompe Riflesso e Schermoluce.', 'false-swipe': 'Lascia sempre almeno 1 PS: perfetta per catturare.',
    'rapid-spin': 'Ti libera da Parassiseme, trappole e Punte.', 'pay-day': 'Guadagni qualche soldo.',
    'tri-attack': 'Può scottare, congelare o paralizzare (20%).', 'secret-power': 'Può paralizzare (30%).',
    'knock-off': 'Fa cadere lo strumento del bersaglio.', thief: 'Ruba lo strumento del bersaglio, se non ne hai uno.', covet: 'Ruba lo strumento del bersaglio, se non ne hai uno.',
    'jump-kick': 'Se manca, chi la usa si fa male.', 'high-jump-kick': 'Se manca, chi la usa si fa male.',
    'focus-punch': 'Fallisce se vieni colpito prima di usarla.',
  };
  INTRAPPOLANO.forEach(n => { DESCRIZIONI[n] = _trappolaTesto; });

  return { collega, vol, azzera, tornaNormale, aspetto, inizioLotta, fineLotta, SENZA_BERSAGLIO, PASSA_SOSTITUTO, KO_IN_UN_COLPO, bloccata, trattenuto,
    prepara, dopoColpo, colpito, mancato, esegui, pazienza, nuovoTurno, primaDiAgire, dannoFineTurno, fineTurno, calpestaPunte,
    ha, faDanno, POCO_UTILI, stima, inutile, peso, targhette, DESCRIZIONI, EFFETTI };
})();
