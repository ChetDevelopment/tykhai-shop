import type { NextRequest } from 'next/server';
import { ApiError } from '@/lib/api-response';

export interface AuthHeaders {
  userId: string;
  userRole: string;
  tenantId: string;
  tenantSlug: string;
}

/**
 * Extract authentication headers from request
 * These are set by the middleware after JWT validation
 */
export function getAuthHeaders(request: NextRequest): AuthHeaders {
  const userId = request.headers.get('x-user-id');
  const userRole = request.headers.get('x-user-role');
  const tenantId = request.headers.get('x-tenant-id');
  const tenantSlug = request.headers.get('x-tenant-slug');

  if (!userId || !tenantId) {
    throw ApiError.unauthorized('Authentication required');
  }

  return {
    userId,
    userRole: userRole || 'USER',
    tenantId,
    tenantSlug: tenantSlug || '',
  };
}

/**
 * Check if user has required role
 */
export function requireRole(userRole: string, requiredRoles: string[]): void {
  if (!requiredRoles.includes(userRole)) {
    throw ApiError.forbidden('Insufficient permissions');
  }
}

/**
 * Check if user is admin
 */
export function requireAdmin(userRole: string): void {
  requireRole(userRole, ['ADMIN']);
}

/**
 * Check if user is admin or manager
 */
export function requireAdminOrManager(userRole: string): void {
  requireRole(userRole, ['ADMIN', 'MANAGER']);
}
