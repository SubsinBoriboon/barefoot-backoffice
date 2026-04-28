import { OrderStatus } from "@prisma/client";

export interface CreateOrderRequest {
  cartItemIds?: number[]; // Optional: create from cart items
  items: Array<{
    productId: number;
    productVariantId?: number;
    quantity: number;
  }>;
  shippingInfo: {
    recipientName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    shippingMethod: string;
  };
  subtotal: number;
  discountAmount?: number;
  shippingFee: number;
  taxAmount?: number;
  promotionId?: number;
  promotionCode?: string;
  customerNotes?: string;
  guestEmail?: string; // For guest checkout
  guestPhone?: string; // For guest checkout
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  notes?: string;
}

export interface AddOrderItemsRequest {
  items: Array<{
    productId: number;
    productVariantId?: number;
    quantity: number;
  }>;
}

export interface OrderQueryParams {
  status?: string;
  orderType?: string;
  userId?: string;
  search?: string;
  page?: string;
  limit?: string;
  requestTaxInvoice?: string;
  hasTrackingNumber?: string;
}
