import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';

export function generateToken(username, role) {
  return jwt.sign({ sub: username, role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwt.secret);
}
