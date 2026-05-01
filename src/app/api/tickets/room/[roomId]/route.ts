import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { ticketService } from '@/lib/services/ticket.service';

export async function GET(request: NextRequest, { params }: { params: Promise<{ roomId: string }> }) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    const { roomId } = await params;
    const tickets = await ticketService.getRoomTickets(roomId);
    return NextResponse.json({ roomId: roomId.toUpperCase(), tickets, count: tickets.length });
  } catch (error) {
    console.error('Get room tickets error:', error);
    return NextResponse.json({ error: 'Failed to fetch room tickets' }, { status: 500 });
  }
}
