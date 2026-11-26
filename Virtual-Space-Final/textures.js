const localMaps={"sun": ["8k_sun.jpg", "2k_sun.jpg"], "saturn_ring_alpha": ["2k_saturn_ring_alpha.png"], "mars": ["2k_mars.jpg", "4k_mars.jpg", "8k_mars.jpg"], "mercury": ["4k_mercury.jpg", "2k_mercury.jpg", "8k_mercury.jpg"], "uranus": ["2k_uranus.jpg"], "earth_daymap": ["8k_earth_daymap.jpg", "2k_earth_daymap.jpg", "4k_earth_daymap.jpg"], "jupiter": ["8k_jupiter.jpg", "2k_jupiter.jpg"], "neptune": ["2k_neptune.jpg"], "earth_clouds": ["4k_earth_clouds.jpg", "8k_earth_clouds.jpg", "2k_earth_clouds.jpg"], "saturn": ["2k_saturn.jpg", "8k_saturn.jpg"], "venus_atmosphere": ["2k_venus_atmosphere.jpg"]};
// Lista os recursos realmente incluidos no pacote para evitar pedidos de arquivos inexistentes.
const textureNames=['mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune'];
// Identifica os mapas do fornecedor.
function loadImage(url){return new Promise((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';img.onload=()=>resolve(img);img.onerror=reject;img.src=url;});}
// Aguarda o carregamento de uma imagem antes de aplicá-la.
async function loadNamed(name,ext='jpg'){
  const mobile = matchMedia('(pointer: coarse)').matches;
  const names=(localMaps[name]||[]).filter(n=>n.endsWith('.'+ext)).sort((a,b)=>Number(b[0])-Number(a[0]));
  if(mobile && names.some(n=>n.startsWith('4k_'))) { const i=names.findIndex(n=>n.startsWith('4k_')); names.unshift(...names.splice(i,1)); }
  // Prioriza 4K no celular quando disponível, reduzindo pressão sobre a memória gráfica.
  for(const file of names){for(const base of ['assets/']){try{return await loadImage(base+file);}catch(_){}}}throw new Error('Mapa indisponível');
}
// Prioriza alta resolução e usa 2K apenas quando a maior não está disponível.
function planetTexture(i){return loadNamed(textureNames[i]);}
// Reutiliza o mesmo mapa nos modos RA e RV.
