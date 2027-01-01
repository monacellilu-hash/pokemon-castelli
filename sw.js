/* sw.js — fa funzionare il gioco SENZA INTERNET (1 gen 2027).
   Non fa NULLA finché il giocatore non scarica il gioco da Opzioni → Gioca offline
   (js/app-offline.js): chi gioca normalmente dal sito non nota alcuna differenza.
   Dopo lo scaricamento: con la rete vince sempre il file del sito (così gli
   aggiornamenti arrivano subito), senza rete si usa la copia sul telefono. */
const MAGAZZINO = 'castelli-offline';
const ATTESA_MS = 4000;       // rete troppo lenta: dopo 4 secondi si usa la copia
let attivo = null;            // null = ancora da controllare
let reteLentaFino = 0;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'ricontrolla') attivo = null; });

// Stessa identica regola di chiaveFile() in js/app-offline.js: niente "?v=…" e
// nomi codificati in un modo solo (spazi, parentesi, accenti).
function chiave(indirizzo) {
  const u = new URL(indirizzo);
  let p = u.pathname;
  if (p.endsWith('/')) p += 'index.html';
  try { p = p.split('/').map(s => encodeURIComponent(decodeURIComponent(s))).join('/'); } catch (e) { /* resta com'è */ }
  return u.origin + p;
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || u.searchParams.has('scarico')) return;
  if (!u.href.startsWith(self.registration.scope)) return;
  if (attivo === false) return;
  e.respondWith(rispondi(e, r));
});

async function rispondi(e, r) {
  if (attivo === null) attivo = await caches.has(MAGAZZINO);
  if (!attivo) return fetch(r);
  const magazzino = await caches.open(MAGAZZINO), k = chiave(r.url);
  const copia = await magazzino.match(k);
  if (!copia) return fetch(r);
  if (!self.navigator.onLine || Date.now() < reteLentaFino) return adatta(r, copia);

  const rete = fetch(r).then(async risposta => {
    // File cambiato sul sito: aggiorna anche la copia (mai i pezzi parziali dell'audio)
    if (risposta.status === 200) {
      const etag = risposta.headers.get('etag');
      if (!etag || etag !== copia.headers.get('etag')) await magazzino.put(k, risposta.clone()).catch(() => {});
    }
    return risposta;
  });
  e.waitUntil(rete.catch(() => {}));
  let sveglia;
  const scaduto = new Promise(ok => { sveglia = setTimeout(() => ok(null), ATTESA_MS); });
  try {
    const risposta = await Promise.race([rete, scaduto]);
    if (!risposta) reteLentaFino = Date.now() + 30000;
    return risposta && risposta.status < 500 ? risposta : adatta(r, copia);
  } catch (err) {
    return adatta(r, copia);
  } finally { clearTimeout(sveglia); }
}

// La musica si chiede "a pezzi" (Range): senza questa risposta 206 il brano non
// riparte dal punto giusto quando gira in tondo.
async function adatta(r, copia) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return copia;
  const dati = await copia.blob(), n = dati.size;
  const da = m[1] ? +m[1] : Math.max(0, n - +m[2]);
  const a = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (da > a) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(dati.slice(da, a + 1), {
    status: 206,
    headers: {
      'Content-Type': copia.headers.get('content-type') || 'application/octet-stream',
      'Content-Range': `bytes ${da}-${a}/${n}`, 'Content-Length': String(a - da + 1), 'Accept-Ranges': 'bytes',
    },
  });
}
