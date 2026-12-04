import { readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';

export function crearStore(rutaArchivo) {
  const archivo = resolve(rutaArchivo);
  let cola = Promise.resolve();

  async function leerArchivo() {
    const datos = JSON.parse(await readFile(archivo, 'utf8'));
    if (!Array.isArray(datos.usuarios) || !Array.isArray(datos.clases) || !Array.isArray(datos.matriculas)) {
      throw new Error('El archivo de datos debe contener usuarios, clases y matriculas.');
    }
    return datos;
  }

  async function guardarArchivo(datos) {
    const temporal = `${archivo}.${process.pid}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporal, `${JSON.stringify(datos, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' });
      await rename(temporal, archivo);
    } catch (error) {
      await unlink(temporal).catch(() => {});
      throw error;
    }
  }

  return {
    leer: leerArchivo,
    transaccion(mutacion) {
      // La lectura, validación y escritura forman una sola sección crítica por proceso.
      const tarea = cola.then(async () => {
        const datos = await leerArchivo();
        const resultado = await mutacion(datos);
        await guardarArchivo(datos);
        return resultado;
      });
      cola = tarea.catch(() => {});
      return tarea;
    }
  };
}
