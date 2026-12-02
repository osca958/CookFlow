const lista = document.getElementById('lista');
const estado = document.getElementById('estado');

if (!getToken()) location.href = 'login.html?volver=visitas.html';

function crearItem(v) {
  const li = document.createElement('li');
  li.className = 'lista-item';

  const texto = document.createElement('span');
  const enlace = document.createElement('a');
  enlace.href = 'restaurante.html?id=' + v.RESid;
  enlace.textContent = v.RESnombre;
  const detalle = document.createElement('span');
  detalle.className = 'etiquetas';
  const fecha = v.RVfecha ? new Date(v.RVfecha).toLocaleDateString('es-ES') : '';
  detalle.textContent = '⭐ ' + (v.RVpuntuacion || '-') + ' · ' + fecha +
    (v.RVcomentario ? ' · ' + v.RVcomentario : '');
  texto.append(enlace, document.createElement('br'), detalle);

  const borrar = document.createElement('button');
  borrar.className = 'btn-quitar btn-inline';
  borrar.textContent = 'Eliminar';
  borrar.addEventListener('click', async () => {
    if (!confirm('¿Eliminar esta visita?')) return;
    try {
      await api('/visitas/' + v.RESid, { method: 'DELETE' });
      li.remove();
      if (!lista.children.length) estado.textContent = 'Aún no has registrado visitas.';
    } catch (err) { estado.textContent = err.message; }
  });

  li.append(texto, borrar);
  return li;
}

async function cargar() {
  estado.textContent = 'Cargando...';
  try {
    const visitas = await api('/visitas');
    lista.replaceChildren(...visitas.map(crearItem));
    estado.textContent = visitas.length ? '' : 'Aún no has registrado visitas.';
  } catch (err) {
    estado.textContent = 'No se pudieron cargar las visitas: ' + err.message;
  }
}

if (getToken()) cargar();