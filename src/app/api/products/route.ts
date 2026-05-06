import { NextRequest } from 'next/server';
import { ProductService } from '@/services/product.service';
import { createProductSchema, paginationSchema } from '@/lib/validations';
import { errorResponse, successResponse, toNextResponse, ApiError } from '@/lib/api-response';
import { getAuthHeaders } from '@/utils/auth-helpers';

// GET /api/products - List all products
export async function GET(request: NextRequest) {
  try {
    const { tenantId } = getAuthHeaders(request);

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const query = Object.fromEntries(searchParams.entries());
    const validation = paginationSchema.safeParse(query);

    if (!validation.success) {
      return toNextResponse(
        errorResponse(new ApiError('VALIDATION_ERROR', 'Invalid query parameters', 400)),
        400
      );
    }

    const result = await ProductService.getAll(tenantId, validation.data);

    return toNextResponse(successResponse(result.data, undefined, result.meta));
  } catch (error) {
    console.error('Get products error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}

// POST /api/products - Create product
export async function POST(request: NextRequest) {
  try {
    const { tenantId, userId } = getAuthHeaders(request);

    const body = await request.json();
    const validation = createProductSchema.safeParse(body);

    if (!validation.success) {
      return toNextResponse(
        errorResponse(new ApiError('VALIDATION_ERROR', 'Invalid input', 400, validation.error.errors)),
        400
      );
    }

    const product = await ProductService.create(tenantId, userId, validation.data);

    return toNextResponse(
      successResponse(product, 'Product created successfully'),
      201
    );
  } catch (error) {
    console.error('Create product error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}
