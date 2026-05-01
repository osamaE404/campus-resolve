/**
 * Adapter Pattern — Authentication adapter interface
 * 
 * Defines a common interface for SSO authentication.
 * The EntraIDAdapter implements Microsoft Entra ID (stubbed).
 */

export interface IAuthAdapter {
  authenticate(email: string, password: string): Promise<AuthResult>;
  validateToken(token: string): Promise<TokenValidationResult>;
  revokeToken(token: string): boolean;
}

export interface AuthResult {
  success: boolean;
  user?: { id: string; email: string; name: string; role: string };
  token?: string;
  message: string;
}

export interface TokenValidationResult {
  valid: boolean;
  user?: { id: string; email: string; name: string; role: string };
  message: string;
}

// --- Concrete Adapter: Microsoft Entra ID (Stubbed) ---
const DEMO_USERS = [
  { id: 'prof-001', email: 'ahmed@kau.edu.sa', name: 'Dr. Ahmed Al-Rashid', role: 'reporter' },
  { id: 'prof-002', email: 'fatima@kau.edu.sa', name: 'Dr. Fatima Hassan', role: 'reporter' },
  { id: 'prof-003', email: 'omar@kau.edu.sa', name: 'Prof. Omar Al-Farsi', role: 'reporter' },
  { id: 'admin-001', email: 'admin@kau.edu.sa', name: 'Mohammed Al-Sayed', role: 'admin' },
  { id: 'admin-002', email: 'sara@kau.edu.sa', name: 'Sara Al-Ghamdi', role: 'admin' },
  { id: 'contractor-001', email: 'hvac@contractor.sa', name: 'CoolAir HVAC Services', role: 'contractor', specialty: 'hvac' },
  { id: 'contractor-002', email: 'electric@contractor.sa', name: 'Jeddah Electric Co.', role: 'contractor', specialty: 'electrical' },
  { id: 'contractor-003', email: 'plumbing@contractor.sa', name: 'Al-Safi Plumbing', role: 'contractor', specialty: 'plumbing' },
  { id: 'contractor-004', email: 'general@contractor.sa', name: 'KAU Maintenance Team', role: 'contractor', specialty: 'general' },
];

export class EntraIDAuthAdapter implements IAuthAdapter {
  // Use global to persist sessions across Next.js hot reloads and serverless functions
  private get sessions(): Map<string, { userId: string; role: string; expiresAt: Date }> {
    const globalForSessions = globalThis as unknown as { _entraIdSessions?: Map<string, { userId: string; role: string; expiresAt: Date }> };
    if (!globalForSessions._entraIdSessions) {
      globalForSessions._entraIdSessions = new Map();
    }
    return globalForSessions._entraIdSessions;
  }

  async authenticate(email: string, _password: string): Promise<AuthResult> {
    await new Promise(resolve => setTimeout(resolve, 200));
    const user = DEMO_USERS.find(u => u.email === email);
    if (!user) return { success: false, message: 'Authentication failed. User not found in demo directory.' };

    const token = `stub-jwt-${user.id}-${Date.now()}`;
    this.sessions.set(token, { userId: user.id, role: user.role, expiresAt: new Date(Date.now() + 8 * 3600000) });
    console.log(`[Adapter:EntraID] Auth confirmed for: ${user.name} (stub)`);
    return { success: true, user, token, message: 'Microsoft Entra ID authentication confirmed (stub)' };
  }

  async validateToken(token: string): Promise<TokenValidationResult> {
    await new Promise(resolve => setTimeout(resolve, 50));
    const session = this.sessions.get(token);
    if (!session) return { valid: false, message: 'Invalid or expired token' };
    if (session.expiresAt < new Date()) { this.sessions.delete(token); return { valid: false, message: 'Token expired' }; }
    const user = DEMO_USERS.find(u => u.id === session.userId);
    if (!user) return { valid: false, message: 'User not found' };
    return { valid: true, user, message: 'Token validated (stub)' };
  }

  revokeToken(token: string): boolean {
    return this.sessions.delete(token);
  }
}

export function getDemoUsers() {
  return [...DEMO_USERS];
}
