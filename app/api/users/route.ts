import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

// GET /api/users
/**
 * @swagger
 * /api/users:
 *   get:
 *     tags:
 *       - Users
 *     description: List all users (Admin only)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *       401:
 *         description: Unauthorized
 */
export async function GET(request: NextRequest) {
  let auth;
  try {
    // Only admin can view all users
    auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    
    // Validate role is one of the allowed values to satisfy TypeScript
    const validRoles = ["ADMIN", "USER"];
    // cast as any to bypass simple string to Enum type check for now, or use Prisma.UserRole if imported
    const whereClause = (role && validRoles.includes(role)) ? { role: role as any } : {};

    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        emailVerifiedAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        role: "asc"
      },
    });

    // Log admin action - listing all users
    logAction("USER", "Listed all users", request, {
      UserCount: users.length,
      userId: auth.user.id,
      userEmail: auth.user.email,
      userRole: auth.user.role,
    });

    return NextResponse.json(
      {
        message: "Users retrieved successfully",
        data: users,
      },
      { status: 200 }
    );
  } catch (error) {
    logErrorWithContext("USER", error, request, {
      Operation: "List Users",
      userId: auth?.ok ? auth.user.id : undefined,
      userEmail: auth?.ok ? auth.user.email : undefined,
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
