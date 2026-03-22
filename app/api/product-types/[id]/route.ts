import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";
import { z } from "zod";

const updateSchema = z.object({
    name: z.string().min(1).optional(),
    slug: z.string().optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
});

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const typeId = parseInt(id);

        const auth = requireAdmin(request);
        if (!auth?.ok) return auth?.response;

        if (isNaN(typeId)) {
            return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
        }

        const body = await request.json();
        const result = updateSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json({ error: "Validation failed", details: result.error.issues }, { status: 400 });
        }

        const existing = await prisma.productType.findUnique({ where: { id: typeId } });
        if (!existing) {
            return NextResponse.json({ error: "Product type not found" }, { status: 404 });
        }

        const data = result.data;
        if (data.slug && data.slug !== existing.slug) {
            const conflict = await prisma.productType.findUnique({ where: { slug: data.slug } });
            if (conflict) {
                return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
            }
        }

        const updated = await prisma.productType.update({
            where: { id: typeId },
            data: {
                name: data.name,
                slug: data.slug,
                description: data.description,
                isActive: data.isActive,
                sortOrder: data.sortOrder,
            },
        });

        return NextResponse.json({ message: "Product type updated successfully", data: updated });
    } catch (error) {
        console.error("Update product type error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const typeId = parseInt(id);

        const auth = requireAdmin(request);
        if (!auth?.ok) return auth?.response;

        if (isNaN(typeId)) {
            return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
        }

        await prisma.productType.delete({ where: { id: typeId } });

        return NextResponse.json({ message: "Product type deleted successfully" });
    } catch (error) {
        console.error("Delete product type error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
