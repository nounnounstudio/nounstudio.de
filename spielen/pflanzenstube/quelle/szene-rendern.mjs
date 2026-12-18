import puppeteer from 'puppeteer-core';import fs from 'node:fs';
const OUT='/home/claude/demo/r2/';fs.mkdirSync(OUT,{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('#'))console.log(m.text().slice(0,300))});
await p.goto('file:///home/claude/pflanzenstube/dist/index.html');await new Promise(r=>setTimeout(r,7000));
const ids=JSON.parse(process.argv[2]);const W=+process.argv[3]||720,H=+process.argv[4]||960;
await p.evaluate((W,H)=>{
 const c=document.createElement('canvas');const r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});
 r.setPixelRatio(1);r.setSize(W,H);r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.95;
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const S=new THREE.Scene();S.environment=studioEnv(r);
 S.add(new THREE.HemisphereLight(0xfff6e6,0x8a7a62,.35));
 const sun=new THREE.DirectionalLight(0xffe9c8,1.05);sun.position.set(-4,7,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-5,right:5,top:7,bottom:-2,near:.5,far:30});sun.shadow.bias=-.0004;sun.shadow.radius=6;S.add(sun);S.add(sun.target);
 const fill=new THREE.DirectionalLight(0xdfeaff,.3);fill.position.set(5,3,4);S.add(fill);
 const cam=new THREE.PerspectiveCamera(28,W/H,.1,100);
 window.__R={r,S,cam,W,H};
},W,H);
for(const id of ids){
 const res=await p.evaluate((id)=>{const {r,S,cam,W,H}=window.__R;const sp=SPI[id];
  // Raum: Wand, Boden, Fenster, Lampe, Hocker
  const room=new THREE.Group();
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(30,16),new THREE.MeshStandardMaterial({color:0x123528,roughness:.95,envMapIntensity:.25}));wall.position.set(0,6,-1.6);wall.receiveShadow=true;room.add(wall);
  const wains=new THREE.Mesh(new THREE.BoxGeometry(30,1.6,.08),new THREE.MeshStandardMaterial({color:0x0d281f,roughness:.8,envMapIntensity:.25}));wains.position.set(0,.8,-1.56);wains.receiveShadow=true;room.add(wains);
  const rail=new THREE.Mesh(new THREE.BoxGeometry(30,.08,.14),new THREE.MeshStandardMaterial({color:0xd9c79a,roughness:.6}));rail.position.set(0,1.62,-1.53);room.add(rail);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,20),new THREE.MeshStandardMaterial({color:0x5e3a22,roughness:.6,envMapIntensity:.3}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;room.add(floor);
  // Dielenfugen
  for(let x=-14;x<15;x+=.55){const l=new THREE.Mesh(new THREE.PlaneGeometry(.015,20),new THREE.MeshBasicMaterial({color:0x3a2314}));l.rotation.x=-Math.PI/2;l.position.set(x,.002,0);room.add(l)}
  const addF=(fid,x,z,ry=0)=>{const P=furnParts(fid,6),g=new THREE.Group();for(const [k,m] of [['solid',furnMat],['pane',paneMat],['glow',glowMat],['glass',glassMat]])if(P[k]){const me=new THREE.Mesh(P[k],m);me.castShadow=k==='solid';me.receiveShadow=true;g.add(me)}
   const f=FI[fid];g.position.set(x-f.w/2,0,z-(f.d||1)/2);g.rotation.y=ry;room.add(g);return f};
  const hf=addF('hock',0,0);
  {const P=furnParts('fenster',6),g=new THREE.Group();for(const [k,m] of [['solid',furnMat],['pane',paneMat],['glow',glowMat],['glass',glassMat]])if(P[k])g.add(new THREE.Mesh(P[k],m));g.position.set(-3.3,1.3,-1.6);room.add(g)}
  {const P=furnParts('steh',6),g=new THREE.Group();for(const [k,m] of [['solid',furnMat],['pane',paneMat],['glow',glowMat],['glass',glassMat]])if(P[k]){const me=new THREE.Mesh(P[k],m);me.castShadow=true;g.add(me)}g.position.set(1.7,0,-1.2);room.add(g);const pl=new THREE.PointLight(0xffd59a,.9,6);pl.position.set(2.2,3.9,-.8);room.add(pl)}
  const top=hf.slots[0].y;
  // Pflanze in 4 Stufen
  const z=SIZE[sp.s];
  const mk=(st)=>{const G=new THREE.Group();const cut=st===0;const geos=cut?buildCutting(sp,7,true,null):buildPlant(sp,st,7,false,6);
   const F=new THREE.Group();G.add(F);
   if(geos.leaf){const m=new THREE.Mesh(geos.leaf,leafMaterial(id,false,true));m.castShadow=true;F.add(m)}
   if(geos.stem){const m=new THREE.Mesh(geos.stem,stemMat());m.castShadow=true;F.add(m)}
   if(cut){G.add(new THREE.Mesh(glassPotGeo(),vaseMat()));G.add(new THREE.Mesh(waterGeo(),waterMat()))}
   else{const pm=new THREE.Mesh(potGeo('terra',st===1?'S':sp.s),furnMat);pm.castShadow=true;G.add(pm);
    if(st===1){const k=Math.min(1,SIZE.S.H/z.H);F.scale.setScalar(k);F.position.y=SIZE.S.ph*.92-z.ph*.92*k}}
   G.position.set(0,top,0);return G};
  const groups=[0,1,2,3].map(mk);
  // Kamera auf Stufe 3 + Hocker einpassen
  S.add(room);const box=new THREE.Box3();S.add(groups[3]);groups[3].updateMatrixWorld(true);box.setFromObject(groups[3]);box.expandByPoint(new THREE.Vector3(0,0,0));S.remove(groups[3]);
  const size=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3());
  const fov=cam.fov*Math.PI/180,hh=size.y*1.18,ww=Math.max(size.x,size.z)*1.25;
  const d=Math.max(hh/2/Math.tan(fov/2),ww/2/Math.tan(fov/2)/cam.aspect*.55);
  cam.position.set(c.x+d*.18,c.y+d*.22+size.y*.05,d+.3);cam.lookAt(c.x,c.y-size.y*.02,0);cam.updateProjectionMatrix();
  // Fensterplatz an der Wand je nach Ausschnitt
  const out={};
  r.setClearColor(0x000000,1);r.render(S,cam);out.bg=c.toDataURL?null:null;out.bg=r.domElement.toDataURL('image/jpeg',.88);
  S.remove(room);
  // Pflanzen mit Schattenfänger (nur Schatten auf durchsichtigem Grund)
  const sc=new THREE.Mesh(new THREE.CircleGeometry(.72,40),new THREE.ShadowMaterial({opacity:.35}));sc.rotation.x=-Math.PI/2;sc.position.y=top+.005;sc.receiveShadow=true;
  out.st=[];r.setClearColor(0x000000,0);
  for(const g of groups){S.add(g);S.add(sc);r.render(S,cam);out.st.push(r.domElement.toDataURL('image/png'));S.remove(g);S.remove(sc)}
  // Fußpunkt des Topfes in Bildkoordinaten
  const v=new THREE.Vector3(0,top,0).project(cam);out.base=[(v.x+1)/2,(1-v.y)/2];
  return out},id);
 fs.writeFileSync(OUT+id+'_bg.jpg',Buffer.from(res.bg.split(',')[1],'base64'));
 res.st.forEach((u,i)=>fs.writeFileSync(OUT+id+'_'+i+'.png',Buffer.from(u.split(',')[1],'base64')));
 fs.writeFileSync(OUT+id+'_base.json',JSON.stringify(res.base));console.log('ok',id,res.base.map(x=>x.toFixed(3)).join(','));
}
await b.close();
