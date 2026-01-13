import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/app/middleware/auth";
import prisma from "@/app/lib/db";
import { z } from "zod";

// Validation schema for updating
const updateActivitySchema = z.object({
    name: z.string().min(1).optional(),
    slug: z.string().optional(),
    description: z.string().optional(),
    imgUrl: z.string().url().optional().or(z.literal("")),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
});

/**
 * @swagger
 * /api/activities/{id}:
 *   put:
 *     tags:
 *       - Activities
 *     description: Update an activity (Admin only)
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
 *               name:
 *                 type: string
 *               slug:
 *                 type: string
 *               description:
 *                 type: string
 *               imgUrl:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *               sortOrder:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Updated successfully
 *   delete:
 *     tags:
 *       - Activities
 *     description: Delete an activity (Admin only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Deleted successfully
 */
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    let auth;
    try {
        const { id } = await params;
        const activityId = parseInt(id);

        // 1. Auth check
        auth = requireAdmin(request);
        if (!auth?.ok) {
            return auth?.response;
        }

        if (isNaN(activityId)) {
            return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
        }

        // 2. Parse body
        const body = await request.json();

        // 3. Validate
        const result = updateActivitySchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json(
                { error: "Validation failed", details: result.error.issues },
                { status: 400 }
            );
        }

        const data = result.data;

        // 4. Check existence
        const existing = await prisma.activity.findUnique({
            where: { id: activityId }
        });

        if (!existing) {
            return NextResponse.json({ error: "Activity not found" }, { status: 404 });
        }

        // 5. Check if new slug conflicts (if slug is being updated)
        if (data.slug && data.slug !== existing.slug) {
            const slugConflict = await prisma.activity.findUnique({
                where: { slug: data.slug }
            });
            if (slugConflict) {
                return NextResponse.json(
                    { error: "Slug already in use" },
                    { status: 409 }
                );
            }
        }

        // 6. Update
        const updated = await prisma.activity.update({
            where: { id: activityId },
            data: {
                name: data.name,
                slug: data.slug, // Warning: Changing slug affects URLs
                description: data.description,
                imgUrl: data.imgUrl === "" ? null : data.imgUrl, // Handle clearing image
                isActive: data.isActive,
                sortOrder: data.sortOrder,
            },
        });

        return NextResponse.json({
            message: "Activity updated successfully",
            data: updated,
        });

    } catch (error) {
        console.error("Update activity error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    let auth;
    try {
        const { id } = await params;
        const activityId = parseInt(id);

        // 1. Auth check
        auth = requireAdmin(request);
        if (!auth?.ok) {
            return auth?.response;
        }

        if (isNaN(activityId)) {
            return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
        }

        // 2. Delete
        await prisma.activity.delete({
            where: { id: activityId },
        });

        return NextResponse.json({
            message: "Activity deleted successfully",
        });

    } catch (error) {
        console.error("Delete activity error:", error);
        // Check if error is Prisma foreign key constraint (though implicit many-to-many handles this usually by removing from join table)
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
