/* ============================================================
   pokeapi.js — Dati di Pokémon, mosse e abilità
   DAL 1 GEN 2027 i dati sono DENTRO al gioco (dati/pokeapi/*.json, sprite in
   sprites/pokemon_lotta/): si gioca senza internet e senza dipendere da PokéAPI.
   Li genera strumenti/app/genera_dati_pokemon.js usando le funzioni qui sotto.
   Se un dato non c'è, si ripiega sul vecchio scaricamento con cache:
   REGOLE:
   - Solo Pokémon con ID da 1 a 386 (Generazioni 1–3).
   - Ogni risposta viene salvata in localStorage al primo fetch:
     le volte successive si legge dalla cache, MAI di nuovo dall'API
     (rispettiamo la fair-use policy di PokéAPI).
   - Salviamo solo i dati che servono al gioco (versione "snella"),
     perché localStorage ha un limite di circa 5 MB.
   ============================================================ */

const PokeAPI = (function () {

  const BASE_URL = "https://pokeapi.co/api/v2";
  const ID_MIN = 1;
  const ID_MAX = 386; // limite rigoroso: Gen 1–3 (scelta di design, vedi CLAUDE.md)
  const PREFISSO_CACHE = "pkc_cache_"; // prefisso delle chiavi in localStorage

  // Sess. 1 ott 2026 (richiesta di Luca): le sprite di battaglia continuavano
  // a sparire anche fuori dall'incognito. Causa reale: getPokemon() faceva
  // UN SOLO tentativo di fetch — se falliva per un blip di rete, lo sprite
  // restava vuoto per sempre (il retry a livello immagine in js/battle.js,
  // impostaSpriteConCache, non può aiutare: senza l'URL non c'è nulla da
  // riprovare). fetchConRetry ritenta fino a 3 volte con una breve pausa
  // crescente prima di arrendersi davvero.
  async function fetchConRetry(url, tentativi = 3) {
    let ultimoErrore;
    for (let i = 1; i <= tentativi; i++) {
      try {
        const risposta = await fetch(url);
        if (!risposta.ok) throw new Error(`HTTP ${risposta.status} per ${url}`);
        return risposta;
      } catch (e) {
        ultimoErrore = e;
        if (i < tentativi) await new Promise(r => setTimeout(r, 400 * i));
      }
    }
    throw ultimoErrore;
  }

  // ---- Dati dentro al gioco ----
  // Un file per tipo, letto una volta sola e tenuto in memoria. Ogni richiesta ne
  // riceve una COPIA: chi la modifica (PP, mosse) non deve toccare l'originale.
  const pacchi = {};
  function caricaPacco(nome) {
    if (!pacchi[nome]) {
      pacchi[nome] = fetchConRetry(`dati/pokeapi/${nome}.json?v=1`).then(r => r.json())
        .catch(e => { console.warn(`[PokeAPI] pacco "${nome}" non letto:`, e.message); delete pacchi[nome]; return {}; });
    }
    return pacchi[nome];
  }
  async function dalPacco(nome, chiave) {
    if (typeof window === 'undefined') return null;   // generatore dei dati: sempre dalla rete
    const pacco = await caricaPacco(nome);
    return Object.prototype.hasOwnProperty.call(pacco, chiave) ? JSON.parse(JSON.stringify(pacco[chiave])) : null;
  }

  // ---- Funzioni di cache (localStorage) ----

  // Legge un valore dalla cache. Restituisce null se non c'è.
  function leggiCache(chiave) {
    try {
      const testo = localStorage.getItem(PREFISSO_CACHE + chiave);
      return testo ? JSON.parse(testo) : null;
    } catch (e) {
      return null; // cache corrotta o non disponibile: si rifarà il fetch
    }
  }

  // Scrive un valore in cache.
  function scriviCache(chiave, valore) {
    try {
      localStorage.setItem(PREFISSO_CACHE + chiave, JSON.stringify(valore));
    } catch (e) {
      // localStorage pieno: il gioco funziona lo stesso, solo senza cache
      console.warn("[PokeAPI] Impossibile salvare in cache:", e.message);
    }
  }

  // ---- Riduzione dei dati: teniamo solo ciò che serve ----

  // Da una risposta completa di /pokemon/{id} estraiamo i campi utili.
  function riduciPokemon(dati) {
    return {
      id: dati.id,
      nome: dati.name,
      // Esperienza base: serve in battaglia (F5) per calcolare l'EXP guadagnata
      baseExp: dati.base_experience || 64,
      // Tipi: array di stringhe, es. ["grass", "poison"]
      tipi: dati.types.map(t => t.type.name),
      // Statistiche base: { hp, attack, defense, special-attack, special-defense, speed }
      statistiche: Object.fromEntries(
        dati.stats.map(s => [s.stat.name, s.base_stat])
      ),
      // Punti Effort (EV) guadagnati sconfiggendo questa specie (richiesta
      // di Luca, 10 ott 2026) — PokéAPI li fornisce già nello stesso
      // campo "stats" (s.effort), stessi valori dei giochi veri.
      evYield: Object.fromEntries(
        dati.stats.map(s => [s.stat.name, s.effort])
      ),
      // Sprite fronte (avversario) e retro (proprio Pokémon in battaglia)
      sprite: {
        fronte: dati.sprites.front_default,
        retro: dati.sprites.back_default
      },
      // Mosse imparate salendo di livello: [{ nome, url, livello }] ordinate per livello.
      // Servirà in battaglia (F5) per scegliere le 4 mosse del Pokémon.
      mosse: estraiMosseLivello(dati.moves),
      // Marcatore di schema (6 ott 2026): forza il riscarico delle voci in
      // cache calcolate PRIMA del fix Gen 1-3 di estraiMosseLivello (vedi
      // sopra) — senza questo, chi aveva già salvato in locale le mosse
      // "sbagliate" (es. Mudkip Spaccaroccia lv6) se le terrebbe per sempre.
      schemaMosseGen123: 2,
      // Marcatore di schema (10 ott 2026): forza il riscarico delle voci in
      // cache salvate PRIMA dell'introduzione di evYield — altrimenti quei
      // Pokémon non darebbero mai EV finché la cache non si svuota da sola.
      schemaEvYield: true,
      // Abilità della specie: [{ nome, nascosta }] (nome = slug inglese, es.
      // "static"). Assegnata a caso alla creazione dell'istanza (vedi
      // creaIstanza in battle.js) — solo lo SLUG qui, nome/descrizione in
      // italiano si scaricano a parte con PokeAPI.getAbilita() (F9.4).
      abilita: (dati.abilities || []).map(a => ({ nome: a.ability.name, nascosta: !!a.is_hidden }))
    };
  }

  // Tasso di cattura ufficiale (0-255, da /pokemon-species/{id}, campo
  // capture_rate). Es. Moltres=3, Rattata=190. Serve alla formula di
  // cattura in battle.js: senza questo campo TUTTI i Pokémon avevano la
  // stessa difficoltà, leggendari inclusi (bug segnalato 13 agosto — un
  // Moltres lv60 catturato con la prima Ultra Ball). Fallback 45 (valore
  // "medio" di PokéAPI) se il fetch fallisce.
  async function fetchCatchRate(id) {
    try {
      const risposta = await fetchConRetry(`${BASE_URL}/pokemon-species/${id}`);
      if (!risposta.ok) return 45;
      const specie = await risposta.json();
      return (typeof specie.capture_rate === 'number') ? specie.capture_rate : 45;
    } catch (e) {
      return 45;
    }
  }

  // Solo Gen 1-3: niente dati di apprendimento dei giochi moderni (Spada/
  // Scudo, Scarlatto/Violetto, BDSP...), altrimenti un Pokémon imparava per
  // livello mosse/MN che nel gioco originale Gen 1-3 non avrebbe mai
  // imparato così (bug segnalato da Luca: Mudkip imparava Spaccaroccia al
  // livello 6, cosa vera SOLO nei remake moderni — in Rubino/Zaffiro/
  // Smeraldo/FireRed/LeafGreen Mudkip non lo impara affatto per livello).
  // Prendiamo il PRIMO version group Gen 1-3 disponibile in ordine di
  // preferenza (Smeraldo prima di tutti, coerente con l'ambientazione) e
  // SOLO quello: niente mix tra giochi/generazioni diverse.
  const GRUPPI_VERSIONE_GEN123 = [
    'emerald', 'firered-leafgreen', 'ruby-sapphire',
    'crystal', 'gold-silver', 'yellow', 'red-blue',
  ];

  // Estrae le mosse apprese per livello ("level-up") da UN SOLO version
  // group Gen 1-3 (vedi sopra), non dal minimo tra tutte le versioni.
  function estraiMosseLivello(mosse) {
    let gruppoScelto = null;
    for (const gruppo of GRUPPI_VERSIONE_GEN123) {
      const presente = mosse.some(voce =>
        voce.version_group_details.some(d =>
          d.move_learn_method.name === "level-up" && d.version_group.name === gruppo));
      if (presente) { gruppoScelto = gruppo; break; }
    }
    if (!gruppoScelto) return []; // non dovrebbe succedere (ID ≤ 386, sempre dati Gen 1-3)

    const risultato = mosse.flatMap(voce =>
      voce.version_group_details
        .filter(d => d.move_learn_method.name === "level-up"
                  && d.version_group.name === gruppoScelto)
        .map(d => ({
          nome: voce.move.name,
          url: voce.move.url,
          livello: d.level_learned_at
        }))
    );
    risultato.sort((a, b) => a.livello - b.livello);
    return risultato;
  }


  // ---- Funzione principale: scarica (o legge da cache) un Pokémon ----

  // Restituisce una Promise con i dati "snelli" del Pokémon richiesto.
  // Esempio d'uso:  const pika = await PokeAPI.getPokemon(25);
  async function getPokemon(id) {
    // Controllo del limite Gen 1–5
    if (!Number.isInteger(id) || id < ID_MIN || id > ID_MAX) {
      throw new Error(`[PokeAPI] ID ${id} non valido: ammessi solo ID da ${ID_MIN} a ${ID_MAX} (Gen 1-3).`);
    }

    const nelGioco = await dalPacco('pokemon', id);
    if (nelGioco) return nelGioco.dati;

    // 1) Proviamo prima la cache.
    // Se la voce in cache è "vecchia" (senza baseExp/catchRate o senza
    // abilita, aggiunto per le Abilità F9.4), la ignoriamo e riscarichiamo:
    // così la cache si aggiorna da sola.
    // Causa reale del bug "i Pokémon spariscono, non si risolve nemmeno
    // ricaricando" (segnalato da Luca, 9 ott 2026): se in PASSATO un fetch
    // andato storto (rete instabile, risposta troncata) aveva salvato in
    // cache uno sprite VUOTO (sprite.fronte/retro null), questo controllo
    // non lo notava mai — passava comunque la validazione, la cache
    // restava "valida per sempre" e impostaSpriteConCache in battle.js
    // riceveva un url vuoto ogni volta: niente da scaricare, niente da
    // ritentare, lo sprite restava bianco per sempre, anche ricaricando la
    // pagina (è lo stesso identico valore salvato in localStorage). Ora
    // uno sprite vuoto in cache forza un nuovo fetch, come se non fosse in
    // cache per niente.
    const inCache = leggiCache("pokemon_" + id);
    if (inCache && inCache.baseExp !== undefined && inCache.catchRate !== undefined &&
        inCache.abilita !== undefined && inCache.schemaMosseGen123 === 2 &&
        inCache.schemaEvYield === true &&
        inCache.sprite && inCache.sprite.fronte && inCache.sprite.retro) {
      console.log(`[PokeAPI] Pokémon #${id} (${inCache.nome}) letto dalla CACHE ✔`);
      return inCache;
    }

    // 2) Non in cache: fetch dall'API (+ tasso di cattura dalla specie)
    console.log(`[PokeAPI] Pokémon #${id} non in cache: lo scarico dall'API...`);
    const risposta = await fetchConRetry(`${BASE_URL}/pokemon/${id}`);
    if (!risposta.ok) {
      throw new Error(`[PokeAPI] Errore HTTP ${risposta.status} per il Pokémon #${id}`);
    }
    const datiCompleti = await risposta.json();
    const catchRate = await fetchCatchRate(id);

    // 3) Riduciamo i dati e salviamo in cache per le prossime volte
    const datiSnelli = riduciPokemon(datiCompleti);
    datiSnelli.catchRate = catchRate;
    scriviCache("pokemon_" + id, datiSnelli);
    console.log(`[PokeAPI] Pokémon #${id} (${datiSnelli.nome}) scaricato e salvato in cache ✔`);
    return datiSnelli;
  }

  // ---- Mosse: dettagli di una singola mossa (con cache) ----

  // Da una risposta completa di /move/{nome} estraiamo i campi utili.
  function riduciMossa(dati) {
    // Cerchiamo il nome italiano della mossa (PokéAPI lo fornisce!)
    const vocePerLingua = (dati.names || []).find(n => n.language.name === "it");
    const nomeIt = vocePerLingua
      ? vocePerLingua.name
      : dati.name.charAt(0).toUpperCase() + dati.name.slice(1);

    // Nome inglese "vero" (Title Case, es. "Razor Leaf"), utile per i
    // tooltip delle MT/MN e in futuro per far combaciare le mosse con gli
    // spritesheet delle animazioni (spesso nominati col nome inglese).
    const voceInglese = (dati.names || []).find(n => n.language.name === "en");
    const nomeEn = voceInglese
      ? voceInglese.name
      : dati.name.split("-").map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");

    const meta = dati.meta || {};

    return {
      nome: dati.name,                 // nome inglese "tecnico" (chiave)
      nomeIt: nomeIt,                  // nome italiano da mostrare
      nomeEn: nomeEn,                  // nome inglese "vero" da mostrare (tooltip MT)
      tipo: dati.type.name,            // es. "grass"
      classe: dati.damage_class ? dati.damage_class.name : "physical", // physical/special/status
      potenza: dati.power,             // null per le mosse di stato
      precisione: dati.accuracy,       // null = colpisce sempre
      ppMax: dati.pp || 10,
      // --- Campi per gli effetti in battaglia (F: motore mosse) ---
      priorita: dati.priority || 0,    // >0 = colpisce prima (Attacco Rapido ecc.)
      bersaglio: dati.target ? dati.target.name : "selected-pokemon", // "user" = se stesso
      // Categoria PokéAPI dell'effetto (es. "damage-raise" = Nitrocarica/
      // Pugno Aumento: danneggia l'AVVERSARIO ma il cambio statistica è
      // SEMPRE sull'utente, anche se "bersaglio" sopra dice "selected-pokemon"
      // — "bersaglio" lì descrive solo il danno, non il cambiStat. Letto in
      // battle.js/applicaCambiStat per decidere a chi va il cambio statistica
      // (bug segnalato da Luca: Nitrocarica alzava la Velocità del nemico).
      categoria: meta.category ? meta.category.name : null,
      // Effetto di stato inflitto (paralysis, sleep, poison, burn, freeze, confusion…)
      statoEffetto: (meta.ailment && meta.ailment.name && meta.ailment.name !== "none")
        ? meta.ailment.name : null,
      statoProbabilita: meta.ailment_chance || 0, // 0 = effetto garantito (mosse di stato pure)
      // Cambi di statistica: [{ stat: "attack", modifica: +1 }, …]
      cambiStat: (dati.stat_changes || []).map(s => ({ stat: s.stat.name, modifica: s.change })),
      cambiStatProbabilita: meta.stat_chance || 0,
      // Drenaggio/contraccolpo: % del danno inflitto che torna (positivo,
      // es. Assorbimento/Giga Prosciugo) o si sottrae (negativo, es.
      // Doppia Sfida/Testata) all'attaccante. 0 = nessun effetto.
      drain: meta.drain || 0,
      // Cura del %HP massimo per le mosse di stato pure (Rilassamento,
      // Riposo, Morso di Luna…). 0 = nessuna cura.
      healing: meta.healing || 0,
      // Mosse multi-colpo (Doppio Calcio, Attacco Furia, Osso Boomerang,
      // Spilloscuro…): numero minimo/massimo di colpi in un turno, da
      // PokéAPI meta.min_hits/max_hits. null per le mosse normali (1
      // colpo) — vedi _numeroColpi in js/battle.js, sess. 1 ott 2026
      // (richiesta di Luca: queste mosse colpivano una volta sola).
      minColpi: meta.min_hits || null,
      maxColpi: meta.max_hits || null
    };
  }

  // Restituisce i dettagli di una mossa. Si può passare il nome
  // (es. "tackle") oppure direttamente l'URL fornito da getPokemon.
  // Esempio d'uso:  const m = await PokeAPI.getMossa("tackle");
  async function getMossa(nome, url) {
    const nelGioco = await dalPacco('mosse', nome);
    if (nelGioco) return nelGioco;

    // 1) Cache (se "vecchia", cioè senza i campi priorita/nomeEn/drain/healing/
    //    minColpi aggiunti nel tempo, la ignoriamo e riscarichiamo: la cache
    //    si aggiorna da sola — altrimenti una mossa già scaricata PRIMA di
    //    un nuovo campo (es. minColpi, sess. 1 ott 2026) resterebbe per
    //    sempre senza, perché la cache non scade mai da sola).
    const inCache = leggiCache("mossa_" + nome);
    if (inCache && inCache.priorita !== undefined && inCache.nomeEn !== undefined &&
        inCache.drain !== undefined && inCache.healing !== undefined &&
        inCache.minColpi !== undefined && inCache.categoria !== undefined) return inCache;

    // 2) Fetch dall'API
    const indirizzo = url || `${BASE_URL}/move/${nome}`;
    const risposta = await fetchConRetry(indirizzo);
    if (!risposta.ok) {
      throw new Error(`[PokeAPI] Errore HTTP ${risposta.status} per la mossa "${nome}"`);
    }
    const datiCompleti = await risposta.json();

    // 3) Riduzione + cache
    const datiSnelli = riduciMossa(datiCompleti);
    scriviCache("mossa_" + nome, datiSnelli);
    console.log(`[PokeAPI] Mossa "${nome}" scaricata e salvata in cache ✔`);
    return datiSnelli;
  }

  // ---- Abilità: nome italiano + descrizione di una singola abilità (F9.4) ----

  function riduciAbilita(dati, nomeSlug) {
    const vocePerLingua = (dati.names || []).find(n => n.language.name === "it");
    const nomeIt = vocePerLingua
      ? vocePerLingua.name
      : nomeSlug.split("-").map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");

    // La descrizione "flavor" (frase breve, tipo Pokédex) è più spesso
    // disponibile in italiano rispetto a effect_entries (quasi sempre solo
    // inglese) — usiamo quella, con fallback inglese se proprio manca.
    const testi = dati.flavor_text_entries || [];
    const testoIt = testi.find(t => t.language.name === "it");
    const testoEn = testi.find(t => t.language.name === "en");
    const scelto = testoIt || testoEn;
    const descrizione = scelto
      ? scelto.flavor_text.replace(/[\n\f\r]+/g, " ").replace(/\s+/g, " ").trim()
      : "";

    return { nome: nomeSlug, nomeIt, descrizione };
  }

  // Restituisce { nome, nomeIt, descrizione } per una singola abilità.
  // Esempio d'uso:  const a = await PokeAPI.getAbilita("static");
  async function getAbilita(nome) {
    const nelGioco = await dalPacco('abilita', nome);
    if (nelGioco) return nelGioco;

    const inCache = leggiCache("abilita_" + nome);
    if (inCache) return inCache;

    const risposta = await fetchConRetry(`${BASE_URL}/ability/${nome}`);
    if (!risposta.ok) {
      throw new Error(`[PokeAPI] Errore HTTP ${risposta.status} per l'abilità "${nome}"`);
    }
    const datiCompleti = await risposta.json();

    const datiSnelli = riduciAbilita(datiCompleti, nome);
    scriviCache("abilita_" + nome, datiSnelli);
    console.log(`[PokeAPI] Abilità "${nome}" scaricata e salvata in cache ✔`);
    return datiSnelli;
  }

  // ---- Evoluzioni: a che livello (e in cosa) si evolve un Pokémon ----

  // Estrae l'ID numerico da un URL PokéAPI (es. ".../pokemon-species/2/" → 2)
  function idDaUrl(url) {
    const pezzi = url.split("/").filter(p => p !== "");
    return parseInt(pezzi[pezzi.length - 1], 10);
  }

  // Restituisce { id, nome, livello } se il Pokémon si evolve salendo
  // di livello, altrimenti { nessuna: true }. Tutto in cache.
  // Nota: per ora gestiamo SOLO le evoluzioni per livello (le evoluzioni
  // con pietre, scambi o amicizia arriveranno più avanti).
  async function getEvoluzione(id) {
    const nelGioco = await dalPacco('pokemon', id);
    if (nelGioco) return nelGioco.evo;

    // 1) Cache
    const inCache = leggiCache("evo_" + id);
    if (inCache) return inCache;

    // 2) Specie → URL della catena evolutiva
    const rispostaSpecie = await fetchConRetry(`${BASE_URL}/pokemon-species/${id}`);
    if (!rispostaSpecie.ok) {
      throw new Error(`[PokeAPI] Errore HTTP ${rispostaSpecie.status} per la specie #${id}`);
    }
    const specie = await rispostaSpecie.json();

    // 3) Catena evolutiva completa
    const rispostaCatena = await fetchConRetry(specie.evolution_chain.url);
    if (!rispostaCatena.ok) {
      throw new Error(`[PokeAPI] Errore HTTP ${rispostaCatena.status} per la catena evolutiva di #${id}`);
    }
    const catena = await rispostaCatena.json();

    // 4) Troviamo il nodo della catena che corrisponde al NOSTRO Pokémon
    function trovaNodo(nodo) {
      if (idDaUrl(nodo.species.url) === id) return nodo;
      for (const figlio of nodo.evolves_to) {
        const trovato = trovaNodo(figlio);
        if (trovato) return trovato;
      }
      return null;
    }
    const nodo = trovaNodo(catena.chain);

    // 5) Cerchiamo un'evoluzione per livello (entro il limite Gen 1-5)
    let risultato = { nessuna: true };
    if (nodo) {
      for (const evoluzione of nodo.evolves_to) {
        const idEvo = idDaUrl(evoluzione.species.url);
        if (idEvo < ID_MIN || idEvo > ID_MAX) continue; // niente Gen 6+
        const dettaglio = (evoluzione.evolution_details || []).find(
          d => d.trigger && d.trigger.name === "level-up" && d.min_level
        );
        if (dettaglio) {
          risultato = {
            id: idEvo,
            nome: evoluzione.species.name,
            livello: dettaglio.min_level
          };
          break;
        }
      }
    }

    scriviCache("evo_" + id, risultato);
    console.log(`[PokeAPI] Evoluzione di #${id}:`,
      risultato.nessuna ? "nessuna (per livello)" : `#${risultato.id} al Lv.${risultato.livello}`);
    return risultato;
  }

  // ---- Pokédex: altezza/peso/categoria/descrizione di una specie (F: Pokédex) ----

  function riduciPokedexEntry(pokemon, specie) {
    const testi = specie.flavor_text_entries || [];
    const testoIt = testi.find(t => t.language.name === "it");
    const testoEn = testi.find(t => t.language.name === "en");
    const scelto = testoIt || testoEn;
    const descrizione = scelto
      ? scelto.flavor_text.replace(/[\n\f\r]+/g, " ").replace(/\s+/g, " ").trim()
      : "";
    const genPerLingua = (specie.genera || []).find(g => g.language.name === "it")
      || (specie.genera || []).find(g => g.language.name === "en");
    return {
      altezza: (pokemon.height || 0) / 10,   // decimetri → metri
      peso: (pokemon.weight || 0) / 10,      // ettogrammi → kg
      categoria: genPerLingua ? genPerLingua.genus : "",
      descrizione,
    };
  }

  // Restituisce { altezza (m), peso (kg), categoria, descrizione } per la
  // scheda Pokédex di una specie. In cache separata da getPokemon perché
  // getPokemon tiene solo i dati "di battaglia" (niente altezza/peso/testo,
  // inutili lì e ingombranti su 386 specie in localStorage).
  async function getPokedexEntry(id) {
    const nelGioco = await dalPacco('pokemon', id);
    if (nelGioco) return nelGioco.dex;

    const inCache = leggiCache("pokedex_" + id);
    if (inCache) return inCache;
    const [rPokemon, rSpecie] = await Promise.all([
      fetch(`${BASE_URL}/pokemon/${id}`),
      fetch(`${BASE_URL}/pokemon-species/${id}`),
    ]);
    if (!rPokemon.ok || !rSpecie.ok) {
      throw new Error(`[PokeAPI] Errore HTTP per la scheda Pokédex #${id}`);
    }
    const [pokemon, specie] = await Promise.all([rPokemon.json(), rSpecie.json()]);
    const voce = riduciPokedexEntry(pokemon, specie);
    scriviCache("pokedex_" + id, voce);
    return voce;
  }

  // Svuota tutta la cache PokéAPI (utile per i test).
  // Da console: PokeAPI.svuotaCache()
  function svuotaCache() {
    const daRimuovere = [];
    for (let i = 0; i < localStorage.length; i++) {
      const chiave = localStorage.key(i);
      if (chiave.startsWith(PREFISSO_CACHE)) daRimuovere.push(chiave);
    }
    daRimuovere.forEach(k => localStorage.removeItem(k));
    console.log(`[PokeAPI] Cache svuotata (${daRimuovere.length} voci rimosse).`);
  }

  // Esponiamo solo le funzioni pubbliche del modulo
  return { getPokemon, getMossa, getAbilita, getEvoluzione, getPokedexEntry, svuotaCache };

})();
