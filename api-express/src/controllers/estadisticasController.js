import { Clase } from '../../../core-js/modelos.js';
import { calcularOcupacionPorClase, contarMatriculasPorEstado, obtenerRankingClases, obtenerSedesUnicas } from '../../../core-js/estadisticas.js';

export function estadisticasController(store) {
  return {
    async obtener(_req, res) {
      const { usuarios, clases, matriculas } = await store.leer();
      const ocupacion = calcularOcupacionPorClase(matriculas);
      res.json({
        totales: { usuarios: usuarios.length, administradores: usuarios.filter(u => u.rol === 'admin').length,
          estudiantes: usuarios.filter(u => u.rol === 'estudiante').length, clases: clases.length, matriculas: matriculas.length },
        porEstado: contarMatriculasPorEstado(matriculas),
        sedes: obtenerSedesUnicas(clases),
        porClase: clases.map(c => ({ claseId: c.id, nombre: c.nombre, capacidad: c.capacidad,
          activas: ocupacion.get(String(c.id)) || 0, cuposDisponibles: new Clase(c).cuposDisponibles(matriculas) })),
        ranking: obtenerRankingClases(matriculas, clases).map(c => ({ claseId: c.id, nombre: c.nombre, totalMatriculas: c.totalMatriculas }))
      });
    }
  };
}
