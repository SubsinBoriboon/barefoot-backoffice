import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";
import { compare, hash } from "bcryptjs";
import { logAction, logErrorWithContext } from "@/app/lib/logger";

export async function POST(request: NextRequest) {
  let auth;
  try {
    auth = requireAuth(request);

    if (!auth.ok) {
      return auth.response;
    }

    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { message: "Current password and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { message: "New password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.user.id },
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    const isValid = await compare(currentPassword, user.passwordHash);

    if (!isValid) {
      return NextResponse.json(
        { message: "Incorrect current password" },
        { status: 400 }
      );
    }

    const hashedPassword = await hash(newPassword, 12);

    await prisma.user.update({
      where: { id: auth.user.id },
      data: {
        passwordHash: hashedPassword,
      },
    });

    logAction("USER", "Changed password", request, {
      userId: auth.user.id,
      userEmail: auth.user.email,
    });

    return NextResponse.json(
      { message: "Password changed successfully" },
      { status: 200 }
    );
  } catch (error) {
    logErrorWithContext("USER", error, request, {
      Operation: "Change Password",
      userId: auth?.ok ? auth.user.id : undefined,
    });
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
