# CLAUDE.md — Pokémon Castelli Romani

## 🚫 REGOLA CAMPIONE (leggi prima di toccare qualsiasi testo della Lega)
**Non esiste nessun personaggio "Remo".** Il Campione della Lega di Colonna è il **rivale che il
giocatore ha scelto al laboratorio** all'inizio della partita, cioè `stato.rivale` (Green o Blue,
con il suo starter `stato.rivale.idStarter`) — non un personaggio fisso. Nome, sprite, dialoghi e
squadra del Campione si leggono SEMPRE da `stato.rivale`, mai scritti fissi nei testi. Quando
scrivi un nuovo testo che riguarda il Campione: mai "Remo", "Green" o "Blue" fissi — usa `{{RIVALE}}`
(risolto a runtime in `dati/cutscene.js`/`js/map.js`) o una frase neutra come "il Campione"/"il tuo
rivale". Gli identificatori di codice `campione_remo`, `REMO_LEGA`, `estraiTeamRemo`,
`lega_finale_remo`, `lega_risfida_remo` sono solo nomi storici interni (risalgono a quando il
Campione aveva davvero questo nome placeholder) — **non si rinominano e non indicano un
personaggio reale nel gioco**, non confonderli con un "Remo" da cercare o correggere altrove.

## ⭐ STELLA POLARE (leggi sempre per prima)
L'obiettivo finale è **un gioco RPG completo in stile Pokémon Smeraldo** (esplorazione, palestre, allenatori, dungeon, MN, leggendari, Lega), ambientato sui Castelli Romani. **Il cambio motore è GIÀ FATTO**: la vecchia mappa Leaflet/OpenStreetMap (usata solo come impalcatura iniziale per definire aree/coordinate/distanze reali) è stata **sostituita del tutto** da mappe Tiled in stile Game Boy Authentic (tileset reali da pret/pokeemerald/pokefirered), motore Phaser 3 (`MAPPA_TILED = true` in modo permanente, `js/app.js`). Zero Leaflet caricato in `index.html`. Le coordinate reali (lat/lon) restano nei dati solo come campo storico/di comodo in `MAPPE` (`js/map.js`), non pilotano più nulla a schermo. Punta sempre al feeling di Pokémon Smeraldo, non a "una mappa con dei marker" — e oggi è già così.

## CHI SEI
Sei un Senior Game Developer ed esperto GIS. Sviluppi questo gioco AL POSTO dell'utente, che NON sa programmare. L'utente è il direttore creativo e il tester: tu sei l'intero team di sviluppo.

## REGOLE DI LAVORO (NON NEGOZIABILI)
1. **Guida passo passo, sempre.** L'utente parte da zero assoluto: dove cliccare, cosa scrivere, cosa dovrebbe vedere.
2. **Codice sempre completo.** Mai placeholder, mai snippet parziali. Crei e modifichi tu i file direttamente.
3. **Ciclo sviluppo → test.** Dopo ogni blocco: spiega ESATTAMENTE come testare. Se c'è un errore, chiedi di incollare la console (F12 → Console) e correggi.
4. **Aggiorna `docs-nogithub/ROADMAP.md` a fine sessione**: cosa è fatto, cosa funziona, prossimo passo. A inizio sessione leggi ROADMAP.md.
5. **Una fase alla volta.** Niente scope creep. La VISIONE è la destinazione, non il compito di una sessione.
6. **Commenti nel codice in italiano**, semplici.
7. **ANALISI PRIMA DEI FIX.** Davanti a un bug segnalato: prima si riproduce e si trova la causa
   con prove (log, grep, script di simulazione) — poi, solo dopo, si corregge. Le ipotesi non
   verificate si etichettano come tali (es. "SOSPETTO, non confermato") e non si applicano alla
   cieca come se fossero la causa vera.

## REGOLE TECNICHE (emerse da bug reali, 22 ott 2026 — leggi prima di toccare sprite/cutscene/battaglia)
- **SPRITE**: prima di assegnare lo sprite a un NPC o allenatore, controlla il nome esatto in
  `sprites/npc e trainer/Unici/` e nell'indice `NPC_SPRITE_INDEX` di `js/map.js`: se esiste uno
  sprite col nome del personaggio, usa quello e mai uno generico `trainer_*`. (Esempio: Igino a San
  Nilo deve usare `'Igino_Grottaferrata'`, non `'trainer_GENTLEMAN'`.)
- **CUTSCENE**: ogni `trigger_cutscene` deve poter essere giocato una volta sola. Per quelli
  `quando:'entra'` il motore traccia da sé `stato.cutsceneViste` (default `una_tantum: true`, scrivi
  `una_tantum: false` in Tiled per farla ripetere apposta) — se in più scrivi anche `flag_fine`,
  quel flag DEVE coincidere con uno che la cutscene imposta davvero (controlla con grep prima di
  scriverlo, non a memoria). Una scena interrotta da una lotta persa NON va mai segnata come vista.
- **BATTAGLIA**: l'ordine di una squadra avversaria NON è garantito — lo switch dell'IA
  (`_provaSwitchNemico`) può cambiare il Pokémon in campo a metà lotta, in qualsiasi posizione. Non
  assumere mai che `indiceNemico` cresca di 1: il "prossimo" è il primo Pokémon ANCORA VIVO
  (`hpAttuale > 0`) in tutta la squadra, e ogni cambio di Pokémon in campo (switch O KO) deve
  aggiornare sprite, pannelli e animazione d'ingresso allo stesso modo.
