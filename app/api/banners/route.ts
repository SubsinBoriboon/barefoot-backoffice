import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

interface BannerData {
  title?: string;
  description?: string;
  imageUrl: string;
  linkUrl?: string;
  isActive?: boolean;
  sortOrder?: number;
}

// GET /api/banners - List all banners
export async function GET(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);
    
    const { searchParams } = new URL(request.url);
    const activeOnlyParam = searchParams.get("active") === "true";
    
    // If not admin, force activeOnly
    const forceActiveOnly = !auth.ok;
    const whereClause = (forceActiveOnly || activeOnlyParam) ? { isActive: true } : {};

    const banners = await prisma.banner.findMany({
      where: whereClause,
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    if (auth.ok) {
      logAction("BANNER", "Listed all banners", request, {
        BannerCount: banners.length,
        userId: auth.user.id,
        userEmail: auth.user.email,
      });
    }

    const response: ApiResponse<typeof banners> = {
      message: "Banners retrieved successfully",
      data: banners,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("BANNER", error, request, {
      Operation: "List",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/banners - Create new banner
export async function POST(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const body: BannerData = await request.json();
    const { title, description, imageUrl, linkUrl, isActive, sortOrder } = body;

    if (!imageUrl) {
      return NextResponse.json(
        { error: "Image URL is required" },
        { status: 400 }
      );
    }

    const banner = await prisma.banner.create({
      data: {
        title: title || null,
        description: description || null,
        imageUrl,
        linkUrl: linkUrl || null,
        isActive: isActive !== undefined ? isActive : true,
        sortOrder: sortOrder || 0,
      },
    });

    logAction("BANNER", "Created banner", request, {
      BannerId: banner.id,
      BannerTitle: banner.title,
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    const response: ApiResponse<typeof banner> = {
      message: "Banner created successfully",
      data: banner,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    logErrorWithContext("BANNER", error, request, {
      Operation: "Create",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
