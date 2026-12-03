const router = require('express').Router();
const c = require('../controllers/usuariosController');
const auth = require('../middleware/auth');
const soloAdmin = require('../middleware/soloAdmin');

router.post('/registro', c.registro);
router.post('/login', c.login);
router.get('/', auth, soloAdmin, c.getUsuarios);
router.get('/:id', auth, c.getUsuarioById);
router.put('/:id', auth, c.updateUsuario);
router.delete('/:id', auth, c.deleteUsuario);

module.exports = router;