import 'dotenv/config';
import { crearApp } from './app.js';

const puerto = Number(process.env.GYMFIT_PORT || 3000);
const app = crearApp({ archivoDatos: process.env.GYMFIT_DATA_FILE || undefined });
app.listen(puerto, () => console.log(`GymFit Express disponible en http://localhost:${puerto}`));
