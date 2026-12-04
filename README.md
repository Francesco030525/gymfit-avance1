# GymFit — JavaScript Avanzado

Sistema 6 del proyecto integral. Las **clases** forman el catálogo y las **matrículas** son las transacciones. La regla principal es el cupo máximo por clase: las matrículas pendientes y aprobadas consumen cupo; las rechazadas lo liberan. Este repositorio conserva los Avances 1–4 y añade el backend Express del **Avance 5 (Semana 17)**. Los datos de demostración son ficticios.

## Integrantes

- Edilson Francesco Magallanes Morales
- Diogo Capcha Huamán
- Luis Rodrigo Tenorio Gómez
- Isabel Cruz Campos
- Dominick Joshiro Ramirez Calixto 


## Avances incluidos

- **Avance 1:** lógica y 12 pruebas originales en `core-js`, API de prueba con `json-server` en `api-mock` y panel administrativo en Angular.
- **Avance 2:** portal del estudiante en React con catálogo, rutas, Hooks y matrículas. Su versión histórica está conservada en la etiqueta `avance-2`.
- **Avance 3:** React consume el API mediante Fetch, Axios y Alova. Angular aprueba o rechaza matrículas con PATCH.
- **Avance 4:** kiosko Vue con grilla de disponibilidad y portal público Next.js con SSR.
- **Avance 5:** Express sustituye a `json-server`, valida el negocio en el servidor, guarda datos en JSON y protege las operaciones mediante JWT y roles.

## Estructura

| Carpeta | Función |
| --- | --- |
| `core-js` | Validadores, modelos, estadísticas y 15 pruebas con `node:test` (12 originales y 3 de grilla) |
| `api-express` | Express 4, JWT, bcrypt, API REST, permisos y persistencia JSON |
| `api-mock` | Contrato y datos ficticios históricos; ya no es el servidor en ejecución |
| `angular-admin` | Panel Angular para administrar el catálogo y aprobar o rechazar matrículas |
| `react-estudiante` | Portal React REST para consulta, matrícula y cancelación |
| `vue-kiosko` | Grilla Vue de clase × hora con actualización cada 30 segundos |
| `next-publico` | Consulta pública de clases y matrículas con SSR |
| `demo-web` | Prototipo HTML heredado del Avance 1; se conserva como referencia |

## Instalación y ejecución en Windows desde VS Code

Requisitos: Node.js **20.19 o superior** (recomendado 22 o 24), npm y PowerShell. Abrir cinco terminales en VS Code, una por servicio. Cada bloque parte de la raíz del repositorio. Iniciar primero el API. La semilla `api-express/src/data/db.json` ya está incluida: contiene 2 administradores, 6 estudiantes, 8 clases y 20 matrículas, con contraseñas cifradas mediante bcrypt. No iniciar `api-mock` a la vez en el puerto 3000.

```powershell
cd .\core-js
npm test
```

```powershell
cd .\api-express
npm ci
$env:GYMFIT_JWT_SECRET = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
npm start
```

```powershell
cd .\angular-admin
npm ci
npm start
```

```powershell
cd .\react-estudiante
npm ci
npm run dev
```

```powershell
cd .\vue-kiosko
npm ci
npm run dev
```

```powershell
cd .\next-publico
npm ci
npm run dev
```

Abrir Angular en http://localhost:4200, React en http://localhost:5173, Vue en http://localhost:5174, Next.js en http://localhost:3001/clases y el API en http://localhost:3000/clases. La clave JWT se crea solo en la terminal del API; al reiniciar con otra clave, las sesiones anteriores dejan de ser válidas. También se puede configurar una clave propia de al menos 32 caracteres en `api-express/.env` (ignorado por Git), usando `.env.example` como plantilla. `GYMFIT_PORT` cambia el puerto y `GYMFIT_DATA_FILE` permite usar una **copia** del JSON durante las pruebas. Sin esta última variable, el API persiste los cambios en `api-express/src/data/db.json`: conviene respaldar o restaurar la semilla antes de repetir una demostración. `api-mock/db.json` se conserva para revisar las entregas anteriores. La copia histórica `react-estudiante/src/data/db.json` ya no se importa en ejecución. React y Vue sincronizan `core-js` antes de `dev` y `build`.

