import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkRateLimit, authLimiter, apiLimiter, resetLimiter } from '@/lib/rate-limit';
import { getClientIP } from '@/lib/utils';

export async function rateLimitMiddleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = getClientIP(request.headers);

  // Different limiters for different routes
  let limiter = apiLimiter;
  let identifier = `api:${ip}`;

  if (pathname.includes('/auth/')) {
    limiter = authLimiter;
    identifier = `auth:${ip}`;
  } else if (pathname.includes('/reset')) {
    limiter = resetLimiter;
    identifier = `reset:${ip}`;
  }

  const result = await checkRateLimit(limiter, identifier);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests. Please try again later.',
        },
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': '100',
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': result.reset.toString(),
          'Retry-After': Math.ceil((result.reset - Date.now()) / 1000).toString(),
        },
      }
    );
  }

  const response = NextResponse.next();
  response.headers.set('X-RateLimit-Limit', '100');
  response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
  response.headers.set('X-RateLimit-Reset', result.reset.toString());

  return response;
}
