import { ZodError } from 'zod';

// API Response types
export interface ApiSuccessResponse<T = unknown> {
  success: true;
  data: T;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;

// Error codes
export const ErrorCodes = {
  // Authentication errors (401)
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  
  // Authorization errors (403)
  FORBIDDEN: 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  
  // Not found errors (404)
  NOT_FOUND: 'NOT_FOUND',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  
  // Validation errors (400)
  BAD_REQUEST: 'BAD_REQUEST',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  
  // Conflict errors (409)
  CONFLICT: 'CONFLICT',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
  
  // Rate limit errors (429)
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  
  // Server errors (500)
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

// Custom error class
export class ApiError extends Error {
  constructor(
    public code: keyof typeof ErrorCodes,
    message: string,
    public status: number = 400,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static unauthorized(message = 'Unauthorized'): ApiError {
    return new ApiError('UNAUTHORIZED', message, 401);
  }

  static forbidden(message = 'Forbidden'): ApiError {
    return new ApiError('FORBIDDEN', message, 403);
  }

  static notFound(message = 'Resource not found'): ApiError {
    return new ApiError('NOT_FOUND', message, 404);
  }

  static badRequest(message = 'Bad request', details?: unknown): ApiError {
    return new ApiError('BAD_REQUEST', message, 400, details);
  }

  static conflict(message = 'Conflict', details?: unknown): ApiError {
    return new ApiError('CONFLICT', message, 409, details);
  }

  static rateLimitExceeded(message = 'Rate limit exceeded'): ApiError {
    return new ApiError('RATE_LIMIT_EXCEEDED', message, 429);
  }

  static internal(message = 'Internal server error'): ApiError {
    return new ApiError('INTERNAL_ERROR', message, 500);
  }
}

// Success response helper
export function successResponse<T>(
  data: T,
  message?: string,
  meta?: ApiSuccessResponse<T>['meta']
): ApiSuccessResponse<T> {
  return { success: true, data, message, meta };
}

// Error response helper
export function errorResponse(error: ApiError | Error): ApiErrorResponse {
  if (error instanceof ApiError) {
    return {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    };
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    return {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      },
    };
  }

  // Generic error
  return {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'development' ? error.message : 'An unexpected error occurred',
    },
  };
}

// Convert response to Next.js Response
export function toNextResponse(
  response: ApiResponse,
  status: number = response.success ? 200 : 400
): Response {
  return Response.json(response, { status });
}

// Handle API route errors
export function withApiHandler<T>(
  handler: () => Promise<T>
): Promise<Response> {
  return handler()
    .then((data) => {
      const response = successResponse(data as never);
      return toNextResponse(response);
    })
    .catch((error) => {
      console.error('API Error:', error);
      const response = errorResponse(error);
      const status = error instanceof ApiError ? error.status : 500;
      return toNextResponse(response, status);
    });
}
