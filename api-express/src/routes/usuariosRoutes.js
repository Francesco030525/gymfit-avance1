import { Router } from 'express';
import { rutaAsync } from '../http.js';
import { usuariosController } from '../controllers/usuariosController.js';

export function usuariosRoutes(store, { verificarToken, soloAdmin }) {
  const router = Router();
  const controller = usuariosController(store);
  router.get('/', verificarToken, soloAdmin, rutaAsync(controller.listar));
  router.get('/:id', verificarToken, rutaAsync(controller.detalle));
  router.post('/', verificarToken, soloAdmin, rutaAsync(controller.crear));
  router.put('/:id', verificarToken, soloAdmin, rutaAsync(controller.actualizar));
  router.delete('/:id', verificarToken, soloAdmin, rutaAsync(controller.eliminar));
  return router;
}
