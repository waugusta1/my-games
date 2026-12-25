const fs=require('fs');const J=n=>JSON.parse(fs.readFileSync('node_modules/wordlist-english/'+n+'.json'));const src=fs.readFileSync('gen.js','utf8');const BAD=eval(src.match(/const BAD=(\/.*\/);/)[1]);
const T=JSON.parse(fs.readFileSync('thread.json'));console.log(T.filter(t=>t[2].length<4).map(t=>t[0]+t[2].length)+'');
const D={};for(const k of[10,20,35,40])for(const f of['english-words-'+k,'american-words-'+k])for(const w of J(f))if(/^[a-z]{4,7}$/.test(w)&&!BAD.test(w))(D[w.length]=D[w.length]||new Set()).add(w);
const o={};for(const n in D)o[n]=[...D[n]].sort().join('');fs.writeFileSync('threaddic.json',JSON.stringify(o));console.log(JSON.stringify(o).length)
