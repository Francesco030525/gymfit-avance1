import { HttpError } from '../http.js';

export function manejarErrores(error, _req, res, next) {
  if (res.headersSent) return next(error);
  const status = error instanceof HttpError ? error.status : error?.type === 'entity.parse.failed' ? 400 : 500;
  const mensaje = status === 500 ? 'Error interno del servidor.' : error instanceof HttpError ? error.message : 'El JSON de la petición no es válido.';
  const detalles = error instanceof HttpError ? error.detalles : [];
  res.status(status).json({ error: { mensaje, detalles } });
}
