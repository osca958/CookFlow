require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

if (!process.env.JWT_SECRET) throw new Error('Falta JWT_SECRET en el .env');

const recetasRoutes = require('./routes/recetas');
const ingredientesRoutes = require('./routes/ingredientes');
const categoriasRoutes = require('./routes/categorias');
const restaurantesRoutes = require('./routes/restaurantes');
const usuariosRoutes = require('./routes/usuarios');
const visitasRoutes = require('./routes/visitas');
const favoritosRoutes = require('./routes/favoritos');
const listasRoutes = require('./routes/listas');

const app = express();


const origenes = (process.env.CORS_ORIGIN || 'http://127.0.0.1:5500,http://localhost:5500')
  .split(',')
  .map(o => o.trim());
app.use(cors({ origin: origenes }));

app.use(helmet());
app.use(express.json());


const limiteAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 20,
  message: { error: 'Demasiados intentos. Inténtalo de nuevo en unos minutos.' }
});
app.use('/listas/:id/enviar', rateLimit({ windowMs: 60 * 60 * 1000, max: 10,
  message: { error: 'Demasiados envíos. Inténtalo más tarde.' } }));
app.use('/usuarios/login', limiteAuth);
app.use('/usuarios/registro', limiteAuth);

app.get('/', (req, res) => res.send('API CookFlow funcionando'));

app.use('/recetas', recetasRoutes);
app.use('/ingredientes', ingredientesRoutes);
app.use('/categorias', categoriasRoutes);
app.use('/restaurantes', restaurantesRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/visitas', visitasRoutes);
app.use('/favoritos', favoritosRoutes);
app.use('/listas', listasRoutes);

module.exports = app;