import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import { uploadFile, generateUniqueKey } from "@/app/lib/r2";

export async function POST(request: NextRequest) {
  try {
    const auth = requireAdmin(request);
    if (!auth?.ok) return auth?.response;

    const formData = await request.formData();
    const file = formData.get("file") as File;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const key = generateUniqueKey(file.name, "uploads");
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const url = await uploadFile(buffer, key, file.type);
    
    return NextResponse.json({ url });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
