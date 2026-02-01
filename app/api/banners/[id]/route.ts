import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

interface BannerUpdateData {
  title?: string;
  description?: string;
  imageUrl?: string;
  linkUrl?: string;
  isActive?: boolean;
  sortOrder?: number;
}

// GET /api/banners/:id - Get banner by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let bannerId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    bannerId = parseInt(id);

    if (isNaN(bannerId)) {
      return NextResponse.json(
        { error: "Invalid banner ID" },
        { status: 400 }
      );
    }

    const banner = await prisma.banner.findUnique({
      where: { id: bannerId },
    });

    if (!banner) {
      return NextResponse.json(
        { error: "Banner not found" },
        { status: 404 }
      );
    }

    const response: ApiResponse<typeof banner> = {
      message: "Banner retrieved successfully",
      data: banner,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("BANNER", error, request, {
      Operation: "Get Detail",
      BannerId: bannerId,
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/banners/:id - Update banner
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let bannerId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    bannerId = parseInt(id);

    if (isNaN(bannerId)) {
      return NextResponse.json(
        { error: "Invalid banner ID" },
        { status: 400 }
      );
    }

    const existingBanner = await prisma.banner.findUnique({
      where: { id: bannerId },
    });

    if (!existingBanner) {
      return NextResponse.json(
        { error: "Banner not found" },
        { status: 404 }
      );
    }

    const body: BannerUpdateData = await request.json();
    const { title, description, imageUrl, linkUrl, isActive, sortOrder } = body;

    const updatedBanner = await prisma.banner.update({
      where: { id: bannerId },
      data: {
        title: title !== undefined ? title : existingBanner.title,
        description: description !== undefined ? description : existingBanner.description,
        imageUrl: imageUrl !== undefined ? imageUrl : existingBanner.imageUrl,
        linkUrl: linkUrl !== undefined ? linkUrl : existingBanner.linkUrl,
        isActive: isActive !== undefined ? isActive : existingBanner.isActive,
        sortOrder: sortOrder !== undefined ? sortOrder : existingBanner.sortOrder,
      },
    });

    logAction("BANNER", "Updated banner", request, {
      BannerId: bannerId,
      UpdatedFields: Object.keys(body).join(", "),
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    const response: ApiResponse<typeof updatedBanner> = {
      message: "Banner updated successfully",
      data: updatedBanner,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("BANNER", error, request, {
      Operation: "Update",
      BannerId: bannerId,
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/banners/:id - Delete banner
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let bannerId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    bannerId = parseInt(id);

    if (isNaN(bannerId)) {
      return NextResponse.json(
        { error: "Invalid banner ID" },
        { status: 400 }
      );
    }

    const existingBanner = await prisma.banner.findUnique({
      where: { id: bannerId },
    });

    if (!existingBanner) {
      return NextResponse.json(
        { error: "Banner not found" },
        { status: 404 }
      );
    }

    await prisma.banner.delete({
      where: { id: bannerId },
    });

    logAction("BANNER", "Deleted banner", request, {
      BannerId: bannerId,
      BannerTitle: existingBanner.title,
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    return NextResponse.json(
      { message: "Banner deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    logErrorWithContext("BANNER", error, request, {
      Operation: "Delete",
      BannerId: bannerId,
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
