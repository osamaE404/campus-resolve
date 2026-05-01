/**
 * Service Layer — Authentication Business Logic
 * 
 * Uses the Adapter pattern for Entra ID authentication.
 * Handles user sync between external auth and local database.
 */

import { authAdapter, getDemoUsers } from '@/lib/adapters';
import { repositories } from '@/lib/repositories';

class AuthService {
  async login(email: string, password: string) {
    const result = await authAdapter.authenticate(email, password);
    if (!result.success || !result.user || !result.token) return result;

    // Sync user to local DB
    let dbUser = await repositories.users.findByEmail(result.user.email);
    if (!dbUser) {
      dbUser = await repositories.users.create({
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role
      });
    }

    return result;
  }

  async validateToken(token: string) {
    return authAdapter.validateToken(token);
  }

  async logout(token: string) {
    return authAdapter.revokeToken(token);
  }

  getDemoUsers() {
    return getDemoUsers();
  }
}

export const authService = new AuthService();
