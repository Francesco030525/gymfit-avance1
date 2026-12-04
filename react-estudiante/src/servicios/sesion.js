const CLAVE = 'gymfit-sesion-v5';

export function limpiarSesion() { localStorage.removeItem(CLAVE); }

export function leerSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (!sesion?.token || !sesion?.usuario?.id || sesion.usuario.rol !== 'estudiante') return null;
    const payload = JSON.parse(atob(sesion.token.split('.')[1]));
    if (!payload.exp || payload.exp * 1000 <= Date.now()) { limpiarSesion(); return null; }
    return sesion;
  } catch { limpiarSesion(); return null; }
}

export function guardarSesion(sesion) { localStorage.setItem(CLAVE, JSON.stringify(sesion)); }
export function tokenActual() { return leerSesion()?.token || null; }
