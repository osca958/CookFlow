if (!getToken()) location.href = 'login.html?volver=misrestaurantes.html';

const form = document.getElementById('form');
const lista = document.getElementById('lista');
const mensaje = document.getElementById('mensaje');
const cancelar = document.getElementById('cancelar');
let editando = null;

function aviso(t, error = false) { mensaje.textContent = t; mensaje.className = 'mensaje' + (error ? ' error' : ''); }

function salirEdicion() {
  editando = null; form.reset(); cancelar.hidden = true;
  form.querySelector('button[type="submit"]').textContent = 'Añadir';
}

function crearItem(r) {
  const li = document.createElement('li');
  li.className = 'lista-item';

  const texto = document.createElement('span');
  const enlace = document.createElement('a');
  enlace.href = 'restaurante.html?id=' + r.RESid;
  enlace.textContent = r.RESnombre;
  const detalle = document.createElement('span');
  detalle.className = 'etiquetas';
  detalle.textContent = [r.REStipo, r.RESdireccion,
    r.RVpuntuacion ? '⭐ ' + r.RVpuntuacion : 'Sin valorar'].filter(Boolean).join(' · ');
  texto.append(enlace, document.createElement('br'), detalle);

  const acciones = document.createElement('span');
  acciones.className = 'caja-lista';

  const editar = document.createElement('button');
  editar.className = 'btn-quitar btn-inline';
  editar.style.color = 'inherit';
  editar.textContent = 'Editar';
  editar.addEventListener('click', () => {
    editando = r;
    form.nombre.value = r.RESnombre;
    form.direccion.value = r.RESdireccion || '';
    form.tipo.value = r.REStipo || '';
    cancelar.hidden = false;
    form.querySelector('button[type="submit"]').textContent = 'Guardar cambios';
    form.nombre.focus();
  });

  const borrar = document.createElement('button');
  borrar.className = 'btn-quitar btn-inline';
  borrar.textContent = 'Eliminar';
  borrar.addEventListener('click', async () => {
    if (!confirm('¿Eliminar este restaurante y su valoración?')) return;
    try { await api('/restaurantes/mios/' + r.RESid, { method: 'DELETE' }); aviso('Eliminado'); cargar(); }
    catch (err) { aviso(err.message, true); }
  });

  acciones.append(editar, borrar);
  li.append(texto, acciones);
  return li;
}

async function cargar() {
  try {
    const filas = await api('/restaurantes/mios');
    lista.replaceChildren(...filas.map(crearItem));
    if (!filas.length) aviso('Aún no has añadido restaurantes.');
  } catch (err) { aviso(err.message, true); }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cuerpo = JSON.stringify({
    nombre: form.nombre.value.trim(),
    direccion: form.direccion.value.trim() || null,
    tipo: form.tipo.value.trim() || null
  });
  try {
    if (editando) await api('/restaurantes/mios/' + editando.RESid, { method: 'PUT', body: cuerpo });
    else await api('/restaurantes/mios', { method: 'POST', body: cuerpo });
    aviso(editando ? 'Cambios guardados' : 'Restaurante añadido');
    salirEdicion(); cargar();
  } catch (err) { aviso(err.message, true); }
});
cancelar.addEventListener('click', salirEdicion);

cargar();