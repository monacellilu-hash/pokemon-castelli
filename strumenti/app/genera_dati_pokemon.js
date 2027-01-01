/* genera_dati_pokemon.js — scarica UNA volta i dati da PokéAPI e li mette dentro al gioco,
   così si gioca senza internet. Usa le stesse funzioni di js/pokeapi.js: stessi identici dati.
   Uso (dalla cartella del progetto):  node strumenti/app/genera_dati_pokemon.js
   Scrive: dati/pokeapi/{pokemon,mosse,abilita}.json  e  sprites/pokemon_lotta/{fronte,retro}/ID.png */
const fs = require('fs'), vm = require('vm'), path = require('path');
const memoria = {};                       // finto localStorage
const inVolo = {};                        // ogni indirizzo si scarica una volta sola
let attivi = 0; const coda = [];
async function turno(f) {                 // al massimo 8 richieste insieme
  if (attivi >= 8) await new Promise(r => coda.push(r));
  attivi++;
  try { return await f(); } finally { attivi--; const p = coda.shift(); if (p) p(); }
}
const scarica = url => inVolo[url] || (inVolo[url] = turno(async () => {
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(url); if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch (e) { /* riprova */ }
    await new Promise(r => setTimeout(r, 500 * (i + 1)));
  }
  throw new Error('non scaricato: ' + url);
}));
const fetchGioco = async url => { const b = await scarica(url.replace(/\/$/, '')); return { ok: true, status: 200, json: async () => JSON.parse(b) }; };
const ctx = vm.createContext({
  fetch: fetchGioco, setTimeout, console: { log() {}, warn: console.warn },
  localStorage: { getItem: k => memoria[k] || null, setItem: (k, v) => { memoria[k] = v; } },
});
const API = vm.runInContext(fs.readFileSync('js/pokeapi.js', 'utf8') + '\nPokeAPI', ctx);

(async () => {
  const pokemon = {}, slug = new Set(), abi = new Set();
  await Promise.all(Array.from({ length: 386 }, (_, i) => i + 1).map(async id => {
    const [p, evo, dex] = await Promise.all([API.getPokemon(id), API.getEvoluzione(id), API.getPokedexEntry(id)]);
    if (!p.sprite.fronte || !p.sprite.retro || !p.mosse.length) throw new Error('dati incompleti per ' + id);
    for (const [lato, url] of Object.entries(p.sprite)) {
      const f = `sprites/pokemon_lotta/${lato}/${id}.png`;
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, await scarica(url));
      p.sprite[lato] = f;
    }
    p.mosse.forEach(m => slug.add(m.nome)); p.abilita.forEach(a => abi.add(a.nome));
    pokemon[id] = { dati: p, evo, dex };
  }));
  // Mosse: quelle per livello + ogni nome di mossa citato nel gioco (MT, squadre, animazioni…)
  const indice = JSON.parse(await scarica('https://pokeapi.co/api/v2/move?limit=2000')).results.map(m => m.name);
  const testo = ['js', 'dati'].flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(`${d}/${f}`, 'utf8'))).join('\n');
  const citate = new Set(testo.match(/[a-z]+(?:-[a-z]+)*/g));
  indice.forEach(n => { if (citate.has(n)) slug.add(n); });
  const mosse = {}, abilita = {};
  await Promise.all([...slug].map(async n => { mosse[n] = await API.getMossa(n); }));
  await Promise.all([...abi].map(async n => { abilita[n] = await API.getAbilita(n); }));
  // url delle mosse: non serve più, pesa e basta
  Object.values(pokemon).forEach(v => v.dati.mosse.forEach(m => delete m.url));
  const ordina = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a < b ? -1 : 1));
  fs.mkdirSync('dati/pokeapi', { recursive: true });
  for (const [n, o] of Object.entries({ pokemon, mosse: ordina(mosse), abilita: ordina(abilita) })) {
    fs.writeFileSync(`dati/pokeapi/${n}.json`, JSON.stringify(o));
    console.log(n, Object.keys(o).length, Math.round(fs.statSync(`dati/pokeapi/${n}.json`).size / 1024) + ' KB');
  }
})().catch(e => { console.error(e); process.exit(1); });
