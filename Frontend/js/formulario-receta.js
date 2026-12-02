const editId = new URLSearchParams(location.search).get('id');
const form = document.getElementById('form');
const mensaje = document.getElementById('mensaje');
const contFilas = document.getElementById('ingredientes');

if (!getToken()) {
  location.href = 'login.html?volver=' + encodeURIComponent('formulario-receta.html' + location.search);
}

let catalogo = [];

function crearFila(datos = {}) {
  const fila = document.createElement('div');
  fila.className = 'fila-ingrediente';

  const sel = document.createElement('select');
  sel.className = 'ing-select';
  const vacio = document.createElement('option');
  vacio.value = '';
  vacio.textContent = 'Ingrediente...';
  sel.appendChild(vacio);
  catalogo.forEach(i => {
    const op = document.createElement('option');
    op.value = i.INid;
    op.textContent = i.INnombre;
    sel.appendChild(op);
  });
  if (datos.INid) sel.value = datos.INid;

  const cant = document.createElement('input');
  cant.type = 'number';
  cant.className = 'ing-cantidad';
  cant.min = '0';
  cant.step = 'any';
  cant.placeholder = 'Cantidad';
  if (datos.cantidad != null) cant.value = Number(datos.cantidad);

  const uni = document.createElement('input');
  uni.type = 'text';
  uni.className = 'ing-unidad';
  uni.maxLength = 50;
  uni.placeholder = 'g, ml, ud...';
  uni.value = datos.unidad || '';

  const quitar = document.createElement('button');
  quitar.type = 'button';
  quitar.className = 'btn-quitar btn-inline';
  quitar.textContent = '✕';
  quitar.addEventListener('click', () => fila.remove());

  fila.append(sel, cant, uni, quitar);
  contFilas.appendChild(fila);
}

// Resuelve el INid de un ingrediente devuelto por la API (por id o por nombre)
function resolverINid(i) {
  if (i.INid) return Number(i.INid);
  const c = catalogo.find(x => x.INnombre === i.INnombre);
  return c ? c.INid : null;
}

async function cargarReceta() {
  const [r, ings] = await Promise.all([
    api('/recetas/' + editId),
    api('/recetas/' + editId + '/ingredientes')
  ]);
  document.getElementById('titulo-pagina').textContent = 'Editar receta';
  document.getElementById('titulo').value = r.RECtitulo;
  document.getElementById('categoria').value = r.CAid;
  document.getElementById('tiempo').value = r.RECtiempo || '';
  document.getElementById('dificultad').value = r.RECdificultad || 'Media';
  document.getElementById('imagen').value = r.RECimagen || '';
  document.getElementById('descripcion').value = r.RECdescripcion || '';
  ings.forEach(i => crearFila({ INid: resolverINid(i), cantidad: i.RIcantidad, unidad: i.RIunidad }));
  if (!ings.length) crearFila();
}

async function iniciar() {
  try {
    const [cats, ings] = await Promise.all([api('/categorias'), api('/ingredientes')]);
    catalogo = ings;
    const selCat = document.getElementById('categoria');
    cats.forEach(c => {
      const op = document.createElement('option');
      op.value = c.CAid;
      op.textContent = c.CAnombre;
      selCat.appendChild(op);
    });
    if (editId) await cargarReceta(); else crearFila();
  } catch (err) {
    mensaje.textContent = 'No se pudo cargar el formulario: ' + err.message;
  }
}

function leerIngredientes() {
  const lista = [];
  const vistos = new Set();
  for (const fila of contFilas.children) {
    const INid = fila.querySelector('.ing-select').value;
    const cantidad = fila.querySelector('.ing-cantidad').value;
    const unidad = fila.querySelector('.ing-unidad').value.trim();
    if (!INid && !cantidad && !unidad) continue;           // fila vacía
    if (!INid || !(Number(cantidad) > 0)) {
      throw new Error('Cada ingrediente necesita nombre y una cantidad mayor que 0');
    }
    if (vistos.has(INid)) throw new Error('Hay un ingrediente repetido');
    vistos.add(INid);
    lista.push({ INid: Number(INid), cantidad: Number(cantidad), unidad: unidad || null });
  }
  return lista;
}

document.getElementById('anadir').addEventListener('click', () => crearFila());

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  mensaje.textContent = '';
  const boton = form.querySelector('button[type="submit"]');
  boton.disabled = true;

  try {
    const ingredientes = leerIngredientes();
    const tiempo = document.getElementById('tiempo').value;
    const datos = {
      titulo: document.getElementById('titulo').value.trim(),
      descripcion: document.getElementById('descripcion').value.trim(),
      imagen: document.getElementById('imagen').value.trim() || null,
      tiempo: tiempo ? Number(tiempo) : null,
      dificultad: document.getElementById('dificultad').value,
      CAid: Number(document.getElementById('categoria').value)
    };

    let id = editId;
    if (editId) {
      await api('/recetas/' + editId, { method: 'PUT', body: JSON.stringify(datos) });
      // Sustituye los ingredientes: borra los actuales y añade los del formulario
      const actuales = await api('/recetas/' + editId + '/ingredientes');
      for (const a of actuales) {
        const INid = resolverINid(a);
        if (INid) await api('/recetas/' + editId + '/ingredientes/' + INid, { method: 'DELETE' });
      }
    } else {
      const r = await api('/recetas', { method: 'POST', body: JSON.stringify(datos) });
      id = r.id;
    }

    for (const ing of ingredientes) {
      await api('/recetas/' + id + '/ingredientes', { method: 'POST', body: JSON.stringify(ing) });
    }
    location.href = 'receta.html?id=' + id;
  } catch (err) {
    mensaje.textContent = err.message;
    boton.disabled = false;
  }
});

iniciar();