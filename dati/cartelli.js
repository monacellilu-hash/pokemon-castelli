/* dati/cartelli.js — Testi dei cartelli dalle mappe Tiled
   Ogni chiave = id dell'oggetto "cartello" nel layer "eventi" del .tmj
   testo: stringa mostrata al giocatore premendo A
*/

const DATI_CARTELLI = {

  // ── Enigmi delle palestre (1 gen 2027, vedi js/enigmi.js) ──
  'cartello vigna frascati': { testo: 'LA VIGNA DI DONNIE. Solo tre viti danno uva buona: una prende il sole, una sta all\'ombra, una ha i piedi nell\'acqua.' },
  'domanda palestra albano': { testo: 'Settimio Severo fondò qui i Castra Albana per una sola legione, la Partica. Qual era il suo numero? Scegli la porta.' },
  'targa legione IX': { testo: 'Porta della LEGIONE IX' },
  'targa legione X':  { testo: 'Porta della LEGIONE X' },
  'targa legione II': { testo: 'Porta della LEGIONE II' },
  'domanda 1 grottaferrata': { testo: 'PRIMA DOMANDA. Contro quale di questi tipi la mente è più forte?' },
  'domanda 2 grottaferrata': { testo: 'SECONDA DOMANDA. Su quale di questi tipi la mente non può nulla?' },
  'domanda 3 grottaferrata': { testo: 'TERZA DOMANDA. Quale di questi tipi fa paura alla mente?' },
  'targa lotta':      { testo: 'Piastra LOTTA' },
  'targa buio':       { testo: 'Piastra BUIO' },
  'targa acciaio':    { testo: 'Piastra ACCIAIO' },
  'targa fuoco':      { testo: 'Piastra FUOCO' },
  'targa acqua':      { testo: 'Piastra ACQUA' },
  'targa coleottero': { testo: 'Piastra COLEOTTERO' },
  'targa normale':    { testo: 'Piastra NORMALE' },


  'cartello percorso 1': {
    testo: 'Percorso 1',
  },

  // Statua CoTrAL in piazza a Colonna (città finale, post-Lega — sess. 14
  // set 2026, richiesta esplicita di Luca).
  'colonna_statua_cotral': {
    testo: 'Una statua enorme, eretta di recente dal Team CoTrAL nel cuore della piazza: una figura incappucciata con le braccia alzate verso il cielo. Sotto, un\'iscrizione: "Al Nostro Dio, che veglia sulla pioggia e sul raccolto". Non sembra proprio il logo di una cooperativa di trasporti.',
  },

};
