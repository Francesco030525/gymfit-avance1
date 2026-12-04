export class HttpError extends Error {
  constructor(status, mensaje, detalles = []) {
    super(mensaje);
    this.status = status;
    this.detalles = detalles;
  }
}

// Express 4 no propaga automáticamente los rechazos de funciones async.
export const rutaAsync = funcion => (req, res, next) => Promise.resolve(funcion(req, res, next)).catch(next);

export function errorHttp(status, mensaje, detalles = []) {
  throw new HttpError(status, mensaje, detalles);
}
