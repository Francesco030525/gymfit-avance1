import { randomUUID } from 'node:crypto';
import { Clase, Matricula } from '../../../core-js/modelos.js';
import { crearGeneradorCodigoMatricula } from '../../../core-js/estadisticas.js';
import { HttpError } from '../http.js';
import { validarNuevaMatricula } from '../validaciones.js';

const resumenPublico = m => ({ codigo: m.codigo, claseId: m.claseId, estado: m.estado });

export function matriculasController(store) {
  return {
    async buscarCodigo(req, res) {
      const codigo = String(req.query.codigo || '');
      if (!/^MAT-\d{4,}$/.test(codigo)) throw new HttpError(400, 'Código de matrícula inválido.', ['codigo: usa MAT-0001.']);
      const { matriculas } = await store.leer();
      const encontrada = matriculas.find(m => m.codigo === codigo);
      res.json(encontrada ? [resumenPublico(encontrada)] : []);
    },
    async listar(req, res) {
      const { matriculas } = await store.leer();
      const usuarioId = req.query.usuarioId == null ? null : String(req.query.usuarioId);
      if (req.autenticado.rol !== 'admin' && usuarioId && usuarioId !== req.autenticado.id) {
        throw new HttpError(403, 'No puedes consultar matrículas de otro usuario.');
      }
      const filtro = req.autenticado.rol === 'admin' ? usuarioId : req.autenticado.id;
      res.json(filtro ? matriculas.filter(m => String(m.usuarioId) === filtro) : matriculas);
    },
    async detalle(req, res) {
      const { matriculas } = await store.leer();
      const encontrada = matriculas.find(m => String(m.id) === req.params.id);
      if (!encontrada) throw new HttpError(404, 'Matrícula no encontrada.');
      if (req.autenticado.rol !== 'admin' && String(encontrada.usuarioId) !== req.autenticado.id) throw new HttpError(403, 'No puedes consultar esta matrícula.');
      res.json(encontrada);
    },
    async crear(req, res) {
      const { claseId } = validarNuevaMatricula(req.body);
      if (req.autenticado.rol !== 'estudiante') throw new HttpError(403, 'Solo un estudiante puede matricularse.');
      if (req.body.usuarioId != null && String(req.body.usuarioId) !== req.autenticado.id) throw new HttpError(403, 'No puedes matricular a otro usuario.');
      const creada = await store.transaccion(datos => {
        const usuario = datos.usuarios.find(u => String(u.id) === req.autenticado.id && u.rol === 'estudiante');
        if (!usuario) throw new HttpError(403, 'El estudiante ya no existe.');
        const clase = datos.clases.find(c => String(c.id) === claseId);
        if (!clase) throw new HttpError(404, 'Clase no encontrada.');
        const ultimo = Math.max(0, ...datos.matriculas.map(m => Number(String(m.codigo).replace(/^MAT-/, '')) || 0));
        const matricula = new Matricula({
          id: randomUUID(), codigo: crearGeneradorCodigoMatricula('MAT', ultimo)(),
          claseId, usuarioId: req.autenticado.id, estado: 'pendiente'
        });
        try { matricula.validarCupo(new Clase(clase), datos.matriculas); }
        catch (error) { throw new HttpError(409, error.message); }
        datos.matriculas.push({ ...matricula });
        return { ...matricula };
      });
      res.status(201).json(creada);
    },
    async cambiarEstado(req, res) {
      if (!req.body || !['aprobada', 'rechazada'].includes(req.body.estado)) {
        throw new HttpError(400, 'Estado inválido.', ['estado: usa aprobada o rechazada.']);
      }
      const actualizada = await store.transaccion(datos => {
        const matricula = datos.matriculas.find(m => String(m.id) === req.params.id);
        if (!matricula) throw new HttpError(404, 'Matrícula no encontrada.');
        if (matricula.estado !== 'pendiente' && matricula.estado !== req.body.estado) throw new HttpError(409, 'Solo se puede aprobar o rechazar una matrícula pendiente.');
        matricula.estado = req.body.estado;
        return { ...matricula };
      });
      res.json(actualizada);
    },
    async eliminar(req, res) {
      await store.transaccion(datos => {
        const indice = datos.matriculas.findIndex(m => String(m.id) === req.params.id);
        if (indice < 0) throw new HttpError(404, 'Matrícula no encontrada.');
        if (req.autenticado.rol !== 'admin' && String(datos.matriculas[indice].usuarioId) !== req.autenticado.id) throw new HttpError(403, 'No puedes cancelar esta matrícula.');
        datos.matriculas.splice(indice, 1);
      });
      res.status(204).end();
    }
  };
}
