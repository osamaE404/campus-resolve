import { PrismaClient } from '@prisma/client'

// Global singleton PrismaClient with proper hot-reload support
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Creates a fresh PrismaClient instance.
 * In development, Next.js hot-reloads modules, which can cause stale PrismaClient
 * instances to persist in the global scope. This function ensures we always get
 * a working client by checking if the cached instance has all required models.
 */
function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log: ['error'],
  });
}

/**
 * Ensures we have a valid, non-stale PrismaClient.
 * - Checks if the cached client still has all required model accessors
 * - If stale or missing, creates a fresh instance
 * - Handles Next.js dev server hot-reload scenarios
 */
function ensureFreshClient(): PrismaClient {
  if (globalForPrisma.prisma) {
    try {
      // Verify the cached client has the Class model (added later in schema)
      // Use bracket notation to avoid any reserved-word issues
      const client = globalForPrisma.prisma;
      if (
        typeof (client as any)['class'] === 'undefined' ||
        typeof (client as any)['ticketTemplate'] === 'undefined' ||
        typeof (client as any)['ticketEndorsement'] === 'undefined'
      ) {
        console.log('[DB] Stale PrismaClient detected (missing models), creating fresh instance');
        globalForPrisma.prisma = undefined as any;
      }
    } catch {
      console.log('[DB] Error checking PrismaClient, creating fresh instance');
      globalForPrisma.prisma = undefined as any;
    }
  }

  if (!globalForPrisma.prisma) {
    console.log('[DB] Creating new PrismaClient instance');
    globalForPrisma.prisma = createPrismaClient();
  }

  return globalForPrisma.prisma;
}

/**
 * Always returns a fresh, valid PrismaClient.
 * Use this in API routes: const db = getDb();
 */
export function getDb(): PrismaClient {
  return ensureFreshClient();
}

/**
 * Default export for convenience.
 * NOTE: In Next.js dev mode with hot-reloading, this const may become stale.
 * For critical operations, prefer getDb() which always validates the client.
 */
const db = ensureFreshClient();
export { db };
