import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";
import { z } from "zod";

// Validation schema for creating an activity
const createActivitySchema = z.object({
    name: z.string().min(1, "Name is required"),
    // Slug is optional, if not provided we'll generate from name
    slug: z.string().optional(),
    description: z.string().optional(),
    imgUrl: z.string().url("Invalid image URL").optional().or(z.literal("")),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
});

/**
 * @swagger
 * /api/activities:
 *   post:
 *     tags:
 *       - Activities
 *     description: Create a new activity (Admin only)
 *     responses:
 *       201:
 *         description: Created
 */
export async function POST(request: NextRequest) {
    try {
        // 1. Auth check - only admin
        const auth = requireAdmin(request);
        if (!auth?.ok) {
            return auth?.response;
        }

        // 2. Parse body
        const body = await request.json();

        // 3. Validate
        const result = createActivitySchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json(
                { error: "Validation failed", details: result.error.issues },
                { status: 400 }
            );
        }

        const { name, slug, description, imgUrl, isActive, sortOrder } = result.data;

        // 4. Generate slug if not provided
        let finalSlug = slug;
        if (!finalSlug) {
            finalSlug = name.toLowerCase()
                .replace(/ /g, '-')
                .replace(/[^\w-]+/g, '');
        }

        // 5. Check duplicate slug
        const existing = await prisma.activity.findUnique({
            where: { slug: finalSlug }
        });

        if (existing) {
            return NextResponse.json(
                { error: "An activity with this slug (or name) already exists" },
                { status: 409 }
            );
        }

        // 6. Create
        const activity = await prisma.activity.create({
            data: {
                name,
                slug: finalSlug,
                description,
                imgUrl: imgUrl || null,
                isActive: isActive ?? true,
                sortOrder: sortOrder || 0,
            },
        });

        return NextResponse.json(
            {
                message: "Activity created successfully",
                data: activity,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create activity error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';
        
        const activities = await prisma.activity.findMany({
            where: {
                OR: [
                    { name: { contains: search, mode: 'insensitive' } },
                    { slug: { contains: search, mode: 'insensitive' } }
                ]
            },
            orderBy: [
                { sortOrder: 'asc' },
                { createdAt: 'desc' }
            ]
        });

        return NextResponse.json({
            message: "Activities retrieved successfully",
            data: activities
        });
    } catch (error) {
        console.error("Fetch activities error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
