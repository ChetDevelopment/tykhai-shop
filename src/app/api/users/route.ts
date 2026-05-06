import { NextRequest } from 'next/server';
import { UserService } from '@/services/user.service';
import { paginationSchema } from '@/lib/validations';
import { errorResponse, successResponse, toNextResponse, ApiError } from '@/lib/api-response';
import { getAuthHeaders } from '@/utils/auth-helpers';

// GET /api/users - List all users
export async function GET(request: NextRequest) {
  try {
    const { tenantId } = getAuthHeaders(request);

    const { searchParams } = new URL(request.url);
    const query = Object.fromEntries(searchParams.entries());
    const validation = paginationSchema.safeParse(query);

    if (!validation.success) {
      return toNextResponse(
        errorResponse(new ApiError('VALIDATION_ERROR', 'Invalid query parameters', 400)),
        400
      );
    }

    const result = await UserService.getAll(tenantId, validation.data);

    return toNextResponse(successResponse(result.data, undefined, result.meta));
  } catch (error) {
    console.error('Get users error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}

// POST /api/users - Create user
export async function POST(request: NextRequest) {
  try {
    const { tenantId, userId } = getAuthHeaders(request);

    const body = await request.json();
    const { email, password, firstName, lastName, role } = body;

    if (!email || !password) {
      return toNextResponse(
        errorResponse(new ApiError('BAD_REQUEST', 'Email and password are required', 400)),
        400
      );
    }

    const user = await UserService.create(tenantId, userId, {
      email,
      password,
      firstName,
      lastName,
      role,
    });

    return toNextResponse(
      successResponse(user, 'User created successfully'),
      201
    );
  } catch (error) {
    console.error('Create user error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}
