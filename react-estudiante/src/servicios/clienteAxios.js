import axios from 'axios';
import { limpiarSesion, tokenActual } from './sesion.js';

export const clienteAxios = axios.create({ baseURL: 'http://localhost:3000', timeout: 8000 });

clienteAxios.interceptors.request.use(configuracion => {
  const token = tokenActual();
  if (token) configuracion.headers.Authorization = `Bearer ${token}`;
  return configuracion;
});

clienteAxios.interceptors.response.use(
  respuesta => respuesta,
  fallo => {
    if (!fallo.response) return Promise.reject(new Error('No se pudo conectar con Express. Comprueba que api-express esté iniciado.'));
    if (fallo.response.status === 401 && tokenActual()) {
      limpiarSesion();
      window.dispatchEvent(new Event('gymfit-sesion-expirada'));
    }
    const mensajes = {
      400: 'Los datos enviados no son válidos.', 401: 'Tu sesión no es válida o ha expirado.',
      403: 'No tienes permiso para realizar esta operación.',
      404: 'El recurso solicitado no existe.', 409: 'La operación entra en conflicto con los datos actuales.',
      500: 'El API encontró un error interno.'
    };
    return Promise.reject(new Error(fallo.response.data?.error?.mensaje || mensajes[fallo.response.status] || `El API respondió HTTP ${fallo.response.status}.`));
  }
);

export const iniciarSesion = async (correo, password) => (await clienteAxios.post('/auth/login', { correo, password })).data;
export const publicarMatricula = async datos => (await clienteAxios.post('/matriculas', datos)).data;
export const borrarMatricula = async id => clienteAxios.delete(`/matriculas/${encodeURIComponent(id)}`);
