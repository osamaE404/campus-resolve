import { NextRequest, NextResponse } from 'next/server';
import { classService } from '@/lib/services/class.service';
import { getAuthUser } from '@/lib/auth/middleware';

// GET /api/classes/[id] — Get class by ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const classData = await classService.getClassById(id);
    if (!classData) return NextResponse.json({ error: 'Class not found' }, { status: 404 });
    return NextResponse.json({ class: classData });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch class';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
