const marker = document.getElementById('marker');
const model = document.getElementById('planet-model');
const sphere = document.getElementById('ar-planet');
const ring = document.getElementById('ar-ring');
const statusText = document.getElementById('status');
// Obtém referências para os objetos tridimensionais e o texto de status.

let currentRequest = 0;
setupSelector(document.getElementById('planet-select'), async index => {
  const ticket = ++currentRequest;
  sphere.setAttribute('material', {color:planets[index].color,src:''});
  sphere.setAttribute('visible', true);
  ring.setAttribute('visible', index === 5);
  showInfo(index);
  try {
    const img = await loadImage('assets/2k_'+textureNames[index]+'.jpg').catch(()=>planetTexture(index));
    if (ticket !== currentRequest) return;
    const mesh=sphere.getObject3D('mesh');
    if(mesh){const tex=new AFRAME.THREE.Texture(img);tex.colorSpace=AFRAME.THREE.SRGBColorSpace;tex.needsUpdate=true;if(mesh.material.map)mesh.material.map.dispose();mesh.material.map=tex;mesh.material.color.set(0xffffff);mesh.material.needsUpdate=true;}
    else sphere.setAttribute('material', {src:img.src,color:'#fff',roughness:1,metalness:0});
    sphere.setAttribute('visible', true);
    ring.setAttribute('visible', index === 5);
  } catch (_) {
    if (ticket === currentRequest) statusText.textContent = 'Imagem indisponível: execute INICIAR.bat.';
  }
});
// Usa os mesmos mapas astronômicos do modo RV e usa cor indicativa se o mapa não estiver disponível.

document.getElementById('scale').addEventListener('input', event => {
  const scale = Number(event.target.value);
  model.setAttribute('scale', `${scale} ${scale} ${scale}`);
  model.setAttribute('position', `0 ${.75 * scale} 0`);
});
// Aplica a mesma escala aos três eixos e ajusta a altura para manter o planeta acima do marcador.

marker.addEventListener('markerFound', () => {
  statusText.textContent = 'Marcador encontrado!';
});
marker.addEventListener('markerLost', () => {
  statusText.textContent = 'Marcador perdido. Aponte a câmera novamente.';
});
// Atualiza o texto quando o AR.js detecta ou perde o marcador físico.

window.addEventListener('camera-error', () => {
  statusText.textContent = 'Não foi possível acessar a câmera. Verifique as permissões e use localhost ou HTTPS.';
});
// Informa possíveis problemas de acesso à câmera.
if (!window.isSecureContext) {
  statusText.textContent = 'Abra a aplicação em localhost ou HTTPS para usar a câmera.';
}
// Verifica se o navegador está em um contexto seguro, exigido para a câmera.

// Diferencia a webcam ligada do reconhecimento efetivo do marcador.
const sceneAR=document.querySelector('a-scene');
window.addEventListener('camera-init',()=>{statusText.textContent='Camera ativa. Mostre o marcador Hiro.';});
const monitor=setInterval(()=>{const video=document.querySelector('video');if(video && video.readyState>=2){clearInterval(monitor);if(!marker.object3D.visible || statusText.textContent.startsWith('Aguardando'))statusText.textContent='Camera ativa. Mostre o marcador Hiro.';}},500);
// Verifica se os arquivos de rastreamento respondem corretamente pelo servidor local.
Promise.all(['assets/camera_para.dat','assets/patt.hiro'].map(async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);const b=await r.arrayBuffer();if(b.byteLength<100)throw Error(path);})).catch(err=>{clearInterval(monitor);statusText.textContent='Falha no arquivo de rastreamento: '+err.message;});
