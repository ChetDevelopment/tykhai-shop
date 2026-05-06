import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/api-response';
import type { CreateProductInput, UpdateProductInput, PaginationInput } from '@/lib/validations';

export class ProductService {
  /**
   * Create a new product
   */
  static async create(tenantId: string, userId: string, data: CreateProductInput) {
    const product = await prisma.product.create({
      data: {
        ...data,
        tenantId,
        createdById: userId,
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'PRODUCT_CREATED',
        entity: 'Product',
        entityId: product.id,
        tenantId,
        userId,
        newData: { name: product.name, price: product.price },
      },
    });

    return product;
  }

  /**
   * Get product by ID
   */
  static async getById(tenantId: string, id: string) {
    const product = await prisma.product.findFirst({
      where: {
        id,
        tenantId,
        deletedAt: null,
      },
    });

    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    return product;
  }

  /**
   * Get all products for tenant with pagination
   */
  static async getAll(tenantId: string, pagination: PaginationInput) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: {
          tenantId,
          deletedAt: null,
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      prisma.product.count({
        where: {
          tenantId,
          deletedAt: null,
        },
      }),
    ]);

    return {
      data: products,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update product
   */
  static async update(tenantId: string, userId: string, id: string, data: UpdateProductInput) {
    const product = await prisma.product.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    const updated = await prisma.product.update({
      where: { id },
      data,
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'PRODUCT_UPDATED',
        entity: 'Product',
        entityId: id,
        tenantId,
        userId,
        oldData: { name: product.name, price: product.price },
        newData: { name: updated.name, price: updated.price },
      },
    });

    return updated;
  }

  /**
   * Soft delete product
   */
  static async delete(tenantId: string, userId: string, id: string) {
    const product = await prisma.product.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!product) {
      throw ApiError.notFound('Product not found');
    }

    await prisma.product.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'PRODUCT_DELETED',
        entity: 'Product',
        entityId: id,
        tenantId,
        userId,
        oldData: { name: product.name },
      },
    });

    return { success: true };
  }

  /**
   * Get products by status
   */
  static async getByStatus(
    tenantId: string,
    status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
  ) {
    return prisma.product.findMany({
      where: {
        tenantId,
        status,
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
