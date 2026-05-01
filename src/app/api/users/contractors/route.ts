import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import { repositories } from '@/lib/repositories';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    requireRole(user, ['admin']);
    const contractors = await repositories.users.findAll({ role: 'contractor' });
    return NextResponse.json({ contractors, count: contractors.length });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.includes('Access denied')) return NextResponse.json({ error: msg }, { status: 403 });
    console.error('Get contractors error:', error);
    return NextResponse.json({ error: 'Failed to fetch contractors' }, { status: 500 });
  }
}
