const textureNames=['mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune'];
// Identifica os mapas do fornecedor.
function loadImage(url){return new Promise((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';img.onload=()=>resolve(img);img.onerror=reject;img.src=url;});}
// Aguarda o carregamento de uma imagem antes de aplicá-la.
async function loadNamed(name,ext='jpg'){
  const names=[`8k_${name}.${ext}`,`4k_${name}.${ext}`,`2k_${name}.${ext}`];
  for(const file of names){for(const base of ['assets/']){try{return await loadImage(base+file);}catch(_){}}}throw new Error('Mapa indisponível');
}
// Prioriza alta resolução e usa 2K apenas quando a maior não está disponível.
function planetTexture(i){return loadNamed(textureNames[i]);}
// Reutiliza o mesmo mapa nos modos RA e RV.
