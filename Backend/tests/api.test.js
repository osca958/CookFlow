const request = require('supertest');
const app = require('../app');
const { getConnection } = require('../db/connection');

const login = async (email, password) =>
  (await request(app).post('/usuarios/login').send({ email, password })).body.token;
const auth = (t) => ({ Authorization: 'Bearer ' + t });

let marta, luis, admin;
beforeAll(async () => {
  marta = await login('marta@demo.com', 'demo1234');
  luis = await login('luis@demo.com', 'demo1234');
  admin = await login('cookflow@cookflow.com', process.env.SEED_ADMIN_PASSWORD);
});
afterAll(async () => (await getConnection()).close());

describe('Autenticación', () => {
  test('login correcto devuelve token', () => expect(marta).toBeTruthy());
  test('login con contraseña errónea da 401', async () => {
    const r = await request(app).post('/usuarios/login').send({ email: 'marta@demo.com', password: 'mala' });
    expect(r.status).toBe(401);
  });
  test('ruta protegida sin token da 401', async () => {
    expect((await request(app).get('/favoritos')).status).toBe(401);
  });
  test('token falso da 401', async () => {
    expect((await request(app).get('/favoritos').set(auth('abc'))).status).toBe(401);
  });
});

describe('Permisos', () => {
  test('usuario normal no puede crear categorías', async () => {
    const r = await request(app).post('/categorias').set(auth(marta)).send({ nombre: 'X' });
    expect(r.status).toBe(403);
  });
  test('sin token no se puede borrar una categoría', async () => {
    expect((await request(app).delete('/categorias/1')).status).toBe(401);
  });
  test('usuario normal no puede listar usuarios', async () => {
    expect((await request(app).get('/usuarios').set(auth(marta))).status).toBe(403);
  });
  test('el admin sí puede listar usuarios', async () => {
    expect((await request(app).get('/usuarios').set(auth(admin))).status).toBe(200);
  });
  test('no se puede ver ni borrar a otro usuario', async () => {
    const lista = (await request(app).get('/usuarios').set(auth(admin))).body;
    const otro = lista.find(u => u.USemail === 'luis@demo.com');
    expect((await request(app).get('/usuarios/' + otro.USid).set(auth(marta))).status).toBe(403);
    expect((await request(app).delete('/usuarios/' + otro.USid).set(auth(marta))).status).toBe(403);
  });
});

describe('Listas de la compra', () => {
  let listaId, receta;
  beforeAll(async () => {
    receta = (await request(app).get('/recetas')).body[0];
    const r = await request(app).post('/listas').set(auth(marta)).send({ pax: 2, nombre: 'Test' });
    listaId = r.body.id;
  });
  afterAll(async () => { await request(app).delete('/listas/' + listaId).set(auth(marta)); });

  test('otro usuario no puede ver la lista (404)', async () => {
    expect((await request(app).get('/listas/' + listaId).set(auth(luis))).status).toBe(404);
  });
  test('otro usuario no puede modificarla ni borrarla', async () => {
    expect((await request(app).post(`/listas/${listaId}/receta/${receta.RECid}`).set(auth(luis))).status).toBe(404);
    expect((await request(app).put('/listas/' + listaId).set(auth(luis)).send({ nombre: 'x' })).status).toBe(404);
    expect((await request(app).delete('/listas/' + listaId).set(auth(luis))).status).toBe(404);
  });
  test('añadir receta multiplica las cantidades por pax', async () => {
    const ings = (await request(app).get(`/recetas/${receta.RECid}/ingredientes`)).body;
    await request(app).post(`/listas/${listaId}/receta/${receta.RECid}`).set(auth(marta));
    const lista = (await request(app).get('/listas/' + listaId).set(auth(marta))).body;
    ings.forEach(i => {
      const item = lista.items.find(x => x.INid === i.INid);
      expect(Number(item.LCcantidad)).toBeCloseTo(Number(i.RIcantidad) * 2, 1);
    });
  });
  test('añadir la misma receta otra vez suma las cantidades', async () => {
    const antes = (await request(app).get('/listas/' + listaId).set(auth(marta))).body.items;
    await request(app).post(`/listas/${listaId}/receta/${receta.RECid}`).set(auth(marta));
    const despues = (await request(app).get('/listas/' + listaId).set(auth(marta))).body.items;
    antes.forEach(a => {
      const d = despues.find(x => x.INid === a.INid);
      expect(Number(d.LCcantidad)).toBeCloseTo(Number(a.LCcantidad) * 2, 1);
    });
  });
});


describe('Restaurantes propios', () => {
  let resId;
  beforeAll(async () => {
    const r = await request(app).post('/restaurantes/mios').set(auth(marta))
      .send({ nombre: 'Test privado ' + Date.now() });
    resId = r.body.id;
  });
  afterAll(async () => { await request(app).delete('/restaurantes/mios/' + resId).set(auth(marta)); });

  test('otro usuario no lo ve', async () => {
    expect((await request(app).get('/restaurantes/' + resId).set(auth(luis))).status).toBe(404);
  });
  test('otro usuario no puede valorarlo', async () => {
    const r = await request(app).post('/visitas').set(auth(luis)).send({ RESid: resId, puntuacion: 4 });
    expect(r.status).toBe(404);
  });
  test('otro usuario no puede borrarlo', async () => {
    expect((await request(app).delete('/restaurantes/mios/' + resId).set(auth(luis))).status).toBe(404);
  });
  test('el propietario sí lo ve', async () => {
    expect((await request(app).get('/restaurantes/' + resId).set(auth(marta))).status).toBe(200);
  });
});