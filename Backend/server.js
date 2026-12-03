const app = require('./app');
const PUERTO = process.env.PORT || 3000;
app.listen(PUERTO, () => console.log('Servidor funcionando en http://localhost:' + PUERTO));