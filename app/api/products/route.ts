import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";

import {
  CreateProductRequest,
  ProductQueryParams,
  PaginatedResponse,
} from "@/app/types/api/products";
import { ApiResponse } from "@/app/types/api/response";
import { isPrismaUniqueError, PrismaError } from "@/utils/error";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// GET /api/products
/**
 * @swagger
 * /api/products:
 *   get:
 *     tags:
 *       - Products
 *     description: Get list of products with filtering and pagination (Admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: isFeatured
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: isBestseller
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: isNewArrival
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: locale
 *         schema:
 *           type: string
 *           default: en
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
 *         description: List of products with pagination
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
// GET /api/products
export async function GET(request: NextRequest) {
  let auth;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // all, lowStock, outOfStock, published, offline
    const search = searchParams.get("search");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const locale = searchParams.get("locale") || "en";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10")));
    
    const targetLocale = locale;

    // Build base where clause
    const where: Prisma.ProductWhereInput = {};

    // Filter by Status directly in DB
    if (status === 'published') {
      where.status = 'PUBLISHED';
    } else if (status === 'offline') {
      where.status = 'OFFLINE';
    } else if (status === 'draft') {
      where.status = 'DRAFT';
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    // Search by SKU or translations
    if (search) {
      where.OR = [
        { sku: { contains: search, mode: "insensitive" } },
        {
          translations: {
            some: {
              name: { contains: search, mode: "insensitive" },
            },
          },
        },
      ];
    }

    // Special handling for Stock-based filters (Low Stock, Out of Stock)
    // We need to fetch more items to filter them in memory effectively if we can't do it in DB easily
    // For now, let's fetch matching active/search products and then filter by stock
    // Note: Pagination with memory filtering is tricky. 
    // Ideally, we should use Database Raw Query or Aggregate for this.
    // For simplicity in this iteration: 
    // 1. If filtering by stock, we might need to fetch all matching products (limitless) then filter & paginate manually.
    // WARNING: This is not performant for huge datasets, but okay for typical backoffice < few thousand products.
    
    const needsStockFiltering = status === 'lowStock' || status === 'outOfStock';
    
    // Get all products matching basic criteria
    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        productType: true,
        translations: {
          where: { locale: targetLocale },
        },
        images: {
          orderBy: { sortOrder: "asc" },
          take: 1,
        },
        variants: {
          where: { isActive: true },
        },
        _count: {
          select: {
            variants: true,
            reviews: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Calculate stock and determine status
    let processedProducts = products.map((product) => {
      const totalStock = product.variants.reduce(
        (sum, variant) => sum + variant.stockQuantity,
        0
      );
      
      let computedStatus = 'published';
      if (product.status === 'DRAFT') computedStatus = 'draft';
      else if (product.status === 'OFFLINE') computedStatus = 'offline';
      else if (totalStock === 0) computedStatus = 'outOfStock';
      else if (totalStock < 5) computedStatus = 'lowStock';
      
      return {
        ...product,
        totalStock,
        computedStatus,
      };
    });

    // Apply Stock Filters in Memory
    if (status && status !== 'all') {
      processedProducts = processedProducts.filter(p => {
        if (status === 'published') return p.computedStatus === 'published' || p.computedStatus === 'lowStock';
        if (status === 'offline') return p.computedStatus === 'offline';
        if (status === 'draft') return p.computedStatus === 'draft';
        if (status === 'lowStock') return p.computedStatus === 'lowStock';
        if (status === 'outOfStock') return p.computedStatus === 'outOfStock';
        return true;
      });
      
      // Removed redundant re-mapping logic that caused type error. 
      // We already calculated computedStatus in the first map.
      // Prior logic was double-mapping and introduced 'derivedStatus' causing conflict.
    }

    const totalCount = processedProducts.length;
    const totalPages = Math.ceil(totalCount / limit);
    const paginatedProducts = processedProducts.slice((page - 1) * limit, page * limit);

    // Log admin action
    logAction("PRODUCT", "Listed products", request, {
      ProductCount: paginatedProducts.length,
      Page: page,
      Limit: limit,
      Status: status,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<PaginatedResponse<typeof paginatedProducts[0]>> = {
      message: "Products retrieved successfully",
      data: {
        items: paginatedProducts,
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
    logErrorWithContext("PRODUCT", error, request, {
      Operation: "List",
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to retrieve products",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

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
      gender,
      isFeatured,
      isBestseller,
      isNewArrival,
      isActive,
      status,
      activityIds,
      insoleThickness,
      productTypeId,
      variants,
      images,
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
      if (!translation.name) {
        const response: ApiResponse<null> = {
          message: "Validation error",
          error: `Translation for locale '${translation.locale}' is missing required field: name`,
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

    // Create product with translations and variants
    const product = await prisma.product.create({
      data: {
        categoryId,
        slug,
        sku,
        basePrice,
        gender: gender || 'UNISEX',
        isFeatured: isFeatured || false,
        isBestseller: isBestseller || false,
        isNewArrival: isNewArrival || false,
        isActive: isActive !== undefined ? isActive : (status === 'PUBLISHED'),
        status: status || 'DRAFT',
        insoleThickness: insoleThickness || null,
        productTypeId: productTypeId || null,
        translations: {
          create: translations.map((t: any) => ({
            locale: t.locale,
            name: t.name,
            descriptionFeel: t.descriptionFeel,
            descriptionSpecs: t.descriptionSpecs,
            descriptionBenefits: t.descriptionBenefits,
            descriptionCare: t.descriptionCare || null,
          })),
        },
        activities: activityIds && activityIds.length > 0 ? {
          connect: activityIds.map((id: number) => ({ id })),
        } : undefined,
        variants: variants && variants.length > 0 ? {
          create: variants.map((v: any) => ({
            color: v.color,
            size: v.size,
            variantSku: v.variantSku || `${sku}-${v.color}-${v.size}`,
            stockQuantity: v.stockQuantity || 0,
            priceAdjustment: v.priceAdjustment || 0,
            barcode: v.barcode || null,
            isActive: v.isActive !== undefined ? v.isActive : true,
            isPreorder: v.isPreorder || false,
            estimatedShipDate: v.isPreorder && v.estimatedShipDate ? new Date(v.estimatedShipDate) : null,
          })),
        } : undefined,
        images: images && images.length > 0 ? {
          create: images.map((img, index) => ({
            imageUrl: img.imageUrl,
            imageType: img.imageType || 'GALLERY',
            color: img.color || null,
            sortOrder: img.sortOrder !== undefined ? img.sortOrder : index,
          }))
        } : undefined,
      },
      include: {
        category: true,
        translations: true,
        variants: true,
        images: true,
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
