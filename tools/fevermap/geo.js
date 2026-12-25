const fs=require('fs'),tj=require('topojson-client'),ts=require('topojson-simplify');
const w=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json')),RG=require('./regions.js');
const W=2000,X0=-169,mil=la=>1.25*Math.log(Math.tan(Math.PI/4+.4*la*Math.PI/180)),S=W/(2*Math.PI),YT=mil(80)*S;
const H=Math.round((mil(80)-mil(-57))*S);
const px=lo=>(lo-X0)/360*W,py=la=>YT-mil(la)*S;
// de-quantize
let topo={type:'Topology',objects:{},arcs:w.arcs.map(a=>{let x=0,y=0;return a.map(p=>{x+=p[0];y+=p[1];return[x*w.transform.scale[0]+w.transform.translate[0],y*w.transform.scale[1]+w.transform.translate[1]]})})};
const gs=w.objects.countries.geometries,by={};gs.forEach(g=>by[g.properties.name]=g);
const polys=g=>g.type==='Polygon'?[g.arcs]:g.arcs;
// French Guiana sits inside France: move polygons by position
const ringLL=r=>r.flatMap(i=>i<0?topo.arcs[~i].slice().reverse():topo.arcs[i]);
const cen=p=>{const q=ringLL(p[0]);return[q.reduce((s,a)=>s+a[0],0)/q.length,q.reduce((s,a)=>s+a[1],0)/q.length]};
const out=[];const used=new Set();
for(const r of RG){let P=[];for(const m of r.m){if(!by[m]){console.log('missing',m);continue}used.add(m);for(const p of polys(by[m]))P.push([p,cen(p)])}r.P=P}
const get=i=>RG.find(r=>r.id===i);
const mv=(a,b,f)=>{const A=get(a),B=get(b),k=A.P.filter(q=>f(q[1]));A.P=A.P.filter(q=>!f(q[1]));B.P.push(...k);console.log('move',a,b,k.length)};
mv('fra','ven',q=>q[0]<-50&&q[1]<8&&q[1]>0);mv('fra','car',q=>q[0]<-55&&q[1]>10);get('fra').P=get('fra').P.filter(q=>q[1][1]>40);
mv('rus','ukr',q=>q[0]>32&&q[0]<36.8&&q[1]>44&&q[1]<46.3);
get('usa').P=get('usa').P.filter(q=>!(q[1][1]<16));
get('ben').P=get('ben').P.filter(q=>q[1][1]>45);get('ibe').P=get('ibe').P.filter(q=>q[1][0]>-12&&q[1][1]>34);const geoms=RG.map(r=>({type:'MultiPolygon',arcs:r.P.map(q=>q[0]),properties:{}}));
topo.objects.r={type:'GeometryCollection',geometries:geoms};
topo.objects.m={type:'GeometryCollection',geometries:RG.map((r,i)=>tj.mergeArcs(topo,[geoms[i]]))};
delete topo.objects.r;
const nb=tj.neighbors(topo.objects.m.geometries);
// project in place
const flat=topo.arcs.map(a=>a.map(p=>[p[0],p[1]]));
topo.arcs=topo.arcs.map(a=>a.map(p=>[px(p[0]),py(Math.max(-80,p[1]))]));
let pre=ts.presimplify(topo);const sim=ts.simplify(pre,.22);
const f1=v=>Math.round(v*10);
const enc=(pts,close)=>{let s='',lx=0,ly=0;pts.forEach((p,i)=>{const x=f1(p[0]),y=f1(p[1]);if(!i)s+='M'+x+' '+y+'l';else if(x!==lx||y!==ly){const dx=x-lx,dy=y-ly;s+=(s.endsWith('l')||dx<0?'':' ')+dx+(dy<0?'':' ')+dy}lx=x;ly=y});return s.endsWith('l')?'':s+(close?'z':'')};
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return Math.abs(a/2)};
const uw=q=>{const o=[q[0].slice()];for(let i=1;i<q.length;i++){let x=q[i][0];while(x-o[i-1][0]>W/2)x-=W;while(x-o[i-1][0]<-W/2)x+=W;o.push([x,q[i][1]])}const mx=o.reduce((s,a)=>s+a[0],0)/o.length;const sh=mx<-4?W:mx>W+4?-W:0;return o.map(a=>[a[0]+sh,a[1]])};const fine=[];
RG.forEach((r,i)=>{const g=sim.objects.m.geometries[i];let d='',bb=[1e9,1e9,-1e9,-1e9],n=0;const F=[];const rr=(t,k)=>k.flatMap((j,z)=>{const a=j<0?t.arcs[~j].slice().reverse():t.arcs[j];return z?a.slice(1):a});
 for(const p of g.arcs)p.forEach((ring,ri)=>{let q=uw(rr(sim,ring));const fq=uw(rr(topo,ring));F.push(fq);if(area(q)<.35&&p.length===1&&g.arcs.length>1)return;const e=enc(q.slice(0,-1),1);if(e){d+=e;n+=q.length;for(const a of q){bb=[Math.min(bb[0],a[0]),Math.min(bb[1],a[1]),Math.max(bb[2],a[0]),Math.max(bb[3],a[1])]}}});
 r.d=d;r.bb=bb.map(v=>+v.toFixed(1));r.nb=nb[i];fine.push(F);r.h=[+px(r.hub[0]).toFixed(1),+py(r.hub[1]).toFixed(1)];r.p=r.port?[+px(r.port[0]).toFixed(1),+py(r.port[1]).toFixed(1)]:0});
// borders between regions (not coast)
const bm=tj.mesh(sim,sim.objects.m,(a,b)=>a!==b);let bd='';for(const l of bm.coordinates)bd+=enc(l);
// country lines inside regions, drawn into the picture
topo.objects.c={type:'GeometryCollection',geometries:gs.filter(g=>used.has(g.properties.name))};
const cm=tj.mesh(topo,topo.objects.c,(a,b)=>a!==b).coordinates;
fs.writeFileSync('geo.json',JSON.stringify({W,H,YT,S,X0,bd,r:RG.map(r=>({id:r.id,n:r.n,pop:r.pop,T:r.T,W:r.W,w:r.w,air:r.air,h:r.h,p:r.p,nb:r.nb,bb:r.bb,d:r.d}))}));
fs.writeFileSync('fine.json',JSON.stringify({fine,cm}));
console.log(W,H,RG.length,'paths',RG.reduce((s,r)=>s+r.d.length,0),'bd',bd.length);
console.log('unused',gs.map(g=>g.properties.name).filter(n=>!used.has(n)).join('|'));
console.log(RG.filter(r=>!r.nb.length).map(r=>r.id).join(' '));
