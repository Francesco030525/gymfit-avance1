import { createAlova } from 'alova';
import adapterFetch from 'alova/fetch';
import ReactHook from 'alova/react';
import { limpiarSesion, tokenActual } from './sesion.js';

export const clienteAlova = createAlova({
  baseURL: 'http://localhost:3000',
  statesHook: ReactHook,
  requestAdapter: adapterFetch(),
  cacheFor: { GET: 5000 },
  beforeRequest(metodo) {
    const token = tokenActual();
    if (token) metodo.config.headers = { ...metodo.config.headers, Authorization: `Bearer ${token}` };
  },
  responded: async respuesta => {
    if (!respuesta.ok) {
      const datos = await respuesta.json().catch(() => null);
      if (respuesta.status === 401) {
        limpiarSesion();
        window.dispatchEvent(new Event('gymfit-sesion-expirada'));
      }
      throw new Error(datos?.error?.mensaje || `No se pudo consultar el resumen (HTTP ${respuesta.status}).`);
    }
    return respuesta.json();
  }
});

export const metodoMatriculas = usuarioId =>
  clienteAlova.Get(`/matriculas?usuarioId=${encodeURIComponent(usuarioId)}`);
