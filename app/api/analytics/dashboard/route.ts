import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

interface DashboardData {
  totalSales: number;
  totalOrders: number;
  conversionRate: number;
  totalVisitors: number;
  salesChange: number;
  ordersChange: number;
  conversionChange: number;
  visitorsChange: number;
  topProducts: Array<{
    id: number;
    name: string;
    price: number;
    sales: number;
    revenue: number;
    imageUrl?: string;
  }>;
  salesByCategory: Array<{
    categoryId: number;
    categoryName: string;
    sales: number;
    percentage: number;
  }>;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    totalAmount: number;
    status: string;
    createdAt: Date;
  }>;
}

// GET /api/analytics/dashboard - Get dashboard analytics (Admin only)
/**
 * @swagger
 * /api/analytics/dashboard:
 *   get:
 *     tags:
 *       - Analytics
 *     description: Get dashboard analytics data (Admin only)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard analytics data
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

    // Get date ranges
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get current month orders
    const currentMonthOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startOfMonth,
        },
        status: {
          not: "CANCELLED",
        },
      },
      select: {
        id: true,
        totalAmount: true,
        orderNumber: true,
        status: true,
        createdAt: true,
      },
    });

    // Get last month orders for comparison
    const lastMonthOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startOfLastMonth,
          lte: endOfLastMonth,
        },
        status: {
          not: "CANCELLED",
        },
      },
      select: {
        totalAmount: true,
      },
    });

    // Calculate totals
    const totalSales = currentMonthOrders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0
    );
    const totalOrders = currentMonthOrders.length;

    const lastMonthSales = lastMonthOrders.reduce(
      (sum, order) => sum + Number(order.totalAmount),
      0
    );
    const lastMonthOrderCount = lastMonthOrders.length;

    // Calculate changes
    const salesChange = lastMonthSales > 0
      ? ((totalSales - lastMonthSales) / lastMonthSales) * 100
      : 0;
    const ordersChange = lastMonthOrderCount > 0
      ? ((totalOrders - lastMonthOrderCount) / lastMonthOrderCount) * 100
      : 0;

    // Get total users (as proxy for visitors)
    const totalUsers = await prisma.user.count();
    const totalVisitors = totalUsers * 10; // Approximate visitors

    // Get top 5 selling products
    const topProductsData = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: {
        quantity: true,
        subtotal: true,
      },
      orderBy: {
        _sum: {
          quantity: "desc",
        },
      },
      take: 5,
    });

    const topProducts = await Promise.all(
      topProductsData.map(async (item) => {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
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
        });
        return {
          id: item.productId,
          name: product?.translations[0]?.name || "Unknown Product",
          price: Number(product?.basePrice || 0),
          sales: item._sum.quantity || 0,
          revenue: Number(item._sum.subtotal || 0),
          imageUrl: product?.images[0]?.imageUrl,
        };
      })
    );

    // Get sales by category
    const salesByCategoryData = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: {
        subtotal: true,
      },
    });

    const categoryMap = new Map<number, { name: string; sales: number }>();
    for (const item of salesByCategoryData) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { category: true },
      });
      if (product) {
        const existing = categoryMap.get(product.categoryId) || {
          name: product.category.name,
          sales: 0,
        };
        existing.sales += Number(item._sum.subtotal || 0);
        categoryMap.set(product.categoryId, existing);
      }
    }

    const totalCategorySales = Array.from(categoryMap.values()).reduce(
      (sum, cat) => sum + cat.sales,
      0
    );

    const salesByCategory = Array.from(categoryMap.entries()).map(([categoryId, data]) => ({
      categoryId,
      categoryName: data.name,
      sales: data.sales,
      percentage: totalCategorySales > 0 ? (data.sales / totalCategorySales) * 100 : 0,
    }));

    // Get recent orders
    const recentOrders = currentMonthOrders.slice(0, 10).map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      createdAt: order.createdAt,
    }));

    // Conversion rate (orders / visitors)
    const conversionRate = totalVisitors > 0 ? (totalOrders / totalVisitors) * 100 : 0;

    const dashboardData: DashboardData = {
      totalSales,
      totalOrders,
      conversionRate: Math.round(conversionRate * 10) / 10,
      totalVisitors,
      salesChange: Math.round(salesChange * 10) / 10,
      ordersChange: Math.round(ordersChange * 10) / 10,
      conversionChange: 1.9, // Placeholder
      visitorsChange: -25, // Placeholder
      topProducts,
      salesByCategory,
      recentOrders,
    };

    logAction("ANALYTICS", "Viewed dashboard", request, {
      TotalSales: totalSales,
      TotalOrders: totalOrders,
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    const response: ApiResponse<DashboardData> = {
      message: "Dashboard data retrieved successfully",
      data: dashboardData,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("ANALYTICS", error, request, {
      Operation: "Dashboard",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to retrieve dashboard data",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
