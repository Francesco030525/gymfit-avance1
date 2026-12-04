# Guía de sustentación — GymFit, Avance 5 (Semana 17)

## Preparación

Usar las cinco terminales y los comandos del `README.md`. Para no alterar la semilla, en la terminal del API, desde `api-express`, ejecutar esto **antes** de `npm start`:

```powershell
Copy-Item .\src\data\db.json (Join-Path $env:TEMP 'gymfit-avance5-demo.json') -Force
$env:GYMFIT_DATA_FILE = Join-Path $env:TEMP 'gymfit-avance5-demo.json'
$env:GYMFIT_JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
npm start
```

Al repetir la demostración, detener el API y copiar de nuevo la semilla. Todos los usuarios y contraseñas de la demo son ficticios. Abrir React en `http://localhost:5173`, Angular en `http://localhost:4200`, Vue en `http://localhost:5174`, Next.js en `http://localhost:3001/clases` y Thunder Client en VS Code. No iniciar `api-mock` en el mismo puerto. Las fechas de las ocho clases de la semilla son históricas; el flujo de matrícula y estados sirve para mostrar la integración aunque el contador de próxima clase no tenga un evento futuro.

## Demostración de diez minutos

| Tiempo | Acción visible | Evidencia que se explica |
| --- | --- | --- |
| 0:00–1:00 | Abrir `GET http://localhost:3000/clases` y `/health`. En Vue, filtrar fecha `2026-11-23` y sede **Lima Centro**: Zumba está **libre, 14 cupos**. | Express sustituye a `json-server`; catálogo público y estado inicial de la grilla. |
| 1:00–2:00 | En React, iniciar sesión con `demo+gymfit-u90000006@gymfit.pe` / `solo-demo-2026`. | `POST /auth/login`, bcrypt, JWT de 2 horas, sesión y rutas protegidas. |
| 2:00–3:00 | En **Matricularme**, usar el código `U90000006`, escoger **Zumba** y guardar. Copiar el código nuevo de **Mis matrículas**; con semilla intacta será `MAT-0021`. Actualizar Vue: Zumba pasa a **pendiente, 13 cupos**. | Axios envía Bearer; Express guarda la matrícula y Vue observa el cambio. |
| 3:00–4:00 | Intentar de nuevo Zumba en React: se bloquea el duplicado. En Thunder Client, iniciar sesión con ese estudiante y enviar `POST /matriculas` con `{"claseId":"8","usuarioId":"6"}` y su Bearer. | El frontend ayuda, pero **Express** responde HTTP **409** porque HIIT ya tiene sus dos cupos ocupados. |
| 4:00–5:30 | En Angular, iniciar sesión con `demo+gymfit-a90000001@gymfit.pe` / `solo-demo-2026`. Abrir **Matrículas** y aprobar la nueva. | Guard de rutas, interceptor JWT, permiso de administrador y `PATCH /matriculas/:id`. |
| 5:30–6:30 | En React, abrir **Mis matrículas** y pulsar **Actualizar**. | Alova vuelve a cargar la lista propia y la nueva matrícula aparece aprobada. |
| 6:30–7:30 | En Vue, pulsar **Actualizar ahora** o esperar 30 segundos: Zumba vuelve a **libre, 13 cupos** después de la aprobación. | Cambia el estado de la celda; los agregados públicos no exponen estudiantes. |
| 7:30–8:30 | En Next.js, abrir `/clases/7` y `/matricula/MAT-0021` (o el código obtenido). | El HTML servido contiene detalle, cupos y estado actualizado, pero no nombres de estudiantes ni contraseñas. Mostrar también una ruta inexistente y la página 404. |
| 8:30–9:30 | En Thunder Client, enviar `GET /matriculas` **sin** Bearer y luego `GET /estadisticas` con el token de administrador. | HTTP **401** sin sesión; estadísticas reales protegidas y calculadas con `core-js`. |
| 9:30–10:00 | Mostrar las pruebas y los cuatro resultados de compilación. | Los modelos, reglas, API y portales tienen verificación automatizada y prueba de integración. |

