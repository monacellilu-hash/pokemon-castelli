/* dati/cartina.js — i posti della Mappa dei Castelli (1 gen 2027).
   La cartina è sprites/ui/cartina_castelli.png, 240x200: 30x25 caselle da 8.
   La disegna strumenti/cartina/disegna_cartina.py leggendo QUESTO file: se sposti
   un posto o una strada qui, rilancia lo script.
   x, y = dove si ferma il cursore · strada = le caselle che attraversa ·
   mappe = le mappe del gioco che stanno lì (primo posto che combacia). */
const CARTINA = { w: 240, h: 200, casella: 8, posti: [
  // ── Posti speciali: prima delle città, perché le loro mappe contengono a volte il nome di una città ──
  { id: 'lega', nome: 'Lega Pokémon', tipo: 'speciale', x: 17, y: 1.5, mappe: /^lega_/, testo: 'Quattro stanze, quattro Superquattro. Poi il Campione.' },
  { id: 'via_vittoria', nome: 'Via Vittoria', tipo: 'grotta', x: 12, y: 1.5, mappe: /^via_vittoria/, testo: 'L\'ultima prova prima della Lega. Entra solo chi ha otto medaglie.' },
  { id: 'monte_po', nome: 'Percorso Monte Po', tipo: 'percorso', x: 13, y: 4, strada: [[13, 6], [13, 3], [12, 3], [12, 2]], mappe: /^percorso_montepo/, testo: 'Sale da Monte Porzio verso la Via Vittoria. Lassù tuona spesso.' },
  { id: 'osservatorio', nome: 'Osservatorio', tipo: 'speciale', x: 16, y: 5, mappe: /^osservatorio|^jirachi/, testo: 'La cupola di Monte Porzio. Di notte è il posto più vicino alle stelle.' },
  { id: 'bosco', nome: 'Bosco del Signor Tuscolo', tipo: 'bosco', x: 10, y: 7, mappe: /^bosco_signor/, testo: 'Un bosco fitto accanto a Monte Porzio. Si entra per un solo sentiero.' },
  { id: 'tunnel', nome: 'Tunnel Roccioso', tipo: 'grotta', x: 17, y: 8, strada: [[14, 8], [20, 8], [20, 9]], mappe: /^tunnel_roccioso/, testo: 'Passa sotto i monti, da Monte Porzio a Via dei Laghi.' },
  { id: 'monte_cavo', nome: 'Monte Cavo', tipo: 'grotta', x: 9, y: 3, mappe: /^monte_cavo|^treno_lugia/, testo: 'La cima più fredda dei Castelli. Si sale con la funivia di Rocca di Papa.' },
  { id: 'vulcano', nome: 'Grotta del Vulcano', tipo: 'grotta', x: 5, y: 3, mappe: /^grotta_vulcano/, testo: 'Il vecchio Vulcano Laziale. Dicono che sia spento.' },
  { id: 'tuscolo', nome: 'Tuscolo', tipo: 'speciale', x: 3, y: 9, mappe: /^tuscolo|^boschetto|^antro_reg/, testo: 'La città antica sopra Frascati: boschi, rovine, un murales e iscrizioni in latino.' },
  { id: 'lago_albano', nome: 'Lago di Albano', tipo: 'lago', x: 14, y: 16, mappe: /^lago_albano|^interno_lago|^antro_kyogre|^casa_sul_lago/, testo: 'Un cratere pieno d\'acqua. Nessuno sa davvero quanto è profondo.' },
  { id: 'lago_nemi', nome: 'Lago di Nemi', tipo: 'lago', x: 24, y: 15, mappe: /^lago_nemi|^museo_navi|^nemi_daycare/, testo: 'Lo Specchio di Diana. Sulla riva c\'è il Museo delle Navi.' },
  { id: 'nemi_paese', nome: 'Nemi', tipo: 'citta', x: 25, y: 11, volo: 'Nemi', mappe: /^nemi_(?!daycare)|_nemi$/, testo: 'Il paese delle fragoline, affacciato sul suo lago.' },
  { id: 'safari', nome: 'Zona Safari', tipo: 'bosco', x: 24, y: 18, mappe: /safarizone/, testo: 'Prati e stagni sopra Albano. Si entra col biglietto.' },

  // ── Strade ──
  { id: 'percorso_1', nome: 'Percorso Tuscolana', tipo: 'percorso', x: 3, y: 18, strada: [[4, 21], [4, 19], [3, 19], [3, 15]], mappe: /^percorso_(tuscolana|1b)/, testo: 'La Via Tuscolana, dagli acquedotti di Roma alle vigne di Frascati.' },
  { id: 'percorso_2', nome: 'Percorso 2', tipo: 'percorso', x: 6, y: 13, strada: [[4, 14], [6, 14], [6, 12], [7, 12]], mappe: /^percorso_2/, testo: 'Da Frascati a Grottaferrata, tra orti e casolari.' },
  { id: 'percorso_3', nome: 'Percorso 3', tipo: 'percorso', x: 10, y: 12, strada: [[8, 12], [12, 12]], mappe: /^percorso_3/, testo: 'Da Grottaferrata a Marino.' },
  { id: 'percorso_4', nome: 'Percorso 4', tipo: 'percorso', x: 15, y: 12, strada: [[14, 12], [17, 12]], mappe: /^percorso_4/, testo: 'Da Marino a Castel Gandolfo, sul bordo del cratere.' },
  { id: 'percorso_5', nome: 'Percorso 5', tipo: 'percorso', x: 13, y: 9, strada: [[13, 11], [13, 8]], mappe: /^percorso_5/, testo: 'Sale da Marino a Monte Porzio Catone.' },
  { id: 'percorso_7b', nome: 'Percorso 7b', tipo: 'percorso', x: 17, y: 20, strada: [[14, 19], [14, 20], [20, 20]], mappe: /^percorso_7b/, testo: 'Dal Lago di Albano al Percorso 7.' },
  { id: 'percorso_7', nome: 'Percorso 7', tipo: 'percorso', x: 21, y: 20, strada: [[20, 19], [20, 20], [23, 20]], mappe: /^percorso_7/, testo: 'Scende da Via dei Laghi fino ad Albano.' },
  { id: 'percorso_8', nome: 'Percorso 8', tipo: 'percorso', x: 27, y: 20, strada: [[25, 20], [28, 20]], mappe: /^percorso_8|^grotta_ohoh/, testo: 'Da Albano verso Ariccia, sotto il Ponte.' },
  { id: 'percorso_9', nome: 'Percorso 9', tipo: 'percorso', x: 28, y: 14, strada: [[28, 19], [28, 9]], mappe: /^percorso_9|^powerplant|^saffroncity|^lavaridgetown|^lugia/, testo: 'La strada lunga per Ariccia, con la stazione e la vecchia centrale.' },
  { id: 'percorso_10', nome: 'Percorso 10', tipo: 'percorso', x: 25, y: 7, strada: [[27, 7], [24, 7]], mappe: /^percorso_10/, testo: 'Da Ariccia a Genzano.' },
  { id: 'percorso_12', nome: 'Percorso 12', tipo: 'percorso', x: 21, y: 9, strada: [[22, 7], [22, 9], [20, 9]], mappe: /^percorso_12/, testo: 'Riporta da Genzano a Via dei Laghi.' },
  { id: 'percorso_11', nome: 'Percorso 11', tipo: 'percorso', x: 8, y: 9, strada: [[8, 11], [8, 7]], mappe: /^percorso_11|cotral$/, testo: 'Il sentiero nel bosco tra Grottaferrata e Rocca di Papa.' },
  { id: 'via_laghi', nome: 'Via dei Laghi', tipo: 'percorso', x: 20, y: 14, strada: [[18, 12], [20, 12], [20, 9], [20, 19]], mappe: /^via_dei_laghi|^ristorante_laghi|^deoxys_lostcave/, testo: 'La strada panoramica tra i due laghi. A metà c\'è il ristorante.' },

  // ── Città ── (palestra = id in PALESTRE · volo = nome in VOLO_TILED)
  { id: 'borgata', nome: 'Borgata Tuscolana', tipo: 'citta', x: 4, y: 22, volo: 'Borgata Tuscolana', mappe: /borgata|^lab_professore|^casamia|^casarivale|^pokecenter$/, testo: 'Casa tua. Il Prof. Castagno ha il laboratorio qui.' },
  { id: 'frascati', nome: 'Frascati', tipo: 'citta', x: 3, y: 14, palestra: 'frascati', volo: 'Frascati', mappe: /frascati|^villa_(?!papa)|^rayquaza/, testo: 'Vigne, ville e la fontana di San Rocco.' },
  { id: 'grottaferrata', nome: 'Grottaferrata', tipo: 'citta', x: 8, y: 12, palestra: 'grottaferrata', volo: 'Grottaferrata', mappe: /grottaferrata|^abbazia|^deoxys|^interno_palestra_moro/, testo: 'Il paese dell\'Abbazia di San Nilo.' },
  { id: 'marino', nome: 'Marino', tipo: 'citta', x: 13, y: 12, palestra: 'marino', volo: 'Marino', mappe: /marino/, testo: 'La città della Sagra dell\'Uva, con la Fontana dei Mori.' },
  { id: 'castel_gandolfo', nome: 'Castel Gandolfo', tipo: 'citta', x: 17, y: 12, volo: 'Castel Gandolfo', mappe: /castel_gandolfo|^villa_papa/, testo: 'La Villa del Papa e la terrazza più bella sul lago.' },
  { id: 'monteporzio', nome: 'Monte Porzio Catone', tipo: 'citta', x: 13, y: 7, palestra: 'monte-porzio', volo: 'Monte Porzio Catone', mappe: /monteporzio/, testo: 'Il paese degli astronomi, in cima alla collina.' },
  { id: 'rocca', nome: 'Rocca di Papa', tipo: 'citta', x: 8, y: 6, palestra: 'rocca-di-papa', volo: 'Rocca di Papa', mappe: /rocca_di_papa|^interno_palestra_rocco/, testo: 'Il paese più alto dei Castelli. Da qui parte la funivia.' },
  { id: 'albano', nome: 'Albano Laziale', tipo: 'citta', x: 24, y: 20, palestra: 'albano', volo: 'Albano Laziale', mappe: /albano|^negozio_di_bici|^celadon_condominio/, testo: 'L\'accampamento dei legionari, diventato città.' },
  { id: 'ariccia', nome: 'Ariccia', tipo: 'citta', x: 28, y: 7, palestra: 'ariccia', volo: 'Ariccia', mappe: /ariccia/, testo: 'Il Ponte, le fraschette e la porchetta.' },
  { id: 'genzano', nome: 'Genzano di Roma', tipo: 'citta', x: 23, y: 7, palestra: 'genzano', volo: 'Genzano di Roma', mappe: /genzano/, testo: 'La città dell\'Infiorata: i tappeti di petali.' },
  { id: 'colonna', nome: 'Colonna', tipo: 'citta', x: 20, y: 4, volo: 'Colonna', strada: [[18, 2], [20, 2], [20, 3]], mappe: /colonna|^bunkerino|^celadon|^casadoppia_luxury$|^casa[5-8]$/, testo: 'L\'ultimo paese, ai piedi della Lega.' },
] };

// Il posto della cartina in cui si trova una mappa del gioco (null se non c'è).
CARTINA.postoDi = chiave => CARTINA.posti.find(p => p.mappe.test(chiave || '')) || null;
