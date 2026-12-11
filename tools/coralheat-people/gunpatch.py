P='/home/claude/my-games/coralheat.html'
s=open(P).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("function makeGun(kind){if(!GUNKIT.mat)buildGunKit();const K=GUNKIT[kind]||GUNKIT.pistol;const g=new THREE.Mesh(K.g,GUNKIT.mat);g.castShadow=true;const sock={};",
    "function makeGun(kind){if(!GUNKIT.mat)buildGunKit();const K=GUNKIT[kind]||GUNKIT.pistol;let g;const SG=AS.guns&&gunSculpt(kind);if(SG){g=new THREE.Group();for(const m of SG){const x=new THREE.Mesh(m.geometry,m.material);x.castShadow=true;g.add(x);}}else{g=new THREE.Mesh(K.g,GUNKIT.mat);g.castShadow=true;}const sock={};")
rep("function makePistol(){","""/* sculpted guns (assets/coralheat/guns.glb): metal + polymer/wood meshes per gun */
let GUNS3=null;function gunSculpt(kind){if(!GUNS3){GUNS3={};const mm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.8,envMapIntensity:1.1}),pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:0}),wm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0});
  AS.guns.scene.traverse(o=>{if(!o.isMesh)return;const i=o.name.indexOf('__');if(i<0)return;const k=o.name.slice(0,i),p=o.name.slice(i+2);(GUNS3[k]=GUNS3[k]||[]).push({geometry:o.geometry,material:p==='metal'?mm:k==='shotgun'?wm:pm});});}
  return GUNS3[kind];}
function makePistol(){""")
rep("function loadAssets(onP){const GLBS=['man','woman','man_lo','woman_lo','cars_a','cars_b'];","function loadAssets(onP){const GLBS=['man','woman','man_lo','woman_lo','cars_a','cars_b','guns'];")
rep("else if(/_lo$|^cars_/.test(g)){tick();res();}","else if(/_lo$|^cars_|^guns$/.test(g)){tick();res();}")
open(P,'w').write(s);print('gun patch ok')
