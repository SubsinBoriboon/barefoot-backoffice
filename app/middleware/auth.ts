import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { logAuthFailure } from "@/app/lib/logger";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export type AuthResult =
  | { ok: true; user: DecodedToken }
  | { ok: false; response: NextResponse };


export interface DecodedToken {
  id: number;
  email: string;
  role: string;
}

export function verifyToken(token: string): DecodedToken | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as DecodedToken;
    return decoded;
  } catch (error) {
    return null;
  }
}

export function getTokenFromRequest(request: NextRequest): string | null {
  // Get token from Authorization header
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

  // Get token from cookies
  const token = request.cookies.get("token")?.value;
  return token || null;
}

export function requireAuth(request: NextRequest): AuthResult {
  const token = getTokenFromRequest(request);

  if (!token) {
    logAuthFailure("Unauthorized access attempt", request, "No token provided");
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized - No token provided" },
        { status: 401 }
      ),
    };
  }

  const user = verifyToken(token);

  if (!user) {
    logAuthFailure("Unauthorized access attempt", request, "Invalid token");
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized - Invalid token" },
        { status: 401 }
      ),
    };
  }

  return {
    ok: true,
    user,
  };
}


export function requireAdmin(request: NextRequest): AuthResult {
  const auth = requireAuth(request);

  if (!auth.ok) {
    return auth;
  }

  if (auth.user.role !== "ADMIN") {
    logAuthFailure(
      "Permission denied",
      request,
      `User ${auth.user.email} (${auth.user.role}) attempted admin action`
    );

    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden - Admin role required" },
        { status: 403 }
      ),
    };
  }

  return auth; // ok: true
}
