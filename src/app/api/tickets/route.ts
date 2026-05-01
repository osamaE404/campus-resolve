import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import { ticketService } from '@/lib/services/ticket.service';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

    const url = new URL(request.url);
    const filters: Record<string, string> = {};
    if (user.role === 'reporter') filters.reporterId = user.id;
    const status = url.searchParams.get('status'); if (status) filters.status = status;
    const priority = url.searchParams.get('priority'); if (priority) filters.priority = priority;
    const roomId = url.searchParams.get('roomId'); if (roomId) filters.roomId = roomId;

    const tickets = await ticketService.getTickets(filters);
    return NextResponse.json({ tickets, count: tickets.length });
  } catch (error) {
    console.error('Get tickets error:', error);
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

    const body = await request.json();
    const { ticket, triage } = await ticketService.createTicket({
      reporterId: user.id,
      roomId: body.roomId,
      description: body.description,
      imageUrl: body.imageUrl,
      ticketType: body.ticketType,
      classId: body.classId,
      templateId: body.templateId,
    });

    return NextResponse.json({
      success: true, ticket, triage,
      message: `Ticket created with Priority ${triage.priority} (${triage.priorityLabel})`
    }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.startsWith('Validation')) return NextResponse.json({ error: msg }, { status: 400 });
    console.error('Create ticket error:', error);
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}
