import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Stub: Would handle Microsoft Entra ID SSO callback
  return NextResponse.json({
    message: 'Entra ID SSO callback confirmed (stub). In production, this would handle the OAuth redirect.',
    note: 'Use POST /api/auth/login with demo credentials instead.'
  });
}
