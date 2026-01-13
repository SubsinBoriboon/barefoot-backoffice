import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";

import {
  CreateProductRequest,
} from "@/app/types/api/products";
import { ApiResponse } from "@/app/types/api/response";
import { isPrismaUniqueError, PrismaError } from "@/utils/error";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// POST /api/products
/**
 * @swagger
 * /api/products:
 *   post:
 *     tags:
 *       - Products
 *     description: Create a new product (Admin only)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - categoryId
 *               - translations
 *               - slug
 *               - sku
 *               - basePrice
 *             properties:
 *               categoryId:
 *                 type: integer
 *               slug:
 *                 type: string
 *               sku:
 *                 type: string
 *               basePrice:
 *                 type: number
 *               isFeatured:
 *                 type: boolean
 *               isBestseller:
 *                 type: boolean
 *               isNewArrival:
 *                 type: boolean
 *               isActive:
 *                 type: boolean
 *               translations:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     locale:
 *                       type: string
 *                     name:
 *                       type: string
 *                     descriptionFeel:
 *                       type: string
 *                     descriptionSpecs:
 *                       type: string
 *                     descriptionBenefits:
 *                       type: string
 *     responses:
 *       201:
 *         description: Product created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
export async function POST(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);

    if (!auth?.ok) {
      return auth?.response;
    }

    const body: CreateProductRequest = await request.json();
    const {
      categoryId,
      translations,
      slug,
      sku,
      basePrice,
      isFeatured,
      isBestseller,
      isNewArrival,
      isActive,
      activityIds,
    } = body;

    // Validation
    if (
      !categoryId ||
      !translations ||
      translations.length === 0 ||
      !slug ||
      !sku ||
      basePrice === undefined
    ) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "All required fields must be provided, including translations",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // ตรวจสอบว่ามี locale ที่จำเป็น (th, en)
    const locales = translations.map((t) => t.locale);
    const requiredLocales = ["th", "en"];
    const missingLocales = requiredLocales.filter(
      (locale) => !locales.includes(locale)
    );

    if (missingLocales.length > 0) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: `Missing required locales: ${missingLocales.join(", ")}`,
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Validate each translation has required fields
    for (const translation of translations) {
      if (
        !translation.name ||
        !translation.descriptionFeel ||
        !translation.descriptionSpecs ||
        !translation.descriptionBenefits
      ) {
        const response: ApiResponse<null> = {
          message: "Validation error",
          error: `Translation for locale '${translation.locale}' is missing required fields`,
          data: null,
        };
        return NextResponse.json(response, { status: 400 });
      }
    }

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      const response: ApiResponse<null> = {
        message: "Category not found",
        error: "The specified category does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if slug already exists
    const existingProduct = await prisma.product.findUnique({
      where: { slug },
    });

    if (existingProduct) {
      const response: ApiResponse<null> = {
        message: "Product with this slug already exists",
        error: "Duplicate slug",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if SKU already exists
    const existingSku = await prisma.product.findUnique({
      where: { sku },
    });

    if (existingSku) {
      const response: ApiResponse<null> = {
        message: "Product with this SKU already exists",
        error: "Duplicate SKU",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Create product with translations
    const product = await prisma.product.create({
      data: {
        categoryId,
        slug,
        sku,
        basePrice,
        isFeatured: isFeatured || false,
        isBestseller: isBestseller || false,
        isNewArrival: isNewArrival || false,
        isActive: isActive !== undefined ? isActive : true,
        translations: {
          create: translations.map((t) => ({
            locale: t.locale,
            name: t.name,
            descriptionFeel: t.descriptionFeel,
            descriptionSpecs: t.descriptionSpecs,
            descriptionBenefits: t.descriptionBenefits,
          })),
        },
        activities: activityIds && activityIds.length > 0 ? {
          connect: activityIds.map((id) => ({ id })),
        } : undefined,
      },
      include: {
        category: true,
        translations: true,
      },
    });

    // Log product creation
    const productName = translations.find((t) => t.locale === "en")?.name || translations[0]?.name || "Unknown";
    logAction("PRODUCT", "Created", request, {
      ProductID: product.id,
      SKU: sku,
      Name: productName,
      CategoryID: categoryId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
      userRole: auth?.ok ? auth.user.role : undefined,
    });

    const response: ApiResponse<typeof product> = {
      message: "Product created successfully",
      data: product,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    logErrorWithContext("PRODUCT", error, request, {
      Operation: "Create",
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });

    if (isPrismaUniqueError(error as PrismaError)) {
      const response: ApiResponse<null> = {
        message: "Product slug or SKU must be unique",
        error: "Duplicate key",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to create product",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
