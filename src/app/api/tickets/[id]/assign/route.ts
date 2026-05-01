import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import { ticketService } from '@/lib/services/ticket.service';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    requireRole(user, ['admin']);
    const { id } = await params;
    const { contractorId } = await request.json();
    if (!contractorId) return NextResponse.json({ error: 'Contractor ID required' }, { status: 400 });
    const ticket = await ticketService.assignContractor(id, contractorId);
    return NextResponse.json({ success: true, ticket, message: `Contractor assigned. WhatsApp notification sent (stub).` });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.includes('Access denied') || msg.includes('Authentication')) return NextResponse.json({ error: msg }, { status: 403 });
    if (msg.includes('Invalid contractor')) return NextResponse.json({ error: msg }, { status: 400 });
    console.error('Assign error:', error);
    return NextResponse.json({ error: 'Failed to assign contractor' }, { status: 500 });
  }
}
