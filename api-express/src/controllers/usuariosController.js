import bcrypt from 'bcryptjs';
import { Usuario } from '../../../core-js/modelos.js';
import { HttpError } from '../http.js';
import { perfilPublico, validarUsuario } from '../validaciones.js';

const siguienteId = elementos => String(Math.max(0, ...elementos.map(e => Number(e.id) || 0)) + 1);

export function usuariosController(store) {
  return {
    async listar(req, res) {
      const { usuarios } = await store.leer();
      const correo = String(req.query.correo || '').toLowerCase();
      res.json(usuarios.filter(u => !correo || u.correo.toLowerCase() === correo).map(perfilPublico));
    },
    async detalle(req, res) {
      const { usuarios } = await store.leer();
      const usuario = usuarios.find(u => String(u.id) === req.params.id);
      if (!usuario) throw new HttpError(404, 'Usuario no encontrado.');
      if (req.autenticado.rol !== 'admin' && req.autenticado.id !== req.params.id) throw new HttpError(403, 'No puedes consultar este perfil.');
      res.json(perfilPublico(usuario));
    },
    async crear(req, res) {
      const nuevo = validarUsuario(req.body);
      const hash = await bcrypt.hash(nuevo.password, 10);
      const creado = await store.transaccion(datos => {
        if (datos.usuarios.some(u => u.correo === nuevo.correo || u.codigo === nuevo.codigo)) throw new HttpError(409, 'Ya existe ese correo o código de usuario.');
        const usuario = new Usuario({ ...nuevo, id: siguienteId(datos.usuarios), password: hash });
        datos.usuarios.push({ ...usuario });
        return perfilPublico(usuario);
      });
      res.status(201).json(creado);
    },
    async actualizar(req, res) {
      const nuevo = validarUsuario(req.body);
      const hash = await bcrypt.hash(nuevo.password, 10);
      const actualizado = await store.transaccion(datos => {
        const indice = datos.usuarios.findIndex(u => String(u.id) === req.params.id);
        if (indice < 0) throw new HttpError(404, 'Usuario no encontrado.');
        if (datos.usuarios.some(u => String(u.id) !== req.params.id && (u.correo === nuevo.correo || u.codigo === nuevo.codigo))) throw new HttpError(409, 'Ya existe ese correo o código de usuario.');
        const usuario = new Usuario({ ...nuevo, id: req.params.id, password: hash });
        datos.usuarios[indice] = { ...usuario };
        return perfilPublico(usuario);
      });
      res.json(actualizado);
    },
    async eliminar(req, res) {
      await store.transaccion(datos => {
        const indice = datos.usuarios.findIndex(u => String(u.id) === req.params.id);
        if (indice < 0) throw new HttpError(404, 'Usuario no encontrado.');
        if (datos.matriculas.some(m => String(m.usuarioId) === req.params.id)) throw new HttpError(409, 'No se puede eliminar un usuario con matrículas.');
        datos.usuarios.splice(indice, 1);
      });
      res.status(204).end();
    }
  };
}
