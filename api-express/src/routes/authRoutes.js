import { Router } from 'express';
import { rutaAsync } from '../http.js';
import { authController } from '../controllers/authController.js';

export function authRoutes(store, secreto) {
  const router = Router();
  const controller = authController(store, secreto);
  router.post('/login', rutaAsync(controller.login));
  return router;
}
