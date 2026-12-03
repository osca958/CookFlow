const id = new URLSearchParams(location.search).get('id');
const estado = document.getElementById('estado');
const articulo = document.getElementById('receta');
const mensaje = document.getElementById('mensaje');

let recetaActual = null;

function aviso(texto, error = false) {
  mensaje.textContent = texto;
  mensaje.className = 'mensaje' + (error ? ' error' : '');
}

function boton(texto, onClick) {
  const b = document.createElement('button');
  b.className = 'btn';
  b.textContent = texto;
  b.addEventListener('click', onClick);
  return b;
}

async function cargar() {
  if (!id) { estado.textContent = 'Receta no indicada.'; return; }
  try {
    const [r, ingredientes] = await Promise.all([
      api('/recetas/' + id),
      api('/recetas/' + id + '/ingredientes')
    ]);
    recetaActual = r;

    document.title = r.RECtitulo + ' - CookFlow';
    document.getElementById('titulo').textContent = r.RECtitulo;
    document.getElementById('descripcion').textContent = r.RECdescripcion || '';

    const foto = document.getElementById('foto');
    if (r.RECimagen) {
      const img = document.createElement('img');
      img.src = r.RECimagen;
      img.alt = r.RECtitulo;
      foto.replaceChildren(img);
    } else {
      foto.textContent = '🍽️';
    }

    const datos = document.getElementById('datos');
    const t = document.createElement('span');
    t.textContent = r.RECtiempo ? '⏱ ' + r.RECtiempo + ' min' : '';
    const d = document.createElement('span');
    d.textContent = r.RECdificultad || '';
    datos.replaceChildren(t, d);

    const ul = document.getElementById('ingredientes');
    if (ingredientes.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Esta receta aún no tiene ingredientes.';
      ul.replaceChildren(li);
    } else {
      ul.replaceChildren(...ingredientes.map(i => {
        const li = document.createElement('li');
        const cant = [i.RIcantidad != null ? Number(i.RIcantidad) : '', i.RIunidad]
          .filter(x => x !== '' && x != null).join(' ');
        li.textContent = (cant ? cant + ' de ' : '') + (i.INnombre || '');
        return li;
      }));
    }

    await pintarAcciones();
    articulo.hidden = false;
    estado.textContent = '';
  } catch (err) {
    estado.textContent = 'No se pudo cargar la receta: ' + err.message;
  }
}

async function pintarAcciones() {
  const acciones = document.getElementById('acciones');

  if (!getToken()) {
    const a = document.createElement('a');
    a.href = 'login.html?volver=' + encodeURIComponent('receta.html?id=' + id);
    a.textContent = 'Inicia sesión para guardar favoritos y crear listas de la compra';
    acciones.replaceChildren(a);
    return;
  }

    let esFavorita = false;
  try {
    const favs = await api('/favoritos');
    esFavorita = favs.some(f => String(f.RECid) === String(id));
  } catch (err) { /* si falla, se asume que no */ }

  const fav = boton(esFavorita ? '♥ Quitar de favoritos' : '♡ Añadir a favoritos', async () => {
    try {
      if (esFavorita) {
        await api('/favoritos/' + id, { method: 'DELETE' });
        esFavorita = false;
        aviso('Quitada de favoritos');
      } else {
        await api('/favoritos/' + id, { method: 'POST' });
        esFavorita = true;
        aviso('Añadida a favoritos');
      }
      fav.textContent = esFavorita ? '♥ Quitar de favoritos' : '♡ Añadir a favoritos';
    } catch (err) { aviso(err.message, true); }
  });

  const caja = document.createElement('span');
  caja.className = 'caja-lista';
  const select = document.createElement('select');

  try {
    const listas = await api('/listas');
    listas.forEach(l => {
      const op = document.createElement('option');
      op.value = l.LCid;
      op.textContent = l.LCnombre + ' · ' + (l.LCpax || 1) + ' pax';
      select.appendChild(op);
    });
    if (!listas.length) {
      const op = document.createElement('option');
      op.value = '';
      op.textContent = 'Sin listas (créala en Mis listas)';
      select.appendChild(op);
      select.disabled = true;
    }
  } catch (err) { /* si falla, el selector queda vacío */ }

  const anadir = boton('🛒 Añadir a la lista', async () => {
    if (!select.value) return aviso('Primero crea una lista en "Mis listas"', true);
    try {
      await api('/listas/' + select.value + '/receta/' + id, { method: 'POST' });
      aviso('Ingredientes añadidos a la lista');
    } catch (err) { aviso(err.message, true); }
  });

  caja.append(select, anadir);
  const botones = [fav, caja];

  const u = getUsuario();
  if (u && recetaActual && (u.USid === recetaActual.USid || u.USrol === 'admin')) {
    const editar = document.createElement('a');
    editar.className = 'btn btn-enlace';
    editar.href = 'formulario-receta.html?id=' + id;
    editar.textContent = '✏️ Editar';

    const eliminar = boton('🗑 Eliminar', async () => {
      if (!confirm('¿Eliminar esta receta? No se puede deshacer.')) return;
      try {
        await api('/recetas/' + id, { method: 'DELETE' });
        location.href = 'index.html';
      } catch (err) { aviso(err.message, true); }
    });
    eliminar.classList.add('btn-peligro');
    botones.push(editar, eliminar);
  }

  acciones.replaceChildren(...botones);
}

cargar();