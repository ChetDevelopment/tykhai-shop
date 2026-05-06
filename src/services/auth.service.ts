import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/api-response';
import type { RegisterInput, ChangePasswordInput } from '@/lib/validations';
import { generateSecureToken } from '@/lib/utils';

export class AuthService {
  /**
   * Register a new user with tenant
   */
  static async register(data: RegisterInput) {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw ApiError.conflict('Email already registered');
    }

    // Check if tenant slug exists
    const existingTenant = await prisma.tenant.findUnique({
      where: { slug: data.slug },
    });

    if (existingTenant) {
      throw ApiError.conflict('Organization slug already taken');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Create tenant and user in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create tenant
      const tenant = await tx.tenant.create({
        data: {
          name: data.tenantName,
          slug: data.slug,
          status: 'ACTIVE',
          plan: 'FREE',
        },
      });

      // Create user
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          role: 'ADMIN',
          status: 'ACTIVE',
          emailVerified: new Date(),
          tenantId: tenant.id,
        },
      });

      // Create initial subscription
      await tx.subscription.create({
        data: {
          tenantId: tenant.id,
          status: 'ACTIVE',
          plan: 'FREE',
        },
      });

      // Log audit
      await tx.auditLog.create({
        data: {
          action: 'USER_REGISTERED',
          entity: 'User',
          entityId: user.id,
          tenantId: tenant.id,
          userId: user.id,
          newData: { email: user.email },
        },
      });

      return { user, tenant };
    });

    return {
      user: {
        id: result.user.id,
        email: result.user.email,
        name: `${result.user.firstName || ''} ${result.user.lastName || ''}`.trim(),
        role: result.user.role,
      },
      tenant: {
        id: result.tenant.id,
        name: result.tenant.name,
        slug: result.tenant.slug,
      },
    };
  }

  /**
   * Change user password
   */
  static async changePassword(userId: string, data: ChangePasswordInput) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.passwordHash) {
      throw ApiError.unauthorized('User not found');
    }

    // Verify current password
    const isValid = await bcrypt.compare(data.currentPassword, user.passwordHash);
    if (!isValid) {
      throw ApiError.unauthorized('Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(data.newPassword, 12);

    // Update password and revoke all refresh tokens
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      }),
      prisma.refreshToken.updateMany({
        where: { userId },
        data: { revoked: true, revokedAt: new Date() },
      }),
    ]);

    return { success: true };
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenant: true,
      },
    });

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      role: user.role,
      status: user.status,
      tenant: {
        id: user.tenant.id,
        name: user.tenant.name,
        slug: user.tenant.slug,
        plan: user.tenant.plan,
      },
    };
  }

  /**
   * Update user profile
   */
  static async updateProfile(
    userId: string,
    data: { firstName?: string; lastName?: string; avatar?: string }
  ) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
    };
  }

  /**
   * Revoke all sessions for a user
   */
  static async revokeAllSessions(userId: string) {
    await prisma.refreshToken.updateMany({
      where: { userId },
      data: { revoked: true, revokedAt: new Date() },
    });

    return { success: true };
  }
}
