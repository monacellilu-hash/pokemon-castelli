/* pesca.js — La CANNA DA PESCA (2 gen 2027): cosa abbocca, dove e a che livello.
   Si pesca solo davanti all'acqua su cui si può usare Surf (rettangoli trigger_surf di Tiled),
   da riva, guardando l'acqua: dalla Borsa (Usa), con SELECT (Assegna) o col tasto P. [A] resta per Surf. La scena (attesa, "!" e lenza)
   sta in js/map.js, metodo _pesca.
   Una riga = [numero del Pokémon, quanto è comune, da quante medaglie compare].
   Specie nuova in un posto: una riga in POSTI. Livelli: solo in LIVELLI. */
const Pesca = (() => {
  // Ovunque ci sia acqua.
  const OVUNQUE = [[129, 40, 0], [118, 20, 0], [60, 14, 0], [119, 8, 4], [61, 8, 4], [130, 5, 5]];
  // In più, posto per posto: la chiave si cerca nell'id dell'acqua, poi nel nome della mappa.
  const POSTI = [
    [/frascati|percorso_?2|1b/, [[341, 14, 0], [339, 14, 0], [342, 5, 5], [340, 6, 5]]],                                  // Corphish, Barboach
    [/marino_surf|castel_gandolfo|percorso_5/, [[98, 14, 0], [223, 14, 0], [170, 10, 2], [99, 6, 4], [224, 5, 5]]],       // Krabby, Remoraid, Chinchou
    [/albano/, [[116, 12, 0], [318, 14, 0], [90, 10, 0], [120, 10, 2], [222, 6, 4], [319, 5, 5], [117, 5, 6]]],           // Horsea, Carvanha, Shellder, Staryu
    [/nemi/, [[370, 14, 0], [211, 12, 0], [366, 8, 2], [349, 6, 0], [320, 8, 4]]],                                        // Luvdisc, Qwilfish, Clamperl, Feebas
    [/safari/, [[54, 16, 0], [79, 14, 0], [349, 5, 0], [147, 3, 5], [55, 5, 6]]],                                         // Psyduck, Slowpoke, Dratini
    [/tunnel|vittoria|gdf/, [[339, 14, 0], [170, 12, 0], [171, 6, 5], [369, 4, 5], [147, 3, 5]]],                         // Lanturn, Relicanth, Dratini
    [/montepo/, [[72, 16, 0], [73, 8, 5], [320, 12, 0], [321, 4, 7]]],                                                    // Tentacool, Wailmer
  ];
  // Livello in base alle medaglie (da 0 a 8), poi dopo la Lega: più bassi del level cap di proposito,
  // come tutti i selvatici. Chi pesca esce sempre tra 2 livelli sotto e 2 sopra.
  const LIVELLI = [8, 13, 19, 25, 31, 36, 41, 46, 51, 56];

  function estrai(idAcqua, mappa) {
    const medaglie = (stato.medaglie || []).length;
    const lega = !!(stato.flags && stato.flags.legaCompletata);
    const cerca = r => r.test(String(idAcqua || '').toLowerCase().replace(/ /g, '_'));
    const posto = POSTI.find(([r]) => cerca(r)) || POSTI.find(([r]) => r.test(String(mappa || '').toLowerCase()));
    const lista = [...OVUNQUE, ...(posto ? posto[1] : [])].filter(([, , da]) => medaglie >= da);
    let tiro = Math.random() * lista.reduce((s, p) => s + p[1], 0);
    const scelto = lista.find(p => (tiro -= p[1]) < 0) || lista[0];
    const livello = LIVELLI[lega ? 9 : Math.min(8, medaglie)] + Math.floor(Math.random() * 5) - 2;
    return { id: scelto[0], livello };
  }

  // Quante volte non abbocca niente: 1 su 4; quasi mai se il primo della squadra ha Ventosa o Antifurto.
  function abbocca() {
    const capo = (stato.squadra || [])[0];
    return Math.random() < (capo && /suction-cups|sticky-hold/.test(capo.abilitaChiave || '') ? 0.95 : 0.75);
  }
  return { estrai, abbocca, OVUNQUE, POSTI, LIVELLI };
})();
