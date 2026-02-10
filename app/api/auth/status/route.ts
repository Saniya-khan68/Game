// /app/api/auth/status/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { isAuthenticated: false },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { 
        isAuthenticated: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      },
      { status: 200 }
    );

  } catch (error) {
    return NextResponse.json(
      { isAuthenticated: false, error: 'Failed to check auth status' },
      { status: 200 }
    );
  }
}