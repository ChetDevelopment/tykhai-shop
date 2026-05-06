import { NextRequest } from 'next/server';
import { ApiKeyService } from '@/services/api-key.service';
import { createApiKeySchema } from '@/lib/validations';
import { errorResponse, successResponse, toNextResponse, ApiError } from '@/lib/api-response';
import { getAuthHeaders } from '@/utils/auth-helpers';

// GET /api/api-keys - List all API keys
export async function GET(request: NextRequest) {
  try {
    const { tenantId } = getAuthHeaders(request);

    const apiKeys = await ApiKeyService.getAll(tenantId);

    return toNextResponse(successResponse(apiKeys));
  } catch (error) {
    console.error('Get API keys error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}

// POST /api/api-keys - Create API key
export async function POST(request: NextRequest) {
  try {
    const { tenantId, userId } = getAuthHeaders(request);

    const body = await request.json();
    const validation = createApiKeySchema.safeParse(body);

    if (!validation.success) {
      return toNextResponse(
        errorResponse(new ApiError('VALIDATION_ERROR', 'Invalid input', 400, validation.error.errors)),
        400
      );
    }

    const apiKey = await ApiKeyService.create(tenantId, userId, validation.data);

    return toNextResponse(
      successResponse(apiKey, 'API key created successfully'),
      201
    );
  } catch (error) {
    console.error('Create API key error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}
