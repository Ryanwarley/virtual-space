const planets = [
  {name:'Mercúrio', color:'#a8a39b', size:.45, distance:5, period:88, day:'58,6 dias', description:'O planeta mais próximo do Sol.'},
  {name:'Vênus', color:'#d6a65d', size:.65, distance:8, period:225, day:'243 dias', description:'Possui uma atmosfera densa e é o planeta mais quente.'},
  {name:'Terra', color:'#3789c9', size:.72, distance:11, period:365, day:'24 horas', description:'Nosso planeta, com água líquida abundante na superfície.'},
  {name:'Marte', color:'#c65d3b', size:.55, distance:14, period:687, day:'24,6 horas', description:'Conhecido como planeta vermelho.'},
  {name:'Júpiter', color:'#c69b78', size:1.55, distance:19, period:4333, day:'9,9 horas', description:'O maior planeta do Sistema Solar.'},
  {name:'Saturno', color:'#ddc38c', size:1.3, distance:24, period:10759, day:'10,7 horas', description:'Conhecido por seu sistema de anéis.'},
  {name:'Urano', color:'#79c6d0', size:.95, distance:29, period:30688, day:'17,2 horas', description:'Gigante de gelo com eixo de rotação muito inclinado.'},
  {name:'Netuno', color:'#4969d5', size:.92, distance:34, period:60190, day:'16,1 horas', description:'O planeta mais distante do Sol.'}
];
// Guarda os dados dos oito planetas em um array de objetos. Tamanho e distância são ilustrativos; período orbital em dias terrestres.

function setupSelector(select, onChange) {
  planets.forEach((planet, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = planet.name;
    select.appendChild(option);
  });
  // Percorre a lista e cria uma opção de seleção para cada planeta.
  select.value = '2';
  select.addEventListener('change', () => onChange(Number(select.value)));
  onChange(2);
  // Seleciona a Terra inicialmente e chama a função de atualização quando o usuário troca o planeta.
}

function showInfo(index) {
  const planet = planets[index];
  document.getElementById('planet-name').textContent = planet.name;
  document.getElementById('description').textContent = planet.description;
  document.getElementById('period').textContent = planet.period.toLocaleString('pt-BR') + ' dias terrestres';
  document.getElementById('day').textContent = planet.day;
  // Busca o objeto pelo índice e atualiza os textos informativos na interface.
}
