import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, OrderType, Prisma } from "@prisma/client";
import { requireAdmin } from "@/app/middleware/auth";
import { OrderQueryParams } from "@/app/types/api/orders";
import { ApiResponse } from "@/app/types/api/response";
import { PaginatedResponse } from "@/app/types/api/products";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// GET /api/orders - Get all orders (Admin only)
/**
 * @swagger
 * /api/orders:
 *   get:
 *     tags:
 *       - Orders
 *     description: Get list of orders with filtering and pagination (Admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED, REFUNDED]
 *       - in: query
 *         name: orderType
 *         schema:
 *           type: string
 *           enum: [REGULAR, PREORDER, MIXED]
 *       - in: query
 *         name: userId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of orders with pagination
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export async function GET(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { searchParams } = new URL(request.url);
    const params: OrderQueryParams = {
      status: searchParams.get("status") || undefined,
      orderType: searchParams.get("orderType") || undefined,
      userId: searchParams.get("userId") || undefined,
      search: searchParams.get("search") || undefined,
      page: searchParams.get("page") || "1",
      limit: searchParams.get("limit") || "10",
      requestTaxInvoice: searchParams.get("requestTaxInvoice") || undefined,
      hasTrackingNumber: searchParams.get("hasTrackingNumber") || undefined,
    };

    const page = Math.max(1, parseInt(params.page || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "10")));
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {};

    if (params.status && Object.values(OrderStatus).includes(params.status as OrderStatus)) {
      where.status = params.status as OrderStatus;
    }

    if (params.orderType && Object.values(OrderType).includes(params.orderType as OrderType)) {
      where.orderType = params.orderType as OrderType;
    }

    if (params.userId) {
      where.userId = parseInt(params.userId);
    }

    // Date filtering
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    // Search by order number
    if (params.search) {
      where.orderNumber = {
        contains: params.search,
        mode: "insensitive",
      };
    }

    if (params.hasTrackingNumber === "true") {
      where.shippingInfo = { trackingNumber: { not: null } };
    } else if (params.hasTrackingNumber === "false") {
      where.shippingInfo = { trackingNumber: null };
    }

    if (params.requestTaxInvoice === "true") {
      where.requestTaxInvoice = true;
    }

    // Get total count
    const totalCount = await prisma.order.count({ where });

    // Get orders with includes
    const orders = await prisma.order.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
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
        _count: {
          select: {
            orderItems: true,
            paymentTransactions: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const totalPages = Math.ceil(totalCount / limit);

    // Log admin action
    logAction("ORDER", "Listed orders", request, {
      OrderCount: orders.length,
      Page: page,
      Limit: limit,
      Filters: JSON.stringify(params),
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<PaginatedResponse<(typeof orders)[0]>> = {
      message: "Orders retrieved successfully",
      data: {
        items: orders,
        pagination: {
          total: totalCount,
          page,
          limit,
          totalPages,
        },
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("ORDER", error, request, {
      Operation: "List",
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to retrieve orders",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
