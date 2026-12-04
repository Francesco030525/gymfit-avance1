import { Router } from 'express';
import { rutaAsync } from '../http.js';
import { clasesController } from '../controllers/clasesController.js';

export function clasesRoutes(store, { verificarToken, soloAdmin }) {
  const router = Router();
  const controller = clasesController(store);
  router.get('/', rutaAsync(controller.listar));
  router.get('/:id', rutaAsync(controller.detalle));
  router.post('/', verificarToken, soloAdmin, rutaAsync(controller.crear));
  router.put('/:id', verificarToken, soloAdmin, rutaAsync(controller.actualizar));
  router.delete('/:id', verificarToken, soloAdmin, rutaAsync(controller.eliminar));
  return router;
}
