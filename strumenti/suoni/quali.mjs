// Quali effetti usa ogni mossa: scrive usati.json per build.py
import fs from 'fs';
const m=new WebAssembly.Module(fs.readFileSync(new URL('../../js/motore-smeraldo.wasm',import.meta.url)));const imp={env:{}};for(const i of WebAssembly.Module.imports(m))imp.env[i.name]=()=>0;
let I;const n=()=>{I=new WebAssembly.Instance(m,imp).exports};n();const se={},cry={};let max=0,err=0;
for(const [tab,N] of [[0,354],[1,8],[2,20]])for(let k=tab?0:1;k<=N;k++)for(const [a,d] of [[0,1],[1,0]])for(const t of [0,1])try{for(let b=0;b<5;b++)I.ms_posto(b,b<2?[68,165][b]:-1,[147,33][b]||0,64,60,60);I.ms_posto(4,0,0,64,64,64);I.ms_init(0,7+k);I.ms_avvia(tab,k,a,d,t,40,80,100,0,0);let f=0;while(I.ms_passo()&&f++<1500){const v=new Int16Array(I.memory.buffer,I.ms_suoni(),65);max=Math.max(max,v[0]);for(let i=0;i<v[0];i++){const c=v[1+2*i];if(c>=0x1000&&c!=0x2000)(cry[c]??=new Set).add(tab+':'+k);else (se[c]??=new Set).add(tab+':'+k)}}}catch(e){err++;n()}
fs.writeFileSync('usati.json',JSON.stringify(Object.keys(se).map(Number)));console.log(Object.keys(se).length,'max per frame',max,'err',err);for(const c in cry)console.log((c-0x1000)>>4,c&15,[...cry[c]].join(' '));
