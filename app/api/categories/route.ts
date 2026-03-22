import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import {
  CreateCategoryRequest,
} from "@/app/types/api/categories";
import { ApiResponse } from "@/app/types/api/response";
import { isPrismaUniqueError, PrismaError } from "@/utils/error";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// GET /api/categories - Get all categories
export async function GET(request: NextRequest) {
  try {
    const auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = { isActive: true };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }

    const categories = await prisma.category.findMany({
      where,
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({
      message: "Categories retrieved successfully",
      data: categories,
    }, { status: 200 });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json({
      message: "Internal server error",
      error: "Failed to retrieve categories",
      data: null,
    }, { status: 500 });
  }
}

// POST /api/categories
/**
 * @swagger
 * /api/categories:
 *   post:
 *     tags:
 *       - Categories
 *     description: Create a new category (Admin only)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - slug
 *               - gender
 *               - type
 *             properties:
 *               name:
 *                 type: string
 *               slug:
 *                 type: string
 *               description:
 *                 type: string
 *               gender:
 *                 type: string
 *                 enum: [MEN, WOMEN, UNISEX, KIDS]
 *               type:
 *                 type: string
 *                 enum: [SHOES, APPAREL, ACCESSORIES]
 *               sortOrder:
 *                 type: integer
 *               isActive:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Category created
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

    const body: CreateCategoryRequest = await request.json();
    const { name, slug, description, gender, type, sortOrder, isActive, imgUrl } = body;

    // Validation
    if (!name || !slug || !gender || !type) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "Name, slug, gender, and type are required",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const existingCategory = await prisma.category.findUnique({
      where: { slug },
    });

    if (existingCategory) {
      const response: ApiResponse<null> = {
        message: "Category with this slug already exists",
        error: "Duplicate slug",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description: description || null,
        gender,
        type,
        sortOrder: sortOrder || 0,
        isActive: isActive !== undefined ? isActive : true,
        imgUrl: imgUrl || null,
      },
    });

    // Log category creation
    logAction("CATEGORY", "Created", request, {
      CategoryID: category.id,
      Name: name,
      Slug: slug,
      Gender: gender,
      Type: type,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof category> = {
      message: "Category created successfully",
      data: category,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    logErrorWithContext("CATEGORY", error, request, {
      Operation: "Create",
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });

    if (isPrismaUniqueError(error as PrismaError)) {
      const response: ApiResponse<null> = {
        message: "Category slug must be unique",
        error: "Duplicate key",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to create category",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
