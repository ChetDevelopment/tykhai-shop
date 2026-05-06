import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/api-response';
import bcrypt from 'bcryptjs';
import type { PaginationInput } from '@/lib/validations';

export class UserService {
  /**
   * Get all users in tenant
   */
  static async getAll(tenantId: string, pagination: PaginationInput) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: {
          tenantId,
          deletedAt: null,
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          avatar: true,
          role: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
        },
      }),
      prisma.user.count({
        where: {
          tenantId,
          deletedAt: null,
        },
      }),
    ]);

    return {
      data: users,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get user by ID within tenant
   */
  static async getById(tenantId: string, id: string) {
    const user = await prisma.user.findFirst({
      where: {
        id,
        tenantId,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        role: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    return user;
  }

  /**
   * Create new user in tenant
   */
  static async create(
    tenantId: string,
    userId: string,
    data: {
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
      role?: 'ADMIN' | 'MANAGER' | 'USER';
    }
  ) {
    // Check if email exists in tenant
    const existingUser = await prisma.user.findFirst({
      where: {
        email: data.email.toLowerCase(),
        tenantId,
        deletedAt: null,
      },
    });

    if (existingUser) {
      throw ApiError.conflict('Email already exists in organization');
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role || 'USER',
        status: 'ACTIVE',
        emailVerified: new Date(),
        tenantId,
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'USER_CREATED',
        entity: 'User',
        entityId: user.id,
        tenantId,
        userId,
        newData: { email: user.email, role: user.role },
      },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };
  }

  /**
   * Update user
   */
  static async update(
    tenantId: string,
    userId: string,
    targetUserId: string,
    data: {
      firstName?: string;
      lastName?: string;
      role?: 'ADMIN' | 'MANAGER' | 'USER';
      status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
    }
  ) {
    const user = await prisma.user.findFirst({
      where: { id: targetUserId, tenantId, deletedAt: null },
    });

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const updated = await prisma.user.update({
      where: { id: targetUserId },
      data,
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'USER_UPDATED',
        entity: 'User',
        entityId: targetUserId,
        tenantId,
        userId,
        oldData: { role: user.role, status: user.status },
        newData: { role: updated.role, status: updated.status },
      },
    });

    return {
      id: updated.id,
      email: updated.email,
      firstName: updated.firstName,
      lastName: updated.lastName,
      role: updated.role,
      status: updated.status,
    };
  }

  /**
   * Delete user (soft delete)
   */
  static async delete(tenantId: string, userId: string, targetUserId: string) {
    // Prevent self-deletion
    if (userId === targetUserId) {
      throw ApiError.badRequest('Cannot delete your own account');
    }

    const user = await prisma.user.findFirst({
      where: { id: targetUserId, tenantId, deletedAt: null },
    });

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    await prisma.user.update({
      where: { id: targetUserId },
      data: { deletedAt: new Date() },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'USER_DELETED',
        entity: 'User',
        entityId: targetUserId,
        tenantId,
        userId,
        oldData: { email: user.email },
      },
    });

    return { success: true };
  }

  /**
   * Reset user password
   */
  static async resetPassword(
    tenantId: string,
    userId: string,
    targetUserId: string,
    newPassword: string
  ) {
    const user = await prisma.user.findFirst({
      where: { id: targetUserId, tenantId, deletedAt: null },
    });

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: targetUserId },
      data: { passwordHash },
    });

    // Revoke all sessions
    await prisma.refreshToken.updateMany({
      where: { userId: targetUserId },
      data: { revoked: true, revokedAt: new Date() },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'PASSWORD_RESET',
        entity: 'User',
        entityId: targetUserId,
        tenantId,
        userId,
      },
    });

    return { success: true };
  }
}
