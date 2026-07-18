import { NextResponse } from 'next/server';

export interface APIResponseEnvelope<T = any> {
  success: boolean;
  data: T | null;
  error: {
    code: string;
    message: string;
    details?: any[];
  } | null;
}

/**
 * Creates a standardized 2xx API success response.
 */
export function createSuccessResponse<T>(data: T, status = 200) {
  const body: APIResponseEnvelope<T> = {
    success: true,
    data,
    error: null,
  };
  return NextResponse.json(body, { status });
}

/**
 * Creates a standardized error API response and masks raw database/system issues.
 */
export function createErrorResponse(code: string, message: string, details?: any[], status = 400) {
  const body: APIResponseEnvelope = {
    success: false,
    data: null,
    error: {
      code,
      message,
      details,
    },
  };
  return NextResponse.json(body, { status });
}
