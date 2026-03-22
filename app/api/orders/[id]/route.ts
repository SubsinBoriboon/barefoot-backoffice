import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// GET /api/orders/:id - Get order by ID (Admin only)
/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     tags:
 *       - Orders
 *     description: Get order details by ID (Admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order details
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order not found
 *       500:
 *         description: Server error
 */
export async function GET(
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
      const response: ApiResponse<null> = {
        message: "Invalid order ID",
        error: "Order ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            taxId: true,
            taxType: true,
            businessType: true,
            companyName: true,
            branch: true,
          },
        },
        orderItems: {
          include: {
            product: {
              include: {
                translations: {
                  where: { locale: "en" },
                  take: 1,
                },
                images: {
                  orderBy: { sortOrder: "asc" },
                  take: 1,
                },
              },
            },
            productVariant: true,
          },
        },
        shippingInfo: true,
        paymentTransactions: {
          orderBy: {
            createdAt: "desc",
          },
        },
        orderStatusHistories: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        promotion: true,
      },
    });

    if (!order) {
      const response: ApiResponse<null> = {
        message: "Order not found",
        error: "The specified order does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Log admin action
    logAction("ORDER", "Viewed order details", request, {
      OrderID: orderId,
      OrderNumber: order.orderNumber,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof order> = {
      message: "Order retrieved successfully",
      data: order,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("ORDER", error, request, {
      Operation: "Get Detail",
      OrderID: orderId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to retrieve order",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
