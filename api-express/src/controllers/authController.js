import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { HttpError } from '../http.js';
import { perfilPublico } from '../validaciones.js';

export function authController(store, secreto) {
  return {
    async login(req, res) {
      const correo = typeof req.body?.correo === 'string' ? req.body.correo.trim().toLowerCase() : '';
      const password = req.body?.password;
      if (!correo || typeof password !== 'string') throw new HttpError(400, 'Correo y contraseña son obligatorios.', ['correo', 'password']);
      const { usuarios } = await store.leer();
      const usuario = usuarios.find(u => u.correo.toLowerCase() === correo);
      if (!usuario || !await bcrypt.compare(password, usuario.password)) throw new HttpError(401, 'Correo o contraseña incorrectos.');
      const token = jwt.sign({ id: String(usuario.id), rol: usuario.rol }, secreto, {
        algorithm: 'HS256', expiresIn: '2h', issuer: 'gymfit'
      });
      res.json({ token, usuario: perfilPublico(usuario) });
    }
  };
}
