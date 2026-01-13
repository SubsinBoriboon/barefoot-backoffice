import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// POST /api/products/:id/images - Add images to a product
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

    // At this point, TypeScript knows auth.ok is true, so auth.user exists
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

    const body = await request.json();
    const { images } = body;

    // Validation
    if (!images || !Array.isArray(images) || images.length === 0) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "Images array is required and must not be empty",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Validate each image
    for (const image of images) {
      if (!image.imageUrl || !image.imageType) {
        const response: ApiResponse<null> = {
          message: "Validation error",
          error: "Each image must have imageUrl and imageType",
          data: null,
        };
        return NextResponse.json(response, { status: 400 });
      }
    }

    // Get current max sort order
    const maxSortOrder = await prisma.productImage.aggregate({
      where: { productId },
      _max: { sortOrder: true },
    });

    const startSortOrder = (maxSortOrder._max.sortOrder || 0) + 1;

    // Create images
    const createdImages = await prisma.$transaction(
      images.map((image, index) =>
        prisma.productImage.create({
          data: {
            productId,
            imageUrl: image.imageUrl,
            imageType: image.imageType,
            sortOrder:
              image.sortOrder !== undefined
                ? image.sortOrder
                : startSortOrder + index,
          },
        })
      )
    );

    // Log image addition
    logAction("PRODUCT_IMAGE", "Added", request, {
      ProductID: productId,
      ImageCount: createdImages.length,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof createdImages> = {
      message: "Images added successfully",
      data: createdImages,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    logErrorWithContext("PRODUCT_IMAGE", error, request, {
      Operation: "Add",
      ProductID: productId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to add product images",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
