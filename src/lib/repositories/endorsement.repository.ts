import { getDb } from '@/lib/db';

export interface EndorsementWithRelations {
  id: string;
  ticketId: string;
  templateId: string;
  endorsedById: string;
  classId: string | null;
  customNotes: string | null;
  createdAt: Date;
  endorser: { id: string; name: string; email: string };
  template: { id: string; title: string; category: string };
  class?: { id: string; courseCode: string; courseName: string; roomId: string } | null;
}

export interface IEndorsementRepository {
  create(data: { ticketId: string; templateId: string; endorsedById: string; classId?: string; customNotes?: string }): Promise<EndorsementWithRelations>;
  findByTicketId(ticketId: string): Promise<EndorsementWithRelations[]>;
  findByEndorserId(endorserId: string): Promise<EndorsementWithRelations[]>;
  findByTemplateId(templateId: string): Promise<EndorsementWithRelations[]>;
}

export class EndorsementRepository implements IEndorsementRepository {
  async create(data: { ticketId: string; templateId: string; endorsedById: string; classId?: string; customNotes?: string }): Promise<EndorsementWithRelations> {
    return getDb().ticketEndorsement.create({
      data,
      include: {
        endorser: { select: { id: true, name: true, email: true } },
        template: { select: { id: true, title: true, category: true } },
        class: { select: { id: true, courseCode: true, courseName: true, roomId: true } },
      },
    }) as Promise<EndorsementWithRelations>;
  }

  async findByTicketId(ticketId: string): Promise<EndorsementWithRelations[]> {
    return getDb().ticketEndorsement.findMany({
      where: { ticketId },
      include: {
        endorser: { select: { id: true, name: true, email: true } },
        template: { select: { id: true, title: true, category: true } },
        class: { select: { id: true, courseCode: true, courseName: true, roomId: true } },
      },
      orderBy: { createdAt: 'desc' },
    }) as Promise<EndorsementWithRelations[]>;
  }

  async findByEndorserId(endorserId: string): Promise<EndorsementWithRelations[]> {
    return getDb().ticketEndorsement.findMany({
      where: { endorsedById: endorserId },
      include: {
        endorser: { select: { id: true, name: true, email: true } },
        template: { select: { id: true, title: true, category: true } },
        class: { select: { id: true, courseCode: true, courseName: true, roomId: true } },
      },
      orderBy: { createdAt: 'desc' },
    }) as Promise<EndorsementWithRelations[]>;
  }

  async findByTemplateId(templateId: string): Promise<EndorsementWithRelations[]> {
    return getDb().ticketEndorsement.findMany({
      where: { templateId },
      include: {
        endorser: { select: { id: true, name: true, email: true } },
        template: { select: { id: true, title: true, category: true } },
        class: { select: { id: true, courseCode: true, courseName: true, roomId: true } },
      },
      orderBy: { createdAt: 'desc' },
    }) as Promise<EndorsementWithRelations[]>;
  }
}
