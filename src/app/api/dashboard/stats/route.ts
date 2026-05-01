import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import { ticketService } from '@/lib/services/ticket.service';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    requireRole(user, ['admin']);
    const stats = await ticketService.getDashboardStats();
    return NextResponse.json(stats);
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.includes('Access denied')) return NextResponse.json({ error: msg }, { status: 403 });
    console.error('Dashboard stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
