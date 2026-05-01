import { NextRequest, NextResponse } from 'next/server';
import { endorsementService } from '@/lib/services/endorsement.service';
import { getAuthUser } from '@/lib/auth/middleware';

// POST /api/endorse — Endorse a template to create a ticket
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { templateId, classId, customNotes } = body;

    if (!templateId) {
      return NextResponse.json({ error: 'Missing required field: templateId' }, { status: 400 });
    }

    const result = await endorsementService.endorseTemplate(
      templateId,
      user.id,
      classId,
      customNotes
    );

    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to endorse template';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
