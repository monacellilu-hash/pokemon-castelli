/* js/animazioni-smeraldo.js — Animazioni delle mosse di Pokémon Smeraldo.

   Qui le mosse seguono lo script originale (pret/pokeemerald,
   data/battle_anim_scripts.s + src/battle_anim_*.c) istruzione per istruzione:
   stessi disegni, stessi numeri, stessi tempi (60 fotogrammi al secondo).

   Come funziona:
   - lo schermo di lotta è trattato come uno schermo GBA largo 240 (alto 180):
     tutte le misure degli script originali valgono così come sono;
   - ogni mossa è una funzione generatrice (function*) che fa da copione:
       yield 10      → aspetta 10 fotogrammi   ("delay 10")
       yield 'fine'  → aspetta che finiscano tutti gli effetti
                       ("waitforvisualfinish")
   - c.sprite({...}) crea una particella, c.compito(fn) un effetto continuo:
     la loro funzione gira a ogni fotogramma e ritorna true quando ha finito.

   Per aggiungere una mossa: scrivere il suo copione in MOSSE (in fondo). */

const AnimazioniSmeraldo = (function () {
  const L = 240, A = 180;            // schermo logico
  const S = 512 / L;                 // pixel di #battaglia-schermo per pixel GBA
  const NITIDEZZA = 4;               // risoluzione interna del canvas
  const CARTELLA = 'sprites/animazioni_mosse_rom/sm_';
  const MAX_FOTOGRAMMI = 900;        // rete di sicurezza: 15 secondi

  const NERO = [0, 0, 0], BIANCO = [255, 255, 255], ROSSO = [255, 0, 0];

  // Seno/coseno del GBA: un giro completo = 256.
  const sen = (a, r) => Math.sin(a * Math.PI / 128) * r;
  const cos = (a, r) => Math.cos(a * Math.PI / 128) * r;

  /* ── Immagini ── */
  const immagini = {};
  function carica(nome) {
    if (!immagini[nome]) {
      immagini[nome] = new Promise(ok => {
        const img = new Image();
        img.onload = () => ok(img);
        img.onerror = () => { delete immagini[nome]; ok(null); };
        img.src = CARTELLA + nome + '.png';
      });
    }
    return immagini[nome];
  }

  // Copia di un'immagine tutta di un colore (lampeggi della tavolozza).
  function tinta(img, colore) {
    const t = document.createElement('canvas');
    t.width = img.width; t.height = img.height;
    const g = t.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = `rgb(${colore})`;
    g.fillRect(0, 0, t.width, t.height);
    return t;
  }

  /* ── Scena: tutto quello che uno script può toccare ── */
  function creaScena(schermo, attEl, difEl, img) {
    const scalaSchermo = schermo.getBoundingClientRect().width / schermo.offsetWidth || 1;
    const rS = schermo.getBoundingClientRect();
    const piattaforme = [...schermo.querySelectorAll('.piattaforma')];
    const visibili = [...schermo.querySelectorAll('.sprite-zona img')].filter(el => el.offsetParent);

    // Un Pokémon in campo: x,y = centro; x2,y2 = spostamento del momento.
    const mon = (el) => {
      const r = el.getBoundingClientRect();
      return {
        el,
        x: (r.left + r.width / 2 - rS.left) / scalaSchermo / S,
        y: (r.top + r.height / 2 - rS.top) / scalaSchermo / S,
        w: r.width / scalaSchermo / S, h: r.height / scalaSchermo / S,
        k: (r.width / scalaSchermo) / (el.offsetWidth || 1) || 1,  // zoom della zona (doppia)
        base: el.style.transform || '', baseFiltro: el.style.filter || '',
        x2: 0, y2: 0, taglio: null, inverso: false, colore: NERO, mix: 0,
      };
    };
    const tutti = visibili.map(mon);
    const trova = (el) => tutti.find(m => m.el === el) || (() => { const m = mon(el); tutti.push(m); return m; })();
    const att = trova(attEl), dif = trova(difEl);

    const nuovoCanvas = (z, dove) => {
      const cv = document.createElement('canvas');
      cv.width = L * NITIDEZZA; cv.height = A * NITIDEZZA;
      cv.className = 'fx-smeraldo';
      cv.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:${z};`;
      dove === 'sotto' ? schermo.prepend(cv) : schermo.appendChild(cv);
      const g = cv.getContext('2d');
      g.setTransform(NITIDEZZA, 0, 0, NITIDEZZA, 0, 0);
      g.imageSmoothingEnabled = false;
      return { cv, g };
    };
    // "sotto" sta fra lo sfondo e i Pokémon, "sopra" fra i Pokémon e i pannelli.
    const sotto = nuovoCanvas(1, 'sotto'), sopra = nuovoCanvas(2, 'sopra');
    const negativo = document.createElement('div');   // inverte i colori dello sfondo
    negativo.className = 'fx-smeraldo';
    negativo.style.cssText = 'position:absolute;inset:0;background:#fff;mix-blend-mode:difference;z-index:1;display:none;pointer-events:none;';
    sotto.cv.after(negativo);
    const posSfondo = schermo.style.backgroundPosition;
    const ripSfondo = schermo.style.backgroundRepeat;

    const c = {
      att, dif, tutti, img,
      segno: attEl.id.indexOf('nemico') === 0 ? -1 : 1,   // 1 = attacca il giocatore
      cose: [],
      sfondo: { colore: NERO, mix: 0, inverso: false, x: 0, bg: null, bgX: 0, velo: 0 },

      // Particella. foto = [x, y, larghezza, altezza] nel foglio.
      sprite(o) {
        const s = Object.assign({ x: 0, y: 0, x2: 0, y2: 0, sx: 1, sy: 1, ang: 0, alfa: 1, visibile: true, t: 0 }, o);
        this.cose.push(s);
        return s;
      },
      compito(passo) { this.cose.push({ compito: true, passo, t: 0 }); },

      // Lampo del colpo (gBasicHitSplat): forma 0-3 = grandezza iniziale.
      colpo(dx, dy, forma, su = dif) {
        const z = [1, 0xD8 / 256, 0xB0 / 256, 0x80 / 256][forma];
        this.sprite({ img: img.impact, foto: [0, 0, 32, 32], x: su.x + dx * this.segno, y: su.y + dy, sx: z, sy: z, alfa: 0.8, passo: s => s.t > 9 });
      },
      // AnimTask_ShakeMon: avanti e indietro fra 0 e (dx,dy).
      scuoti(m, dx, dy, volte, ogni) {
        m.x2 = dx; m.y2 = dy;
        let n = volte, att_ = ogni;
        this.compito(() => {
          if (att_-- > 0) return false;
          m.x2 = m.x2 === 0 ? dx : 0; m.y2 = m.y2 === 0 ? dy : 0;
          att_ = ogni;
          if (--n === 0) { m.x2 = m.y2 = 0; return true; }
          return false;
        });
      },
      // AnimTask_ShakeMon2: come sopra, ma fra -d e +d.
      scuoti2(m, dx, dy, volte, ogni) {
        m.x2 = dx; m.y2 = dy;
        let n = volte, att_ = ogni;
        this.compito(() => {
          if (att_-- > 0) return false;
          m.x2 = m.x2 === dx ? -dx : dx; m.y2 = m.y2 === dy ? -dy : dy;
          att_ = ogni;
          if (--n === 0) { m.x2 = m.y2 = 0; return true; }
          return false;
        });
      },
      // Sfumatura dello sfondo a 2 livelli per volta (simple_palette_blend).
      sfuma(ritardo, da, a, colore) {
        const f = this.sfondo; let y = da, n = 0;
        this.compito(() => {
          if (n++ % (ritardo + 2) !== ritardo) return false;
          f.colore = colore; f.mix = y / 16; f.inverso = false;
          if (y === a) return true;
          y = a > y ? Math.min(a, y + 2) : Math.max(a, y - 2);
          return false;
        });
      },
      // Sfumatura di un livello per volta (AnimTask_BlendBattleAnimPal).
      // cosa = c.sfondo oppure un Pokémon.
      mescola(cosa, ritardo, da, a, colore) {
        let y = da, n = 0;
        this.compito(() => {
          if (n < ritardo) { n++; return false; }
          n = 0; cosa.colore = colore; cosa.mix = y / 16; cosa.inverso = false;
          if (y === a) return true;
          y += a > y ? 1 : -1;
          return false;
        });
      },
      // Sfondo speciale: dissolve al nero, cambia, torna (fadetobg/restorebg).
      cambiaSfondo(nome) {
        const f = this.sfondo; let t = 0;
        this.compito(() => {
          t++;
          if (t <= 17) f.velo = Math.min(16, t) / 16;
          if (t === 18) { f.bg = nome ? img[nome] : null; f.bgX = 0; }
          if (t > 18) f.velo = Math.max(0, 34 - t) / 16;
          return t >= 35;
        });
      },
      inverti() {
        this.sfondo.inverso = !this.sfondo.inverso;
        att.inverso = !att.inverso; dif.inverso = !dif.inverso;
      },

      disegna() {
        const f = this.sfondo, g = sotto.g;
        g.clearRect(0, 0, L, A);
        if (f.bg) {
          const z = A / 112, passo = 256 * z;
          for (let x = -(((f.bgX * z) % passo) + passo) % passo; x < L; x += passo) g.drawImage(f.bg, 0, 0, 256, 112, x, 0, passo, A);
        }
        const vela = (colore, alfa) => { if (alfa > 0) { g.globalAlpha = alfa; g.fillStyle = `rgb(${colore})`; g.fillRect(0, 0, L, A); g.globalAlpha = 1; } };
        vela(f.colore, f.mix); vela(NERO, f.velo);
        negativo.style.display = f.inverso ? 'block' : 'none';
        schermo.style.backgroundRepeat = f.x ? 'repeat-x' : ripSfondo;
        schermo.style.backgroundPosition = f.x ? `calc(50% + ${f.x * S}px) bottom` : posSfondo;
        const filtroBg = filtro(f.colore, f.mix) + filtro(NERO, f.velo) + (f.inverso ? ' invert(1)' : '');
        for (const p of piattaforme) {
          p.style.filter = filtroBg;
          p.style.opacity = f.bg ? '0' : '';
          p.style.transform = f.x ? `translateX(${f.x * S}px)` : '';
        }
        for (const m of tutti) {
          m.el.style.transform = (m.x2 || m.y2) ? `translate(${m.x2 * S / m.k}px, ${m.y2 * S / m.k}px) ${m.base}` : m.base;
          m.el.style.filter = (m.baseFiltro + filtro(m.colore, m.mix) + (m.inverso ? ' invert(1)' : '')).trim();
          // taglio = altezza sotto cui il Pokémon non si vede (è sottoterra)
          const fuori = m.taglio === null ? 0 : (m.y + m.y2 + m.h / 2 - m.taglio) / m.h * 100;
          m.el.style.clipPath = fuori > 0 ? `inset(0 0 ${Math.min(100, fuori)}% 0)` : '';
        }
        const q = sopra.g;
        q.clearRect(0, 0, L, A);
        for (const s of this.cose) {
          if (s.compito || !s.visibile || (!s.img && !s.disegna)) continue;
          if (s.disegna) { s.disegna(q); continue; }
          const [fx, fy, fw, fh] = s.foto;
          q.save();
          q.globalAlpha = s.alfa;
          q.translate(s.x + s.x2, s.y + s.y2);
          if (s.ang) q.rotate(-s.ang * Math.PI / 128);
          q.scale(s.sx * (s.specchioX ? -1 : 1), s.sy * (s.specchioY ? -1 : 1));
          q.drawImage(s.img, fx, fy, fw, fh, -fw / 2, -fh / 2, fw, fh);
          q.restore();
        }
      },
      chiudi() {
        sotto.cv.remove(); sopra.cv.remove(); negativo.remove();
        schermo.style.backgroundPosition = posSfondo;
        schermo.style.backgroundRepeat = ripSfondo;
        piattaforme.forEach(p => { p.style.filter = p.style.opacity = p.style.transform = ''; });
        tutti.forEach(m => { m.el.style.transform = m.base; m.el.style.filter = m.baseFiltro; m.el.style.clipPath = ''; });
      },
    };
    return c;
  }

  // Filtro CSS che mescola i colori di un elemento con un colore (grigi, bianco, nero).
  function filtro(colore, mix) {
    if (!mix) return '';
    const b = mix * colore[0] / 255, a = b < 1 ? (1 - mix) / (1 - b) : 0;
    return ` brightness(${a.toFixed(3)})` + (b ? ` invert(1) brightness(${(1 - b).toFixed(3)}) invert(1)` : '');
  }

  const mostra = (el) => { if (el) el.style.visibility = ''; };
  const nascondi = (el) => { if (el) el.style.visibility = 'hidden'; };

  /* ══════════════════════════════════════════════════════════
     PEZZI CONDIVISI DA PIÙ MOSSE
     ══════════════════════════════════════════════════════════ */

  // Una fila di denti che si chiude e si riapre (gSharpTeethSprite).
  // verso 0-7 = rotazione a scatti di 45 gradi.
  function denti(c, x, y, verso, vx, vy, meta) {
    c.sprite({
      img: c.img.sharp_teeth, foto: [0, 0, 64, 64], x: c.dif.x + x, y: c.dif.y + y, ang: verso * 32, alfa: 0.9,
      passo(s) {
        const n = s.t <= meta ? s.t : 2 * meta - s.t;
        s.x2 = vx * n; s.y2 = vy * n;
        return s.t >= 2 * meta;
      },
    });
  }

  // Un pezzo di fulmine (gLightningSprite): 5 fotogrammi, dal bianco al rosso.
  function saetta(c, x, y) {
    c.sprite({
      img: c.img.lightning, foto: [0, 0, 32, 32], x: c.dif.x + x * c.segno, y: c.dif.y + y,
      passo(s) {
        const n = [5, 10, 18, 23, 28].findIndex(f => s.t <= f);
        if (n < 0) return true;
        s.foto = [0, n * 32, 32, 32];
        return false;
      },
    });
  }

  // Un fulmine che scende a pezzi (AnimTask_ElectricBolt): sottile o largo.
  function scarica(c, x, y, largo) {
    const x0 = c.dif.x + x, y0 = c.dif.y + y;
    let t = 0;
    c.compito(() => {
      const n = t / 2;
      if (t % 2 === 0 && n < 5) {
        const pezzo = n === 4 ? 0 : n;
        // Il disegno parte dall'angolo del quadratino 8x8 (x-4, y-4), come nell'originale.
        c.sprite(largo
          ? { img: c.img.spark_1, foto: [0, pezzo * 16, 16, 16], x: x0 + 4, y: y0 + 16 * (n + 1) + 4, passo: s => s.t >= 15 }
          : { img: c.img.spark_0, foto: [0, pezzo * 8, 8, 16], x: x0, y: y0 + 16 * (n + 1) + 4, passo: s => s.t >= 15 });
      }
      return ++t > 10;
    });
  }

  // Due sfere del raggio per volta (HyperBeamOrbs).
  function* sfereRaggio(c, volte) {
    for (let i = 0; i < volte; i++) {
      for (let k = 0; k < 2; k++) {
        const x0 = c.att.x + 20 * c.segno, y0 = c.att.y;
        const dur = Math.max(6, Math.floor(Math.abs(c.dif.x - x0) * 16 / (64 + Math.floor(Math.random() * 32))));
        const n = Math.floor(Math.random() * 8), fase = Math.floor(Math.random() * 256);
        c.sprite({
          img: c.img.orbs, foto: [n % 2 * 8, Math.floor(n / 2) * 8, 8, 8], x: x0, y: y0,
          passo(s) {
            const p = s.t / dur;
            s.x2 = (c.dif.x - x0) * p; s.y2 = (c.dif.y - y0) * p + cos((fase + 24 * s.t) & 255, 12);
            s.img = c.sfereRosse ? c.img.orbs_rosse : c.img.orbs;
            return s.t > dur;
          },
        });
      }
      yield 1;
    }
  }

  // Altezza del terreno sotto chi scava (mai oltre il bordo dello schermo).
  const suolo = (m) => Math.min(m.y + 32, A - 10);

  function monticelli(c, durata) {
    for (const n of [0, 1]) {
      c.sprite({ img: c.img.dirt_mound, foto: [0, n * 16, 32, 16], x: c.att.x - 16 + n * 32, y: suolo(c.att), passo: s => s.t > durata });
    }
  }

  // Zolla di terra che vola ad arco (gDirtPlumeSprite).
  function zolla(c, lato, dx, dy, alto, durata) {
    const v = lato ? -1 : 1;
    c.sprite({
      img: c.img.mud_sand_0, foto: [0, 0, 8, 8], x: c.att.x + 24 * v, y: suolo(c.att) - 2,
      passo(s) {
        const p = s.t / durata;
        s.x2 = dx * v * p; s.y2 = dy * p + sen(128 * p, alto);
        return s.t > durata;
      },
    });
  }

  /* ══════════════════════════════════════════════════════════
     I COPIONI (nome PokéAPI della mossa)
     immagini = fogli da caricare; script = colpo;
     carica   = primo turno delle mosse in due turni.
     ══════════════════════════════════════════════════════════ */
  const MOSSE = {
    'earthquake': {
      immagini: [],
      *script(c) {
        // Terreno e Pokémon tremano in versi opposti, poi il tremito si spegne.
        const trema = (applica, finito) => {
          let fase = 0, n = 0, forza = 13, attesa = 0;
          c.compito(() => {
            if (++attesa < 2) return false;
            attesa = 0;
            applica(n % 2 === 0 ? 1 : -1, forza);
            if (++n === (fase ? 4 : 50)) { n = 0; forza--; fase = 1; }
            if (forza === 0) { finito(); return true; }
            return false;
          });
        };
        trema((v, f) => { c.sfondo.x = -v * f; }, () => { c.sfondo.x = 0; });
        trema((v, f) => { const x = v > 0 ? Math.ceil(f / 2) : -Math.floor(f / 2); c.tutti.forEach(m => { m.x2 = x; }); },
          () => c.tutti.forEach(m => { m.x2 = 0; }));
        const lampo = () => {
          const f = c.sfondo; let t = 0;
          f.colore = NERO; f.mix = 14 / 16;
          c.compito(() => {
            t++;
            if (t === 4) f.colore = BIANCO;
            if (t === 8) f.mix = 0;
            return t >= 8;
          });
        };
        yield 10; lampo();
        yield 16; lampo();
        yield 'fine';
      },
    },

    'bite': {
      immagini: ['sharp_teeth', 'impact'],
      *script(c) {
        denti(c, 0, -32, 0, 0, 3.2, 10);
        denti(c, 0, 32, 4, 0, -3.2, 10);
        yield 10;
        c.colpo(0, 0, 2);
        c.scuoti(c.dif, 0, 4, 7, 1);
        yield 'fine';
      },
    },

    'crunch': {
      immagini: ['sharp_teeth', 'impact', 'bg_dark'],
      *script(c) {
        c.cambiaSfondo('bg_dark');
        yield 'fine';
        denti(c, -32, -32, 1, 3.2, 3.2, 10);
        denti(c, 32, 32, 5, -3.2, -3.2, 10);
        yield 10;
        c.colpo(-8, 0, 1);
        c.scuoti(c.dif, 0, 7, 5, 2);
        yield 'fine';
        denti(c, 32, -32, 7, -3.2, 3.2, 10);
        denti(c, -32, 32, 3, 3.2, -3.2, 10);
        yield 10;
        c.colpo(8, 0, 1);
        c.scuoti(c.dif, 0, 8, 4, 2);
        yield 'fine';
        c.cambiaSfondo(null);
        yield 'fine';
      },
    },

    'dig': {
      immagini: ['mud_sand_0', 'dirt_mound', 'impact'],
      // Turno 1: scava e sparisce sottoterra.
      *carica(c) {
        const m = c.att;
        monticelli(c, 180);
        yield 1;
        m.taglio = suolo(m);
        let a = 0, n = 0, giu = 0;
        c.compito(() => {
          a = (a + 6) & 127;
          if (++n > 2) { n = 0; giu++; }
          m.y2 = giu + Math.floor(sen(a, 16));
          if (m.y2 > 63) { nascondi(m.el); return true; }
          return false;
        });
        yield 6;
        for (let i = 0; i < 5; i++) {
          zolla(c, 0, 12, 4, -16, 18); zolla(c, 0, 16, 4, -10, 18);
          zolla(c, 1, 14, 4, -18, 18); zolla(c, 1, 12, 4, -16, 18);
          yield 32;
        }
        yield 'fine';
        nascondi(m.el); m.y2 = 0; m.taglio = null;
      },
      // Turno 2: riemerge e colpisce.
      *script(c) {
        const m = c.att;
        nascondi(m.el);
        monticelli(c, 48);
        yield 3;
        m.taglio = suolo(m); m.y2 = 96;
        mostra(m.el);
        c.compito(() => { m.y2 -= 8; return m.y2 <= 0; });
        yield 16;
        c.colpo(-8, 0, 2);
        c.scuoti(c.dif, 5, 0, 6, 1);
        yield 'fine';
        m.y2 = 0; m.taglio = null;
      },
    },

    'fly': {
      immagini: ['round_shadow', 'impact'],
      // Turno 1: si chiude in una sfera e schizza in cielo.
      *carica(c) {
        nascondi(c.att.el);
        let v = 0;
        c.sprite({
          img: c.img.round_shadow, foto: [0, 0, 64, 64], x: c.att.x, y: c.att.y, sx: 16 / 256, sy: 1,
          passo(s) {
            const t = s.t;
            if (t <= 6) s.sx = (16 + 40 * t) / 256;
            else if (t <= 11) s.sy = (256 - 32 * (t - 6)) / 256;
            else if (t <= 21) { s.sx = (256 - 16 * (t - 11)) / 256; s.sy = (96 + 32 * (t - 11)) / 256; }
            if (t > 13) { v += 336; s.y2 -= v >> 8; }
            return s.y + s.y2 < -32;
          },
        });
        yield 'fine';
      },
      // Turno 2: piomba dall'alto, colpisce e torna al suo posto.
      *script(c) {
        nascondi(c.att.el);
        const x0 = c.segno > 0 ? -32 : L + 32, y0 = -32;
        c.sprite({
          img: c.img.round_shadow, foto: [0, 0, 64, 64], x: x0, y: y0, ang: c.segno > 0 ? 50 : -40,
          passo(s) {
            s.x2 = (c.dif.x - x0) * s.t / 20; s.y2 = (c.dif.y - y0) * s.t / 20;
            const x = s.x + s.x2;
            if (x < -32 || x > L + 32 || s.y + s.y2 > A + 32) { mostra(c.att.el); return true; }
            return false;
          },
        });
        yield 20;
        c.colpo(0, 0, 0);
        c.scuoti(c.dif, 6, 0, 8, 1);
        yield 'fine';
        mostra(c.att.el);
      },
    },

    'surf': {
      immagini: ['surf_player', 'surf_opponent'],
      *script(c) {
        const mio = c.segno > 0, foglio = mio ? c.img.surf_player : c.img.surf_opponent;
        const z = A / 112;                       // lo schermo di lotta è più alto: l'onda sale in proporzione
        const banda = mio ? [48 * z, A] : [0, 0];
        let forza = 0, scatti = 0, coppia = 1;
        c.sprite({
          passo(s) {
            if (mio) banda[0] = Math.max(0, banda[0] - z); else banda[1] = Math.min(A, banda[1] + z);
            if (++coppia > 1) {
              coppia = 0; scatti++;
              if (scatti <= 13) forza++;
              if (scatti > 54) forza--;
            }
            return scatti > 13 && forza <= 0;
          },
          disegna(g) {
            const t = this.t, ciclo = Math.floor(t / 4) % 7;     // la schiuma scorre cambiando tavolozza
            const bx = mio ? -2 * t : -224 + 2 * t, by = mio ? Math.min(70, -48 * z + z * t) : 256 - z * t;
            g.save();
            g.beginPath(); g.rect(0, banda[0], L, banda[1] - banda[0]); g.clip();
            g.globalAlpha = Math.max(0, forza) / 16;
            for (let x = -(((bx % 512) + 512) % 512); x < L; x += 512) {
              for (let y = mio ? -by : -(((by % 256) + 256) % 256); y < A; y += 256) g.drawImage(foglio, 0, ciclo * 256, 512, 256, Math.round(x), Math.round(y), 512, 256);
            }
            g.restore();
          },
        });
        yield 'fine';
      },
    },

    'thunder': {
      immagini: ['lightning', 'bg_thunder'],
      *script(c) {
        const f = c.sfondo;
        c.cambiaSfondo('bg_thunder');
        yield 18;
        let scorre = true;
        yield 'fine';
        c.compito(() => { f.bgX--; return !scorre; });
        c.sfuma(2, 0, 16, NERO);
        yield 16; c.inverti();
        yield 1; saetta(c, 16, -36);
        yield 1; saetta(c, 16, -20);
        yield 1; saetta(c, 16, 12);
        yield 20; saetta(c, -16, -32);
        yield 1; saetta(c, -16, -16);
        yield 1; saetta(c, -16, 16);
        yield 5; c.inverti();
        yield 1; saetta(c, 24, -32);
        yield 1; saetta(c, 24, -16);
        yield 1; saetta(c, 24, 16);
        yield 30; c.inverti();
        yield 5; c.inverti();
        yield 1; saetta(c, 0, -32);
        yield 1; saetta(c, 0, -16);
        yield 1; saetta(c, 0, 16);
        yield 10; c.inverti();
        yield 1;
        const verso = [-1, -1, 0, 1, 1, 0, 0, -1, -1, 1];
        let n = 0;
        c.compito(() => {
          n++;
          c.dif.y2 = Math.abs(3 * verso[n % 10]);
          if (n < 30) return false;
          c.dif.y2 = 0; return true;
        });
        yield 2; c.inverti();
        yield 1; c.sfuma(2, 16, 0, NERO);
        yield 36;
        scorre = false;
        yield 'fine';
        c.cambiaSfondo(null);
        yield 'fine';
      },
    },

    'thunderbolt': {
      immagini: ['spark_0', 'spark_1', 'spark_2', 'shock_3'],
      *script(c) {
        const f = c.sfondo, d = c.dif;
        c.mescola(f, 0, 0, 6, NERO);
        yield 'fine'; yield 10;
        scarica(c, 24, -52, false); yield 7;
        scarica(c, -24, -52, false); yield 7;
        scarica(c, 0, -60, true); yield 9;
        c.mescola(d, 0, 0, 13, NERO); yield 'fine';
        c.mescola(d, 0, 13, 0, NERO); yield 'fine';
        yield 20;
        // Sfera elettrica pulsante sul bersaglio, con le scintille che le girano attorno.
        c.sprite({
          img: c.img.shock_3, foto: [0, 0, 32, 32], x: d.x, y: d.y,
          passo(s) {
            s.foto = [0, Math.floor(s.t / 6) % 3 * 32, 32, 32];
            const p = s.t % 20;
            s.sx = s.sy = (232 - 8 * (p <= 10 ? p : 20 - p)) / 256;
            s.visibile = Math.floor(s.t / 4) % 2 === 0;
            return s.t > 45;
          },
        });
        for (const [raggio, angolo, pezzo] of [[32, 0, 0], [32, 64, 1], [32, 128, 0], [32, 192, 2], [16, 32, 0], [16, 96, 1], [16, 160, 0], [16, 224, 2]]) {
          let a = angolo;
          c.sprite({
            img: c.img.spark_2, foto: [0, pezzo * 16, 16, 16], x: d.x, y: d.y,
            passo(s) {
              s.x2 = sen(a, raggio); s.y2 = cos(a, raggio);
              a = (a + 40) & 255; s.ang = (s.ang + 20) & 255;
              if (a % 3 === 0) s.visibile = !s.visibile;
              return s.t > 45;
            },
          });
        }
        for (const v of [2, 6, 2, 6]) { c.mescola(f, 0, v, v, NERO); yield 6; }
        yield 'fine'; yield 20;
        for (const [x, y, pezzo] of [[5, 0, 0], [-5, 10, 1], [15, 20, 2], [-15, -10, 0], [25, 0, 1], [-8, 8, 2], [2, -8, 0], [-20, 15, 1]]) {
          c.sprite({ img: c.img.spark_2, foto: [0, pezzo * 16, 16, 16], x: d.x + x * c.segno, y: d.y + y, specchioX: pezzo === 1, specchioY: pezzo === 2, passo: s => s.t > 6 });
          yield 2;
        }
        yield 'fine'; yield 20;
        c.mescola(f, 0, 6, 0, NERO);
        yield 'fine';
      },
    },

    'hyper-beam': {
      immagini: ['orbs'],
      *script(c) {
        c.img.orbs_rosse = c.img.orbs_rosse || tinta(c.img.orbs, ROSSO);
        c.sfuma(4, 0, 16, NERO);
        yield 'fine'; yield 10;
        c.scuoti2(c.att, 1, 0, 4, 1);
        yield 'fine'; yield 30;
        c.scuoti(c.att, 0, 4, 50, 1);
        c.sfereRosse = true;
        let t = 0;
        c.compito(() => { if (++t % 2 === 0) c.sfereRosse = !c.sfereRosse; if (t < 26) return false; c.sfereRosse = false; return true; });
        yield* sfereRaggio(c, 5);
        c.scuoti2(c.dif, 4, 0, 50, 1);
        c.mescola(c.dif, 2, 0, 11, [205, 205, 205]);
        yield* sfereRaggio(c, 21);
        c.mescola(c.dif, 2, 11, 0, [205, 205, 205]);
        yield 'fine';
        c.sfuma(4, 16, 0, NERO);
        yield 'fine';
      },
    },

    'quick-attack': {
      immagini: ['impact'],
      *script(c) {
        const m = c.att;
        // Scatto a ellisse verso l'avversario, con la scia di copie dietro.
        let a = 0;
        c.compito(() => {
          m.x2 = sen(a, 24 * c.segno); m.y2 = 6 - cos(a, 6);
          a += 32;
          if (a < 256) return false;
          if (a === 256) return false;
          m.x2 = m.y2 = 0; return true;
        });
        for (let i = 0; i < 3; i++) {
          let x = 0, y = 0, attesa = i * 5;
          c.compito(() => {
            if (attesa-- > 0) return false;
            x = m.x + m.x2; y = m.y + m.y2;
            c.sprite({
              passo: s => s.t > 8,
              disegna(g) {
                const nw = m.el.naturalWidth, nh = m.el.naturalHeight;
                if (!nw) return;
                const z = Math.min(m.w / nw, m.h / nh);
                g.globalAlpha = 0.6;
                g.drawImage(m.el, x - nw * z / 2, y - nh * z / 2, nw * z, nh * z);
                g.globalAlpha = 1;
              },
            });
            return true;
          });
        }
        yield 4;
        c.scuoti(c.dif, 5, 0, 6, 1);
        c.colpo(0, 0, 1);
        yield 'fine';
      },
    },
  };

  /* ── Riproduzione ── */
  const nomeDi = (mossa) => (typeof mossa === 'string' ? mossa : (mossa && mossa.nome) || '');
  function ha(mossa, fase) {
    const m = MOSSE[nomeDi(mossa)];
    return !!m && (fase !== 'carica' || !!m.carica);
  }

  // opzioni: { fase: 'carica' (turno 1 di Volo/Fossa), velocita: 1, 2, 3… }
  async function gioca(mossa, attEl, difEl, opzioni = {}) {
    const def = MOSSE[nomeDi(mossa)], schermo = document.getElementById('battaglia-schermo');
    if (!def || !attEl || !difEl || !schermo) return;
    const img = {};
    await Promise.all(def.immagini.map(async n => { img[n] = await carica(n); }));
    if (def.immagini.some(n => !img[n])) { mostra(opzioni.fase === 'carica' ? null : attEl); return; }   // file mancante: niente effetto
    const c = creaScena(schermo, attEl, difEl, img);
    try {
      const copione = (opzioni.fase === 'carica' ? def.carica : def.script)(c);
      let attesa = 0, aspettaFine = false, finito = false, n = 0;
      const fotogramma = () => {
        while (!finito && attesa <= 0 && !(aspettaFine && c.cose.length)) {
          aspettaFine = false;
          const r = copione.next();
          if (r.done) finito = true;
          else if (r.value === 'fine') aspettaFine = true;
          else attesa = r.value + 1;   // sul GBA "delay N" fa ripartire lo script dopo N+1 fotogrammi
        }
        if (attesa > 0) attesa--;
        for (const s of c.cose.slice()) {
          s.t++;
          if (s.passo.call(s, s)) s.finita = true;
        }
        c.cose = c.cose.filter(s => !s.finita);
        return finito && !c.cose.length;
      };
      const ms = 1000 / 60 / Math.max(1, opzioni.velocita || 1);
      await new Promise((ok, errore) => {
        let prima = performance.now(), resto = 0;
        const giro = (ora) => {
          try {
            // Se il gioco era in pausa (scheda nascosta) non si recupera tutto di colpo.
            resto = Math.min(resto + Math.max(0, ora - prima), 100); prima = ora;
            let fine = false;
            while (resto >= ms && !fine) { resto -= ms; fine = fotogramma() || ++n > MAX_FOTOGRAMMI; }
            c.disegna();
            if (fine) ok(); else requestAnimationFrame(giro);
          } catch (e) { errore(e); }
        };
        requestAnimationFrame(giro);
      });
    } finally {
      c.chiudi();
      if (opzioni.fase !== 'carica') mostra(attEl);   // dopo il colpo l'attaccante si vede sempre
    }
  }

  return { gioca, ha, mostra, nascondi, mosse: Object.keys(MOSSE) };
})();
