import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/api-response';
import { generateSecureToken } from '@/lib/utils';
import type { CreateApiKeyInput } from '@/lib/validations';

export class ApiKeyService {
  /**
   * Create new API key
   */
  static async create(tenantId: string, userId: string, data: CreateApiKeyInput) {
    const key = `sk_${generateSecureToken()}`;
    const prefix = key.slice(0, 8);

    const expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;

    const apiKey = await prisma.apiKey.create({
      data: {
        name: data.name,
        key,
        prefix,
        permissions: data.permissions,
        expiresAt,
        tenantId,
        createdById: userId,
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'API_KEY_CREATED',
        entity: 'ApiKey',
        entityId: apiKey.id,
        tenantId,
        userId,
        newData: { name: apiKey.name, prefix: apiKey.prefix },
      },
    });

    // Return full key only once
    return {
      id: apiKey.id,
      name: apiKey.name,
      key, // Only returned once
      prefix,
      permissions: apiKey.permissions,
      expiresAt: apiKey.expiresAt,
      createdAt: apiKey.createdAt,
    };
  }

  /**
   * Get all API keys for tenant (without full key)
   */
  static async getAll(tenantId: string) {
    return prisma.apiKey.findMany({
      where: { tenantId },
      select: {
        id: true,
        name: true,
        prefix: true,
        permissions: true,
        lastUsedAt: true,
        expiresAt: true,
        createdAt: true,
        revokedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get API key by ID
   */
  static async getById(tenantId: string, id: string) {
    const apiKey = await prisma.apiKey.findFirst({
      where: { id, tenantId },
      select: {
        id: true,
        name: true,
        prefix: true,
        permissions: true,
        lastUsedAt: true,
        expiresAt: true,
        createdAt: true,
        revokedAt: true,
      },
    });

    if (!apiKey) {
      throw ApiError.notFound('API key not found');
    }

    return apiKey;
  }

  /**
   * Validate API key
   */
  static async validate(key: string) {
    const apiKey = await prisma.apiKey.findUnique({
      where: { key },
      include: {
        tenant: true,
      },
    });

    if (!apiKey) {
      return { valid: false, error: 'Invalid API key' };
    }

    if (apiKey.revokedAt) {
      return { valid: false, error: 'API key has been revoked' };
    }

    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      return { valid: false, error: 'API key has expired' };
    }

    if (apiKey.tenant.status !== 'ACTIVE') {
      return { valid: false, error: 'Organization is not active' };
    }

    // Update last used
    await prisma.apiKey.update({
      where: { id: apiKey.id },
      data: { lastUsedAt: new Date() },
    });

    return {
      valid: true,
      tenantId: apiKey.tenantId,
      permissions: apiKey.permissions as string[],
    };
  }

  /**
   * Revoke API key
   */
  static async revoke(tenantId: string, userId: string, id: string) {
    const apiKey = await prisma.apiKey.findFirst({
      where: { id, tenantId },
    });

    if (!apiKey) {
      throw ApiError.notFound('API key not found');
    }

    await prisma.apiKey.update({
      where: { id },
      data: { revokedAt: new Date() },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'API_KEY_REVOKED',
        entity: 'ApiKey',
        entityId: id,
        tenantId,
        userId,
        oldData: { name: apiKey.name },
      },
    });

    return { success: true };
  }

  /**
   * Delete API key
   */
  static async delete(tenantId: string, userId: string, id: string) {
    const apiKey = await prisma.apiKey.findFirst({
      where: { id, tenantId },
    });

    if (!apiKey) {
      throw ApiError.notFound('API key not found');
    }

    await prisma.apiKey.delete({
      where: { id },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'API_KEY_DELETED',
        entity: 'ApiKey',
        entityId: id,
        tenantId,
        userId,
      },
    });

    return { success: true };
  }
}
