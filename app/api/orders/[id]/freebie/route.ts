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

    // Fetch existing order to check previous freebie and status
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!existingOrder) {
      return NextResponse.json({
        message: "Order not found",
        error: "Not Found",
        data: null,
      }, { status: 404 });
    }

    // Do not allow freebie updates if already shipped or beyond
    const uneditableStatuses = ["SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
    if (uneditableStatuses.includes(existingOrder.status)) {
      return NextResponse.json({
        message: "Order cannot be edited",
        error: "This order has already been shipped, delivered, or is finalized",
        data: null,
      }, { status: 400 });
    }

    // Identify old variantId from JSON if any
    let oldVariantId: number | null = null;
    let oldQuantity = 1;
    if (existingOrder.freebie) {
      try {
        const parsed = JSON.parse(existingOrder.freebie);
        if (parsed.variantId) oldVariantId = parseInt(parsed.variantId);
        if (parsed.quantity) oldQuantity = parseInt(parsed.quantity);
      } catch (e) {
        // legacy manual string, ignore
      }
    }

    // Identify new variantId from JSON if any
    let newVariantId: number | null = null;
    let newQuantity = 1;
    if (freebie) {
      try {
        const parsed = JSON.parse(freebie);
        if (parsed.variantId) newVariantId = parseInt(parsed.variantId);
        if (parsed.quantity) newQuantity = parseInt(parsed.quantity);
      } catch (e) {
        // legacy manual string, ignore
      }
    }

    let finalOrder;

    // Use transaction if we need to update stock
    if (oldVariantId !== newVariantId || oldQuantity !== newQuantity) {
      const queries: any[] = [];
      
      if (oldVariantId === newVariantId) {
        if (oldVariantId) {
          const netChange = oldQuantity - newQuantity;
          if (netChange > 0) {
            queries.push(
              prisma.productVariant.update({
                where: { id: oldVariantId },
                data: { stockQuantity: { increment: netChange } },
              })
            );
          } else if (netChange < 0) {
            queries.push(
              prisma.productVariant.update({
                where: { id: oldVariantId },
                data: { stockQuantity: { decrement: -netChange } },
              })
            );
          }
        }
      } else {
        // Restore old stock
        if (oldVariantId) {
          queries.push(
            prisma.productVariant.update({
              where: { id: oldVariantId },
              data: { stockQuantity: { increment: oldQuantity } },
            })
          );
        }
        
        // Deduct new stock
        if (newVariantId) {
          queries.push(
            prisma.productVariant.update({
              where: { id: newVariantId },
              data: { stockQuantity: { decrement: newQuantity } },
            })
          );
        }
      }

      // Update Order freebie
      queries.push(
        prisma.order.update({
          where: { id: orderId },
          data: { freebie: freebie || null }
        })
      );

      const results = await prisma.$transaction(queries);
      finalOrder = results[results.length - 1]; // get the output of the last query (order update)

    } else {
      // Just update the order freebie string
      finalOrder = await prisma.order.update({
        where: { id: orderId },
        data: { freebie: freebie || null }
      });
    }

    logAction("ORDER_FREEBIE_UPDATE", `Updated freebie for order ${finalOrder.orderNumber}`, request, {
      OrderID: orderId,
      freebie,
    });

    return NextResponse.json({
      message: "Freebie updated successfully",
      data: finalOrder,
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
