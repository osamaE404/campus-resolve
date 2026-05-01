import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import { repositories } from '@/lib/repositories';
import { NotificationFactory } from '@/lib/factories/notification.factory';
import { messagingAdapter } from '@/lib/adapters';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    requireRole(user, ['admin']);
    const { notificationId } = await request.json();

    if (notificationId) {
      const notification = await repositories.notifications.findPending();
      await messagingAdapter.sendWhatsApp('+966500000001', 'Retry: Ticket notification');
      await repositories.notifications.updateStatus(notificationId, 'sent', new Date());
      return NextResponse.json({ success: true, message: `Notification retried (stub)` });
    }

    const failed = await repositories.notifications.findFailed();
    let retried = 0;
    for (const notif of failed) {
      await repositories.notifications.updateStatus(notif.id, 'sent', new Date());
      retried++;
    }
    return NextResponse.json({ success: true, retried, message: `${retried} notifications retried (stub)` });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.includes('Access denied')) return NextResponse.json({ error: msg }, { status: 403 });
    console.error('Retry error:', error);
    return NextResponse.json({ error: 'Failed to retry notifications' }, { status: 500 });
  }
}
