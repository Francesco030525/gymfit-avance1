import { Router } from 'express';
import { rutaAsync } from '../http.js';
import { matriculasController } from '../controllers/matriculasController.js';

export function matriculasRoutes(store, { verificarToken, soloAdmin }) {
  const router = Router();
  const controller = matriculasController(store);
  router.get('/', (req, res, next) => req.query.codigo === undefined
    ? verificarToken(req, res, next) : rutaAsync(controller.buscarCodigo)(req, res, next),
    rutaAsync(controller.listar));
  router.get('/:id', verificarToken, rutaAsync(controller.detalle));
  router.post('/', verificarToken, rutaAsync(controller.crear));
  router.patch('/:id', verificarToken, soloAdmin, rutaAsync(controller.cambiarEstado));
  router.delete('/:id', verificarToken, rutaAsync(controller.eliminar));
  return router;
}
