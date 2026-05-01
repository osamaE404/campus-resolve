import { NextRequest, NextResponse } from 'next/server';
import { classService } from '@/lib/services/class.service';
import { getAuthUser } from '@/lib/auth/middleware';

// GET /api/classes/instructor/[instructorId] — Get classes for an instructor
export async function GET(request: NextRequest, { params }: { params: Promise<{ instructorId: string }> }) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { instructorId } = await params;
    const classes = await classService.getInstructorClasses(instructorId);
    return NextResponse.json({ classes, count: classes.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch instructor classes';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
