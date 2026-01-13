import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";
import { ApiResponse } from "@/app/types/api/response";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// DELETE /api/products/:id/images/:imageId - Delete a product image
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> }
) {
  let auth;
  let productId = 0;
  let imageId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id, imageId: imageIdParam } = await params;
    productId = parseInt(id);
    imageId = parseInt(imageIdParam);

    if (isNaN(productId) || isNaN(imageId)) {
      const response: ApiResponse<null> = {
        message: "Invalid product ID or image ID",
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

    // Check if image exists and belongs to the product
    const image = await prisma.productImage.findFirst({
      where: {
        id: imageId,
        productId: productId,
      },
    });

    if (!image) {
      const response: ApiResponse<null> = {
        message: "Image not found",
        error: "The specified image does not belong to this product",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Log image deletion before deleting
    const imageUrl = image.imageUrl;

    // Delete image
    await prisma.productImage.delete({
      where: { id: imageId },
    });

    // Log image deletion
    logAction("PRODUCT_IMAGE", "Deleted", request, {
      ImageID: imageId,
      ProductID: productId,
      ImageURL: imageUrl,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<null> = {
      message: "Image deleted successfully",
      data: null,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PRODUCT_IMAGE", error, request, {
      Operation: "Delete",
      ImageID: imageId,
      ProductID: productId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
