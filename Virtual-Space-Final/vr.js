const scene = document.querySelector('#scene');
const $ = id => document.getElementById(id);
const radii = [2439.7,6051.8,6371,3389.5,69911,58232,25362,24622];
const distances = [57.909,108.21,149.598,227.956,778.479,1433.53,2872.46,4495.06];
const bodies = [], maps = [];
let selected=2, mode='solar', real=false, paused=false, days=0, yaw=0, pitch=.95, zoom=85;
let speed=1, showOrbits=true, showLabels=true;
const ecc=[.206,.007,.017,.093,.049,.057,.046,.011];
const tilt=[.034,177.4,23.4,25.2,3.1,26.7,97.8,28.3];
const hours=[1407.6,5832.5,23.9,24.6,9.9,10.7,17.2,16.1];
const inclination=[7,3.4,0,1.85,1.3,2.49,.77,1.77];
// Excentricidade, inclinação axial, período sideral e inclinação orbital aproximados (NASA).
// O eixo superior a 90 graus já representa o sentido retrógrado de Vênus e Urano.
const tau=2*Math.PI;
function positionAt(i, E, a){
  const z=a*Math.sqrt(1-ecc[i]**2)*Math.sin(E), inc=inclination[i]*Math.PI/180;
  return new T.Vector3(a*(Math.cos(E)-ecc[i]),z*Math.sin(inc),z*Math.cos(inc));
}
// Elipse com o Sol em um foco; inclina a trajetória no espaço tridimensional.
function anomaly(i){
  const M=(days/planets[i].period*tau+i*.72)%tau; let E=M;
  for(let k=0;k<6;k++) E-=(E-ecc[i]*Math.sin(E)-M)/(1-ecc[i]*Math.cos(E));
  return E;
}
// Resolve a equação de Kepler por seis iterações: E - e sen(E) = M.
function spin(i){return (days*24/hours[i]%1)*tau;}
// Converte dias simulados em ângulo de rotação sideral, independente da órbita.

