import api from "./apiMethods";

export interface SaleEntry {
  id: string;
  date: string;
  shopId?: string | null;
  shopName: string;
  glass: number;
  goliPet: number;
  saleAmount: number;
  discountAmount: number;
  receivedAmount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SalePayload {
  date: string;
  shopId?: string | null;
  shopName: string;
  glass: number;
  goliPet: number;
  saleAmount: number;
  discountAmount: number;
  receivedAmount: number;
}

const SALES_ENDPOINT = "/api/v1/sales";

export const getSales = (): Promise<SaleEntry[]> =>
  api.get<SaleEntry[]>(SALES_ENDPOINT);

export const createSale = (payload: SalePayload): Promise<SaleEntry> =>
  api.post<SaleEntry>(SALES_ENDPOINT, payload);

export const updateSale = (
  id: string,
  payload: Partial<SalePayload>,
): Promise<SaleEntry> => api.patch<SaleEntry>(`${SALES_ENDPOINT}/${id}`, payload);

export const deleteSale = (id: string): Promise<void> =>
  api.delete<void>(`${SALES_ENDPOINT}/${id}`);
