const lista = document.getElementById('lista');
const estado = document.getElementById('estado');
const buscador = document.getElementById('buscador');
let restaurantes = [];

function crearItem(r) {
  const li = document.createElement('li');
  li.className = 'lista-item';

  const enlace = document.createElement('a');
  enlace.href = 'restaurante.html?id=' + r.RESid;
  enlace.textContent = r.RESnombre;

  const info = document.createElement('span');
  info.className = 'etiquetas';
  const tipo = r.REStipo ? r.REStipo + ' · ' : '';
  const nota = r.NumVisitas > 0
    ? '⭐ ' + Number(r.MediaPuntuacion).toFixed(1) + ' (' + r.NumVisitas + ')'
    : 'Sin valoraciones';
  info.textContent = tipo + nota;

  li.append(enlace, info);
  return li;
}

function pintar() {
  const q = buscador.value.trim().toLowerCase();
  const filtrados = restaurantes.filter(r =>
    r.RESnombre.toLowerCase().includes(q) || (r.REStipo || '').toLowerCase().includes(q));
  lista.replaceChildren(...filtrados.map(crearItem));
  estado.textContent = filtrados.length ? '' : 'No hay restaurantes que coincidan.';
}

async function cargar() {
  estado.textContent = 'Cargando...';
  try {
    restaurantes = await api('/restaurantes/ranking');
    pintar();
  } catch (err) {
    estado.textContent = 'No se pudieron cargar los restaurantes: ' + err.message;
  }
}

buscador.addEventListener('input', pintar);
cargar();