// Dados físicos em km e milhões de km, além do estado dos controles.
function entity(tag, parent, attrs={}) {
  const e=document.createElement(tag); Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v)); parent.appendChild(e); return e;
}
// Cria objetos A-Frame com os atributos especificados.
function applyMap(e,img,extra={}) {
  const apply = () => {
    const mesh=e.getObject3D('mesh'); if(!mesh || !mesh.material) return;
    const tex=new T.Texture(img); tex.colorSpace=T.SRGBColorSpace; tex.needsUpdate=true;
    tex.anisotropy=Math.min(8,scene.renderer.capabilities.getMaxAnisotropy());
    const mat=mesh.material; if(mat.map && mat.map.userData.virtualSpace) mat.map.dispose();
    tex.userData.virtualSpace=true; mat.map=tex; mat.color.set(0xffffff); mat.needsUpdate=true;
  };
  if(e.getObject3D('mesh')) apply(); else e.addEventListener('object3dset',apply,{once:true});
  // Aplica a imagem ja decodificada diretamente ao material, sem uma segunda requisicao do A-Frame.
}
// Aplica o mapa ao material sem tingir a fotografia.
const T=AFRAME.THREE;
const target=new T.Vector3();
let flight=null;
// Guarda o centro observado e o estado da viagem animada.
function ringMesh(parent, inner, outer) {
  const e=entity('a-entity',parent,{rotation:'-90 0 0'});
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1;
  const ctx=canvas.getContext('2d');
  for(let x=0;x<2048;x++){
    const u=x/2047, gap=u>.60&&u<.65;
    const v=0.72+0.10*Math.sin(x*.08)+0.045*Math.sin(x*.71);
    ctx.fillStyle=`rgba(${Math.round(192*v)},${Math.round(177*v)},${Math.round(150*v)},${gap?.035:(u<.15?.28:.83)})`;
    ctx.fillRect(x,0,1,1);
  }
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,depthWrite:false});
  const mesh=new T.Mesh(new T.RingGeometry(inner,outer,256,1),mat);e.setObject3D('mesh',mesh);
  function resize(i,o){
    const g=new T.RingGeometry(i,o,256,1),pos=g.attributes.position,uv=g.attributes.uv;
    for(let n=0;n<pos.count;n++)uv.setXY(n,(Math.hypot(pos.getX(n),pos.getY(n))-i)/(o-i),.5);
    uv.needsUpdate=true;mesh.geometry.dispose();mesh.geometry=g;
  }
  e.resizeRing=resize;resize(inner,outer);
  loadNamed('saturn_ring_alpha','png').then(img=>{
    // Converte a faixa fotográfica em coordenadas radiais para evitar um disco uniforme.
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    c.getContext('2d').drawImage(img,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    if(c.width<c.height){tex.rotation=Math.PI/2;tex.center.set(.5,.5);}
    mat.map=tex;mat.needsUpdate=true;texture.dispose();
  }).catch(()=>{});
  return e;
}
// Constrói anéis suaves com UV radial; a reserva é uma aproximação de faixas, não fotografia.
function build() {
  planets.forEach((p,i)=>{
    const pivot=entity('a-entity',$('solar'));
    const axis=entity('a-entity',pivot,{rotation:`0 0 ${tilt[i]}`});
    const body=entity('a-sphere',axis,{radius:p.size,'segments-width':96,'segments-height':64,color:p.color});
    const orbit=entity('a-entity',$('solar'));
    // A trajetória será desenhada com uma linha elíptica tridimensional.
    const ring=i===5?ringMesh(axis,p.size*1.3,p.size*2.25):null;
    const label=document.createElement('button'); label.className='planet-label'; label.textContent=p.name; label.onclick=()=>flyTo(i); $('labels').appendChild(label);
    bodies.push({pivot,axis,body,orbit,ring,label});
    // Nome clicável mantém os planetas acessíveis mesmo na escala real.
    maps[i]=loadImage('assets/2k_'+textureNames[i]+'.jpg').then(img=>{applyMap(body,img);return img;}).catch(()=>null);
  });
  ringMesh($('ring'),12.8,23);
  const atmosphere=new T.Mesh(new T.SphereGeometry(10.19,96,64),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{},vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.0);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n; varying vec3 v; void main(){float rim=pow(1.0-max(0.0,dot(normalize(n),normalize(v))),4.0);gl_FragColor=vec4(0.15,0.48,1.0,rim*0.45);}'}));
  $('atmosphere').setObject3D('mesh',atmosphere);
  // Efeito Fresnel: o brilho azul se concentra no horizonte da atmosfera terrestre.
  loadNamed('sun').then(img=>applyMap($('sun'),img,{shader:'flat'})).catch(()=>{});
  loadImage('assets/milky-way.jpg').then(img=>applyMap($('sky'),img,{shader:'flat'})).catch(()=>{});
  Promise.all(maps).then(results=>{if(mode==='solar') $('texture-status').textContent=`${results.filter(Boolean).length}/8 mapas carregados. Se faltarem mapas, execute INICIAR.bat.`;});
}
// Constrói oito planetas, órbitas e carrega mapas independentes.
function orbitPositions() {
  bodies.forEach(({pivot,body,orbit,ring},i)=>{
    const r=real?distances[i]:planets[i].distance;
    const size=real?radii[i]/1e6:planets[i].size;
    pivot.object3D.position.copy(positionAt(i,anomaly(i),r));
    if(body.lastSize!==size){body.setAttribute('radius',size);body.lastSize=size;} body.object3D.rotation.y=spin(i);
    if(orbit.lastRadius!==r){
      const old=orbit.getObject3D('line'); if(old){old.geometry.dispose();old.material.dispose();orbit.removeObject3D('line');}
      const points=Array.from({length:257},(_,j)=>positionAt(i,j/256*tau,r));
      orbit.setObject3D('line',new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x526580,transparent:true,opacity:.55})));
      orbit.lastRadius=r;
    }
    orbit.object3D.visible=showOrbits;
    // Reconstrói as linhas somente ao trocar a escala, evitando trabalho a cada quadro.
    if(ring&&ring.lastSize!==size){ring.resizeRing(size*1.3,size*2.25);ring.lastSize=size;}
  });
  const sr=real?.69634:3.5;if($('sun').lastRadius!==sr){$('sun').setAttribute('radius',sr);$('sun').lastRadius=sr;}
}
// Atualiza translação elíptica, rotação sideral e tamanhos em cada escala.
function view() {
  const pos=$('rig').object3D.position;
  pos.set(zoom*Math.cos(pitch)*Math.sin(yaw),zoom*Math.sin(pitch),zoom*Math.cos(pitch)*Math.cos(yaw));
  pos.add(target); $('sky').object3D.position.copy(pos);  $('rig').object3D.lookAt(target); $('rig').object3D.rotateY(Math.PI);
  // A câmera orbital sempre aponta para o centro da cena.
  $('altitude').textContent=mode==='planet'?'Altitude: '+Math.round((zoom/10-1)*radii[selected]).toLocaleString('pt-BR')+' km':'';
}
function overview() {
  ticket++;flight=null;target.set(0,0,0);mode='solar'; $('solar').setAttribute('visible',true); $('world').setAttribute('visible',false);
  $('sunlight').setAttribute('light','intensity',1.6);$('close-light').setAttribute('light','intensity',0); $('sunlight').setAttribute('visible',true);$('close-light').setAttribute('visible',false); zoom=real?9800:Math.max(65,65/Math.max(.65,Math.min(1,innerWidth/innerHeight)));  pitch=.95; yaw=0;
  $('planet-name').textContent='Sistema Solar'; $('description').textContent='Oito planetas em movimento ao redor do Sol.'; $('distance').textContent=''; $('texture-status').textContent='Órbitas animadas. Selecione um planeta para explorar.'; view();
}
// Retorna à visão geral, sem perder a animação orbital.
let ticket=0;
async function explore() {
  const request=++ticket; flight=null;target.set(0,0,0);mode='planet'; $('solar').setAttribute('visible',false); $('world').setAttribute('visible',true);
  $('sunlight').setAttribute('light','intensity',0);$('close-light').setAttribute('light','intensity',1.6); $('sunlight').setAttribute('visible',false);$('close-light').setAttribute('visible',true); $('world-axis').object3D.rotation.z=tilt[selected]*Math.PI/180; zoom=selected===5?65:32; pitch=selected===5?.38:.1; yaw=0; showInfo(selected); view();
  $('globe').setAttribute('material',{color:planets[selected].color,src:''}); $('atmosphere').setAttribute('visible',selected===2); $('clouds').setAttribute('visible',false); $('ring').setAttribute('visible',selected===5);
  $('texture-status').textContent='Carregando mapa...';
  const img=await planetTexture(selected).catch(()=>maps[selected]); if(request!==ticket||mode!=='planet')return;
  if(img){applyMap($('globe'),img); $('texture-status').textContent=`Mapa carregado: ${img.naturalWidth} × ${img.naturalHeight} px.`;}
  else $('texture-status').textContent='Mapa indisponível. Instale as imagens; a esfera é apenas indicativa.';
  if(selected===2) loadNamed('earth_clouds').then(cloud=>{if(request!==ticket||mode!=='planet')return; const tex=new T.Texture(cloud);tex.needsUpdate=true;
    const mesh=$('clouds').getObject3D('mesh');
    if(mesh){if(mesh.material.alphaMap)mesh.material.alphaMap.dispose();mesh.material.alphaMap=tex;mesh.material.color.set(0xffffff);mesh.material.transparent=true;mesh.material.opacity=.85;mesh.material.depthWrite=false;mesh.material.needsUpdate=true;}
    // Usa a luminosidade do mapa como transparência das nuvens, sem cobrir os oceanos.
    $('clouds').setAttribute('visible',true);}).catch(()=>{});
}
// A seleção carrega o globo local e adiciona uma camada independente de nuvens terrestres.
function flyTo(i){
  selected=i;$('planet-select').value=String(i);showInfo(i);
  $('distance').textContent='Distância média: '+distances[i]+' milhões de km';
  if(mode==='planet'){explore();return;}
  flight={start:performance.now(),from:target.clone(),zoom, pitch,yaw,index:i};
  $('texture-status').textContent='Viajando até '+planets[i].name+'...';
}
// Inicia uma aproximação contínua até o planeta selecionado.
function updateFlight(now){
  if(!flight)return;
  const f=flight,t=Math.min(1,(now-f.start)/2400),ease=t*t*(3-2*t);
  const body=bodies[f.index],end=body.pivot.object3D.position;
  const size=real?radii[f.index]/1e6:planets[f.index].size;
  target.copy(f.from).lerp(end,ease);zoom=Math.exp(Math.log(f.zoom)*(1-ease)+Math.log(size*(f.index===5?6.5:3.2))*ease);
  pitch=f.pitch+( (f.index===5?.38:.1)-f.pitch)*ease;yaw=f.yaw*(1-ease);view();
  if(t===1)explore();
}
// Interpola o centro e a distância da câmera; acompanha o planeta mesmo em movimento.
function pickPlanet(e){
  if(mode!=='solar'||flight)return;
  const rect=scene.canvas.getBoundingClientRect(),camera=scene.camera;
  if(!camera)return;scene.object3D.updateMatrixWorld(true);
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
  const meshes=bodies.map(b=>b.body.getObject3D('mesh')).filter(Boolean);
  const hit=ray.intersectObjects(meshes,false)[0];
  if(hit){const index=bodies.findIndex(b=>b.body.getObject3D('mesh')===hit.object);if(index>=0){flyTo(index);return;}}
  let best=-1,dist=22;
  bodies.forEach((b,i)=>{const v=b.pivot.object3D.getWorldPosition(new T.Vector3()).project(camera);if(v.z<-1||v.z>1)return;
    const d=Math.hypot(rect.left+(v.x+1)*rect.width/2-e.clientX,rect.top+(1-v.y)*rect.height/2-e.clientY);
    if(d<dist){dist=d;best=i;}});
  if(best>=0)flyTo(best);
}
// Usa um raio de seleção 3D e uma tolerância de toque para planetas pequenos.
function changeZoom(f) {if(flight)return;zoom=mode==='planet'?Math.max(10.05,Math.min(150,10+(zoom-10)*f)):Math.max(real?1:6,Math.min(real?10500:180,zoom*f));view();}
// Limita o zoom para evitar atravessar o globo em exploração.
function init(){
  build(); let selectorReady=false; setupSelector($('planet-select'),i=>{selected=i;showInfo(i);$('distance').textContent='Distância média: '+distances[i]+' milhões de km';if(mode==='planet')explore();else if(selectorReady)flyTo(i);else $('planet-name').textContent='Sistema Solar';});
  selectorReady=true; $('overview').onclick=overview; $('explore').onclick=()=>flyTo(selected); $('reset').onclick=()=>mode==='solar'?overview():explore();
  $('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Retomar tempo':'Pausar tempo';};
  $('speed').onchange=e=>speed=Number(e.target.value);
  $('orbits').onclick=()=>{showOrbits=!showOrbits;$('orbits').textContent=showOrbits?'Ocultar órbitas':'Mostrar órbitas';};
  $('names').onclick=()=>{showLabels=!showLabels;$('names').textContent=showLabels?'Ocultar nomes':'Mostrar nomes';};
  $('immersive').onclick=()=>{document.body.classList.toggle('hide-controls');};
  // Controles independentes para tempo, trajetórias, nomes e interface imersiva.
  scene.addEventListener('enter-vr',()=>{scene.querySelector('[camera]').setAttribute('look-controls','enabled',true);});
  scene.addEventListener('exit-vr',()=>{const c=scene.querySelector('[camera]');c.setAttribute('look-controls','enabled',false);c.object3D.rotation.set(0,0,0);});
  // Permite rastreamento da cabeça em sessão XR e restaura o controle orbital ao sair.

  $('scale-mode').onclick=()=>{real=!real;$('scale-mode').textContent=real?'Escala didática':'Escala real';overview();};
  $('closer').onclick=()=>changeZoom(.72);$('farther').onclick=()=>changeZoom(1.4);
  let pointer=null, start=null, dragged=false;const c=scene.canvas;c.style.touchAction='none';
  c.addEventListener('pointerdown',e=>{pointer=[e.clientX,e.clientY];start=pointer.slice();dragged=false;c.setPointerCapture(e.pointerId);});
  c.addEventListener('pointermove',e=>{if(!pointer||flight)return;if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)dragged=true;if(!dragged)return;yaw-=(e.clientX-pointer[0])*.006;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-pointer[1])*.006));pointer=[e.clientX,e.clientY];view();});
  c.addEventListener('pointerup',e=>{if(pointer&&!dragged)pickPlanet(e);pointer=null;});['pointercancel','lostpointercapture'].forEach(n=>c.addEventListener(n,()=>pointer=null));
  c.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(e.deltaY*.0015));},{passive:false});
  overview();let previous=performance.now();
  function animate(now){
    if(!paused)days+=Math.min(100,now-previous)/1000*speed; previous=now;
    orbitPositions();updateFlight(now);
    if(mode==='planet'){
      $('globe').object3D.rotation.y=spin(selected);
      $('clouds').object3D.rotation.y=spin(2)*1.025;
      const sunlight=bodies[selected].pivot.object3D.position.clone().normalize().negate().multiplyScalar(25);
      $('close-light').object3D.position.copy(sunlight);
    }
    // A rotação continua na exploração; a direção da luz acompanha a posição orbital real.
    $('clock').textContent=days.toFixed(2)+' dias simulados';
    if(scene.camera){scene.object3D.updateMatrixWorld(true);scene.camera.updateMatrixWorld(true);
      const rect=scene.canvas.getBoundingClientRect();
      bodies.forEach(b=>{const v=b.pivot.object3D.getWorldPosition(new T.Vector3()).project(scene.camera);
        b.label.hidden=mode!=='solar'||!showLabels||!!flight||scene.is('vr-mode')||v.z<-1||v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1;
        if(!b.label.hidden){b.label.style.left=rect.left+(v.x+1)*rect.width/2+'px';b.label.style.top=rect.top+(1-v.y)*rect.height/2+14+'px';}
      });
    }
    // Projeta as posições 3D na tela para criar nomes clicáveis.
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
// Conecta os controles e atualiza as órbitas de acordo com o tempo decorrido.
if(scene.hasLoaded)init();else scene.addEventListener('loaded',init,{once:true});
