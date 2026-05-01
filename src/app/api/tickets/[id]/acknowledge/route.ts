import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import { ticketService } from '@/lib/services/ticket.service';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    requireRole(user, ['admin']);
    const { id } = await params;
    const ticket = await ticketService.acknowledgeTicket(id);
    return NextResponse.json({ success: true, ticket, message: `Ticket acknowledged. SLA timer stopped.` });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.includes('Access denied') || msg.includes('Authentication')) return NextResponse.json({ error: msg }, { status: 403 });
    console.error('Acknowledge error:', error);
    return NextResponse.json({ error: 'Failed to acknowledge ticket' }, { status: 500 });
  }
}
