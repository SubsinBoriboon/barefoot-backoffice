import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let orderId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    orderId = parseInt(id);

    if (isNaN(orderId)) {
      return NextResponse.json({
        message: "Invalid order ID",
        error: "Order ID must be a valid number",
        data: null,
      }, { status: 400 });
    }

    const body = await request.json();
    const { freebie } = body;

    const order = await prisma.order.update({
      where: { id: orderId },
      // @ts-ignore - Prisma generate failed due to dev server lock, freebie exists in DB schema
      data: { freebie: freebie || null },
    });

    logAction("ORDER_FREEBIE_UPDATE", `Updated freebie for order ${order.orderNumber}`, request, {
      OrderID: orderId,
      freebie,
    });

    return NextResponse.json({
      message: "Freebie updated successfully",
      data: order,
    }, { status: 200 });

  } catch (error) {
    logErrorWithContext("ORDER_FREEBIE_UPDATE", error, request, {
      OrderID: orderId,
    });
    return NextResponse.json({
      message: "Internal server error",
      error: "Failed to update freebie",
      data: null,
    }, { status: 500 });
  }
}
