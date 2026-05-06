import { NextRequest } from 'next/server';
import { AuthService } from '@/services/auth.service';
import { updateProfileSchema } from '@/lib/validations';
import { errorResponse, successResponse, toNextResponse, ApiError } from '@/lib/api-response';
import { getAuthHeaders } from '@/utils/auth-helpers';

// GET /api/users/me - Get current user profile
export async function GET(request: NextRequest) {
  try {
    const { userId } = getAuthHeaders(request);

    const user = await AuthService.getUserById(userId);

    return toNextResponse(successResponse(user));
  } catch (error) {
    console.error('Get profile error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}

// PUT /api/users/me - Update current user profile
export async function PUT(request: NextRequest) {
  try {
    const { userId } = getAuthHeaders(request);

    const body = await request.json();
    const validation = updateProfileSchema.safeParse(body);

    if (!validation.success) {
      return toNextResponse(
        errorResponse(new ApiError('VALIDATION_ERROR', 'Invalid input', 400, validation.error.errors)),
        400
      );
    }

    const user = await AuthService.updateProfile(userId, validation.data);

    return toNextResponse(
      successResponse(user, 'Profile updated successfully')
    );
  } catch (error) {
    console.error('Update profile error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}
