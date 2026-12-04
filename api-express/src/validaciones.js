import { validarCapacidad, validarCodigo, validarCorreo, validarFecha, validarHora } from '../../core-js/validadores.js';
import { HttpError } from './http.js';

const texto = valor => typeof valor === 'string' ? valor.trim() : '';
const errorDe = (accion, campo, errores) => {
  try { accion(); } catch (error) { errores.push(`${campo}: ${error.message}`); }
};

export function validarClase(cuerpo) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) throw new HttpError(400, 'Datos de clase inválidos.', ['Se requiere un objeto JSON.']);
  const clase = {
    codigo: texto(cuerpo.codigo), nombre: texto(cuerpo.nombre), sede: texto(cuerpo.sede),
    instructor: texto(cuerpo.instructor), fecha: texto(cuerpo.fecha),
    horaInicio: texto(cuerpo.horaInicio), horaFin: texto(cuerpo.horaFin),
    capacidad: Number(cuerpo.capacidad), estado: cuerpo.estado
  };
  const errores = [];
  if (!/^GYM-[A-Z]{2,4}-\d{3}$/.test(clase.codigo)) errores.push('codigo: usa el formato GYM-XXX-000.');
  for (const campo of ['nombre', 'sede', 'instructor']) if (!clase[campo]) errores.push(`${campo}: es obligatorio.`);
  errorDe(() => validarFecha(clase.fecha), 'fecha', errores);
  errorDe(() => validarHora(clase.horaInicio), 'horaInicio', errores);
  errorDe(() => validarHora(clase.horaFin), 'horaFin', errores);
  errorDe(() => validarCapacidad(clase.capacidad), 'capacidad', errores);
  if (clase.horaInicio && clase.horaFin && clase.horaFin <= clase.horaInicio) errores.push('horaFin: debe ser posterior a horaInicio.');
  if (!['disponible', 'mantenimiento'].includes(clase.estado)) errores.push('estado: usa disponible o mantenimiento.');
  if (errores.length) throw new HttpError(400, 'Datos de clase inválidos.', errores);
  return clase;
}

export function validarUsuario(cuerpo) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) throw new HttpError(400, 'Datos de usuario inválidos.', ['Se requiere un objeto JSON.']);
  const usuario = {
    nombre: texto(cuerpo.nombre), correo: texto(cuerpo.correo).toLowerCase(),
    codigo: texto(cuerpo.codigo), rol: cuerpo.rol, password: cuerpo.password
  };
  const errores = [];
  if (!usuario.nombre) errores.push('nombre: es obligatorio.');
  errorDe(() => validarCorreo(usuario.correo), 'correo', errores);
  errorDe(() => validarCodigo(usuario.codigo), 'codigo', errores);
  if (!['admin', 'estudiante'].includes(usuario.rol)) errores.push('rol: usa admin o estudiante.');
  if (usuario.rol === 'admin' && !usuario.codigo.startsWith('A')) errores.push('codigo: un administrador debe tener código A.');
  if (usuario.rol === 'estudiante' && !usuario.codigo.startsWith('U')) errores.push('codigo: un estudiante debe tener código U.');
  if (typeof usuario.password !== 'string' || usuario.password.length < 8) errores.push('password: debe contener al menos 8 caracteres.');
  if (errores.length) throw new HttpError(400, 'Datos de usuario inválidos.', errores);
  return usuario;
}

export function validarNuevaMatricula(cuerpo) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) throw new HttpError(400, 'Datos de matrícula inválidos.', ['Se requiere un objeto JSON.']);
  const claseId = texto(cuerpo.claseId);
  const errores = [];
  if (!claseId) errores.push('claseId: es obligatorio.');
  if (cuerpo.codigo != null && !/^MAT-\d{4,}$/.test(cuerpo.codigo)) errores.push('codigo: usa MAT-0001.');
  if (cuerpo.usuarioId != null && !texto(cuerpo.usuarioId)) errores.push('usuarioId: no puede estar vacío.');
  if (errores.length) throw new HttpError(400, 'Datos de matrícula inválidos.', errores);
  return { claseId };
}

export function perfilPublico(usuario) {
  const { password: _hash, ...perfil } = usuario;
  return perfil;
}
