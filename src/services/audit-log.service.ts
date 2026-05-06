import { prisma } from '@/lib/prisma';
import type { AuditLogQueryInput } from '@/lib/validations';

export class AuditLogService {
  /**
   * Get audit logs with filtering and pagination
   */
  static async getLogs(tenantId: string, query: AuditLogQueryInput) {
    const { page, limit, action, userId, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const where: {
      tenantId: string;
      action?: string;
      userId?: string;
      createdAt?: {
        gte?: Date;
        lte?: Date;
      };
    } = {
      tenantId,
    };

    if (action) {
      where.action = action;
    }

    if (userId) {
      where.userId = userId;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      data: logs,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get recent audit logs
   */
  static async getRecent(tenantId: string, limit: number = 10) {
    return prisma.auditLog.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  /**
   * Get audit logs by entity
   */
  static async getByEntity(
    tenantId: string,
    entity: string,
    entityId: string
  ) {
    return prisma.auditLog.findMany({
      where: {
        tenantId,
        entity,
        entityId,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  /**
   * Create audit log entry
   */
  static async create(data: {
    action: string;
    entity: string;
    entityId?: string;
    oldData?: Record<string, unknown>;
    newData?: Record<string, unknown>;
    tenantId: string;
    userId?: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return prisma.auditLog.create({
      data,
    });
  }
}
