# Virtual Space — Sistema Solar Interativo

**Centro Universitário de Belo Horizonte (UniBH)**  
**UC:** Computação Gráfica e Realidade Virtual  
**Professor:** Otaviano Martins Monteiro  
**Atividade:** Projeto A3  
**Aluno:** Ryan Warley Alves Fernandes

## 1. Apresentação do projeto

O Virtual Space é uma aplicação web educacional que integra Realidade Virtual (RV) e Realidade Aumentada (RA) para explorar o Sistema Solar. O objetivo é demonstrar conceitos de computação gráfica por meio da visualização tridimensional dos planetas, de seus movimentos e da interação com ambientes virtuais e físicos.

A aplicação possui um menu principal que permite acessar as duas experiências sem instalar programas específicos de modelagem 3D.

## 2. Acesso on-line

**Site do projeto:** [https://ryanwarley.github.io/virtual-space/](https://ryanwarley.github.io/virtual-space/)

**Endereço direto alternativo:** [https://ryanwarley.github.io/virtual-space/Virtual-Space-Final/index.html](https://ryanwarley.github.io/virtual-space/Virtual-Space-Final/index.html)

**Código-fonte:** [Repositório Virtual Space no GitHub](https://github.com/Ryanwarley/virtual-space)

O projeto utiliza o GitHub Pages para hospedagem. Para localizar o endereço publicado no repositório, acesse **Settings → Pages** e consulte o link do site em **Visit site**, quando a publicação estiver concluída. A aba **Actions** permite acompanhar o estado da publicação.

Recomenda-se acessar a versão on-line pelo celular para utilizar a RA, pois a conexão HTTPS é necessária para os recursos de rastreamento espacial no navegador. O endereço principal depende da publicação da última versão do projeto; caso não esteja disponível, utilize o endereço alternativo.

## 3. Execução local no computador

### Opção A — Inicializador para Windows

1. Extraia completamente o arquivo ZIP do projeto.
2. Abra a pasta `Virtual-Space-Final`.
3. Execute o arquivo `INICIAR.bat` com dois cliques.
4. O inicializador cria um servidor local e abre a aplicação no navegador padrão.
5. Mantenha a janela do terminal aberta durante o uso.
6. Para encerrar, pressione `Ctrl + C` no terminal.

As texturas planetárias e o motor gráfico A-Frame estão incluídos no pacote. O arquivo `INSTALAR-IMAGENS.bat` é uma ferramenta opcional de reparo de recursos que requer internet, não uma etapa obrigatória da execução normal.

### Opção B — Visual Studio Code

1. Abra a pasta extraída no Visual Studio Code.
2. Instale a extensão **Live Server**, caso não esteja instalada.
3. Abra `index.html` e clique com o botão direito em **Open with Live Server** (ou em **Go Live**).
4. Acesse o menu principal no navegador.

Não é necessário utilizar o VS Code se o inicializador funcionar normalmente. A execução local destina-se principalmente à demonstração da RV; para a RA espacial no celular, utilize a versão HTTPS publicada.

## 4. Realidade Virtual (RV)

O ambiente virtual apresenta o Sol e os oito planetas em três dimensões. Os planetas possuem texturas, inclinações axiais e movimentos individuais de rotação e translação. É possível observar o Sistema Solar como um todo ou explorar cada planeta separadamente.

| Controle | Função |
|---|---|
| Clique em um planeta ou em seu nome | Inicia a aproximação animada da câmera |
| Arrastar o mouse ou tocar e arrastar | Altera o ângulo de observação |
| Scroll do mouse ou botões Zoom + / − | Ajusta a aproximação |
| Sistema Solar | Retorna à visão geral |
| Centralizar | Restaura a visualização |
| Pausar tempo | Interrompe a evolução do tempo simulado |
| Tempo | Ajusta a velocidade da simulação, de 1 hora/s a 1.000 dias/s |
| Escala real / didática | Alterna a proporção de tamanhos e distâncias |
| Ocultar órbitas / nomes | Ajusta os elementos visuais da cena |
| Modo imersivo / controles | Recolhe ou restaura a interface |

A escala didática facilita a observação simultânea dos planetas. A escala real utiliza uma unidade gráfica equivalente a um milhão de quilômetros, tornando os planetas muito pequenos em relação às distâncias orbitais.

## 5. Realidade Aumentada (RA)

A RA utiliza rastreamento espacial para posicionar um modelo tridimensional de planeta no ambiente físico, sem necessidade de marcador Hiro. Em aparelhos compatíveis, o objeto permanece associado a uma posição no espaço e pode ser observado de diferentes ângulos ao movimentar o celular.

### Android

1. Abra o site pelo Google Chrome em um dispositivo compatível com ARCore/WebXR e com os serviços de RA instalados.
2. Selecione **Realidade Aumentada** e escolha o planeta.
3. Pressione **Ver no ambiente** e autorize as permissões solicitadas.
4. Movimente o celular lentamente até reconhecer uma superfície.
5. Toque para posicionar o planeta e observe-o de diferentes ângulos.

### iPhone

1. Abra o site pelo Safari em um aparelho compatível com AR Quick Look.
2. Entre na RA e escolha um planeta.
3. Aguarde a preparação do modelo e pressione **Ver no ambiente** quando disponível.
4. No visualizador nativo, selecione a opção RA, se necessário, e movimente o celular para reconhecer uma superfície.
5. Posicione o objeto e explore-o ao redor.

O Android utiliza WebXR e mantém a animação programada em JavaScript. O iPhone utiliza Quick Look com um modelo USDZ estático, cuja preparação exige conexão com a internet. A RA espacial não é oferecida pela webcam comum do notebook nesta versão. Não há modo de simples sobreposição de imagem sobre a câmera.

## 6. Conceitos de computação gráfica aplicados

- **Modelagem tridimensional:** esferas e anéis representam os corpos celestes.
- **Rotação:** movimento em torno do próprio eixo, calculado a partir do período de rotação de cada planeta.
- **Translação:** movimento orbital em torno do Sol, com trajetórias elípticas aproximadas e velocidade variável. A equação de Kepler é resolvida numericamente para calcular as posições.
- **Escalonamento:** alteração das proporções de visualização e do tamanho dos modelos na RA.
- **Mapeamento UV e texturização:** associação de imagens bidimensionais às superfícies dos modelos tridimensionais.
- **Iluminação e renderização:** aplicação de materiais, luzes, perspectiva e câmera para gerar a representação visual da cena.
- **Interatividade:** seleção dos planetas, animação da câmera, zoom e controle do tempo simulado.
- **Rastreamento espacial:** detecção de superfícies e posicionamento dos objetos virtuais no ambiente físico em dispositivos compatíveis.

## 7. Tecnologias e organização do código

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Interface e adaptação a telas menores |
| JavaScript | Interações, animações, cálculos e controle da aplicação |
| A-Frame / Three.js | Modelagem, materiais e renderização 3D |
| WebXR | Sessões de RA e detecção de superfícies no Android compatível |
| USDZ / Apple Quick Look | Visualização espacial em aparelhos iOS compatíveis |
| PowerShell | Inicialização do servidor local no Windows |
| GitHub Pages | Hospedagem HTTPS da aplicação |

```text
virtual-space/
├── index.html                 # Entrada principal do site publicado
├── .nojekyll
├── README.md
└── Virtual-Space-Final/
    ├── index.html             # Menu da aplicação
    ├── vr.html / vr.js         # Ambiente virtual, câmera e órbitas
    ├── ar.html / ar.js         # Realidade aumentada espacial
    ├── planets.js             # Dados astronômicos
    ├── textures.js            # Carregamento das texturas
    ├── style.css              # Estilos gerais
    ├── ar-mobile.css          # Interface móvel da RA
    ├── assets/                # Imagens e mapas planetários
    ├── libs/                  # Motor gráfico local
    ├── INICIAR.bat             # Inicializador Windows
    ├── iniciar.ps1            # Servidor HTTP local
    └── INSTALAR-IMAGENS.bat    # Reparo opcional dos recursos
```

Os principais blocos do código-fonte possuem comentários explicativos em português.

## 8. Sugestão de demonstração prática

Primeiramente, abra o modo RV no computador, observe as órbitas, altere a velocidade do tempo, selecione um planeta e demonstre a aproximação da câmera. Em seguida, abra a RA no celular pelo endereço publicado, escolha um planeta e demonstre o posicionamento espacial e a mudança de perspectiva ao movimentar o aparelho.

## 9. Limitações e requisitos de compatibilidade

As órbitas e orientações iniciais são aproximações para fins educacionais, e não representam posições astronômicas em tempo real. A exploração permite observar e aproximar os globos, mas não inclui pouso ou navegação sobre terrenos. A resolução das texturas varia conforme o planeta e a capacidade gráfica do dispositivo. A RA depende de hardware, navegador e serviços compatíveis; o modo RV pode ser utilizado sem óculos de realidade virtual. Recomenda-se validar a execução local e a RA no aparelho escolhido antes da demonstração.

## 10. Referências e créditos

- NASA — Planetary Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- Solar System Scope — mapas planetários (CC BY 4.0): https://www.solarsystemscope.com/textures/ — alguns mapas foram redimensionados.
- ESO / S. Brunier — panorama da Via Láctea: https://www.eso.org/public/images/eso0932a/ — conferir atribuição do recurso original.
- A-Frame (MIT): https://aframe.io/
- Three.js (MIT): https://threejs.org/
- WebXR: https://immersiveweb.dev/
- Apple AR Quick Look: https://developer.apple.com/augmented-reality/quick-look/

A imagem da Terra utilizada na página inicial foi fornecida durante o desenvolvimento; sua autoria e autorização de distribuição devem ser confirmadas.
