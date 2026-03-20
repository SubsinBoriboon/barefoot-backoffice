import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";
import { z } from "zod";

const createSchema = z.object({
    name: z.string().min(1, "Name is required"),
    slug: z.string().optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
});

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';

        const productTypes = await prisma.productType.findMany({
            where: search ? {
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { slug: { contains: search, mode: 'insensitive' } },
                ],
            } : undefined,
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        });

        return NextResponse.json({ message: "Product types retrieved successfully", data: productTypes });
    } catch (error) {
        console.error("Fetch product types error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = requireAdmin(request);
        if (!auth?.ok) return auth?.response;

        const body = await request.json();
        const result = createSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json({ error: "Validation failed", details: result.error.issues }, { status: 400 });
        }

        const { name, slug, description, isActive, sortOrder } = result.data;

        let finalSlug = slug;
        if (!finalSlug) {
            finalSlug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
        }

        const existing = await prisma.productType.findFirst({
            where: { OR: [{ slug: finalSlug }, { name }] },
        });
        if (existing) {
            return NextResponse.json({ error: "Product type with this name or slug already exists" }, { status: 409 });
        }

        const productType = await prisma.productType.create({
            data: {
                name,
                slug: finalSlug,
                description: description || null,
                isActive: isActive ?? true,
                sortOrder: sortOrder || 0,
            },
        });

        return NextResponse.json({ message: "Product type created successfully", data: productType }, { status: 201 });
    } catch (error) {
        console.error("Create product type error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
