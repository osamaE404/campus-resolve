import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import { ticketService } from '@/lib/services/ticket.service';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    requireRole(user, ['admin']);
    const { id } = await params;
    const { status } = await request.json();
    const ticket = await ticketService.updateTicketStatus(id, status);
    return NextResponse.json({ success: true, ticket, message: `Status updated to: ${status}` });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.includes('Access denied') || msg.includes('Authentication')) return NextResponse.json({ error: msg }, { status: 403 });
    if (msg.includes('Invalid status')) return NextResponse.json({ error: msg }, { status: 400 });
    console.error('Status update error:', error);
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
  }
}