El login es real dentro de la aplicación de prueba: `POST /auth/login` verifica el hash bcrypt y devuelve un JWT de **2 horas** con `id` y `rol`, sin contraseña. React guarda el token y el perfil en el navegador; Angular hace lo mismo para el administrador. Los clientes envían `Authorization: Bearer <token>` en las peticiones protegidas. El secreto queda solo en el servidor. Un token ausente o inválido recibe 401; un rol insuficiente recibe 403.

| Rol ficticio | Correo | Contraseña exclusiva de demostración |
| --- | --- | --- |
| Administrador | `demo+gymfit-a90000001@gymfit.pe` | `solo-demo-2026` |
| Estudiante | `demo+gymfit-u90000003@gymfit.pe` | `solo-demo-2026` |
| Estudiante para la guía de diez minutos | `demo+gymfit-u90000006@gymfit.pe` | `solo-demo-2026` |

No usar contraseñas personales. Los demás usuarios de la semilla siguen la misma convención ficticia.

## Contrato y datos

IDs en cadena; estados de clase `disponible | mantenimiento`; estados de matrícula `pendiente | aprobada | rechazada`. El API responde a los errores con `{ "error": { "mensaje": "...", "detalles": [] } }`.

| Método y ruta | Permiso | Función |
| --- | --- | --- |
| `POST /auth/login`; `GET /health` | Público | Sesión JWT y estado del API |
| `GET /clases`, `GET /clases/:id` | Público | Catálogo y detalle; filtros `?sede=` y `?q=`; cupos y conteos agregados |
| `POST /clases`, `PUT /clases/:id`, `DELETE /clases/:id` | Administrador | CRUD de clases |
| `GET /usuarios`, `POST /usuarios`, `PUT /usuarios/:id`, `DELETE /usuarios/:id` | Administrador | CRUD de usuarios sin devolver hashes |
| `GET /usuarios/:id` | Titular o administrador | Perfil sin contraseña |
| `GET /matriculas?usuarioId=`, `GET /matriculas/:id` | Titular o administrador | Matrículas propias; el administrador puede consultar todas |
| `GET /matriculas?codigo=MAT-0001` | Público | Solo `{codigo, claseId, estado}`; no muestra estudiante ni listado completo |
| `POST /matriculas`, `DELETE /matriculas/:id` | Estudiante para crear; titular o administrador para cancelar | Matrícula y cancelación |
| `PATCH /matriculas/:id` | Administrador | Aprobar o rechazar una pendiente |
| `GET /estadisticas` | Administrador | Totales, estados, sedes, ocupación por clase y ranking de `core-js` |

| HTTP | Significado | Ejemplo |
| --- | --- | --- |
| 400 | JSON o datos inválidos | Campos obligatorios, código o estado incorrectos |
| 401 | Autenticación ausente o inválida | GET protegido sin `Authorization` |
| 403 | Permisos insuficientes | Estudiante intenta crear una clase |
| 404 | Recurso inexistente | Detalle de clase desconocida |
| 409 | Conflicto de negocio | Cupo lleno, duplicado, mantenimiento o capacidad inferior a la ocupación |

El servidor vuelve a verificar cupo, duplicados y mantenimiento aunque React ya los haya comprobado. Las escrituras se serializan en una instancia del API para evitar que solicitudes simultáneas ocupen el último cupo. La persistencia usa `fs/promises` y reemplazo atómico del JSON. Para varios procesos simultáneos haría falta una base de datos transaccional. `registrarPeticion` registra método, ruta, estado y duración.

## Avance 3: Fetch, Axios y Alova

| Librería | Uso real en GymFit | Características |
| --- | --- | --- |
| Fetch | `clienteFetch.js` obtiene catálogo y detalle públicos | `async/await`, `response.ok`, errores de conexión y HTTP |
| Axios | `clienteAxios.js` inicia sesión, crea y cancela matrículas | Instancia con `baseURL`, interceptor Bearer y errores entendibles |
| Alova | `clienteAlova.js` y `useReservas.js` consultan matrículas propias | `useRequest`, token Bearer, caché GET de 5 segundos y actualización forzada |

