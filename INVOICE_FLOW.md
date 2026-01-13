# Invoice Management - New Flow

## ✅ UPDATED: Company Provides Goods (Not Vendor)

### 🎯 User Flow

When creating an invoice (e.g., **RPIPL/1535-25**):

1. **Select Company** - Choose company that provides the goods (e.g., Rahul Plastics) **[REQUIRED]**
2. **Select Vendor (Optional)** - Optional vendor reference for tracking
3. **Enter Invoice Number** - Type invoice number (e.g., RPIPL/1535-25) **[REQUIRED]**
4. **Select Date** - Pick invoice date **[REQUIRED]**

### 🔑 Key Changes

- **✅ COMPANY provides goods** (not vendor)
- **✅ Vendor is OPTIONAL** (just for reference)
- **✅ NO status field** (removed draft/finalized)
- **✅ Full CRUD on ALL invoices** (edit/delete anytime)
- **✅ Last Changed By** tracking (shows who made last edit)

### 📦 Adding Products (Line Items)

For each product:

1. **Product Name** 
   - Type product name in text field
   - **Autocomplete available** - If product exists in master, it will autofill GST% and base rate
   - Can also type custom product names not in master

2. **GST %** 
   - Enter GST percentage (e.g., 18, 12, 5)
   - Auto-filled if product selected from autocomplete

3. **Base Rate (₹)** 
   - Enter rate per piece **before GST**
   - Auto-filled if product selected from autocomplete

4. **GST Value (₹)** - **AUTO-CALCULATED** 
   - Formula: `base_rate × (gst_percentage ÷ 100)`
   - Displayed in blue color
   - Updates automatically when base rate or GST% changes

5. **Final Rate (₹)** - **AUTO-CALCULATED**
   - Formula: `base_rate + gst_value`
   - Displayed in bold
   - This is the rate per piece after GST

6. **Quantity**
   - Enter quantity of items

7. **Amount (₹)** - **AUTO-CALCULATED**
   - Formula: `final_rate × quantity`
   - This is the total for this line item

8. **Add More Items**
   - Click "Add Item" button to add next product
   - Repeat steps 1-7 for each product

### 📊 Example

**Invoice: RPIPL/1535-25**

| Product Name | GST % | Base Rate | GST Value | Final Rate | Qty | Amount |
|-------------|-------|-----------|-----------|------------|-----|--------|
| Plastic Raw Material | 18 | ₹100.00 | ₹18.00 | ₹118.00 | 10 | ₹1,180.00 |
| HDPE Granules | 12 | ₹150.00 | ₹18.00 | ₹168.00 | 5 | ₹840.00 |
| **TOTAL** | | | | | | **₹2,020.00** |

### 🔄 Autocomplete Feature

- When you start typing a product name, existing products will appear as suggestions
- Selecting a product from autocomplete will **automatically fill**:
  - ✅ GST percentage (from product master)
  - ✅ Base rate (from product master)
  - ✅ GST value (calculated)
  - ✅ Final rate (calculated)
- You can still edit any value after selection

### 💾 What Gets Saved

All invoice items are mapped to the invoice number with:
- **Company ID** (company that provides goods)
- **Vendor ID** (optional reference)
- **Invoice Number** (unique per company)
- **Last Edited By** (user who made last change)
- Product name (manual entry or from master)
- Optional product_id (if selected from master)
- GST percentage
- Base rate per piece
- GST value (calculated)
- Final rate after GST
- Quantity
- Total amount for that line

### 📝 Database Schema

**invoices table:**
```sql
- id (UUID)
- company_id (UUID) → company providing goods [REQUIRED]
- vendor_id (UUID, NULLABLE) → optional vendor reference
- vendor_invoice_number (TEXT) → invoice number
- invoice_date (DATE)
- total_amount (DECIMAL)
- created_by (UUID) → user who created
- last_edited_by (UUID) → user who last edited [NEW]
- last_edited_at (TIMESTAMPTZ) → when last edited [NEW]
- status (REMOVED - no draft/finalized)
```

**invoice_items table:**
```sql
- id (UUID)
- invoice_id (UUID) → links to invoice (e.g., RPIPL/1535-25)
- product_id (UUID, nullable) → optional link to product master
- product_name (TEXT) → product name entered
- base_rate (DECIMAL) → rate before GST
- gst_percentage (DECIMAL) → GST %
- gst_value (DECIMAL) → calculated GST amount
- final_rate (DECIMAL) → rate after GST
- quantity (DECIMAL) → quantity
- amount (DECIMAL) → total amount (final_rate × quantity)
```

### 🎨 UI Features

- **Blue highlighted** GST Value shows it's calculated
- **Bold** Final Rate emphasizes the after-GST price
- **Real-time calculations** - All values update as you type
- **Datalist autocomplete** - Suggests products from master
- **Add/Remove rows** - Dynamic line items table
- **Validation** - Ensures all required fields are filled
- **Last Changed By** column - Shows who last edited each invoice
- **Full CRUD** - Edit and delete ANY invoice (no restrictions)

### 🚀 Benefits

1. ✅ **Company-centric** - Company provides goods (not vendor)
2. ✅ **Flexible vendor** - Vendor is optional reference
3. ✅ **No status restrictions** - Full CRUD on all invoices
4. ✅ **Audit trail** - Track who made last change
5. ✅ **Fast data entry** - Autocomplete for existing products
6. ✅ **Transparent pricing** - See GST breakdown clearly
7. ✅ **Accurate calculations** - Automatic calculations prevent errors
8. ✅ **Traceable** - All items linked to invoice number

---

**All products in invoice RPIPL/1535-25 are tracked with complete GST breakdown and full edit history! 🎉**
