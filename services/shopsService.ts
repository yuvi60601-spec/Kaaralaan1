import api from "./apiMethods";

export interface Shop {
  id: string;
  shopName: string;
  glassRate: number;
  golipetRate: number;
  location: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ShopPayload {
  shopName: string;
  glassRate: number;
  golipetRate: number;
  location: string;
}

const SHOPS_ENDPOINT = "/api/v1/shops";

export const getShops = (): Promise<Shop[]> => api.get<Shop[]>(SHOPS_ENDPOINT);

export const createShop = (payload: ShopPayload): Promise<Shop> =>
  api.post<Shop>(SHOPS_ENDPOINT, payload);

export const updateShop = (id: string, payload: ShopPayload): Promise<Shop> =>
  api.put<Shop>(`${SHOPS_ENDPOINT}/${id}`, payload);

export const deleteShop = (id: string): Promise<void> =>
  api.delete<void>(`${SHOPS_ENDPOINT}/${id}`);
