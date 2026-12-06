# Monthly Sales Report — New Features

## ✅ Implemented Features

### 1. **PDF Export** (`📄 PDF` button)
- Exports the entire report or only the selected shops
- Header includes:
  - Report title: "Monthly Sale Report"
  - Selected month or active date range
  - Number of selected shops (if any)
- All 7 columns exported (S.No, Shop Name, Sale Crate, Sale Amount, Profit, Received Amount, Balance Amount)
- TOTAL row at the bottom
- File saved as `sales-report-YYYY-MM.pdf`

**Libraries Used:**
- `jspdf` — PDF generation
- `jspdf-autotable` — table rendering

---

### 2. **Excel Export** (`📊 Excel` button)
- Same scope as PDF (all shops or selected subset)
- Numbers stay as numbers (not strings) so Excel can sum/format them natively
- Column widths auto-sized for readability
- Sheet titled "Sales Report"
- Saved as `sales-report-YYYY-MM.xlsx`

**Libraries Used:**
- `xlsx` — Excel file generation
- `file-saver` — client-side file download

Both buttons are **disabled** when there's no data to export.

---

### 3. **Date Range Filter** (Filter icon button with popup)
- Click the button → dropdown popup with "From Date" and "To Date" pickers
- "Apply Filter" calls the backend API with `fromDate` & `toDate` query params
- When active:
  - Button turns **crimson** and shows the selected range inline (e.g. `2024-12-01 → 2024-12-15`)
  - Shows an `×` badge to clear the filter instantly
  - Month picker is **disabled** to prevent conflicting filters

**Backend Support:**
- Route: `GET /api/v1/admin/monthly-sales?fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD`
- New service function: `get_date_range_sale_report(db, from_date, to_date)`
- Aggregates sales/payments/balances within the specified date range
- Returns the same `MonthlySaleReportRead` schema

---

### 4. **Shop Selection & Summary**
- **Clicking any shop name** toggles a checkbox next to it and highlights the row
- **"Select All / Deselect All"** control bar appears above the table
- When shops are selected, a **summary banner** appears showing:
  - Number of selected shops
  - Total **Sale Amount** for selected shops
  - Total **Profit** for selected shops
  - Total **Received Amount** for selected shops
  - Total **Balance Amount** for selected shops
- Both PDF and Excel exports **respect the selection** — only selected shops are exported

---

## 📦 New Dependencies (Frontend)

```json
"dependencies": {
  "jspdf": "latest",
  "jspdf-autotable": "latest",
  "xlsx": "latest",
  "file-saver": "latest"
},
"devDependencies": {
  "@types/file-saver": "latest"
}
```

---

## 🔧 Backend Changes

### File: `app/api/v1/admin.py`
**Updated route:** `GET /admin/monthly-sales`
- Added `fromDate` and `toDate` query params (both optional, `alias="fromDate"` / `alias="toDate"`)
- If both are provided, calls `admin_service.get_date_range_sale_report()`
- Otherwise, uses existing `admin_service.get_monthly_sale_report()`

### File: `app/services/admin_service.py`
**New function:** `get_date_range_sale_report(db, from_date, to_date)`
- Aggregates sales/payments/balances for an arbitrary date range
- Reuses same aggregation logic as `get_monthly_sale_report`
- Filters by `from_date <= date <= to_date` instead of month prefix
- Returns `MonthlySaleReportRead` with `month` field set to `"{from_date} to {to_date}"`

---

## 📝 Usage

### Export All Shops
1. Navigate to `/reports`
2. Select a month (or apply a date range filter)
3. Click **PDF** or **Excel** to download

### Export Selected Shops
1. Click on shop names in the table to select them
2. A summary banner appears showing totals for selected shops
3. Click **PDF** or **Excel** — only selected shops will be exported

### Filter by Date Range
1. Click **Date Filter** button
2. Select "From Date" and "To Date"
3. Click **Apply Filter**
4. The button turns crimson and shows the active range
5. Click the **×** badge to clear the filter instantly

---

## 🎯 Key Behaviors

- **Shop selection is preserved** when changing months or date ranges
- **Month picker is disabled** when a date-range filter is active (prevents conflicting filters)
- **PDF/Excel filenames** include the selected month (e.g. `sales-report-2024-12.pdf`)
- **Empty states** show appropriate messages based on whether a date range or month is active
- **Backend date validation:** both `month` and `fromDate`/`toDate` params are validated with regex patterns

---

## ✅ Testing Checklist

- [ ] Export PDF with all shops
- [ ] Export Excel with all shops
- [ ] Select 2–3 shops and export PDF/Excel → verify only selected shops appear
- [ ] Apply date range filter → verify data updates
- [ ] Clear date range filter → verify month picker becomes active again
- [ ] Try invalid date range (from > to) → should still work (backend filters correctly)
- [ ] Export with no data → buttons should be disabled

---

## 🚀 Next Steps (Optional Enhancements)

1. **Backend date range validation** — return 400 if `from_date > to_date`
2. **Sort options** — allow sorting by shop name, sale amount, or profit
3. **CSV export** — add a third export format
4. **Print view** — optimized print layout
5. **Email export** — send reports via email directly from the UI
