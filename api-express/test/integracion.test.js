import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import { crearApp } from '../src/app.js';

const semilla = fileURLToPath(new URL('../src/data/db.json', import.meta.url));
const secreto = 'gymfit-prueba-local-no-publicar-123456789';
const claveDemo = 'solo-demo-2026';

async function conServidor(accion, logger = { info() {} }) {
  const carpeta = await mkdtemp(join(tmpdir(), 'gymfit-express-test-'));
  const archivo = join(carpeta, 'db.json');
  await copyFile(semilla, archivo);
  const servidor = crearApp({ archivoDatos: archivo, secreto, logger }).listen(0, '127.0.0.1');
  await new Promise(resolve => servidor.once('listening', resolve));
  const base = `http://127.0.0.1:${servidor.address().port}`;
  try { await accion({ base, archivo }); }
  finally {
    servidor.closeAllConnections();
    await new Promise(resolve => servidor.close(resolve));
    await rm(carpeta, { recursive: true, force: true });
  }
}

async function pedir(base, ruta, { method = 'GET', token, body, headers = {} } = {}) {
  const respuesta = await fetch(base + ruta, {
    method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const texto = await respuesta.text();
  return { status: respuesta.status, data: texto ? JSON.parse(texto) : null };
}

async function entrar(base, id) {
  const correo = `demo+gymfit-${id < 3 ? 'a' : 'u'}9000000${id}@gymfit.pe`;
  const resultado = await pedir(base, '/auth/login', { method: 'POST', body: { correo, password: claveDemo } });
  assert.equal(resultado.status, 200);
  return resultado.data.token;
}

test('login bcrypt entrega perfil limpio y JWT con rol y caducidad de 2 horas', async () => conServidor(async ({ base }) => {
  const token = await entrar(base, 3);
  const contenido = jwt.verify(token, secreto, { algorithms: ['HS256'], issuer: 'gymfit' });
  assert.deepEqual({ id: contenido.id, rol: contenido.rol }, { id: '3', rol: 'estudiante' });
  assert.equal(contenido.exp - contenido.iat, 7200);
  const correcto = await pedir(base, '/auth/login', { method: 'POST', body: { correo: 'demo+gymfit-u90000003@gymfit.pe', password: claveDemo } });
  assert.equal(correcto.data.usuario.password, undefined);
  assert.equal((await pedir(base, '/auth/login', { method: 'POST', body: { correo: 'demo+gymfit-u90000003@gymfit.pe', password: 'incorrecta' } })).status, 401);
  assert.equal((await pedir(base, '/auth/login', { method: 'POST', body: {} })).status, 400);
}));

test('JWT ausente, inválido y expirado reciben 401; estudiante no administra', async () => conServidor(async ({ base }) => {
  const alumno = await entrar(base, 3);
  const expirado = jwt.sign({ id: '3', rol: 'estudiante', exp: Math.floor(Date.now() / 1000) - 1 }, secreto, { algorithm: 'HS256', issuer: 'gymfit' });
  const otroEmisor = jwt.sign({ id: '3', rol: 'estudiante' }, secreto, { algorithm: 'HS256', issuer: 'otro-sistema' });
  assert.equal((await pedir(base, '/matriculas')).status, 401);
  assert.equal((await pedir(base, '/matriculas', { token: 'invalido' })).status, 401);
  assert.equal((await pedir(base, '/matriculas', { token: expirado })).status, 401);
  assert.equal((await pedir(base, '/matriculas', { token: otroEmisor })).status, 401);
  assert.equal((await pedir(base, '/estadisticas', { token: alumno })).status, 403);
  assert.equal((await pedir(base, '/clases', { method: 'POST', token: alumno, body: {} })).status, 403);
}));

test('catálogo público y consulta por código no exponen estudiantes ni hashes', async () => conServidor(async ({ base }) => {
  const lista = await pedir(base, '/clases?sede=San%20Isidro&q=Yoga');
  assert.equal(lista.status, 200);
  assert.equal(lista.data.length, 1);
  assert.equal(typeof lista.data[0].cuposDisponibles, 'number');
  assert.equal(typeof lista.data[0].ocupacion.pendientes, 'number');
  const consulta = await pedir(base, '/matriculas?codigo=MAT-0001');
  assert.deepEqual(Object.keys(consulta.data[0]).sort(), ['claseId', 'codigo', 'estado']);
  assert.equal((await pedir(base, '/matriculas?codigo=MAT-9999')).data.length, 0);
  assert.equal((await pedir(base, '/matriculas?codigo=mal')).status, 400);
  assert.equal((await pedir(base, '/usuarios')).status, 401);
  assert.equal((await pedir(base, '/clases/no-existe')).status, 404);
}));

test('perfiles y listados respetan identidad; usuarios nuevos guardan hash', async () => conServidor(async ({ base, archivo }) => {
  const alumno = await entrar(base, 3), admin = await entrar(base, 1);
  assert.equal((await pedir(base, '/usuarios/3', { token: alumno })).status, 200);
  assert.equal((await pedir(base, '/usuarios/4', { token: alumno })).status, 403);
  assert.equal((await pedir(base, '/matriculas?usuarioId=4', { token: alumno })).status, 403);
  const usuarios = await pedir(base, '/usuarios', { token: admin });
  assert.equal(usuarios.data.length, 8);
  assert.ok(usuarios.data.every(u => !('password' in u)));
  const nuevo = { nombre: 'Estudiante Ficticio 07', correo: 'demo+gymfit-u90000009@gymfit.pe', codigo: 'U90000009', rol: 'estudiante', password: claveDemo };
  const creado = await pedir(base, '/usuarios', { method: 'POST', token: admin, body: nuevo });
  assert.equal(creado.status, 201);
  assert.equal((await pedir(base, '/usuarios', { method: 'POST', token: admin, body: nuevo })).status, 409);
  assert.equal((await pedir(base, '/usuarios', { method: 'POST', token: admin, body: { ...nuevo, codigo: 'MAL' } })).status, 400);
  assert.match((await readFile(archivo, 'utf8')), /\$2[aby]\$/);
  assert.equal((await pedir(base, `/usuarios/${creado.data.id}`, { method: 'DELETE', token: admin })).status, 204);
}));

test('CRUD de clases valida formato, capacidad, relaciones y 404', async () => conServidor(async ({ base }) => {
  const admin = await entrar(base, 1);
  const clase = { codigo: 'GYM-TST-999', nombre: 'Clase de prueba', sede: 'Lima Centro', instructor: 'Instructor Ficticio', fecha: '2026-12-20', horaInicio: '12:00', horaFin: '13:00', capacidad: 2, estado: 'disponible' };
  assert.equal((await pedir(base, '/clases', { method: 'POST', token: admin, body: { ...clase, capacidad: 0 } })).status, 400);
  const creada = await pedir(base, '/clases', { method: 'POST', token: admin, body: clase });
  assert.equal(creada.status, 201);
  assert.equal((await pedir(base, '/clases', { method: 'POST', token: admin, body: clase })).status, 409);
  assert.equal((await pedir(base, `/clases/${creada.data.id}`, { token: admin })).data.nombre, clase.nombre);
  const editada = await pedir(base, `/clases/${creada.data.id}`, { method: 'PUT', token: admin, body: { ...clase, nombre: 'Clase editada' } });
  assert.equal(editada.data.nombre, 'Clase editada');
  assert.equal((await pedir(base, '/clases/8', { method: 'PUT', token: admin, body: { ...clase, codigo: 'GYM-HIT-404', capacidad: 1 } })).status, 409);
  assert.equal((await pedir(base, `/clases/${creada.data.id}`, { method: 'DELETE', token: admin })).status, 204);
  assert.equal((await pedir(base, `/clases/${creada.data.id}`)).status, 404);
}));

test('matrícula persiste, bloquea duplicado, mantenimiento, cupo y usuario ajeno', async () => conServidor(async ({ base, archivo }) => {
  const alumno = await entrar(base, 3), otro = await entrar(base, 4);
  assert.equal((await pedir(base, '/matriculas', { method: 'POST', token: alumno, body: {} })).status, 400);
  assert.equal((await pedir(base, '/matriculas', { method: 'POST', token: alumno, body: { claseId: 'no-existe' } })).status, 404);
  assert.equal((await pedir(base, '/matriculas', { method: 'POST', token: alumno, body: { claseId: '3' } })).status, 409);
  assert.equal((await pedir(base, '/matriculas', { method: 'POST', token: alumno, body: { claseId: '8' } })).status, 409);
  assert.equal((await pedir(base, '/matriculas', { method: 'POST', token: alumno, body: { claseId: '2', usuarioId: '4' } })).status, 403);
  const creada = await pedir(base, '/matriculas', { method: 'POST', token: alumno, body: { claseId: '2' } });
  assert.equal(creada.status, 201);
  assert.equal(creada.data.estado, 'pendiente');
  assert.equal((await pedir(base, '/matriculas', { method: 'POST', token: alumno, body: { claseId: '2' } })).status, 409);
  assert.equal((await pedir(base, `/matriculas/${creada.data.id}`, { method: 'DELETE', token: otro })).status, 403);
  assert.ok(JSON.parse(await readFile(archivo, 'utf8')).matriculas.some(m => m.id === creada.data.id));
  assert.equal((await pedir(base, `/matriculas/${creada.data.id}`, { method: 'DELETE', token: alumno })).status, 204);
  assert.equal((await pedir(base, `/matriculas/${creada.data.id}`, { token: alumno })).status, 404);
}));

test('admin aprueba y rechaza por PATCH; alumno recibe 403', async () => conServidor(async ({ base }) => {
  const admin = await entrar(base, 1), alumno = await entrar(base, 3);
  assert.equal((await pedir(base, '/matriculas/2', { method: 'PATCH', token: alumno, body: { estado: 'aprobada' } })).status, 403);
  assert.equal((await pedir(base, '/matriculas/2', { method: 'PATCH', token: admin, body: { estado: 'desconocida' } })).status, 400);
  assert.equal((await pedir(base, '/matriculas/2', { method: 'PATCH', token: admin, body: { estado: 'aprobada' } })).data.estado, 'aprobada');
  assert.equal((await pedir(base, '/matriculas/5', { method: 'PATCH', token: admin, body: { estado: 'rechazada' } })).data.estado, 'rechazada');
  assert.equal((await pedir(base, '/matriculas/2', { method: 'PATCH', token: admin, body: { estado: 'rechazada' } })).status, 409);
  assert.equal((await pedir(base, '/matriculas/999', { method: 'PATCH', token: admin, body: { estado: 'rechazada' } })).status, 404);
}));

test('estadísticas usan datos persistidos y acceso de administrador', async () => conServidor(async ({ base }) => {
  const admin = await entrar(base, 1), alumno = await entrar(base, 3);
  assert.equal((await pedir(base, '/estadisticas')).status, 401);
  assert.equal((await pedir(base, '/estadisticas', { token: alumno })).status, 403);
  const inicial = await pedir(base, '/estadisticas', { token: admin });
  assert.deepEqual(inicial.data.totales, { usuarios: 8, administradores: 2, estudiantes: 6, clases: 8, matriculas: 20 });
  assert.equal(inicial.data.porClase.find(c => c.claseId === '8').cuposDisponibles, 0);
  const creado = await pedir(base, '/matriculas', { method: 'POST', token: alumno, body: { claseId: '2' } });
  const final = await pedir(base, '/estadisticas', { token: admin });
  assert.equal(final.data.totales.matriculas, 21);
  assert.equal(final.data.porEstado.pendiente, inicial.data.porEstado.pendiente + 1);
  assert.equal((await pedir(base, `/matriculas/${creado.data.id}`, { method: 'DELETE', token: alumno })).status, 204);
}));

test('dos solicitudes simultáneas disputan un solo cupo sin exceder capacidad', async () => conServidor(async ({ base, archivo }) => {
  const admin = await entrar(base, 1), a = await entrar(base, 3), b = await entrar(base, 4);
  const nueva = await pedir(base, '/clases', { method: 'POST', token: admin, body: {
    codigo: 'GYM-RAC-999', nombre: 'Cupo único', sede: 'Lima Centro', instructor: 'Instructor Ficticio',
    fecha: '2026-12-20', horaInicio: '14:00', horaFin: '15:00', capacidad: 1, estado: 'disponible'
  } });
  const id = nueva.data.id;
  const resultados = await Promise.all([a, b].map(token => pedir(base, '/matriculas', { method: 'POST', token, body: { claseId: id } })));
  assert.deepEqual(resultados.map(r => r.status).sort(), [201, 409]);
  const datos = JSON.parse(await readFile(archivo, 'utf8'));
  assert.equal(datos.matriculas.filter(m => m.claseId === id && m.estado !== 'rechazada').length, 1);
}));

test('JSON inválido y rutas inexistentes generan errores JSON; se registra la petición', async () => {
  const registros = [];
  await conServidor(async ({ base }) => {
    const respuesta = await fetch(base + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{mal' });
    assert.equal(respuesta.status, 400);
    assert.equal((await respuesta.json()).error.mensaje, 'El JSON de la petición no es válido.');
    assert.equal((await pedir(base, '/no-existe')).status, 404);
  }, { info: mensaje => registros.push(mensaje) });
  assert.ok(registros.some(m => /^POST \/auth\/login 400 .* ms$/.test(m)));
  assert.ok(registros.some(m => /^GET \/no-existe 404 .* ms$/.test(m)));
});
