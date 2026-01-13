import { PaymentStatus } from "@prisma/client";

export interface CreatePaymentRequest {
  orderId: number;
  amount: number;
  currency?: string;
}

export interface UpdatePaymentStatusRequest {
  status: PaymentStatus;
  paidAt?: string; // ISO date string
  notes?: string; // Optional notes for status update
}
