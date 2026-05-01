import { NextRequest, NextResponse } from 'next/server';
import { classService } from '@/lib/services/class.service';
import { getAuthUser } from '@/lib/auth/middleware';

// GET /api/classes — List all classes (with optional filters)
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const instructorId = searchParams.get('instructorId') || undefined;
    const roomId = searchParams.get('roomId') || undefined;

    const classes = await classService.getClasses({ instructorId, roomId });
    return NextResponse.json({ classes, count: classes.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch classes';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/classes — Create a new class (admin only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { courseCode, courseName, building, roomId, schedule, semester, studentCount, instructorId } = body;

    if (!courseCode || !courseName || !building || !roomId || !schedule || !instructorId) {
      return NextResponse.json({ error: 'Missing required fields: courseCode, courseName, building, roomId, schedule, instructorId' }, { status: 400 });
    }

    const newClass = await classService.createClass(
      { courseCode, courseName, building, roomId, schedule, semester, studentCount, instructorId },
      request
    );
    return NextResponse.json({ success: true, class: newClass }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create class';
    const status = message.includes('Forbidden') ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
