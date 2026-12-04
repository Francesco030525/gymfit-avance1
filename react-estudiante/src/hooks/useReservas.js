import { useCallback, useEffect, useRef, useState } from 'react';
import { useRequest } from 'alova/client';
import { Clase, Matricula } from '../core/modelos.js';
import { metodoMatriculas } from '../servicios/clienteAlova.js';
import { borrarMatricula, publicarMatricula } from '../servicios/clienteAxios.js';

export function useReservas(usuarioId) {
  const { data, loading, error: errorAlova, send } = useRequest(
    () => metodoMatriculas(usuarioId || '__sin_usuario__'),
    { immediate: false, initialData: [], force: ({ args }) => Boolean(args[0]) }
  );
  const [operando, setOperando] = useState(false);
  const [errorLocal, setErrorLocal] = useState(null);

  const actualizar = useCallback(async (forzar = true) => {
    setErrorLocal(null);
    if (!usuarioId) return [];
    try {
      return await send(forzar);
    } catch (fallo) {
      setErrorLocal(fallo);
      throw fallo;
    }
  }, [send, usuarioId]);

  const actualizarRef = useRef(actualizar);
  actualizarRef.current = actualizar;
  useEffect(() => { actualizarRef.current(false).catch(() => {}); }, [usuarioId]);

  async function crear(clase) {
    if (!usuarioId) throw new Error('Inicia sesión antes de matricularte.');
    setOperando(true);
    setErrorLocal(null);
    try {
      const propias = Array.isArray(data) ? data.filter(m => String(m.usuarioId) === String(usuarioId)) : [];
      new Matricula({ claseId: clase.id, usuarioId }).validarCupo(new Clase(clase), propias);
      if (clase.cuposDisponibles <= 0) throw new Error('La clase no tiene cupos disponibles.');
      const creada = await publicarMatricula({ claseId: String(clase.id) });
      await actualizar(true);
      return creada;
    } catch (fallo) {
      setErrorLocal(fallo);
      throw fallo;
    } finally {
      setOperando(false);
    }
  }

  async function cancelar(matricula) {
    if (String(matricula.usuarioId) !== String(usuarioId)) throw new Error('Esta matrícula no pertenece a tu sesión.');
    setOperando(true);
    setErrorLocal(null);
    try {
      await borrarMatricula(matricula.id);
      await actualizar(true);
    } catch (fallo) {
      setErrorLocal(fallo);
      throw fallo;
    } finally {
      setOperando(false);
    }
  }

  return {
    datos: usuarioId && Array.isArray(data) ? data.filter(m => String(m.usuarioId) === String(usuarioId)) : [],
    cargando: loading || operando, error: errorLocal || errorAlova,
    crear, cancelar, actualizar
  };
}
