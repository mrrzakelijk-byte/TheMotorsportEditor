import * as T from 'three';
import {normalizeCar, fitCarView} from './car-layout.js?v=7';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
const api=window.studio, el=document.getElementById('viewport'), loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const draco=new DRACOLoader();
draco.setDecoderPath(new URL('./vendor/three/examples/jsm/libs/draco/gltf/',location.href).href);
loader.setDRACOLoader(draco);
let renderer,scene,camera,controls,rig,floor,platform,active,desired,desiredTarget,studioWall,lightRings=[],studioAccents=[],pickPart=null,seq=0,carBounds=null,viewMode='hero',lastAspect=0,materials=[],groups={},original=new Map();
function init(){
  renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
  renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.1;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  el.append(renderer.domElement);scene=new T.Scene();
  camera=new T.PerspectiveCamera(33,1,.05,60);camera.position.set(6.4,1.85,7.1);
  controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,.72,0);controls.minDistance=3.4;controls.maxDistance=14;controls.maxPolarAngle=Math.PI/2-.035;controls.enablePan=false;controls.autoRotateSpeed=.65;controls.update();
  const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),base=pm.fromScene(room,.05);
  scene.environment=base.texture;room.dispose();
  const hdrUrls=['./environment/studio.hdr','https://raw.githubusercontent.com/AshishB2000/bmw-m4-csl-configurator/main/public/hdr/studio_small_09_2k.hdr'];
  (async()=>{for(const url of hdrUrls){try{const hdr=await new RGBELoader().loadAsync(url);const target=pm.fromEquirectangular(hdr);hdr.dispose();scene.environment=target.texture;base.dispose();break}catch(e){console.info('Studio HDR unavailable',url)}}pm.dispose()})();
  scene.add(new T.HemisphereLight(0xf7f7ff,0x7c8085,.82));
  const key=new T.DirectionalLight(0xf9f8f4,2.05);key.position.set(3,7,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:20});key.shadow.normalBias=.014;key.shadow.bias=-.0002;key.shadow.radius=4;scene.add(key);
  for(const p of [[-5,3,-4],[0,4,-5]]){const light=new T.DirectionalLight(0xdce9ff,1.2);light.position.set(...p);scene.add(light)}
  floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0x1b1c21,roughness:.72,metalness:.22}));floor.rotation.x=-Math.PI/2;floor.position.y=-.23;floor.receiveShadow=true;scene.add(floor);
  platform=new T.Mesh(new T.CylinderGeometry(3.32,3.36,.2,160),new T.MeshStandardMaterial({color:0x33363c,roughness:.42,metalness:.45}));platform.position.y=-.105;platform.receiveShadow=true;scene.add(platform);
  const ring=new T.Mesh(new T.TorusGeometry(3.29,.009,8,128),new T.MeshStandardMaterial({color:0x8491a4,metalness:.65,roughness:.32}));ring.rotation.x=-Math.PI/2;ring.position.y=.003;scene.add(ring);lightRings.push(ring);
  studioWall=new T.Mesh(new T.CylinderGeometry(17,17,15,96,1,true),new T.MeshStandardMaterial({color:0xbec4cb,roughness:.92,metalness:0,side:T.BackSide}));studioWall.position.y=7.1;scene.add(studioWall);
