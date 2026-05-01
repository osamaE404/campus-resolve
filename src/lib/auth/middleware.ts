/**
 * Auth Middleware — Validates requests and extracts user info
 * Uses the Auth Adapter (Entra ID stub) for token validation
 */
import { authService } from '@/lib/services/auth.service';
import { NextRequest } from 'next/server';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export async function getAuthUser(request: NextRequest): Promise<AuthUser | null> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    // Check for token in cookies
    const token = request.cookies.get('auth-token')?.value;
    if (token) {
      const result = await authService.validateToken(token);
      if (result.valid && result.user) {
        return result.user as AuthUser;
      }
    }
    return null;
  }

  const token = authHeader.replace('Bearer ', '');
  const result = await authService.validateToken(token);
  if (result.valid && result.user) {
    return result.user as AuthUser;
  }

  return null;
}

export function requireRole(user: AuthUser | null, roles: string[]): AuthUser {
  if (!user) {
    throw new Error('Authentication required');
  }
  if (!roles.includes(user.role)) {
    throw new Error(`Access denied. Required role: ${roles.join(' or ')}`);
  }
  return user;
}
