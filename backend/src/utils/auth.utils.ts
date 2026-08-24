import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { AuthJwtPayload } from '../models/user.model.js';

const SALT_ROUNDS = 10;

/**
 * Hashes a plaintext password securely using bcrypt
 */
export async function hashPassword(plainTextPassword: string): Promise<string> {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(plainTextPassword, salt);
}

/**
 * Compares a plaintext password against a stored bcrypt hash
 */
export async function comparePassword(
  plainTextPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainTextPassword, passwordHash);
}

/**
 * Generates a signed JWT token for the authenticated user
 */
export function generateToken(payload: AuthJwtPayload): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as any,
  });
}

/**
 * Verifies and decodes a signed JWT token
 */
export function verifyToken(token: string): AuthJwtPayload {
  return jwt.verify(token, config.jwt.secret) as AuthJwtPayload;
}
