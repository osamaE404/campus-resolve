import { NextRequest, NextResponse } from 'next/server';
import { templateService } from '@/lib/services/template.service';
import { getAuthUser } from '@/lib/auth/middleware';

// GET /api/templates — List all templates (with optional category filter)
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;

    const templates = await templateService.getTemplates(category ? { category } : undefined);
    return NextResponse.json({ templates, count: templates.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch templates';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/templates — Create a template (admin only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, category, defaultPriority, suggestedSpecialty, isSystem } = body;

    if (!title || !description || !category) {
      return NextResponse.json({ error: 'Missing required fields: title, description, category' }, { status: 400 });
    }

    const template = await templateService.createTemplate(
      { title, description, category, defaultPriority, suggestedSpecialty, isSystem },
      request
    );
    return NextResponse.json({ success: true, template }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create template';
    const status = message.includes('Forbidden') ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
