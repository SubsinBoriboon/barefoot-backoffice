import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { Prisma } from "@prisma/client";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";

// PUT /api/products/:id/videos/:videoId - Update a product video
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; videoId: string }> }
) {
  try {
    const auth = requireAdmin(request);

    if (!auth?.ok) {
      return auth?.response;
    }

    const { id, videoId: videoIdParam } = await params;
    const productId = parseInt(id);
    const videoId = parseInt(videoIdParam);

    if (isNaN(productId) || isNaN(videoId)) {
      const response: ApiResponse<null> = {
        message: "Invalid product ID or video ID",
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

    // Check if video exists and belongs to the product
    const existingVideo = await prisma.productVideo.findFirst({
      where: {
        id: videoId,
        productId: productId,
      },
    });

    if (!existingVideo) {
      const response: ApiResponse<null> = {
        message: "Video not found",
        error: "The specified video does not belong to this product",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    const body = await request.json();
    const { videoUrl, videoType, thumbnailUrl, sortOrder } = body;

    // Prepare update data
    const updateData: Prisma.ProductVideoUpdateInput = {};
    if (videoUrl !== undefined) updateData.videoUrl = videoUrl;
    if (videoType !== undefined) updateData.videoType = videoType;
    if (thumbnailUrl !== undefined) updateData.thumbnailUrl = thumbnailUrl;
    if (sortOrder !== undefined) updateData.sortOrder = sortOrder;

    // Validate that at least one field is being updated
    if (Object.keys(updateData).length === 0) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error:
          "At least one field (videoUrl, videoType, thumbnailUrl, sortOrder) must be provided",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Update video
    const updatedVideo = await prisma.productVideo.update({
      where: { id: videoId },
      data: updateData,
    });

    const response: ApiResponse<typeof updatedVideo> = {
      message: "Video updated successfully",
      data: updatedVideo,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Update product video error:", error);
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to update product video",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/products/:id/videos/:videoId - Delete a product video
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; videoId: string }> }
) {
  try {
    const auth = requireAdmin(request);

    if (!auth?.ok) {
      return auth?.response;
    }

    const { id, videoId: videoIdParam } = await params;
    const productId = parseInt(id);
    const videoId = parseInt(videoIdParam);

    if (isNaN(productId) || isNaN(videoId)) {
      const response: ApiResponse<null> = {
        message: "Invalid product ID or video ID",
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

    // Check if video exists and belongs to the product
    const video = await prisma.productVideo.findFirst({
      where: {
        id: videoId,
        productId: productId,
      },
    });

    if (!video) {
      const response: ApiResponse<null> = {
        message: "Video not found",
        error: "The specified video does not belong to this product",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Delete video
    await prisma.productVideo.delete({
      where: { id: videoId },
    });

    const response: ApiResponse<null> = {
      message: "Video deleted successfully",
      data: null,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Delete product video error:", error);
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to delete product video",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
