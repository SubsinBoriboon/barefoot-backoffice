import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { UpdateCategoryRequest } from "@/app/types/api/categories";
import { ApiResponse } from "@/app/types/api/response";
import { isPrismaUniqueError, PrismaError } from "@/utils/error";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// PUT /api/categories/:id - Update a category
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let categoryId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    categoryId = parseInt(id);

    if (isNaN(categoryId)) {
      const response: ApiResponse<null> = {
        message: "Invalid category ID",
        error: "Category ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const body: UpdateCategoryRequest = await request.json();
    const { name, slug, description, gender, type, sortOrder, isActive, imgUrl } = body;

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!existingCategory) {
      const response: ApiResponse<null> = {
        message: "Category not found",
        error: "The specified category does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // If slug is being changed, check if new slug already exists
    if (slug && slug !== existingCategory.slug) {
      const slugExists = await prisma.category.findUnique({
        where: { slug },
      });

      if (slugExists) {
        const response: ApiResponse<null> = {
          message: "Category with this slug already exists",
          error: "Duplicate slug",
          data: null,
        };
        return NextResponse.json(response, { status: 400 });
      }
    }

    const category = await prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(name && { name }),
        ...(slug && { slug }),
        ...(description !== undefined && { description }),
        ...(gender && { gender }),
        ...(type && { type }),
        ...(sortOrder !== undefined && { sortOrder }),
        ...(isActive !== undefined && { isActive }),
        ...(imgUrl !== undefined && { imgUrl }),
      },
    });

    // Log category update
    logAction("CATEGORY", "Updated", request, {
      CategoryID: categoryId,
      Name: category.name,
      Slug: category.slug,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof category> = {
      message: "Category updated successfully",
      data: category,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("CATEGORY", error, request, {
      Operation: "Update",
      CategoryID: categoryId,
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
      error: "Failed to update category",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/categories/:id - Delete a category
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let categoryId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    categoryId = parseInt(id);

    if (isNaN(categoryId)) {
      const response: ApiResponse<null> = {
        message: "Invalid category ID",
        error: "Category ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!existingCategory) {
      const response: ApiResponse<null> = {
        message: "Category not found",
        error: "The specified category does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if category has products
    if (existingCategory._count.products > 0) {
      const response: ApiResponse<null> = {
        message: "Cannot delete category with existing products",
        error: "Category has dependent products",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Log category deletion before deleting
    const categoryName = existingCategory.name;
    const categorySlug = existingCategory.slug;

    await prisma.category.delete({
      where: { id: categoryId },
    });

    // Log category deletion
    logAction("CATEGORY", "Deleted", request, {
      CategoryID: categoryId,
      Name: categoryName,
      Slug: categorySlug,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<null> = {
      message: "Category deleted successfully",
      data: null,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("CATEGORY", error, request, {
      Operation: "Delete",
      CategoryID: categoryId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to delete category",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
