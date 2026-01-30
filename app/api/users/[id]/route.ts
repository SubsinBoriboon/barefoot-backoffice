import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// GET /api/users/:id - Get user by ID (Admin only)
/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags:
 *       - Users
 *     description: Get user details by ID (Admin only)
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
 *         description: User details
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let userId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    userId = parseInt(id);

    if (isNaN(userId)) {
      const response: ApiResponse<null> = {
        message: "Invalid user ID",
        error: "User ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        taxId: true,
        imgUrl: true,
        role: true,
        emailVerifiedAt: true,
        footLengthCm: true,
        taxType: true,
        businessType: true,
        companyName: true,
        branch: true,
        createdAt: true,
        updatedAt: true,
        addresses: {
          orderBy: {
            isDefault: "desc",
          },
        },
        _count: {
          select: {
            orders: true,
            reviews: true,
            favorites: true,
          },
        },
      },
    });

    if (!user) {
      const response: ApiResponse<null> = {
        message: "User not found",
        error: "The specified user does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Log admin action
    logAction("USER", "Viewed user details", request, {
      TargetUserID: userId,
      TargetUserEmail: user.email,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof user> = {
      message: "User retrieved successfully",
      data: user,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("USER", error, request, {
      Operation: "Get Detail",
      TargetUserID: userId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to retrieve user",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/users/:id - Update user (Admin only)
/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     tags:
 *       - Users
 *     description: Update user details (Admin only)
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
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               taxId:
 *                 type: string
 *               taxType:
 *                 type: string
 *               businessType:
 *                 type: string
 *               companyName:
 *                 type: string
 *               branch:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let auth;
  let userId = 0;
  try {
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { id } = await params;
    userId = parseInt(id);

    if (isNaN(userId)) {
      const response: ApiResponse<null> = {
        message: "Invalid user ID",
        error: "User ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      const response: ApiResponse<null> = {
        message: "User not found",
        error: "The specified user does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      phone,
      taxId,
      taxType,
      businessType,
      companyName,
      branch,
    } = body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName: firstName !== undefined ? firstName : existingUser.firstName,
        lastName: lastName !== undefined ? lastName : existingUser.lastName,
        phone: phone !== undefined ? phone : existingUser.phone,
        taxId: taxId !== undefined ? taxId : existingUser.taxId,
        taxType: taxType !== undefined ? taxType : existingUser.taxType,
        businessType: businessType !== undefined ? businessType : existingUser.businessType,
        companyName: companyName !== undefined ? companyName : existingUser.companyName,
        branch: branch !== undefined ? branch : existingUser.branch,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        taxId: true,
        taxType: true,
        businessType: true,
        companyName: true,
        branch: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Log admin action
    logAction("USER", "Updated user", request, {
      TargetUserID: userId,
      TargetUserEmail: updatedUser.email,
      UpdatedFields: Object.keys(body).join(", "),
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    const response: ApiResponse<typeof updatedUser> = {
      message: "User updated successfully",
      data: updatedUser,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    logErrorWithContext("USER", error, request, {
      Operation: "Update",
      TargetUserID: userId,
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to update user",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
