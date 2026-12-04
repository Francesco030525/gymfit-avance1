import { Clase } from '../../../core-js/modelos.js';
import { contarMatriculasPorEstado } from '../../../core-js/estadisticas.js';
import { HttpError } from '../http.js';
import { validarClase } from '../validaciones.js';

const siguienteId = elementos => String(Math.max(0, ...elementos.map(e => Number(e.id) || 0)) + 1);

export function clasePublica(clase, matriculas) {
  const activas = matriculas.filter(m => String(m.claseId) === String(clase.id) && m.estado !== 'rechazada');
  const estados = contarMatriculasPorEstado(matriculas.filter(m => String(m.claseId) === String(clase.id)));
  return {
    ...clase,
    cuposDisponibles: new Clase(clase).cuposDisponibles(matriculas),
    ocupacion: { activas: activas.length, pendientes: estados.pendiente || 0, aprobadas: estados.aprobada || 0, rechazadas: estados.rechazada || 0 }
  };
}

export function clasesController(store) {
  return {
    async listar(req, res) {
      const { clases, matriculas } = await store.leer();
      const sede = String(req.query.sede || '').toLowerCase();
      const q = String(req.query.q || '').toLowerCase();
      res.json(clases.filter(c => (!sede || c.sede.toLowerCase() === sede) &&
        (!q || `${c.nombre} ${c.codigo} ${c.instructor}`.toLowerCase().includes(q)))
        .map(c => clasePublica(c, matriculas)));
    },
    async detalle(req, res) {
      const { clases, matriculas } = await store.leer();
      const clase = clases.find(c => String(c.id) === req.params.id);
      if (!clase) throw new HttpError(404, 'Clase no encontrada.');
      res.json(clasePublica(clase, matriculas));
    },
    async crear(req, res) {
      const nueva = validarClase(req.body);
      const creada = await store.transaccion(datos => {
        if (datos.clases.some(c => c.codigo === nueva.codigo)) throw new HttpError(409, 'Ya existe una clase con ese código.');
        const clase = { ...nueva, id: siguienteId(datos.clases) };
        datos.clases.push(clase);
        return clase;
      });
      res.status(201).json(creada);
    },
    async actualizar(req, res) {
      const nueva = validarClase(req.body);
      const actualizada = await store.transaccion(datos => {
        const indice = datos.clases.findIndex(c => String(c.id) === req.params.id);
        if (indice < 0) throw new HttpError(404, 'Clase no encontrada.');
        if (datos.clases.some(c => c.codigo === nueva.codigo && String(c.id) !== req.params.id)) throw new HttpError(409, 'Ya existe una clase con ese código.');
        const activas = datos.matriculas.filter(m => String(m.claseId) === req.params.id && m.estado !== 'rechazada').length;
        if (nueva.capacidad < activas) throw new HttpError(409, `La capacidad no puede ser menor que las ${activas} matrículas activas.`);
        const clase = { ...nueva, id: req.params.id };
        datos.clases[indice] = clase;
        return clase;
      });
      res.json(actualizada);
    },
    async eliminar(req, res) {
      await store.transaccion(datos => {
        const indice = datos.clases.findIndex(c => String(c.id) === req.params.id);
        if (indice < 0) throw new HttpError(404, 'Clase no encontrada.');
        if (datos.matriculas.some(m => String(m.claseId) === req.params.id)) throw new HttpError(409, 'No se puede eliminar una clase con matrículas.');
        datos.clases.splice(indice, 1);
      });
      res.status(204).end();
    }
  };
}
