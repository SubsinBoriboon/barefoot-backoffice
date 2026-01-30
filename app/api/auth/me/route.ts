import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";

// GET /api/auth/me - Get current user info
export async function GET(request: NextRequest) {
  try {
    const auth = requireAdmin(request);

    if (!auth.ok) {
      return auth.response;
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        imgUrl: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "ไม่พบข้อมูลผู้ใช้" },
        { status: 404 }
      );
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาด" },
      { status: 500 }
    );
  }
}
