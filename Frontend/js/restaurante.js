const id = new URLSearchParams(location.search).get('id');
const estado = document.getElementById('estado');
const form = document.getElementById('form');
const mensaje = document.getElementById('mensaje');
let yaVisitado = false;

async function cargar() {
  if (!id) { estado.textContent = 'Restaurante no indicado.'; return; }
  try {
    const r = await api('/restaurantes/' + id);
    document.title = r.RESnombre + ' - CookFlow';
    document.getElementById('nombre').textContent = r.RESnombre;

    const datos = document.getElementById('datos');
    const tipo = document.createElement('span');
    tipo.textContent = r.REStipo || '';
    const dir = document.createElement('span');
    dir.textContent = r.RESdireccion ? '📍 ' + r.RESdireccion : '';
    datos.replaceChildren(tipo, dir);

    if (getToken()) {
      form.hidden = false;
      const visitas = await api('/visitas');
      const mia = visitas.find(v => String(v.RESid) === String(id));
      if (mia) {
        yaVisitado = true;
        document.getElementById('puntuacion').value = mia.RVpuntuacion || 5;
        document.getElementById('comentario').value = mia.RVcomentario || '';
        document.getElementById('titulo-form').textContent = 'Tu visita (puedes editarla)';
      }
    } else {
      const p = document.getElementById('login');
      p.hidden = false;
      p.querySelector('a').href = 'login.html?volver=' + encodeURIComponent('restaurante.html?id=' + id);
    }

    document.getElementById('restaurante').hidden = false;
    estado.textContent = '';
  } catch (err) {
    estado.textContent = 'No se pudo cargar el restaurante: ' + err.message;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cuerpo = JSON.stringify({
    RESid: Number(id),
    puntuacion: Number(document.getElementById('puntuacion').value),
    comentario: document.getElementById('comentario').value.trim() || null
  });
  try {
    if (yaVisitado) await api('/visitas/' + id, { method: 'PUT', body: cuerpo });
    else await api('/visitas', { method: 'POST', body: cuerpo });
    yaVisitado = true;
    mensaje.className = 'mensaje';
    mensaje.textContent = 'Visita guardada';
  } catch (err) {
    mensaje.className = 'mensaje error';
    mensaje.textContent = err.message;
  }
});

cargar();