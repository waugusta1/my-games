/* Blocks in 3D. ssVox knows the shape and the pictures of every block; its mesh() turns one 128 x 128 tile into triangles.
   The page uses the picture list, the workers build the meshes. */
var ssVox=(M,MAP)=>{
/* ---- pictures: 0-511 are the map's own, seen from above. 512 and up are extra ones for sides and cut-out plants ---- */
const ext=[],xi=new Map(),X=(k,i=0)=>{let r=xi.get(k+i);return r===undefined?-1:r},addX=(k,i=0)=>{xi.set(k+i,512+ext.length);ext.push([k,i])};
const SIDE=new Set(['work','chest','barrel','shelf','hay','spike','lamp','tgt','obs','disp','pist','hop','cake','rep']),CUTP=new Set(['l','glass','grate','web','rail','lily','crop','flower','tuft','spike','fire']);
M.forEach((m,i)=>{if(!m)return;if(m[1]==='o')addX('bark',i);if(SIDE.has(m[1]))addX('side',i);if(CUTP.has(m[1]))addX('cut',i);if(m[1]==='door'){addX('dlo',i);addX('dup',i)}if(m[1]==='bed')addX('beds',i)});
for(const k of['gside','podside','mycside','snside','cnside','wnside','ladder','vine','lichen','sculkv','torch','soultorch','rtorch','ctorch','lantern','slantern','chain','logfire','fern','sapling','stem2','mushr','mushb','front','frontlit','chestf','wires','flame','sflame','roots','wroots','weep','twist','cluster','dripv','lever','bigfern','sunf','bone'])addX(k);
const ID={};M.forEach((m,i)=>{if(m&&!(m[0] in ID))ID[m[0]]=i});const G=(n,d='stone')=>ID[n]!==undefined?ID[n]:ID[d];
const SW=1<<13,GLOW=1<<14,WAVE=1<<15;
/* ---- what one block is ---- */
/* k: 0 nothing, 1 full block, 2 full with holes (leaves, glass), 3 water, 4 boxes, 5 crossed planes, 6 flat on a wall or floor.
   t: [top, bottom, north, south, west, east]. fo: hides what is behind it. lo: stops light. em: how much light it gives. so: you bump into it. g: 0 solid 1 with holes 2 plant 4 see-through */
const DEF=[],di=new Map();
const six=(t,b,s)=>[t,b===undefined?t:b,s===undefined?t:s,s===undefined?t:s,s===undefined?t:s,s===undefined?t:s];
const IA=/(_door|_trapdoor|_fence_gate|_button|_pressure_plate|^lever|^chest|^trapped_chest|^ender_chest|^bell)$/;const add=(n,d)=>{d.n=n;if(d.k===4&&IA.test(n.split('|')[0])){d.ia=1;d.g=2}d.em=d.em||0;d.so=d.so===undefined?(d.k===1||d.k===2||d.k===4?1:0):d.so;d.fo=d.k===1?1:0;d.lo=d.lo===undefined?d.fo:d.lo;d.at=d.at||0;d.g=d.g||0;const i=DEF.length;DEF.push(d);di.set(n,i);return i};
add('air',{k:0});
const OP={north:'south',south:'north',west:'east',east:'west',up:'down',down:'up'},FI={up:0,down:1,north:2,south:3,west:4,east:5};
const baseMat=(n,suf)=>{const b=n.replace(suf,'').replace(/^waxed_/,''),T=[b,b+'_planks',b+'s',b+'_block',b.replace(/_brick$/,'_bricks'),b.replace(/_tile$/,'_tiles')];for(const q of T)if(MAP[q]>0&&!/st|door/.test((M[MAP[q]]||[])[1]))return MAP[q];return 0};
const WOOD=/^(oak|spruce|birch|jungle|acacia|dark_oak|mangrove|cherry|bamboo|pale_oak|poplar|crimson|warped)_/;
const woodOf=n=>{const m=WOOD.exec(n);return m?G(m[1]+'_planks','oak_planks'):G('oak_planks')},tileOf=(n,d)=>MAP[n]>0?MAP[n]:G(d);
const COL=/^(white|light_gray|gray|black|brown|red|orange|yellow|lime|green|cyan|light_blue|blue|purple|magenta|pink)_/;
const rotB=(b,f)=>{const[x0,y0,z0,x1,y1,z1]=b;return f==='south'?[16-x1,y0,16-z1,16-x0,y1,16-z0]:f==='west'?[z0,y0,16-x1,z1,y1,16-x0]:f==='east'?[16-z1,y0,x0,16-z0,y1,x1]:b}; /* drawn facing north */
const stairs=(f,top,shape)=>{let q=[1,1,0,0];if(shape==='outer_left')q=[1,0,0,0];if(shape==='outer_right')q=[0,1,0,0];if(shape==='inner_left')q=[1,1,1,0];if(shape==='inner_right')q=[1,1,0,1];const o=[top?[0,8,0,16,16,16]:[0,0,0,16,8,16]],y=top?[0,8]:[8,16];
  if(q[0]&&q[1])o.push([0,y[0],0,16,y[1],8]);else if(q[0])o.push([0,y[0],0,8,y[1],8]);else o.push([8,y[0],0,16,y[1],8]);if(q[2])o.push([0,y[0],8,8,y[1],16]);if(q[3])o.push([8,y[0],8,16,y[1],16]);return o.map(b=>rotB(b,f))};
const def=name=>{let r=di.get(name);if(r!==undefined)return r;const[n0,ps]=name.split('|'),n=n0.replace(/^waxed_|^infested_/,''),p={};if(ps)for(const q of ps.split(',')){const[k,v]=q.split('=');p[k]=v}const known=!!ps||def.v2;
  const i=MAP[n0]>0?MAP[n0]:MAP[n]>0?MAP[n]:0,pt=i&&M[i]?M[i][1]:'',f=p.facing||'north',D=d=>add(name,d),B=(l,t,o)=>D({k:4,b:l,t:Array.isArray(t)?t:six(t),...o});let m;
  if(/^(air|cave_air|void_air|light|barrier|structure_void|void|tripwire)$/.test(n))return D({k:0});
  if(n==='water')return D({k:3,t:six(i|WAVE),g:4,at:2,so:0});if(n==='lava')return D({k:3,t:six(i|GLOW|WAVE),em:15,so:0,lo:1});
  if(/_stairs$/.test(n)){const t=baseMat(n,/_stairs$/)||i;return known?B(stairs(f,p.half==='top',p.shape),t,{lo:1}):D({k:4,cn:'stairs',t:six(t),lo:1})}
  if(/_slab$/.test(n)){const t=baseMat(n,/_slab$/)||i;if(p.type==='double')return D({k:1,t:six(t)});return B([p.type==='top'?[0,8,0,16,16,16]:[0,0,0,16,8,16]],t,{lo:1})}
  if(/_fence_gate$/.test(n)){const t=woodOf(n),b=p.open==='true'?[[0,5,7,2,16,9],[14,5,7,16,16,9],[0,6,0,2,9,7],[14,6,0,16,9,7],[0,12,0,2,15,7],[14,12,0,16,15,7]]:[[0,5,7,2,16,9],[14,5,7,16,16,9],[2,6,7,14,9,9],[2,12,7,14,15,9],[6,9,7,10,12,9]];return B(b.map(q=>rotB(q,f)),t,{so:p.open==='true'?0:1})}
  if(/_fence$/.test(n))return D({k:4,cn:'fence',t:six(n==='nether_brick_fence'?G('nether_bricks'):woodOf(n)),fen:1});
  if(/_wall$/.test(n)&&!/sign|banner|head|skull|torch|fan/.test(n))return D({k:4,cn:'wall',t:six(baseMat(n,/_wall$/)||i),wal:1});
  if(/_pane$|_bars$/.test(n)){const t=X('cut',i);return D({k:4,cn:'pane',t:six(i===G('glass')||/glass/.test(n)?(X('cut',i)):t),g:/stained/.test(n)?4:1,pan:1})}
  if(/_door$/.test(n)){const up=p.half==='upper',t=X(up?'dup':'dlo',i);let g=f;if(p.open==='true')g=p.hinge==='right'?{north:'west',west:'south',south:'east',east:'north'}[f]:{north:'east',east:'south',south:'west',west:'north'}[f];return known?B([rotB([0,0,13,16,16,16],g)],t,{g:1,so:p.open==='true'?0:1}):D({k:4,cn:'door',t:six(t),g:1,so:1})}
  if(/_trapdoor$/.test(n)){const t=X('dup',i);return B([p.open==='true'?rotB([0,0,13,16,16,16],f):p.half==='top'?[0,13,0,16,16,16]:[0,0,0,16,3,16]],t,{g:1,so:p.open==='true'?0:1})}
  if(/_carpet$/.test(n)&&COL.test(n)||/moss_carpet$/.test(n))return B([[0,0,0,16,1,16]],i||G(n==='moss_carpet'?'moss_block':'pale_moss_block'),{so:0});
  if(pt==='bed'){const t=X('beds',i);return B([[0,3,0,16,9,16],...(p.part==='head'?[[0,0,0,3,3,3],[13,0,0,16,3,3]]:[[0,0,13,3,3,16],[13,0,13,16,3,16]])].map(b=>rotB(b,f)),[p.part==='head'?i:t,G('oak_planks'),t,t,t,t])}
  if(/_button$/.test(n)){const t=WOOD.test(n)?woodOf(n):G(/blackstone/.test(n)?'polished_blackstone':'stone');return B([p.face==='floor'?rotB([5,0,6,11,2,10],f):p.face==='ceiling'?rotB([5,14,6,11,16,10],f):rotB([5,6,14,11,10,16],f)],t,{so:0,g:2})}
  if(/_pressure_plate$/.test(n))return B([[1,0,1,15,1,15]],WOOD.test(n)?woodOf(n):G(/heavy/.test(n)?'iron_block':/light/.test(n)?'gold_block':'stone'),{so:0,g:2});
  if(/_wall_hanging_sign$/.test(n))return B([rotB([1,0,7,15,10,9],f),rotB([0,14,6,16,16,10],f)],woodOf(n),{so:0,g:2});if(/_hanging_sign$/.test(n))return B([[1,0,7,15,10,9],[3,10,7.5,4,16,8.5],[12,10,7.5,13,16,8.5]],woodOf(n),{so:0,g:2});
  if(/_wall_sign$/.test(n))return B([rotB([0,4.5,14.4,16,12.5,16],f)],woodOf(n),{so:0,g:2});if(/_sign$/.test(n)){const s=((+p.rotation||0)+2>>2)%2;return B([s?[7.3,8,0,8.7,16,16]:[0,8,7.3,16,16,8.7],[7.3,0,7.3,8.7,8,8.7]],woodOf(n),{so:0,g:2})}
  if(/_wall_banner$/.test(n))return B([rotB([1,0,14.5,15,15,15.5],f)],G((COL.exec(n)||['','white'])[1]+'_wool'),{so:0,g:2});if(/_banner$/.test(n)){const s=((+p.rotation||0)+2>>2)%2;return B([s?[7,0,1,8,16,15]:[1,0,7,15,16,8]],G((COL.exec(n)||['','white'])[1]+'_wool'),{so:0,g:2})}
  if(/_shelf$/.test(n))return B([rotB([0,0,13,16,16,16],f),rotB([0,0,11,16,4,13],f),rotB([0,12,11,16,16,13],f)],woodOf(n),{});
  if(/torch$/.test(n)&&n!=='torch_flower'&&!/^potted/.test(n)){const w=/wall/.test(n),t=X(/^soul/.test(n)?'soultorch':/^redstone/.test(n)?'rtorch':/^copper/.test(n)?'ctorch':'torch'),b=w?rotB([7,3,11,9,13,13],f):[7,0,7,9,10,9];return B([b],six(t),{em:/^redstone/.test(n)?(p.lit==='false'?0:7):/^soul/.test(n)?10:14,so:0,g:1,glow:1})}
  if(/lantern$/.test(n)&&!/sea_lantern|jack/.test(n)){const h=p.hanging==='true'?1:0,t=X(/^soul/.test(n)?'slantern':'lantern');const l=[[5,h,5,11,7+h,11],[6,7+h,6,10,9+h,10]];if(h)l.push([7.3,10,7.3,8.7,16,8.7]);return B(l,t,{em:/^soul/.test(n)?10:15,so:0,glow:1,g:1})}
  if(/chain$/.test(n))return B([p.axis==='x'?[0,6.6,6.6,16,9.4,9.4]:p.axis==='z'?[6.6,6.6,0,9.4,9.4,16]:[6.6,0,6.6,9.4,16,9.4]],G('netherite_block'),{so:0,g:2});
  if(n==='end_rod'||/lightning_rod$/.test(n))return B([/^(east|west)$/.test(f)?[0,7,7,16,9,9]:/^(north|south)$/.test(f)&&p.facing?[7,7,0,9,9,16]:[7,0,7,9,16,9]],n==='end_rod'?G('smooth_quartz')|GLOW:G('copper_block'),{em:n==='end_rod'?14:0,so:0,g:2});
  if(n==='ladder')return D({k:6,on:[OP[f][0]],t:six(X('ladder')),g:1,so:0});if(/^(vine|glow_lichen|sculk_vein|resin_clump)$/.test(n)){const t=X(n==='vine'?'vine':n==='glow_lichen'?'lichen':'sculkv');return D({k:6,on:p.on?p.on.split(''):['n'],t:six(t),g:1,so:0,em:n==='glow_lichen'?7:0})}
  if(/rail$/.test(n)){const t=X('cut',i),s=p.shape||'north_south',e=/east|west/.test(s)&&!/^(north|south)_/.test(s)||/ascending_(east|west)/.test(s);return D({k:6,on:['d'],t:six(t|(e?SW:0)),g:1,so:0})}
  if(n==='redstone_wire')return D({k:6,on:['d'],t:six(X('wires')),g:1,so:0});if(n==='lily_pad')return D({k:6,on:['d'],t:six(X('cut',i)),g:1,so:0});
  if(/^(leaf_litter|pink_petals|wildflowers)$/.test(n))return D({k:6,on:['d'],t:six(X('cut',i)),g:2,so:0});
  if(n==='repeater'||n==='comparator')return B([[0,0,0,16,2,16],[7,2,3,9,6,5],[7,2,10,9,6,12]].map(b=>rotB(b,f)),[i,G('smooth_stone'),G('smooth_stone'),G('smooth_stone'),G('smooth_stone'),G('smooth_stone')],{so:0});
  if(n==='lever')return B([p.face==='floor'?[5,0,4,11,3,12]:p.face==='ceiling'?[5,13,4,11,16,12]:rotB([5,4,13,11,12,16],f),p.face==='floor'?[7,3,7,9,11,9]:p.face==='ceiling'?[7,5,7,9,13,9]:rotB([7,7,5,9,9,13],f)],X('lever'),{so:0,g:2});
  if(n==='chest'||n==='trapped_chest'||n==='ender_chest'){const L=p.type==='left',R=p.type==='right',s=X('side',i);const a=1-(R?0:0),box=[1,0,1,15,14,15];if(L)box[3]=16;if(R)box[0]=0;const t=[s,s,s,s,s,s];t[FI[f]]=X('chestf');if(n==='ender_chest')t.fill(X('side',i));return B([rotB(box,f),...(R?[]:[rotB([L?15:7,7,0,L?16:9,11,1],f)])],t,{em:n==='ender_chest'?7:0})}
  if(n==='snow'){const l=+p.layers||1;return l>7?D({k:1,t:six(G('snow_block'))}):B([[0,0,0,16,l*2,16]],G('snow_block'),{so:l>4?1:0})}
  if(n==='dirt_path'||n==='farmland')return B([[0,0,0,16,15,16]],[i,G('dirt'),G('dirt'),G('dirt'),G('dirt'),G('dirt')],{lo:1,cv:1});
  if(/^(wheat|carrots|potatoes|beetroots|nether_wart|torchflower_crop)$/.test(n)){const a=p.age===undefined?7:+p.age,mx=/wheat|carrots|potatoes/.test(n)?7:3;return D({k:5,crop:1,h:Math.max(4,Math.round(16*(a+1)/(mx+1))),t:six(X('cut',i||G('wheat'))),g:2})}
  if(n==='sweet_berry_bush'||n==='berry')return D({k:5,t:six(X('cut',G('berry'))),g:2});
  if(n==='cactus')return B([[1,0,1,15,16,15]],[i,i,X('side',i),X('side',i),X('side',i),X('side',i)]);
  if(n==='bamboo')return B([[6.5,0,6.5,9.5,16,9.5]],X('side',i));if(n==='sugar_cane')return D({k:5,t:six(X('cut',i)),g:2,wide:1});if(/^chorus/.test(n))return B([[3,0,3,13,16,13]],i);
  if(/^(pointed_dripstone|sulfur_spike|icicle)$/.test(n))return D({k:5,t:six(X('dripv')|(p.vertical_direction==='down'?SW:0)),g:2});if(/amethyst_(cluster|bud)$|^amethyst_cluster$/.test(n))return D({k:5,t:six(X('cluster')),g:2,em:5});
  if(n==='cobweb')return D({k:5,t:six(X('cut',i)),g:2});if(/^(fire|soul_fire)$/.test(n))return D({k:5,t:six(X(n==='fire'?'flame':'sflame')|GLOW),g:2,em:15});
  if(/campfire$/.test(n)){const s=/^soul/.test(n);return D({k:4,b:[[1,0,0,5,4,16],[11,0,0,15,4,16],[0,3,1,16,7,5],[0,3,11,16,7,15],[5,0,0,11,1,16]],t:six(X('logfire')),fl:p.lit==='false'?0:X(s?'sflame':'flame')|GLOW,em:p.lit==='false'?0:s?10:15})}
  if(/^(weeping_vines|twisting_vines)/.test(n))return D({k:5,t:six(X(n[0]==='w'?'weep':'twist')),g:2});if(/^cave_vines|^hanging_roots|^pale_hanging_moss|^spore_blossom/.test(n))return D({k:5,t:six(X('roots')),g:2,em:/cave/.test(n)?6:0});
  if(/^(crimson_roots|crimson_fungus)$/.test(n))return D({k:5,t:six(X('roots')),g:2});if(/^(warped_roots|warped_fungus|nether_sprouts)$/.test(n))return D({k:5,t:six(X('wroots')),g:2});
  if(/_sapling$|^bush$|^firefly_bush$/.test(n)&&!/^potted/.test(n))return D({k:5,t:six(X('sapling')),g:2});if(/fern$/.test(n)&&!/^potted/.test(n))return D({k:5,t:six(X(n==='fern'?'fern':'bigfern')),g:2});
  if(/^(red_mushroom|brown_mushroom|mushroom)$/.test(n))return D({k:5,t:six(X(n[0]==='r'?'mushr':'mushb')),g:2});if(n==='sunflower')return D({k:5,t:six(p.half==='upper'?X('sunf'):X('stem2')),g:2});
  if(n==='flower_pot'||/^potted_/.test(n))return D({k:4,b:[[5,0,5,11,6,11]],t:six(G('terracotta')),so:0,pl:n==='flower_pot'?0:/cactus|bamboo/.test(n)?X('cut',G('cactus')):/sapling|fern|azalea/.test(n)?X('sapling'):X('cut',G('fl_red'))});
  if(pt==='flower'&&n!=='flower_pot')return D({k:5,t:six(X('cut',i)),g:2});if(pt==='tuft'&&/kelp|seagrass/.test(n))return D({k:0});if(pt==='tuft')return D({k:5,t:six(X(/^(tall_grass|short_grass)$/.test(n)||n==='tall_grass'?'cut':'cut',i)),g:2});
  if(/(head|skull)$/.test(n)&&n!=='piston_head')return B([[4,0,4,12,8,12]],i||G('skull'),{so:0});if(/candle$/.test(n))return B([[7,0,7,9,6,9]],G('smooth_quartz'),{so:0,em:3,g:2});if(/candle_cake$|^cake$/.test(n))return B([[1,0,1,15,8,15]],[i,i,X('side',i),X('side',i),X('side',i),X('side',i)]);
  if(n==='anvil'||/_anvil$/.test(n))return B([[2,0,2,14,4,14],[4,4,5,12,10,11],[3,10,0,13,16,16]].map(b=>/east|west/.test(f)?rotB(b,'east'):b),G('netherite_block'));if(/cauldron/.test(n))return B([[0,3,0,16,16,2],[0,3,14,16,16,16],[0,3,2,2,16,14],[14,3,2,16,16,14],[2,3,2,14,4,14],[0,0,0,4,3,4],[12,0,0,16,3,4],[0,0,12,4,3,16],[12,0,12,16,3,16],...(/^(water|powder)/.test(n)?[[2,4,2,14,14,14]]:[])],G('netherite_block'));
  if(n==='hopper')return B([[0,10,0,16,16,2],[0,10,14,16,16,16],[0,10,2,2,16,14],[14,10,2,16,16,14],[2,10,2,14,11,14],[4,4,4,12,10,12],p.facing&&f!=='down'?rotB([6,4,0,10,8,4],f):[6,0,6,10,4,10]],G('netherite_block'));if(n==='brewing_stand')return B([[7,0,7,9,14,9],[1,0,1,7,2,7],[9,0,1,15,2,7],[5,0,9,11,2,15]],G('smooth_stone'),{em:1});
  if(n==='enchanting_table')return B([[0,0,0,16,12,16]],[i,G('obsidian'),G('obsidian'),G('obsidian'),G('obsidian'),G('obsidian')]);if(n==='lectern')return B([[0,0,0,16,2,16],[4,2,4,12,14,12],[0,12,1,16,16,13]].map(b=>rotB(b,f)),G('oak_planks'));if(n==='stonecutter')return B([[0,0,0,16,9,16],[2,9,7.5,14,14,8.5]],G('smooth_stone'));if(n==='grindstone')return B([[2,0,6,4,10,10],[12,0,6,14,10,10],[4,4,2,12,16,14]],G('smooth_stone'));if(n==='daylight_detector')return B([[0,0,0,16,6,16]],i);
  if(n==='bell')return B([[5,4,5,11,11,11],[4,4,4,12,6,12],[0,13,7,16,15,9]],G('gold_block'));if(n==='decorated_pot')return B([[1,0,1,15,16,15],[4,16,4,12,19,12]],G('terracotta'));if(n==='scaffolding')return B([[0,14,0,16,16,16],[0,0,0,2,14,2],[14,0,0,16,14,2],[0,0,14,2,14,16],[14,0,14,16,14,16]],G('bamboo_planks'));if(n==='composter')return B([[0,0,0,16,16,2],[0,0,14,16,16,16],[0,0,2,2,16,14],[14,0,2,16,16,14],[2,0,2,14,2,14]],G('spruce_planks'));
  if(n==='end_portal_frame'||n==='eyeframe'||n==='eyefilled')return B([[0,0,0,16,13,16]],[i,G('end_stone'),G('end_stone'),G('end_stone'),G('end_stone'),G('end_stone')]);if(n==='end_portal'||n==='endportal')return B([[0,11,0,16,12,16]],G('endportal')|GLOW,{so:0,em:15});if(n==='nether_portal'||n==='portal')return B([p.axis==='z'?[6,0,0,10,16,16]:[0,0,6,16,16,10]],i|GLOW,{so:0,em:11,g:4});
  if(n==='conduit')return B([[5,5,5,11,11,11]],i,{em:15});if(n==='sculk_sensor'||n==='calibrated_sculk_sensor')return B([[0,0,0,16,8,16]],G('sculk'),{em:1});if(n==='big_dripleaf')return B([[0,14,0,16,15,16]],X('cut',i),{g:1});if(n==='big_dripleaf_stem')return D({k:5,t:six(X('stem2')),g:2});if(n==='heavy_core')return B([[4,0,4,12,8,12]],G('netherite_block'));if(/egg$|sea_pickle|frogspawn|tripwire_hook/.test(n))return B([[5,0,5,11,5,11]],i||G('smooth_quartz'),{so:0,em:/pickle/.test(n)?9:0,g:2});
  if(n==='piston_head'){const s=G('oak_planks'),R={north:[[0,0,0,16,16,4],[6,6,4,10,10,16]],up:[[0,12,0,16,16,16],[6,0,6,10,12,10]],down:[[0,0,0,16,4,16],[6,4,6,10,16,10]]};return B(R[f]||R.north.map(b=>rotB(b,f)),s)}
  if(/coral(_fan|_wall_fan)?$/.test(n)&&!/block/.test(n))return D({k:0});if(/fan$/.test(n))return D({k:0});
  if(MAP[n0]===-1)return D({k:0});
  /* whole blocks */
  if(!i)return D({k:1,t:six(G('stone'))});
  if(pt==='l')return D({k:2,t:six(X('cut',i)),g:1,at:1,lv:1});if(pt==='glass')return D({k:2,t:six(X('cut',i)),g:n==='glass'?1:4,gl:i});if(pt==='grate')return D({k:2,t:six(X('cut',i)),g:1,gl:i});if(n==='spawner'||n==='trial_spawner')return D({k:1,t:six(i),lo:0});
  if(n==='ice'||n==='frosted_ice'||n==='slime_block'||n==='honey_block')return D({k:2,t:six(i),g:4,gl:i,at:1});
  const EM={glowstone:15,sea_lantern:15,shroomlight:15,redstone_lamp:0,beacon:15,jack_o_lantern:15,magma_block:3,crying_obsidian:10,respawn_anchor:7,lit_pumpkin:15,froglight:15},em=EM[n]!==undefined?EM[n]:/froglight/.test(n)?15:/copper_bulb/.test(n)&&p.lit!=='false'?12:M[i][0]==='lamp'?14:0,gw=em>9&&n!=='crying_obsidian'?GLOW:0;
  if(n==='grass_block')return D({k:1,t:six(i,G('dirt'),X('gside'))});if(n==='podzol')return D({k:1,t:six(i,G('dirt'),X('podside'))});if(n==='mycelium')return D({k:1,t:six(i,G('dirt'),X('mycside'))});if(n==='crimson_nylium')return D({k:1,t:six(i,G('netherrack'),X('cnside'))});if(n==='warped_nylium')return D({k:1,t:six(i,G('netherrack'),X('wnside'))});
  if(pt==='o'){const b=X('bark',i),wood=/_(wood|hyphae)$/.test(n),r=wood?b:i;return D({k:1,t:p.axis==='x'?[b|SW,b|SW,b|SW,b|SW,r,r]:p.axis==='z'?[b,b,r,r,b|SW,b|SW]:six(r,r,b)})}
  if(n==='barrel'){const s=X('side',i),t=six(s);t[FI[p.facing||'up']]=i;return D({k:1,t})}if(/^(furnace|blast_furnace|smoker|dispenser|dropper|observer|crafter)$/.test(n)){const s=pt==='obs'||pt==='disp'?G('cobblestone'):G('smooth_stone'),t=six(s);t[FI[f]]=pt==='obs'||pt==='disp'?i:X(p.lit==='false'||!p.lit?'front':'front');return D({k:1,t})}
  if(n==='piston'||n==='sticky_piston'){const t=six(G('cobblestone'));t[FI[f]]=n==='piston'?G('oak_planks'):G('slime_block','oak_planks');return D({k:1,t})}
  if(/^(carved_pumpkin|jack_o_lantern)$/.test(n)){const t=six(G('pumpkin'));t[FI[f]]=X('side',i)>0?i|gw:i|gw;return D({k:1,t,em})}
  const s=X('side',i);if(s>0&&pt!=='lamp'&&pt!=='tgt'&&pt!=='obs'&&pt!=='disp')return D({k:1,t:six(i,pt==='work'?G('oak_planks'):i,s),em});return D({k:1,t:six(i|gw),em})};
/* a block of the made-up land, by its number on the map */
const gdef=i=>{const k='#'+i;let r=di.get(k);if(r!==undefined)return r;const n=(M[i]||M[1])[0];if(!(n in MAP)&&!/^(fl_|tall_grass|mushroom|void|endportal|berry)/.test(n)){r=add(k,{k:1,t:six(i)});return r}
  if(/^fl_/.test(n))return add(k,{k:5,t:six(X('cut',i)),g:2});if(n==='tall_grass')return add(k,{k:5,t:six(X('cut',i)),g:2});if(n==='void')return add(k,{k:0});if(!(n in MAP)&&(n==='berry'||n==='mushroom'||n==='endportal')){r=def(n);di.set(k,r);return r}const o=MAP[n];r=def(n);di.set(k,r);return r};
return{ext,X,G,DEF,def,gdef,ID,stairs,rotB,SW,GLOW,WAVE}};

