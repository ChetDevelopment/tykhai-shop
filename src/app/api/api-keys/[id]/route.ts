import { NextRequest } from 'next/server';
import { ApiKeyService } from '@/services/api-key.service';
import { errorResponse, successResponse, toNextResponse, ApiError } from '@/lib/api-response';
import { getAuthHeaders } from '@/utils/auth-helpers';

interface RouteParams {
  params: { id: string };
}

// DELETE /api/api-keys/[id] - Revoke API key
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { tenantId, userId } = getAuthHeaders(request);
    const { id } = params;

    await ApiKeyService.revoke(tenantId, userId, id);

    return toNextResponse(
      successResponse({ success: true }, 'API key revoked successfully')
    );
  } catch (error) {
    console.error('Revoke API key error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}
