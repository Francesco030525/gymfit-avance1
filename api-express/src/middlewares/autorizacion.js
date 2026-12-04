import jwt from 'jsonwebtoken';
import { HttpError } from '../http.js';

export function crearAutorizacion(secreto) {
  function verificarToken(req, _res, next) {
    const encabezado = req.get('Authorization') || '';
    if (!/^Bearer\s+\S+$/i.test(encabezado)) return next(new HttpError(401, 'Se requiere un token Bearer válido.'));
    try {
      const contenido = jwt.verify(encabezado.replace(/^Bearer\s+/i, ''), secreto, { algorithms: ['HS256'], issuer: 'gymfit' });
      if (!contenido || typeof contenido.id !== 'string' || !['admin', 'estudiante'].includes(contenido.rol)) {
        throw new Error('Contenido de token inválido');
      }
      req.autenticado = { id: contenido.id, rol: contenido.rol };
      next();
    } catch {
      next(new HttpError(401, 'La sesión no es válida o ha expirado.'));
    }
  }

  function soloAdmin(req, _res, next) {
    if (req.autenticado?.rol !== 'admin') return next(new HttpError(403, 'Esta operación requiere permisos de administrador.'));
    next();
  }

  return { verificarToken, soloAdmin };
}
