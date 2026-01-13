import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, Prisma } from "@prisma/client";
import { requireAuth } from "@/app/middleware/auth";
import { UpdateOrderStatusRequest } from "@/app/types/api/orders";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// PUT /api/orders/:id/status - Update order status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let userId: number | undefined;
  let orderId = 0;
  try {
    auth = requireAuth(request);

    if (!auth.ok) {
      return auth.response;
    }

    userId = auth.user.id;
    const isAdmin = auth.user.role === "ADMIN";

    if (!userId) {
      const response: ApiResponse<null> = {
        message: "Unauthorized",
        error: "User ID is required",
        data: null,
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Only admins can update order status
    if (!isAdmin) {
      const response: ApiResponse<null> = {
        message: "Forbidden",
        error: "Only admins can update order status",
        data: null,
      };
      return NextResponse.json(response, { status: 403 });
    }

    const { id } = await params;
    orderId = parseInt(id);

    if (isNaN(orderId)) {
      const response: ApiResponse<null> = {
        message: "Invalid order ID",
        error: "Order ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const body: UpdateOrderStatusRequest = await request.json();
    const { status, notes } = body;

    if (!status || !Object.values(OrderStatus).includes(status)) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "Valid order status is required",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if order exists
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!existingOrder) {
      const response: ApiResponse<null> = {
        message: "Order not found",
        error: "The specified order does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Update order status and create history entry
    const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status,
        },
        include: {
          orderItems: true,
          shippingInfo: true,
        },
      });

      // Create status history entry
      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status,
          updatedBy: userId!,
          notes: notes || `Status changed to ${status}`,
        },
      });

      return updatedOrder;
    });

    // Log order status change
    logAction("ORDER", "Status changed", request, {
      OrderID: orderId,
      OrderNumber: order.orderNumber,
      OldStatus: existingOrder.status,
      NewStatus: status,
      Notes: notes || `Status changed to ${status}`,
      userId: userId,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof order> = {
      message: "Order status updated successfully",
      data: order,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("ORDER", error, request, {
      Operation: "Status Update",
      OrderID: orderId,
      userId: userId,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to update order status",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
