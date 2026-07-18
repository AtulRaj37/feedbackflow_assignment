import { NextRequest } from 'next/server';
import { verifyToken, AdminSessionPayload } from './auth';

/**
 * Checks cookie request parameters to verify the administrator session.
 * 
 * @param request Standard Next.js server request
 * @returns AdminSessionPayload or null if session is invalid or missing
 */
export async function authenticateAdmin(request: NextRequest): Promise<AdminSessionPayload | null> {
  const token = request.cookies.get('feedbackflow_session')?.value;
  if (!token) {
    return null;
  }
  return verifyToken(token);
}
