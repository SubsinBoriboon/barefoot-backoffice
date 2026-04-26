export interface CreateShippingInfoRequest {
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  shippingMethod: string;
}

export interface UpdateShippingInfoRequest {
  recipientName?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string | null;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  shippingMethod?: string;
  trackingNumber?: string | null;
  carrier?: string | null;
  shippedAt?: string | null;
  estimatedDeliveryDate?: string | null;
  deliveredAt?: string | null;
}
