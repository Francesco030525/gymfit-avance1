import { createContext, useContext, useEffect, useState } from 'react';
import { validarCorreo } from './core/validadores.js';
import { iniciarSesion } from './servicios/clienteAxios.js';
import { guardarSesion, leerSesion, limpiarSesion } from './servicios/sesion.js';

export const AuthContext = createContext(null);
export const ThemeContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const useTheme = () => useContext(ThemeContext);

export function Proveedores({ children }) {
  const [sesion, setSesion] = useState(leerSesion);
  const usuario = sesion?.usuario || null;
  const [oscuro, setOscuro] = useState(false);
  useEffect(() => {
    const expirada = () => setSesion(null);
    window.addEventListener('gymfit-sesion-expirada', expirada);
    return () => window.removeEventListener('gymfit-sesion-expirada', expirada);
  }, []);
  async function login(correo, password) {
    const normalizado = correo.trim().toLowerCase();
    validarCorreo(normalizado);
    const respuesta = await iniciarSesion(normalizado, password);
    if (respuesta.usuario.rol !== 'estudiante') throw new Error('Esta cuenta no corresponde a un estudiante.');
    guardarSesion(respuesta);
    setSesion(respuesta);
  }
  function logout() {
    limpiarSesion();
    setSesion(null);
  }
  return <AuthContext.Provider value={{ usuario, token: sesion?.token || null, login, logout }}>
    <ThemeContext.Provider value={{ oscuro, alternar: () => setOscuro(v => !v) }}>{children}</ThemeContext.Provider>
  </AuthContext.Provider>;
}
