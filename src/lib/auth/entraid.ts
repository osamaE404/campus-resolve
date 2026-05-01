/**
 * Microsoft Entra ID (Azure AD) Service Stub — Mimics SSO authentication
 * Returns confirmation messages without actual Entra ID activity
 * Uses simple session-based auth as fallback for development
 */

interface AuthResult {
  success: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  token?: string;
  message: string;
}

interface TokenValidationResult {
  valid: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  message: string;
}

// In-memory session store
const sessions = new Map<string, { userId: string; role: string; expiresAt: Date }>();

// Demo users for development (simulates Entra ID directory)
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

export async function authenticateWithEntraID(email: string, password: string): Promise<AuthResult> {
  // Simulate Entra ID SSO flow
  await new Promise(resolve => setTimeout(resolve, 200));

  console.log(`[ENTRA ID STUB] Authentication attempt for: ${email}`);

  const user = DEMO_USERS.find(u => u.email === email);
  if (user) {
    // In stub mode, any password works for demo users
    const token = `stub-jwt-${user.id}-${Date.now()}`;
    sessions.set(token, {
      userId: user.id,
      role: user.role,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000) // 8 hours
    });

    console.log(`[ENTRA ID STUB] Auth successful for: ${user.name} (${user.role})`);

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token,
      message: 'Microsoft Entra ID authentication confirmed (stub). Using demo credentials.'
    };
  }

  return {
    success: false,
    message: 'Authentication failed (stub). User not found in demo directory.'
  };
}

export async function validateToken(token: string): Promise<TokenValidationResult> {
  await new Promise(resolve => setTimeout(resolve, 50));

  const session = sessions.get(token);
  if (!session) {
    return { valid: false, message: 'Invalid or expired token (stub).' };
  }

  if (session.expiresAt < new Date()) {
    sessions.delete(token);
    return { valid: false, message: 'Token expired (stub).' };
  }

  const user = DEMO_USERS.find(u => u.id === session.userId);
  if (!user) {
    return { valid: false, message: 'User not found (stub).' };
  }

  return {
    valid: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    message: 'Token validated (stub).'
  };
}

export function revokeToken(token: string): boolean {
  return sessions.delete(token);
}

export function getDemoUsers() {
  return [...DEMO_USERS];
}

export { DEMO_USERS };
