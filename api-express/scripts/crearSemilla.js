import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import bcrypt from 'bcryptjs';

const origen = resolve('../api-mock/db.json');
const destino = resolve('src/data/db.json');
const semilla = JSON.parse(await readFile(origen, 'utf8'));
semilla.usuarios = await Promise.all(semilla.usuarios.map(async usuario => ({
  ...usuario,
  password: await bcrypt.hash(usuario.password, 10)
})));
await writeFile(destino, `${JSON.stringify(semilla, null, 2)}\n`, { flag: 'wx' });
console.log(`Semilla creada: ${semilla.usuarios.length} usuarios, ${semilla.clases.length} clases y ${semilla.matriculas.length} matrículas.`);
