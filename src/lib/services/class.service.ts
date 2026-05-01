import { repositories } from '@/lib/repositories';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import type { ClassWithInstructor } from '@/lib/repositories/class.repository';
import type { NextRequest } from 'next/server';

export class ClassService {
  async getClasses(filters?: { instructorId?: string; roomId?: string }): Promise<ClassWithInstructor[]> {
    return repositories.classes.findAll(filters);
  }

  async getClassById(id: string): Promise<ClassWithInstructor | null> {
    return repositories.classes.findById(id);
  }

  async getInstructorClasses(instructorId: string): Promise<ClassWithInstructor[]> {
    return repositories.classes.findByInstructorId(instructorId);
  }

  async createClass(data: { courseCode: string; courseName: string; building: string; roomId: string; schedule: string; semester?: string; studentCount?: number; instructorId: string }, request: NextRequest): Promise<ClassWithInstructor> {
    const user = await getAuthUser(request);
    requireRole(user, ['admin']);
    return repositories.classes.create(data);
  }

  async updateClass(id: string, data: Partial<{ courseCode: string; courseName: string; building: string; roomId: string; schedule: string; semester: string; studentCount: number; instructorId: string }>, request: NextRequest): Promise<ClassWithInstructor> {
    const user = await getAuthUser(request);
    requireRole(user, ['admin']);
    return repositories.classes.update(id, data);
  }
}

export const classService = new ClassService();
