import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { UpdateProductVariantRequest } from "@/app/types/api/products";
import { ApiResponse } from "@/app/types/api/response";
import { isPrismaUniqueError, PrismaError } from "@/utils/error";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// PUT /api/products/:id/variants/:variantId - Update a variant
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  let auth;
  let productId = 0;
  let variantId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id, variantId: variantIdParam } = await params;
    productId = parseInt(id);
    variantId = parseInt(variantIdParam);

    if (isNaN(productId) || isNaN(variantId)) {
      const response: ApiResponse<null> = {
        message: "Invalid product ID or variant ID",
        error: "IDs must be valid numbers",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      const response: ApiResponse<null> = {
        message: "Product not found",
        error: "The specified product does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if variant exists and belongs to the product
    const existingVariant = await prisma.productVariant.findFirst({
      where: {
        id: variantId,
        productId: productId,
      },
    });

    if (!existingVariant) {
      const response: ApiResponse<null> = {
        message: "Variant not found",
        error: "The specified variant does not belong to this product",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    const body: UpdateProductVariantRequest = await request.json();
    const {
      color,
      size,
      variantSku,
      priceAdjustment,
      stockQuantity,
      isPreorder,
      preorderQuantity,
      estimatedShipDate,
      isActive,
    } = body;

    // If variant SKU is being changed, check if new SKU already exists
    if (variantSku && variantSku !== existingVariant.variantSku) {
      const skuExists = await prisma.productVariant.findUnique({
        where: { variantSku },
      });

      if (skuExists) {
        const response: ApiResponse<null> = {
          message: "Variant with this SKU already exists",
          error: "Duplicate variant SKU",
          data: null,
        };
        return NextResponse.json(response, { status: 400 });
      }
    }

    const variant = await prisma.productVariant.update({
      where: { id: variantId },
      data: {
        ...(color && { color }),
        ...(size && { size }),
        ...(variantSku && { variantSku }),
        ...(priceAdjustment !== undefined && { priceAdjustment }),
        ...(stockQuantity !== undefined && { stockQuantity }),
        ...(isPreorder !== undefined && { isPreorder }),
        ...(preorderQuantity !== undefined && { preorderQuantity }),
        ...(estimatedShipDate !== undefined && {
          estimatedShipDate: estimatedShipDate
            ? new Date(estimatedShipDate)
            : null,
        }),
        ...(isActive !== undefined && { isActive }),
      },
      include: {
        product: {
          select: {
            id: true,
            slug: true,
            sku: true,
            basePrice: true,
          },
        },
      },
    });

    // Log variant update
    logAction("PRODUCT_VARIANT", "Updated", request, {
      VariantID: variantId,
      ProductID: productId,
      VariantSKU: variant.variantSku,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const responseData: ApiResponse<typeof variant> = {
      message: "Product variant updated successfully",
      data: variant,
    };

    return NextResponse.json(responseData, { status: 200 });
  } catch (error) {
    logErrorWithContext("PRODUCT_VARIANT", error, request, {
      Operation: "Update",
      VariantID: variantId,
      ProductID: productId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });

    if (isPrismaUniqueError(error as PrismaError)) {
      const response: ApiResponse<null> = {
        message: "Variant SKU must be unique",
        error: "Duplicate key",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to update product variant",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/products/:id/variants/:variantId - Delete a variant
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  let auth;
  let productId = 0;
  let variantId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id, variantId: variantIdParam } = await params;
    productId = parseInt(id);
    variantId = parseInt(variantIdParam);

    if (isNaN(productId) || isNaN(variantId)) {
      const response: ApiResponse<null> = {
        message: "Invalid product ID or variant ID",
        error: "IDs must be valid numbers",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      const response: ApiResponse<null> = {
        message: "Product not found",
        error: "The specified product does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if variant exists and belongs to the product
    const existingVariant = await prisma.productVariant.findFirst({
      where: {
        id: variantId,
        productId: productId,
      },
      include: {
        _count: {
          select: {
            orderItems: true,
          },
        },
      },
    });

    if (!existingVariant) {
      const response: ApiResponse<null> = {
        message: "Variant not found",
        error: "The specified variant does not belong to this product",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if variant has order items
    if (existingVariant._count.orderItems > 0) {
      const response: ApiResponse<null> = {
        message: "Cannot delete variant with existing orders",
        error: "Variant has dependent order items",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Log variant deletion before deleting
    const variantSku = existingVariant.variantSku;

    // Delete variant (will cascade delete cart items)
    await prisma.productVariant.delete({
      where: { id: variantId },
    });

    // Log variant deletion
    logAction("PRODUCT_VARIANT", "Deleted", request, {
      VariantID: variantId,
      ProductID: productId,
      VariantSKU: variantSku,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<null> = {
      message: "Product variant deleted successfully",
      data: null,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PRODUCT_VARIANT", error, request, {
      Operation: "Delete",
      VariantID: variantId,
      ProductID: productId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to delete product variant",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
