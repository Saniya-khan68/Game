// /lib/auth.ts
import { cookies } from 'next/headers';
import { verifyToken, UserPayload } from './jwt';

// Session cookie name
const SESSION_COOKIE_NAME = 'auth-token';

// Get current user from session
export async function getCurrentUser(): Promise<UserPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  
  if (!token) return null;
  
  return await verifyToken(token);
}

// Set session cookie
export async function  setSessionToken(token: string, rememberMe: boolean = false) {
  const cookieStore = await cookies();
  
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7, // 30 days or 7 days
  });
}

// Clear session (logout)
export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

// Validate user credentials (demo - replace with database check)
export async function validateCredentials(
  email: string, 
  password: string
): Promise<UserPayload | null> {
  // Demo validation - Replace with database/API call
  const demoUsers = [
    {
      id: '1',
      email: process.env.ADMIN_EMAIL || 'admin@example.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      name: 'Admin User',
      role: 'admin'
    },
    {
      id: '2',
      email: 'user@example.com',
      password: 'user123',
      name: 'Regular User',
      role: 'user'
    }
  ];

  const user = demoUsers.find(u => 
    u.email === email && u.password === password
  );

  if (!user) return null;

  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}