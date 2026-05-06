import { NextRequest } from 'next/server';
import { AuditLogService } from '@/services/audit-log.service';
import { auditLogQuerySchema } from '@/lib/validations';
import { errorResponse, successResponse, toNextResponse, ApiError } from '@/lib/api-response';
import { getAuthHeaders } from '@/utils/auth-helpers';

// GET /api/audit-logs - Get audit logs
export async function GET(request: NextRequest) {
  try {
    const { tenantId } = getAuthHeaders(request);

    const { searchParams } = new URL(request.url);
    const query = Object.fromEntries(searchParams.entries());
    const validation = auditLogQuerySchema.safeParse(query);

    if (!validation.success) {
      return toNextResponse(
        errorResponse(new ApiError('VALIDATION_ERROR', 'Invalid query parameters', 400)),
        400
      );
    }

    const result = await AuditLogService.getLogs(tenantId, validation.data);

    return toNextResponse(successResponse(result.data, undefined, result.meta));
  } catch (error) {
    console.error('Get audit logs error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}
