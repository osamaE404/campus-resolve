import { repositories } from '@/lib/repositories';
import { getAuthUser, requireRole } from '@/lib/auth/middleware';
import type { TemplateWithCreator } from '@/lib/repositories/template.repository';
import type { NextRequest } from 'next/server';

export class TemplateService {
  async getTemplates(filters?: { category?: string }): Promise<TemplateWithCreator[]> {
    return repositories.templates.findAll(filters);
  }

  async getTemplateById(id: string): Promise<TemplateWithCreator | null> {
    return repositories.templates.findById(id);
  }

  async getTemplatesByCategory(category: string): Promise<TemplateWithCreator[]> {
    return repositories.templates.findByCategory(category);
  }

  async createTemplate(data: { title: string; description: string; category: string; defaultPriority?: number; suggestedSpecialty?: string; isSystem?: boolean }, request: NextRequest): Promise<TemplateWithCreator> {
    const user = await getAuthUser(request);
    if (!user) throw new Error('Authentication required');
    requireRole(user, ['admin']);
    return repositories.templates.create({
      ...data,
      createdById: user.id,
      isSystem: data.isSystem ?? false,
    });
  }
}

export const templateService = new TemplateService();