`useReservas(usuarioId)` agrupa carga, error, listado, creación y cancelación. El resumen cuenta pendientes, aprobadas y rechazadas. Tras POST o DELETE, fuerza una nueva consulta. Después de PATCH en Angular, el botón **Actualizar** de React obtiene el nuevo estado. Las tres librerías usan el mismo contrato HTTP; la separación permite mostrar sus diferencias durante la sustentación.

## Avance 4: grilla y SSR

`core-js/estadisticas.js` construye la matriz **clase × hora** desde 07:00 hasta 22:00. Cada clase ocupa sus tramos horarios. Las matrículas `aprobada` y `pendiente` consumen cupo; `rechazada` no. Una celda programada está **ocupada** cuando no quedan cupos o la clase está en mantenimiento; está **pendiente** cuando aún hay cupos y al menos una matrícula pendiente; de lo contrario está **libre**. Las horas fuera de la clase aparecen como «sin clase». Vue permite filtrar por fecha y sede, y vuelve a consultar el API cada 30 segundos; libera el intervalo al desmontarse.

Next.js usa componentes de servidor y `fetch` con `cache: 'no-store'` en `/clases`, `/clases/[id]` y `/matricula/[codigo]`. El HTML inicial contiene datos públicos del API Express, sin contraseñas ni nombres de estudiantes. El catálogo muestra instructor, capacidad y cupos; el detalle muestra conteos agregados. Hay metadatos de título y descripción y una página 404. Vue usa GET público de `/clases` y sus conteos agregados, sin solicitar matrículas privadas.

| Framework | Curva de aprendizaje en este proyecto | Estado | Rutas | Renderizado y función |
| --- | --- | --- | --- | --- |
| Angular | Mayor configuración: servicios, tipos y plantillas | Servicio y componentes | Router Angular | Cliente; panel administrativo de clases y matrículas |
| React | Hooks y separación de tres clientes HTTP | Contextos y `useReservas` | React Router | Cliente; portal del estudiante |
| Vue | Plantillas y reactividad directas | `ref` y `computed` | Una pantalla, sin router | Cliente; kiosko de disponibilidad |
| Next.js | Convenciones de carpetas y límites servidor/cliente | Datos consultados por solicitud | App Router | Servidor; consulta pública e indexable |

## Pruebas y Thunder Client

```powershell
cd .\core-js; npm test
cd ..\api-express; npm test
cd ..\angular-admin; npm run build
cd ..\react-estudiante; npm run build
cd ..\vue-kiosko; npm run build
cd ..\next-publico; npm run build
```

En Thunder Client, enviar `POST http://localhost:3000/auth/login` con JSON `{"correo":"demo+gymfit-a90000001@gymfit.pe","password":"solo-demo-2026"}`. Copiar el `token` de la respuesta **solo dentro de Thunder Client** y usar el encabezado `Authorization: Bearer <token>` para `GET /estadisticas`, `GET /matriculas` o cambios administrativos. `GET /matriculas` sin encabezado debe responder 401; `GET /clases` sigue siendo público. Para demostrar 409 por cupo, iniciar sesión como estudiante y enviar `POST /matriculas` con `{"claseId":"8","usuarioId":"3"}` sobre una copia intacta de la semilla: HIIT tiene capacidad 2 y dos matrículas activas. La colección antigua de `api-mock` documenta `json-server` y no debe usarse para peticiones protegidas de este avance.

La demostración de diez minutos, los archivos para abrir con Ctrl + P y las posibles preguntas están en `GUIA_SUSTENTACION_AVANCE_5.md`. La guía histórica de los Avances 3 y 4 sigue en `GUIA_SUSTENTACION_AVANCES_3_4.md`.

## Uso de IA

Se utilizó asistencia de IA para auditar el repositorio frente al PDF, adaptar el código del dominio GymFit, preparar datos ficticios, implementar y verificar Angular, React, Vue, Next.js y Express, y redactar esta documentación. El grupo debe revisar y comprender cada línea antes de sustentar; cada integrante es responsable de explicar y modificar el código que presente.
