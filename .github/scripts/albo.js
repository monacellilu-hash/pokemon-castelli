// Albo d'oro mondiale dei campioni della Lega.
// Eseguito da .github/workflows/albo-campioni.yml quando qualcuno apre una issue
// col titolo "[Campione] ...". Legge il blocco ```json del corpo, lo VALIDA
// (niente fiducia cieca: è testo scritto da chiunque), e aggiunge la voce a
// campioni/albo.json. Scrive in GITHUB_OUTPUT l'esito per il commento finale.
const fs = require('fs');

const ev = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
const issue = ev.issue;
const FILE = 'campioni/albo.json';
const MAX_VOCI = 500;

function esito(ok, messaggio) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `ok=${ok}\nmessaggio<<EOF\n${messaggio}\nEOF\n`);
  process.exit(0);
}
// Testo "pulito": solo lettere, numeri, spazi e pochi segni, lunghezza limitata.
function pulisci(t, max) {
  return String(t == null ? '' : t).normalize('NFC')
    .replace(/[^\p{L}\p{N} .'\-_]/gu, '').trim().slice(0, max);
}

const m = (issue.body || '').match(/```json\s*([\s\S]*?)```/);
if (!m) esito(false, 'Non trovo il blocco JSON nella issue: usa il pulsante del gioco per crearla.');
let d;
try { d = JSON.parse(m[1]); } catch (e) { esito(false, 'Il blocco JSON non è valido.'); }

// Il nome GitHub dichiarato nel gioco deve essere quello di chi ha aperto la issue:
// così nessuno può iscrivere un altro account (la issue la apre l'utente loggato).
if (String(d.github || '').toLowerCase() !== String(issue.user.login).toLowerCase()) {
  esito(false, 'Il nome GitHub dichiarato nel gioco non coincide con chi ha aperto la issue: accedi nel gioco col tuo account.');
}
const nome = pulisci(d.nome, 20);
if (!nome) esito(false, 'Nome mancante o non valido.');
const squadra = (Array.isArray(d.squadra) ? d.squadra : []).slice(0, 6).map(p => ({
  id: Math.trunc(Number(p.id)),
  nome: pulisci(p.nome, 20),
  livello: Math.trunc(Number(p.livello)),
}));
if (!squadra.length) esito(false, 'Squadra mancante.');
for (const p of squadra) {
  if (!(p.id >= 1 && p.id <= 386)) esito(false, 'Pokémon non valido nella squadra (solo ID 1-386).');
  if (!(p.livello >= 1 && p.livello <= 100)) esito(false, 'Livello non valido nella squadra.');
  if (!p.nome) esito(false, 'Nome Pokémon non valido.');
}

const voce = {
  github: issue.user.login,                       // chi ha aperto la issue (non falsificabile)
  nome,
  rivale: pulisci(d.rivale, 20),
  difficolta: pulisci(d.difficolta, 12),
  vittorie: Math.max(1, Math.min(999, Math.trunc(Number(d.vittorie)) || 1)),
  data: new Date().toISOString().slice(0, 10),    // la data la mette il server, non il gioco
  squadra,
};

const albo = JSON.parse(fs.readFileSync(FILE, 'utf8'));
// Una sola voce per account GitHub: una nuova iscrizione aggiorna la precedente.
const i = albo.campioni.findIndex(c => c.github === voce.github);
if (i >= 0) albo.campioni[i] = voce; else albo.campioni.push(voce);
albo.campioni = albo.campioni.slice(-MAX_VOCI);
fs.writeFileSync(FILE, JSON.stringify(albo, null, 2) + '\n');
esito(true, i >= 0 ? `Voce di @${voce.github} aggiornata.` : `Benvenuto nell'Albo d'oro, ${nome}!`);
