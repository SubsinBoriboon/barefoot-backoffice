import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import {
  CreateProductVariantRequest,
} from "@/app/types/api/products";
import { ApiResponse } from "@/app/types/api/response";
import { isPrismaUniqueError, PrismaError } from "@/utils/error";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// POST /api/products/:id/variants - Create a new variant for a product
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let productId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    productId = parseInt(id);

    if (isNaN(productId)) {
      const response: ApiResponse<null> = {
        message: "Invalid product ID",
        error: "Product ID must be a valid number",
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

    const body: CreateProductVariantRequest = await request.json();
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

    // Validation
    if (!color || !size || !variantSku || stockQuantity === undefined) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "Color, size, variant SKU, and stock quantity are required",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if variant SKU already exists
    const existingVariant = await prisma.productVariant.findUnique({
      where: { variantSku },
    });

    if (existingVariant) {
      const response: ApiResponse<null> = {
        message: "Variant with this SKU already exists",
        error: "Duplicate variant SKU",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const variant = await prisma.productVariant.create({
      data: {
        productId,
        color,
        size,
        variantSku,
        priceAdjustment: priceAdjustment || 0,
        stockQuantity,
        isPreorder: isPreorder || false,
        preorderQuantity: preorderQuantity || 0,
        estimatedShipDate: estimatedShipDate
          ? new Date(estimatedShipDate)
          : null,
        isActive: isActive !== undefined ? isActive : true,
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

    // Log variant creation
    logAction("PRODUCT_VARIANT", "Created", request, {
      VariantID: variant.id,
      ProductID: productId,
      VariantSKU: variantSku,
      Color: color,
      Size: size,
      StockQuantity: stockQuantity,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof variant> = {
      message: "Product variant created successfully",
      data: variant,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    logErrorWithContext("PRODUCT_VARIANT", error, request, {
      Operation: "Create",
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
      error: "Failed to create product variant",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
