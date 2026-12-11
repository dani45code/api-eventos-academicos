const { Router } = require('express');
const controller = require('../controllers/evento.controller');
const { verificarToken, verificarRol } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const inscripcionController = require('../controllers/inscripcion.controller');

const router = Router();

router.get('/', verificarToken, controller.listar);
router.get('/:id', verificarToken, controller.obtener);
router.post('/', verificarToken, verificarRol(['ORGANIZADOR']), upload.single('banner'), controller.crear);
router.put('/:id', verificarToken, verificarRol(['ORGANIZADOR']), upload.single('banner'), controller.actualizar);
router.delete('/:id', verificarToken, verificarRol(['ORGANIZADOR']), controller.eliminar);

router.get('/:id/asistentes', verificarToken, verificarRol(['ORGANIZADOR']), inscripcionController.asistentesDeEvento);
module.exports = router;