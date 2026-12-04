import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { Usuario } from './modelos';

const CLAVE = 'gymfit-admin-sesion-v5';
interface SesionAdmin { token: string; usuario: Usuario; }

function leerSesion(): SesionAdmin | null {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVE) || 'null') as SesionAdmin | null;
    if (!sesion?.token || sesion.usuario?.rol !== 'admin') return null;
    const datos = JSON.parse(atob(sesion.token.split('.')[1]));
    if (!datos.exp || datos.exp * 1000 <= Date.now()) { localStorage.removeItem(CLAVE); return null; }
    return sesion;
  } catch { localStorage.removeItem(CLAVE); return null; }
}

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private http = inject(HttpClient);
  private sesion = signal<SesionAdmin | null>(leerSesion());
  usuario = () => this.sesion()?.usuario || null;
  token = () => this.sesion()?.token || null;
  estaAutenticado = () => Boolean(this.usuario() && leerSesion());

  login(correo: string, password: string) {
    return this.http.post<SesionAdmin>('http://localhost:3000/auth/login', { correo, password }).pipe(tap(respuesta => {
      if (respuesta.usuario.rol !== 'admin') throw new Error('Esta cuenta no tiene permisos de administrador.');
      localStorage.setItem(CLAVE, JSON.stringify(respuesta));
      this.sesion.set(respuesta);
    }));
  }

  salir() { localStorage.removeItem(CLAVE); this.sesion.set(null); }
}