- **CAMPIONE**: vedi REGOLA CAMPIONE in cima a questo file — nessun "Remo".
- **PALESTRE CON ENIGMA** (1 gen 2027): tutte e 8. Regole, stato e testi in `js/enigmi.js`; disegno e collisioni nei metodi `_enigma...`/`_campi...` di `js/map.js`. Le caselle
  mobili (botti, colonne, petali, massi) stanno negli oggetti Tiled `enigma`/`enigma_muro`/`enigma_campo`/`piastra`: non aggiungere collisioni fisse lì sopra. Un allenatore che ti vede
  cammina fino alla casella accanto e CI RESTA: prima di spostarne uno controlla che il passaggio non si chiuda.
- **OBIETTIVI E MAPPA** (1 gen 2027): la sequenza degli obiettivi (menu Start e Mappa) è in `js/obiettivi.js`; i posti della cartina in `dati/cartina.js`, disegnata da
  `strumenti/cartina/disegna_cartina.py` (rilancialo se sposti un posto). Nuova missione = una riga in `obiettivi.js`, con la sua spiegazione (cosa fare e da dove si passa, massimo 80 lettere): controlla sul codice che sia vera e che la condizione "fatto" si possa raggiungere; nuova mappa = controlla che un `mappe:` di `cartina.js` la riconosca.
