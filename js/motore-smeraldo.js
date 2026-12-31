/* js/motore-smeraldo.js — Fa girare le animazioni ORIGINALI di Pokémon Smeraldo.

   js/motore-smeraldo.wasm è il vero codice delle animazioni del gioco
   (pret/pokeemerald, src/battle_anim_*.c + data/battle_anim_scripts.s) compilato
   per il browser, con un piccolo "schermo del Game Boy Advance" che disegna.
   Quindi qui NON si ridisegna nessuna mossa a mano: tutte le 354 mosse di
   prima, seconda e terza generazione sono già dentro, identiche all'originale.

   Questo file fa solo da ponte con la lotta:
   1. dice al motore dove stanno i Pokémon e gli passa le loro immagini e lo sfondo;
   2. a ogni fotogramma fa avanzare il motore e copia il risultato su un canvas;
   3. alla fine toglie il canvas e rimette tutto com'era.

   Come rigenerare il .wasm: strumenti/motore_smeraldo/LEGGIMI.md

   Se qualcosa non va (file non scaricato, browser vecchio, errore) gioca()
   risponde false e js/battle.js usa le animazioni di prima: il turno va avanti. */

const MotoreSmeraldo = (function () {
  const L = 240, A = 180;          // schermo in pixel GBA (512x384 pixel nostri)
  const S = 512 / L;               // pixel nostri per pixel GBA
  let N = 4;                       // finezza del disegno (4 = 960x720); si abbassa da sola sui telefoni lenti
  const PIC = 192;                 // lato delle immagini dei Pokémon nel motore
  const MAX_FOTOGRAMMI = 900;      // rete di sicurezza: 15 secondi
  const ATTESA_MAX = 4000;         // quanto aspettare il file la prima volta
  const FILE = 'js/motore-smeraldo.wasm?v=2';

  // Posti del GBA: 0 = mio, 1 = nemico, 2 = mio secondo, 3 = nemico secondo.
  const POSTI = ['giocatore-sprite', 'nemico-sprite', 'giocatore-sprite-2', 'nemico-sprite-2'];

  // Nomi PokéAPI delle mosse 1-354, nell'ordine del gioco originale.
  const NOMI = `
    pound karate-chop double-slap comet-punch mega-punch pay-day fire-punch ice-punch thunder-punch
    scratch vise-grip guillotine razor-wind swords-dance cut gust wing-attack whirlwind fly bind
    slam vine-whip stomp double-kick mega-kick jump-kick rolling-kick sand-attack headbutt
    horn-attack fury-attack horn-drill tackle body-slam wrap take-down thrash double-edge tail-whip
    poison-sting twineedle pin-missile leer bite growl roar sing supersonic sonic-boom disable acid
    ember flamethrower mist water-gun hydro-pump surf ice-beam blizzard psybeam bubble-beam
    aurora-beam hyper-beam peck drill-peck submission low-kick counter seismic-toss strength absorb
    mega-drain leech-seed growth razor-leaf solar-beam poison-powder stun-spore sleep-powder
    petal-dance string-shot dragon-rage fire-spin thunder-shock thunderbolt thunder-wave thunder
    rock-throw earthquake fissure dig toxic confusion psychic hypnosis meditate agility quick-attack
    rage teleport night-shade mimic screech double-team recover harden minimize smokescreen
    confuse-ray withdraw defense-curl barrier light-screen haze reflect focus-energy bide metronome
    mirror-move self-destruct egg-bomb lick smog sludge bone-club fire-blast waterfall clamp swift
    skull-bash spike-cannon constrict amnesia kinesis soft-boiled high-jump-kick glare dream-eater
    poison-gas barrage leech-life lovely-kiss sky-attack transform bubble dizzy-punch spore flash
    psywave splash acid-armor crabhammer explosion fury-swipes bonemerang rest rock-slide hyper-fang
    sharpen conversion tri-attack super-fang slash substitute struggle sketch triple-kick thief
    spider-web mind-reader nightmare flame-wheel snore curse flail conversion-2 aeroblast
    cotton-spore reversal spite powder-snow protect mach-punch scary-face feint-attack sweet-kiss
    belly-drum sludge-bomb mud-slap octazooka spikes zap-cannon foresight destiny-bond perish-song
    icy-wind detect bone-rush lock-on outrage sandstorm giga-drain endure charm rollout false-swipe
    swagger milk-drink spark fury-cutter steel-wing mean-look attract sleep-talk heal-bell return
    present frustration safeguard pain-split sacred-fire magnitude dynamic-punch megahorn
    dragon-breath baton-pass encore pursuit rapid-spin sweet-scent iron-tail metal-claw vital-throw
    morning-sun synthesis moonlight hidden-power cross-chop twister rain-dance sunny-day crunch
    mirror-coat psych-up extreme-speed ancient-power shadow-ball future-sight rock-smash whirlpool
    beat-up fake-out uproar stockpile spit-up swallow heat-wave hail torment flatter will-o-wisp
    memento facade focus-punch smelling-salts follow-me nature-power charge taunt helping-hand trick
    role-play wish assist ingrain superpower magic-coat recycle revenge brick-break yawn knock-off
    endeavor eruption skill-swap imprison refresh grudge snatch secret-power dive arm-thrust
    camouflage tail-glow luster-purge mist-ball feather-dance teeter-dance blaze-kick mud-sport
    ice-ball needle-arm slack-off hyper-voice poison-fang crush-claw blast-burn hydro-cannon
    meteor-mash astonish weather-ball aromatherapy fake-tears air-cutter overheat odor-sleuth
    rock-tomb silver-wind metal-sound grass-whistle tickle cosmic-power water-spout signal-beam
    shadow-punch extrasensory sky-uppercut sand-tomb sheer-cold muddy-water bullet-seed aerial-ace
    icicle-spear iron-defense block howl dragon-claw frenzy-plant bulk-up bounce mud-shot
    poison-tail covet volt-tackle magical-leaf water-sport calm-mind leaf-blade dragon-dance
    rock-blast shock-wave water-pulse doom-desire psycho-boost`.trim().split(/\s+/);
  const NUMERO = new Map(NOMI.map((n, i) => [n, i + 1]));

  let modulo = null, caricamento = null, motore = null;

  // Scarica il motore (una volta sola). Risponde true quando è pronto.
  function prepara() {
    if (!caricamento) {
      caricamento = (async () => {
        const r = await fetch(FILE);
        if (!r.ok) throw new Error('motore animazioni: ' + r.status);
        modulo = await WebAssembly.compile(await r.arrayBuffer());
        return true;
      })().catch(e => { console.warn('[MotoreSmeraldo] non disponibile:', e); caricamento = null; return false; });
    }
    return caricamento;
  }

  function ha(mossa) {
    return typeof WebAssembly !== 'undefined' && NUMERO.has(typeof mossa === 'string' ? mossa : mossa && mossa.nome);
  }

  const nuovoCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // Copia l'immagine di un Pokémon nel motore; risponde con il suo ingombro (0-1).
  function passaImmagine(posto, el) {
    const cv = nuovoCanvas(PIC, PIC), g = cv.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = false;
    const nw = el.naturalWidth, nh = el.naturalHeight;
    if (!nw || !nh) return null;
    const z = PIC / Math.max(nw, nh);
    g.drawImage(el, (PIC - nw * z) / 2, (PIC - nh * z) / 2, nw * z, nh * z);
    const px = new Uint32Array(g.getImageData(0, 0, PIC, PIC).data.buffer);
    let x0 = PIC, x1 = 0, y0 = PIC, y1 = 0;
    for (let i = 0; i < px.length; i++) {
      if (px[i] >>> 31) { const x = i % PIC, y = (i / PIC) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    new Uint32Array(motore.memory.buffer, motore.ms_buf(posto), PIC * PIC).set(px);
    return { w: Math.max(0, x1 - x0) / PIC, h: Math.max(0, y1 - y0) / PIC };
  }

  // Sfondi e piattaforme già scaricati, da ridisegnare quando la mossa li scurisce o li muove.
  const sfondi = {};
  function immagineSfondo(el) {
    const m = /url\(["']?(.*?)["']?\)/.exec(getComputedStyle(el).backgroundImage || '');
    if (!m) return Promise.resolve(null);
    return sfondi[m[1]] || (sfondi[m[1]] = new Promise(ok => {
      const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete sfondi[m[1]]; ok(null); }; i.src = m[1];
    }));
  }

  async function passaSfondo(schermo, misura) {
    const cv = nuovoCanvas(L * N, A * N), g = cv.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = false;
    const z = N / S;
    g.fillStyle = '#cdeec2'; g.fillRect(0, 0, cv.width, cv.height);
    const f = await immagineSfondo(schermo);
    if (f) {   // background-size: cover, in basso al centro
      const k = Math.max(cv.width / f.naturalWidth, cv.height / f.naturalHeight), w = f.naturalWidth * k, h = f.naturalHeight * k;
      g.drawImage(f, (cv.width - w) / 2, cv.height - h, w, h);
    }
    for (const p of schermo.querySelectorAll('.piattaforma')) {
      if (!p.offsetParent || getComputedStyle(p).visibility === 'hidden') continue;
      const i = await immagineSfondo(p);
      if (!i) continue;
      const r = misura(p), k = Math.min(r.w / i.naturalWidth, r.h / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k;
      g.drawImage(i, (r.x + (r.w - w) / 2) * z, (r.y + (r.h - h) / 2) * z, w * z, h * z);
    }
    new Uint8Array(motore.memory.buffer, motore.ms_buf(6), cv.width * cv.height * 4).set(g.getImageData(0, 0, cv.width, cv.height).data);
  }

  /* opzioni: turno (0 = primo turno o primo colpo, 1 = secondo…), danno,
     potenza, velocita (tasto ⏩), meteo ('rain' | 'sun' | 'sandstorm' | 'hail'),
     resta (true = se la mossa nasconde il Pokémon, resta nascosto: Volo, Fossa…) */
  async function gioca(mossa, attEl, difEl, opzioni = {}) {
    const numero = NUMERO.get(typeof mossa === 'string' ? mossa : mossa && mossa.nome);
    const schermo = document.getElementById('battaglia-schermo');
    if (!numero || !schermo || !attEl || !difEl) return false;
    if (!(await Promise.race([prepara(), new Promise(ok => setTimeout(() => ok(false), ATTESA_MAX))]))) return false;

    let cv = null;
    const nascosti = [];
    try {
      if (!motore) motore = new WebAssembly.Instance(modulo, {}).exports;
      const rS = schermo.getBoundingClientRect(), k = rS.width / schermo.offsetWidth || 1;
      const misura = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left - rS.left) / k, y: (r.top - rS.top) / k, w: r.width / k, h: r.height / k }; };
      const campo = POSTI.map(id => document.getElementById(id));
      const att = campo.indexOf(attEl), dif = campo.indexOf(difEl);
      if (att < 0 || dif < 0) return false;

      campo.forEach((el, i) => {
        const inCampo = el && el.offsetParent && el.getAttribute('src') && el.naturalWidth;
        const ing = inCampo ? passaImmagine(i, el) : null;
        if (!ing) { motore.ms_posto(i, -1, 0, 64, 64, 64); campo[i] = null; return; }
        const r = misura(el), lato = Math.max(r.w, r.h) / S;
        motore.ms_posto(i, Math.round((r.x + r.w / 2) / S), Math.round((r.y + r.h / 2) / S), lato, ing.w * lato, ing.h * lato);
      });
      if (!campo[att] || !campo[dif]) return false;
      passaImmagine(4, campo[dif]);                       // Trasformazione: diventa il bersaglio
      const rd = misura(campo[att]);
      motore.ms_posto(4, 0, 0, Math.max(rd.w, rd.h) / S, 64, 64);
      await passaSfondo(schermo, misura);

      motore.ms_init(campo[2] || campo[3] ? 1 : 0, (Math.random() * 0xFFFF) | 0);
      campo.forEach((el, i) => { if (el && el.style.visibility === 'hidden') motore.ms_invisibile(i); });
      const METEO = { rain: 1, sandstorm: 8, sun: 32, hail: 128 };
      motore.ms_avvia(0, numero, att, dif, opzioni.turno || 0, opzioni.danno || 0, opzioni.potenza || 0, 255, METEO[opzioni.meteo] || 0, 0);

      cv = nuovoCanvas(L * N, A * N);
      cv.className = 'fx-smeraldo';
      cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;';
      const g = cv.getContext('2d');
      let tempo = 0, disegni = 0;
      const disegna = () => {
        const t0 = performance.now();
        motore.ms_disegna(N);
        g.putImageData(new ImageData(new Uint8ClampedArray(motore.memory.buffer, motore.ms_buf(5), L * N * A * N * 4), L * N, A * N), 0, 0);
        tempo += performance.now() - t0; disegni++;
      };
      disegna();
      schermo.appendChild(cv);
      // Da qui i Pokémon li disegna il motore: quelli veri si nascondono.
      campo.forEach(el => { if (el) { nascosti.push([el, el.style.visibility]); el.style.visibility = 'hidden'; } });

      // Effetti sonori chiesti dal motore in questo fotogramma (js/suoni.js).
      const conSuoni = typeof Suoni !== 'undefined';
      const suona = () => {
        const v = new Int16Array(motore.memory.buffer, motore.ms_suoni(), 65);
        for (let i = 0; i < v[0]; i++) {
          const cosa = v[1 + i * 2], lato = v[2 + i * 2];
          if (cosa === 0x2000) Suoni.zitto();
          else if (cosa < 0x1000) Suoni.numero(cosa, lato);
          else if (opzioni.versi) {   // Ruggito, Boato, Granvoce…: 1 = chi attacca, 2 = bersaglio
            const modo = (cosa - 0x1000) & 15, chi = opzioni.versi[((cosa - 0x1000) >> 4) - 1];
            Suoni.verso(chi, { ritmo: modo === 3 ? 1.35 : modo === 7 || modo === 8 ? 0.8 : modo >= 9 ? 1.15 : 1, lato: Math.max(-1, Math.min(1, lato / 64)) });
          }
        }
      };
      const ms = 1000 / 60 / Math.max(1, opzioni.velocita || 1);
      await new Promise((ok, errore) => {
        let prima = performance.now(), resto = 0, n = 0;
        const giro = (ora) => {
          try {
            resto = Math.min(resto + Math.max(0, ora - prima), 100); prima = ora;
            let fine = false, passi = 0;
            while (resto >= ms && !fine) { resto -= ms; passi++; fine = !motore.ms_passo() || ++n > MAX_FOTOGRAMMI; if (conSuoni) suona(); }
            if (passi) disegna();
            if (fine) ok(); else requestAnimationFrame(giro);
          } catch (e) { errore(e); }
        };
        requestAnimationFrame(giro);
      });
      if (disegni > 10 && tempo / disegni > 14 && N > 2) N--;   // troppo lento: dalla prossima mossa meno fine
      return true;
    } catch (e) {
      console.error('[MotoreSmeraldo] errore in', mossa && mossa.nome, e);
      motore = null;                                      // si riparte puliti alla prossima mossa
      return false;
    } finally {
      nascosti.forEach(([el, v]) => { el.style.visibility = el === attEl ? (opzioni.resta ? 'hidden' : '') : v; });
      if (cv) cv.remove();
    }
  }

  return { gioca, ha, prepara, numero: (n) => NUMERO.get(n), nomi: NOMI };
})();
