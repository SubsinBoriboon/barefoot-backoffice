import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

interface PopupData {
  title?: string;
  imageUrl: string;
  linkUrl?: string;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
  sortOrder?: number;
}

// GET /api/popups - List all popups
export async function GET(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);
    
    const { searchParams } = new URL(request.url);
    const activeOnlyParam = searchParams.get("active") === "true";
    
    // If not admin, force activeOnly
    const forceActiveOnly = !auth.ok;
    const whereClause = (forceActiveOnly || activeOnlyParam) ? { isActive: true } : {};

    const popups = await prisma.popup.findMany({
      where: whereClause,
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    if (auth.ok) {
      logAction("POPUP", "Listed all popups", request, {
        PopupCount: popups.length,
        userId: auth.user.id,
        userEmail: auth.user.email,
      });
    }

    const response: ApiResponse<typeof popups> = {
      message: "Popups retrieved successfully",
      data: popups,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("POPUP", error, request, {
      Operation: "List",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/popups - Create new popup
export async function POST(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const body: PopupData = await request.json();
    const { title, imageUrl, linkUrl, isActive, startDate, endDate, sortOrder } = body;

    if (!imageUrl) {
      return NextResponse.json(
        { error: "Image URL is required" },
        { status: 400 }
      );
    }

    const popup = await prisma.popup.create({
      data: {
        title: title || null,
        imageUrl,
        linkUrl: linkUrl || null,
        isActive: isActive !== undefined ? isActive : true,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        sortOrder: sortOrder || 0,
      },
    });

    logAction("POPUP", "Created popup", request, {
      PopupId: popup.id,
      PopupTitle: popup.title,
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    const response: ApiResponse<typeof popup> = {
      message: "Popup created successfully",
      data: popup,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    logErrorWithContext("POPUP", error, request, {
      Operation: "Create",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
