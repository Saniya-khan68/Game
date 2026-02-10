// /app/api/auth/logout/route.ts
import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json(
    { success: true, message: 'Logged out successfully' },
    { status: 200 }
  );

  // Clear the auth cookie
  response.cookies.delete('auth-token');

  return response;
}

// Also allow GET for convenience
export async function GET() {
  return POST();
}