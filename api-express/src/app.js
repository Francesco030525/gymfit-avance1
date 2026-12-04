import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import { crearStore } from './data/store.js';
import { HttpError } from './http.js';
import { registrarPeticion } from './middlewares/registrarPeticion.js';
import { crearAutorizacion } from './middlewares/autorizacion.js';
import { manejarErrores } from './middlewares/errores.js';
import { authRoutes } from './routes/authRoutes.js';
import { clasesRoutes } from './routes/clasesRoutes.js';
import { usuariosRoutes } from './routes/usuariosRoutes.js';
import { matriculasRoutes } from './routes/matriculasRoutes.js';
import { estadisticasRoutes } from './routes/estadisticasRoutes.js';

export const ARCHIVO_POR_DEFECTO = fileURLToPath(new URL('./data/db.json', import.meta.url));

export function crearApp({ archivoDatos = ARCHIVO_POR_DEFECTO, secreto = process.env.GYMFIT_JWT_SECRET, logger = console } = {}) {
  if (typeof secreto !== 'string' || secreto.length < 32) throw new Error('Configura GYMFIT_JWT_SECRET con al menos 32 caracteres aleatorios.');
  const app = express();
  const store = crearStore(archivoDatos);
  const autorizacion = crearAutorizacion(secreto);
  app.disable('x-powered-by');
  app.use(cors({ origin: (origen, siguiente) => {
    if (!origen || /^http:\/\/(localhost|127\.0\.0\.1):(3001|4200|5173|5174)$/.test(origen)) return siguiente(null, true);
    siguiente(new HttpError(403, 'Origen no permitido.'));
  } }));
  app.use(registrarPeticion(logger));
  app.use(express.json({ limit: '100kb' }));
  app.get('/health', (_req, res) => res.json({ estado: 'ok' }));
  app.use('/auth', authRoutes(store, secreto));
  app.use('/clases', clasesRoutes(store, autorizacion));
  app.use('/usuarios', usuariosRoutes(store, autorizacion));
  app.use('/matriculas', matriculasRoutes(store, autorizacion));
  app.use('/estadisticas', estadisticasRoutes(store, autorizacion));
  app.use((_req, _res, next) => next(new HttpError(404, 'Ruta no encontrada.')));
  app.use(manejarErrores);
  return app;
}