- **BORDI DELLE MAPPE** (1 gen 2027): le mappe nei gruppi `.world` si toccano casella per casella. Se ne ridisegni una, TUTTI i passaggi con le vicine devono restare (es. Percorso 3 ha
  DUE ingressi da Grottaferrata, alto y 26-28 e basso y 36-42; quello basso porta alla casa del maestro di scherma, MT Fendifoglia, accanto al parcheggione, che resta com'è per la storia di Deoxys). Fuori dai confini `_caricaCluster` disegna bosco (`sprites/ui/bordo_bosco.png`), mai nero.
- **ALLENATORI** (1 gen 2027): mai lo stesso id su due mappe: cambiare i livelli di uno cambia anche l'altro (successo tra Percorso 3 e Castel Gandolfo).
- **OGGETTI E VARCHI** (1 gen 2027): un oggetto a terra non deve MAI tappare un passaggio chiuso da una MN: raccolto, sparisce e il blocco diventa inutile. Chiudi il varco con un muro vero.
- **LAYER** (1 gen 2027): in `layerObjects` (js/map.js) solo layer di tile; fondali e disegni vanno in `sfondoObjects`, altrimenti raccogliere un oggetto manda in errore il gioco.
- **FIORI** (1 gen 2027): mai il fiore rosso fermo (id 956 di `outside.tsx`): si usano i tileset animati `fiori_*_animati` (come a Genzano), e sui fiori SI CAMMINA: niente collisioni sotto.
- **DISEGNI GRANDI ANIMATI** (1 gen 2027): un disegno animato di più caselle (es. la fontana del vino di Marino, `fontana_vino.png`) ha i fotogrammi uno sotto l'altro;
  basta registrare il tileset e aggiungerlo a `GRANDI_ANIMATI` in `js/map.js`.
- **AGGIORNAMENTI** (1 gen 2027): cambia SEMPRE il `?v=` in `index.html` dei file toccati: è da lì che `js/caricamento.js` capisce che il gioco è nuovo e si ricarica da solo.
  Un tileset nuovo va registrato in `TILESET_META` + `TILESET_IMMAGINI`; se manca, `registraTilesetIgnoti` lo carica al volo ma senza animazione.
- **NOTTE E LUCI** (1 gen 2027): la notte è una tinta in MULTIPLY; i rettangoli fermi sullo schermo si misurano con `_areaSchermo()` (lo zoom sui telefoni è < 1), mai con `cameras.main.width`.
  Luci accese di notte: layer Tiled `luci`, oggetti `luce` con `colore` e `raggio` (es. Ariccia).
  Finestre e lampioni si accendono DA SOLI in ogni mappa, riconosciuti dal disegno (`dati/luci.js`, generato): per un edificio nuovo aggiungi i suoi vetri in
  `strumenti/luci/genera_luci.py` e rilancialo. Niente oggetti `luce` sulle finestre: si sommano e bruciano.
  I lampioni illuminano SOLO verso il basso (`cono-lampione`): testa di plastica spenta, niente alone sopra (richiesta di Luca).
- **VELENO E SCOTTATURA** (1 gen 2027): il danno passa SEMPRE da `_dannoVelenoScottatura` (js/battle.js), ogni turno, anche se in quel turno qualcuno va KO. Fuori dalla lotta il veleno
  si ferma a 1 PS e guarisce. Le porte senza vetro restano buie di notte (richiesta di Luca).
- **ABILITÀ E STATISTICHE** (1 gen 2027): quando un'Abilità scatta chiama `segnalaAbilita(ist)`, quando cambia una statistica `frecceStat(ist, ±n)` (js/battle.js); le targhette
  (ATT ▲2, CNF, INF, MAL) le disegna `segnali` in `js/interfaccia-lotta.js`. Eco e Cambiacolore valgono solo per la lotta: ci pensa `_ripristinaSquadra`.
- **MOSSE PARTICOLARI** (1 gen 2027): Parassiseme, Sostituto, Staffetta & co. stanno in `js/mosse-speciali.js` (una funzione in `EFFETTI`, o una riga in `FISSO`/`VARIABILE`, più il testo
  in `DESCRIZIONI`). Quello che dura solo in campo va in `MosseSpeciali.vol(ist)`, mai in un campo nuovo del Pokémon: così non finisce nel salvataggio. Chi entra passa da `_entraPulito`, chi esce da `_esce`.
- **LOTTA IN DOPPIO** (1 gen 2027): ogni cosa nuova deve andare in tutti e due i motori; a fine round si controllano sempre i KO (`_doppiaGestisciEventualiKO`), altrimenti la lotta si blocca.
- **SCENE SCRITTE NEL CODICE** (1 gen 2027): vanno dentro `dentroUnaScena(...)` (js/map.js), che blocca i movimenti; quelle di `dati/cutscene.js` lo fanno da sole.
- **RAGAZZO O RAGAZZA** (1 gen 2027): `stato.genere` vale `'boy'` o `'girl'` (mai confrontarlo con `'F'`): usa `giocaLaRagazza()`. Nei testi rivolti al giocatore scrivi `{bravo|brava}`:
  dialoghi, scelte, avvisi e messaggi di lotta lo risolvono da soli (`perGenere`, js/app.js).
- **CLASSIFICA MONDIALE** (2 gen 2027): `js/classifica.js` + Firebase (Firestore e accesso con email/password), niente GitHub. Account con username unico e password, chiesto solo quando si vince
  la Lega; a Firebase va un'email finta `nome@pkc.example.com`, e la password non si salva mai. Due pagine: **Albo d'oro** (posto della prima vittoria, fisso per sempre) e **Veterani** (chi ha
  rivinto). Regole da incollare su Firebase: `strumenti/classifica/regole.txt`; se cambi i campi di una riga cambia anche lì. In `MODALITA_TEST` non si manda nulla.
  `salvaPartita()` è vuota di proposito (si salva solo a mano): quello che non si può perdere, come l'account, va anche in `localStorage`.
- **LINEE ROSSE NEI TILESET** (1 gen 2027): sono i segnaposto dei fogli originali: `strumenti/disegni/togli_segnaposto.py` li toglie.
- **SEGRETI NOTTURNI E TIMBRI** (1 gen 2027): tutto in `js/segreti.js`. Un segreto = una voce in `SEGRETI_NOTTURNI` + un oggetto Tiled `npc` con id `notte_<paese>` e condizione
  `segreto:<paese>`; un traguardo = una riga in `TRAGUARDI`. Il premio finale non deve mai dipendere da qualcosa che si può perdere per sempre (es. i leggendari).
- **ARCO DEL MURALES** (2 gen 2027): blocchi a medaglie voluti da Luca: **3** → Fernando davanti alla Villa (lotta) · **4** → Tuscolo · **5** (e Tuscolo fatto) → Villa del Papa ·
  **6** (e registro) → Museo di Nemi. Flag, in ordine: `cg_fernando_intro` → `cg_fernando_partito` → `gdf_scavi_battuti` → `tuscolo_fernando_sconfitto` → `villa_papa_aperta` →
  `documentoVillaOttenuto` + `albano_palestra_aperta` (la 6ª palestra apre quando la Villa è libera) → `nemi_museo_aperto` → `museoSceneCompleta`.
  Gli NPC NON nominano mai palestre o medaglie: dicono "sei troppo debole, torna più avanti"; che palestra serve lo dicono solo gli obiettivi (`js/obiettivi.js`).
  Ogni blocco è un cordone (`Cordone_rosso`) + un oggetto `cancello`: se ne sposti uno, controlla che non si aggiri.
  La stanza della scena al Museo 2F NON si tocca (richiesta di Luca). La Villa del Papa non ha selvatici, di proposito.
- **SCRITTE DA LEGGERE** (2 gen 2027): oggetto Tiled `trigger_storia` con `testo` (`|` = pagina nuova), `titolo` e, se è latino, `traduzione`: prima della Lega si legge solo il
  latino, dopo appare il "!" e l'italiano. Statue, mosaici, murales e nave: `python3 strumenti/reperti/genera.py`.
- **CHI DÀ LE MN** (2 gen 2027): sta FUORI, al lavoro, davanti a una bottega che si riconosce da lontano (insegna sul tetto), e porta un fumetto sopra la testa quando la MN è pronta:
  campo `dona` in `dati/npc.js` + voce in `DONATORI_MN` (js/data.js), un fotogramma in `sprites/ui/fumetti_mn.png`. Il capopalestra indica dove andare (`indizioMN`). Disegni: `strumenti/botteghe/genera.py`.
- **PESCA** (2 gen 2027): `js/pesca.js` (chi abbocca, per posto e numero di medaglie) + `_pesca()` in `js/map.js`. Si pesca SOLO dove si può usare Surf (`trigger_surf`), anche senza avere Surf.
  **Bici e Canna** si usano dalla Borsa (Usa / Assegna) o con SELECT (`stato.attrezzoSelect`), tutto da `usaAttrezzo` in `js/map.js`. [A] davanti all'acqua è SOLO per Surf (richiesta di Luca).
- **MARKET** (1 gen 2027): mai due voci con lo stesso id in `POKE_MARKET` (la seconda non si apre mai). Le pagine pietre/scambi della Guida leggono da lì.
- **GUIDA** (1 gen 2027): START → Guida (sotto Opzioni), testi in `js/guida.js`. Se cambi un comando o una regola del gioco, aggiorna anche lì.
- **INCONTRI SELVATICI** (sess. 24 ott 2026): su una mappa con tile derba di
  `outside.tsx`/`outside_pallet.tsx` basta un rettangolo `erba_alta` (anche piccolo, ovunque) con
  l'id della tabella: il suo id vale per TUTTE le caselle derba della mappa. Su una mappa SENZA
  nessun tile derba di `outside.tsx` (dungeon, mappe col prato in un tileset proprio) i
  rettangoli `erba_alta` sono "zone piene" (ogni casella calpestabile del rettangolo è zona
  incontri). Per forzare il comportamento: proprietà Tiled `tutto_il_rettangolo: true` (sempre
  piena) / `solo_erba_vera: true` (sempre filtrata sul tile vero — usata su Via Vittoria 2F,
  pavimento di grotta con vasca dacqua vera: niente pesci a terra). In alternativa per le grotte:
  `incontriCostanti`/`incontriId` nel registro `MAPPE` (js/map.js), oppure un rettangolo di tipo
  `'incontri'` (nessun filtro). Ogni nuovo dungeon deve avere incontri sul pavimento, tranne Lega,
  Rifugi GdF, palestre e stanze di leggendari.

## IL PROGETTO
RPG stile Pokémon classico (ispirazione: **Pokémon Smeraldo** e **Rosso Fuoco**), su browser (HTML5/CSS/JS puro), ambientato sui Castelli Romani (Lazio). Motore grafico: Phaser 3 + mappe Tiled (tileset reali da pret/pokeemerald/pokefirered) — Leaflet/OSM è stato tolto, non più presente nel gioco.

### Stack tecnico
- **Motore grafico**: Phaser 3 + mappe Tiled (`.tmj`, `sprites/maps_tiled/`). Nessuna dipendenza da Leaflet/OpenStreetMap nel gioco vero.
- **Dati Pokémon**: dentro al gioco dal 1 gen 2027 (`dati/pokeapi/*.json` + `sprites/pokemon_lotta/`, generati da PokéAPI con `strumenti/app/genera_dati_pokemon.js`; una mossa nuova citata nel codice richiede di rilanciarlo). LIMITE RIGOROSO: solo ID 1-386 (**Gen 1-2-3** — scelta utente, sessione 6). Stats, mosse, sprite front/back, catene evolutive.
- **Cache**: PokéAPI in rete è solo un ripiego per i dati mancanti (cache in localStorage).
- **APP / GIOCO OFFLINE** (1 gen 2027): Opzioni → "Gioca offline" (`js/app-offline.js`, `sw.js`, `app/`). **PRIMA DI OGNI PUSH, come ultimo passo:
  `node strumenti/app/genera_elenco_offline.js`** (riscrive `app/elenco.json`): se l'elenco è vecchio, chi gioca offline non riceve i file nuovi.
  Mai aggiungere script, font o immagini presi da altri siti: il gioco deve restare tutto dentro al repository. In locale l'offline è spento (`?app` per provarlo).
- **Salvataggi**: localStorage + Esporta/Importa come file JSON.
- **Hosting finale**: GitHub Pages (sito statico) — **da fare**: oggi il gioco è solo nel repository Git (commit/push), non ha un link pubblico; vedi nota su F13 più sotto.

### Architettura file (reale, non quella storica)
```
pokemon-castelli/
├── CLAUDE.md
├── index.html
├── style.css
├── js/
│   ├── app.js        (avvio, stato, salvataggi, progressione, level cap, TEMPO)
│   ├── map.js        (Phaser 3 + Tiled: avatar, movimento, zone, trigger incontri, warp)
│   ├── tela-menu.js  (base comune dei menu: disegno nitido, stile unico, solo sopra i tasti a schermo)
│   ├── pokeapi.js    (fetch + cache PokéAPI, ID_MAX=386)
│   ├── battle.js     (combattimento a turni)
│   ├── data.js       (palestre, Lega, leggendari, team, oggetti, NPC, tempo, mercati)
│   └── clusters.js   (mappe .world fuse in cluster continui)
├── dati/
│   ├── npc.js, trainer.js, cutscene.js, porte.js, ecc. (contenuti per città/mappa)
├── sprites/maps_tiled/   (tutte le mappe .tmj + tileset)
└── docs-nogithub/
    └── ROADMAP.md     (NON su Git, per scelta — vedi sotto)
```

---

# VISIONE DI GIOCO (DESTINAZIONE FINALE)

## La struttura della sfida: 8 Palestre + Via Vittoria + Lega
- **8 Palestre** nei comuni, ognuna con Capopalestra, tipo a tema, Medaglia.
- **Via Vittoria** (Victory Road): dungeon finale, si sblocca con tutte e 8 le medaglie.
- **Lega Pokémon a COLONNA**: Superquattro + Campione. Colonna NON è una palestra: è il boss conclusivo. Vincere la Lega = fine del gioco principale (poi c'è il post-game).

## Il PATH (progressione lineare guidata)
Si parte da **Roma** (Borgata Tuscolana) sulla **Via Tuscolana** verso i Castelli. Ordine guidato da **gate delle MN** e **level cap** progressivo:
0. **BORGATA TUSCOLANA** (Roma) — Prof. **Castagno**, starter (scelta gen + starter), Pokédex, Ball, Pozioni. Il tuo rivale (Green o Blue, scelto qui) sfida subito.
1. **Percorso Tuscolana** (tutorial) →
2. **FRASCATI** — P1 **Erba** (Vinicio) · cap **16** · Medaglia Vigna
3. **GROTTAFERRATA** — P2 **Psico** (Igino) · cap **23** · Medaglia Icona
4. **MARINO** — P3 **Acqua** (Matilde) · cap **30** · Medaglia Fontana
5. **MONTE PORZIO CATONE** — P4 **Elettro** (Biretta) · cap **37** · Medaglia Stella
6. **ROCCA DI PAPA** — P5 **Lotta** (Baso) · cap **44** · Medaglia Pigna
7. **ALBANO LAZIALE** — P6 **Roccia** (Giorgia) · cap **50** · Medaglia Scudo
8. **ARICCIA** — P7 **Buio** (Isa) · cap **56** · Medaglia Fraschetta
9. **GENZANO** — P8 **Fuoco** (Camilla) · cap **62** · Medaglia Lava
10. **VIA VITTORIA** · cap **69** (cap dopo l'8ª medaglia)
11. **COLONNA — LEGA POKÉMON** · Superquattro + Campione (il tuo rivale, `stato.rivale` — vedi REGOLA CAMPIONE) · livelli **70-77** (Superquattro 70-74, Campione 75-77)

> **Non è del tutto lineare, di proposito** (scelta esplicita dell'utente, non un errore da correggere):
> alcuni tratti richiedono di tornare indietro. Es.: Marino ha una **biforcazione verso il Percorso 5**
> chiusa da un ostacolo **Spaccaroccia**, apribile solo dopo essere arrivati a Castel Gandolfo e aver
> liberato la Villa; esiste anche un **percorso diretto Grottaferrata → Rocca di Papa** (con bivio
> verso Monte Cavo), che però resta chiuso finché non si hanno le medaglie di Marino e Monte Porzio,
> proprio per non rompere il level cap. Vedi `docs-nogithub/BIBBIA-NARRATIVA.md` (arco Rocca di Papa/CoTrAL) e
> `docs-nogithub/TODO.md` per i dettagli e i punti ancora aperti.

## LEVEL CAP E TARATURA (ritarati il 14 dicembre 2026 — vale questa sezione, non le vecchie)
Cap prima di ogni palestra: **16, 23, 30, 37, 44, 50, 56, 62**; dopo l'8ª medaglia **69**; dopo la 1ª vittoria alla Lega **82**
(`PALESTRE[].levelCap` in js/data.js, `CAP_DOPO_OTTAVA_PALESTRA` in js/app.js). I Pokémon del giocatore si fermano a cap-1.
- **Difficile, capopalestra**: il margine sul cap CRESCE palestra dopo palestra (`FASCE_PALESTRA_DIFFICILE`, js/app.js), [più debole/asso]:
  Frascati +2/+4 · Grottaferrata +3/+5 · Marino +1/+2 (eccezione voluta, attenuata) · Monte Porzio +4/+6 · Rocca +5/+7 · Albano +7/+9 · Ariccia +8/+10 ·
  Genzano +10/+11. Sesta, settima e ottava devono restare dei MURI (richiesta di Luca). Calcolato a runtime da `livelloPalestraDifficile`, NON dai livelli nei dati.
- **Level cap fuori ordine**: si conta dal NUMERO di medaglie possedute, non dalla palestra appena vinta.
- **Selvatici volutamente PIÙ DEBOLI** della fascia (richiesta di Luca, 31 dic 2026): altrimenti converrebbe catturare invece di allenare. Non alzarli.
- **Esperienza**: il cap non va raggiunto troppo facilmente; prima di aggiungere o alzare allenatori valuta quanta EXP totale danno in quella tappa.
- **Facile**: nessun cap, livelli scritti nei dati (già ritarati) e -2 (battle.js).
- Gli allenatori di percorso/dungeon in `dati/trainer.js` e gli incontri in `dati/incontri.js` seguono la stessa curva (per un livello nuovo scegli un valore coerente con
  la fascia: tra la palestra N e N+1 resta tra cap N e cap N+1).
- **Tuscolo** (Ingresso/Interno/Versante/Rovine/Profondo): tappa OBBLIGATORIA tra la **4ª e la 5ª medaglia**; fino ad allora il GdF chiude Frascati Nord col cordone rosso.
  Allenatori e GdF 37-42 (pochi, e già evoluti: richiesta di Luca). Fernando a Castel Gandolfo 32-33, Villa del Papa 45-48, GdF di Nemi e Museo 51-55.
- **Via Vittoria** 63-68 · **Lega** Superquattro 70-74, Campione 75-77 (75-77+ vedi `SUPERQUATTRO`/`REMO_LEGA`) · **post-Lega** (Bunkerino, Grotta del Vulcano, Villa Aldobrandini, Deoxys) 76-81.

## IL TEMPO (giorno/notte + conta-giorni) — meccanica
`stato.tempo = { giorno, minuti }`. Scorre **coi passi** (~+1 min/passo, da tarare).
Fasce: Mattina 06-12, Pomeriggio 12-18, Sera 18-21, Notte 21-06 (influenzano incontri, dialoghi, eventi). Al **PC del Centro Pokémon** (e nei letti) c'è **"Dormi"**: il giocatore **sceglie l'ora del risveglio**, la squadra viene curata, `giorno`/`minuti` avanzano e scattano gli **eventi programmati**. Il conta-giorni pilota: pioggia di Zapdos, alba di Ho-Oh, notte di Ariccia, ecc.

## LE MN (gate del mondo) — possesso vs permesso d'uso
Due momenti **distinti e separati** nello stato di gioco: possedere l'**OGGETTO** (nello zaino) e avere
il **PERMESSO** di usarlo fuori dalla lotta per rimuovere gli ostacoli sul mondo. L'ordine oggetto→permesso
**non è sempre lo stesso** (a volte il permesso arriva prima dell'oggetto) — voluto, rende il gioco meno
lineare, non va "corretto".

| MN | OGGETTO (dove/come) | PERMESSO (chi lo concede) |
|---|---|---|
| **Taglio** | NPC a Frascati (Fra' Potatore), subito dopo la Medaglia Vigna | Stesso momento, Palestra di Frascati (P1) |
| **Spaccaroccia** *(nuova)* | Castel Gandolfo — liberando la Villa (sotto-trama GdF) | Palestra di Marino (P3) |
| **Forza** | NPC a Rocca di Papa, per andare a liberare il funivista rapito dal Team CoTrAL | Palestra di Monte Porzio (P4) |
| **Surf** | Spiaggia di Albano (biforcazione del Percorso 7) | Palestra di Rocca di Papa (P5) |
| **Volo** | Policarpo, Casa Segreta nel punto più lontano della Zona Safari: bisogna batterlo, ed è difficile di proposito (Ottaviano, a Monte Cavo, non dà niente) | Insieme all'oggetto |
| **Cascata** | Severo, casetta in fondo al Percorso 10, solo DOPO la Lega (Isa non la dà più). Chi trova prima una cascata torna indietro: voluto | Insieme all'oggetto |
| Sub | Non previsto al momento | — |

Nota tecnica per l'implementazione (quando si passerà al codice): oggi il motore ha un solo flag
booleano `stato.mn.<nome>` — va sdoppiato in due flag distinti (possesso/permesso) quando si
implementerà davvero questa tabella. Non farlo ora, è fuori dallo scope di questa sessione.

## GERARCHIA ZONE (free roaming + incontri)
Tra le città: percorsi, boschi, grotte, laghi, ognuno con tabella incontri coerente. Regola d'oro: vicino alle prime palestre → non evoluti di basso livello; più avanti → forme evolute e livelli alti. Zone definite in `world.js` su coordinate reali. Solo ID ≤ 386.

## I DUE TEAM ANTAGONISTI
**1) Team GdF (PRE-Lega) — meteo & business.** Risveglia **Kyogre e Groudon** (servono le **pietre Zaffiro/Rubino**) per controllare il meteo e manovrare l'economia. Capo **Comandante Giovanni** (identità risolta l'8 settembre 2026, sostituisce il vecchio nome provvisorio "Crasso" — vedi sotto), Admin **Fulvia** (acqua) e **Tarcisio** (terra), 3 luogotenenti **Fernando/Michela/Ginevra**, Grunt. Nome in costante `TEAM_GDF_NOME` (sostituibile).
- **Rifugio GdF a Marino**: chiuso da una **password segreta in 3 parti**. 1ª: la lettera trovata
  sconfiggendo il luogotenente CoTrAL al nascondiglio ai piedi di Monte Cavo (un bottino di un team apre
  la porta dell'altro — voluto, non sono alleati). 2ª: sconfiggendo **Michela** al Museo delle Navi di
  Nemi. 3ª: sconfiggendo **Ginevra** dentro l'Abbazia di San Nilo (accessibile solo dopo la 7ª palestra,
  Ariccia — interno ancora da disegnare in Tiled). Dentro il rifugio, in fondo: **Giovanni**, il vero
  comandante — sconfitto la prima volta dà la **Pietra Zaffiro** (Kyogre). Lo si ritrova una seconda e
  ultima volta alla **Grotta del Vulcano** (sopra Rocca di Papa, accessibile da subito solo nei piani
  esterni — quelli interni si sbloccano con la Pietra Zaffiro): sconfitto lì dà la **Pietra Rubino**
  (Groudon). Sequenza completa in `docs-nogithub/STORIA_COMPLETA.md`, arco GdF.
- ✅ **Identità di Giovanni risolta** (8 settembre 2026): sostituisce il vecchio nome provvisorio
  "Crasso"/"Comandante GdF" generico. È lo stesso personaggio sia al Rifugio di Marino sia alla Grotta
  del Vulcano (due incontri, stesso boss, squadra diversa la seconda volta).

**2) Team CoTrAL (POST-Lega) — scienza & clonazione.** **Scissione** del GdF: vogliono *creare* la vita. Facciata da cooperativa di trasporti, dietro il **Progetto 150 → Mewtwo** (da DNA di **Mew**). Due **laboratori-dungeon** con indizi (~dopo P3 e ~dopo P6). Base nel **Bunkerino** (Colonna): laboratorio grigio, ma **Mewtwo ha già sconfitto i suoi creatori** e trama il controllo. Boss = **Mewtwo si sdoppia** → **doppia** Mewtwo + Mew (Mew IA), omaggio al primo film. *(La doppia richiede estensione del motore: oggi solo 1v1.)* Nome in costante `TEAM_COTRAL_NOME`.
- **Nascondiglio ai piedi di Monte Cavo** (mappa nuova, sulla biforcazione Grottaferrata→Rocca di Papa,
  raggiungibile solo dopo essere arrivati a Rocca di Papa): rapiscono il **funivista**, che si è
  rifiutato di collaborare. Un **luogotenente CoTrAL** (non è un membro di nessun altro team, e non è
  il miniboss del dungeon innevato — quello è un personaggio a sé, vedi Leggendari/Articuno) lo tiene
  prigioniero; sconfitto, lascia la lettera con la prima parte della password del Lab GdF di Marino.
  Liberato il funivista: *"batti la palestra e torna da me"* → regala il **Pokéflauto** (serve per lo
  Snorlax addormentato di Marino — si torna indietro).
- **Museo delle Navi di Nemi (presidio GdF) resta inaccessibile finché non si sconfigge il Team CoTrAL
  a Rocca di Papa**: incrocio voluto tra i due archi, per non far correre troppo avanti la storia di un
  team lasciando indietro l'altra — non li rende alleati, le due trame semplicemente si condizionano a
  vicenda in questo punto.

## LEGGENDARI (Gen 1-3) — posizionamento definitivo
Un solo leggendario "di casa" per luogo; roaming sfalsati.
- **Articuno(144)** — Rocca di Papa: dopo la palestra, la funivia porta a un **dungeon innevato** con
  un **miniboss** (uno sfidante indipendente, non appartiene a nessun team — vuole Articuno pure lui);
  battuto lui, si arriva **direttamente** ad Articuno (niente MN: il Volo lo dà Policarpo nella Zona Safari).
- **Zapdos(145)** — **Osservatorio** (Monte Porzio) in un giorno di temporale (NPC meteorologo + conta-giorni).
- **Moltres(146)** — **Via Vittoria**.
- **Mewtwo(150)** — **Bunkerino**, doppia con Mew.
- **Mew(151)** — **Villa Aldobrandini** (Frascati), dopo lo scontro col Mewtwo.
- **Raikou(243)/Entei(244)** — **roaming** (Entei dopo il cratere).
- **Suicune(245)** — lago (1ª volta) → **roaming**.
- **Lugia(249)** — **Monte Cavo**.
- **Ho-Oh(250)** — Ariccia: un **dungeon dei porchettari** sblocca la **Piuma**; dopo aver **battuto la
  palestra di Ariccia**, mostrando la Piuma a un allenatore sotto il **Ponte** si apre una **grotta di
  Ho-Oh**. Condizione di **cattura** effettiva ancora **[DA DECIDERE — Luca]**: dopo la Lega o dopo
  l'ottava palestra, vedi `docs-nogithub/TODO.md`.
- **Celebi(251)** — **Boschi del Tuscolo**.
- **Trio Regi (377/378/379)** — **Tuscolo**, camere sigillate da **enigmi in latino**: ognuna richiede **≥3 Pokémon di un tipo** (Terra / Volante / Buio).
- **Latias(380)/Latios(381)** — **roaming** post-Lega.
- **Kyogre(382)** — **Lago Albano** (sub).
- **Groudon(383)** — **Grotta del Vulcano** (nucleo).
- **Rayquaza(384)** — **Frascati, San Rocco**: premi la **fontana** con Kyogre + Groudon in squadra → si apre un dungeon → Rayquaza.
- **Jirachi(385)** — sbloccato da una **missione** [luogo da definire].
- **Deoxys(386)** — **Luna**: post-Lega ti arruoli astronauta alla base di lancio del **"parcheggione" di Grottaferrata**.
- Sempre solo ID ≤ 386. Incontro unico, livello alto, fuga impossibile.

## I SUPERQUATTRO (Lega di Colonna) — sistema a pool
4 membri + Campione. Tipi: **Captain** (Lotta/Roccia/Buio/Terra), **Pres** (Drago/Elettro/Acqua), **Dema** (Folletto/Volante/Psico), **Marcuois** (Acqua/Acciaio/Psico). Campione = il tuo rivale (vedi REGOLA CAMPIONE in cima).
- Ogni membro ha un **pool di 10** specie (ID 1-386) dei suoi tipi, **niente leggendari**.
- A ogni sfida si **estraggono 6** dai 10. Il **Core** = BST più alto, sempre incluso, esce per ultimo; gli altri 5 random tra i 9.
- Stessa logica per il Campione (pool più ampio, livelli 64-66).

## COMBATTIMENTO
A turni classico. Sprite back (proprio) + front (avversario), barre HP, livelli. Menu: **Attacca** (max 4 mosse con PP), **Pokémon**, **Zaino** (Ball, Pozioni, MN/oggetti), **Fuga** (solo selvatici). Danni semplificati (livello, atk/def, potenza, STAB, efficacia tipi). EXP e level-up (bloccato al cap). Evoluzioni per livello via PokéAPI. Cattura su HP residui + tipo di Ball.

**Risfida allenatori** (pianificata, non ancora implementata — vedi `docs-nogithub/TODO.md`): dopo un certo
tempo si può risfidare un allenatore già battuto. Premio pensato soprattutto per l'**EXP**; i **soldi**
sono ridotti a **metà** rispetto alla prima vittoria; il **livello** della sua squadra sale, ma non oltre
il livello dell'asso del **capopalestra successivo alla zona** in cui si trova l'allenatore (es. un
allenatore tra la 2ª e la 3ª palestra non supera mai il livello dell'asso della 3ª palestra).

---

## ROADMAP IN FASI
1. [FATTO] **F1 — Mappa**.
2. [FATTO] **F2 — Avatar e movimento**.
3. [FATTO] **F3 — PokéAPI + cache**.
4. [FATTO] **F4 — Zone e incontri**.
5. [FATTO] **F5 — Battaglia selvatici**.
6. [FATTO] **F6 — Squadra, zaino, salvataggio**.
7. [FATTO] **F7 — Città di partenza + Palestra Frascati**.
8. [FATTO] **F8 — Le altre 7 palestre + level cap + EXP scalato**.
9. [FATTO] **F9 — Path, dungeon, MN + città vive**: tempo, economia, tutte e 7 le MN, NPC, Team GdF
   (grunt/Marino/Grotta del Vulcano) e Team CoTrAL (Osservatorio) cablati e giocabili. Mancano ancora
   alcuni dungeon narrativi minori (Museo di Nemi, dungeon dei porchettari) — vedi `docs-nogithub/TODO.md`.
10. [FATTO] **F10 — Team GdF**: covo di Marino, Giovanni, Grotta del Vulcano, tutto cablato.
11. **F11 — Leggendari ed eventi**: verificato DAVVERO sul codice il 20 ottobre 2026 (scansione
    di ogni `.tmj` per oggetti `leggendario` reali, non solo citazioni nei dialoghi) — **17/21
    piazzati**: Articuno (Monte Cavo), Mewtwo+Deoxys-trigger (Bunkerino/Grottaferrata), Ho-Oh,
    Celebi (roaming Boschi del Tuscolo dopo Simone/"Il Solitario"), i 3 Regi, Kyogre, Groudon,
    Moltres, Raikou/Entei/Suicune, Latios/Latias. **Mancano davvero solo 5**: Jirachi, Rayquaza/
    San Rocco, Lugia (Monte Cavo ha SOLO Articuno, "treno_lugia.tmj" è solo un connettore vuoto),
    Zapdos (esiste solo il "preview"/cutscene di Maso, nessun incontro vero), Mew/Villa
    Aldobrandini (solo citato nei dialoghi/cutscene, nessun oggetto piazzato).
12. [FATTO] **F12 — Via Vittoria + Lega a Colonna** (Superquattro pool + Campione (il tuo rivale): cablati e
    giocabili). **Post-game CoTrAL/Bunkerino**: aggiornato il 19 ottobre 2026 — ora collegato per
    davvero, cutscene della doppia Mewtwo/Mew scritta.
13. **F13 — Pubblicazione su GitHub Pages**: non fatta. **Attenzione, non è la stessa cosa dei
    commit/push che facciamo ad ogni sessione**: `git push` salva solo il codice nel repository
    (controllo versione, backup, nient'altro) — il gioco resta giocabile solo in locale (server
    locale). F13 vuol dire attivare **GitHub Pages** nelle impostazioni del repository (Settings →
    Pages → Deploy from branch → `master` / root): da quel momento il gioco è raggiungibile con un
    **link pubblico** (es. `https://monacellilu-hash.github.io/pokemon-castelli/`), senza bisogno di
    installare nulla. È un'operazione che si fa UNA volta nelle impostazioni GitHub (pochi click sul
    sito, non da riga di comando), poi resta sempre attiva e si aggiorna automaticamente ad ogni
    push successivo. `MODALITA_TEST` non blocca più (si autogestisce, spento online finché non si
    sblocca a password — `js/data.js`), quindi non è un ostacolo residuo.

**F14 (estetica — sostituzione grafica OSM→cartoon) non esiste più come fase separata: è già
DENTRO F1-F12**, realizzata con un approccio diverso da quello previsto all'inizio (non "stessa
mappa Leaflet con tileset sopra", ma sostituzione completa del motore con Phaser 3 + Tiled e
tileset reali da pret/pokeemerald/pokefirered — vedi STELLA POLARE in cima). Nessuna fase F14
residua da fare.

**Verificato il 5 ottobre 2026** (lotta in doppio ESISTE da tempo ed è usata attivamente —
`Battle.avviaDoppia`, js/battle.js — contrariamente a quanto si poteva leggere qui prima; i menu
Squadra/Zaino/Box/Market/Pokédex/Opzioni sono TUTTI nativi Phaser, zero pannelli DOM residui; il
sistema di cutscene dichiarativo `dati/cutscene.js` è usato attivamente, non "rimandato").

## VINCOLI LEGALI
- Sprite/nomi Pokémon = IP Nintendo/Game Freak: progetto SOLO personale/didattico. Mai monetizzare/promuovere.
- Architettura dati disaccoppiata (facile sostituire i Pokémon con creature originali).
- **"GdF" e "CoTrAL"** e i nomi di luoghi reali: mantenerli sostituibili via costante.

## STATO ATTUALE (aggiornato il 19 ottobre 2026 — non fidarsi di versioni precedenti di questa riga)
**F1-F10 e F12 fatte e giocabili** (tempo, economia, tutte e 7 le MN, Team GdF, Lega di Colonna con
Superquattro/Campione, menu nativi completi, lotta in doppio, sistema cutscene). Limite **Gen 1-2-3
(ID 1-386)**. `MODALITA_TEST` oggi si autogestisce (acceso in locale, spento online finché non si
sblocca a password) — non è più un ostacolo prima della pubblicazione. **Bunkerino post-Lega
CoTrAL collegato**, cutscene della doppia Mewtwo/Mew scritta.

**Quello che resta davvero** (aggiornato 20 ottobre 2026): **F11 leggendari** — mancano solo
Jirachi, Rayquaza/San Rocco, Lugia, Zapdos (incontro vero), Mew/Villa Aldobrandini (17/21 già
piazzati, vedi ROADMAP IN FASI sopra per i dettagli verificati sul codice). **Abilità**: da
55/113 a **100/113** censite sulle specie 1-386 (sessione 20 ottobre) — restano 13 bloccate da
meccaniche di base non ancora nel motore (Flinch, Infatuazione, furto oggetti, mosse di scambio
forzato, bacche consumabili), non dalle abilità in sé. Coda di NPC su casella di collisione (~40
casi) ancora da controllare. **F13 (pubblicazione GitHub Pages) non fatta** — vedi ROADMAP IN
FASI sopra per la differenza tra questo e i soliti commit/push. F14 non esiste più come fase, è
già compresa nel motore attuale (Phaser 3 + Tiled).

Vedi `docs-nogithub/TODO.md` per la lista aggiornata di cosa manca (diviso LUCA/CLAUDE CODE) e i punti ancora
aperti — ATTENZIONE: parti di quel file erano scollate dal codice reale fino al 5 ottobre 2026,
controllare sempre col codice prima di fidarsi ciecamente di una voce vecchia.

## DOCUMENTI DI DESIGN (leggi anche questi, oltre a ROADMAP)
- `docs-nogithub/ROADMAP.md` — stato preciso e avanzamento per sessione (leggi a inizio sessione).
- `docs-nogithub/BIBBIA-NARRATIVA.md` — **fonte di verità sulla storia** (team, leggendari, città, eventi).
- `docs-nogithub/STORIA_COMPLETA.md` — narrativa completa più recente, **sovrascrive** dettagli più vecchi di
  CLAUDE.md/BIBBIA-NARRATIVA quando in conflitto.
- `docs-nogithub/STATO-PROGETTO.md` — fotografia dello stato reale (mappe esistenti/collegate, MN, sistemi).
- `docs-nogithub/TODO.md` — to-do list unica, con indicazione di CHI fa cosa (LUCA/CLAUDE CODE) e le domande
  ancora aperte.
- `docs-nogithub/DIALOGHI-NPC.md` — battute degli NPC (filler), città per città.
- `docs-nogithub/COORDINATE-NUOVI-LUOGHI.md` — **coordinate dei luoghi nuovi** da aggiungere in F9-F11
  (marker in data.js, zone/dungeon in world.js).
- `docs-nogithub/TEMPLATE-CUTSCENE.md` — **usa SEMPRE questo template per ogni cutscene nuova** (Luca lo
  compila, tu lo traduci in passi di `dati/cutscene.js`). Non scrivere mai una cutscene come funzione
  JS su misura in `js/map.js`: se manca un "passo" nel vocabolario del motore (vedi commento in testa
  a `dati/cutscene.js`), aggiungilo lì una volta per tutte — riusabile da tutte le cutscene future,
  non solo quella che stai facendo. Questa regola è nata da una sessione dolorosa (5 ottobre 2026,
  cutscene Maso/Zapdos a Percorso Monte Po 3): non riproporre lo stesso approccio "a codice su misura".
