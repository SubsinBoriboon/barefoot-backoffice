import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/app/middleware/auth";
import { AddOrderItemsRequest } from "@/app/types/api/orders";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";

// POST /api/orders/:id/items - Add items to order
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = requireAuth(request);

    if (!auth?.ok) {
      return auth?.response;
    }

    const userId = auth?.user?.id;
    const isAdmin = auth?.user?.role === "ADMIN";

    if (!userId) {
      const response: ApiResponse<null> = {
        message: "Unauthorized",
        error: "User ID is required",
        data: null,
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Only admins can add items to existing orders
    if (!isAdmin) {
      const response: ApiResponse<null> = {
        message: "Forbidden",
        error: "Only admins can add items to orders",
        data: null,
      };
      return NextResponse.json(response, { status: 403 });
    }

    const { id } = await params;
    const orderId = parseInt(id);

    if (isNaN(orderId)) {
      const response: ApiResponse<null> = {
        message: "Invalid order ID",
        error: "Order ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const body: AddOrderItemsRequest = await request.json();
    const { items } = body;

    if (!items || items.length === 0) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "Items are required",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      const response: ApiResponse<null> = {
        message: "Order not found",
        error: "The specified order does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Only allow adding items to pending orders
    if (order.status !== "PENDING") {
      const response: ApiResponse<null> = {
        message: "Cannot add items",
        error: "Items can only be added to pending orders",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Process items and create order items
    const orderItemsData = await prisma.$transaction(async (tx: any) => {
      const newOrderItems = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: {
            translations: {
              where: { locale: "en" },
              take: 1,
            },
            variants: item.productVariantId
              ? {
                where: { id: item.productVariantId },
              }
              : false,
          },
        });

        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        const variant = item.productVariantId ? product.variants?.[0] : null;

        if (item.productVariantId && !variant) {
          throw new Error(
            `Product variant ${item.productVariantId} not found`
          );
        }

        // Check stock
        if (variant && variant.stockQuantity < item.quantity) {
          throw new Error(
            `Insufficient stock for variant ${item.productVariantId}`
          );
        }

        const translation = product.translations[0];
        const unitPrice =
          Number(product.basePrice) +
          (variant ? Number(variant.priceAdjustment) : 0);

        const orderItem = await tx.orderItem.create({
          data: {
            orderId,
            productId: item.productId,
            productVariantId: item.productVariantId || null,
            productName: translation?.name || "Product",
            variantDetails: variant
              ? `${variant.color} - ${variant.size}`
              : "Standard",
            unitPrice,
            quantity: item.quantity,
            isPreorder: variant?.isPreorder || false,
            estimatedShipDate: variant?.estimatedShipDate || null,
            subtotal: unitPrice * item.quantity,
          },
          include: {
            product: {
              include: {
                translations: {
                  where: { locale: "en" },
                  take: 1,
                },
              },
            },
            productVariant: true,
          },
        });

        newOrderItems.push(orderItem);
      }

      // Recalculate order totals
      const allOrderItems = await tx.orderItem.findMany({
        where: { orderId },
      });

      const newSubtotal = allOrderItems.reduce(
        (sum: number, item: any) => sum + Number(item.subtotal),
        0
      );

      const newTotalAmount =
        newSubtotal -
        Number(order.discountAmount) +
        Number(order.shippingFee) +
        Number(order.taxAmount);

      await tx.order.update({
        where: { id: orderId },
        data: {
          subtotal: newSubtotal,
          totalAmount: newTotalAmount,
        },
      });

      return newOrderItems;
    });

    const response: ApiResponse<typeof orderItemsData> = {
      message: "Items added to order successfully",
      data: orderItemsData,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("Add order items error:", error);
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Failed to add items to order",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
