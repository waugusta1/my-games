import * as D from 'deepslate';import fs from 'fs';import path from 'path';
const R='/home/claude/w/mc263/data/minecraft/worldgen/';
const walk=(d,p='')=>fs.readdirSync(R+d+'/'+p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d,p+e.name+'/'):[p+e.name.replace('.json','')]);
const reg=(d,r,f)=>{for(const n of walk(d)){const j=JSON.parse(fs.readFileSync(R+d+'/'+n+'.json'));r.register(D.Identifier.create(n),f(j))}};
reg('noise',D.WorldgenRegistries.NOISE,j=>D.NormalNoise.fromJson?D.NormalNoise.fromJson(j):D.NoiseParameters.fromJson(j));
reg('density_function',D.WorldgenRegistries.DENSITY_FUNCTION,j=>D.DensityFunction.fromJson(j));
const s=D.NoiseGeneratorSettings.fromJson({...JSON.parse(fs.readFileSync(R+'noise_settings/overworld.json')),surface_rule:{type:'minecraft:sequence',sequence:[]},material_rule:{type:'minecraft:sequence',sequence:[]}});
const out=[];
for(const seed of [12345n,7379792620528906n]){const rs=new D.RandomState(s,seed);const g=new D.NoiseChunkGenerator({getBiome:()=>D.Identifier.create('plains')},s);
 let r=12345;const rnd=()=>(r=(r*1103515245+12345)&0x7fffffff)/0x7fffffff;
 for(let i=0;i<260;i++){const x=Math.floor((rnd()-.5)*20000),z=Math.floor((rnd()-.5)*20000);out.push([String(seed),x,z,g.getBaseHeight(x,z,'OCEAN_FLOOR_WG',rs),g.getBaseHeight(x,z,'WORLD_SURFACE_WG',rs)])}}
fs.writeFileSync('/home/claude/ss/gt.json',JSON.stringify(out));console.log(out.slice(0,8));
