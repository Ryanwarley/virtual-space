const T=AFRAME.THREE, $=id=>document.getElementById(id), status=msg=>$('status').textContent=msg;
const renderer=new T.WebGLRenderer({canvas:$('view'),alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setClearColor(0x000000,0);
renderer.outputColorSpace=T.SRGBColorSpace; renderer.xr.enabled=true;
renderer.xr.setReferenceSpaceType('local');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.01,100);
// Cria o renderizador transparente e uma câmera 3D compatível com WebXR.
const light=new T.DirectionalLight(0xffffff,1.4);light.position.set(-3,4,6);scene.add(light,new T.AmbientLight(0xffffff,.35));
const anchor=new T.Group(), model=new T.Group(), axis=new T.Group();scene.add(anchor);anchor.add(model);model.add(axis);
const sphere=new T.Mesh(new T.SphereGeometry(.18,128,96),new T.MeshStandardMaterial({roughness:1,metalness:0}));axis.add(sphere);
const cloud=new T.Mesh(new T.SphereGeometry(.182,128,96),new T.MeshStandardMaterial({color:0xffffff,transparent:true,depthWrite:false,opacity:.85}));axis.add(cloud);cloud.visible=false;
const ringGeometry=new T.RingGeometry(.235,.405,256,1), p=ringGeometry.attributes.position, uv=ringGeometry.attributes.uv;
for(let i=0;i<p.count;i++)uv.setXY(i,(Math.hypot(p.getX(i),p.getY(i))-.235)/(.405-.235),.5);
const ring=new T.Mesh(ringGeometry,new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;axis.add(ring);ring.visible=false;
// Modela uma esfera suave, nuvens separadas e os anéis de Saturno com coordenadas UV radiais.
const reticle=new T.Mesh(new T.RingGeometry(.07,.09,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff}));reticle.matrixAutoUpdate=false;reticle.visible=false;scene.add(reticle);
let index=2, ticket=0, stream=null, session=null, hitSource=null, placed=false, overlay=false, selectedImage=null, ringImage=null, cloudImage=null, quickURL=null;
const tilts=[.034,177.4,23.4,25.2,3.1,26.7,97.8,28.3], hours=[1407.6,5832.5,23.934,24.623,9.925,10.7,17.24,16.11];
// Armazena o estado da aplicação e os períodos de rotação de cada planeta.
function texture(img, color=true){const t=new T.Texture(img);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t;}
function assign(mat,key,img,color=true){if(mat[key])mat[key].dispose();mat[key]=texture(img,color);mat.needsUpdate=true;}
// Usa os mesmos mapas da RV, com filtragem anisotrópica para preservar detalhes.
const select=$('planet-select');planets.forEach((planet,i)=>select.add(new Option(planet.name,i)));select.value='2';
async function choose(i){index=i;const request=++ticket;selectedImage=null;ringImage=null;cloudImage=null;cloud.visible=ring.visible=false;model.visible=false;axis.rotation.z=tilts[i]*Math.PI/180;sphere.rotation.y=0; $('quick').hidden=true;
 status('Carregando '+planets[i].name+'...');
 try{const img=await planetTexture(i);if(request!==ticket)return;selectedImage=img;assign(sphere.material,'map',img);sphere.material.color.set(0xffffff);model.visible=placed;if(session&&placed)model.position.y=(i===5?.43:.19)*model.scale.x;
 if(i===2){try{const c=await loadNamed('earth_clouds');if(request!==ticket)return;cloudImage=c;assign(cloud.material,'alphaMap',c,false);cloud.visible=true;}catch(e){}}
 if(i===5){try{const r=await loadNamed('saturn_ring_alpha','png');if(request!==ticket)return;ringImage=r;assign(ring.material,'map',r);ring.visible=true;}catch(e){}}
 if(request!==ticket)return;status(`${planets[i].name} · ${img.naturalWidth} × ${img.naturalHeight} px. `+(session?'Aponte para uma superfície.':overlay?'Toque na câmera para posicionar.':'Escolha um modo de RA.'));
 if(quickSupported)prepareQuick(request);
 }catch(e){if(request===ticket)status('Mapa indisponível. Confira a pasta assets no GitHub.');}}
select.onchange=()=>choose(Number(select.value));
// Atualiza os materiais de acordo com o planeta escolhido, sem forçar a versão 2K.
const quickSupported=Boolean($('quick').relList?.supports?.('ar'));
async function prepareQuick(request){try{
 const [Q,E]=await Promise.all([import('https://esm.sh/three@0.170.0'),import('https://esm.sh/three@0.170.0/examples/jsm/exporters/USDZExporter.js')]);if(request!==ticket)return;
 const group=new Q.Group();const map=new Q.Texture(selectedImage);map.colorSpace=Q.SRGBColorSpace;map.needsUpdate=true;
 const body=new Q.Mesh(new Q.SphereGeometry(.18,96,64),new Q.MeshStandardMaterial({map,roughness:1,metalness:0}));body.position.y=index===5?.43:.19;body.rotation.z=tilts[index]*Math.PI/180;group.add(body);
 if(cloudImage){const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;const ctx=canvas.getContext('2d');ctx.drawImage(cloudImage,0,0,2048,1024);const data=ctx.getImageData(0,0,2048,1024);for(let k=0;k<data.data.length;k+=4){const a=data.data[k];data.data[k]=data.data[k+1]=data.data[k+2]=255;data.data[k+3]=a;}ctx.putImageData(data,0,0);const tex=new Q.CanvasTexture(canvas);tex.colorSpace=Q.SRGBColorSpace;const c=new Q.Mesh(new Q.SphereGeometry(.182,96,64),new Q.MeshStandardMaterial({map:tex,transparent:true,roughness:1}));c.position.copy(body.position);group.add(c);}
 if(ringImage){const g=new Q.RingGeometry(.235,.405,192,1), pos=g.attributes.position,u=g.attributes.uv;for(let j=0;j<pos.count;j++)u.setXY(j,(Math.hypot(pos.getX(j),pos.getY(j))-.235)/(.405-.235),.5);const tex=new Q.Texture(ringImage);tex.colorSpace=Q.SRGBColorSpace;tex.needsUpdate=true;const r=new Q.Mesh(g,new Q.MeshStandardMaterial({map:tex,transparent:true,side:Q.DoubleSide,roughness:1}));r.rotation.x=-Math.PI/2;r.position.copy(body.position);group.add(r);}
 const bytes=await new E.USDZExporter().parseAsync(group,{maxTextureSize:4096});if(request!==ticket)return;if(quickURL)URL.revokeObjectURL(quickURL);quickURL=URL.createObjectURL(new Blob([bytes],{type:'model/vnd.usdz+zip'}));$('quick').href=quickURL;$('quick').hidden=false;
 }catch(e){if(request===ticket)status('RA nativa do iPhone indisponível; você pode usar a sobreposição da câmera.');}}
// Gera um modelo USDZ para o visualizador nativo da Apple, quando disponível. A exportação depende de internet.
function resize(){if(session)return;renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}addEventListener('resize',resize);resize();
function stopCamera(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('camera').srcObject=null;overlay=false;}
$('camera-start').onclick=async()=>{try{stopCamera();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});$('camera').srcObject=stream;await $('camera').play();overlay=true;placed=false;model.visible=false;status('Sobreposição 3D: toque na tela. Não fixa o objeto no espaço físico.');}catch(e){status('Câmera indisponível. Confira a permissão e o HTTPS.');}};
// Abre a câmera traseira quando possível. Este modo não rastreia superfícies reais.
$('view').addEventListener('pointerdown',e=>{if(!overlay||session)return;const v=new T.Vector3(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1,.5).unproject(camera);v.sub(camera.position).normalize();anchor.position.copy(camera.position).addScaledVector(v,1.25);model.position.set(0,0,0);placed=true;model.visible=!!selectedImage;});
// Posiciona o modelo na direção do toque, em uma distância virtual fixa.
function place(){if(!session||!reticle.visible)return;anchor.position.setFromMatrixPosition(reticle.matrix);model.position.set(0,(index===5?.43:.19)*model.scale.x,0);placed=true;model.visible=!!selectedImage;status('Planeta posicionado. Mova o celular ao redor dele.');}
$('xr-start').onclick=async()=>{let next;try{next=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:$('ui')}});stopCamera();session=next;placed=false;model.visible=false;await renderer.xr.setSession(next);const viewer=await next.requestReferenceSpace('viewer');hitSource=await next.requestHitTestSource({space:viewer});next.addEventListener('select',place);next.addEventListener('end',()=>{if(hitSource)hitSource.cancel();hitSource=null;session=null;placed=false;model.visible=false;reticle.visible=false;$('end').hidden=true;$('camera-start').hidden=false;$('xr-start').hidden=false;resize();status('Sessão encerrada.');});$('end').hidden=false;$('camera-start').hidden=true;$('xr-start').hidden=true;status('Mova o celular até detectar uma superfície e toque para posicionar.');}catch(e){if(next)await next.end().catch(()=>{});session=null;resize();status('RA espacial indisponível neste aparelho. Use o modo câmera.');}};
// WebXR detecta superfícies reais e permite observar o planeta de diversos ângulos, sem marcador.
if(navigator.xr)navigator.xr.isSessionSupported('immersive-ar').then(ok=>$('xr-start').hidden=!ok).catch(()=>{});
$('end').onclick=()=>session?.end();$('ui').addEventListener('beforexrselect',e=>{if(e.target.closest('button,select,input,a'))e.preventDefault();});
$('toggle').onclick=()=>{const open=$('controls').hidden;$('controls').hidden=!open;$('toggle').setAttribute('aria-expanded',String(open));};
$('scale').oninput=e=>{const s=Number(e.target.value);model.scale.setScalar(s);if(session)model.position.y=(index===5?.43:.19)*s;};
$('reset').onclick=()=>{placed=false;model.visible=false;status('Toque novamente para posicionar.');};
// Recolhe os controles e modifica a escala ou a posição do objeto sem reiniciar a câmera.
let last=0;renderer.setAnimationLoop((time,frame)=>{const dt=Math.min(.05,(time-last)/1000||0);last=time;sphere.rotation.y+=dt*Math.PI*2*2/hours[index];cloud.rotation.y=sphere.rotation.y*1.025;
 if(session&&frame&&hitSource){const ref=renderer.xr.getReferenceSpace(), hits=frame.getHitTestResults(hitSource);const pose=hits.length?hits[0].getPose(ref):null;reticle.visible=!!pose&&!placed;if(pose)reticle.matrix.fromArray(pose.transform.matrix);}
 renderer.render(scene,camera);});
// Anima a rotação continuamente e atualiza o indicador de superfície a cada quadro.
addEventListener('pagehide',stopCamera);choose(2);