const edge=new T.Mesh(new T.CylinderGeometry(3.36,3.38,.035,160),new T.MeshStandardMaterial({color:0x15181c,roughness:.42,metalness:.75}));edge.position.y=-.18;scene.add(edge);
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d'),gr=sc.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.42)');gr.addColorStop(.55,'rgba(0,0,0,.23)');gr.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=gr;sc.fillRect(0,0,128,128);const contact=new T.Mesh(new T.PlaneGeometry(3.3,5.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,opacity:.8}));contact.rotation.x=-Math.PI/2;contact.position.y=.005;scene.add(contact);
// Architectural seams and overhead white studio strips, not neon.
const seamMat=new T.MeshBasicMaterial({color:0x363a40,transparent:true,opacity:.8});
for(let i=0;i<20;i++){const angle=i*Math.PI/10,bar=new T.Mesh(new T.BoxGeometry(.035,7,.035),seamMat);bar.position.set(Math.sin(angle)*16.88,3.2,Math.cos(angle)*16.88);scene.add(bar)}studioAccents.push(seamMat);
const bandMat=new T.MeshBasicMaterial({color:0x383e47});
for(const y of [.23,3.7]){const band=new T.Mesh(new T.TorusGeometry(16.85,.022,6,128),bandMat);band.rotation.x=Math.PI/2;band.position.y=y;scene.add(band)}studioAccents.push(bandMat);
const glow=new T.MeshBasicMaterial({color:0xbfcbd4});
for(let j=0;j<6;j++){const strip=new T.Mesh(new T.BoxGeometry(.12,.025,5.5),glow);strip.position.set((j-2.5)*.8,5.5,0);scene.add(strip)}
rig=new T.Group();scene.add(rig);
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const ratio=w/h;camera.aspect=ratio;camera.fov=ratio<1?48:33;camera.updateProjectionMatrix();renderer.setSize(w,h,false);if(carBounds&&Math.abs(ratio-lastAspect)>.07&&viewMode!=='wheel')setCamera(viewMode==='free'?'hero':viewMode,true);lastAspect=ratio};
  new ResizeObserver(resize).observe(el);resize();
  renderer.setAnimationLoop(()=>{if(desired){camera.position.lerp(desired,.08);if(camera.position.distanceTo(desired)<.02)desired=null}if(desiredTarget){controls.target.lerp(desiredTarget,.1);if(controls.target.distanceTo(desiredTarget)<.012)desiredTarget=null}controls.update();renderer.render(scene,camera)});
  controls.addEventListener('start',()=>{desired=null;desiredTarget=null;viewMode='free';document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false'))});
  let down;
  renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
  renderer.domElement.addEventListener('pointerup',e=>{
    if(!pickPart||!active||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
    const rect=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);
    const hit=ray.intersectObject(active,true).find(h=>h.object.isMesh);
    if(!hit)return;
    const n=hit.object,m=Array.isArray(n.material)?n.material[hit.face?.materialIndex||0]:n.material,index=materials.indexOf(m);
    if(index>=0){const part=pickPart;pickPart=null;renderer.domElement.style.cursor='';window.dispatchEvent(new CustomEvent('studio:material',{detail:{part,index}}));api.pickStatus('Material linked: '+(m.name||part),false)}
  });
}
function setCamera(mode,immediate=false){if(!carBounds)return;const dirs={hero:[1,.27,1.18],front:[0,.20,1],side:[1,.14,0],rear:[0,.20,-1],wheel:[1,.22,1]};if(!dirs[mode])return;viewMode=mode;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));controls.autoRotate=false;document.getElementById('rotate').setAttribute('aria-pressed','false');const v=fitCarView(carBounds,camera,dirs[mode],mode);controls.minDistance=mode==='wheel'?1.0:2.7;controls.maxDistance=Math.max(16,v.position.distanceTo(v.target)*2.1);if(immediate){desired=null;desiredTarget=null;camera.position.copy(v.position);controls.target.copy(v.target);controls.update()}else{desired=v.position;desiredTarget=v.target}}
window.studio.debug=()=>{if(!carBounds||!active)return null;const actual=active.userData.actualBounds||carBounds,c=actual.getCenter(new T.Vector3()),s=actual.getSize(new T.Vector3());camera.updateMatrixWorld(true);const corners=[];for(const x of [carBounds.min.x,carBounds.max.x])for(const y of [carBounds.min.y,carBounds.max.y])for(const z of [carBounds.min.z,carBounds.max.z])corners.push(new T.Vector3(x,y,z).project(camera).toArray());return {center:c.toArray(),size:s.toArray(),corners,view:viewMode,model:active.userData.modelId,culled:active.userData.culled||0,camera:camera.position.toArray()}};
function release(obj){const geometries=new Set(),mats=new Set(),textures=new Set();obj.traverse(n=>{if(n.isMesh){geometries.add(n.geometry);(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(m){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}})}});geometries.forEach(g=>g?.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>{if(![...tyreTextures.values()].includes(t))t.dispose()})}
function publish(){api.capabilities({ready:true,paint:groups.paint.length>0,rim:groups.rim.length>0,glass:groups.glass.length>0,lights:groups.lights.length>0,tire:groups.tire.length>0,brake:groups.brake.length>0,materials:materials.map((m,i)=>m.name||'Material '+(i+1))})}
function scan(obj,model){
  materials=[];groups={paint:[],rim:[],glass:[],lights:[],tire:[],brake:[]};original=new Map();
  const found=new Set();
  obj.traverse(n=>{if(!n.isMesh||!n.visible)return;n.castShadow=true;n.receiveShadow=true;
    const lineage=[n.name,n.parent?.name,n.parent?.parent?.name].filter(Boolean).join(' ').toLowerCase();
    if(model.id==='csl'&&/object_?4(?:\b|\d|_|\.)|wheels_enkeif|m4xnme_wheels/.test(lineage)){
      const classify=m=>{if(/object_?4(?:\b|\d|_|\.)/.test(lineage)&&!/silver|rim|disc|brake|caliper/.test(m.name.toLowerCase())){const c=m.clone();c.name='TME_CSL_TYRE';return c}
        if(/wheels_enkeif|m4xnme_wheels/.test(lineage)&&/silver|rim|wheel/.test(m.name.toLowerCase())){const c=m.clone();c.name='TME_CSL_RIM';return c}return m};
      n.material=Array.isArray(n.material)?n.material.map(classify):classify(n.material)
    }
    for(const m of (Array.isArray(n.material)?n.material:[n.material])){
    if(!m||found.has(m))continue;found.add(m);materials.push(m);
    const mat=(m.name||'').toLowerCase(),name=(mat+' '+(n.name||'')).toLowerCase();
    original.set(m,{color:m.color?.clone(),emissive:m.emissive?.clone(),emissiveIntensity:m.emissiveIntensity,roughness:m.roughness,metalness:m.metalness,normalMap:m.normalMap,normalScale:m.normalScale?.clone(),map:m.map,opacity:m.opacity,transparent:m.transparent});
    if(model.id==='m4'&&mat==='meshesm8rim0011mtl')groups.tire.push(m);
    else if(model.id==='m4'&&mat==='meshesm8rim1mtl')groups.rim.push(m);
    else if(model.id==='m4'&&mat==='mesheszx1mtl')groups.paint.push(m);
    else if(model.id==='csl'&&mat==='tme_csl_tyre')groups.tire.push(m);
    else if(model.id==='csl'&&mat==='tme_csl_rim')groups.rim.push(m);
    else if((/paint|meshesbody\d|body_?col|car.?body|body.?colou?r|exterior.?colou?r|bodywork|(^|[^a-z])(body|primary|shell)([^a-z]|$)/.test(mat)||(!mat&&/body|paint|primary/.test(name)))&&!/glass|window|tire|tyre|rim|brake|carbon|interior|light|black.?out/.test(mat))groups.paint.push(m);
    else if(/calipers?|callipers?|brembo/.test(mat)&&!/badge|logo|disk|disc/.test(mat))groups.brake.push(m);
    else if(/tyre|tire|rubber|pneu|reifen/.test(mat)||(!mat&&/tyre|tire|rubber/.test(name)))groups.tire.push(m);
    else if((/rim|alloy|wheel.?metal|wheel.?color/.test(mat)||/wheel/.test(mat)||(model.id==='csl'&&/silver/.test(mat)&&/wheel/.test(name)))&&!/tire|tyre|rubber|brake|caliper|steer|disc|disk/.test(name))groups.rim.push(m);
    else if(/window|windscreen|windshield|glassclear|glass/.test(mat)&&!/light|lamp|mirror/.test(mat))groups.glass.push(m);
    else if(/head.?light|head.?lamp|tail.?light|redlight|led\d|highbeam|runningy|light.?emiss|drl/.test(name)&&!/glass|lens|housing|plastic/.test(mat))groups.lights.push(m);
  }});
  publish();
}
const tyreTextures=new Map();
function tyreNormal(kind){
  if(tyreTextures.has(kind))return tyreTextures.get(kind);
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.fillStyle='rgb(128,128,255)';x.fillRect(0,0,128,128);
  const count=kind==='Road'?5:kind==='Sport'?3:1;
  for(let i=1;i<=count;i++){const p=i*128/(count+1);x.fillStyle='rgb(72,128,237)';x.fillRect(p-3,0,3,128);x.fillStyle='rgb(184,128,237)';x.fillRect(p,0,3,128)}
  if(kind!=='Track')for(let y=0;y<128;y+=kind==='Road'?20:35){x.strokeStyle='rgb(128,80,240)';x.lineWidth=3;x.beginPath();x.moveTo(0,y);x.lineTo(64,y+12);x.lineTo(128,y);x.stroke()}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,6);t.anisotropy=4;tyreTextures.set(kind,t);return t;
}
let plateGroup=null,plateKey='',plateMeshes=[];
function clearPlates(){if(!plateGroup)return;for(const n of plateMeshes){n.material.map?.dispose();n.material.dispose();n.geometry.dispose()}plateGroup.removeFromParent();plateGroup=null;plateMeshes=[];plateKey=''}
function mountPlates(obj,bounds){clearPlates();const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());plateGroup=new T.Group();plateGroup.name='Virtual show plates';const ray=new T.Raycaster(),dirs=[1,-1];obj.updateMatrixWorld(true);
for(const sign of dirs){let chosen=null;for(const h of [0.34,.40,.48,.26]){const y=bounds.min.y+size.y*h;ray.set(new T.Vector3(center.x,y,sign>0?bounds.max.z+2:bounds.min.z-2),new T.Vector3(0,0,-sign));const hits=ray.intersectObject(obj,true).filter(v=>v.object.visible);if(hits.length){chosen={y,z:hits[0].point.z};break}}if(!chosen)chosen={y:bounds.min.y+size.y*.36,z:sign>0?bounds.max.z:bounds.min.z};const cvs=document.createElement('canvas');const tex=new T.CanvasTexture(cvs);tex.colorSpace=T.SRGBColorSpace;const mat=new T.MeshBasicMaterial({map:tex,toneMapped:false,side:T.FrontSide});const mesh=new T.Mesh(new T.PlaneGeometry(1,1),mat);mesh.name=sign>0?'Custom front plate':'Custom rear plate';mesh.position.set(center.x,chosen.y,chosen.z+sign*.025);mesh.rotation.y=sign>0?0:Math.PI;mesh.userData={canvas:cvs,rear:sign<0};plateGroup.add(mesh);plateMeshes.push(mesh)}rig.add(plateGroup);plateGroup.visible=false}
function updatePlates(s){if(!plateGroup)return;plateGroup.visible=!!s.plateEnabled;if(!s.plateEnabled)return;const key=s.plateCountry+'|'+s.plateText;if(key===plateKey)return;plateKey=key;for(const n of plateMeshes){const d=window.PlateStudio.draw(n.userData.canvas,s.plateCountry,s.plateText,n.userData.rear),w=s.plateCountry==='US'?.32:s.plateCountry==='CH'&&!n.userData.rear?.34:.53;n.scale.set(w,w*d.height/d.width,1);n.material.map.needsUpdate=true}}
window.studio.plateDebug=()=>({count:plateMeshes.length,visible:!!plateGroup?.visible,key:plateKey,positions:plateMeshes.map(n=>n.position.toArray())});
function apply(s){window.studio.applied=()=>({paint:s.paint,finish:s.finish,plateEnabled:s.plateEnabled,stage:s.stage,lighting:s.lighting});updatePlates(s);
  if(!floor)return;const light=s.lighting==='Light';
  floor.material.color.set(light?0xc6cbd0:0x15171a);platform.material.color.set(light?0xa9afb5:0x282c30);platform.material.roughness=light?.34:.34;studioWall?.material.color.set(light?0xcfd4d9:0x24272b);lightRings.forEach(r=>r.material.color.set(light?0xe9ebed:0x9babbc));studioAccents.forEach(m=>m.color.set(light?0xb6bac0:0x363b40));
  scene.environmentIntensity=light?1.10:1.30;renderer.toneMappingExposure=light?1.03:1.04;
  for(const m of groups.paint||[]){const o=original.get(m);if(s.paint===api.get().model.color&&o?.map){m.map=o.map;if(o.color&&m.color)m.color.copy(o.color)}else{m.color?.set(s.paint);m.map=null;}m.roughness=({Metallic:.24,Gloss:.13,Matte:.82,Satin:.48})[s.finish]??.24;m.metalness=s.finish==='Metallic'?.65:.27;if('clearcoat'in m){m.clearcoat=s.finish==='Matte'?.05:.9;m.clearcoatRoughness=s.finish==='Satin'?.4:.13}m.needsUpdate=true}
  for(const m of groups.rim||[]){m.color?.set(({Silver:0xaeb6bf,Graphite:0x555c65,Black:0x17191e,Bronze:0xad8b59})[s.rim]||0xaeb6bf);m.roughness=.28;m.metalness=.8;m.needsUpdate=true}
  for(const m of groups.tire||[]){const o=original.get(m);if(o.color&&m.color)m.color.copy(o.color).lerp(new T.Color(s.tire==='Track'?0x141414:s.tire==='Sport'?0x202020:0x303030),.65);m.roughness=({Road:.96,Sport:.8,Track:.62})[s.tire]??.96;m.metalness=0;m.normalMap=s.tire==='Road'?(o.normalMap||null):tyreNormal(s.tire);if(m.normalScale){if(s.tire==='Road'&&o.normalScale)m.normalScale.copy(o.normalScale);else m.normalScale.set(.65,.65)};m.needsUpdate=true}
  for(const m of groups.brake||[]){const o=original.get(m);if(s.brake==='Factory'){if(o.color&&m.color)m.color.copy(o.color);m.roughness=o.roughness;m.metalness=o.metalness}else{m.color?.set(({Red:0xb51d27,Blue:0x1354ad,Gold:0xc2a457,Black:0x202225})[s.brake]||0x202225);m.roughness=.28;m.metalness=.45}m.needsUpdate=true}
  for(const m of groups.glass||[]){const o=original.get(m);if(o.color&&m.color)m.color.copy(o.color).multiplyScalar(1-s.tint*.009);if(o.transparent&&typeof o.opacity==='number')m.opacity=Math.min(1,o.opacity+s.tint*.003);m.needsUpdate=true}
  for(const m of groups.lights||[]){const o=original.get(m);if(m.emissive){if(s.light){m.emissive.set(/tail/.test(m.name.toLowerCase())?0xff1523:0xc9dfff);m.emissiveIntensity=1.8}else if(o.emissive){m.emissive.copy(o.emissive);m.emissiveIntensity=o.emissiveIntensity}m.needsUpdate=true}}
}
async function load(m){
  const token=++seq;pickPart=null;if(renderer)renderer.domElement.style.cursor='';api.status('Loading '+m.name+' 3D asset…');api.capabilities({ready:false,paint:false,rim:false,glass:false,lights:false,materials:[]});
  clearPlates();if(active){rig.remove(active);release(active);active=null}carBounds=null;desired=null;desiredTarget=null;controls.autoRotate=false;document.getElementById('rotate').setAttribute('aria-pressed','false');groups={};materials=[];
  const timeout=setTimeout(()=>{if(token===seq&&!active)api.status('3D download is taking longer')},15000);
  const urls=['./models/'+m.id+'.glb',m.url];if(m.id==='m4')urls.push('https://raw.githubusercontent.com/lukaizj/car-mod-saas/main/public/models/bmw-m4.web.glb');
  for(const url of urls){try{
    const gltf=await loader.loadAsync(url,e=>{if(token===seq&&e.total>0)api.status('Loading '+m.name+' · '+Math.round(e.loaded/e.total*100)+'%')});
    if(token!==seq){release(gltf.scene);clearTimeout(timeout);return}
    const normalized=normalizeCar(gltf.scene);const obj=normalized.object;obj.userData.modelId=m.id;obj.userData.culled=normalized.culled;obj.userData.actualBounds=normalized.bounds;rig.add(obj);active=obj;carBounds=normalized.bounds;setCamera('hero',true);scan(obj,m);mountPlates(obj,carBounds);apply(api.get().state);console.info('Car normalized',m.id,JSON.stringify(window.studio.debug()));clearTimeout(timeout);api.status('Live 3D · '+m.code+' / '+m.name,true);return;
  }catch(error){if(token!==seq){clearTimeout(timeout);return}console.info('Model source unavailable:',url,error.message);clearPlates();if(active){rig.remove(active);release(active);active=null}}}
  clearTimeout(timeout);if(token===seq)api.status('3D model unavailable. Deploy using GitHub Actions to host the models locally.');
}
try{
  init();
  window.addEventListener('studio:update',e=>{const {state,model,modelChange}=e.detail;if(modelChange)load(model);apply(state)});
  window.addEventListener('studio:view',e=>setCamera(e.detail));window.addEventListener('studio:preview',e=>apply(e.detail));
  window.addEventListener('studio:capture',()=>{if(!active)return;renderer.render(scene,camera);renderer.domElement.toBlob(blob=>{if(!blob)return;const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='BMW-'+active.userData.modelId+'-studio.png';a.click();window.dispatchEvent(new CustomEvent('studio:photo'));setTimeout(()=>URL.revokeObjectURL(u),1500)},'image/png')});
  window.addEventListener('studio:rotate',e=>{if(!carBounds)return;if(e.detail){setCamera('hero',true);controls.autoRotate=true;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false'));document.getElementById('rotate').setAttribute('aria-pressed','true')}else controls.autoRotate=false});
  window.addEventListener('studio:pick',e=>{pickPart=Object.hasOwn(groups,e.detail)?e.detail:null;renderer.domElement.style.cursor=pickPart?'crosshair':'';controls.autoRotate=false;document.getElementById('rotate').setAttribute('aria-pressed','false');api.pickStatus(pickPart?'Click the '+pickPart+' surface on the car':'Selection cancelled',!!pickPart)});
  window.addEventListener('studio:material',e=>{const {part,index}=e.detail||{},m=materials[index];if(m&&Object.hasOwn(groups,part)){for(const old of groups[part]){const o=original.get(old);if(o){if(o.color&&old.color)old.color.copy(o.color);for(const k of ['roughness','metalness','normalMap','map','opacity','transparent','emissiveIntensity'])if(o[k]!==undefined)old[k]=o[k];if(o.emissive&&old.emissive)old.emissive.copy(o.emissive);if(o.normalScale&&old.normalScale)old.normalScale.copy(o.normalScale);old.needsUpdate=true}}for(const key of Object.keys(groups))if(key!==part)groups[key]=groups[key].filter(x=>x!==m);groups[part]=[m];publish();apply(api.get().state)}});
  load(api.get().model);apply(api.get().state);
}catch(err){api.status('WebGL unavailable on this device.');console.info('3D initialization unavailable',err.message)}
