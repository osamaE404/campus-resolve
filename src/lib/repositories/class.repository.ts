import { getDb } from '@/lib/db';

export interface ClassWithInstructor {
  id: string;
  courseCode: string;
  courseName: string;
  building: string;
  roomId: string;
  schedule: string;
  semester: string;
  studentCount: number;
  instructorId: string;
  createdAt: Date;
  updatedAt: Date;
  instructor: { id: string; name: string; email: string };
}

export interface IClassRepository {
  findAll(filters?: { instructorId?: string; roomId?: string }): Promise<ClassWithInstructor[]>;
  findById(id: string): Promise<ClassWithInstructor | null>;
  findByInstructorId(instructorId: string): Promise<ClassWithInstructor[]>;
  findByRoomId(roomId: string): Promise<ClassWithInstructor[]>;
  create(data: { courseCode: string; courseName: string; building: string; roomId: string; schedule: string; semester?: string; studentCount?: number; instructorId: string }): Promise<ClassWithInstructor>;
  update(id: string, data: Partial<{ courseCode: string; courseName: string; building: string; roomId: string; schedule: string; semester: string; studentCount: number; instructorId: string }>): Promise<ClassWithInstructor>;
  delete(id: string): Promise<void>;
}

export class ClassRepository implements IClassRepository {
  // Use bracket notation for 'class' model to avoid reserved-word issues
  private get classModel() {
    return getDb()['class'];
  }

  async findAll(filters?: { instructorId?: string; roomId?: string }): Promise<ClassWithInstructor[]> {
    const where: Record<string, unknown> = {};
    if (filters?.instructorId) where.instructorId = filters.instructorId;
    if (filters?.roomId) where.roomId = filters.roomId;

    return this.classModel.findMany({
      where,
      include: { instructor: { select: { id: true, name: true, email: true } } },
      orderBy: { courseCode: 'asc' },
    }) as Promise<ClassWithInstructor[]>;
  }

  async findById(id: string): Promise<ClassWithInstructor | null> {
    return this.classModel.findUnique({
      where: { id },
      include: { instructor: { select: { id: true, name: true, email: true } } },
    }) as Promise<ClassWithInstructor | null>;
  }

  async findByInstructorId(instructorId: string): Promise<ClassWithInstructor[]> {
    return this.classModel.findMany({
      where: { instructorId },
      include: { instructor: { select: { id: true, name: true, email: true } } },
      orderBy: { courseCode: 'asc' },
    }) as Promise<ClassWithInstructor[]>;
  }

  async findByRoomId(roomId: string): Promise<ClassWithInstructor[]> {
    return this.classModel.findMany({
      where: { roomId },
      include: { instructor: { select: { id: true, name: true, email: true } } },
      orderBy: { schedule: 'asc' },
    }) as Promise<ClassWithInstructor[]>;
  }

  async create(data: { courseCode: string; courseName: string; building: string; roomId: string; schedule: string; semester?: string; studentCount?: number; instructorId: string }): Promise<ClassWithInstructor> {
    return this.classModel.create({
      data,
      include: { instructor: { select: { id: true, name: true, email: true } } },
    }) as Promise<ClassWithInstructor>;
  }

  async update(id: string, data: Partial<{ courseCode: string; courseName: string; building: string; roomId: string; schedule: string; semester: string; studentCount: number; instructorId: string }>): Promise<ClassWithInstructor> {
    return this.classModel.update({
      where: { id },
      data,
      include: { instructor: { select: { id: true, name: true, email: true } } },
    }) as Promise<ClassWithInstructor>;
  }

  async delete(id: string): Promise<void> {
    await this.classModel.delete({ where: { id } });
  }
}
