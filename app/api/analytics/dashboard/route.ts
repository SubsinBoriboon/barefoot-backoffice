import { NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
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
  dailySales: Array<{
    date: string;
    day: number;
    sales: number;
    orders: number;
  }>;
  hourlySales: Array<{
    hour: number;
    sales: number;
    orders: number;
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

    // Get date ranges from query params or use defaults
    const searchParams = request.nextUrl.searchParams;
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');

    const now = new Date();
    const startDate = startDateParam ? new Date(startDateParam) : new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = endDateParam ? new Date(endDateParam) : new Date();
    
    // For comparison (previous period)
    const periodDiff = endDate.getTime() - startDate.getTime();
    const startOfLastPeriod = new Date(startDate.getTime() - periodDiff);
    const endOfLastPeriod = new Date(startDate.getTime() - 1);

    const PAID_STATUSES: OrderStatus[] = [OrderStatus.CONFIRMED, OrderStatus.PROCESSING, OrderStatus.SHIPPED, OrderStatus.DELIVERED];

    // Get orders in current period
    const currentPeriodOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: { in: PAID_STATUSES },
      },
      select: {
        id: true,
        totalAmount: true,
        orderNumber: true,
        status: true,
        createdAt: true,
      },
    });

    // Get orders in last period for comparison
    const lastPeriodOrders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startOfLastPeriod,
          lte: endOfLastPeriod,
        },
        status: { in: PAID_STATUSES },
      },
      select: {
        totalAmount: true,
      },
    });

    // Calculate totals
    const totalSales = currentPeriodOrders.reduce(
      (sum: number, order: any) => sum + Number(order.totalAmount),
      0
    );
    const totalOrders = currentPeriodOrders.length;

    const lastMonthSales = lastPeriodOrders.reduce(
      (sum: number, order: any) => sum + Number(order.totalAmount),
      0
    );
    const lastMonthOrderCount = lastPeriodOrders.length;

    // Calculate changes
    const salesChange = lastMonthSales > 0
      ? ((totalSales - lastMonthSales) / lastMonthSales) * 100
      : 0;
    const ordersChange = lastMonthOrderCount > 0
      ? ((totalOrders - lastMonthOrderCount) / lastMonthOrderCount) * 100
      : 0;

    // Total unique visitors = sum of viewCount across all products
    const viewCountResult = await prisma.product.aggregate({ _sum: { viewCount: true } });
    const totalVisitors = viewCountResult._sum.viewCount || 0;

    const currentPeriodOrderIds = currentPeriodOrders.map((o: any) => o.id);

    // Get top 5 selling products (paid orders only, within period)
    const topProductsData = currentPeriodOrderIds.length > 0 ? await prisma.orderItem.groupBy({
      by: ["productId"],
      where: { orderId: { in: currentPeriodOrderIds } },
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
    }) : [];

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

    // Get sales by category (paid orders only, within period)
    const salesByCategoryData = currentPeriodOrderIds.length > 0 ? await prisma.orderItem.groupBy({
      by: ["productId"],
      where: { orderId: { in: currentPeriodOrderIds } },
      _sum: {
        subtotal: true,
      },
    }) : [];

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
    const recentOrders = currentPeriodOrders.slice(0, 10).map((order: any) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      createdAt: order.createdAt,
    }));

    // Generate daily sales data (last 14 days)
    const dailySalesMap = new Map<string, { sales: number; orders: number }>();
    const last14Days: Date[] = [];
    for (let i = 13; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const dateKey = date.toISOString().split('T')[0];
      last14Days.push(date);
      dailySalesMap.set(dateKey, { sales: 0, orders: 0 });
    }

    // Get orders for last 14 days
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const recentPeriodOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: fourteenDaysAgo },
        status: { in: PAID_STATUSES },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
    });

    // Aggregate by day
    for (const order of recentPeriodOrders) {
      const dateKey = order.createdAt.toISOString().split('T')[0];
      const existing = dailySalesMap.get(dateKey);
      if (existing) {
        existing.sales += Number(order.totalAmount);
        existing.orders += 1;
      }
    }

    const dailySales = last14Days.map((date) => {
      const dateKey = date.toISOString().split('T')[0];
      const data = dailySalesMap.get(dateKey) || { sales: 0, orders: 0 };
      return {
        date: dateKey,
        day: date.getDate(),
        sales: data.sales,
        orders: data.orders,
      };
    });

    // Generate hourly sales data (today)
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const hourlySalesMap = new Map<number, { sales: number; orders: number }>();
    for (let h = 0; h < 24; h++) {
      hourlySalesMap.set(h, { sales: 0, orders: 0 });
    }

    const todayOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: todayStart },
        status: { in: PAID_STATUSES },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
    });

    for (const order of todayOrders) {
      const hour = order.createdAt.getHours();
      const existing = hourlySalesMap.get(hour);
      if (existing) {
        existing.sales += Number(order.totalAmount);
        existing.orders += 1;
      }
    }

    const hourlySales = Array.from(hourlySalesMap.entries()).map(([hour, data]) => ({
      hour,
      sales: data.sales,
      orders: data.orders,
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
      conversionChange: 0,
      visitorsChange: 0,
      topProducts,
      salesByCategory,
      recentOrders,
      dailySales,
      hourlySales,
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
