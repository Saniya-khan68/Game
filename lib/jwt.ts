// /lib/jwt.ts
import { SignJWT, jwtVerify, type JWTPayload } from 'jose';

// Get JWT secret from environment variable
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'fallback-secret-min-32-chars-for-dev-only'
);

// User interface
export interface UserPayload extends JWTPayload {
  id: string;
  email: string;
  name?: string;
  role?: string;
}

// Create JWT token
export async function createToken(payload: UserPayload): Promise<string> {
  const token = await new SignJWT(payload as JWTPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
  
  return token;
}

// Verify JWT token
export async function verifyToken(token: string): Promise<UserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    
    // Type assertion with proper checking
    if (
      payload && 
      typeof payload === 'object' && 
      'id' in payload && 
      'email' in payload
    ) {
      return payload as UserPayload;
    }
    
    console.error('Invalid token payload structure');
    return null;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}