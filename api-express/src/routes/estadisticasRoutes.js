import { Router } from 'express';
import { rutaAsync } from '../http.js';
import { estadisticasController } from '../controllers/estadisticasController.js';

export function estadisticasRoutes(store, { verificarToken, soloAdmin }) {
  const router = Router();
  const controller = estadisticasController(store);
  router.get('/', verificarToken, soloAdmin, rutaAsync(controller.obtener));
  return router;
}
