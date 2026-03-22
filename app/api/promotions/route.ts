import { NextRequest, NextResponse } from "next/server";
import { Prisma, DiscountType, PromotionType } from "@prisma/client";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import { PaginatedResponse } from "@/app/types/api/products";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

interface PromotionQueryParams {
  search?: string;
  isActive?: string;
  page?: string;
  limit?: string;
}

interface PromotionProductInput {
  productId: number;
  minQuantity: number;
}

interface CreatePromotionRequest {
  code: string;
  name: string;
  promotionType?: PromotionType;
  discountType: DiscountType;
  discountValue: number;
  minPurchaseAmount?: number;
  usageLimit?: number;
  validFrom: string;
  validUntil: string;
  isActive?: boolean;
  promotionProducts?: PromotionProductInput[];
}

// GET /api/promotions - Get all promotions (Admin only)
/**
 * @swagger
 * /api/promotions:
 *   get:
 *     tags:
 *       - Promotions
 *     description: Get list of promotions with pagination (Admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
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
 *         description: List of promotions with pagination
 *       401:
 *         description: Unauthorized
 */
export async function GET(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { searchParams } = new URL(request.url);
    const params: PromotionQueryParams = {
      search: searchParams.get("search") || undefined,
      isActive: searchParams.get("isActive") || undefined,
      page: searchParams.get("page") || "1",
      limit: searchParams.get("limit") || "10",
    };

    const page = Math.max(1, parseInt(params.page || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(params.limit || "10")));
    const skip = (page - 1) * limit;

    const where: Prisma.PromotionWhereInput = {};

    if (params.search) {
      where.OR = [
        { code: { contains: params.search, mode: "insensitive" } },
        { name: { contains: params.search, mode: "insensitive" } },
      ];
    }

    if (params.isActive !== undefined) {
      where.isActive = params.isActive === "true";
    }

    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    if (startDate || endDate) {
      if (startDate) {
        where.validFrom = { gte: new Date(startDate) };
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.validUntil = { lte: end };
      }
    }

    const totalCount = await prisma.promotion.count({ where });

    const promotions = await prisma.promotion.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    });

    const totalPages = Math.ceil(totalCount / limit);

    logAction("PROMOTION", "Listed promotions", request, {
      PromotionCount: promotions.length,
      Page: page,
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    const response: ApiResponse<PaginatedResponse<(typeof promotions)[0]>> = {
      message: "Promotions retrieved successfully",
      data: {
        items: promotions,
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
    logErrorWithContext("PROMOTION", error, request, {
      Operation: "List",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to retrieve promotions",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/promotions - Create new promotion (Admin only)
/**
 * @swagger
 * /api/promotions:
 *   post:
 *     tags:
 *       - Promotions
 *     description: Create a new promotion (Admin only)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *               - name
 *               - discountType
 *               - discountValue
 *               - validFrom
 *               - validUntil
 *             properties:
 *               code:
 *                 type: string
 *               name:
 *                 type: string
 *               discountType:
 *                 type: string
 *                 enum: [PERCENTAGE, FIXED_AMOUNT]
 *               discountValue:
 *                 type: number
 *               minPurchaseAmount:
 *                 type: number
 *               usageLimit:
 *                 type: integer
 *               validFrom:
 *                 type: string
 *                 format: date-time
 *               validUntil:
 *                 type: string
 *                 format: date-time
 *               isActive:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Promotion created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
export async function POST(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const body: CreatePromotionRequest = await request.json();
    const {
      code,
      name,
      promotionType = PromotionType.ORDER,
      discountType,
      discountValue,
      minPurchaseAmount = 0,
      usageLimit,
      validFrom,
      validUntil,
      isActive = true,
      promotionProducts = [],
    } = body;

    // Validation
    if (!code || !name || !discountType || discountValue === undefined || !validFrom || !validUntil) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "code, name, discountType, discountValue, validFrom, validUntil are required",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if code already exists
    const existingPromotion = await prisma.promotion.findUnique({
      where: { code },
    });

    if (existingPromotion) {
      const response: ApiResponse<null> = {
        message: "Promotion code already exists",
        error: "Duplicate code",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const promotion = await prisma.promotion.create({
      data: {
        code,
        name,
        promotionType,
        discountType,
        discountValue,
        minPurchaseAmount,
        usageLimit,
        validFrom: new Date(validFrom),
        validUntil: new Date(validUntil),
        isActive,
        ...(promotionType === PromotionType.PRODUCT && promotionProducts.length > 0
          ? {
              promotionProducts: {
                create: promotionProducts.map((pp) => ({
                  productId: pp.productId,
                  minQuantity: pp.minQuantity || 1,
                })),
              },
            }
          : {}),
      },
      include: {
        promotionProducts: {
          include: {
            product: {
              include: { translations: { where: { locale: "th" }, take: 1 } },
            },
          },
        },
      },
    });

    logAction("PROMOTION", "Created", request, {
      PromotionID: promotion.id,
      Code: code,
      Name: name,
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    const response: ApiResponse<typeof promotion> = {
      message: "Promotion created successfully",
      data: promotion,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    logErrorWithContext("PROMOTION", error, request, {
      Operation: "Create",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to create promotion",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
