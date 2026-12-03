import api from "./apiMethods";
import type { PaymentEntry } from "./paymentsService";
import type { SaleEntry } from "./salesService";

export interface Shop {
  id: string;
  shopName: string;
  glassRate: number;
  golipetRate: number;
  location: string;
  contactPerson?: string;
  mobileNumber?: string;
  pendingBalance: number;
  currentPendingBalance?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ShopPayload {
  shopName: string;
  glassRate: number;
  golipetRate: number;
  location: string;
  contactPerson?: string;
  mobileNumber?: string;
  pendingBalance?: number;
}

export interface ShopMonthlySummary {
  totalGlass: number;
  totalGoliPet: number;
  totalCrates: number;
  totalSale: number;
  totalDiscount: number;
  totalCost: number;
  totalReceived: number;
  balance: number;
}

export interface ShopMonthlyLedger {
  shop: Shop;
  month: string;
  summary: ShopMonthlySummary;
  entries: SaleEntry[];
  payments?: PaymentEntry[];
}

const SHOPS_ENDPOINT = "/api/v1/shops";

export const getShops = (): Promise<Shop[]> => api.get<Shop[]>(SHOPS_ENDPOINT);

export const getShopMonthlyLedger = (
  id: string,
  month?: string
): Promise<ShopMonthlyLedger> =>
  api.get<ShopMonthlyLedger>(
    `${SHOPS_ENDPOINT}/${id}/monthly-ledger`,
    month ? { params: { month } } : undefined
  );

export const createShop = (payload: ShopPayload): Promise<Shop> =>
  api.post<Shop>(SHOPS_ENDPOINT, payload);

export const updateShop = (id: string, payload: ShopPayload): Promise<Shop> =>
  api.put<Shop>(`${SHOPS_ENDPOINT}/${id}`, payload);

export const deleteShop = (id: string): Promise<void> =>
  api.delete<void>(`${SHOPS_ENDPOINT}/${id}`);
