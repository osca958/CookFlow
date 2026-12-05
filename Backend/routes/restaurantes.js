const router = require('express').Router();
const c = require('../controllers/restaurantesController');
const auth = require('../middleware/auth');
const authOpcional = require('../middleware/authOpcional');
const soloAdmin = require('../middleware/soloAdmin');

router.get('/', authOpcional, c.getRestaurantes);
router.get('/ranking', c.getRanking);

router.get('/mios', auth, c.getMios);
router.post('/mios', auth, c.insertMio);
router.put('/mios/:id', auth, c.updateMio);
router.delete('/mios/:id', auth, c.deleteMio);

router.get('/:id', authOpcional, c.getRestauranteById);

router.post('/', auth, soloAdmin, c.insertRestaurante);
router.put('/:id', auth, soloAdmin, c.updateRestaurante);
router.delete('/:id', auth, soloAdmin, c.deleteRestaurante);

module.exports = router;