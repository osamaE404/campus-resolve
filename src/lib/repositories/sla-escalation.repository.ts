import { getDb } from '@/lib/db';
import { ISlaEscalationRepository } from './interfaces';

export class SlaEscalationRepository implements ISlaEscalationRepository {
  async create(data: { ticketId: string; escalatedFromId?: string; escalatedToId?: string; reason: string }) {
    return getDb().slaEscalation.create({ data });
  }

  async findByTicketId(ticketId: string) {
    return getDb().slaEscalation.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'desc' }
    });
  }
}
