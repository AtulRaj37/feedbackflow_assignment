import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from './env';

export interface AdminSessionPayload {
  id: string;
  username: string;
}

/**
 * Hashes a password using bcryptjs with a secure 12-round salt.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Compares a plain password to its hashed value.
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generates a signed JWT session token for an authenticated administrator.
 */
export async function generateToken(id: string, username: string): Promise<string> {
  const payload: AdminSessionPayload = { id, username };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '15m' });
}

/**
 * Decodes and verifies a JWT token against our JWT_SECRET.
 * Returns decoded payload, or null if validation fails.
 */
export async function verifyToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    return jwt.verify(token, env.JWT_SECRET) as AdminSessionPayload;
  } catch (error) {
    return null;
  }
}
