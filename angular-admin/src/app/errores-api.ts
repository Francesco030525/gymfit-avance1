import { HttpErrorResponse } from '@angular/common/http';

export function mensajeApi(error: unknown, alternativa: string): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'No se pudo conectar con api-express en el puerto 3000.';
    return error.error?.error?.mensaje || (error.status === 401 ? 'La sesión expiró. Inicia sesión de nuevo.'
      : error.status === 403 ? 'No tienes permisos para esta operación.' : alternativa);
  }
  return error instanceof Error ? error.message : alternativa;
}
