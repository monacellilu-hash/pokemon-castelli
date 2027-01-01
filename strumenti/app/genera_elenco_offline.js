/* genera_elenco_offline.js — scrive app/elenco.json: tutti i file da copiare sul telefono
   per giocare senza internet, con peso e impronta (così si riscaricano solo i cambiati).
   DA RILANCIARE PRIMA DI OGNI PUSH:  node strumenti/app/genera_elenco_offline.js
   Con --controlla non scrive: dice solo se l'elenco è vecchio (esce con 1). */
const fs = require('fs'), crypto = require('crypto'), { execSync } = require('child_process');
const tutti = execSync('git ls-files -z --cached --others --exclude-standard', { maxBuffer: 1e9 }).toString().split('\0').filter(f => f && fs.existsSync(f));
// Solo cartelle del gioco, senza copie di lavoro, sorgenti di Tiled (.tmx) e grafica mai usata.
const gioco = tutti.filter(f => (/^(js|dati|lib|sprites|app|campioni)\//.test(f) || /^(index\.html|installa\.html|style\.css|stile-lotta\.css|palestra_roccia\.webp)$/.test(f))
  && !/^sprites\/(maps_tiled\/backup|pokemon_icons_gen3)\//.test(f) && !/\.tmx$|^app\/elenco\.json$/.test(f));
const testi = gioco.filter(f => /\.(js|html|css|tmj|tsj|tsx|json|world)$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const nomeUsato = f => { const n = f.split('/').pop(); return testi.includes(n) || testi.includes(encodeURIComponent(n)); };
const scelti = gioco.filter(f => !/^sprites\/PNG\//.test(f) || nomeUsato(f)).sort();
const file = scelti.map(f => { const b = fs.readFileSync(f); return [f, b.length, crypto.createHash('sha1').update(b).digest('hex').slice(0, 10)]; });
// Prima le cose piccole e indispensabili (codice e dati), poi grafica e musica
file.sort((a, b) => /^sprites/.test(a[0]) - /^sprites/.test(b[0]));
const nuovo = '{"file":[\n' + file.map(f => JSON.stringify(f)).join(',\n') + '\n]}\n';
if (process.argv.includes('--controlla')) {
  const ok = fs.existsSync('app/elenco.json') && fs.readFileSync('app/elenco.json', 'utf8') === nuovo;
  console.log(ok ? 'elenco aggiornato' : 'ELENCO VECCHIO: rilancia genera_elenco_offline.js'); process.exit(ok ? 0 : 1);
}
fs.writeFileSync('app/elenco.json', nuovo);
console.log(file.length, 'file,', Math.round(file.reduce((s, f) => s + f[1], 0) / 1048576), 'MB');
