// gira tutte le mosse senza browser: quanto durano, chi si blocca
import fs from 'fs';
const m=new WebAssembly.Module(fs.readFileSync(process.argv[2]||'out/motore.wasm'));const imp={env:{}};for(const i of WebAssembly.Module.imports(m)){console.log('import',i.name,i.kind);imp.env[i.name]=()=>0}
const nomi=fs.readFileSync('/home/user/pret/pokeemerald/include/constants/moves.h','utf8').match(/#define MOVE_\w+\s+\d+/g).map(l=>l.split(/\s+/)).reduce((o,l)=>(o[l[2]]??=l[1].slice(5),o),{});
let I;const nuovo=()=>{I=new WebAssembly.Instance(m,imp).exports};let ko=[],dur=[];nuovo();
for(let n=1;n<=354;n++)for(const [a,d] of [[0,1],[1,0]])for(const t of [0,1]){try{I.ms_posto(0,68,147,75,60,60);I.ms_posto(1,165,33,60,45,45);I.ms_posto(2,-1,0,64,64,64);I.ms_posto(3,-1,0,64,64,64);I.ms_posto(4,0,0,64,64,64);I.ms_init(0,1234+n);I.ms_avvia(0,n,a,d,t,40,80,100,0,0);let f=0;while(I.ms_passo()&&f<1500)f++;if(f>=1500)ko.push([nomi[n],a,t,'INFINITA']);if(!t&&!a)dur.push([nomi[n],f]);const h=I.ms_nascosti();if(h&&!a&&!t)ko.push([nomi[n],a,t,'nascosto '+h]);}catch(e){ko.push([nomi[n],a,t,String(e.message).slice(0,60)]);nuovo();}}
console.log(ko.length,ko.map(k=>k.join(' ')).join('\n'));dur.sort((a,b)=>b[1]-a[1]);console.log(dur.slice(0,20).join(' '),'mediana',dur[dur.length>>1]);