Para la petición protegida en Thunder Client: `POST http://localhost:3000/auth/login` con cuerpo JSON `{"correo":"demo+gymfit-u90000006@gymfit.pe","password":"solo-demo-2026"}`; copiar el `token` devuelto a `Authorization: Bearer <token>`. No mostrar el valor del token ni la clave JWT en una captura o entrega. Usar el login del administrador para `/estadisticas`. La colección histórica `api-mock/thunder-collection_gymfit.json` usa el contrato del servidor anterior y no incorpora autenticación.

## Archivos para abrir con Ctrl + P en VS Code

| Tema | Archivo |
| --- | --- |
| Reglas de negocio del dominio | `core-js/modelos.js` |
| Cálculo de estadísticas y grilla | `core-js/estadisticas.js` |
| Ensamblado de rutas y middleware | `api-express/src/app.js` |
| Rutas y permisos | `api-express/src/routes/matriculasRoutes.js` |
| Regla de cupo, duplicado y mantenimiento en servidor | `api-express/src/controllers/matriculasController.js` |
| Lectura, cola de escrituras y persistencia | `api-express/src/data/store.js` |
| Login, bcrypt y JWT | `api-express/src/controllers/authController.js` |
| Verificación del token y rol | `api-express/src/middlewares/autorizacion.js` |
| Errores HTTP y registro | `api-express/src/middlewares/errores.js`, `api-express/src/middlewares/registrarPeticion.js` |
| Estadísticas administrativas | `api-express/src/controllers/estadisticasController.js` |
| Sesión y clientes HTTP de React | `react-estudiante/src/contextos.jsx`, `react-estudiante/src/servicios/clienteAxios.js`, `react-estudiante/src/servicios/clienteAlova.js` |
| Hook de matrículas | `react-estudiante/src/hooks/useReservas.js` |
| Login, guard e interceptor de Angular | `angular-admin/src/app/login-admin.component.ts`, `angular-admin/src/app/admin.guard.ts`, `angular-admin/src/app/auth.interceptor.ts` |
| Grilla y consulta Vue | `vue-kiosko/src/App.vue` |
| SSR público Next.js | `next-publico/src/app/clases/[id]/page.jsx`, `next-publico/src/app/matricula/[codigo]/page.jsx` |
| Pruebas del API | `api-express/test/integracion.test.js` |

## Preguntas probables del profesor

**¿Por qué 409 si React ya valida?** Porque cualquier cliente puede enviar HTTP directamente. Express valida dentro de la transacción y responde 409 al cupo lleno, duplicado o mantenimiento. Las pendientes y aprobadas cuentan; las rechazadas no.

**¿Cómo evitan que dos solicitudes tomen el último cupo?** `store.transaccion` serializa lecturas, validaciones y escrituras en una sola instancia del proceso. El archivo se reemplaza mediante una escritura temporal. Para desplegar varias instancias se necesitaría una base de datos con transacciones.

**¿Qué contiene el JWT?** `id`, `rol`, `iat`, `exp` e `iss`; nunca la contraseña. Dura dos horas y se firma con una clave local de entorno. El backend verifica firma y vencimiento antes de dar acceso.

**¿Quién puede consultar las matrículas?** El titular autenticado ve las suyas y un administrador puede administrarlas. La ruta pública con `?codigo=` devuelve solo código, clase y estado; Vue y Next.js no necesitan la lista privada.

**¿Por qué Vue y Next.js no piden login?** Solo consumen datos del catálogo y agregados públicos. Next.js renderiza en servidor y Vue actualiza la grilla cada 30 segundos; ninguna vista pública necesita nombres o correos de estudiantes.

**¿Qué significan 400, 401, 403, 404 y 409?** Datos inválidos, sesión ausente o inválida, permiso insuficiente, recurso inexistente y conflicto de negocio, respectivamente. El manejador central mantiene el mismo formato JSON.

**¿Cómo se conserva el trabajo anterior?** Los cuatro portales y `core-js` siguen en el repositorio; `api-mock` queda como referencia histórica. La integración nueva cambia su origen de datos al API Express sin modificar las etiquetas anteriores.
