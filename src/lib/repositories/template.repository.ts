import { getDb } from '@/lib/db';

export interface TemplateWithCreator {
  id: string;
  title: string;
  description: string;
  category: string;
  defaultPriority: number;
  suggestedSpecialty: string | null;
  isSystem: boolean;
  usageCount: number;
  createdById: string | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: { id: string; name: string; email: string } | null;
}

export interface ITemplateRepository {
  findAll(filters?: { category?: string }): Promise<TemplateWithCreator[]>;
  findById(id: string): Promise<TemplateWithCreator | null>;
  findByCategory(category: string): Promise<TemplateWithCreator[]>;
  create(data: { title: string; description: string; category: string; defaultPriority?: number; suggestedSpecialty?: string; isSystem?: boolean; createdById?: string }): Promise<TemplateWithCreator>;
  incrementUsageCount(id: string): Promise<void>;
  delete(id: string): Promise<void>;
}

export class TemplateRepository implements ITemplateRepository {
  async findAll(filters?: { category?: string }): Promise<TemplateWithCreator[]> {
    const where: Record<string, unknown> = {};
    if (filters?.category) where.category = filters.category;
    return getDb().ticketTemplate.findMany({
      where,
      include: { createdBy: { select: { id: true, name: true, email: true } } },
      orderBy: [{ isSystem: 'desc' }, { usageCount: 'desc' }, { title: 'asc' }],
    }) as Promise<TemplateWithCreator[]>;
  }

  async findById(id: string): Promise<TemplateWithCreator | null> {
    return getDb().ticketTemplate.findUnique({
      where: { id },
      include: { createdBy: { select: { id: true, name: true, email: true } } },
    }) as Promise<TemplateWithCreator | null>;
  }

  async findByCategory(category: string): Promise<TemplateWithCreator[]> {
    return this.findAll({ category });
  }

  async create(data: { title: string; description: string; category: string; defaultPriority?: number; suggestedSpecialty?: string; isSystem?: boolean; createdById?: string }): Promise<TemplateWithCreator> {
    return getDb().ticketTemplate.create({
      data,
      include: { createdBy: { select: { id: true, name: true, email: true } } },
    }) as Promise<TemplateWithCreator>;
  }

  async incrementUsageCount(id: string): Promise<void> {
    await getDb().ticketTemplate.update({
      where: { id },
      data: { usageCount: { increment: 1 } },
    });
  }

  async delete(id: string): Promise<void> {
    await getDb().ticketTemplate.delete({ where: { id } });
  }
}
