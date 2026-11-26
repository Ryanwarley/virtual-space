# Virtual Space — edição final A3

## Executar no Windows
Extraia o ZIP inteiro. Execute INICIAR.bat. Na primeira execução é necessária internet para obter bibliotecas, mapas e marcador. O PowerShell inicia um servidor local e abre o navegador. Mantenha o terminal aberto. Se aparecer erro de recurso, execute INSTALAR-IMAGENS.bat novamente. Não é necessário VS Code.

## Demonstração
1. Abra Realidade Virtual. Clique no nome ou no corpo de um planeta; arraste para orbitar a câmera e use o scroll para alterar altitude.
2. Volte ao Sistema Solar e compare escala didática com escala real. Os planetas são quase invisíveis na escala real: use os nomes ou o seletor.
3. Use o seletor de tempo (horas ou dias por segundo), pausa e botão de órbitas. Observe a translação elíptica, inclinação e rotação distinta. A rotação rápida pode apresentar efeito estroboscópico; use a velocidade de 1 hora/s para observar.
4. Use o modo imersivo para recolher os controles. O botão XR do A-Frame depende de navegador e dispositivo compatíveis.
5. Retorne ao menu. Abra o marcador Hiro em outra tela ou imprima, entre em RA, autorize a câmera e aponte para o marcador. Troque o planeta e ajuste seu tamanho.

## Estudo do código
index.html: menu; style.css: interface; planets.js: dados; textures.js: carregamento de mapas; vr.html e vr.js: cena, órbita, rotação, câmera e iluminação; ar.html e ar.js: marcador e controles; iniciar.ps1: servidor local; instalar-imagens.ps1: recursos.

A equação de Kepler E − e sen(E) = M é resolvida numericamente. A posição da elipse é x = a(cos(E) − e), z = a sqrt(1 − e²) sen(E). A velocidade orbital varia; o Sol está em um foco. O ângulo de rotação é calculado pelo período sideral. A inclinação axial maior que 90° representa a rotação retrógrada. A escala didática comprime distâncias; a real usa um milhão de km por unidade. As fases iniciais e orientação das órbitas são ilustrativas, não efemérides atuais.

## Créditos
Dados aproximados: NASA Planetary Fact Sheet https://nssdc.gsfc.nasa.gov/planetary/factsheet/
Mapas: Solar System Scope, CC BY 4.0, https://www.solarsystemscope.com/textures/ (mapas baseados em dados astronômicos, alguns reconstruídos).
Panorama: ESO/S. Brunier, https://www.eso.org/public/images/eso0932a/ (CC BY 4.0 conforme política ESO, verificar atribuição no arquivo original).
A-Frame 1.6.0 (MIT), AR.js 3.4.7 (MIT). Foto da tela inicial fornecida pelo usuário; verificar autorização de uso na entrega.

## Limitações e entrega
Não há terreno navegável, pouso, efemérides de data real ou sombras físicas completas. A câmera de RA exige localhost ou HTTPS. Os recursos externos não puderam ser baixados neste ambiente; teste o instalador, a câmera e a renderização no Windows antes da entrega. Após instalar, compacte a pasta com assets e libs e confira a execução sem internet.

## Correção de diagnóstico (26/11)
O fundo começa preto e as imagens são aplicadas diretamente ao material 3D. A RA informa quando a câmera está ativa e verifica os arquivos locais do marcador. Mostre o Hiro em outra tela ou impresso; a RA não reconhece rostos. Se o servidor do BAT falhar, use Live Server na pasta do projeto com os recursos já baixados e localhost. A câmera e a renderização ainda precisam ser testadas no equipamento de apresentação.
