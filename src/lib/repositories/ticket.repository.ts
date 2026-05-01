import { getDb } from '@/lib/db';
import { ITicketRepository, TicketFilters, TicketWithRelations, CreateTicketData, UpdateTicketData } from './interfaces';

export class TicketRepository implements ITicketRepository {
  async findAll(filters: TicketFilters): Promise<any[]> {
    const where: any = {};
    if (filters.reporterId) where.reporterId = filters.reporterId;
    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.roomId) where.roomId = filters.roomId;
    if (filters.ticketType) where.ticketType = filters.ticketType;
    if (filters.classId) where.classId = filters.classId;
    if (filters.templateId) where.templateId = filters.templateId;
    if (filters.isRepeat !== undefined) where.isRepeat = filters.isRepeat;

    return getDb().ticket.findMany({
      where,
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        assignedContractor: { select: { id: true, name: true, specialty: true } },
        class: { select: { id: true, courseCode: true, courseName: true, roomId: true } },
        template: { select: { id: true, title: true, category: true } },
        _count: { select: { comments: true, notifications: true } }
      },
      orderBy: [{ priority: 'asc' }, { createdAt: 'desc' }]
    });
  }

  async findById(id: string) {
    return getDb().ticket.findUnique({ where: { id } });
  }

  async findByIdWithRelations(id: string): Promise<TicketWithRelations | null> {
    return getDb().ticket.findUnique({
      where: { id },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        assignedContractor: { select: { id: true, name: true, specialty: true, phone: true } },
        class: { select: { id: true, courseCode: true, courseName: true, roomId: true } },
        template: { select: { id: true, title: true, category: true } },
        notifications: { orderBy: { createdAt: 'desc' } },
        escalations: { orderBy: { createdAt: 'desc' } },
        comments: {
          include: { user: { select: { id: true, name: true, role: true } } },
          orderBy: { createdAt: 'desc' }
        },
        endorsements: {
          include: {
            template: { select: { id: true, title: true, category: true } },
            endorser: { select: { id: true, name: true, email: true } },
            class: { select: { id: true, courseCode: true, courseName: true, roomId: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    }) as Promise<TicketWithRelations | null>;
  }

  async create(data: CreateTicketData) {
    const createData: any = {
      reporterId: data.reporterId,
      roomId: data.roomId,
      description: data.description,
      priority: data.priority,
      slaDeadline: data.slaDeadline,
    };
    if (data.imageUrl) createData.imageUrl = data.imageUrl;
    if (data.ticketType) createData.ticketType = data.ticketType;
    if (data.classId) createData.classId = data.classId;
    if (data.templateId) createData.templateId = data.templateId;
    if (data.isRepeat !== undefined) createData.isRepeat = data.isRepeat;

    return getDb().ticket.create({
      data: createData,
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        class: { select: { id: true, courseCode: true, courseName: true, roomId: true } },
        template: { select: { id: true, title: true, category: true } }
      }
    });
  }

  async update(id: string, data: UpdateTicketData) {
    const updateData: any = { ...data, updatedAt: new Date() };
    return getDb().ticket.update({
      where: { id },
      data: updateData,
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        assignedContractor: { select: { id: true, name: true, specialty: true } },
        class: { select: { id: true, courseCode: true, courseName: true, roomId: true } },
        template: { select: { id: true, title: true, category: true } }
      }
    });
  }

  async count(filters: Partial<TicketFilters>): Promise<number> {
    const where: any = {};
    if (filters.reporterId) where.reporterId = filters.reporterId;
    if (filters.status) {
      if (Array.isArray(filters.status)) {
        where.status = { in: filters.status };
      } else {
        where.status = filters.status;
      }
    }
    if (filters.priority) where.priority = filters.priority;
    if (filters.roomId) where.roomId = filters.roomId;
    if (filters.ticketType) where.ticketType = filters.ticketType;
    if (filters.classId) where.classId = filters.classId;
    if (filters.isRepeat !== undefined) where.isRepeat = filters.isRepeat;
    return getDb().ticket.count({ where });
  }

  async groupByRoom(): Promise<{ roomId: string; count: number }[]> {
    const result = await getDb().ticket.groupBy({
      by: ['roomId'],
      where: { status: { not: 'resolved' } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10
    });
    return result.map(r => ({ roomId: r.roomId, count: r._count.id }));
  }

  async findOverdueSla(): Promise<any[]> {
    return getDb().ticket.findMany({
      where: {
        priority: 1,
        status: { in: ['open', 'escalated'] },
        slaDeadline: { lt: new Date() },
        acknowledgedAt: null
      }
    });
  }
}