/* ---- one tile of land into triangles. src fills the blocks, this finds what can be seen ---- */
var ssMesh=V=>{const N=144,O=8,NN=N*N;let A=null,SL=null,BL=null,cap=0,Q=new Int32Array(1<<18);const{DEF}=V;
let FO,LO,K,EM,SO,AT;const flags=()=>{const n=DEF.length;if(FO&&FO.length>=n)return;const c=n+256;FO=new Uint8Array(c);LO=new Uint8Array(c);K=new Uint8Array(c);EM=new Uint8Array(c);SO=new Uint8Array(c);AT=new Uint8Array(c);DEF.forEach((d,i)=>{FO[i]=d.fo;LO[i]=d.lo;K[i]=d.k;EM[i]=d.em;SO[i]=d.so;AT[i]=d.at})};
const alloc=h=>{const n=NN*h;if(n>cap){A=SL=BL=null;A=new Uint16Array(n);SL=new Uint8Array(n);BL=new Uint8Array(n);cap=n}else{A.fill(0,0,n);SL.fill(0,0,n);BL.fill(0,0,n)}return A};
const mkB=()=>({u:new Uint16Array(6*4*4096),n:0});const room=b=>{if(b.n+24>b.u.length){const u=new Uint16Array(b.u.length*2);u.set(b.u);b.u=u}};
/* light runs out twice as fast as in the game, so eight blocks round a tile are enough to know all of it */
const spread=(L,H,qn)=>{for(let h=0;h<qn;h++){const i=Q[h],l=L[i]-2;if(l<1)continue;const y=(i/NN)|0,r=i-y*NN,z=(r/N)|0,x=r-z*N;const t=j=>{if(L[j]<l&&!LO[A[j]]){L[j]=l;if(l>1){if(qn>=Q.length){const q=new Int32Array(Q.length*2);q.set(Q);Q=q}Q[qn++]=j}}};if(x>0)t(i-1);if(x<N-1)t(i+1);if(z>0)t(i-N);if(z<N-1)t(i+N);if(y>0)t(i-NN);if(y<H-1)t(i+NN)}};
const push=(q,i)=>{if(q>=Q.length){const n=new Int32Array(Q.length*2);n.set(Q);Q=n}Q[q]=i;return q+1};
/* bio: Uint8Array NN. y0: lowest height. H: how many. roof: no sky (Nether) */
const mesh=(H,y0,bio,roof,all)=>{flags();const n=NN*H,top=new Int16Array(NN).fill(-1);
 for(let c=0;c<NN;c++){let l=roof?0:15,seen=0;for(let i=c+(H-1)*NN;i>=0;i-=NN){const a=A[i];if(a&&!seen){seen=1;top[c]=(i/NN)|0}if(l){if(LO[a])l=0;else{if(AT[a])l=Math.max(0,l-AT[a]);SL[i]=l}}else if(seen&&!l)break}}
 let q=0;if(!roof)for(let i=0;i<n;i++){const l=SL[i];if(l<4)continue;const r=i%NN,x=r%N;if((x>0&&SL[i-1]<l-2&&!LO[A[i-1]])||(x<N-1&&SL[i+1]<l-2&&!LO[A[i+1]])||(r>=N&&SL[i-N]<l-2&&!LO[A[i-N]])||(r<NN-N&&SL[i+N]<l-2&&!LO[A[i+N]]))q=push(q,i)}
 spread(SL,H,q);q=0;for(let i=0;i<n;i++){const e=EM[A[i]];if(e){BL[i]=e;q=push(q,i)}}spread(BL,H,q);
 /* 0 solid, 1 with holes, 2 plants and small things, 3 dark places, 4 see-through */
 const G=[mkB(),mkB(),mkB(),mkB(),mkB()],subs=[],out=[],items=[];let base=0;const inY=i=>i>=0&&i<n;
 const DN=[NN,-NN,-N,N,-1,1],DU=[1,1,1,1,N,N],DV=[N,N,NN,NN,NN,NN],FLIP=[1,0,1,0,0,1];
 const cs=[0,0,0,0],cb=[0,0,0,0],ca=[0,0,0,0];
 const corners=(i,d)=>{const nb=i+DN[d],u=DU[d],v=DV[d];const at=j=>j>=n?2:j<0?1:FO[A[j]]?1:0;const s0=nb>=n?15:nb<0?0:SL[nb],b0=nb>=0&&nb<n?BL[nb]:0;let same=1;
  for(let k=0;k<4;k++){const du=k===1||k===2?u:-u,dv=k>1?v:-v;const a=at(nb+du),b=at(nb+dv),c=(a===1&&b===1)?1:at(nb+du+dv);let s=s0,l=b0,m=1;const ad=(t,j)=>{if(t===1)return;m++;if(t===2)s+=roof?0:15;else{s+=SL[j];l+=BL[j]}};ad(a,nb+du);ad(b,nb+dv);if(!(a===1&&b===1))ad(c,nb+du+dv);cs[k]=Math.round(s/m*4);cb[k]=Math.round(l/m*4);ca[k]=3-((a===1)+(b===1)+(c===1));if(k&&(cs[k]!==cs[0]||cb[k]!==cb[0]||ca[k]!==ca[0]))same=0}return same};
 /* four corners, in sixteenths */
 const P=[0,0,0,0,0,0,0,0,0,0,0,0];
 const quad=(b,w,bi,flip,rot)=>{room(b);const u=b.u;let o=b.n;for(let e=0;e<4;e++){let k=(e+rot)&3;if(flip)k=(3-k+4)&3;const j=k;u[o]=P[j*3];u[o+1]=P[j*3+1];u[o+2]=P[j*3+2];u[o+3]=w;u[o+4]=Math.min(255,cs[j]*4)|Math.min(255,cb[j]*4)<<8;u[o+5]=ca[j]|bi<<8;o+=6}b.n=o};
 const face=(d,x,y,z,w,h)=>{ /* block corner plus size along u and v, all in sixteenths */
  const pl=d===0?1:d===1?0:d===2?0:d===3?1:d===4?0:1;for(let k=0;k<4;k++){const a=k===1||k===2?w:0,c=k>1?h:0;let X=x,Y=y,Z=z;if(d<2){X+=a;Z+=c;Y+=pl*16}else if(d<4){X+=a;Y+=c;Z+=pl*16}else{Z+=a;Y+=c;X+=pl*16}P[k*3]=X;P[k*3+1]=Y;P[k*3+2]=Z}};
 const Y16=(y0+64)*16,mask=new Int32Array(32*Math.max(32,H)),flat=(s,b,a)=>{for(let k=0;k<4;k++){cs[k]=s;cb[k]=b;ca[k]=a}};
 const solidN=(j,me)=>{if(j<0||j>=n)return 0;const a=A[j],D=DEF[a];return FO[a]||(D.k===2&&!D.lv)||(me.fen&&(D.fen||/_fence_gate/.test(D.n)))||(me.wal&&(D.wal||D.pan||/_fence_gate/.test(D.n)))||(me.pan&&(D.pan||D.wal))?1:0};
 const guess=(i,me)=>{const c=me.cn;if(c==='fence'||c==='wall'||c==='pane'){const e=solidN(i+1,me),w=solidN(i-1,me),s=solidN(i+N,me),nn=solidN(i-N,me),l=[];
   if(c==='fence'){l.push([6,0,6,10,16,10]);if(e)l.push([10,6,7,16,9,9],[10,12,7,16,15,9]);if(w)l.push([0,6,7,6,9,9],[0,12,7,6,15,9]);if(s)l.push([7,6,10,9,9,16],[7,12,10,9,15,16]);if(nn)l.push([7,6,0,9,9,6],[7,12,0,9,15,6])}
   else if(c==='wall'){const ln=(e&&w&&!s&&!nn)||(s&&nn&&!e&&!w),up=solidN(i+NN,me)||(i+NN<n&&DEF[A[i+NN]].wal);if(!ln||up)l.push([4,0,4,12,16,12]);const h=up?16:14;if(e)l.push([ln?8:12,0,5,16,h,11]);if(w)l.push([0,0,5,ln?8:4,h,11]);if(s)l.push([5,0,ln?8:12,11,h,16]);if(nn)l.push([5,0,0,11,h,ln?8:4])}
   else{if(!e&&!w&&!s&&!nn)return[[7,0,0,9,16,16],[0,0,7,16,16,9]];if(e&&w)l.push([0,0,7,16,16,9]);else if(e)l.push([7,0,7,16,16,9]);else if(w)l.push([0,0,7,9,16,9]);if(s&&nn)l.push([7,0,0,9,16,16]);else if(s)l.push([7,0,e||w?9:7,9,16,16]);else if(nn)l.push([7,0,0,9,16,e||w?7:9])}return l}
  if(c==='door'){const ew=solidN(i+1,me)+solidN(i-1,me)+solidN(i+1+NN,me)+solidN(i-1+NN,me);return[ew>1?[0,0,0,16,16,3]:[0,0,0,3,16,16]]}
  /* old files do not say which way stairs go: the high side is where something stands higher or solid */
  let best='north',bs=-1;for(const[f,d]of[['north',-N],['south',N],['west',-1],['east',1]]){const j=i+d,o=i-d;let s=0;const T=k=>k>=0&&k<n?A[k]:0,st=k=>DEF[T(k)].cn==='stairs';if(st(j+NN))s+=5;if(st(o-NN))s+=5;if(FO[T(j)]&&!FO[T(o)])s+=3;if(FO[T(j+NN)])s+=1;if(!T(o))s+=2;if(s>bs){bs=s;best=f}}return V.stairs(best,0)};
 const boxes=(i,x,y,z,D,l,g,bi)=>{const X=x*16,Y=(y*16)+Y16,Z=z*16;for(const b of l)for(let d=0;d<6;d++){const on=d===0?b[4]===16:d===1?b[1]===0:d===2?b[2]===0:d===3?b[5]===16:d===4?b[0]===0:b[3]===16;const j=i+DN[d];if(on){if(j<0)continue;if(j<n&&FO[A[j]])continue}
   if(d<2){const yy=Y+(d?b[1]:b[4]);P[0]=X+b[0];P[1]=yy;P[2]=Z+b[2];P[3]=X+b[3];P[4]=yy;P[5]=Z+b[2];P[6]=X+b[3];P[7]=yy;P[8]=Z+b[5];P[9]=X+b[0];P[10]=yy;P[11]=Z+b[5]}
   else if(d<4){const zz=Z+(d===2?b[2]:b[5]);P[0]=X+b[0];P[1]=Y+b[1];P[2]=zz;P[3]=X+b[3];P[4]=Y+b[1];P[5]=zz;P[6]=X+b[3];P[7]=Y+b[4];P[8]=zz;P[9]=X+b[0];P[10]=Y+b[4];P[11]=zz}
   else{const xx=X+(d===4?b[0]:b[3]);P[0]=xx;P[1]=Y+b[1];P[2]=Z+b[2];P[3]=xx;P[4]=Y+b[1];P[5]=Z+b[5];P[6]=xx;P[7]=Y+b[4];P[8]=Z+b[5];P[9]=xx;P[10]=Y+b[4];P[11]=Z+b[2]}
   if(D.lo){let s=0,bl=0;const J=on?j:-1;if(J>=0&&J<n&&!LO[A[J]]){s=SL[J];bl=BL[J]}else if(J>=n)s=15;else for(const e of DN){const k=i+e;if(k>=n)s=Math.max(s,roof?0:15);else if(k>=0){if(SL[k]>s)s=SL[k];if(BL[k]>bl)bl=BL[k]}}flat(s*4,bl*4,3);if(!s&&!bl&&0)continue}
   quad(g,(D.t[d]&1023)|d<<10|(D.t[d]&(SWB|GLB|WVB))|(D.glow?GLB:0),bi,FLIP[d],0)}};
 const SWB=V.SW,GLB=V.GLOW,WVB=V.WAVE;
 const cross=(x,y,z,t,h,bi,g,crop,wide)=>{const X=x*16,Y=y*16+Y16,Z=z*16;let ox=0,oz=0;const R=((x*7919)^(z*104729))>>>0;if(!crop&&!wide){ox=(R%5)-2;oz=((R>>4)%5)-2}const pl=crop?[[0,4,16,4],[0,12,16,12],[4,0,4,16],[12,0,12,16]]:[[1,1,15,15],[1,15,15,1]];const w=(t&1023)|(t&(SWB|GLB));
   for(const[a,b,c,d]of pl)for(let s=0;s<2;s++){const Q_=[a,b,c,d];P[0]=X+Q_[0]+ox;P[1]=Y;P[2]=Z+Q_[1]+oz;P[3]=X+Q_[2]+ox;P[4]=Y;P[5]=Z+Q_[3]+oz;P[6]=P[3];P[7]=Y+h;P[8]=P[5];P[9]=P[0];P[10]=Y+h;P[11]=P[2];quad(g,w|(Q_[0]===Q_[2]?7:6)<<10,bi,s,0)}};
 for(let sz=0;sz<4;sz++)for(let sx=0;sx<4;sx++){const bx=O+sx*32,bz=O+sz*32;for(const g of G)g.n=0;let ylo=1e9,yhi=-1;
  let hi=0;for(let z=bz;z<bz+32;z++)for(let x=bx;x<bx+32;x++){const t=top[z*N+x];if(t>hi)hi=t}
  for(let d=0;d<6;d++){const nl=d<2?hi+1:32,vm=d<2?32:hi+1;for(let sl=0;sl<nl;sl++){let any=0;
    for(let v=0;v<vm;v++)for(let u=0;u<32;u++){let x,y,z;if(d<2){x=bx+u;z=bz+v;y=sl}else if(d<4){x=bx+u;y=v;z=bz+sl}else{z=bz+u;y=v;x=bx+sl}const i=(y*N+z)*N+x,a=A[i],m=v*32+u;mask[m]=0;if(!a)continue;const k=K[a];if(k!==1&&k!==2)continue;const j=i+DN[d];if(j<0)continue;let nb=0;if(j<n){nb=A[j];if(FO[nb])continue}const D=DEF[a];if(k===2){const E=DEF[nb];if(D.lv?(E.lv&&d%2===0&&d>1):(E.k===2&&E.gl===D.gl))continue}
     const w=D.t[d],s=corners(i,d);const dark=j<n&&!SL[j]&&!roof&&D.g<2;if(dark&&!all&&y<top[z*N+x]-14)continue;const g=dark?3:D.g===4?4:D.g?1:0;const tint=1;if(y<ylo)ylo=y;if(y>yhi)yhi=y;const bi=bio[z*N+x];
     if(s&&ca[0]===3&&g===0){mask[m]=((w&1023)|((w&SWB)?1024:0)|((w&GLB)?2048:0)|(cs[0]&63)<<12|(cb[0]&63)<<18|(1<<24))|0;if((w&1023)>=0)any=1;mbio[m]=bi}
     else{face(d,x*16,y*16+Y16,z*16,16,16);const rot=ca[0]+ca[2]+(cs[0]+cs[2])*.01<ca[1]+ca[3]+(cs[1]+cs[3])*.01?1:0;quad(G[g],(w&1023)|d<<10|(w&(SWB|GLB|WVB)),bi,FLIP[d],rot)}}
    if(!any)continue;const g=G[0];
    for(let v=0;v<vm;v++)for(let u=0;u<32;u++){const m=v*32+u,k=mask[m];if(!k)continue;const bi=mbio[m],tn=TINT(k&1023);let w=1,h=1;while(u+w<32&&mask[m+w]===k&&(!tn||mbio[m+w]===bi))w++;out:while(v+h<vm){for(let e=0;e<w;e++){const o=m+h*32+e;if(mask[o]!==k||(tn&&mbio[o]!==bi))break out}h++}
     for(let b=0;b<h;b++)for(let e=0;e<w;e++)mask[m+b*32+e]=0;let x,y,z;if(d<2){x=bx+u;z=bz+v;y=sl}else if(d<4){x=bx+u;y=v;z=bz+sl}else{z=bz+u;y=v;x=bx+sl}flat(k>>12&63,k>>18&63,3);face(d,x*16,y*16+Y16,z*16,w*16,h*16);quad(g,(k&1023)|d<<10|(k&1024?SWB:0)|(k&2048?GLB:0),bi,FLIP[d],0)}}}
  /* everything that is not a whole block */
  for(let y=0;y<=hi;y++)for(let z=bz;z<bz+32;z++)for(let x=bx;x<bx+32;x++){const i=(y*N+z)*N+x,a=A[i];if(!a)continue;const k=K[a];if(k<3)continue;const D=DEF[a],bi=bio[z*N+x];if(y<ylo)ylo=y;if(y>yhi)yhi=y;let s=SL[i],b=BL[i];if(LO[a])for(const e of DN){const q_=i+e;if(q_>=n)s=roof?s:15;else if(q_>=0){if(SL[q_]>s)s=SL[q_];if(BL[q_]>b)b=BL[q_]}}flat(s*4,b*4,3);if(!s&&!roof&&!all&&y<top[z*N+x]-14)continue;if(D.ia){let nm=D.n;if(D.cn==='door'){const q_=guess(i,D)[0];nm+='|facing='+(q_[3]===16&&q_[5]===3?'south':'east')+',half='+(i>=NN&&A[i-NN]===a?'upper':'lower')}items.push([x-O,y+y0,z-O,nm,s,b]);continue}let g=G[!s&&!roof&&D.g<3?3:D.g];
   if(k===3){const up=y+1<H?A[i+NN]:0,wt=D.g===4,full=up===a,hh=full?16:14;for(let d=0;d<6;d++){const j=i+DN[d];if(j<0)continue;const nb=j<n?A[j]:0;if(nb===a||FO[nb]||(wt&&d&&K[nb]===2&&DEF[nb].g===4))continue;if(d===0&&full)continue;if(wt){const ss=j<n?SL[j]:15,bb=j<n?BL[j]:0;flat(Math.max(s,ss)*4,Math.max(b,bb)*4,3)}else flat(60,60,3);face(d,x*16,y*16+Y16,z*16,16,d<2?16:hh);if(d===0)for(let e=0;e<4;e++)P[e*3+1]-=2;quad(g,(D.t[d]&1023)|d<<10|(D.t[d]&(GLB|WVB)),bi,FLIP[d],0);if(wt&&d===0){quad(g,(D.t[d]&1023)|d<<10|WVB,bi,0,0)}}}
   else if(k===4){const l=D.cn?guess(i,D):D.b;boxes(i,x,y,z,D,l,g,bi);if(D.fl)cross(x,y,z,D.fl,16,bi,G[2],0,1);if(D.pl){flat(s*4,b*4,3);cross(x,y+.25,z,D.pl,12,bi,G[2],0,1)}}
   else if(k===5)cross(x,y,z,D.t[0],D.h||16,bi,g,D.crop,D.wide);
   else if(k===6){for(const f of D.on){const d=f==='u'?1:f==='d'?0:f==='n'?3:f==='s'?2:f==='w'?5:4;face(d,x*16,y*16+Y16,z*16,16,16);const q_=f==='u'||f==='n'||f==='s'||f==='w'||f==='e'||f==='d';const c=d<2?1:d<4?2:0,v=f==='d'?-15:f==='u'?15:f==='n'?-15:f==='s'?15:f==='w'?-15:15;for(let e=0;e<4;e++)P[e*3+c]+=v;quad(g,(D.t[d]&1023)|d<<10|(D.t[d]&SWB),bi,FLIP[d],0);quad(g,(D.t[d]&1023)|d<<10|(D.t[d]&SWB),bi,FLIP[d]?0:1,0)}}}
  const r=[sx,sz,ylo+y0,yhi+y0+1];for(const g of G){r.push(base,g.n/24);if(g.n){out.push(g.u.slice(0,g.n));base+=g.n/24}}subs.push(r)}
 const buf=new Uint16Array(base*24);let o=0;for(const a of out){buf.set(a,o);o+=a.length}
 /* what you bump into, and where water is, one bit a block */
 const bits=new Uint8Array((16384*H)>>3),wet=new Uint8Array((16384*H)>>3),ht=new Int16Array(16384);let o2=0;for(let y=0;y<H;y++)for(let z=O;z<O+128;z++){let i=(y*N+z)*N+O;for(let x=0;x<128;x+=8,o2++){let b=0,w=0;for(let e=0;e<8;e++,i++){const a=A[i];if(a){if(SO[a])b|=1<<e;if(K[a]===3)w|=1<<e}}bits[o2]=b;wet[o2]=w}}
 for(let z=0;z<128;z++)for(let x=0;x<128;x++){let t=top[(z+O)*N+x+O];const c=(z+O)*N+x+O;while(t>=0&&!(K[A[t*NN+c]]===1||K[A[t*NN+c]]===3||K[A[t*NN+c]]===4))t--;ht[z*128+x]=t<0?-999:t+y0}
 return{buf,subs,bits,wet,ht,y0,H,items}};
let TN=new Set();const TINT=t=>TN.has(t),mbio=new Uint8Array(32*400);
return{N,NN,O,alloc,mesh,flags,tints:s=>{TN=s},get A(){return A},get K(){return K}}};
