import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/app/middleware/auth";
import {
  CreateShippingInfoRequest,
  UpdateShippingInfoRequest,
} from "@/app/types/api/shipping";
import { ApiResponse } from "@/app/types/api/response";
import prisma from "@/app/lib/db";

// POST /api/orders/:id/shipping - Create shipping information
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = requireAuth(request);

    if (!auth?.ok) {
      return auth?.response;
    }

    const userId = auth?.user?.id;
    const isAdmin = auth?.user?.role === "ADMIN";

    if (!userId) {
      const response: ApiResponse<null> = {
        message: "Unauthorized",
        error: "User ID is required",
        data: null,
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Only admins can create shipping info
    if (!isAdmin) {
      const response: ApiResponse<null> = {
        message: "Forbidden",
        error: "Only admins can create shipping information",
        data: null,
      };
      return NextResponse.json(response, { status: 403 });
    }

    const { id } = await params;
    const orderId = parseInt(id);

    if (isNaN(orderId)) {
      const response: ApiResponse<null> = {
        message: "Invalid order ID",
        error: "Order ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const body: CreateShippingInfoRequest = await request.json();
    const {
      recipientName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      shippingMethod,
    } = body;

    // Validation
    if (
      !recipientName ||
      !phone ||
      !addressLine1 ||
      !city ||
      !state ||
      !postalCode ||
      !country ||
      !shippingMethod
    ) {
      const response: ApiResponse<null> = {
        message: "Validation error",
        error: "All required shipping fields must be provided",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Check if order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      const response: ApiResponse<null> = {
        message: "Order not found",
        error: "The specified order does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if shipping info already exists
    const existingShippingInfo = await prisma.shippingInfo.findUnique({
      where: { orderId },
    });

    if (existingShippingInfo) {
      const response: ApiResponse<null> = {
        message: "Shipping information already exists",
        error: "Use PUT to update existing shipping information",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Create shipping info
    const shippingInfo = await prisma.shippingInfo.create({
      data: {
        orderId,
        recipientName,
        phone,
        addressLine1,
        addressLine2: addressLine2 || null,
        city,
        state,
        postalCode,
        country,
        shippingMethod,
      },
    });

    const response: ApiResponse<typeof shippingInfo> = {
      message: "Shipping information created successfully",
      data: shippingInfo,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("Create shipping info error:", error);
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to create shipping information",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/orders/:id/shipping - Update shipping information
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = requireAuth(request);

    if (!auth?.ok) {
      return auth?.response;
    }

    const userId = auth?.user?.id;
    const isAdmin = auth?.user?.role === "ADMIN";

    if (!userId) {
      const response: ApiResponse<null> = {
        message: "Unauthorized",
        error: "User ID is required",
        data: null,
      };
      return NextResponse.json(response, { status: 401 });
    }

    // Only admins can update shipping info
    if (!isAdmin) {
      const response: ApiResponse<null> = {
        message: "Forbidden",
        error: "Only admins can update shipping information",
        data: null,
      };
      return NextResponse.json(response, { status: 403 });
    }

    const { id } = await params;
    const orderId = parseInt(id);

    if (isNaN(orderId)) {
      const response: ApiResponse<null> = {
        message: "Invalid order ID",
        error: "Order ID must be a valid number",
        data: null,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const body: UpdateShippingInfoRequest = await request.json();

    // Check if order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      const response: ApiResponse<null> = {
        message: "Order not found",
        error: "The specified order does not exist",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Check if shipping info exists
    const existingShippingInfo = await prisma.shippingInfo.findUnique({
      where: { orderId },
    });

    if (!existingShippingInfo) {
      const response: ApiResponse<null> = {
        message: "Shipping information not found",
        error: "Use POST to create shipping information",
        data: null,
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Prepare update data
    const updateData: any = {};
    if (body.recipientName !== undefined) updateData.recipientName = body.recipientName;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.addressLine1 !== undefined) updateData.addressLine1 = body.addressLine1;
    if (body.addressLine2 !== undefined) updateData.addressLine2 = body.addressLine2;
    if (body.city !== undefined) updateData.city = body.city;
    if (body.state !== undefined) updateData.state = body.state;
    if (body.postalCode !== undefined) updateData.postalCode = body.postalCode;
    if (body.country !== undefined) updateData.country = body.country;
    if (body.shippingMethod !== undefined) updateData.shippingMethod = body.shippingMethod;
    if (body.trackingNumber !== undefined) updateData.trackingNumber = body.trackingNumber;
    if (body.carrier !== undefined) updateData.carrier = body.carrier;
    if (body.shippedAt !== undefined) {
      updateData.shippedAt = body.shippedAt ? new Date(body.shippedAt) : null;
    }
    if (body.estimatedDeliveryDate !== undefined) {
      updateData.estimatedDeliveryDate = body.estimatedDeliveryDate ? new Date(body.estimatedDeliveryDate) : null;
    }
    if (body.deliveredAt !== undefined) {
      updateData.deliveredAt = body.deliveredAt ? new Date(body.deliveredAt) : null;
    }

    // Update shipping info
    const shippingInfo = await prisma.shippingInfo.update({
      where: { orderId },
      data: updateData,
    });

    const response: ApiResponse<typeof shippingInfo> = {
      message: "Shipping information updated successfully",
      data: shippingInfo,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Update shipping info error:", error);
    const response: ApiResponse<null> = {
      message: "Internal server error",
      error: "Failed to update shipping information",
      data: null,
    };
    return NextResponse.json(response, { status: 500 });
  }
}
