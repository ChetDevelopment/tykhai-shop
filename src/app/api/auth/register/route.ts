import { NextRequest } from 'next/server';
import { AuthService } from '@/services/auth.service';
import { registerSchema } from '@/lib/validations';
import { errorResponse, successResponse, toNextResponse, ApiError } from '@/lib/api-response';
import { authLimiter, checkRateLimit } from '@/lib/rate-limit';
import { getClientIP } from '@/lib/utils';

export async function POST(request: NextRequest) {
  const ip = getClientIP(request.headers);

  // Rate limiting
  const rateLimit = await checkRateLimit(authLimiter, `register:${ip}`);
  if (!rateLimit.success) {
    return toNextResponse(
      errorResponse(ApiError.rateLimitExceeded()),
      429
    );
  }

  try {
    const body = await request.json();
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return toNextResponse(
        errorResponse(new ApiError('VALIDATION_ERROR', 'Invalid input', 400, validation.error.errors)),
        400
      );
    }

    const result = await AuthService.register(validation.data);

    return toNextResponse(
      successResponse(result, 'Registration successful')
    );
  } catch (error) {
    console.error('Registration error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}
