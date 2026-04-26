import { NextRequest, NextResponse } from "next/server";
import { DiscountType, PromotionType } from "@prisma/client";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

interface PromotionProductInput {
  productId: number;
  minQuantity: number;
}

interface UpdatePromotionRequest {
  code?: string;
  name?: string;
  promotionType?: PromotionType;
  discountType?: DiscountType;
  discountValue?: number;
  minPurchaseAmount?: number;
  usageLimit?: number;
  validFrom?: string;
  validUntil?: string;
  isActive?: boolean;
  promotionProducts?: PromotionProductInput[];
}

// GET /api/promotions/:id - Get promotion by ID (Admin only)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let promotionId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    promotionId = parseInt(id);

    if (isNaN(promotionId)) {
      const response: ApiResponse<null> = {
        message: "Invalid promotion ID",
        error: "Promotion ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const promotion = await prisma.promotion.findUnique({
      where: { id: promotionId },
      include: {
        _count: {
          select: { orders: true },
        },
        promotionProducts: {
          include: {
            product: {
              include: {
                translations: { where: { locale: "th" }, take: 1 },
                images: { take: 1 },
              },
            },
          },
        },
      },
    });

    if (!promotion) {
      const response: ApiResponse<null> = {
        message: "Promotion not found",
        error: "The specified promotion does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    logAction("PROMOTION", "Viewed", request, {
      PromotionID: promotionId,
      Code: promotion.code,
      userId: auth.user.id,
    });

    const response: ApiResponse<typeof promotion> = {
      message: "Promotion retrieved successfully",
      data: promotion,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PROMOTION", error, request, {
      Operation: "Get Detail",
      PromotionID: promotionId,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to retrieve promotion",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/promotions/:id - Update promotion (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let promotionId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    promotionId = parseInt(id);

    if (isNaN(promotionId)) {
      const response: ApiResponse<null> = {
        message: "Invalid promotion ID",
        error: "Promotion ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const existingPromotion = await prisma.promotion.findUnique({
      where: { id: promotionId },
    });

    if (!existingPromotion) {
      const response: ApiResponse<null> = {
        message: "Promotion not found",
        error: "The specified promotion does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    const body: UpdatePromotionRequest = await request.json();

    // Check code uniqueness if updating
    if (body.code && body.code !== existingPromotion.code) {
      const codeExists = await prisma.promotion.findUnique({
        where: { code: body.code },
      });
      if (codeExists) {
        const response: ApiResponse<null> = {
          message: "Promotion code already exists",
          error: "Duplicate code",
          data: null,
        };
        return NextResponse.json(response, { status: 400 });
      }
    }

    const newPromotionType = body.promotionType ?? existingPromotion.promotionType;

    const updatedPromotion = await prisma.$transaction(async (tx) => {
      // If promotionProducts provided and type is PRODUCT, replace them
      if (body.promotionProducts !== undefined && newPromotionType === PromotionType.PRODUCT) {
        await tx.promotionProduct.deleteMany({ where: { promotionId } });
        if (body.promotionProducts.length > 0) {
          await tx.promotionProduct.createMany({
            data: body.promotionProducts.map((pp) => ({
              promotionId,
              productId: pp.productId,
              minQuantity: pp.minQuantity || 1,
            })),
          });
        }
      }
      // If switching away from PRODUCT type, remove all promotion products
      if (newPromotionType !== PromotionType.PRODUCT) {
        await tx.promotionProduct.deleteMany({ where: { promotionId } });
      }

      return tx.promotion.update({
        where: { id: promotionId },
        data: {
          code: body.code ?? existingPromotion.code,
          name: body.name ?? existingPromotion.name,
          promotionType: newPromotionType,
          discountType: body.discountType ?? existingPromotion.discountType,
          discountValue: body.discountValue ?? existingPromotion.discountValue,
          minPurchaseAmount: body.minPurchaseAmount ?? existingPromotion.minPurchaseAmount,
          usageLimit: body.usageLimit ?? existingPromotion.usageLimit,
          validFrom: body.validFrom ? new Date(body.validFrom) : existingPromotion.validFrom,
          validUntil: body.validUntil ? new Date(body.validUntil) : existingPromotion.validUntil,
          isActive: body.isActive ?? existingPromotion.isActive,
        },
        include: {
          promotionProducts: {
            include: {
              product: {
                include: {
                  translations: { where: { locale: "th" }, take: 1 },
                  images: { take: 1 },
                },
              },
            },
          },
        },
      });
    });

    logAction("PROMOTION", "Updated", request, {
      PromotionID: promotionId,
      Code: updatedPromotion.code,
      UpdatedFields: Object.keys(body).join(", "),
      userId: auth.user.id,
    });

    const response: ApiResponse<typeof updatedPromotion> = {
      message: "Promotion updated successfully",
      data: updatedPromotion,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PROMOTION", error, request, {
      Operation: "Update",
      PromotionID: promotionId,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to update promotion",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/promotions/:id - Delete promotion (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let promotionId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    promotionId = parseInt(id);

    if (isNaN(promotionId)) {
      const response: ApiResponse<null> = {
        message: "Invalid promotion ID",
        error: "Promotion ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const existingPromotion = await prisma.promotion.findUnique({
      where: { id: promotionId },
    });

    if (!existingPromotion) {
      const response: ApiResponse<null> = {
        message: "Promotion not found",
        error: "The specified promotion does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if promotion has been used
    const ordersUsingPromotion = await prisma.order.count({
      where: { promotionId },
    });

    if (ordersUsingPromotion > 0) {
      // Soft delete by deactivating
      await prisma.promotion.update({
        where: { id: promotionId },
        data: { isActive: false },
      });

      logAction("PROMOTION", "Deactivated (has orders)", request, {
        PromotionID: promotionId,
        Code: existingPromotion.code,
        OrdersUsing: ordersUsingPromotion,
        userId: auth.user.id,
      });

      const response: ApiResponse<null> = {
        message: "Promotion deactivated (cannot delete - has been used in orders)",
        data: null,
      };
      return NextResponse.json(response, { status: 200 });
    }

    await prisma.promotion.delete({
      where: { id: promotionId },
    });

    logAction("PROMOTION", "Deleted", request, {
      PromotionID: promotionId,
      Code: existingPromotion.code,
      userId: auth.user.id,
    });

    const response: ApiResponse<null> = {
      message: "Promotion deleted successfully",
      data: null,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PROMOTION", error, request, {
      Operation: "Delete",
      PromotionID: promotionId,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to delete promotion",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
