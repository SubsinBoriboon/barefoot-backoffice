import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { UpdateProductRequest } from "@/app/types/api/products";
import { ApiResponse } from "@/app/types/api/response";
import { Prisma } from "@prisma/client";
import { isPrismaUniqueError, PrismaError } from "@/utils/error";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// GET /api/products/:id - Get a single product
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    const productId = parseInt(id);

    if (isNaN(productId)) {
      return NextResponse.json({
        message: "Invalid product ID",
        error: "Product ID must be a valid number",
        data: null,
      }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
        translations: true,
        images: {
          orderBy: { sortOrder: "asc" },
        },
        videos: {
          orderBy: { sortOrder: "asc" },
        },
        variants: {
          where: { isActive: true },
        },
        activities: true,
        productType: true,
      },
    });

    if (!product) {
      return NextResponse.json({
        message: "Product not found",
        error: "The specified product does not exist",
        data: null,
      }, { status: 404 });
    }

    return NextResponse.json({
      message: "Product retrieved successfully",
      data: product,
    }, { status: 200 });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({
      message: "Internal server error",
      error: "Failed to retrieve product",
      data: null,
    }, { status: 500 });
  }
}

// PUT /api/products/:id - Update a product
/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     tags:
 *       - Products
 *     description: Update a product (Admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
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
 *       200:
 *         description: Product updated
 *       404:
 *         description: Not found
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let productId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    productId = parseInt(id);

    if (isNaN(productId)) {
      const response: ApiResponse<null> = {
        message: "Invalid product ID",
        error: "Product ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const body: UpdateProductRequest = await request.json();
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

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
      include: { translations: true },
    });

    if (!existingProduct) {
      const response: ApiResponse<null> = {
        message: "Product not found",
        error: "The specified product does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // If categoryId is being changed, check if new category exists
    if (categoryId && categoryId !== existingProduct.categoryId) {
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
    }

    // If slug is being changed, check if new slug already exists
    if (slug && slug !== existingProduct.slug) {
      const slugExists = await prisma.product.findFirst({
        where: { 
          slug,
          NOT: { id: productId }
        },
      });

      if (slugExists) {
        const response: ApiResponse<null> = {
          message: "Product with this slug already exists",
          error: "Duplicate slug",
          data: null,
        };
        return NextResponse.json(response, { status: 400 });
      }
    }

    // If SKU is being changed, check if new SKU already exists
    if (sku && sku !== existingProduct.sku) {
      const skuExists = await prisma.product.findFirst({
        where: { 
          sku,
          NOT: { id: productId }
        },
      });

      if (skuExists) {
        const response: ApiResponse<null> = {
          message: "Product with this SKU already exists",
          error: "Duplicate SKU",
          data: null,
        };
        return NextResponse.json(response, { status: 400 });
      }
    }

    // Prepare update data
    const updateData: Prisma.ProductUpdateInput = {
      ...(categoryId && { categoryId }),
      ...(slug && { slug }),
      ...(sku && { sku }),
      ...(basePrice !== undefined && { basePrice }),
      ...(gender && { gender }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(isBestseller !== undefined && { isBestseller }),
      ...(isNewArrival !== undefined && { isNewArrival }),
      ...(isActive !== undefined && { isActive }),
      ...(status && { status }),
      ...(activityIds !== undefined && {
        activities: {
          set: activityIds.map((id: number) => ({ id })),
        },
      }),
      ...(insoleThickness && { insoleThickness }),
      ...(productTypeId !== undefined && { productTypeId: productTypeId || null }),
    };

    // Update Variants if provided
    if (variants && variants.length > 0) {
      await prisma.productVariant.deleteMany({
        where: { productId },
      });

      updateData.variants = {
        create: variants.map((v: any) => ({
          color: v.color,
          size: v.size,
          variantSku: v.variantSku || `${sku || existingProduct.sku}-${v.color}-${v.size}`,
          stockQuantity: v.stockQuantity,
          barcode: v.barcode || null,
          isActive: v.isActive !== undefined ? v.isActive : true,
          isPreorder: v.isPreorder || false,
          estimatedShipDate: v.isPreorder && v.estimatedShipDate ? new Date(v.estimatedShipDate) : null,
        })),
      };
    }

    // Update Images if provided
    if (images && images.length > 0) {
      await prisma.productImage.deleteMany({
        where: { productId },
      });

      updateData.images = {
        create: images.map((img: any) => ({
          imageUrl: img.imageUrl,
          color: img.color,
          sortOrder: img.sortOrder || 0,
          imageType: img.imageType || "GALLERY",
        })),
      };
    }

    // Update translations if provided
    if (translations && translations.length > 0) {
      // Validate required locales
      const locales = translations.map((t) => t.locale);
      const requiredLocales = ["th", "en"];
      const missingLocales = requiredLocales.filter(
        (loc) => !locales.includes(loc)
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

      // Delete existing translations
      await prisma.productTranslation.deleteMany({
        where: { productId },
      });

      // Create new translations
      updateData.translations = {
        create: translations.map((t) => ({
          locale: t.locale,
          name: t.name,
          descriptionFeel: t.descriptionFeel,
          descriptionSpecs: t.descriptionSpecs,
          descriptionBenefits: t.descriptionBenefits,
          descriptionCare: t.descriptionCare,
        })),
      };
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data: updateData,
      include: {
        category: true,
        translations: true,
        productType: true,
        activities: true,
        images: {
          orderBy: { sortOrder: "asc" },
        },
        videos: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    // Log product update
    const productName = product.translations[0]?.name || "Unknown";
    logAction("PRODUCT", "Updated", request, {
      ProductID: productId,
      SKU: product.sku,
      Name: productName,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof product> = {
      message: "Product updated successfully",
      data: product,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PRODUCT", error, request, {
      Operation: "Update",
      ProductID: productId,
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
      error: "Failed to update product",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/products/:id - Delete a product
/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     tags:
 *       - Products
 *     description: Delete a product (Admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Product deleted
 *       400:
 *         description: Cannot delete (e.g. has orders)
 *       404:
 *         description: Not found
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let productId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    productId = parseInt(id);

    if (isNaN(productId)) {
      const response: ApiResponse<null> = {
        message: "Invalid product ID",
        error: "Product ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        translations: true,
        _count: {
          select: {
            orderItems: true,
          },
        },
      },
    });

    if (!existingProduct) {
      const response: ApiResponse<null> = {
        message: "Product not found",
        error: "The specified product does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if product has order items
    if (existingProduct._count.orderItems > 0) {
      const response: ApiResponse<null> = {
        message: "Cannot delete product with existing orders",
        error: "Product has dependent order items",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Log product deletion before deleting
    const productName = existingProduct.translations?.[0]?.name || "Unknown";
    const productSku = existingProduct.sku;

    // Delete product (will cascade delete images, videos, variants, and cart items)
    await prisma.product.delete({
      where: { id: productId },
    });

    // Log product deletion
    logAction("PRODUCT", "Deleted", request, {
      ProductID: productId,
      SKU: productSku,
      Name: productName,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<null> = {
      message: "Product deleted successfully",
      data: null,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("PRODUCT", error, request, {
      Operation: "Delete",
      ProductID: productId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to delete product",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
