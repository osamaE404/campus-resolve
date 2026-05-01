import { getDb } from '@/lib/db';
import { INotificationRepository, CreateNotificationData } from './interfaces';

export class NotificationRepository implements INotificationRepository {
  async create(data: CreateNotificationData) {
    return getDb().notification.create({ data });
  }

  async findPending() {
    return getDb().notification.findMany({ where: { status: 'pending' } });
  }

  async findFailed() {
    return getDb().notification.findMany({ where: { status: 'failed' } });
  }

  async updateStatus(id: string, status: string, sentAt?: Date) {
    return getDb().notification.update({
      where: { id },
      data: { status, sentAt: sentAt || null }
    });
  }

  async findByTicketId(ticketId: string) {
    return getDb().notification.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findByRecipientId(recipientId: string) {
    return getDb().notification.findMany({
      where: { recipientId },
      orderBy: { createdAt: 'desc' },
      take: 100
    });
  }
}
