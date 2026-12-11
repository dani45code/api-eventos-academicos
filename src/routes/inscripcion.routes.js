const { Router } = require('express');
const controller = require('../controllers/inscripcion.controller');
const { verificarToken, verificarRol } = require('../middlewares/auth.middleware');

const router = Router();

router.post('/', verificarToken, verificarRol(['ASISTENTE']), controller.inscribir);
router.get('/mis', verificarToken, verificarRol(['ASISTENTE']), controller.misInscripciones);
router.patch('/:id/cancelar', verificarToken, verificarRol(['ASISTENTE']), controller.cancelar);

module.exports = router;