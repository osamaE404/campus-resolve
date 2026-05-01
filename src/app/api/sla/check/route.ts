import { NextResponse } from 'next/server';
import { ticketService } from '@/lib/services/ticket.service';

export async function GET() {
  try {
    const escalatedCount = await ticketService.checkSlaEscalations();
    return NextResponse.json({ escalatedCount, message: escalatedCount > 0 ? `${escalatedCount} ticket(s) auto-escalated (stub)` : 'No SLA breaches found' });
  } catch (error) {
    console.error('SLA check error:', error);
    return NextResponse.json({ error: 'SLA check failed' }, { status: 500 });
  }
}
