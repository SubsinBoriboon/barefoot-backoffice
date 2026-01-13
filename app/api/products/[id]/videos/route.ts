import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";

// POST /api/products/:id/videos - Add videos to a product
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    const productId = parseInt(id);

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
    const { videos } = body;

    // Validation
    if (!videos || !Array.isArray(videos) || videos.length === 0) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "Videos array is required and must not be empty",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Validate each video
    for (const video of videos) {
      if (!video.videoUrl || !video.videoType) {
        const response: ApiResponse<null> = {
          message: "Validation error",
          error: "Each video must have videoUrl and videoType",
          data: null,
        };
        return NextResponse.json(response, { status: 400 });
      }
    }

    // Get current max sort order
    const maxSortOrder = await prisma.productVideo.aggregate({
      where: { productId },
      _max: { sortOrder: true },
    });

    const startSortOrder = (maxSortOrder._max.sortOrder || 0) + 1;

    // Create videos
    const createdVideos = await prisma.$transaction(
      videos.map((video, index) =>
        prisma.productVideo.create({
          data: {
            productId,
            videoUrl: video.videoUrl,
            videoType: video.videoType,
            thumbnailUrl: video.thumbnailUrl || null,
            sortOrder:
              video.sortOrder !== undefined
                ? video.sortOrder
                : startSortOrder + index,
          },
        })
      )
    );

    const response: ApiResponse<typeof createdVideos> = {
      message: "Videos added successfully",
      data: createdVideos,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("Add product videos error:", error);
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to add product videos",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
