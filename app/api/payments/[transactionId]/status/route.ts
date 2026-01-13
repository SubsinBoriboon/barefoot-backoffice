import { NextRequest, NextResponse } from "next/server";
import { PaymentStatus, Prisma } from "@prisma/client";
import { requireAuth } from "@/app/middleware/auth";
import { UpdatePaymentStatusRequest } from "@/app/types/api/payments";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// PUT /api/payments/:transactionId/status - Update payment status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ transactionId: string }> }
) {
  let transactionId = "";
  let userId: number | undefined;
  let auth;

  try {
    const { transactionId: tId } = await params;
    transactionId = tId;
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

    // Only admins can update payment status
    if (!isAdmin) {
      const response: ApiResponse<null> = {
        message: "Forbidden",
        error: "Only admins can update payment status",
        data: null,
      };
      return NextResponse.json(response, { status: 403 });
    }

    const body: UpdatePaymentStatusRequest = await request.json();
    const { status, paidAt, notes } = body;

    if (!status || !Object.values(PaymentStatus).includes(status)) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "Valid payment status is required",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if payment exists
    const existingPayment = await prisma.paymentTransaction.findUnique({
      where: { transactionId },
      include: {
        order: true,
      },
    });

    if (!existingPayment) {
      const response: ApiResponse<null> = {
        message: "Payment not found",
        error: "The specified payment transaction does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Prepare update data
    const updateData: Prisma.PaymentTransactionUpdateInput = { status };
    if (paidAt !== undefined) {
      updateData.paidAt = paidAt ? new Date(paidAt) : null;
    }

    // Update payment status
    const paymentTransaction = await prisma.paymentTransaction.update({
      where: { transactionId },
      data: updateData,
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
          },
        },
      },
    });

    // Update order status based on payment status
    if (status === PaymentStatus.COMPLETED || status === PaymentStatus.COD_CONFIRMED) {
      await prisma.order.update({
        where: { id: existingPayment.orderId },
        data: {
          status: "CONFIRMED",
        },
      });

      // Create order status history
      await prisma.orderStatusHistory.create({
        data: {
          orderId: existingPayment.orderId,
          status: "CONFIRMED",
          updatedBy: userId,
          notes: notes || `Payment confirmed (COD)`,
        },
      });
    } else if (status === PaymentStatus.FAILED || status === PaymentStatus.COD_CANCELLED) {
      // Optionally update order status to cancelled if payment fails
      // This depends on business logic
    }

    // Log payment status update
    logAction("PAYMENT", "Status updated", request, {
      TransactionID: transactionId,
      OrderID: existingPayment.orderId,
      OrderNumber: paymentTransaction.order.orderNumber,
      OldStatus: existingPayment.status,
      NewStatus: status,
      Amount: Number(existingPayment.amount),
      Notes: notes,
      userId: userId,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof paymentTransaction> = {
      message: "Payment status updated successfully",
      data: paymentTransaction,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PAYMENT", error, request, {
      Operation: "Status Update",
      TransactionID: transactionId,
      userId: userId,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to update payment status",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
