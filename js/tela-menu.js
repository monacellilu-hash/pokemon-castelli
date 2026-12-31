/* js/tela-menu.js — Base comune dei menu (stile unico per tutte le schermate).

   PERCHÉ ESISTE: i menu nativi disegnavano direttamente sul canvas di Phaser,
   che su un telefono ha 360 punti di larghezza ma viene ingrandito 3 volte dal
   browser: il testo usciva sgranato. In più le scritte di aiuto stavano in
   fondo allo schermo, cioè sotto il D-pad.

   Qui invece ogni scena crea un foglio trasparente sopra il canvas di Phaser,
   alla risoluzione VERA dello schermo, e disegna solo nella zona libera dai
   tasti. La scena Phaser continua a gestire tasti, dati e apertura/chiusura:
   cambia soltanto dove finisce il disegno.

   Uso, dentro create() di una scena:
     this._tela = new TelaMenu(this, (t) => this._disegna(t));
     this._tela.ridisegna();   // dopo ogni cambio di stato
   Il foglio si toglie da solo quando la scena si ferma. */

const TelaMenu = (function () {
  const COLORI = {
    fondo: '#17324a', testata: '#234e70', aiuto: '#0e2233', bordo: '#0e2233',
    giallo: '#ffcb05', carta: '#f4f1e4', cartaScura: '#e4dfca', cartaScelta: '#fff3b8',
    testo: '#2b2f3a', testoDebole: '#5b6270', chiaro: '#ffffff', chiaroDebole: '#c3d8e6',
    linea: '#d3ceb8', maschio: '#1870d8', femmina: '#d8302a', sale: '#1a8a48', scende: '#d6342c',
  };
  const FONT = "'Press Start 2P', monospace";

  class TelaMenu {
    constructor(scena, disegna) {
      this.scena = scena;
      this._disegna = disegna;
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'tela-menu';
      document.getElementById('mappa').appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');
      const ridisegna = () => this.ridisegna();
      scena.scale.on('resize', ridisegna);
      // Il carattere pixel arriva da internet: al primo avvio può mancare
      // ancora, quindi si ridisegna appena è pronto.
      if (document.fonts && document.fonts.load) document.fonts.load("10px 'Press Start 2P'").then(ridisegna, () => {});
      const chiudi = () => {
        scena.scale.off('resize', ridisegna);
        this.canvas.remove();
        this.chiusa = true;
      };
      scena.events.once('shutdown', chiudi);
      scena.events.once('destroy', chiudi);
    }

    // Zona libera dai tasti a schermo. In verticale: tutto quello che sta sopra
    // i tasti. In orizzontale: la colonna fra D-pad e A/B.
    _zonaLibera(W, H, base) {
      const rett = (id) => {
        const el = document.getElementById(id);
        const r = el && el.getBoundingClientRect();
        return r && r.width > 0 && r.height > 0 ? r : null;
      };
      const dpad = rett('dpad'), ss = rett('tasti-select-start'), a = rett('btn-interagisci'), b = rett('btn-b');
      if (H > W) {
        const cime = [dpad, ss, a, b].filter(Boolean).map(r => r.top - base.top);
        return { x: 0, y: 0, w: W, h: Math.max(200, Math.min(H, ...cime) - 6) };
      }
      const sx = dpad ? dpad.right - base.left + 8 : 0;
      const dx = Math.min(W, ...[a, b].filter(Boolean).map(r => r.left - base.left - 8));
      const fondo = ss && ss.right - base.left > sx && ss.left - base.left < dx ? ss.top - base.top - 4 : H;
      return { x: sx, y: 0, w: Math.max(200, dx - sx), h: Math.max(180, fondo) };
    }

    ridisegna() {
      if (this.chiusa) return;
      const base = document.getElementById('mappa').getBoundingClientRect();
      const W = base.width, H = base.height;
      if (!W || !H) return;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(W * dpr);
      this.canvas.height = Math.round(H * dpr);
      const zona = this._zonaLibera(W, H, base);
      // Misure di progetto: 360 di larghezza in verticale, 450x300 in orizzontale.
      this.verticale = zona.h > zona.w * 1.1;
      const s = this.verticale
        ? Math.min(zona.w / 360, zona.h / 470, 2)
        : Math.min(zona.w / 450, zona.h / 300, 2);
      this.w = Math.min(zona.w / s, this.verticale ? 460 : 640);
      this.h = this.verticale ? zona.h / s : Math.min(zona.h / s, 480);
      const offX = zona.x + (zona.w - this.w * s) / 2;
      const offY = this.verticale ? zona.y : zona.y + (zona.h - this.h * s) / 2;
      const c = this.ctx;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = COLORI.fondo;
      c.fillRect(0, 0, this.canvas.width, this.canvas.height);
      c.setTransform(dpr * s, 0, 0, dpr * s, Math.round(offX * dpr), Math.round(offY * dpr));
      c.imageSmoothingEnabled = false;
      this._disegna(this);
    }

    // ── Mattoncini di disegno ──
    rett(x, y, w, h, colore, raggio = 0, bordo = null, spess = 0) {
      const c = this.ctx;
      c.beginPath();
      if (raggio && c.roundRect) c.roundRect(x, y, w, h, raggio); else c.rect(x, y, w, h);
      if (colore) { c.fillStyle = colore; c.fill(); }
      if (bordo) { c.strokeStyle = bordo; c.lineWidth = spess; c.stroke(); }
    }

    // Testo su una riga. opz: dim, colore, allinea ('left'|'right'|'center'),
    // max (larghezza massima: il carattere si restringe finché ci sta), ombra.
    // y è il CENTRO della riga.
    testo(str, x, y, opz = {}) {
      const c = this.ctx;
      let dim = opz.dim || 10;
      str = String(str);
      c.font = `${dim}px ${FONT}`;
      if (opz.max) while (dim > 6 && c.measureText(str).width > opz.max) { dim -= 0.5; c.font = `${dim}px ${FONT}`; }
      c.textAlign = opz.allinea || 'left';
      c.textBaseline = 'middle';
      if (opz.ombra) { c.fillStyle = opz.ombra; c.fillText(str, x + 1, y + 1); }
      c.fillStyle = opz.colore || COLORI.testo;
      c.fillText(str, x, y);
      return c.measureText(str).width;
    }

    // Testo che va a capo. Ritorna la y dopo l'ultima riga. y = centro della prima riga.
    paragrafo(str, x, y, larg, opz = {}) {
      const c = this.ctx, dim = opz.dim || 8, passo = opz.passo || dim * 1.7;
      c.font = `${dim}px ${FONT}`;
      let riga = '';
      const righe = [];
      String(str).split(/\s+/).forEach(p => {
        const prova = riga ? `${riga} ${p}` : p;
        if (riga && c.measureText(prova).width > larg) { righe.push(riga); riga = p; } else riga = prova;
      });
      if (riga) righe.push(riga);
      const maxRighe = opz.maxAltezza ? Math.max(1, Math.floor(opz.maxAltezza / passo)) : righe.length;
      if (righe.length > maxRighe) { righe.length = maxRighe; righe[maxRighe - 1] = righe[maxRighe - 1].replace(/.{0,3}$/, '…'); }
      righe.forEach((r, i) => this.testo(r, x, y + i * passo, { ...opz, dim }));
      return y + righe.length * passo;
    }

    // Disegna un'immagine già caricata da Phaser (per chiave).
    immagine(chiave, x, y, w, h) {
      const src = this._sorgente(chiave);
      if (src) this.ctx.drawImage(src, Math.round(x), Math.round(y), w, h);
    }
    _sorgente(chiave) {
      if (!chiave || !this.scena.textures.exists(chiave)) return null;
      return this.scena.textures.get(chiave).getSourceImage();
    }

    // Pannello originale allungato SOLO nelle parti dritte: gli angoli (lato
    // "ang" nell'immagine) restano identici, mai deformati. k = ingrandimento.
    pannello(chiave, x, y, w, h, ang, k) {
      const src = this._sorgente(chiave);
      if (!src) { this.rett(x, y, w, h, COLORI.testata, 8); return; }
      const sw = src.width, sh = src.height, a = ang * k;
      const X = [[0, ang, x, a], [ang, sw - 2 * ang, x + a, w - 2 * a], [sw - ang, ang, x + w - a, a]];
      const Y = [[0, ang, y, a], [ang, sh - 2 * ang, y + a, h - 2 * a], [sh - ang, ang, y + h - a, a]];
      // +0.5 di sovrapposizione: evita le righine fra un pezzo e l'altro.
      X.forEach(([sx, sl, dx, dl], i) => Y.forEach(([sy, st, dy, dt], j) => {
        if (dl > 0 && dt > 0) this.ctx.drawImage(src, sx, sy, sl, st, dx, dy, dl + (i < 2 ? 0.5 : 0), dt + (j < 2 ? 0.5 : 0));
      }));
    }

    barra(x, y, w, h, frazione, colori) {
      this.rett(x, y, w, h, '#2b2f3a', h / 2);
      const iw = w - 4, ih = h - 4;
      this.rett(x + 2, y + 2, iw, ih, '#7b808c', ih / 2);
      const pieno = Math.max(0, Math.min(1, frazione)) * iw;
      if (pieno <= 0) return;
      const c = this.ctx;
      c.save();
      c.beginPath();
      if (c.roundRect) c.roundRect(x + 2, y + 2, iw, ih, ih / 2); else c.rect(x + 2, y + 2, iw, ih);
      c.clip();
      this.rett(x + 2, y + 2, Math.max(2, pieno), ih, colori[0]);
      this.rett(x + 2, y + 2 + ih / 2, Math.max(2, pieno), ih / 2, colori[1]);
      c.restore();
    }
    barraPS(x, y, w, h, pkm) {
      const f = pkm.hpMax > 0 ? pkm.hpAttuale / pkm.hpMax : 0;
      this.barra(x, y, w, h, f, f <= 0.25 ? ['#ff7a5c', '#d8382a'] : f <= 0.5 ? ['#ffd84a', '#e0a010'] : ['#5cf07a', '#28b04a']);
    }

    // Simbolo ♂/♀ (il carattere pixel non li ha: si usa quello di sistema).
    genere(g, x, y, dim, chiaro) {
      if (g !== 'M' && g !== 'F') return;
      const c = this.ctx;
      c.font = `bold ${dim}px Arial, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = g === 'M' ? (chiaro ? '#8fd0ff' : COLORI.maschio) : (chiaro ? '#ffb0a8' : COLORI.femmina);
      c.fillText(g === 'M' ? '♂' : '♀', x, y);
    }

    // Etichetta colorata (tipo, stato). Ritorna la larghezza.
    etichetta(str, x, y, w, h, colore, dim = 8) {
      this.rett(x, y, w, h, colore, 4);
      this.testo(str, x + w / 2, y + h / 2 + 0.5, { dim, colore: '#fff', allinea: 'center', max: w - 6, ombra: 'rgba(0,0,0,.45)' });
      return w;
    }
    tipo(t, x, y, w = 76, h = 18) {
      return this.etichetta((TIPO_NOMI[t] || t).toUpperCase(), x, y, w, h, TIPO_COLORI[t] || '#888', 8);
    }

    // Triangolino pieno: verso 'su'|'giu'|'sx'|'dx'.
    freccia(verso, x, y, r, colore) {
      const p = { su: [0, -1, 1, 1, -1, 1], giu: [0, 1, 1, -1, -1, -1], sx: [-1, 0, 1, -1, 1, 1], dx: [1, 0, -1, -1, -1, 1] }[verso];
      const c = this.ctx;
      c.beginPath();
      c.moveTo(x + p[0] * r, y + p[1] * r); c.lineTo(x + p[2] * r, y + p[3] * r); c.lineTo(x + p[4] * r, y + p[5] * r);
      c.closePath(); c.fillStyle = colore; c.fill();
    }

    // ── Cornice comune: testata in alto, riga di aiuto in basso ──
    // aiuti = [['A','Info'], ['◀▶','Pagina'], ...]. Ritorna lo spazio libero in mezzo.
    cornice(titolo, aDestra, aiuti) {
      const hT = this.verticale ? 38 : 28, hA = this.verticale ? 26 : 20;
      this.rett(0, 0, this.w, hT, COLORI.testata);
      this.rett(0, hT - 3, this.w, 3, COLORI.giallo);
      this.testo(titolo, 12, (hT - 3) / 2 + 1, { dim: 14, colore: COLORI.giallo, max: this.w - 80 });
      if (aDestra) this.testo(aDestra, this.w - 12, (hT - 3) / 2 + 1, { dim: 9, colore: COLORI.chiaroDebole, allinea: 'right' });
      const yA = this.h - hA;
      this.rett(0, yA, this.w, hA, COLORI.aiuto);
      this._aiuti(aiuti, yA + hA / 2);
      return { x: 8, y: hT + 8, w: this.w - 16, h: yA - hT - 16 };
    }
    _aiuti(aiuti, y) {
      const c = this.ctx, FRECCE = { '◀': 'sx', '▶': 'dx', '▲': 'su', '▼': 'giu' };
      let dim = 8, pezzi, tot;
      const gap = 14;
      do {
        c.font = `${dim}px ${FONT}`;
        pezzi = aiuti.map(([tasto, cosa]) => ({ tasto, cosa, wt: [...tasto].reduce((s, k) => s + (FRECCE[k] ? 10 : c.measureText(k).width), 0), wc: c.measureText(cosa).width }));
        tot = pezzi.reduce((s, p) => s + p.wt + 5 + p.wc, 0) + gap * (pezzi.length - 1);
        dim -= 0.5;
      } while (tot > this.w - 12 && dim >= 6);
      dim += 0.5;
      let x = (this.w - tot) / 2;
      pezzi.forEach(p => {
        let xt = x;
        [...p.tasto].forEach(k => {
          if (FRECCE[k]) { this.freccia(FRECCE[k], xt + 4, y, 3.5, COLORI.giallo); xt += 10; }
          else xt += this.testo(k, xt, y + 0.5, { dim, colore: COLORI.giallo });
        });
        this.testo(p.cosa, x + p.wt + 5, y + 0.5, { dim, colore: COLORI.chiaroDebole });
        x += p.wt + 5 + p.wc + gap;
      });
    }

    // Menu a comparsa: voci = [{testo, colore?}], cursore = voce scelta.
    // (cx, cy) = punto vicino a cui aprirlo, tenuto sempre dentro lo schermo.
    menu(voci, cursore, cx, cy) {
      const c = this.ctx, hv = 30;
      c.font = `10px ${FONT}`;
      const w = Math.min(this.w - 16, Math.max(120, ...voci.map(v => c.measureText(v.testo).width + 48)));
      const h = voci.length * hv + 12;
      const x = Math.max(8, Math.min(this.w - w - 8, cx - w / 2));
      const y = Math.max(8, Math.min(this.h - h - 34, cy - h / 2));
      this.rett(0, 0, this.w, this.h, 'rgba(8,16,26,.45)');
      this.rett(x, y, w, h, COLORI.carta, 8, COLORI.bordo, 3);
      voci.forEach((v, i) => {
        const yv = y + 6 + i * hv;
        if (i === cursore) {
          this.rett(x + 6, yv + 1, w - 12, hv - 2, COLORI.giallo, 5);
          this.freccia('dx', x + 18, yv + hv / 2, 4, COLORI.testo);
        }
        this.testo(v.testo, x + 32, yv + hv / 2 + 0.5, { dim: 10, colore: v.colore || COLORI.testo, max: w - 42 });
      });
    }
  }

  TelaMenu.COLORI = COLORI;
  return TelaMenu;
})();
