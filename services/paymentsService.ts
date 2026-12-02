import api from "./apiMethods";

export interface PaymentEntry {
  id: string;
  date: string;
  shopId?: string | null;
  shopName: string;
  amount: number;
  note: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentPayload {
  date: string;
  shopId?: string | null;
  shopName: string;
  amount: number;
  note?: string;
}

export interface ShopPendingBalance {
  shopId: string;
  shopName: string;
  totalCost: number;
  totalReceived: number;
  pendingBalance: number;
}

const PAYMENTS_ENDPOINT = "/api/v1/payments";

export const getPayments = (month?: string): Promise<PaymentEntry[]> =>
  api.get<PaymentEntry[]>(
    PAYMENTS_ENDPOINT,
    month ? { params: { month } } : undefined
  );

export const createPayment = (payload: PaymentPayload): Promise<PaymentEntry> =>
  api.post<PaymentEntry>(PAYMENTS_ENDPOINT, payload);

export const getShopPendingBalance = (
  shopId: string
): Promise<ShopPendingBalance> =>
  api.get<ShopPendingBalance>(`${PAYMENTS_ENDPOINT}/pending/${shopId}`);
