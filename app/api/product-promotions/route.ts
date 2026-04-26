import { NextRequest, NextResponse } from "next/server";
import { DiscountType } from "@prisma/client";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// POST /api/product-promotions - Set/update product-level price promotion for selected products
export async function POST(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const {
      productIds,
      discountType,
      discountValue,
      validFrom,
      validUntil,
      isActive = true,
    }: {
      productIds: number[];
      discountType: DiscountType;
      discountValue: number;
      validFrom: string;
      validUntil: string;
      isActive?: boolean;
    } = body;

    if (!productIds?.length || !discountType || discountValue === undefined || !validFrom || !validUntil) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "productIds, discountType, discountValue, validFrom, validUntil are required",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Upsert promotion for each product
    const results = await prisma.$transaction(
      productIds.map((productId) =>
        prisma.productPromotion.upsert({
          where: { productId },
          create: {
            productId,
            discountType,
            discountValue,
            validFrom: new Date(validFrom),
            validUntil: new Date(validUntil),
            isActive,
          },
          update: {
            discountType,
            discountValue,
            validFrom: new Date(validFrom),
            validUntil: new Date(validUntil),
            isActive,
          },
        })
      )
    );

    logAction("PRODUCT_PROMOTION", "Set", request, {
      ProductIds: productIds.join(", "),
      DiscountType: discountType,
      DiscountValue: discountValue,
      userId: auth.user.id,
    });

    const response: ApiResponse<typeof results> = {
      message: `ตั้งค่าโปรโมชั่นให้ ${results.length} สินค้าเรียบร้อย`,
      data: results,
    };
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PRODUCT_PROMOTION", error, request, {
      Operation: "Set",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to set product promotions",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/product-promotions - Remove promotions from selected products
export async function DELETE(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { productIds }: { productIds: number[] } = body;

    if (!productIds?.length) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "productIds is required",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    await prisma.productPromotion.deleteMany({
      where: { productId: { in: productIds } },
    });

    logAction("PRODUCT_PROMOTION", "Removed", request, {
      ProductIds: productIds.join(", "),
      userId: auth.user.id,
    });

    const response: ApiResponse<null> = {
      message: `ลบโปรโมชั่นออกจาก ${productIds.length} สินค้าเรียบร้อย`,
      data: null,
    };
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PRODUCT_PROMOTION", error, request, {
      Operation: "Remove",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to remove product promotions",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
