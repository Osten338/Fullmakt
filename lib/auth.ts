import jwt from 'jsonwebtoken';
import { prisma } from './db';
import { User } from './types';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export function generateToken(user: User): string {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };
  
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser(token: string): Promise<User | null> {
  const payload = verifyToken(token);
  if (!payload) return null;
  
  return await prisma.user.findUnique({
    where: { id: payload.userId },
  });
}

export function getUserFromRequest(req: any): User | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  const payload = verifyToken(token);
  if (!payload) return null;
  
  return {
    id: payload.userId,
    email: payload.email,
    role: payload.role as any,
    createdAt: new Date(),
  };
}
