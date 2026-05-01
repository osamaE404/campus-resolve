import { NextRequest, NextResponse } from 'next/server';
import { endorsementService } from '@/lib/services/endorsement.service';
import { getAuthUser } from '@/lib/auth/middleware';

// GET /api/endorse/similar?roomId=...&category=... — Find similar tickets
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const roomId = searchParams.get('roomId');
    const category = searchParams.get('category') || undefined;

    if (!roomId) {
      return NextResponse.json({ error: 'Missing required query param: roomId' }, { status: 400 });
    }

    const similarTickets = await endorsementService.getSimilarTickets(roomId, category);
    return NextResponse.json({ similarTickets, count: similarTickets.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to find similar tickets';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
