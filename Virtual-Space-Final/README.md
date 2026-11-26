# Virtual Space — entrega e apresentação A3

UniBH · Computação Gráfica e Realidade Virtual · Professor Otaviano Martins Monteiro

## 1. Executar

Extraia o ZIP integralmente. Dentro de `Virtual-Space-Final`, execute `INICIAR.bat` no Windows. O servidor local abre o navegador; mantenha o terminal aberto. Os mapas planetários e o A-Frame já estão incluídos. Não é necessário instalar o VS Code nem baixar imagens na execução normal. Se preferir, abra a pasta no VS Code e use o Live Server em `index.html`. O arquivo `INSTALAR-IMAGENS.bat` é apenas uma ferramenta de reparo opcional (exige internet).

A RV utiliza arquivos locais. Para a RA no celular, acesse a publicação HTTPS. O iPhone exige internet para importar o exportador USDZ. O Android exige um aparelho compatível com WebXR/ARCore e seus serviços de RA instalados.

## 2. Publicar a atualização

A raiz deste pacote contém `index.html`, `.nojekyll` e a pasta `Virtual-Space-Final`. Preserve a pasta `.git` do seu repositório local original. Copie o conteúdo deste pacote para a raiz desse repositório, substituindo os arquivos existentes. Não copie o ZIP para o repositório. Salve as alterações e execute, na raiz original:

```sh
git add .
git commit -m "Revisao final da apresentacao A3"
git push origin main
```

Confirme a publicação na aba Actions. O endereço principal será https://ryanwarley.github.io/virtual-space/ e o anterior continuará disponível. Se necessário, recarregue a página sem cache. O pacote não inclui o histórico Git.

## 3. Roteiro prático (aproximadamente 5 minutos)

1. **Introdução (30 s):** explique que o projeto integra RV e RA para ensino de astronomia.
2. **RV (2 min):** observe os oito planetas em órbita; altere o tempo para 10 dias/s; pause; clique em um planeta; observe a transição, gire a câmera e aproxime. Mostre a Terra, Saturno e o retorno à visão geral. Compare escala didática e real. A escala real reduz drasticamente o tamanho aparente dos planetas; use os nomes clicáveis.
3. **RA (1 min 30 s):** no celular, abra o projeto HTTPS, entre em RA, escolha um planeta nos controles e pressione Ver no ambiente. No Android, movimente o celular para detectar uma superfície e toque para posicionar. No iPhone, aguarde a preparação do modelo, abra o Quick Look e escolha RA, se necessário. Caminhe ao redor do objeto e aproxime-se fisicamente. Não há marcador Hiro. No iPhone, o modelo exportado é estático; a rotação automática é do WebXR no Android. Não há RA espacial pela webcam comum neste projeto.
4. **Código (1 min):** mostre `planets.js`, `vr.js` e `ar.js`: dados, coordenadas, órbitas, rotação e rastreamento espacial.

## 4. Estudo do código

- `index.html`: menu integrado da aplicação.
- `style.css` e `ar-mobile.css`: interface e responsividade.
- `planets.js`: array com dados aproximados e seleção de planetas.
- `textures.js`: carregamento dos mapas locais; prioriza alta resolução, com 4K no celular quando disponível para reduzir memória.
- `vr.html` e `vr.js`: cena 3D, iluminação, câmera, órbitas, rotação e interação.
- `ar.html` e `ar.js`: WebXR, detecção de superfícies, modelo tridimensional e exportação USDZ para Quick Look.
- `iniciar.ps1`: servidor HTTP local; `instalar-imagens.ps1`: reparo de recursos.

A equação de Kepler E − e sen(E) = M é resolvida numericamente. A posição da elipse é x = a(cos(E) − e), z = a sqrt(1 − e²) sen(E). A velocidade orbital varia; o Sol está em um foco. O ângulo de rotação é calculado pelo período sideral. A inclinação axial maior que 90° representa a rotação retrógrada. A escala didática comprime distâncias; a real usa um milhão de km por unidade. As fases iniciais e orientações das órbitas são ilustrativas, não efemérides atuais.

## 5. Checklist antes de apresentar

- [ ] Abrir a RV localmente e no GitHub Pages; conferir os oito mapas e o fundo espacial.
- [ ] Clicar em Terra, Marte e Saturno; conferir a transição e o retorno.
- [ ] Alterar o tempo, pausar e retomar as órbitas.
- [ ] Conferir a versão móvel e os controles recolhíveis.
- [ ] Testar a RA no aparelho que será levado à apresentação, em uma superfície iluminada.
- [ ] Testar Android e iPhone separadamente, se ambos estiverem disponíveis.
- [ ] Conferir a atribuição dos recursos, inclusive a foto fornecida pelo usuário, antes de distribuir.
- [ ] Levar o ZIP como cópia de segurança.

## 6. Limitações e créditos

Não há pouso, terreno navegável, efemérides de data real ou sombras físicas completas. Mapas têm resoluções diferentes conforme a fonte; a qualidade no celular depende da memória gráfica. WebXR e Quick Look dependem do aparelho. Não há sobreposição de câmera simulando RA. A exportação USDZ do iPhone usa até 4K e importa módulos Three.js por HTTPS. O teste físico de RA e o teste visual de RV continuam necessários; a execução do BAT no Windows também precisa ser confirmada.

Dados aproximados: NASA Planetary Fact Sheet — https://nssdc.gsfc.nasa.gov/planetary/factsheet/

Mapas: Solar System Scope, CC BY 4.0 — https://www.solarsystemscope.com/textures/ (mapas baseados em dados astronômicos, alguns reconstruídos; versões 4K redimensionadas a partir dos arquivos fornecidos).

Panorama: ESO/S. Brunier — https://www.eso.org/public/images/eso0932a/ (verificar a atribuição no arquivo original). Foto da tela inicial fornecida pelo usuário; confirmar autorização de uso.

A-Frame 1.6.0 (MIT); Three.js 0.170.0 (MIT) para exportação USDZ. WebXR e Apple Quick Look são APIs/visualizadores das plataformas.
