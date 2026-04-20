import { NextResponse } from "next/server";

// POST /api/auth/logout - Clear auth cookie
export async function POST() {
  const response = NextResponse.json(
    { message: "ออกจากระบบสำเร็จ" },
    { status: 200 }
  );

  // Clear the token cookie
  response.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && process.env.ALLOW_INSECURE_COOKIES !== "true",
    sameSite: "lax",
    maxAge: 0,
    path: "/backoffice",
  });

  return response;
}
