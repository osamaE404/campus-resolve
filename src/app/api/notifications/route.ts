import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth/middleware';
import { repositories } from '@/lib/repositories';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    const url = new URL(request.url);
    const where: any = {};
    if (user.role === 'reporter') where.recipientId = user.id;
    const ticketId = url.searchParams.get('ticketId'); if (ticketId) where.ticketId = ticketId;
    const status = url.searchParams.get('status'); if (status) where.status = status;

    const notifications = await (status ? repositories.notifications.findFailed() : repositories.notifications.findPending());
    return NextResponse.json({ notifications, count: notifications.length });
  } catch (error) {
    console.error('Get notifications error:', error);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}
