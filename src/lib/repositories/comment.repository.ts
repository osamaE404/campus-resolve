import { getDb } from '@/lib/db';
import { ICommentRepository, CommentWithUser } from './interfaces';

export class CommentRepository implements ICommentRepository {
  async create(ticketId: string, userId: string, content: string) {
    return getDb().comment.create({
      data: { ticketId, userId, content },
      include: { user: { select: { id: true, name: true, role: true } } }
    });
  }

  async findByTicketId(ticketId: string): Promise<CommentWithUser[]> {
    return getDb().comment.findMany({
      where: { ticketId },
      include: { user: { select: { id: true, name: true, role: true } } },
      orderBy: { createdAt: 'desc' }
    }) as Promise<CommentWithUser[]>;
  }
}
