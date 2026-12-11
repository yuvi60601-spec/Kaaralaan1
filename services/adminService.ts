import api from "./apiMethods";

export interface BuyPrice {
  glassBuyPrice: number;
  golipetBuyPrice: number;
  updatedAt?: string | null;
}

export interface BuyPricePayload {
  glassBuyPrice: number;
  golipetBuyPrice: number;
}

export interface MonthlySaleReportRow {
  shopName: string;
  saleCrate: number;
  saleAmount: number;
  profit: number;
  receivedAmount: number;
  balanceAmount: number;
}

export interface MonthlySaleReport {
  month: string;
  glassBuyPrice: number;
  golipetBuyPrice: number;
  rows: MonthlySaleReportRow[];
}

export interface ExpenseEntry {
  id: string;
  date: string;
  generalExpenseAmount: number;
  sodaExpenseAmount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExpensePayload {
  date: string;
  generalExpenseAmount: number;
  sodaExpenseAmount: number;
}

export interface DashboardSummary {
  month: string;
  totalGlass: number;
  totalGoliPet: number;
  totalCrates: number;
  saleAmount: number;
  receivedAmount: number;
  balanceAmount: number;
  grossProfit: number;
  generalExpense: number;
  sodaExpense: number;
  totalExpense: number;
  netProfit: number;
}

const ADMIN_ENDPOINT = "/api/v1/admin";

export const getBuyPrice = (): Promise<BuyPrice> =>
  api.get<BuyPrice>(`${ADMIN_ENDPOINT}/buy-price`);

export const updateBuyPrice = (payload: BuyPricePayload): Promise<BuyPrice> =>
  api.put<BuyPrice>(`${ADMIN_ENDPOINT}/buy-price`, payload);

export const getMonthlySaleReport = (
  month?: string
): Promise<MonthlySaleReport> =>
  api.get<MonthlySaleReport>(
    `${ADMIN_ENDPOINT}/monthly-sales`,
    month ? { params: { month } } : undefined
  );

export const getDateRangeSaleReport = (
  fromDate: string,
  toDate: string
): Promise<MonthlySaleReport> =>
  api.get<MonthlySaleReport>(`${ADMIN_ENDPOINT}/monthly-sales`, {
    params: { fromDate, toDate },
  });

export const getExpenses = (month?: string): Promise<ExpenseEntry[]> =>
  api.get<ExpenseEntry[]>(
    `${ADMIN_ENDPOINT}/expenses`,
    month ? { params: { month } } : undefined
  );

export const createExpense = (payload: ExpensePayload): Promise<ExpenseEntry> =>
  api.post<ExpenseEntry>(`${ADMIN_ENDPOINT}/expenses`, payload);

export const deleteExpense = (id: string): Promise<void> =>
  api.delete<void>(`${ADMIN_ENDPOINT}/expenses/${id}`);

export const getDashboardSummary = (
  month?: string
): Promise<DashboardSummary> =>
  api.get<DashboardSummary>(
    `${ADMIN_ENDPOINT}/dashboard`,
    month ? { params: { month } } : undefined
  );

export interface BuyReportRow {
  id: string;
  date: string;
  glass: number;
  glassAmount: number;
  goliPet: number;
  golipetAmount: number;
  totalCrate: number;
  totalAmount: number;
  emptyCrate: number;
  balanceCrate: number;
}

export interface BuyReportTotals {
  glass: number;
  glassAmount: number;
  goliPet: number;
  golipetAmount: number;
  totalCrate: number;
  totalAmount: number;
  emptyCrate: number;
  balanceCrate: number;
}

export interface BuyReport {
  month: string;
  glassBuyPrice: number;
  golipetBuyPrice: number;
  openingCrateBalance: number;
  rows: BuyReportRow[];
  totals: BuyReportTotals;
}

export interface BuyEntryPayload {
  date: string;
  glass: number;
  goliPet: number;
  emptyCrate: number;
}

export const getBuyReport = (month?: string): Promise<BuyReport> =>
  api.get<BuyReport>(
    `${ADMIN_ENDPOINT}/buy-report`,
    month ? { params: { month } } : undefined
  );

export const createBuyEntry = (
  payload: BuyEntryPayload
): Promise<{ id: string; date: string }> =>
  api.post<{ id: string; date: string }>(`${ADMIN_ENDPOINT}/buy-report`, payload);

export const deleteBuyEntry = (id: string): Promise<void> =>
  api.delete<void>(`${ADMIN_ENDPOINT}/buy-report/${id}`);

export const updateOpeningCrateBalance = (
  openingCrateBalance: number
): Promise<{ openingCrateBalance: number }> =>
  api.put<{ openingCrateBalance: number }>(
    `${ADMIN_ENDPOINT}/buy-report/opening-crates`,
    { openingCrateBalance }
  );
