import { getDb } from '@/lib/db';
import { IUserRepository } from './interfaces';

export class UserRepository implements IUserRepository {
  async findById(id: string) {
    return getDb().user.findUnique({ where: { id } });
  }

  async findByEmail(email: string) {
    return getDb().user.findUnique({ where: { email } });
  }

  async findAll(filters: { role?: string }) {
    const where: any = {};
    if (filters.role) where.role = filters.role;
    return getDb().user.findMany({
      where,
      select: {
        id: true, name: true, email: true, role: true,
        specialty: true, phone: true, createdAt: true, updatedAt: true,
        _count: { select: { assignedTickets: true } }
      }
    });
  }

  async create(data: { id: string; email: string; name: string; role: string; specialty?: string; phone?: string }) {
    return getDb().user.create({ data });
  }

  async upsert(data: { id: string; email: string; name: string; role: string; specialty?: string; phone?: string }) {
    return getDb().user.upsert({
      where: { email: data.email },
      update: {},
      create: data
    });
  }
}
