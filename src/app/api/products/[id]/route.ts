import { NextRequest } from 'next/server';
import { ProductService } from '@/services/product.service';
import { updateProductSchema } from '@/lib/validations';
import { errorResponse, successResponse, toNextResponse, ApiError } from '@/lib/api-response';
import { getAuthHeaders } from '@/utils/auth-helpers';

interface RouteParams {
  params: { id: string };
}

// GET /api/products/[id] - Get single product
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { tenantId } = getAuthHeaders(request);
    const { id } = params;

    const product = await ProductService.getById(tenantId, id);

    return toNextResponse(successResponse(product));
  } catch (error) {
    console.error('Get product error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}

// PUT /api/products/[id] - Update product
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { tenantId, userId } = getAuthHeaders(request);
    const { id } = params;

    const body = await request.json();
    const validation = updateProductSchema.safeParse(body);

    if (!validation.success) {
      return toNextResponse(
        errorResponse(new ApiError('VALIDATION_ERROR', 'Invalid input', 400, validation.error.errors)),
        400
      );
    }

    const product = await ProductService.update(tenantId, userId, id, validation.data);

    return toNextResponse(successResponse(product, 'Product updated successfully'));
  } catch (error) {
    console.error('Update product error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}

// DELETE /api/products/[id] - Delete product
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { tenantId, userId } = getAuthHeaders(request);
    const { id } = params;

    await ProductService.delete(tenantId, userId, id);

    return toNextResponse(successResponse({ success: true }, 'Product deleted successfully'));
  } catch (error) {
    console.error('Delete product error:', error);
    const response = errorResponse(error as Error);
    const status = error instanceof ApiError ? error.status : 500;
    return toNextResponse(response, status);
  }
}
