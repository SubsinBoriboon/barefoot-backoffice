import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

interface PopupUpdateData {
  title?: string;
  imageUrl?: string;
  linkUrl?: string;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;
  sortOrder?: number;
}

// GET /api/popups/:id - Get popup by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let popupId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    popupId = parseInt(id);

    if (isNaN(popupId)) {
      return NextResponse.json(
        { error: "Invalid popup ID" },
        { status: 400 }
      );
    }

    const popup = await prisma.popup.findUnique({
      where: { id: popupId },
    });

    if (!popup) {
      return NextResponse.json(
        { error: "Popup not found" },
        { status: 404 }
      );
    }

    const response: ApiResponse<typeof popup> = {
      message: "Popup retrieved successfully",
      data: popup,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("POPUP", error, request, {
      Operation: "Get Detail",
      PopupId: popupId,
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// PUT /api/popups/:id - Update popup
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let popupId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    popupId = parseInt(id);

    if (isNaN(popupId)) {
      return NextResponse.json(
        { error: "Invalid popup ID" },
        { status: 400 }
      );
    }

    const existingPopup = await prisma.popup.findUnique({
      where: { id: popupId },
    });

    if (!existingPopup) {
      return NextResponse.json(
        { error: "Popup not found" },
        { status: 404 }
      );
    }

    const body: PopupUpdateData = await request.json();
    const { title, imageUrl, linkUrl, isActive, startDate, endDate, sortOrder } = body;

    const updatedPopup = await prisma.popup.update({
      where: { id: popupId },
      data: {
        title: title !== undefined ? title : existingPopup.title,
        imageUrl: imageUrl !== undefined ? imageUrl : existingPopup.imageUrl,
        linkUrl: linkUrl !== undefined ? linkUrl : existingPopup.linkUrl,
        isActive: isActive !== undefined ? isActive : existingPopup.isActive,
        startDate: startDate !== undefined ? (startDate ? new Date(startDate) : null) : existingPopup.startDate,
        endDate: endDate !== undefined ? (endDate ? new Date(endDate) : null) : existingPopup.endDate,
        sortOrder: sortOrder !== undefined ? sortOrder : existingPopup.sortOrder,
      },
    });

    logAction("POPUP", "Updated popup", request, {
      PopupId: popupId,
      UpdatedFields: Object.keys(body).join(", "),
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    const response: ApiResponse<typeof updatedPopup> = {
      message: "Popup updated successfully",
      data: updatedPopup,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("POPUP", error, request, {
      Operation: "Update",
      PopupId: popupId,
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/popups/:id - Delete popup
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let popupId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    popupId = parseInt(id);

    if (isNaN(popupId)) {
      return NextResponse.json(
        { error: "Invalid popup ID" },
        { status: 400 }
      );
    }

    const existingPopup = await prisma.popup.findUnique({
      where: { id: popupId },
    });

    if (!existingPopup) {
      return NextResponse.json(
        { error: "Popup not found" },
        { status: 404 }
      );
    }

    await prisma.popup.delete({
      where: { id: popupId },
    });

    logAction("POPUP", "Deleted popup", request, {
      PopupId: popupId,
      PopupTitle: existingPopup.title,
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    return NextResponse.json(
      { message: "Popup deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    logErrorWithContext("POPUP", error, request, {
      Operation: "Delete",
      PopupId: popupId,
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
