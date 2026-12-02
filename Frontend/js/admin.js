const u = getUsuario();
if (!getToken() || !u || u.USrol !== 'admin') location.href = 'index.html';

const form = document.getElementById('form');
const lista = document.getElementById('lista');
const mensaje = document.getElementById('mensaje');

// Configuración de cada pestaña
const TABS = {
  categorias: {
    ruta: '/categorias', id: 'CAid',
    campos: [
      { clave: 'nombre', col: 'CAnombre', placeholder: 'Nombre', requerido: true },
      { clave: 'descripcion', col: 'CAdescripcion', placeholder: 'Descripción' }
    ]
  },
  ingredientes: {
    ruta: '/ingredientes', id: 'INid',
    campos: [
      { clave: 'nombre', col: 'INnombre', placeholder: 'Nombre', requerido: true }
    ]
  },
  restaurantes: {
    ruta: '/restaurantes', id: 'RESid',
    campos: [
      { clave: 'nombre', col: 'RESnombre', placeholder: 'Nombre', requerido: true },
      { clave: 'direccion', col: 'RESdireccion', placeholder: 'Dirección' },
      { clave: 'tipo', col: 'REStipo', placeholder: 'Tipo (Italiana...)' }
    ]
  }
};

let tab = 'categorias';
let editando = null; 

function aviso(texto, error = false) {
  mensaje.textContent = texto;
  mensaje.className = 'mensaje' + (error ? ' error' : '');
}

function pintarFormulario() {
  const cfg = TABS[tab];
  const inputs = cfg.campos.map(c => {
    const i = document.createElement('input');
    i.type = 'text';
    i.name = c.clave;
    i.placeholder = c.placeholder;
    i.required = !!c.requerido;
    i.maxLength = 255;
    if (editando) i.value = editando[c.col] || '';
    return i;
  });

  const guardar = document.createElement('button');
  guardar.className = 'btn';
  guardar.type = 'submit';
  guardar.textContent = editando ? 'Guardar cambios' : 'Añadir';
  const botones = [guardar];

  if (editando) {
    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'btn-quitar btn-inline';
    cancelar.textContent = 'Cancelar';
    cancelar.addEventListener('click', () => { editando = null; pintarFormulario(); });
    botones.push(cancelar);
  }
  form.replaceChildren(...inputs, ...botones);
}

function crearItem(fila) {
  const cfg = TABS[tab];
  const li = document.createElement('li');
  li.className = 'lista-item';

  const texto = document.createElement('span');
  texto.textContent = cfg.campos.map(c => fila[c.col]).filter(Boolean).join(' · ');

  const acciones = document.createElement('span');
  acciones.className = 'caja-lista';

  const editar = document.createElement('button');
  editar.className = 'btn-quitar btn-inline';
  editar.style.color = 'inherit';
  editar.textContent = 'Editar';
  editar.addEventListener('click', () => {
    editando = fila;
    pintarFormulario();
    form.querySelector('input').focus();
  });

  const borrar = document.createElement('button');
  borrar.className = 'btn-quitar btn-inline';
  borrar.textContent = 'Eliminar';
  borrar.addEventListener('click', async () => {
    if (!confirm('¿Eliminar este elemento?')) return;
    try {
      await api(cfg.ruta + '/' + fila[cfg.id], { method: 'DELETE' });
      aviso('Eliminado');
      cargar();
    } catch (err) { aviso(err.message, true); }
  });

  acciones.append(editar, borrar);
  li.append(texto, acciones);
  return li;
}

async function cargar() {
  try {
    const filas = await api(TABS[tab].ruta);
    lista.replaceChildren(...filas.map(crearItem));
    if (!filas.length) aviso('No hay elementos todavía.');
  } catch (err) { aviso('Error al cargar: ' + err.message, true); }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cfg = TABS[tab];
  const cuerpo = {};
  cfg.campos.forEach(c => {
    cuerpo[c.clave] = form.elements[c.clave].value.trim() || null;
  });
  try {
    if (editando) {
      await api(cfg.ruta + '/' + editando[cfg.id], { method: 'PUT', body: JSON.stringify(cuerpo) });
      aviso('Cambios guardados');
    } else {
      await api(cfg.ruta, { method: 'POST', body: JSON.stringify(cuerpo) });
      aviso('Añadido');
    }
    editando = null;
    pintarFormulario();
    cargar();
  } catch (err) { aviso(err.message, true); }
});

document.getElementById('pestanas').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-tab]');
  if (!b) return;
  tab = b.dataset.tab;
  editando = null;
  document.querySelectorAll('#pestanas button').forEach(x => x.classList.toggle('activa', x === b));
  aviso('');
  pintarFormulario();
  cargar();
});

pintarFormulario();
cargar();