import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/services/auth.service';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

    const result = await authService.login(email, password || 'demo');
    if (!result.success || !result.user || !result.token) {
      return NextResponse.json({ error: result.message }, { status: 401 });
    }

    const cookieStore = await cookies();
    cookieStore.set('auth-token', result.token, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', maxAge: 8 * 3600
    });

    return NextResponse.json({ success: true, user: result.user, token: result.token, message: result.message });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ demoUsers: authService.getDemoUsers().map(u => ({ email: u.email, name: u.name, role: u.role })) });
}
